using Bank.Kernel;

namespace Bank.Accounts;

public enum AccountStatus { Active, Blocked, Closed }

/// <summary>
/// The account of a customer. It answers one question for sure: can this money be spent?
/// Everything that is needed for the answer lives inside this border: the balance, the overdraft and the holds.
/// </summary>
public sealed class Account
{
    private readonly List<Hold> _holds = [];
    private readonly List<MoneyMoved> _news = [];
    private int _movements;

    public Iban Iban { get; }
    public string Owner { get; }
    public AccountStatus Status { get; private set; }
    public Money Balance { get; private set; } = null!;
    public Money Overdraft { get; private set; } = null!;

    // The database uses this constructor too, and then fills in the rest.
    private Account(Iban iban, string owner) => (Iban, Owner) = (iban, owner);

    public static Account Open(Iban iban, string owner, Currency currency) => string.IsNullOrWhiteSpace(owner)
        ? throw new DomainRuleViolation("An account needs an owner.")
        : new Account(iban, owner.Trim()) { Balance = Money.Zero(currency), Overdraft = Money.Zero(currency) };

    public IReadOnlyList<Hold> Holds => _holds.AsReadOnly();

    /// <summary>What is promised to others.</summary>
    public Money Reserved => _holds.Where(h => h.Status == HoldStatus.Open).Aggregate(Money.Zero(Balance.Currency), (sum, hold) => sum + hold.Amount);

    /// <summary>What the customer can spend now. This isn't the balance.</summary>
    public Money Available => Balance + Overdraft - Reserved;

    public void AllowOverdraft(Money limit)
    {
        MustNotBeClosed();
        if (limit < Money.Zero(Balance.Currency)) throw new DomainRuleViolation("An overdraft can't be negative.");
        Overdraft = limit;
    }

    // A blocked account may receive money. It may not spend any.
    public void Deposit(Money amount, Purpose purpose = Purpose.Cash)
    {
        MustNotBeClosed();
        MustBePositive(amount);
        Move(amount, purpose);
    }

    public void Withdraw(Money amount, Purpose purpose = Purpose.Cash)
    {
        MustBeAbleToSpend(amount);
        Move(-amount, purpose);
    }

    /// <summary>The bank takes its fee even if the balance falls below the limit. Only the customer is bound by the limit.</summary>
    public void Charge(Money fee)
    {
        MustNotBeClosed();
        if (fee.IsZero) return;                         // 1.5% of ten cents is nothing
        MustBePositive(fee);
        Move(-fee, Purpose.Fee);
    }

    public void Reserve(string holdId, Money amount, Purpose purpose = Purpose.Payment)
    {
        if (_holds.Find(h => h.Id == holdId) is { } known)
        {
            if (known.Amount == amount && known.Status != HoldStatus.Released) return;      // the same request again
            throw new DomainRuleViolation($"There was already another hold {holdId}.");
        }
        MustBeAbleToSpend(amount);
        _holds.Add(new Hold(holdId, amount, purpose));
    }

    /// <summary>
    /// The promise is kept, and the money leaves the account. This works on a blocked account too: we have given our word.
    /// Saying it twice has the same effect as saying it once.
    /// </summary>
    public void Settle(string holdId)
    {
        var hold = Find(holdId);
        if (hold.Status == HoldStatus.Settled) return;
        if (hold.Status == HoldStatus.Released) throw new DomainRuleViolation($"The hold {holdId} was released.");
        hold.Status = HoldStatus.Settled;
        Move(-hold.Amount, hold.Purpose);
    }

    /// <summary>The promise isn't needed any more. The money was never gone, so nothing comes back: it is only free again.</summary>
    public void Release(string holdId)
    {
        var hold = Find(holdId);
        if (hold.Status == HoldStatus.Settled) throw new DomainRuleViolation($"The hold {holdId} was settled. The money has left.");
        hold.Status = HoldStatus.Released;
    }

    public void Block()
    {
        MustNotBeClosed();
        Status = AccountStatus.Blocked;
    }

    public void Unblock()
    {
        MustNotBeClosed();
        Status = AccountStatus.Active;
    }

    public void Close()
    {
        MustNotBeClosed();
        if (!Balance.IsZero) throw new DomainRuleViolation($"{Iban} still has a balance of {Balance}.");
        if (!Reserved.IsZero) throw new DomainRuleViolation($"{Iban} still has money on hold.");
        Status = AccountStatus.Closed;
    }

    /// <summary>What has happened since somebody asked the last time. Every event is handed out once.</summary>
    public IReadOnlyList<MoneyMoved> TakeNews()
    {
        MoneyMoved[] news = [.. _news];
        _news.Clear();
        return news;
    }

    // The only line that changes the balance, and so nobody can forget to announce it.
    private void Move(Money change, Purpose purpose)
    {
        Balance += change;
        _news.Add(new MoneyMoved($"{Iban}-{++_movements}", Iban, change, purpose));
    }

    private Hold Find(string holdId) => _holds.Find(h => h.Id == holdId) ?? throw new DomainRuleViolation($"There is no hold {holdId}.");

    private void MustBeAbleToSpend(Money amount)
    {
        MustNotBeClosed();
        if (Status == AccountStatus.Blocked) throw new DomainRuleViolation($"{Iban} is blocked.");
        MustBePositive(amount);
        if (amount.Currency != Balance.Currency) throw new DomainRuleViolation($"{Iban} is kept in {Balance.Currency}, and {amount} is needed.");
        if (amount > Available) throw new DomainRuleViolation($"{Available} can be spent, and {amount} is needed.");
    }

    private void MustNotBeClosed()
    {
        if (Status == AccountStatus.Closed) throw new DomainRuleViolation($"{Iban} is closed.");
    }

    private static void MustBePositive(Money amount)
    {
        if (!amount.IsPositive) throw new DomainRuleViolation($"The amount must be more than zero, and it is {amount}.");
    }
}
