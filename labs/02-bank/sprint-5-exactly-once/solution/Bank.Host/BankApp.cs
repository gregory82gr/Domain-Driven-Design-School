using Bank.Accounts;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;

namespace Bank.Host;

/// <summary>Everything is connected in one place. It knows everybody and decides nothing.</summary>
public sealed class BankApp
{
    private readonly LedgerFeed _feed;

    public AccountService Accounts { get; }
    public Book Book { get; }
    public PaymentDesk Payments { get; }

    public BankApp(TimeProvider? clock = null, IInstantScheme? scheme = null, Stores? stores = null)
    {
        stores ??= Stores.InMemory();
        Book = new Book(clock, stores.Journal);
        _feed = new LedgerFeed(stores.Accounts, Book);
        Accounts = new AccountService(stores.Accounts, _feed.CatchUp);
        Payments = new PaymentDesk(stores.Payments, new MoneyAtAccounts(Accounts), new InstantNetwork(scheme ?? new OfflineScheme()));
    }

    /// <summary>After each start, and every few seconds: finish what was interrupted.</summary>
    public void PickUp()
    {
        _feed.CatchUp();
        Payments.AskAgain();
    }

    public IReadOnlyList<string> Differences() => Reconciliation.Differences(Accounts, Book);
}
