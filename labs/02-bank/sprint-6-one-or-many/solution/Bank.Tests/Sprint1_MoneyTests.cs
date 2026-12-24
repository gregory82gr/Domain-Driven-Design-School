using Bank.Accounts;
using Xunit;

namespace Bank.Tests;

public class Sprint1_MoneyTests
{
    private static readonly Currency Eur = Currency.Eur, Usd = Currency.Usd, Jpy = Currency.Jpy;

    [Fact]
    public void Money_is_equal_when_amount_and_currency_are_equal()
    {
        Assert.Equal(Money.Euro(10m), Money.Euro(10.00m));
        Assert.NotEqual(new Money(10, Eur), new Money(10, Usd));
    }

    [Theory]
    [InlineData("0.005", "EUR")]
    [InlineData("99.98515", "EUR")]
    [InlineData("0.5", "JPY")]
    public void An_amount_that_nobody_can_pay_is_refused(string amount, string currency) =>
        Assert.Throws<ArgumentException>(() => new Money(decimal.Parse(amount, System.Globalization.CultureInfo.InvariantCulture), Currency.Parse(currency)));

    [Fact]
    public void Different_currencies_are_never_added_or_compared()
    {
        Assert.Throws<ArgumentException>(() => new Money(1, Eur) + new Money(1, Usd));
        Assert.Throws<ArgumentException>(() => new Money(1, Eur) - new Money(1, Usd));
        Assert.Throws<ArgumentException>(() => new Money(1, Eur) < new Money(1, Usd));
    }

    [Fact]
    public void A_split_loses_nothing()
    {
        Assert.Equal([Money.Euro(33.34m), Money.Euro(33.33m), Money.Euro(33.33m)], Money.Euro(100).Split(3));
        Assert.Equal([new Money(4, Jpy), new Money(3, Jpy), new Money(3, Jpy)], new Money(10, Jpy).Split(3));
    }

    [Fact]
    public void The_parts_of_a_split_always_add_up_and_differ_by_one_cent_at_most()
    {
        var random = new Random(97);                                    // the same numbers in every run
        for (var i = 0; i < 1000; i++)
        {
            var (total, people) = (Money.Euro(random.Next(0, 100_000) / 100m), random.Next(1, 12));
            var parts = total.Split(people);
            Assert.Equal(people, parts.Count);
            Assert.Equal(total, parts.Aggregate((a, b) => a + b));
            Assert.True((parts.Max()! - parts.Min()!).Amount <= 0.01m);
        }
    }

    [Theory]
    [InlineData(200, 1.5, 3)]
    [InlineData(1, 0.5, 0.01)]          // exactly half a cent
    [InlineData(0.99, 1.5, 0.01)]
    [InlineData(0.10, 1.5, 0)]
    public void A_percentage_is_rounded_to_a_cent(double amount, double percent, double expected) =>
        Assert.Equal(Money.Euro((decimal)expected), Money.Euro((decimal)amount).Percent((decimal)percent));

    [Fact]
    public void An_unknown_currency_is_refused() => Assert.Throws<ArgumentException>(() => Currency.Parse("euros"));

    [Theory]
    [InlineData("GR5009900010000000000000001")]
    [InlineData("gr50 0990 0010 0000 0000 0000 001")]
    [InlineData("DE53999999990000000042")]
    public void An_iban_can_be_written_with_spaces_and_small_letters(string text) =>
        Assert.Equal(text.Replace(" ", "").ToUpperInvariant(), Iban.Parse(text).Value);

    [Theory]
    [InlineData("GR5009900010000000000000010")]      // two digits changed places
    [InlineData("GR5009900010000000000000002")]      // one wrong digit
    [InlineData("GR50")]
    [InlineData("5009900010000000000000001")]
    [InlineData("")]
    [InlineData(null)]
    public void A_typing_mistake_in_an_iban_is_noticed(string? text) => Assert.Throws<ArgumentException>(() => Iban.Parse(text!));

    [Fact]
    public void A_refused_transfer_leaves_both_accounts_as_they_were()
    {
        const string anna = "GR5009900010000000000000001", carol = "GR9309900010000000000000003";
        var bank = new AccountService();
        bank.Open(anna, "Anna", "EUR");
        bank.Open(carol, "Carol", "USD");
        bank.Deposit(anna, 100m);

        Assert.Throws<ArgumentException>(() => bank.Transfer(anna, carol, 100m));

        Assert.Equal((100m, 0m), (bank.BalanceOf(anna), bank.BalanceOf(carol)));
    }
}
