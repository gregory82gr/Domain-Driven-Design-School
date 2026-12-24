using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Nexus.Compliance;
using Nexus.Compliance.Storage;
using Nexus.Contracts;
using Nexus.Diagnostics;
using Nexus.Kernel;
using Nexus.Messaging;
using Nexus.Storage;
using Xunit;

public sealed class Sprint7_MessageTests : IDisposable
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    private sealed class FixedClock : IClock { public DateTimeOffset UtcNow { get; set; } = T; }

    // Two contexts, two databases. No transaction can span both.
    private readonly SqliteConnection _diagnostics = Open(), _compliance = Open();
    private readonly FixedClock _clock = new();

    public Sprint7_MessageTests()
    {
        using var a = Diagnostics(); a.Database.EnsureCreated();
        using var b = Compliance(); b.Database.EnsureCreated();
    }

    public void Dispose() { _diagnostics.Dispose(); _compliance.Dispose(); }

    private static SqliteConnection Open() { var c = new SqliteConnection("Data Source=:memory:"); c.Open(); return c; }
    private NexusDb Diagnostics() => new(new DbContextOptionsBuilder<NexusDb>().UseSqlite(_diagnostics).Options);
    private ComplianceDb Compliance() => new(new DbContextOptionsBuilder<ComplianceDb>().UseSqlite(_compliance).Options);

    private void AtDiagnostics(Action<DiagnosticsDesk> work)
    {
        using var db = Diagnostics();
        work(new DiagnosticsDesk(_clock, new EventDispatcher(), new CasesInDatabase(db)));
    }

    private void AnInvestigatedCase(string id = "RCA-1")
    {
        AtDiagnostics(desk =>
        {
            desk.OpenCase(id, "U1");
            desk.AddEvidence(id, "U1.FW.FV104.POS", T, T.AddMinutes(4), "latency above 200 ms");
            desk.ScoreHypothesis(id, "FV-104", 0.66m);
        });
        Relay(_ => { });                                                    // sprint 8: opening a case is a message too. Here it is already gone.
    }

    private void AClosedCase(string id = "RCA-1")
    {
        AnInvestigatedCase(id);
        Close(id);
    }

    private void Close(string id) => AtDiagnostics(desk => desk.CloseCase(id, "FV-104", "engineer-2210"));

    private List<OutboxMessage> Waiting() { using var db = Diagnostics(); return [.. db.Set<OutboxMessage>().Where(m => m.SentAt == null).OrderBy(m => m.Number)]; }

    // The relay runs in the background, again and again. Here we press the button ourselves.
    private int Relay(Action<Message> send) { using var db = Diagnostics(); return new OutboxRelay(db, send, () => _clock.UtcNow).SendWaiting(); }

    private void Deliver(Message message) { using var db = Compliance(); new ComplianceInbox(db, _clock).Receive(message); }

    private List<ReportFile> Reports() { using var db = Compliance(); return [.. db.Reports]; }

    /* ---------- outbox: the change and its message, or neither ---------- */

    [Fact]
    public void A_closed_case_leaves_a_message_in_the_same_database()
    {
        AClosedCase();
        var waiting = Assert.Single(Waiting());
        Assert.Equal(CauseEstablishedV1.Name, waiting.Type);
        Assert.Empty(Reports());                                            // nobody has sent it yet
    }

    [Fact]
    public void If_the_change_is_not_saved_there_is_no_message()
    {
        AnInvestigatedCase();
        using var mine = Diagnostics();
        var cases = new CasesInDatabase(mine);
        cases.Find("RCA-1")!.CloseWithVerdict("FV-104", "engineer-2210", T);
        AtDiagnostics(desk => desk.ScoreHypothesis("RCA-1", "RCP-1B", 0.9m)); // somebody else is faster

        Assert.Throws<ConcurrentChange>(cases.Save);
        Assert.Empty(Waiting());
    }

    [Fact]
    public void What_happens_inside_the_context_stays_inside()
    {
        AnInvestigatedCase();                                               // opened, evidence, a score
        AtDiagnostics(desk => desk.RejectHypothesis("RCA-1", "FV-104", "wrong valve"));
        Assert.Empty(Waiting());
    }

    /* ---------- the contract ---------- */

    [Fact]
    public void The_text_on_the_wire_is_exactly_what_was_agreed()
    {
        AClosedCase();
        Assert.Equal("""{"IncidentNumber":"RCA-1","Component":"FV-104","EstablishedAt":"2026-04-18T17:07:58+00:00"}""", Waiting().Single().Body);
    }

    [Fact]
    public void A_message_from_the_archive_can_still_be_read()
    {
        Deliver(new Message(Guid.NewGuid(), "diagnostics.cause-established.v1", """{"IncidentNumber":"RCA-0","Component":"P-101","EstablishedAt":"2026-01-02T03:04:05+00:00"}"""));
        Assert.Equal(new ReportedCause("P-101", new(2026, 1, 2, 3, 4, 5, TimeSpan.Zero)), Assert.Single(Reports()).Cause);
    }

    /* ---------- relay: sooner or later, at least once ---------- */

    [Fact]
    public void The_relay_brings_the_message_to_compliance()
    {
        AClosedCase();
        Assert.Equal(1, Relay(Deliver));
        var report = Assert.Single(Reports());
        Assert.Equal(("RCA-1", T.AddDays(30)), (report.IncidentNumber, report.DueAt));
        Assert.Equal(0, Relay(Deliver));                                    // sent is sent
    }

    [Fact]
    public void If_compliance_is_down_the_message_waits_and_the_order_stays()
    {
        AnInvestigatedCase("RCA-1");
        AnInvestigatedCase("RCA-2");
        Close("RCA-1");
        Close("RCA-2");
        Assert.Equal(0, Relay(_ => throw new TimeoutException("Compliance does not answer")));
        Assert.Equal(["RCA-1", "RCA-2"], Waiting().Select(m => m.Body.Contains("RCA-1") ? "RCA-1" : "RCA-2"));
        Assert.Equal((1, "Compliance does not answer"), (Waiting()[0].Attempts, Waiting()[0].LastProblem));

        Assert.Equal(2, Relay(Deliver));
        Assert.Equal(2, Reports().Count);
    }

    /* ---------- inbox: twice is the same as once ---------- */

    [Fact]
    public void A_power_cut_after_delivery_sends_the_message_again_and_nothing_bad_happens()
    {
        AClosedCase();
        Relay(m => { Deliver(m); throw new Exception("power cut"); });      // delivered, but we never learned it
        Assert.Single(Reports());
        Assert.Equal(1, Relay(Deliver));                                    // so it is sent a second time
        Assert.Single(Reports());
    }

    [Fact]
    public void The_same_message_at_two_doors_at_once_is_handled_once()
    {
        AClosedCase();
        var message = Waiting().Single().ToMessage();
        using var slow = Compliance();
        var inbox = new ComplianceInbox(slow, _clock, beforeSaving: () => Deliver(message));    // while we work, the other one finishes

        Assert.ThrowsAny<DbUpdateException>(() => inbox.Receive(message));  // our whole work is undone. The relay will come again.
        Assert.Single(Reports());
        Deliver(message);
        Assert.Single(Reports());
    }

    [Fact]
    public void Messages_that_do_not_concern_us_are_ignored()
    {
        Deliver(new Message(Guid.NewGuid(), "alarms.flood-ended.v1", "{}"));
        Assert.Empty(Reports());
    }

    /* ---------- compliance has its own memory now ---------- */

    [Fact]
    public void Deadlines_survive_a_restart()
    {
        AClosedCase();
        Relay(Deliver);
        _clock.UtcNow = T.AddDays(31);
        using (var db = Compliance()) Assert.Equal("RCA-1", Assert.Single(new ComplianceDesk(_clock, new ReportFilesInDatabase(db)).Overdue()).IncidentNumber);
        using (var db = Compliance()) new ComplianceDesk(_clock, new ReportFilesInDatabase(db)).Submit("RCA-1", "danai");
        using (var db = Compliance()) Assert.Empty(new ComplianceDesk(_clock, new ReportFilesInDatabase(db)).Overdue());
    }

    [Fact]
    public void Each_new_project_uses_only_what_the_map_allows()
    {
        var map = new Dictionary<Type, string[]>
        {
            [typeof(CauseEstablishedV1)] = [],
            [typeof(Message)] = [],
            [typeof(ReportFile)] = ["Nexus.Kernel"],                        // the model doesn't know that messages exist
            [typeof(ComplianceDb)] = ["Nexus.Kernel", "Nexus.Compliance", "Nexus.Contracts", "Nexus.Messaging"]
        };
        foreach (var (type, allowed) in map)
            Assert.Empty(type.Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Nexus.")).Except(allowed));
    }
}
