using Bank.Kernel;

namespace Bank.Accounts;

/// <summary>Why the balance of a customer changed, in words that a customer understands.</summary>
public enum Purpose { Cash, Transfer, Fee, Payment }

/// <summary>
/// A domain event: the balance of an account has changed. A hold doesn't move money, so it isn't announced.
/// The id is the account and a number that counts up, so the same movement can always be recognized.
/// </summary>
/// <param name="Change">More than zero: money came in. Less than zero: money went out.</param>
public sealed record MoneyMoved(string Id, Iban Account, Money Change, Purpose Purpose);
