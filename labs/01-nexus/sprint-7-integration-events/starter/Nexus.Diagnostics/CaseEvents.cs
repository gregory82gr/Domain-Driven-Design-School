using Nexus.Kernel;

namespace Nexus.Diagnostics;

public sealed record CaseOpened(string CaseId, string UnitId, DateTimeOffset OpenedAt) : IDomainEvent;
public sealed record EvidenceAdded(string CaseId, Evidence Evidence) : IDomainEvent;
public sealed record HypothesisRejected(string CaseId, string Cause, string Reason) : IDomainEvent;
public sealed record CaseClosed(string CaseId, Verdict Verdict) : IDomainEvent;
