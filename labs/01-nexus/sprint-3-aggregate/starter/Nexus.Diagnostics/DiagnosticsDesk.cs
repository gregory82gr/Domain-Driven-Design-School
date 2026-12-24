namespace Nexus.Diagnostics;

public class CaseRow
{
    public string Id = "";
    public string Unit = "";
    public string Status = "Open";
    public DateTimeOffset OpenedAt;
    public List<Evidence> Evidence = new();
    public Dictionary<string, ConfidenceScore> Scores = new();
    public string Verdict = "";
}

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
        // Strings and dates stop here. From this line on, the types carry the meaning.
        var evidence = new Evidence(SignalTag.Parse(tag), new TimeWindow(from, to), note);
        if (_cases[id].Evidence.Contains(evidence)) return;   // the same values are the same evidence

        _cases[id].Evidence.Add(evidence);
        Log($"evidence {evidence.Tag} on {id}");
    }

    public void ScoreHypothesis(string id, string cause, decimal score) =>
        _cases[id].Scores[cause] = new ConfidenceScore(score);

    public void ImportScore(string id, string cause, decimal percent) =>
        _cases[id].Scores[cause] = ConfidenceScore.FromPercent(percent);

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
