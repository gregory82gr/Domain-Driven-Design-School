using Nexus.Kernel;

namespace Nexus.Alarms;

public sealed record FloodDetected(string FloodId, string UnitId, DateTimeOffset Began) : IDomainEvent;
public sealed record FloodEnded(string FloodId, string UnitId, int AlarmCount, DateTimeOffset Began, DateTimeOffset LastAlarmAt) : IDomainEvent;
