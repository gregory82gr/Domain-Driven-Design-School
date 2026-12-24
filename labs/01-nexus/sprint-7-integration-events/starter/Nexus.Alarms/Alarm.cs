using Nexus.Kernel;

namespace Nexus.Alarms;

/// <summary>One signal crossed its limit at one moment. It is a symptom until an investigation says more.</summary>
public sealed record Alarm(SignalTag Tag, DateTimeOffset RaisedAt);
