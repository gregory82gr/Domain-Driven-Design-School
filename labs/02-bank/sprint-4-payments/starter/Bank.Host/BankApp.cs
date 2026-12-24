using Bank.Accounts;
using Bank.Ledger;

namespace Bank.Host;

/// <summary>Everything is connected in one place. It knows everybody and decides nothing.</summary>
public sealed class BankApp
{
    public AccountService Accounts { get; }
    public Book Book { get; }

    public BankApp(TimeProvider? clock = null)
    {
        Book = new Book(clock);
        Accounts = new AccountService(new LedgerPolicy(Book).When);
    }

    public IReadOnlyList<string> Differences() => Reconciliation.Differences(Accounts, Book);
}
