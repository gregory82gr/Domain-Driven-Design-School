namespace Nexus.Contracts;

/// <summary>
/// Diagnostics tells everybody who is interested: the cause of an incident is known, and a person has signed it.
/// Agreed between Ioanna and Danai. Others depend on this text, so version 1 never changes any more.
/// </summary>
public sealed record CauseEstablishedV1(string IncidentNumber, string Component, DateTimeOffset EstablishedAt)
{
    /// <summary>The name on the envelope. The name of a C# class would change with the next clean-up.</summary>
    public const string Name = "diagnostics.cause-established.v1";
}
