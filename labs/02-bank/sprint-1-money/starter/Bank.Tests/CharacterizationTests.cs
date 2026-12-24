using Bank.Accounts;
using Xunit;

namespace Bank.Tests;

// What the code does today. Tests that begin with Known_bug record behavior that everybody knows is wrong.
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
    public void Known_bug_a_split_bill_loses_a_cent() => Assert.Equal(99.99m, _bank.SplitBill(100m, 3).Sum());

    [Fact]
    public void Known_bug_a_fee_leaves_a_fraction_of_a_cent()
    {
        _bank.ChargeFee(Anna, 1.5m, 0.99m);
        Assert.Equal(99.98515m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void Known_bug_100_euros_arrive_as_100_dollars()
    {
        _bank.Transfer(Anna, Carol, 100m);
        Assert.Equal(100m, _bank.BalanceOf(Carol));
    }

    [Fact]
    public void Known_bug_a_mistyped_account_number_is_opened()
    {
        _bank.Open("GR5009900010000000000000010", "Anna", "EUR");       // the last two digits changed places
        Assert.Equal(0m, _bank.BalanceOf("GR5009900010000000000000010"));
    }

    [Fact]
    public void Known_bug_a_negative_deposit_takes_money_away()
    {
        _bank.Deposit(Anna, -20m);
        Assert.Equal(80m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void Known_bug_money_that_is_not_there_can_be_withdrawn()
    {
        _bank.Withdraw(Anna, 500m);
        Assert.Equal(-400m, _bank.BalanceOf(Anna));
    }

    [Fact]
    public void Known_bug_a_blocked_account_can_still_pay()
    {
        _bank.Block(Anna);
        _bank.Transfer(Anna, Babis, 100m);
        Assert.Equal(100m, _bank.BalanceOf(Babis));
    }
}
