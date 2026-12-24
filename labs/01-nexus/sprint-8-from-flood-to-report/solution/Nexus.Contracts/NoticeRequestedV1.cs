namespace Nexus.Contracts;

/// <summary>Follow-up asks: please inform this role. Whether by mail or by phone is decided by the receiver.</summary>
public sealed record NoticeRequestedV1(string IncidentNumber, string Role, string Text)
{
    public const string Name = "follow-up.notice-requested.v1";
}
