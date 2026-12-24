using Nexus.Contracts;
using Nexus.Kernel;
using Nexus.Messaging;

namespace Nexus.Compliance.Storage;

/// <summary>
/// The door of the context. It recognizes messages that it has seen before, and translates the others into our own words.
/// The note in the inbox and the change are saved together, or neither of them.
/// </summary>
/// <param name="beforeSaving">Only for tests: what happens while we are working?</param>
public sealed class ComplianceInbox(ComplianceDb db, IClock clock, Action? beforeSaving = null)
{
    public void Receive(Message message)
    {
        if (message.Type != CauseEstablishedV1.Name) return;            // not for us
        if (db.Set<InboxMessage>().Find(message.Id) is not null) return; // we know this one

        var said = message.Read<CauseEstablishedV1>();
        db.Add(new InboxMessage(message.Id, message.Type, clock.UtcNow));
        beforeSaving?.Invoke();
        new ComplianceDesk(clock, new ReportFilesInDatabase(db)).CauseWasFound(said.IncidentNumber, said.Component, said.EstablishedAt);
    }
}
