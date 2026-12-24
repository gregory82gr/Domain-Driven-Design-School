using Nexus.Diagnostics;
using Xunit;

public class Sprint4_EventTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);
    private static readonly Evidence Latency = new(SignalTag.Parse("U1.FW.FV104.POS"), new TimeWindow(T, T.AddMinutes(4)), "latency above 200 ms");

    private sealed class FixedClock : IClock { public DateTimeOffset UtcNow { get; set; } = T; }

    private readonly FixedClock _clock = new();
    private readonly EventDispatcher _events = new();

    private static Alarm At(double minutes, int number = 1) => new(SignalTag.Parse($"U1.ALARM.A{number}"), T.AddMinutes(minutes));
    private static List<Alarm> Alarms(int count, double everyMinutes) => [.. Enumerable.Range(0, count).Select(i => At(i * everyMinutes, i))];

    /* ---------- a case announces what happened ---------- */

    [Fact]
    public void Closing_a_case_announces_the_verdict_once()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.AddEvidence(Latency);
        c.Score("FV-104", new ConfidenceScore(0.66m));
        c.TakeEvents();                                                     // not interesting here
        c.CloseWithVerdict("FV-104", "engineer-2210", T.AddHours(2));

        var closed = Assert.IsType<CaseClosed>(Assert.Single(c.TakeEvents()));
        Assert.Equal(new CaseClosed("RCA-1", new Verdict("FV-104", new ConfidenceScore(0.66m), "engineer-2210", T.AddHours(2))), closed);
        Assert.Empty(c.TakeEvents());                                       // handed out once
    }

    [Fact]
    public void A_refused_request_announces_nothing()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.TakeEvents();
        Assert.Throws<DomainRuleViolation>(() => c.CloseWithVerdict("FV-104", "engineer-2210", T));
        Assert.Empty(c.TakeEvents());
    }

    [Fact]
    public void Evidence_that_was_known_already_is_no_news()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.AddEvidence(Latency);
        c.AddEvidence(Latency);
        Assert.Collection(c.TakeEvents(), e => Assert.IsType<CaseOpened>(e), e => Assert.IsType<EvidenceAdded>(e));
    }

    [Fact]
    public void A_rejection_announces_its_reason()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.Score("FT-7", new ConfidenceScore(0.02m));
        c.Reject("FT-7", "the sensor cross-checks healthy");
        Assert.Contains(new HypothesisRejected("RCA-1", "FT-7", "the sensor cross-checks healthy"), c.TakeEvents());
    }

    /* ---------- listeners ---------- */

    [Fact]
    public void A_new_listener_needs_no_change_in_the_case()
    {
        var reports = new List<string>();
        _events.On<CaseClosed>(e => reports.Add($"{e.CaseId} due {e.Verdict.IssuedAt.AddDays(30):yyyy-MM-dd}"));
        CloseOneCase(new DiagnosticsDesk(_clock, _events));
        Assert.Equal(["RCA-1 due 2026-05-18"], reports);
    }

    [Fact]
    public void A_listener_that_fails_does_not_stop_the_others()
    {
        _events.On<CaseClosed>(_ => throw new InvalidOperationException("the mail server is down"));
        var desk = new DiagnosticsDesk(_clock, _events);
        CloseOneCase(desk);
        Assert.Contains("Closed", desk.Summary("RCA-1"));
        Assert.EndsWith("engineer-2210 closed RCA-1: FV-104", desk.Audit[^1]);
        Assert.Contains("the mail server is down", Assert.Single(_events.Failures));
    }

    private static void CloseOneCase(DiagnosticsDesk desk)
    {
        desk.OpenCase("RCA-1", "U1");
        desk.AddEvidence("RCA-1", "U1.FW.FV104.POS", T, T.AddMinutes(4), "latency above 200 ms");
        desk.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        desk.CloseCase("RCA-1", "FV-104", "engineer-2210");
    }

    /* ---------- the flood ---------- */

    [Fact]
    public void Ten_alarms_in_ten_minutes_are_a_flood()
    {
        var flood = AlarmFlood.TryDetect("FL-1", "U1", Alarms(10, everyMinutes: 0.5));
        Assert.NotNull(flood);
        Assert.Equal(T, flood.Began);
        Assert.Equal(new FloodDetected("FL-1", "U1", T), Assert.Single(flood.TakeEvents()));
    }

    [Fact]
    public void Nine_alarms_are_not_a_flood() =>
        Assert.Null(AlarmFlood.TryDetect("FL-1", "U1", Alarms(9, everyMinutes: 0.1)));

    [Fact]
    public void Ten_alarms_in_an_hour_are_not_a_flood() =>
        Assert.Null(AlarmFlood.TryDetect("FL-1", "U1", Alarms(10, everyMinutes: 6)));

    [Fact]
    public void A_flood_is_over_after_ten_quiet_minutes()
    {
        var flood = AlarmFlood.TryDetect("FL-1", "U1", Alarms(10, everyMinutes: 0.5))!;     // the last one after 4.5 minutes
        flood.Record(At(6, 11));
        flood.TakeEvents();

        Assert.False(flood.EndIfQuiet(T.AddMinutes(15.9)));
        Assert.True(flood.EndIfQuiet(T.AddMinutes(16)));
        Assert.False(flood.EndIfQuiet(T.AddMinutes(30)));                   // it doesn't end twice
        Assert.Equal(new FloodEnded("FL-1", "U1", 11, T, T.AddMinutes(6)), Assert.Single(flood.TakeEvents()));
    }

    [Fact]
    public void A_flood_that_is_over_takes_no_more_alarms()
    {
        var flood = AlarmFlood.TryDetect("FL-1", "U1", Alarms(10, everyMinutes: 0.5))!;
        flood.EndIfQuiet(T.AddHours(1));
        Assert.Throws<DomainRuleViolation>(() => flood.Record(At(61)));
    }

    /* ---------- from alarms to a case ---------- */

    [Fact]
    public void Forty_seven_alarms_open_one_case_and_name_no_cause()
    {
        var desk = new DiagnosticsDesk(_clock, _events);
        var alarms = new AlarmDesk(_clock, _events);
        FloodPolicy.Apply(_events, desk);

        for (var i = 0; i < 47; i++) alarms.Raise("U1", $"U1.ALARM.A{i}", T.AddSeconds(i * 5));

        Assert.Equal("RCA-FL-1 Open, 0 evidence, top cause: none, verdict: none", desk.Summary("RCA-FL-1"));
        Assert.Equal(["17:07:58 flood FL-1 on U1"], alarms.Audit);                 // since sprint 6, each context
        Assert.Equal(["17:07:58 opened RCA-FL-1"], desk.Audit);                   // keeps its own trail
    }

    [Fact]
    public void Units_do_not_share_a_flood()
    {
        var detected = new List<FloodDetected>();
        _events.On<FloodDetected>(detected.Add);
        var alarms = new AlarmDesk(_clock, _events);
        for (var i = 0; i < 9; i++)
        {
            alarms.Raise("U1", $"U1.ALARM.A{i}", T.AddSeconds(i));
            alarms.Raise("U2", $"U2.ALARM.A{i}", T.AddSeconds(i));
        }
        Assert.Empty(detected);                                             // 18 alarms, but 9 on each unit
        alarms.Raise("U2", "U2.ALARM.A9", T.AddSeconds(9));
        Assert.Equal("U2", Assert.Single(detected).UnitId);
    }

    [Fact]
    public void After_the_quiet_a_new_flood_can_begin()
    {
        var (detected, ended) = (new List<FloodDetected>(), new List<FloodEnded>());
        _events.On<FloodDetected>(detected.Add);
        _events.On<FloodEnded>(ended.Add);
        var alarms = new AlarmDesk(_clock, _events);

        for (var i = 0; i < 10; i++) alarms.Raise("U1", $"U1.ALARM.A{i}", T.AddSeconds(i));
        _clock.UtcNow = T.AddMinutes(20);
        alarms.CheckForQuiet();
        Assert.Single(ended);

        for (var i = 0; i < 10; i++) alarms.Raise("U1", $"U1.ALARM.A{i}", T.AddHours(1).AddSeconds(i));
        Assert.Equal(["FL-1", "FL-2"], detected.Select(d => d.FloodId));
    }
}
