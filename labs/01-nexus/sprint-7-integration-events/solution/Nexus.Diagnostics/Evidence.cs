using Nexus.Kernel;

namespace Nexus.Diagnostics;

/// <summary>What one signal showed during a stretch of time.</summary>
public sealed record Evidence(SignalTag Tag, TimeWindow Window, string Note)
{
    // Only for EF Core, which can't pass a TimeWindow to a constructor. Nobody else can call it.
    private Evidence() : this(null!, null!, "") { }
}
