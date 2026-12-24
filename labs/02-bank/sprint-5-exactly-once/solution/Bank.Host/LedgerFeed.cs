using Bank.Accounts;
using Bank.Ledger;

namespace Bank.Host;

/// <summary>
/// Copies movements from the accounts to the books, always from where the books have stopped.
/// If it is interrupted, the next run goes on. If it runs too often, there is nothing to do.
/// </summary>
public sealed class LedgerFeed(Func<IAccounts> accounts, Book book)
{
    private readonly LedgerPolicy _policy = new(book);

    public void CatchUp()
    {
        using var source = accounts();
        foreach (var (number, moved) in source.MovementsAfter(book.Position)) _policy.When(number, moved);
    }
}
