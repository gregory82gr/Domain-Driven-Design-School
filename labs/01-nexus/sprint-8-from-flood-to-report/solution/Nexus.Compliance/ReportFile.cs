using Nexus.Kernel;

namespace Nexus.Compliance;

/// <summary>What we were told about the cause, in the words of a report, and as of when. It is a copy: we never correct it here.</summary>
public sealed record ReportedCause(string Component, DateTimeOffset AsOf);

public sealed record ReportSubmitted(string IncidentNumber, string SubmittedBy, DateTimeOffset At) : IDomainEvent;

/// <summary>The report about one incident, from the day the clock starts until it is submitted.</summary>
public sealed class ReportFile : AggregateRoot
{
    public static readonly TimeSpan TimeToReport = TimeSpan.FromDays(30);       // an example, not a real regulation

    private ReportFile(string incidentNumber, ReportedCause cause) => (IncidentNumber, Cause) = (incidentNumber, cause);

    private ReportFile() => (IncidentNumber, Cause) = (null!, null!);           // for EF Core, which fills the values in afterwards

    public static ReportFile Start(string incidentNumber, ReportedCause cause)
    {
        if (string.IsNullOrWhiteSpace(incidentNumber)) throw new DomainRuleViolation("A report is about one incident.");
        return new ReportFile(incidentNumber, cause);
    }

    public string IncidentNumber { get; }
    public ReportedCause Cause { get; }
    public DateTimeOffset DueAt => Cause.AsOf + TimeToReport;
    public DateTimeOffset? SubmittedAt { get; private set; }

    public bool IsOverdue(DateTimeOffset now) => SubmittedAt is null && now > DueAt;

    public void Submit(string submittedBy, DateTimeOffset at)
    {
        if (SubmittedAt is not null) throw new DomainRuleViolation($"The report on {IncidentNumber} was already submitted.");
        if (string.IsNullOrWhiteSpace(submittedBy)) throw new DomainRuleViolation("Somebody must be responsible for a report.");
        SubmittedAt = at;                               // late is allowed, and visible. Refusing would only make it later.
        Announce(new ReportSubmitted(IncidentNumber, submittedBy, at));
    }
}
