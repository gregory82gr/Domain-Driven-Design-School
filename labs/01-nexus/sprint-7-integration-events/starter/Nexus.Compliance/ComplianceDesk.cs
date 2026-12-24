using Nexus.Kernel;

namespace Nexus.Compliance;

public sealed class ComplianceDesk(IClock clock)
{
    private readonly Dictionary<string, ReportFile> _files = [];

    /// <summary>Somebody tells us, in our own words, that the cause of an incident is known.</summary>
    public void CauseWasFound(string incidentNumber, string component, DateTimeOffset asOf) =>
        _files.Add(incidentNumber, ReportFile.Start(incidentNumber, new ReportedCause(component, asOf)));

    public void Submit(string incidentNumber, string submittedBy) => Find(incidentNumber).Submit(submittedBy, clock.UtcNow);

    public ReportFile Find(string incidentNumber) =>
        _files.TryGetValue(incidentNumber, out var file) ? file : throw new KeyNotFoundException($"There is no report on {incidentNumber}.");

    public IReadOnlyList<ReportFile> Overdue() => [.. _files.Values.Where(f => f.IsOverdue(clock.UtcNow)).OrderBy(f => f.DueAt)];
}
