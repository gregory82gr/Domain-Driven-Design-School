using Bank.Accounts;
using Bank.Host;
using Bank.Kernel;
using Bank.Ledger;
using Xunit;

namespace Bank.Tests;

public class Sprint3_LedgerTests
{
    private const string Anna = "GR5009900010000000000000001", Babis = "GR2309900010000000000000002";
    private static readonly Currency Eur = Currency.Eur;

    private readonly BankApp _bank = new();

    public Sprint3_LedgerTests()
    {
        _bank.Accounts.Open(Anna, "Anna", "EUR");
        _bank.Accounts.Open(Babis, "Babis", "EUR");
        _bank.Accounts.Deposit(Anna, 100m);
    }

    private Money InBooks(LedgerAccount account, string? customer = null) => _bank.Book.BalanceOf(account, Eur, customer);

    // ---- the books ----

    [Fact]
    public void An_entry_that_does_not_balance_cannot_exist()
    {
        var book = new Book();
        Assert.Throws<DomainRuleViolation>(() => book.Post("E1", "Coffee",
            new Line(LedgerAccount.Cash, Side.Credit, Money.Euro(5)),
            new Line(LedgerAccount.FeeIncome, Side.Debit, Money.Euro(4))));
        Assert.Empty(book.Entries);
    }

    [Fact]
    public void Every_currency_balances_on_its_own()
    {
        Assert.Throws<DomainRuleViolation>(() => new Book().Post("E1", "Exchange",
            new Line(LedgerAccount.Cash, Side.Debit, new Money(100, Currency.Usd)),
            new Line(LedgerAccount.Cash, Side.Credit, Money.Euro(100))));
    }

    [Fact]
    public void An_entry_needs_two_lines_with_positive_amounts()
    {
        var book = new Book();
        Assert.Throws<DomainRuleViolation>(() => book.Post("E1", "Nothing"));
        Assert.Throws<DomainRuleViolation>(() => book.Post("E1", "Minus",
            new Line(LedgerAccount.Cash, Side.Debit, Money.Euro(-5)),
            new Line(LedgerAccount.FeeIncome, Side.Credit, Money.Euro(-5))));
    }

    [Fact]
    public void A_mistake_is_reversed_once_and_both_entries_stay()
    {
        var book = new Book();
        book.Post("E1", "Wrong", new Line(LedgerAccount.Cash, Side.Debit, Money.Euro(5)), new Line(LedgerAccount.FeeIncome, Side.Credit, Money.Euro(5)));
        book.Reverse("E1", "It was not a fee");

        Assert.Equal(2, book.Entries.Count);
        Assert.Equal("E1", book.Entries[1].Reverses);
        Assert.Equal(Money.Euro(0), book.BalanceOf(LedgerAccount.Cash, Eur));
        Assert.Throws<DomainRuleViolation>(() => book.Reverse("E1", "Again"));
    }

    [Fact]
    public void The_same_entry_cannot_be_posted_twice()
    {
        var entry = _bank.Book.Entries[0];
        Assert.Throws<DomainRuleViolation>(() => _bank.Book.Post(entry.Id, entry.Text, entry.Lines));
    }

    // ---- from accounts to books ----

    [Fact]
    public void Cash_in_raises_what_we_have_and_what_we_owe()
    {
        Assert.Equal((Money.Euro(100), Money.Euro(100)), (InBooks(LedgerAccount.Cash), InBooks(LedgerAccount.CustomerDeposits)));
    }

    [Fact]
    public void A_fee_is_owed_no_more_and_becomes_income()
    {
        _bank.Accounts.ChargeFee(Anna, 1.5m, 200m);
        Assert.Equal((Money.Euro(97), Money.Euro(3)), (InBooks(LedgerAccount.CustomerDeposits), InBooks(LedgerAccount.FeeIncome)));
        _bank.Accounts.RefundFee(Anna, 3m);
        Assert.Equal((Money.Euro(100), Money.Euro(0)), (InBooks(LedgerAccount.CustomerDeposits), InBooks(LedgerAccount.FeeIncome)));
        Assert.Equal(3, _bank.Book.Entries.Count);
    }

    [Fact]
    public void After_a_transfer_nothing_is_left_in_transit()
    {
        _bank.Accounts.Transfer(Anna, Babis, 40m);
        Assert.Equal((Money.Euro(60), Money.Euro(40)), (InBooks(LedgerAccount.CustomerDeposits, Anna), InBooks(LedgerAccount.CustomerDeposits, Babis)));
        Assert.Equal(Money.Euro(0), InBooks(LedgerAccount.InTransit));
    }

    [Fact]
    public void A_hold_is_no_entry_until_it_is_settled()
    {
        _bank.Accounts.Reserve(Anna, "card-1", 30m);
        Assert.Single(_bank.Book.Entries);
        _bank.Accounts.Settle(Anna, "card-1");
        Assert.Equal(2, _bank.Book.Entries.Count);
        Assert.Equal(Money.Euro(-30), InBooks(LedgerAccount.CentralBank));
    }

    [Fact]
    public void A_refused_request_leaves_no_entry()
    {
        Assert.Throws<DomainRuleViolation>(() => _bank.Accounts.Withdraw(Anna, 500m));
        Assert.Single(_bank.Book.Entries);
    }

    [Fact]
    public void After_a_long_day_both_sides_agree()
    {
        var random = new Random(7);
        for (var i = 0; i < 300; i++)
        {
            var (who, other) = random.Next(2) == 0 ? (Anna, Babis) : (Babis, Anna);
            var amount = random.Next(1, 5000) / 100m;
            try
            {
                switch (random.Next(4))
                {
                    case 0: _bank.Accounts.Deposit(who, amount); break;
                    case 1: _bank.Accounts.Withdraw(who, amount); break;
                    case 2: _bank.Accounts.Transfer(who, other, amount); break;
                    default: _bank.Accounts.ChargeFee(who, 1.5m, amount); break;
                }
            }
            catch (DomainRuleViolation) { }                             // not enough money, and that is fine
        }
        Assert.Empty(_bank.Differences());
        Assert.Equal(Money.Euro(0), InBooks(LedgerAccount.InTransit));
        Assert.Equal(InBooks(LedgerAccount.Cash), InBooks(LedgerAccount.CustomerDeposits) + InBooks(LedgerAccount.FeeIncome));
    }

    [Fact]
    public void A_difference_is_found()
    {
        _bank.Book.Reverse(_bank.Book.Entries[0].Id, "Somebody corrects the books and forgets the customer");
        Assert.Contains(Anna, Assert.Single(_bank.Differences()));
    }

    // ---- the border ----

    [Fact]
    public void The_two_contexts_do_not_know_each_other()
    {
        Assert.Equal(["Bank.Kernel"], OurReferences(typeof(Account)));
        Assert.Equal(["Bank.Kernel"], OurReferences(typeof(Book)));
        Assert.Empty(OurReferences(typeof(Money)));
    }

    private static string[] OurReferences(Type type) =>
        [.. type.Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Bank.")).Order()];
}
