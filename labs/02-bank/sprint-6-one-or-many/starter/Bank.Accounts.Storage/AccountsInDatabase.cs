using Bank.Kernel;
using Microsoft.EntityFrameworkCore;

namespace Bank.Accounts.Storage;

public sealed class AccountsInDatabase(AccountsDb db) : IAccounts
{
    public Account? Find(Iban iban) => db.Accounts.SingleOrDefault(a => a.Iban == iban);
    public IReadOnlyList<Account> All() => [.. db.Accounts.AsNoTracking()];
    public void Add(Account account) => db.Accounts.Add(account);

    public IReadOnlyList<(long, MoneyMoved)> MovementsAfter(long number) =>
        [.. db.Movements.AsNoTracking().Where(m => m.Number > number).OrderBy(m => m.Number).AsEnumerable().Select(m => (m.Number, m.ToEvent()))];

    public void Save()
    {
        foreach (var account in db.ChangeTracker.Entries<Account>().ToList())
        {
            db.Movements.AddRange(account.Entity.TakeNews().Select(MovementRow.From));

            // A new hold changes another table, and the row of the account stays the same. For us, the account has changed.
            if (account.State != EntityState.Added) account.Property<int>("Version").CurrentValue++;
        }

        try { db.SaveChanges(); }                                           // balance, holds and movements in one transaction
        catch (DbUpdateConcurrencyException) { throw new AccountChangedMeanwhile(); }
        catch (DbUpdateException) when (db.ChangeTracker.Entries<Account>().Any(a => a.State == EntityState.Added))
        {
            throw new AccountChangedMeanwhile();                            // the same account was opened twice at the same moment
        }
    }

    public void Dispose() => db.Dispose();
}
