namespace Nexus.Diagnostics;

// Finds the case, asks it to do something, writes the audit line. The rules of a case are not here any more.
public sealed class DiagnosticsDesk(IClock clock)
{
    private readonly Dictionary<string, RootCauseCase> _cases = [];
    private readonly List<string> _audit = [];

    public IReadOnlyList<string> Audit => _audit.AsReadOnly();

    public void OpenCase(string id, string unit)
    {
        if (_cases.ContainsKey(id)) throw new DomainRuleViolation($"Case {id} already exists.");
        _cases.Add(id, RootCauseCase.Open(id, unit, clock.UtcNow));
        Log($"opened {id}");
    }

    public void AddEvidence(string id, string tag, DateTimeOffset from, DateTimeOffset to, string note)
    {
        var evidence = new Evidence(SignalTag.Parse(tag), new TimeWindow(from, to), note);
        if (Load(id).AddEvidence(evidence)) Log($"evidence {evidence.Tag} on {id}");
    }

    public void ScoreHypothesis(string id, string cause, decimal score) =>
        Load(id).Score(cause, new ConfidenceScore(score));

    public void ImportScore(string id, string cause, decimal percent) =>
        Load(id).Score(cause, ConfidenceScore.FromPercent(percent));

    public void RejectHypothesis(string id, string cause, string reason)
    {
        Load(id).Reject(cause, reason);
        Log($"rejected {cause} on {id}");
    }

    public void CloseCase(string id, string verdict, string user)
    {
        Load(id).CloseWithVerdict(verdict, user, clock.UtcNow);
        Log($"{user} closed {id}: {verdict}");
    }

    public string Summary(string id)
    {
        var c = Load(id);
        return $"{c.Id} {c.Status}, {c.Evidence.Count} evidence, top cause: {c.Leading?.Cause ?? "none"}, verdict: {c.Verdict?.Cause ?? "none"}";
    }

    private RootCauseCase Load(string id) =>
        _cases.TryGetValue(id, out var found) ? found : throw new KeyNotFoundException($"There is no case {id}.");

    private void Log(string what) => _audit.Add($"{clock.UtcNow:HH:mm:ss} {what}");
}
