using Bank.Accounts;
using Bank.Kernel;
using Bank.Ledger;

namespace Bank.Host;

/// <summary>
/// Whenever the money of a customer moves, the books get an entry. Here the words of the customer become the words of the accountants.
/// Neither context knows the other. Only this class knows both.
/// </summary>
public sealed class LedgerPolicy(Book book)
{
    public void When(long number, MoneyMoved moved)
    {
        var other = moved.Purpose switch
        {
            Purpose.Cash => LedgerAccount.Cash,
            Purpose.Transfer => LedgerAccount.InTransit,        // the other half of the transfer brings it back to zero
            Purpose.Fee => LedgerAccount.FeeIncome,
            Purpose.Payment => LedgerAccount.CentralBank,
            _ => throw new InvalidOperationException($"Nobody has decided how to book {moved.Purpose}.")
        };
        var customer = moved.Account.Value;

        if (moved.Change.IsPositive)        // the customer has more, so the bank owes more
            book.Follow(number, moved.Id, $"{moved.Purpose} in",
                new Line(other, Side.Debit, moved.Change),
                new Line(LedgerAccount.CustomerDeposits, Side.Credit, moved.Change, customer));
        else
            book.Follow(number, moved.Id, $"{moved.Purpose} out",
                new Line(LedgerAccount.CustomerDeposits, Side.Debit, -moved.Change, customer),
                new Line(other, Side.Credit, -moved.Change));
    }
}
