namespace Nexus.Contracts;

/// <summary>Diagnostics: somebody has begun to look for the cause.</summary>
public sealed record InvestigationOpenedV1(string IncidentNumber, string UnitId, DateTimeOffset OpenedAt)
{
    public const string Name = "diagnostics.investigation-opened.v1";
}
