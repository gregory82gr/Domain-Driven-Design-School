using Nexus.Compliance;
using Nexus.Diagnostics;
using Nexus.Kernel;

namespace Nexus.Host;

/// <summary>Whenever a case is closed, the time for the report starts. Here a verdict becomes a reported cause.</summary>
public static class ReportPolicy
{
    public static void Apply(EventDispatcher events, ComplianceDesk compliance) =>
        events.On<CaseClosed>(e => compliance.CauseWasFound(e.CaseId, e.Verdict.Cause, e.Verdict.IssuedAt));
}
