namespace Bank.Accounts;

// One row of the table Accounts.
public class AccountRow(string owner, Currency currency)
{
    public string Owner = owner;
    public Money Balance = Money.Zero(currency);
    public string Status = "Active";       // Active, Blocked or Closed
}

// The app, the branches and the monthly job for the fees call this class.
// Strings and decimals become values in the first line of each method.
public class AccountService
{
    public Dictionary<Iban, AccountRow> Accounts = new();

    public void Open(string iban, string owner, string currency) =>
        Accounts[Iban.Parse(iban)] = new AccountRow(owner, Currency.Parse(currency));

    public decimal BalanceOf(string iban) => Find(iban).Balance.Amount;

    public void Deposit(string iban, decimal amount)
    {
        var account = Find(iban);
        account.Balance += new Money(amount, account.Balance.Currency);
    }

    // The app checks that there is enough money and that the account isn't blocked.
    public void Withdraw(string iban, decimal amount)
    {
        var account = Find(iban);
        account.Balance -= new Money(amount, account.Balance.Currency);
    }

    // The amount is in the currency of the account that pays.
    public void Transfer(string from, string to, decimal amount)
    {
        var (payer, receiver) = (Find(from), Find(to));
        var money = new Money(amount, payer.Balance.Currency);
        var (paid, received) = (payer.Balance - money, receiver.Balance + money);      // both can refuse, and nothing has changed yet
        payer.Balance = paid;
        receiver.Balance = received;
    }

    // percent: 1.5 means 1.5%
    public void ChargeFee(string iban, decimal percent, decimal ofAmount)
    {
        var account = Find(iban);
        account.Balance -= new Money(ofAmount, account.Balance.Currency).Percent(percent);
    }

    // What does each person pay?
    public decimal[] SplitBill(decimal total, int people) => [.. Money.Euro(total).Split(people).Select(part => part.Amount)];

    public void Block(string iban) => Find(iban).Status = "Blocked";
    public void Close(string iban) => Find(iban).Status = "Closed";

    private AccountRow Find(string iban) => Accounts[Iban.Parse(iban)];
}
