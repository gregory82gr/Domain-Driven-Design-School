using Bank.Accounts;
using Xunit;

namespace Bank.Tests;

// Once these tests recorded what the code did. No known bug is left.
public class CharacterizationTests
{
    // Made-up accounts. The check digits are right, the accounts don't exist.
    private const string Anna = "GR5009900010000000000000001", Babis = "GR2309900010000000000000002", Carol = "GR9309900010000000000000003";

    private readonly AccountService _bank = new();

    public CharacterizationTests()
    {
        _bank.Open(Anna, "Anna", "EUR");
        _bank.Open(Babis, "Babis", "EUR");
        _bank.Open(Carol, "Carol", "USD");
        _bank.Deposit(Anna, 100m);
    }

    [Fact]
    public void A_deposit_raises_the_balance() => Assert.Equal(100m, _bank.BalanceOf(Anna));

    [Fact]
    public void A_withdrawal_lowers_the_balance()
    {
        _bank.Withdraw(Anna, 30.50m);
        Assert.Equal(69.50m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void A_transfer_moves_money()
    {
        _bank.Transfer(Anna, Babis, 40m);
        Assert.Equal((60m, 40m), (_bank.BalanceOf(Anna), _bank.BalanceOf(Babis)));
    }

    [Fact]
    public void A_bill_that_divides_evenly_is_split_evenly() => Assert.Equal([25m, 25m, 25m, 25m], _bank.SplitBill(100m, 4));

    [Fact]
    public void A_split_bill_loses_nothing() => Assert.Equal([33.34m, 33.33m, 33.33m], _bank.SplitBill(100m, 3));

    [Fact]
    public void A_fee_is_rounded_to_a_cent()
    {
        _bank.ChargeFee(Anna, 1.5m, 0.99m);
        Assert.Equal(99.99m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void Euros_do_not_arrive_as_dollars()
    {
        Assert.Throws<ArgumentException>(() => _bank.Transfer(Anna, Carol, 100m));
        Assert.Equal((100m, 0m), (_bank.BalanceOf(Anna), _bank.BalanceOf(Carol)));
    }

    [Fact]
    public void A_mistyped_account_number_is_refused() =>
        Assert.Throws<ArgumentException>(() => _bank.Open("GR5009900010000000000000010", "Anna", "EUR"));       // the last two digits changed places

    [Fact]
    public void A_negative_deposit_is_refused()
    {
        Assert.Throws<DomainRuleViolation>(() => _bank.Deposit(Anna, -20m));
        Assert.Equal(100m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void Money_that_is_not_there_cannot_be_withdrawn()
    {
        Assert.Throws<DomainRuleViolation>(() => _bank.Withdraw(Anna, 500m));
        Assert.Equal(100m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void A_blocked_account_cannot_pay()
    {
        _bank.Block(Anna);
        Assert.Throws<DomainRuleViolation>(() => _bank.Transfer(Anna, Babis, 100m));
        Assert.Equal(0m, _bank.BalanceOf(Babis));
    }
}
