using System.Reflection;
using Nexus.Diagnostics;
using Xunit;

public class Sprint3_AggregateTests
{
    private static readonly DateTimeOffset T = new(2026, 4, 18, 17, 7, 58, TimeSpan.Zero);
    private static readonly Evidence Latency = new(SignalTag.Parse("U1.FW.FV104.POS"), new TimeWindow(T, T.AddMinutes(4)), "latency above 200 ms");

    private static RootCauseCase Investigated()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.AddEvidence(Latency);
        c.Score("FV-104", new ConfidenceScore(0.66m));
        c.Score("RCP-1B", new ConfidenceScore(0.07m));
        c.Score("FT-7", new ConfidenceScore(0.02m));
        return c;
    }

    [Fact]
    public void A_case_cannot_close_without_evidence()
    {
        var c = RootCauseCase.Open("RCA-1", "U1", T);
        c.Score("FV-104", new ConfidenceScore(0.66m));
        Assert.Throws<DomainRuleViolation>(() => c.CloseWithVerdict("FV-104", "engineer-2210", T));
        Assert.Equal(CaseStatus.Open, c.Status);
        Assert.Null(c.Verdict);
    }

    [Fact]
    public void The_verdict_must_be_one_of_the_hypotheses() =>
        Assert.Throws<DomainRuleViolation>(() => Investigated().CloseWithVerdict("bad luck", "engineer-2210", T));

    [Fact]
    public void A_rejected_hypothesis_cannot_be_the_verdict()
    {
        var c = Investigated();
        c.Reject("FT-7", "the sensor cross-checks healthy");
        Assert.Throws<DomainRuleViolation>(() => c.CloseWithVerdict("FT-7", "engineer-2210", T));
    }

    [Fact]
    public void A_rejected_hypothesis_stays_in_the_case_with_its_reason()
    {
        var c = Investigated();
        c.Reject("FT-7", "the sensor cross-checks healthy");
        var ft7 = Assert.Single(c.Hypotheses, h => h.Cause == "FT-7");
        Assert.True(ft7.IsRejected);
        Assert.Equal("the sensor cross-checks healthy", ft7.RejectedBecause);
    }

    [Theory]
    [InlineData("")]
    [InlineData("  ")]
    public void A_rejection_needs_a_reason(string reason) =>
        Assert.Throws<DomainRuleViolation>(() => Investigated().Reject("FT-7", reason));

    [Fact]
    public void A_rejected_hypothesis_does_not_come_back_with_a_new_score()
    {
        var c = Investigated();
        c.Reject("FT-7", "the sensor cross-checks healthy");
        Assert.Throws<DomainRuleViolation>(() => c.Score("FT-7", new ConfidenceScore(0.9m)));
        Assert.Equal("FV-104", c.Leading!.Cause);
    }

    [Fact]
    public void A_verdict_remembers_how_sure_we_were_and_who_signed_it()
    {
        var c = Investigated();
        c.CloseWithVerdict("FV-104", "engineer-2210", T.AddHours(2));
        Assert.Equal(new Verdict("FV-104", new ConfidenceScore(0.66m), "engineer-2210", T.AddHours(2)), c.Verdict);
        Assert.Equal(CaseStatus.Closed, c.Status);
    }

    [Fact]
    public void A_closed_case_does_not_change()
    {
        var c = Investigated();
        c.CloseWithVerdict("FV-104", "engineer-2210", T);
        var before = c.Verdict;
        Assert.Throws<DomainRuleViolation>(() => c.AddEvidence(Latency with { Note = "found later" }));
        Assert.Throws<DomainRuleViolation>(() => c.Score("RCP-1B", new ConfidenceScore(0.9m)));
        Assert.Throws<DomainRuleViolation>(() => c.Reject("RCP-1B", "too late"));
        Assert.Throws<DomainRuleViolation>(() => c.CloseWithVerdict("RCP-1B", "operator-4417", T));
        Assert.Equal(before, c.Verdict);
        Assert.Single(c.Evidence);
    }

    [Fact]
    public void Nobody_can_reach_the_lists_behind_the_root()
    {
        var c = Investigated();
        Assert.False(c.Evidence is List<Evidence>, "a caller can cast Evidence back to a list and change it");
        Assert.False(c.Hypotheses is List<Hypothesis>, "a caller can cast Hypotheses back to a list and change it");
    }

    [Theory]
    [InlineData(typeof(RootCauseCase))]
    [InlineData(typeof(Hypothesis))]
    public void There_is_no_public_way_around_the_root(Type type)
    {
        Assert.Empty(type.GetConstructors());
        Assert.DoesNotContain(type.GetProperties(), p => p.SetMethod is { IsPublic: true });
        Assert.Empty(type.GetFields(BindingFlags.Public | BindingFlags.Instance));
        if (type == typeof(Hypothesis))
            Assert.DoesNotContain(type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly), m => !m.IsSpecialName);
    }

    [Fact]
    public void The_same_case_id_is_not_opened_twice()
    {
        var desk = new DiagnosticsDesk(new SystemClock());
        desk.OpenCase("RCA-1", "U1");
        Assert.Throws<DomainRuleViolation>(() => desk.OpenCase("RCA-1", "U2"));
    }

    [Fact]
    public void A_refused_request_leaves_no_audit_line()
    {
        var desk = new DiagnosticsDesk(new SystemClock());
        desk.OpenCase("RCA-1", "U1");
        Assert.Throws<DomainRuleViolation>(() => desk.CloseCase("RCA-1", "FV-104", "engineer-2210"));
        Assert.Single(desk.Audit);
    }
}
