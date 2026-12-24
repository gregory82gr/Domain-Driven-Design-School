using Nexus.Alarms;
using Nexus.Compliance;
using Nexus.Diagnostics;
using Nexus.Kernel;

namespace Nexus.Host;

// The old entry point. The screens and the nightly import still call it, so its methods keep their shape.
public static class NexusConsole
{
    private static DiagnosticsDesk _desk = null!;
    private static AlarmDesk _alarms = null!;
    private static ComplianceDesk _compliance = null!;

    static NexusConsole() => Reset();

    public static IReadOnlyList<string> Audit => _desk.Audit;

    // Everything is connected in one place: who announces, who listens, which policies apply.
    public static void Reset()
    {
        var (clock, events) = (new SystemClock(), new EventDispatcher());
        _desk = new DiagnosticsDesk(clock, events);
        _alarms = new AlarmDesk(clock, events);
        _compliance = new ComplianceDesk(clock);
        FloodPolicy.Apply(events, _desk);
        ReportPolicy.Apply(events, _compliance);
    }

    public static IReadOnlyList<ReportFile> OverdueReports() => _compliance.Overdue();

    public static void RaiseAlarm(string unit, string tag, DateTimeOffset at) => _alarms.Raise(unit, tag, at);
    public static void OpenCase(string id, string unit) => _desk.OpenCase(id, unit);
    public static void AddEvidence(string id, string tag, DateTimeOffset from, DateTimeOffset to, string note) => _desk.AddEvidence(id, tag, from, to, note);
    public static void ScoreHypothesis(string id, string cause, decimal score) => _desk.ScoreHypothesis(id, cause, score);
    public static void ImportScore(string id, string cause, decimal percent) => _desk.ImportScore(id, cause, percent);
    public static void RejectHypothesis(string id, string cause, string reason) => _desk.RejectHypothesis(id, cause, reason);
    public static void CloseCase(string id, string verdict, string user) => _desk.CloseCase(id, verdict, user);
    public static string Summary(string id) => _desk.Summary(id);
}
