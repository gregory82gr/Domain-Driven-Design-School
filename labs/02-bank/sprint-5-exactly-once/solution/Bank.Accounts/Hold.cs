using Bank.Kernel;

namespace Bank.Accounts;

public enum HoldStatus { Open, Settled, Released }

/// <summary>
/// Money that is promised to somebody. It is still in the account, and the customer can't spend it a second time.
/// A hold stays here when it is over. Only so can the account recognize a request that arrives twice.
/// </summary>
public sealed class Hold
{
    public string Id { get; }
    public Money Amount { get; private init; } = null!;
    public Purpose Purpose { get; }
    public HoldStatus Status { get; internal set; }

    private Hold(string id, Purpose purpose) => (Id, Purpose) = (id, purpose);

    internal Hold(string id, Money amount, Purpose purpose) : this(id, purpose) => Amount = amount;
}
