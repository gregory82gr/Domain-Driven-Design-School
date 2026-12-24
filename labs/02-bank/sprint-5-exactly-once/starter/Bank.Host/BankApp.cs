using Bank.Accounts;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;

namespace Bank.Host;

/// <summary>Everything is connected in one place. It knows everybody and decides nothing.</summary>
public sealed class BankApp
{
    public AccountService Accounts { get; }
    public Book Book { get; }
    public PaymentDesk Payments { get; }

    public BankApp(TimeProvider? clock = null, IInstantScheme? scheme = null)
    {
        Book = new Book(clock);
        Accounts = new AccountService(new LedgerPolicy(Book).When);
        Payments = new PaymentDesk(new MoneyAtAccounts(Accounts), new InstantNetwork(scheme ?? new OfflineScheme()));
    }

    public IReadOnlyList<string> Differences() => Reconciliation.Differences(Accounts, Book);
}
