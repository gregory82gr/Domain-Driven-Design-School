using Bank.Accounts;
using Bank.Ledger;

namespace Bank.Host;

/// <summary>Two contexts have counted the same money, each in its own way. Do they agree?</summary>
public static class Reconciliation
{
    /// <returns>One line for each difference. An empty list is a good day.</returns>
    public static IReadOnlyList<string> Differences(AccountService accounts, Book book) =>
        [.. from pair in accounts.Balances()
            let booked = book.BalanceOf(LedgerAccount.CustomerDeposits, pair.Value.Currency, pair.Key)
            where booked != pair.Value
            select $"{pair.Key}: the account says {pair.Value}, the books say {booked}"];
}
