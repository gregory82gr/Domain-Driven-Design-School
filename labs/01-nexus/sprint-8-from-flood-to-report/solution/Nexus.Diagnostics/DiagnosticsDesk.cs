using Nexus.Kernel;

namespace Nexus.Diagnostics;

// Finds the case, asks it to do something, and passes on what the case announced. Who listens is not its business.
public sealed class DiagnosticsDesk
{
    private readonly ICaseRepository _cases;
    private readonly IClock _clock;
    private readonly EventDispatcher _events;
    private readonly AuditTrail _audit;

    public DiagnosticsDesk(IClock clock) : this(clock, new EventDispatcher()) { }

    public DiagnosticsDesk(IClock clock, EventDispatcher events) : this(clock, events, new CasesInMemory()) { }

    public DiagnosticsDesk(IClock clock, EventDispatcher events, ICaseRepository cases)
    {
        (_clock, _events, _cases, _audit) = (clock, events, cases, new AuditTrail(clock));
        events.On<CaseOpened>(e => _audit.Write($"opened {e.CaseId}"));
        events.On<EvidenceAdded>(e => _audit.Write($"evidence {e.Evidence.Tag} on {e.CaseId}"));
        events.On<HypothesisRejected>(e => _audit.Write($"rejected {e.Cause} on {e.CaseId}"));
        events.On<CaseClosed>(e => _audit.Write($"{e.Verdict.IssuedBy} closed {e.CaseId}: {e.Verdict.Cause}"));
    }

    public IReadOnlyList<string> Audit => _audit.Lines;

    public void OpenCase(string id, string unit)
    {
        if (_cases.Find(id) is not null) throw new DomainRuleViolation($"Case {id} already exists.");
        var opened = RootCauseCase.Open(id, unit, _clock.UtcNow);
        _cases.Add(opened);
        _cases.Save();
        _events.Publish(opened.TakeEvents());
    }

    public void AddEvidence(string id, string tag, DateTimeOffset from, DateTimeOffset to, string note)
    {
        var evidence = new Evidence(SignalTag.Parse(tag), new TimeWindow(from, to), note);
        Change(id, c => c.AddEvidence(evidence));
    }

    public void ScoreHypothesis(string id, string cause, decimal score) => Change(id, c => c.Score(cause, new ConfidenceScore(score)));

    public void ImportScore(string id, string cause, decimal percent) => Change(id, c => c.Score(cause, ConfidenceScore.FromPercent(percent)));

    public void RejectHypothesis(string id, string cause, string reason) => Change(id, c => c.Reject(cause, reason));

    /// <param name="seenVersion">The version that the user had on the screen when they decided.</param>
    public void CloseCase(string id, string verdict, string user, int? seenVersion = null) =>
        Change(id, c => c.CloseWithVerdict(verdict, user, _clock.UtcNow), seenVersion);

    /// <summary>For the screen: it shows the case and keeps the version until the user presses a button.</summary>
    public int VersionOf(string id) => Load(id).Version;

    public string Summary(string id)
    {
        var c = Load(id);
        return $"{c.Id} {c.Status}, {c.Evidence.Count} evidence, top cause: {c.Leading?.Cause ?? "none"}, verdict: {c.Verdict?.Cause ?? "none"}";
    }

    // Every use case has the same four steps: load, ask, save, tell.
    private void Change(string id, Action<RootCauseCase> ask, int? seenVersion = null)
    {
        var c = Load(id);
        if (seenVersion is { } seen && seen != c.Version) throw new ConcurrentChange(id);
        ask(c);
        _cases.Save();                                  // if this fails, nobody hears about a change
        _events.Publish(c.TakeEvents());
    }

    private RootCauseCase Load(string id) =>
        _cases.Find(id) ?? throw new KeyNotFoundException($"There is no case {id}.");
}
