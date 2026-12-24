namespace Bank.Accounts;

/// <summary>Somebody asked for something that the rules of the bank don't allow. The message is meant for people.</summary>
public sealed class DomainRuleViolation(string message) : Exception(message);
