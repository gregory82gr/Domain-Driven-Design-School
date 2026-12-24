namespace Bank.Accounts;

/// <summary>Money that is promised to somebody. It is still in the account, and the customer can't spend it a second time.</summary>
public sealed class Hold
{
    public string Id { get; }
    public Money Amount { get; }

    internal Hold(string id, Money amount) => (Id, Amount) = (id, amount);
}
