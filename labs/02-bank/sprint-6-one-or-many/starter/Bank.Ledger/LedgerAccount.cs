namespace Bank.Ledger;

public enum Kind { Asset, Liability, Income, Expense }

/// <summary>
/// A line in the books of the bank, such as "Cash" or "Customer deposits". It belongs to no customer, and nobody can block it.
/// Only the word is the same as in Bank.Accounts.
/// </summary>
public sealed record LedgerAccount(int Number, string Name, Kind Kind)
{
    /// <summary>The side on which this kind of account grows.</summary>
    public Side GrowsOn => Kind is Kind.Asset or Kind.Expense ? Side.Debit : Side.Credit;

    // The chart of accounts. A real bank has thousands of them.
    public static readonly LedgerAccount Cash = new(1000, "Cash", Kind.Asset);
    public static readonly LedgerAccount CentralBank = new(1100, "Our account at the central bank", Kind.Asset);
    public static readonly LedgerAccount CustomerDeposits = new(2000, "Customer deposits", Kind.Liability);     // the bank owes this money
    public static readonly LedgerAccount InTransit = new(2900, "Transfers in transit", Kind.Liability);
    public static readonly LedgerAccount FeeIncome = new(4000, "Fees", Kind.Income);

    public static LedgerAccount Of(int number) => new[] { Cash, CentralBank, CustomerDeposits, InTransit, FeeIncome }.Single(a => a.Number == number);
}
