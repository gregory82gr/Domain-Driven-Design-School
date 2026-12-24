using Nexus.Kernel;

namespace Nexus.Compliance;

public sealed class ComplianceDesk(IClock clock, IReportFiles files)
{
    public ComplianceDesk(IClock clock) : this(clock, new ReportFilesInMemory()) { }

    /// <summary>Somebody tells us, in our own words, that the cause of an incident is known.</summary>
    public void CauseWasFound(string incidentNumber, string component, DateTimeOffset asOf)
    {
        files.Add(ReportFile.Start(incidentNumber, new ReportedCause(component, asOf)));
        files.Save();
    }

    public void Submit(string incidentNumber, string submittedBy)
    {
        Find(incidentNumber).Submit(submittedBy, clock.UtcNow);
        files.Save();
    }

    public ReportFile Find(string incidentNumber) =>
        files.Find(incidentNumber) ?? throw new KeyNotFoundException($"There is no report on {incidentNumber}.");

    public IReadOnlyList<ReportFile> Overdue() => [.. files.NotSubmitted().Where(f => f.IsOverdue(clock.UtcNow)).OrderBy(f => f.DueAt)];
}
