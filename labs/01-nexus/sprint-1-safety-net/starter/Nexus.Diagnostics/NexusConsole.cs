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

// Root-cause diagnostics of the NEXUS-1 demonstrator.
// Called by the Root Cause screen, the Incident Analysis screen and a nightly import.
public static class NexusConsole
{
    public static Dictionary<string, CaseRow> Cases = new();
    public static List<string> Audit = new();

    public static void Reset()
    {
        Cases = new();
        Audit = new();
    }

    public static void OpenCase(string id, string unit)
    {
        Cases[id] = new CaseRow { Id = id, Unit = unit, OpenedAt = DateTimeOffset.UtcNow };
        Audit.Add($"{DateTimeOffset.UtcNow:HH:mm:ss} opened {id}");
    }

    public static void AddEvidence(string id, string tag, DateTimeOffset from, DateTimeOffset to, string note)
    {
        Cases[id].Evidence.Add((tag, from, to, note));
        Audit.Add($"{DateTimeOffset.UtcNow:HH:mm:ss} evidence {tag} on {id}");
    }

    // score: 0.66 from the causal graph, 66 from the nightly import
    public static void ScoreHypothesis(string id, string cause, decimal score)
    {
        Cases[id].Scores[cause] = score;
    }

    public static void RejectHypothesis(string id, string cause, string reason)
    {
        Cases[id].Scores.Remove(cause);
        Audit.Add($"{DateTimeOffset.UtcNow:HH:mm:ss} rejected {cause} on {id}");
    }

    public static void CloseCase(string id, string verdict, string user)
    {
        // The Root Cause screen checks that there is evidence before it calls this.
        Cases[id].Verdict = verdict;
        Cases[id].Status = "Closed";
        Audit.Add($"{DateTimeOffset.UtcNow:HH:mm:ss} {user} closed {id}: {verdict}");
    }

    public static string Summary(string id)
    {
        var c = Cases[id];
        var top = c.Scores.OrderByDescending(s => s.Value).Select(s => s.Key).FirstOrDefault() ?? "none";
        return $"{c.Id} {c.Status}, {c.Evidence.Count} evidence, top cause: {top}, verdict: {(c.Verdict == "" ? "none" : c.Verdict)}";
    }
}
