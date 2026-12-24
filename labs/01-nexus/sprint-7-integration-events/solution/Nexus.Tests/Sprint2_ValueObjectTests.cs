using Nexus.Diagnostics;
using Xunit;

public class Sprint2_ValueObjectTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);

    [Fact]
    public void Two_tags_with_the_same_text_are_the_same_tag() =>
        Assert.Equal(SignalTag.Parse("U1.FW.FV104.POS"), SignalTag.Parse(" u1.fw.fv104.pos "));

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("valve")]
    [InlineData("U1..POS")]
    [InlineData("U1.FW valve")]
    [InlineData("U1.FW.")]
    public void Text_that_is_not_a_tag_is_refused(string? text) =>
        Assert.Throws<ArgumentException>(() => SignalTag.Parse(text!));

    [Theory]
    [InlineData(-0.01)]
    [InlineData(1.01)]
    [InlineData(66)]
    public void A_score_outside_0_to_1_is_refused(double value) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => new ConfidenceScore((decimal)value));

    [Fact]
    public void Both_ends_of_the_scale_are_valid()
    {
        Assert.Equal(0m, new ConfidenceScore(0m).Value);
        Assert.Equal(1m, new ConfidenceScore(1m).Value);
    }

    [Fact]
    public void Sixty_six_percent_is_0_66() =>
        Assert.Equal(new ConfidenceScore(0.66m), ConfidenceScore.FromPercent(66m));

    [Fact]
    public void Scores_can_be_compared() =>
        Assert.True(new ConfidenceScore(0.66m).CompareTo(new ConfidenceScore(0.07m)) > 0);

    [Fact]
    public void Even_a_score_nobody_filled_in_is_valid() =>
        Assert.Equal(new ConfidenceScore(0m), default(ConfidenceScore));

    [Fact]
    public void A_window_must_end_after_it_starts()
    {
        Assert.Throws<ArgumentException>(() => new TimeWindow(T, T));
        Assert.Throws<ArgumentException>(() => new TimeWindow(T, T.AddSeconds(-1)));
    }

    [Fact]
    public void A_window_knows_what_happened_inside_it()
    {
        var flood = new TimeWindow(T, T.AddMinutes(4));
        Assert.True(flood.Contains(T));
        Assert.True(flood.Contains(T.AddMinutes(4)));
        Assert.False(flood.Contains(T.AddMinutes(5)));
        Assert.Equal(TimeSpan.FromMinutes(4), flood.Length);
    }

    [Fact]
    public void Bad_input_changes_nothing()
    {
        var desk = new DiagnosticsDesk(new SystemClock());
        desk.OpenCase("RCA-1", "U1");
        Assert.Throws<ArgumentException>(() => desk.AddEvidence("RCA-1", "valve", T, T.AddMinutes(4), "slow"));
        Assert.Throws<ArgumentException>(() => desk.AddEvidence("RCA-1", "U1.FW.FV104.POS", T, T, "slow"));
        Assert.Throws<ArgumentOutOfRangeException>(() => desk.ScoreHypothesis("RCA-1", "FV-104", 66m));
        Assert.Equal("RCA-1 Open, 0 evidence, top cause: none, verdict: none", desk.Summary("RCA-1"));
        Assert.Single(desk.Audit);
    }
}
