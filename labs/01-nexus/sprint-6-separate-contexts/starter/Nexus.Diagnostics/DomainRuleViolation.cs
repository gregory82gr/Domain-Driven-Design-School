namespace Nexus.Diagnostics;

/// <summary>Somebody asked for something that the rules of the domain don't allow.</summary>
public sealed class DomainRuleViolation(string message) : Exception(message);
