using Bank.Accounts;
using Bank.Accounts.Door;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;
using Bank.Payments.Remote;

namespace Bank.Host;

/// <summary>Everything is connected in one place. It knows everybody and decides nothing.</summary>
public sealed class BankApp
{
    private readonly LedgerFeed _feed;

    public AccountService Accounts { get; }
    public Book Book { get; }
    public PaymentDesk Payments { get; }

    /// <param name="wire">Only if Accounts runs in a program of its own. Without it, a call is a call.</param>
    public BankApp(TimeProvider? clock = null, IInstantScheme? scheme = null, Stores? stores = null, Func<AccountsDoor, IWire>? wire = null)
    {
        stores ??= Stores.InMemory();
        Book = new Book(clock, stores.Journal);
        _feed = new LedgerFeed(stores.Accounts, Book);
        Accounts = new AccountService(stores.Accounts, _feed.CatchUp);
        ICustomerMoney money = wire is null ? new MoneyAtAccounts(Accounts) : new MoneyOverTheWire(wire(new AccountsDoor(Accounts)));
        Payments = new PaymentDesk(stores.Payments, money, new InstantNetwork(scheme ?? new OfflineScheme()));
    }

    /// <summary>After each start, and every few seconds: finish what was interrupted.</summary>
    public void PickUp()
    {
        _feed.CatchUp();
        Payments.AskAgain();
    }

    public IReadOnlyList<string> Differences() => Reconciliation.Differences(Accounts, Book);
}
