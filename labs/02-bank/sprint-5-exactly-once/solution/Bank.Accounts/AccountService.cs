using Bank.Kernel;

namespace Bank.Accounts;

// The app, the branches and the monthly job for the fees call this class.
// It finds accounts, turns strings and decimals into values, and asks. The account decides.
/// <param name="work">Opens the accounts for one use case.</param>
/// <param name="saved">Called after each change. If it fails or never runs, nothing is lost: the movements are saved.</param>
public class AccountService(Func<IAccounts> work, Action? saved = null)
{
    private const int Attempts = 5;

    public AccountService() : this(Same(new AccountsInMemory())) { }

    public void Open(string iban, string owner, string currency) => Do(accounts =>
    {
        var account = Account.Open(Iban.Parse(iban), owner, Currency.Parse(currency));
        if (accounts.Find(account.Iban) is not null) throw new DomainRuleViolation($"{account.Iban} is already open.");
        accounts.Add(account);
    });

    public decimal BalanceOf(string iban) => Look(accounts => Find(accounts, iban).Balance.Amount);
    public decimal AvailableOn(string iban) => Look(accounts => Find(accounts, iban).Available.Amount);
    public IReadOnlyDictionary<string, Money> Balances() => Look(accounts => accounts.All().ToDictionary(a => a.Iban.Value, a => a.Balance));

    public void AllowOverdraft(string iban, decimal limit) => Change(iban, (account, money) => account.AllowOverdraft(money(limit)));
    public void Deposit(string iban, decimal amount) => Change(iban, (account, money) => account.Deposit(money(amount)));
    public void Withdraw(string iban, decimal amount) => Change(iban, (account, money) => account.Withdraw(money(amount)));

    // percent: 1.5 means 1.5%
    public void ChargeFee(string iban, decimal percent, decimal ofAmount) =>
        Change(iban, (account, money) => account.Charge(money(ofAmount).Percent(percent)));

    // A wrong fee isn't erased. The money comes back, and both movements stay visible.
    public void RefundFee(string iban, decimal amount) => Change(iban, (account, money) => account.Deposit(money(amount), Purpose.Fee));

    public void Reserve(string iban, string holdId, decimal amount) => Change(iban, (account, money) => account.Reserve(holdId, money(amount)));
    public void Reserve(string iban, string holdId, Money amount) => Change(iban, (account, _) => account.Reserve(holdId, amount));
    public void Settle(string iban, string holdId) => Change(iban, (account, _) => account.Settle(holdId));
    public void Release(string iban, string holdId) => Change(iban, (account, _) => account.Release(holdId));

    public void Block(string iban) => Change(iban, (account, _) => account.Block());
    public void Unblock(string iban) => Change(iban, (account, _) => account.Unblock());
    public void Close(string iban) => Change(iban, (account, _) => account.Close());

    // Two accounts, and each decides for itself. Both live in the same context and the same database, so they are saved together.
    public void Transfer(string from, string to, decimal amount) => Do(accounts =>
    {
        var (payer, receiver) = (Find(accounts, from), Find(accounts, to));
        if (payer == receiver) throw new DomainRuleViolation("The two accounts are the same.");

        var money = new Money(amount, payer.Balance.Currency);
        var holdId = $"transfer-{Guid.NewGuid():N}";
        payer.Reserve(holdId, money, Purpose.Transfer);
        try { receiver.Deposit(money, Purpose.Transfer); }
        catch { payer.Release(holdId); throw; }
        payer.Settle(holdId);
    });

    // What does each person pay?
    public decimal[] SplitBill(decimal total, int people) => [.. Money.Euro(total).Split(people).Select(part => part.Amount)];

    // Most use cases have the same shape: find one account, ask it. The second parameter gives a decimal the currency of the account.
    private void Change(string iban, Action<Account, Func<decimal, Money>> ask) => Do(accounts =>
    {
        var account = Find(accounts, iban);
        ask(account, amount => new Money(amount, account.Balance.Currency));
    });

    // If somebody was faster, we don't save our old decision. We begin again: read the new balance, and let the account decide again.
    private void Do(Action<IAccounts> useCase)
    {
        for (var attempt = 1; ; attempt++)
        {
            using var accounts = work();
            try
            {
                useCase(accounts);
                accounts.Save();
                break;
            }
            catch (AccountChangedMeanwhile) when (attempt < Attempts) { }
        }
        saved?.Invoke();
    }

    private T Look<T>(Func<IAccounts, T> question)
    {
        using var accounts = work();
        return question(accounts);
    }

    private static Account Find(IAccounts accounts, string iban)
    {
        var id = Iban.Parse(iban);
        return accounts.Find(id) ?? throw new DomainRuleViolation($"We have no account {id}.");
    }

    private static Func<IAccounts> Same(IAccounts accounts) => () => accounts;
}
