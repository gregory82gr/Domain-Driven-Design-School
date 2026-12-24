using System.Reflection;
using Bank.Accounts;
using Xunit;

namespace Bank.Tests;

public class Sprint2_AccountTests
{
    private const string Anna = "GR5009900010000000000000001", Babis = "GR2309900010000000000000002", Carol = "GR9309900010000000000000003";

    private readonly Account _account = Account.Open(Iban.Parse(Anna), "Anna", Currency.Eur);

    public Sprint2_AccountTests() => _account.Deposit(Money.Euro(100));

    [Fact]
    public void Reserved_money_is_still_in_the_balance_but_not_available()
    {
        _account.Reserve("card-1", Money.Euro(30));
        Assert.Equal((Money.Euro(100), Money.Euro(30), Money.Euro(70)), (_account.Balance, _account.Reserved, _account.Available));
    }

    [Fact]
    public void The_same_money_cannot_be_promised_twice()
    {
        _account.Reserve("card-1", Money.Euro(80));
        Assert.Throws<DomainRuleViolation>(() => _account.Reserve("card-2", Money.Euro(30)));
        Assert.Throws<DomainRuleViolation>(() => _account.Withdraw(Money.Euro(30)));
    }

    [Fact]
    public void A_settled_hold_leaves_the_balance()
    {
        _account.Reserve("card-1", Money.Euro(30));
        _account.Settle("card-1");
        Assert.Equal((Money.Euro(70), Money.Euro(70)), (_account.Balance, _account.Available));
    }

    [Fact]
    public void A_released_hold_never_touches_the_balance()
    {
        _account.Reserve("card-1", Money.Euro(30));
        _account.Release("card-1");
        Assert.Equal((Money.Euro(100), Money.Euro(100)), (_account.Balance, _account.Available));
    }

    [Fact]
    public void Settling_the_same_hold_again_is_refused()
    {
        _account.Reserve("card-1", Money.Euro(30));
        _account.Settle("card-1");
        Assert.Throws<DomainRuleViolation>(() => _account.Settle("card-1"));
        Assert.Equal(Money.Euro(70), _account.Balance);
    }

    [Fact]
    public void The_overdraft_can_be_spent_to_the_last_cent()
    {
        _account.AllowOverdraft(Money.Euro(50));
        _account.Withdraw(Money.Euro(150));
        Assert.Equal((Money.Euro(-50), Money.Euro(0)), (_account.Balance, _account.Available));
        Assert.Throws<DomainRuleViolation>(() => _account.Withdraw(Money.Euro(0.01m)));
    }

    [Fact]
    public void The_bank_takes_its_fee_even_from_an_empty_account()
    {
        _account.Withdraw(Money.Euro(100));
        _account.Charge(Money.Euro(2));
        Assert.Equal(Money.Euro(-2), _account.Balance);
    }

    [Fact]
    public void A_blocked_account_receives_money_and_spends_none()
    {
        _account.Block();
        _account.Deposit(Money.Euro(10));
        Assert.Throws<DomainRuleViolation>(() => _account.Withdraw(Money.Euro(1)));
        Assert.Throws<DomainRuleViolation>(() => _account.Reserve("card-1", Money.Euro(1)));
        Assert.Equal(Money.Euro(110), _account.Balance);
    }

    [Fact]
    public void A_promise_from_before_the_block_is_kept()
    {
        _account.Reserve("card-1", Money.Euro(30));
        _account.Block();
        _account.Settle("card-1");
        Assert.Equal(Money.Euro(70), _account.Balance);
    }

    [Fact]
    public void An_account_closes_only_when_it_is_empty_and_nothing_is_promised()
    {
        Assert.Throws<DomainRuleViolation>(_account.Close);
        _account.AllowOverdraft(Money.Euro(20));
        _account.Withdraw(Money.Euro(100));
        _account.Reserve("card-1", Money.Euro(5));
        Assert.Throws<DomainRuleViolation>(_account.Close);
        _account.Release("card-1");
        _account.Close();
        Assert.Throws<DomainRuleViolation>(() => _account.Deposit(Money.Euro(1)));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-20)]
    public void Only_a_positive_amount_can_be_moved(int amount)
    {
        Assert.Throws<DomainRuleViolation>(() => _account.Deposit(Money.Euro(amount)));
        Assert.Throws<DomainRuleViolation>(() => _account.Withdraw(Money.Euro(amount)));
        Assert.Throws<DomainRuleViolation>(() => _account.Reserve("card-1", Money.Euro(amount)));
    }

    [Fact]
    public void Nobody_can_set_the_balance_from_outside()
    {
        Assert.All(typeof(Account).GetProperties(), p => Assert.False(p.SetMethod?.IsPublic ?? false, $"{p.Name} can be set"));
        Assert.Empty(typeof(Account).GetFields(BindingFlags.Public | BindingFlags.Instance));
        Assert.Empty(typeof(AccountService).GetFields(BindingFlags.Public | BindingFlags.Instance));
        Assert.False(_account.Holds is List<Hold>, "Holds can be cast to a list and changed");
    }

    [Fact]
    public void A_transfer_that_the_receiver_refuses_costs_the_payer_nothing()
    {
        var bank = new AccountService();
        bank.Open(Anna, "Anna", "EUR");
        bank.Open(Babis, "Babis", "EUR");
        bank.Open(Carol, "Carol", "USD");
        bank.Deposit(Anna, 100m);
        bank.Close(Babis);

        Assert.Throws<DomainRuleViolation>(() => bank.Transfer(Anna, Babis, 40m));
        Assert.Throws<ArgumentException>(() => bank.Transfer(Anna, Carol, 40m));

        Assert.Equal((100m, 100m), (bank.BalanceOf(Anna), bank.AvailableOn(Anna)));
    }

    [Fact]
    public void The_same_account_cannot_be_opened_twice()
    {
        var bank = new AccountService();
        bank.Open(Anna, "Anna", "EUR");
        bank.Deposit(Anna, 100m);
        Assert.Throws<DomainRuleViolation>(() => bank.Open(Anna, "Somebody else", "EUR"));
        Assert.Equal(100m, bank.BalanceOf(Anna));
    }
}
