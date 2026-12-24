using Nexus.Alarms;
using Nexus.Diagnostics;
using Nexus.Kernel;

namespace Nexus.Host;

/// <summary>
/// Whenever a flood is detected, open one case for it. The case starts without a cause, because nobody knows it yet.
/// Alarms doesn't know that cases exist, and Diagnostics doesn't know what a flood is. Only this class knows both.
/// </summary>
public static class FloodPolicy
{
    public static void Apply(EventDispatcher events, DiagnosticsDesk desk) =>
        events.On<FloodDetected>(e => desk.OpenCase($"RCA-{e.FloodId}", e.UnitId));
}
