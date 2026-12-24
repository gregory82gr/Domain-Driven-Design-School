using Nexus.Diagnostics;
using Xunit;

// What the system does today, including the parts that look wrong. These tests are a safety net, not a wish list.
[Collection("NexusConsole")]     // the console is static: classes that use it must not run at the same time
public class CharacterizationTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    public CharacterizationTests()
    {
        NexusConsole.Reset();
        NexusConsole.OpenCase("RCA-1", "U1");
    }

    private static void Evidence(string tag = "U1.FW.FV104.POS") =>
        NexusConsole.AddEvidence("RCA-1", tag, T, T.AddMinutes(4), "actuator latency above 200 ms");

    [Fact]
    public void A_new_case_is_open_and_empty() =>
        Assert.Equal("RCA-1 Open, 0 evidence, top cause: none, verdict: none", NexusConsole.Summary("RCA-1"));

    [Fact]
    public void The_top_cause_is_the_one_with_the_highest_score()
    {
        NexusConsole.ScoreHypothesis("RCA-1", "RCP-1B", 0.07m);
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        Assert.Equal("RCA-1 Open, 0 evidence, top cause: FV-104, verdict: none", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void A_rejected_cause_is_no_longer_the_top_cause()
    {
        NexusConsole.ScoreHypothesis("RCA-1", "FT-7", 0.90m);
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.RejectHypothesis("RCA-1", "FT-7", "the sensor cross-checks healthy");
        Assert.Contains("top cause: FV-104", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void Closing_a_case_records_the_verdict()
    {
        Evidence();
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.CloseCase("RCA-1", "FV-104", "engineer-2210");
        Assert.Equal("RCA-1 Closed, 1 evidence, top cause: FV-104, verdict: FV-104", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void Opening_adding_evidence_and_closing_each_leave_an_audit_line()
    {
        Evidence();
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.CloseCase("RCA-1", "FV-104", "engineer-2210");
        Assert.Collection(NexusConsole.Audit,
            a => Assert.EndsWith("opened RCA-1", a),
            a => Assert.EndsWith("evidence U1.FW.FV104.POS on RCA-1", a),
            a => Assert.EndsWith("engineer-2210 closed RCA-1: FV-104", a));
    }

    [Fact]
    public void A_percentage_is_imported_as_the_same_kind_of_score()      // was a known bug until sprint 2
    {
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.ImportScore("RCA-1", "RCP-1B", 7m);
        Assert.Contains("top cause: FV-104", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void The_same_signal_in_two_spellings_counts_once()            // was a known bug until sprint 2
    {
        Evidence("U1.FW.FV104.POS");
        Evidence(" u1.fw.fv104.pos");
        Assert.Contains("1 evidence", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void A_case_cannot_close_without_evidence()                    // was a known bug until sprint 3
    {
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        Assert.Throws<DomainRuleViolation>(() => NexusConsole.CloseCase("RCA-1", "FV-104", "nightly-import"));
        Assert.Contains("Open, 0 evidence", NexusConsole.Summary("RCA-1"));
    }

    [Fact]
    public void A_closed_case_keeps_its_verdict()                         // was a known bug until sprint 3
    {
        Evidence();
        NexusConsole.ScoreHypothesis("RCA-1", "FV-104", 0.66m);
        NexusConsole.ScoreHypothesis("RCA-1", "RCP-1B", 0.07m);
        NexusConsole.CloseCase("RCA-1", "FV-104", "engineer-2210");
        Assert.Throws<DomainRuleViolation>(() => NexusConsole.CloseCase("RCA-1", "RCP-1B", "operator-4417"));
        Assert.Contains("verdict: FV-104", NexusConsole.Summary("RCA-1"));
    }
}
