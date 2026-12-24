using Bank.Kernel;

namespace Bank.Accounts;

/// <summary>The accounts for one use case. Open it, change something, save once, and throw it away.</summary>
public interface IAccounts : IDisposable
{
    Account? Find(Iban iban);
    IReadOnlyList<Account> All();
    void Add(Account account);

    /// <summary>What has moved since then, in the order in which it was saved. The numbers grow.</summary>
    IReadOnlyList<(long Number, MoneyMoved Moved)> MovementsAfter(long number);

    /// <summary>Saves the accounts together with what they have announced, or nothing at all.</summary>
    /// <exception cref="AccountChangedMeanwhile">Somebody else has saved the same account since we read it.</exception>
    void Save();
}

/// <summary>Our decision was right for a balance that isn't true any more. Read again, and decide again.</summary>
public sealed class AccountChangedMeanwhile() : Exception("Somebody else has changed the account in the meantime.");

/// <summary>For tests and for trying things out. It forgets everything when the program ends.</summary>
public sealed class AccountsInMemory : IAccounts
{
    private readonly Dictionary<Iban, Account> _accounts = [];
    private readonly List<MoneyMoved> _movements = [];

    public Account? Find(Iban iban) => _accounts.GetValueOrDefault(iban);
    public IReadOnlyList<Account> All() => [.. _accounts.Values];
    public void Add(Account account) => _accounts.Add(account.Iban, account);
    public IReadOnlyList<(long, MoneyMoved)> MovementsAfter(long number) => [.. _movements.Select((m, i) => (i + 1L, m)).Skip((int)number)];
    public void Save() => _movements.AddRange(_accounts.Values.SelectMany(a => a.TakeNews()));
    public void Dispose() { }
}
