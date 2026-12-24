using Nexus.Contracts;
using Nexus.Diagnostics;
using Nexus.Kernel;
using Nexus.Messaging;

namespace Nexus.Storage;

/// <summary>Decides what leaves the context, and in which words. Everything else stays inside.</summary>
public static class CaseMessages
{
    public static Message? For(IDomainEvent e) => e switch
    {
        CaseOpened opened => Message.Of(InvestigationOpenedV1.Name, new InvestigationOpenedV1(opened.CaseId, opened.UnitId, opened.OpenedAt)),
        CaseClosed closed => Message.Of(CauseEstablishedV1.Name, new CauseEstablishedV1(closed.CaseId, closed.Verdict.Cause, closed.Verdict.IssuedAt)),
        _ => null
    };
}
