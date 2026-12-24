namespace Nexus.Diagnostics;

/// <summary>Whenever a flood is detected, open one case for it. The case starts without a cause, because nobody knows it yet.</summary>
public static class FloodPolicy
{
    public static void Apply(EventDispatcher events, DiagnosticsDesk desk) =>
        events.On<FloodDetected>(e => desk.OpenCase($"RCA-{e.FloodId}", e.UnitId));
}
