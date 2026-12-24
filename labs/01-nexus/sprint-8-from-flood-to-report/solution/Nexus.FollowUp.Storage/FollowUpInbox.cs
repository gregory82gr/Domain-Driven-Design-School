using Nexus.Contracts;
using Nexus.Kernel;
using Nexus.Messaging;

namespace Nexus.FollowUp.Storage;

/// <summary>Turns messages of others into facts of the process. Whatever arrives first starts it.</summary>
public sealed class FollowUpInbox(FollowUpDb db, IClock clock)
{
    public void Receive(Message message)
    {
        if (Translate(message) is not { } fact) return;                     // not for us
        if (db.Set<InboxMessage>().Find(message.Id) is not null) return;    // we know this one

        db.Add(new InboxMessage(message.Id, message.Type, clock.UtcNow));
        fact.Tell(FindOrStart(fact.IncidentNumber));
        db.SaveChanges();
    }

    private static (string IncidentNumber, Action<IncidentFollowUp> Tell)? Translate(Message message)
    {
        switch (message.Type)
        {
            case InvestigationOpenedV1.Name: var opened = message.Read<InvestigationOpenedV1>(); return (opened.IncidentNumber, p => p.InvestigationOpened(opened.OpenedAt));
            case CauseEstablishedV1.Name: var cause = message.Read<CauseEstablishedV1>(); return (cause.IncidentNumber, p => p.CauseEstablished(cause.EstablishedAt));
            case ReportSubmittedV1.Name: var report = message.Read<ReportSubmittedV1>(); return (report.IncidentNumber, p => p.ReportSubmitted(report.SubmittedAt));
            default: return null;
        }
    }

    private IncidentFollowUp FindOrStart(string incidentNumber)
    {
        if (db.FollowUps.Find(incidentNumber) is { } known) return known;
        var started = IncidentFollowUp.For(incidentNumber);
        db.Add(started);
        return started;
    }
}
