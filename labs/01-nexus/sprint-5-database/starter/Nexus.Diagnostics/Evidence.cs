namespace Nexus.Diagnostics;

/// <summary>What one signal showed during a stretch of time.</summary>
public sealed record Evidence(SignalTag Tag, TimeWindow Window, string Note);
