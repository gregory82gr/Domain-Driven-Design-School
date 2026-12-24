using Nexus.Kernel;

namespace Nexus.Diagnostics;

public enum CaseStatus { Open, Closed }

/// <summary>The conclusion of a case: the cause, how sure we were, who signed it and when.</summary>
public sealed record Verdict(string Cause, ConfidenceScore Confidence, string IssuedBy, DateTimeOffset IssuedAt);

/// <summary>
/// The aggregate root of an investigation. Evidence, hypotheses and verdict change only through its methods,
/// so the case always tells one consistent story.
/// </summary>
public sealed class RootCauseCase : AggregateRoot
{
    private readonly List<Evidence> _evidence = [];
    private readonly List<Hypothesis> _hypotheses = [];

    private RootCauseCase(string id, string unitId, DateTimeOffset openedAt) => (Id, UnitId, OpenedAt) = (id, unitId, openedAt);

    public static RootCauseCase Open(string id, string unitId, DateTimeOffset openedAt)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new DomainRuleViolation("A case needs an id.");
        if (string.IsNullOrWhiteSpace(unitId)) throw new DomainRuleViolation("A case is about one unit.");
        var opened = new RootCauseCase(id, unitId, openedAt);
        opened.Announce(new CaseOpened(id, unitId, openedAt));
        return opened;
    }

    public string Id { get; }
    public string UnitId { get; }                       // another aggregate: only its id
    public DateTimeOffset OpenedAt { get; }
    public Verdict? Verdict { get; private set; }
    public CaseStatus Status => Verdict is null ? CaseStatus.Open : CaseStatus.Closed;
    public IReadOnlyList<Evidence> Evidence => _evidence.AsReadOnly();
    public IReadOnlyList<Hypothesis> Hypotheses => _hypotheses.AsReadOnly();
    public Hypothesis? Leading => _hypotheses.Where(h => !h.IsRejected).MaxBy(h => h.Confidence);

    /// <returns>False when the case already had this evidence.</returns>
    public bool AddEvidence(Evidence evidence)
    {
        MustBeOpen();
        if (_evidence.Contains(evidence)) return false;
        _evidence.Add(evidence);
        Announce(new EvidenceAdded(Id, evidence));
        return true;
    }

    public void Score(string cause, ConfidenceScore confidence)
    {
        MustBeOpen();
        if (string.IsNullOrWhiteSpace(cause)) throw new DomainRuleViolation("A hypothesis names a cause.");
        if (Find(cause) is not { } known) _hypotheses.Add(new Hypothesis(cause, confidence));
        else if (known.IsRejected) throw new DomainRuleViolation($"{cause} was rejected: {known.RejectedBecause}");
        else known.Rescore(confidence);
    }

    public void Reject(string cause, string reason)
    {
        MustBeOpen();
        if (string.IsNullOrWhiteSpace(reason)) throw new DomainRuleViolation("A rejection needs a reason.");
        var hypothesis = Find(cause) ?? throw new DomainRuleViolation($"{cause} is not a hypothesis of this case.");
        if (hypothesis.IsRejected) throw new DomainRuleViolation($"{cause} is already rejected.");
        hypothesis.Reject(reason);                      // it stays in the case: ruling it out is part of the story
        Announce(new HypothesisRejected(Id, cause, reason));
    }

    public void CloseWithVerdict(string cause, string issuedBy, DateTimeOffset issuedAt)
    {
        MustBeOpen();
        if (string.IsNullOrWhiteSpace(issuedBy)) throw new DomainRuleViolation("Somebody must sign the verdict.");
        if (_evidence.Count == 0) throw new DomainRuleViolation("A case can't close without evidence.");
        var hypothesis = Find(cause) ?? throw new DomainRuleViolation($"{cause} is not a hypothesis of this case.");
        if (hypothesis.IsRejected) throw new DomainRuleViolation($"{cause} was rejected, so it can't be the verdict.");
        Verdict = new Verdict(cause, hypothesis.Confidence, issuedBy, issuedAt);
        Announce(new CaseClosed(Id, Verdict));
    }

    private Hypothesis? Find(string cause) => _hypotheses.Find(h => h.Cause == cause);

    private void MustBeOpen()
    {
        if (Status == CaseStatus.Closed) throw new DomainRuleViolation($"Case {Id} is closed.");
    }
}
