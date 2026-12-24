namespace Nexus.Diagnostics;

// Listens and writes. The time is the moment of writing, taken from the clock.
public sealed class AuditTrail(IClock clock)
{
    private readonly List<string> _lines = [];

    public IReadOnlyList<string> Lines => _lines.AsReadOnly();

    public void ListenTo(EventDispatcher events)
    {
        events.On<CaseOpened>(e => Write($"opened {e.CaseId}"));
        events.On<EvidenceAdded>(e => Write($"evidence {e.Evidence.Tag} on {e.CaseId}"));
        events.On<HypothesisRejected>(e => Write($"rejected {e.Cause} on {e.CaseId}"));
        events.On<CaseClosed>(e => Write($"{e.Verdict.IssuedBy} closed {e.CaseId}: {e.Verdict.Cause}"));
        events.On<FloodDetected>(e => Write($"flood {e.FloodId} on {e.UnitId}"));
        events.On<FloodEnded>(e => Write($"flood {e.FloodId} is over: {e.AlarmCount} alarms"));
    }

    private void Write(string what) => _lines.Add($"{clock.UtcNow:HH:mm:ss} {what}");
}
