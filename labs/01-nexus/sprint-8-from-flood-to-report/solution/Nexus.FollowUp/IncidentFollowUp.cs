using Nexus.Kernel;

namespace Nexus.FollowUp;

public enum Stage { Investigating, Reporting, Done }
public enum Role { EngineerOnDuty, PlantManager }

public sealed record NoticeNeeded(string IncidentNumber, Role Role, string Text) : IDomainEvent;

/// <summary>
/// Follows one incident from the opening of the investigation to the report. It remembers what it was told, and what it has already done about it.
/// It decides nothing about causes or reports. It only notices when something doesn't happen.
/// </summary>
public sealed class IncidentFollowUp : AggregateRoot
{
    public static readonly TimeSpan TimeToFindTheCause = TimeSpan.FromHours(72);
    public static readonly TimeSpan TimeUntilEscalation = TimeSpan.FromDays(25);    // so that 5 days are left

    private IncidentFollowUp(string incidentNumber) => IncidentNumber = incidentNumber;

    public static IncidentFollowUp For(string incidentNumber) => new(incidentNumber);

    public string IncidentNumber { get; }
    public DateTimeOffset? OpenedAt { get; private set; }
    public DateTimeOffset? CauseKnownAt { get; private set; }
    public DateTimeOffset? ReportedAt { get; private set; }
    public bool EngineerReminded { get; private set; }
    public bool ManagerInformed { get; private set; }

    // Calculated from the facts, so the order in which they arrive doesn't matter.
    public Stage Stage => ReportedAt is not null ? Stage.Done : CauseKnownAt is not null ? Stage.Reporting : Stage.Investigating;

    public void InvestigationOpened(DateTimeOffset at) => OpenedAt ??= at;
    public void CauseEstablished(DateTimeOffset at) => CauseKnownAt ??= at;
    public void ReportSubmitted(DateTimeOffset at) => ReportedAt ??= at;

    public void CheckDeadlines(DateTimeOffset now)
    {
        if (Stage == Stage.Investigating && !EngineerReminded && now > OpenedAt + TimeToFindTheCause)
        {
            EngineerReminded = true;
            Announce(new NoticeNeeded(IncidentNumber, Role.EngineerOnDuty, $"The cause of {IncidentNumber} is still open after {TimeToFindTheCause.TotalHours:0} hours."));
        }
        if (Stage == Stage.Reporting && !ManagerInformed && now > CauseKnownAt + TimeUntilEscalation)
        {
            ManagerInformed = true;
            Announce(new NoticeNeeded(IncidentNumber, Role.PlantManager, $"There is still no report on {IncidentNumber}, {TimeUntilEscalation.TotalDays:0} days after the cause was found."));
        }
    }
}
