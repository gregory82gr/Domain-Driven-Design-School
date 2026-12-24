using Bank.Accounts;
using Bank.Host;
using Bank.Kernel;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;
using Xunit;

namespace Bank.Tests;

public class Sprint4_PaymentTests
{
    private const string Anna = "GR5009900010000000000000001", Dora = "DE53999999990000000042";

    private readonly SchemeForTests _scheme = new();
    private readonly BankApp _bank;

    public Sprint4_PaymentTests()
    {
        _bank = new BankApp(scheme: _scheme);
        _bank.Accounts.Open(Anna, "Anna", "EUR");
        _bank.Accounts.Deposit(Anna, 100m);
    }

    private Payment Pay(decimal amount = 30m, string id = "P-1", string currency = "EUR") => _bank.Payments.Pay(id, Anna, "Dora", Dora, amount, currency);
    private (decimal Balance, decimal Available) Now => (_bank.Accounts.BalanceOf(Anna), _bank.Accounts.AvailableOn(Anna));

    [Fact]
    public void A_payment_that_arrives_leaves_the_account_and_the_books()
    {
        Assert.Equal(PaymentStatus.Settled, Pay().Status);
        Assert.Equal((70m, 70m), Now);
        Assert.Equal(Money.Euro(-30), _bank.Book.BalanceOf(LedgerAccount.CentralBank, Currency.Eur));
        Assert.Empty(_bank.Differences());
    }

    [Fact]
    public void Without_enough_money_nothing_is_sent()
    {
        var payment = Pay(500m);
        Assert.Equal((PaymentStatus.Refused, RefusalReason.OurSide), (payment.Status, payment.Refusal!.Reason));
        Assert.Empty(_scheme.Received);
        Assert.Equal((100m, 100m), Now);
    }

    [Fact]
    public void Dollars_are_not_paid_from_an_account_in_euros() => Assert.Equal(PaymentStatus.Refused, Pay(currency: "USD").Status);

    [Theory]
    [InlineData("AC01", RefusalReason.NoSuchAccount)]
    [InlineData("AC04", RefusalReason.AccountClosed)]
    [InlineData("AC06", RefusalReason.AccountBlocked)]
    [InlineData("AB05", RefusalReason.BankNotReachable)]
    [InlineData("XX99", RefusalReason.Other)]
    public void When_the_other_bank_refuses_the_money_is_free_again(string code, RefusalReason expected)
    {
        _scheme.Answers = id => new StatusReport(id, "RJCT", code);
        var payment = Pay();
        Assert.Equal((PaymentStatus.Refused, expected), (payment.Status, payment.Refusal!.Reason));
        Assert.Contains(code, payment.Refusal.Detail);
        Assert.Equal((100m, 100m), Now);
    }

    [Fact]
    public void No_answer_is_neither_yes_nor_no()
    {
        _scheme.AnswerIsLost = true;
        Assert.Equal(PaymentStatus.Sent, Pay().Status);
        Assert.Equal((100m, 70m), Now);                               // still there, but nobody can spend it
        Assert.Single(_bank.Payments.Open());
    }

    [Fact]
    public void A_status_that_we_do_not_understand_is_no_answer()
    {
        _scheme.Answers = id => new StatusReport(id, "WHAT");
        Assert.Equal(PaymentStatus.Sent, Pay().Status);
    }

    [Theory]
    [InlineData("ACCP", PaymentStatus.Settled, 70)]
    [InlineData("RJCT", PaymentStatus.Refused, 100)]
    public void Asking_again_brings_the_end_and_sends_nothing(string status, PaymentStatus expected, int available)
    {
        _scheme.Answers = id => new StatusReport(id, status, status == "RJCT" ? "AC04" : null);
        _scheme.AnswerIsLost = true;
        var payment = Pay();
        _bank.Payments.AskAgain();
        Assert.Equal(PaymentStatus.Sent, payment.Status);

        _scheme.AnswerIsLost = false;
        _bank.Payments.AskAgain();

        Assert.Equal((expected, (decimal)available), (payment.Status, Now.Available));
        Assert.Single(_scheme.Received);
        Assert.Empty(_bank.Payments.Open());
    }

    [Fact]
    public void The_same_news_twice_changes_nothing_and_opposite_news_is_refused()
    {
        var payment = Payment.Request("P-1", Iban.Parse(Anna), new Beneficiary("Dora", Iban.Parse(Dora)), Money.Euro(30));
        Assert.Throws<DomainRuleViolation>(payment.Settle);             // it was never sent
        payment.MarkSent();
        payment.Settle();
        payment.Settle();
        Assert.Throws<DomainRuleViolation>(() => payment.Refuse(new Refusal(RefusalReason.Other, "too late")));
        Assert.Equal(PaymentStatus.Settled, payment.Status);
    }

    [Fact]
    public void Only_the_translator_knows_the_words_of_the_network()
    {
        Assert.Equal(["Bank.Kernel"], OurReferences(typeof(Payment)));
        Assert.Equal(["Bank.Kernel", "Bank.Payments"], OurReferences(typeof(InstantNetwork)));
        Assert.Equal(["Bank.Kernel"], OurReferences(typeof(Account)));
    }

    [Fact]
    public void The_kernel_stays_small() => Assert.Equal(
        ["Currency", "DomainRuleViolation", "Iban", "Money"],
        typeof(Money).Assembly.GetExportedTypes().Select(t => t.Name).Order());

    private static string[] OurReferences(Type type) =>
        [.. type.Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Bank.")).Order()];

    /// <summary>A payment network in memory. It can lose its answer after it has done the work, as real ones do.</summary>
    private sealed class SchemeForTests : IInstantScheme
    {
        private readonly Dictionary<string, StatusReport> _known = [];

        public List<CreditTransfer> Received { get; } = [];
        public Func<string, StatusReport> Answers { get; set; } = id => new StatusReport(id, "ACCP");
        public bool AnswerIsLost { get; set; }

        public StatusReport Submit(CreditTransfer transfer)
        {
            Received.Add(transfer);
            _known[transfer.EndToEndId] = Answers(transfer.EndToEndId);
            return AnswerIsLost ? throw new TimeoutException() : _known[transfer.EndToEndId];
        }

        public StatusReport? Status(string id) => AnswerIsLost ? throw new TimeoutException() : _known.GetValueOrDefault(id);
    }
}
