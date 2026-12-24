namespace Bank.Accounts;

// One row of the table Accounts.
public class AccountRow
{
    public string Owner = "";
    public string Currency = "EUR";
    public decimal Balance;
    public string Status = "Active";       // Active, Blocked or Closed
}

// The app, the branches and the monthly job for the fees call this class.
public class AccountService
{
    public Dictionary<string, AccountRow> Accounts = new();

    public void Open(string iban, string owner, string currency) =>
        Accounts[iban] = new AccountRow { Owner = owner, Currency = currency };

    public decimal BalanceOf(string iban) => Accounts[iban].Balance;

    public void Deposit(string iban, decimal amount) => Accounts[iban].Balance += amount;

    // The app checks that there is enough money and that the account isn't blocked.
    public void Withdraw(string iban, decimal amount) => Accounts[iban].Balance -= amount;

    public void Transfer(string from, string to, decimal amount)
    {
        Accounts[from].Balance -= amount;
        Accounts[to].Balance += amount;
    }

    // percent: 1.5 means 1.5%
    public void ChargeFee(string iban, decimal percent, decimal ofAmount) =>
        Accounts[iban].Balance -= ofAmount * percent / 100;

    // What does each person pay?
    public decimal[] SplitBill(decimal total, int people) =>
        Enumerable.Repeat(Math.Round(total / people, 2), people).ToArray();

    public void Block(string iban) => Accounts[iban].Status = "Blocked";
    public void Close(string iban) => Accounts[iban].Status = "Closed";
}
