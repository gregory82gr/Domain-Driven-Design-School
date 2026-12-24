namespace Nexus.Diagnostics;

// Finds the case, asks it to do something, and passes on what the case announced. Who listens is not its business.
public sealed class DiagnosticsDesk
{
    private readonly Dictionary<string, RootCauseCase> _cases = [];
    private readonly IClock _clock;
    private readonly EventDispatcher _events;
    private readonly AuditTrail _audit;

    public DiagnosticsDesk(IClock clock) : this(clock, new EventDispatcher()) { }

    public DiagnosticsDesk(IClock clock, EventDispatcher events)
    {
        (_clock, _events, _audit) = (clock, events, new AuditTrail(clock));
        _audit.ListenTo(events);
    }

    public IReadOnlyList<string> Audit => _audit.Lines;

    public void OpenCase(string id, string unit)
    {
        if (_cases.ContainsKey(id)) throw new DomainRuleViolation($"Case {id} already exists.");
        var opened = RootCauseCase.Open(id, unit, _clock.UtcNow);
        _cases.Add(id, opened);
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

    public void CloseCase(string id, string verdict, string user) => Change(id, c => c.CloseWithVerdict(verdict, user, _clock.UtcNow));

    public string Summary(string id)
    {
        var c = Load(id);
        return $"{c.Id} {c.Status}, {c.Evidence.Count} evidence, top cause: {c.Leading?.Cause ?? "none"}, verdict: {c.Verdict?.Cause ?? "none"}";
    }

    // Every use case has the same three steps. With a database, saving comes between the last two.
    private void Change(string id, Action<RootCauseCase> ask)
    {
        var c = Load(id);
        ask(c);
        _events.Publish(c.TakeEvents());
    }

    private RootCauseCase Load(string id) =>
        _cases.TryGetValue(id, out var found) ? found : throw new KeyNotFoundException($"There is no case {id}.");
}
