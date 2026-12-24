using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Nexus.Diagnostics;
using Nexus.Storage;
using Xunit;

public sealed class Sprint5_DatabaseTests : IDisposable
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    private sealed class FixedClock : IClock { public DateTimeOffset UtcNow => T; }

    // A real SQLite database in memory. It lives as long as this connection.
    private readonly SqliteConnection _connection = new("Data Source=:memory:");
    private readonly DbContextOptions<NexusDb> _options;

    public Sprint5_DatabaseTests()
    {
        _connection.Open();
        _options = new DbContextOptionsBuilder<NexusDb>().UseSqlite(_connection).Options;
        using var db = new NexusDb(_options);
        db.Database.EnsureCreated();
    }

    public void Dispose() => _connection.Dispose();

    // Every request of a user gets its own DbContext, like in a web application.
    private T1 Request<T1>(Func<DiagnosticsDesk, T1> work, EventDispatcher? events = null)
    {
        using var db = new NexusDb(_options);
        return work(new DiagnosticsDesk(new FixedClock(), events ?? new(), new CasesInDatabase(db)));
    }

    private void Request(Action<DiagnosticsDesk> work, EventDispatcher? events = null) =>
        Request(desk => { work(desk); return 0; }, events);

    private void AnInvestigatedCase(string id = "RCA-1") => Request(desk =>
    {
        desk.OpenCase(id, "U1");
        desk.AddEvidence(id, "U1.FW.FV104.POS", T, T.AddMinutes(4), "latency above 200 ms");
        desk.ScoreHypothesis(id, "FV-104", 0.66m);
        desk.ScoreHypothesis(id, "RCP-1B", 0.07m);
    });

    /* ---------- a case comes back as it was ---------- */

    [Fact]
    public void A_case_comes_back_with_everything_inside()
    {
        AnInvestigatedCase();
        Request(desk => desk.RejectHypothesis("RCA-1", "RCP-1B", "vibration began later"));
        Request(desk => desk.CloseCase("RCA-1", "FV-104", "engineer-2210"));

        using var db = new NexusDb(_options);
        var c = new CasesInDatabase(db).Find("RCA-1")!;
        Assert.Equal(new Evidence(SignalTag.Parse("U1.FW.FV104.POS"), new TimeWindow(T, T.AddMinutes(4)), "latency above 200 ms"), Assert.Single(c.Evidence));
        Assert.Equal(new Verdict("FV-104", new ConfidenceScore(0.66m), "engineer-2210", T), c.Verdict);
        Assert.Equal("vibration began later", c.Hypotheses.Single(h => h.Cause == "RCP-1B").RejectedBecause);
        Assert.Equal(CaseStatus.Closed, c.Status);
    }

    [Fact]
    public void A_loaded_case_still_guards_its_rules()
    {
        AnInvestigatedCase();
        Request(desk => desk.CloseCase("RCA-1", "FV-104", "engineer-2210"));
        Assert.Throws<DomainRuleViolation>(() => Request(desk => desk.CloseCase("RCA-1", "RCP-1B", "operator-4417")));
    }

    [Fact]
    public void Loading_is_not_opening()
    {
        AnInvestigatedCase();
        using var db = new NexusDb(_options);
        Assert.Empty(new CasesInDatabase(db).Find("RCA-1")!.TakeEvents());
    }

    [Fact]
    public void The_model_does_not_know_the_database() =>
        Assert.DoesNotContain(typeof(RootCauseCase).Assembly.GetReferencedAssemblies(), a => a.Name!.StartsWith("Microsoft.EntityFrameworkCore"));

    /* ---------- two engineers, one case ---------- */

    [Fact]
    public void Two_saves_at_the_same_moment_do_not_overwrite_each_other()
    {
        AnInvestigatedCase();
        using var one = new NexusDb(_options);
        using var two = new NexusDb(_options);
        var (ioanna, petros) = (new CasesInDatabase(one), new CasesInDatabase(two));

        ioanna.Find("RCA-1")!.CloseWithVerdict("FV-104", "engineer-2210", T);
        petros.Find("RCA-1")!.CloseWithVerdict("RCP-1B", "operator-4417", T);       // allowed: his copy is still open
        ioanna.Save();
        Assert.Throws<ConcurrentChange>(petros.Save);

        Assert.Contains("verdict: FV-104", Request(desk => desk.Summary("RCA-1")));
    }

    [Fact]
    public void New_evidence_counts_as_a_change_of_the_case()
    {
        AnInvestigatedCase();
        using var one = new NexusDb(_options);
        using var two = new NexusDb(_options);
        var (ioanna, petros) = (new CasesInDatabase(one), new CasesInDatabase(two));

        ioanna.Find("RCA-1")!.AddEvidence(new Evidence(SignalTag.Parse("U1.RCP1B.VIB"), new TimeWindow(T, T.AddMinutes(1)), "vibration began first"));
        petros.Find("RCA-1")!.CloseWithVerdict("FV-104", "operator-4417", T);       // without knowing the new evidence
        ioanna.Save();
        Assert.Throws<ConcurrentChange>(petros.Save);
    }

    [Fact]
    public void A_decision_is_about_the_version_on_the_screen()
    {
        AnInvestigatedCase();
        var onTheScreen = Request(desk => desk.VersionOf("RCA-1"));                 // 14:00, the page is open
        Request(desk => desk.AddEvidence("RCA-1", "U1.RCP1B.VIB", T, T.AddMinutes(1), "vibration began first"));    // 14:05, somebody else

        Assert.Throws<ConcurrentChange>(() => Request(desk => desk.CloseCase("RCA-1", "FV-104", "engineer-2210", onTheScreen)));    // 14:10
        Assert.Contains("Open, 2 evidence", Request(desk => desk.Summary("RCA-1")));
    }

    [Fact]
    public void The_same_id_cannot_be_opened_by_two_desks()
    {
        using var one = new NexusDb(_options);
        using var two = new NexusDb(_options);
        var (first, second) = (new CasesInDatabase(one), new CasesInDatabase(two));
        Assert.Null(first.Find("RCA-9"));
        Assert.Null(second.Find("RCA-9"));                                          // both have looked, and the id is free
        first.Add(RootCauseCase.Open("RCA-9", "U1", T));
        second.Add(RootCauseCase.Open("RCA-9", "U2", T));
        first.Save();
        Assert.Throws<ConcurrentChange>(second.Save);
    }

    /* ---------- news only after saving ---------- */

    private sealed class NeverSaves : ICaseRepository
    {
        private readonly RootCauseCase _case = Prepared();
        public RootCauseCase? Find(string id) => _case;
        public void Add(RootCauseCase newCase) { }
        public void Save() => throw new ConcurrentChange("RCA-1");

        private static RootCauseCase Prepared()
        {
            var c = RootCauseCase.Open("RCA-1", "U1", T);
            c.AddEvidence(new Evidence(SignalTag.Parse("U1.FW.FV104.POS"), new TimeWindow(T, T.AddMinutes(4)), "slow"));
            c.Score("FV-104", new ConfidenceScore(0.66m));
            return c;
        }
    }

    [Fact]
    public void If_saving_fails_nobody_hears_about_it()
    {
        var (events, news) = (new EventDispatcher(), new List<CaseClosed>());
        events.On<CaseClosed>(news.Add);
        var desk = new DiagnosticsDesk(new FixedClock(), events, new NeverSaves());
        Assert.Throws<ConcurrentChange>(() => desk.CloseCase("RCA-1", "FV-104", "engineer-2210"));
        Assert.Empty(news);
        Assert.Empty(desk.Audit);
    }

    /* ---------- the list on the screen ---------- */

    [Fact]
    public void The_board_shows_open_cases_with_their_leading_cause()
    {
        AnInvestigatedCase("RCA-1");
        AnInvestigatedCase("RCA-2");
        Request(desk => desk.OpenCase("RCA-3", "U2"));
        Request(desk => desk.CloseCase("RCA-1", "FV-104", "engineer-2210"));
        Request(desk => desk.RejectHypothesis("RCA-2", "FV-104", "the valve was tested"));

        using var db = new NexusDb(_options);
        Assert.Equal([new CaseLine("RCA-2", "U1", 1, "RCP-1B"), new CaseLine("RCA-3", "U2", 0, null)], new CaseBoard(db).OpenCases());
        Assert.Empty(db.ChangeTracker.Entries());                                   // not a single case was built
    }
}
