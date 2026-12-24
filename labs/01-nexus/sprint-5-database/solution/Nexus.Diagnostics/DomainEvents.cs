namespace Nexus.Diagnostics;

/// <summary>Something happened in the domain. It is a record in the past tense, and nobody can refuse it any more.</summary>
public interface IDomainEvent;

public sealed record CaseOpened(string CaseId, string UnitId, DateTimeOffset OpenedAt) : IDomainEvent;
public sealed record EvidenceAdded(string CaseId, Evidence Evidence) : IDomainEvent;
public sealed record HypothesisRejected(string CaseId, string Cause, string Reason) : IDomainEvent;
public sealed record CaseClosed(string CaseId, Verdict Verdict) : IDomainEvent;

public sealed record FloodDetected(string FloodId, string UnitId, DateTimeOffset Began) : IDomainEvent;
public sealed record FloodEnded(string FloodId, string UnitId, int AlarmCount, DateTimeOffset Began, DateTimeOffset LastAlarmAt) : IDomainEvent;
