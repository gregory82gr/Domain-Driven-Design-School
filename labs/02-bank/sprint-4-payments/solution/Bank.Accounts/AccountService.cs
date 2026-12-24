using Bank.Kernel;

namespace Bank.Accounts;

// The app, the branches and the monthly job for the fees call this class.
// It finds accounts, turns strings and decimals into values, and asks. The account decides.
/// <param name="tell">Who wants to know that money has moved? The accounts don't know who listens.</param>
public class AccountService(Action<MoneyMoved>? tell = null)
{
    private readonly Dictionary<Iban, Account> _accounts = [];

    public void Open(string iban, string owner, string currency)
    {
        var account = Account.Open(Iban.Parse(iban), owner, Currency.Parse(currency));
        if (!_accounts.TryAdd(account.Iban, account)) throw new DomainRuleViolation($"{account.Iban} is already open.");
    }

    public decimal BalanceOf(string iban) => Find(iban).Balance.Amount;
    public decimal AvailableOn(string iban) => Find(iban).Available.Amount;
    public IReadOnlyDictionary<string, Money> Balances() => _accounts.Values.ToDictionary(a => a.Iban.Value, a => a.Balance);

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

    // Two accounts, and each decides for itself. First the payer gives a promise. If the receiver refuses, the promise is taken back.
    public void Transfer(string from, string to, decimal amount)
    {
        var (payer, receiver) = (Find(from), Find(to));
        if (payer == receiver) throw new DomainRuleViolation("The two accounts are the same.");

        var money = new Money(amount, payer.Balance.Currency);
        var holdId = $"transfer-{Guid.NewGuid():N}";
        payer.Reserve(holdId, money, Purpose.Transfer);
        try { receiver.Deposit(money, Purpose.Transfer); }
        catch { payer.Release(holdId); throw; }
        payer.Settle(holdId);
        Announce(payer, receiver);
    }

    // What does each person pay?
    public decimal[] SplitBill(decimal total, int people) => [.. Money.Euro(total).Split(people).Select(part => part.Amount)];

    // Most use cases have the same shape: find one account, ask it. The second parameter gives a decimal the currency of the account.
    private void Change(string iban, Action<Account, Func<decimal, Money>> ask)
    {
        var account = Find(iban);
        ask(account, amount => new Money(amount, account.Balance.Currency));
        Announce(account);
    }

    private void Announce(params Account[] changed)
    {
        foreach (var news in changed.SelectMany(a => a.TakeNews())) tell?.Invoke(news);
    }

    private Account Find(string iban)
    {
        var id = Iban.Parse(iban);
        return _accounts.GetValueOrDefault(id) ?? throw new DomainRuleViolation($"We have no account {id}.");
    }
}
