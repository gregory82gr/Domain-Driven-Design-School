namespace Nexus.Diagnostics;

// Takes alarms in, one after the other, and gives each one to the flood of its unit. The rules are in AlarmFlood.
public sealed class AlarmDesk(IClock clock, EventDispatcher events)
{
    private readonly Dictionary<string, List<Alarm>> _recent = [];
    private readonly Dictionary<string, AlarmFlood> _ongoing = [];
    private int _number;

    public void Raise(string unitId, string tag, DateTimeOffset raisedAt)
    {
        var alarm = new Alarm(SignalTag.Parse(tag), raisedAt);
        EndIfQuiet(unitId, raisedAt);
        if (_ongoing.TryGetValue(unitId, out var ongoing)) { ongoing.Record(alarm); return; }

        if (!_recent.TryGetValue(unitId, out var recent)) _recent[unitId] = recent = [];
        recent.Add(alarm);
        recent.RemoveAll(a => a.RaisedAt <= raisedAt - AlarmFlood.Window);
        if (AlarmFlood.TryDetect($"FL-{_number + 1}", unitId, recent) is not { } flood) return;

        _number++;
        _ongoing[unitId] = flood;
        recent.Clear();                                 // they belong to the flood now
        events.Publish(flood.TakeEvents());
    }

    /// <summary>Called every minute, because silence sends no alarm.</summary>
    public void CheckForQuiet()
    {
        foreach (var unitId in _ongoing.Keys.ToList()) EndIfQuiet(unitId, clock.UtcNow);
    }

    private void EndIfQuiet(string unitId, DateTimeOffset now)
    {
        if (!_ongoing.TryGetValue(unitId, out var flood) || !flood.EndIfQuiet(now)) return;
        _ongoing.Remove(unitId);
        events.Publish(flood.TakeEvents());
    }
}
