using Nexus.Kernel;

namespace Nexus.Alarms;

/// <summary>
/// Many alarms on one unit in a short time. A flood begins with ten alarms in ten minutes
/// and is over after ten quiet minutes. It counts and it waits. It never says what caused it.
/// </summary>
public sealed class AlarmFlood : AggregateRoot
{
    public const int Threshold = 10;
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(10);
    public static readonly TimeSpan QuietTime = TimeSpan.FromMinutes(10);

    private readonly List<Alarm> _alarms;

    private AlarmFlood(string id, string unitId, IEnumerable<Alarm> alarms) =>
        (Id, UnitId, _alarms) = (id, unitId, [.. alarms]);

    /// <returns>Null when these alarms are not a flood. That is the normal case, so it is not an exception.</returns>
    public static AlarmFlood? TryDetect(string id, string unitId, IReadOnlyCollection<Alarm> alarms)
    {
        if (alarms.Count < Threshold) return null;
        var latest = alarms.Max(a => a.RaisedAt);
        Alarm[] recent = [.. alarms.Where(a => a.RaisedAt > latest - Window).OrderBy(a => a.RaisedAt)];
        if (recent.Length < Threshold) return null;

        var flood = new AlarmFlood(id, unitId, recent);
        flood.Announce(new FloodDetected(id, unitId, flood.Began));
        return flood;
    }

    public string Id { get; }
    public string UnitId { get; }
    public IReadOnlyList<Alarm> Alarms => _alarms.AsReadOnly();
    public DateTimeOffset Began => _alarms.Min(a => a.RaisedAt);            // there is no flood without alarms
    public DateTimeOffset LastAlarmAt => _alarms.Max(a => a.RaisedAt);
    public bool IsOver { get; private set; }

    public void Record(Alarm alarm)
    {
        if (IsOver) throw new DomainRuleViolation($"Flood {Id} is over. A new alarm belongs to a new flood, or to none.");
        _alarms.Add(alarm);
    }

    /// <returns>True when the flood ended just now.</returns>
    public bool EndIfQuiet(DateTimeOffset now)
    {
        if (IsOver || now - LastAlarmAt < QuietTime) return false;
        IsOver = true;
        Announce(new FloodEnded(Id, UnitId, _alarms.Count, Began, LastAlarmAt));
        return true;
    }
}
