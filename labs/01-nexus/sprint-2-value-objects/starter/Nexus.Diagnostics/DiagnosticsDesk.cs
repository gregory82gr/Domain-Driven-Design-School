namespace Nexus.Diagnostics;

public class CaseRow
{
    public string Id = "";
    public string Unit = "";
    public string Status = "Open";
    public DateTimeOffset OpenedAt;
    public List<(string Tag, DateTimeOffset From, DateTimeOffset To, string Note)> Evidence = new();
    public Dictionary<string, decimal> Scores = new();
    public string Verdict = "";
}

// The old behavior, bugs included, in an object that a test can create.
public sealed class DiagnosticsDesk(IClock clock)
{
    private readonly Dictionary<string, CaseRow> _cases = [];
    private readonly List<string> _audit = [];

    public IReadOnlyList<string> Audit => _audit.AsReadOnly();

    public void OpenCase(string id, string unit)
    {
        _cases[id] = new CaseRow { Id = id, Unit = unit, OpenedAt = clock.UtcNow };
        Log($"opened {id}");
    }

    public void AddEvidence(string id, string tag, DateTimeOffset from, DateTimeOffset to, string note)
    {
        _cases[id].Evidence.Add((tag, from, to, note));
        Log($"evidence {tag} on {id}");
    }

    // score: 0.66 from the causal graph, 66 from the nightly import
    public void ScoreHypothesis(string id, string cause, decimal score) => _cases[id].Scores[cause] = score;

    public void RejectHypothesis(string id, string cause, string reason)
    {
        _cases[id].Scores.Remove(cause);
        Log($"rejected {cause} on {id}");
    }

    public void CloseCase(string id, string verdict, string user)
    {
        // The Root Cause screen checks that there is evidence before it calls this.
        _cases[id].Verdict = verdict;
        _cases[id].Status = "Closed";
        Log($"{user} closed {id}: {verdict}");
    }

    public string Summary(string id)
    {
        var c = _cases[id];
        var top = c.Scores.OrderByDescending(s => s.Value).Select(s => s.Key).FirstOrDefault() ?? "none";
        return $"{c.Id} {c.Status}, {c.Evidence.Count} evidence, top cause: {top}, verdict: {(c.Verdict == "" ? "none" : c.Verdict)}";
    }

    private void Log(string what) => _audit.Add($"{clock.UtcNow:HH:mm:ss} {what}");
}
