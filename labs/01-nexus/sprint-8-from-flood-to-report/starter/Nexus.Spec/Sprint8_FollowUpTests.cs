using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Nexus.Compliance;
using Nexus.Compliance.Storage;
using Nexus.Contracts;
using Nexus.Diagnostics;
using Nexus.FollowUp;
using Nexus.FollowUp.Storage;
using Nexus.Kernel;
using Nexus.Messaging;
using Nexus.Storage;
using Xunit;

/// <summary>The rules of the process. No database and no messages, only facts and time.</summary>
public class Sprint8_ProcessTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    private static NoticeNeeded[] Check(IncidentFollowUp process, DateTimeOffset now)
    {
        process.CheckDeadlines(now);
        return [.. process.TakeEvents().Cast<NoticeNeeded>()];
    }

    private static IncidentFollowUp Opened() { var p = IncidentFollowUp.For("RCA-1"); p.InvestigationOpened(T); return p; }

    [Fact]
    public void After_72_hours_without_a_cause_the_engineer_on_duty_is_reminded_once()
    {
        var process = Opened();
        Assert.Empty(Check(process, T.AddHours(72)));
        Assert.Equal(Role.EngineerOnDuty, Assert.Single(Check(process, T.AddHours(72).AddSeconds(1))).Role);
        Assert.Empty(Check(process, T.AddHours(100)));
    }

    [Fact]
    public void After_25_days_without_a_report_the_plant_manager_is_informed_once()
    {
        var process = Opened();
        process.CauseEstablished(T.AddHours(10));
        Assert.Empty(Check(process, T.AddDays(25)));                        // counted from the cause and not from the opening
        Assert.Equal(Role.PlantManager, Assert.Single(Check(process, T.AddDays(26))).Role);
        Assert.Empty(Check(process, T.AddDays(27)));
    }

    [Fact]
    public void Whoever_is_in_time_hears_nothing()
    {
        var process = Opened();
        process.CauseEstablished(T.AddHours(10));
        Assert.Empty(Check(process, T.AddHours(100)));
        process.ReportSubmitted(T.AddDays(3));
        Assert.Empty(Check(process, T.AddDays(300)));
        Assert.Equal(Stage.Done, process.Stage);
    }

    [Fact]
    public void Messages_may_arrive_in_any_order()
    {
        (string Name, Action<IncidentFollowUp> Tell)[] facts =
        [
            ("opened", p => p.InvestigationOpened(T)), ("cause", p => p.CauseEstablished(T.AddHours(10))), ("report", p => p.ReportSubmitted(T.AddDays(3)))
        ];
        foreach (var order in new int[][] { [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0] })
        {
            var process = IncidentFollowUp.For("RCA-1");
            foreach (var i in order) facts[i].Tell(process);
            Assert.Equal((Stage.Done, T, T.AddHours(10), T.AddDays(3)), (process.Stage, process.OpenedAt, process.CauseKnownAt, process.ReportedAt));
            Assert.Empty(Check(process, T.AddDays(300)));
        }
    }

    [Fact]
    public void A_reminder_does_not_stop_the_process()
    {
        var process = Opened();
        Check(process, T.AddHours(80));
        process.CauseEstablished(T.AddHours(90));                           // late, but it happened
        Assert.Equal(Stage.Reporting, process.Stage);
    }
}

/// <summary>Three contexts, three databases, and messages between them.</summary>
public sealed class Sprint8_WholeWayTests : IDisposable
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    private sealed class FixedClock : IClock { public DateTimeOffset UtcNow { get; set; } = T; }

    private readonly SqliteConnection _a = Open(), _b = Open(), _c = Open();
    private readonly FixedClock _clock = new();
    private readonly List<NoticeRequestedV1> _mailbox = [];
    private bool _followUpIsDown;

    public Sprint8_WholeWayTests()
    {
        foreach (var create in new Func<DbContext>[] { Diagnostics, Compliance, FollowUp }) { using var db = create(); db.Database.EnsureCreated(); }
    }

    public void Dispose() { _a.Dispose(); _b.Dispose(); _c.Dispose(); }

    private static SqliteConnection Open() { var c = new SqliteConnection("Data Source=:memory:"); c.Open(); return c; }
    private NexusDb Diagnostics() => new(new DbContextOptionsBuilder<NexusDb>().UseSqlite(_a).Options);
    private ComplianceDb Compliance() => new(new DbContextOptionsBuilder<ComplianceDb>().UseSqlite(_b).Options);
    private FollowUpDb FollowUp() => new(new DbContextOptionsBuilder<FollowUpDb>().UseSqlite(_c).Options);

    private void AtDiagnostics(Action<DiagnosticsDesk> work) { using var db = Diagnostics(); work(new(_clock, new(), new CasesInDatabase(db))); }
    private void AtCompliance(Action<ComplianceDesk> work) { using var db = Compliance(); work(new(_clock, new ReportFilesInDatabase(db))); }

    // Every message goes to everybody. Each receiver decides alone whether it is interested.
    private void Everybody(Message m)
    {
        using (var db = Compliance()) new ComplianceInbox(db, _clock).Receive(m);
        if (_followUpIsDown) throw new TimeoutException("Follow-up does not answer");
        using (var db = FollowUp()) new FollowUpInbox(db, _clock).Receive(m);
        if (m.Type == NoticeRequestedV1.Name) _mailbox.Add(m.Read<NoticeRequestedV1>());
    }

    private void BackgroundWork()
    {
        using (var db = FollowUp()) new DeadlineTimer(db, _clock).Tick();
        foreach (var create in new Func<DbContext>[] { Diagnostics, Compliance, FollowUp }) { using var db = create(); new OutboxRelay(db, Everybody, () => _clock.UtcNow).SendWaiting(); }
    }

    private void At(DateTimeOffset now, Action work) { _clock.UtcNow = now; work(); BackgroundWork(); }

    private void OpenCase() => AtDiagnostics(d => { d.OpenCase("RCA-1", "U1"); d.AddEvidence("RCA-1", "U1.FW.FV104.POS", T, T.AddMinutes(4), "latency above 200 ms"); d.ScoreHypothesis("RCA-1", "FV-104", 0.66m); });
    private void CloseCase() => AtDiagnostics(d => d.CloseCase("RCA-1", "FV-104", "engineer-2210"));
    private IncidentFollowUp Process() { using var db = FollowUp(); return db.FollowUps.Single(); }

    [Fact]
    public void An_incident_is_followed_from_the_opening_to_the_report()
    {
        At(T, OpenCase);
        Assert.Equal(Stage.Investigating, Process().Stage);
        At(T.AddHours(73), () => { });
        Assert.Equal("EngineerOnDuty", Assert.Single(_mailbox).Role);
        At(T.AddHours(80), CloseCase);
        Assert.Equal(Stage.Reporting, Process().Stage);
        At(T.AddDays(10), () => AtCompliance(c => c.Submit("RCA-1", "danai")));
        Assert.Equal(Stage.Done, Process().Stage);
        At(T.AddDays(100), () => { });
        Assert.Single(_mailbox);
    }

    [Fact]
    public void If_one_of_two_receivers_is_down_the_other_one_handles_the_message_only_once()
    {
        At(T, OpenCase);
        _followUpIsDown = true;
        At(T.AddHours(10), CloseCase);
        At(T.AddHours(11), () => { });                                      // Compliance gets the same message again and again
        _followUpIsDown = false;
        At(T.AddHours(12), () => { });
        Assert.Equal(Stage.Reporting, Process().Stage);
        using var db = Compliance();
        Assert.Single(db.Reports);
    }

    [Fact]
    public void Two_timers_at_the_same_moment_send_one_reminder()
    {
        At(T, OpenCase);
        _clock.UtcNow = T.AddHours(73);
        using var slow = FollowUp();
        var timer = new DeadlineTimer(slow, _clock, beforeSaving: () => { using var fast = FollowUp(); new DeadlineTimer(fast, _clock).Tick(); });
        Assert.ThrowsAny<DbUpdateException>(timer.Tick);
        BackgroundWork();
        Assert.Single(_mailbox);
    }

    /* ---------- the whole map ---------- */

    [Fact]
    public void The_context_map_of_the_finished_system()
    {
        const string kernel = "Nexus.Kernel", contracts = "Nexus.Contracts", messaging = "Nexus.Messaging";
        var map = new Dictionary<Type, string[]>
        {
            [typeof(IClock)] = [], [typeof(CauseEstablishedV1)] = [], [typeof(Message)] = [],
            [typeof(Nexus.Alarms.AlarmFlood)] = [kernel], [typeof(RootCauseCase)] = [kernel], [typeof(ReportFile)] = [kernel], [typeof(IncidentFollowUp)] = [kernel],
            [typeof(NexusDb)] = [kernel, contracts, messaging, "Nexus.Diagnostics"],
            [typeof(ComplianceDb)] = [kernel, contracts, messaging, "Nexus.Compliance"],
            [typeof(FollowUpDb)] = [kernel, contracts, messaging, "Nexus.FollowUp"]
        };
        foreach (var (type, allowed) in map)
            Assert.Empty(type.Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Nexus.")).Except(allowed));
    }
}
