using Bank.Accounts;
using Bank.Accounts.Storage;
using Bank.Ledger;
using Bank.Ledger.Storage;
using Bank.Payments;
using Bank.Payments.Storage;
using Microsoft.EntityFrameworkCore;

namespace Bank.Host;

/// <summary>Where each context keeps its data. Each function opens the store for one use case.</summary>
public sealed record Stores(Func<IAccounts> Accounts, Func<IPayments> Payments, Func<IJournal> Journal)
{
    public static Stores InMemory()
    {
        var (accounts, payments, journal) = (new AccountsInMemory(), new PaymentsInMemory(), new JournalInMemory());
        return new Stores(() => accounts, () => payments, () => journal);
    }

    /// <summary>Three databases, one for each context. No transaction reaches over two of them.</summary>
    public static Stores InDatabases(string folder)
    {
        var accounts = Options<AccountsDb>("accounts");
        var payments = Options<PaymentsDb>("payments");
        var ledger = Options<LedgerDb>("ledger");

        using (var db = new AccountsDb(accounts)) db.Database.EnsureCreated();
        using (var db = new PaymentsDb(payments)) db.Database.EnsureCreated();
        using (var db = new LedgerDb(ledger)) db.Database.EnsureCreated();

        return new Stores(
            () => new AccountsInDatabase(new AccountsDb(accounts)),
            () => new PaymentsInDatabase(new PaymentsDb(payments)),
            () => new JournalInDatabase(new LedgerDb(ledger)));

        DbContextOptions<T> Options<T>(string name) where T : DbContext =>
            new DbContextOptionsBuilder<T>().UseSqlite($"Data Source={Path.Combine(folder, name)}.db").Options;
    }
}
