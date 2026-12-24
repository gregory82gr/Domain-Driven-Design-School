namespace Nexus.Contracts;

/// <summary>Compliance: the authority has the report.</summary>
public sealed record ReportSubmittedV1(string IncidentNumber, DateTimeOffset SubmittedAt)
{
    public const string Name = "compliance.report-submitted.v1";
}
