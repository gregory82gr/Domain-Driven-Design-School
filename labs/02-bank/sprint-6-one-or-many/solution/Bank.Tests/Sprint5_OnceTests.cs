using Bank.Accounts;
using Bank.Host;
using Bank.Kernel;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;
using Microsoft.Data.Sqlite;
using Xunit;

namespace Bank.Tests;

public sealed class Sprint5_OnceTests : IDisposable
{
    private const string Anna = "GR5009900010000000000000001", Babis = "GR2309900010000000000000002", Dora = "DE53999999990000000042";

    private readonly string _folder = Directory.CreateTempSubdirectory("bank-").FullName;
    private readonly SchemeForTests _scheme = new();
    private readonly Stores _stores;

    public Sprint5_OnceTests()
    {
        _stores = Stores.InDatabases(_folder);
        var bank = Start();
        bank.Accounts.Open(Anna, "Anna", "EUR");
        bank.Accounts.Open(Babis, "Babis", "EUR");
        bank.Accounts.Deposit(Anna, 100m);
    }

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        Directory.Delete(_folder, recursive: true);
    }

    /// <summary>A program that starts, with an empty memory and the databases of the one before.</summary>
    private BankApp Start(Stores? stores = null) => new(scheme: _scheme, stores: stores ?? _stores);

    private static Payment Pay(BankApp bank, string id = "P-1", decimal amount = 30m) => bank.Payments.Pay(id, Anna, "Dora", Dora, amount);

    private static (decimal, decimal) Now(BankApp bank) => (bank.Accounts.BalanceOf(Anna), bank.Accounts.AvailableOn(Anna));

    // ---- the databases ----

    [Fact]
    public void Everything_is_still_there_after_a_restart()
    {
        var before = Start();
        before.Accounts.AllowOverdraft(Anna, 50m);
        before.Accounts.Reserve(Anna, "card-1", 20m);
        before.Accounts.Transfer(Anna, Babis, 40m);
        Pay(before);

        var after = Start();
        Assert.Equal((30m, 60m), Now(after));                             // 100 - 40 - 30, and 50 more minus the hold of 20
        var payment = after.Payments.Find("P-1");
        Assert.Equal((PaymentStatus.Settled, "Dora", Money.Euro(30)), (payment.Status, payment.To.Name, payment.Amount));
        Assert.Empty(after.Differences());
        Assert.Equal(4, after.Book.Entries.Count);
    }

    // ---- the same request twice ----

    [Fact]
    public void Two_taps_are_one_payment()
    {
        Pay(Start());
        var second = Pay(Start());
        Assert.Equal(PaymentStatus.Settled, second.Status);
        Assert.Equal((70m, 70m), Now(Start()));
        Assert.Equal(1, _scheme.Paid("P-1"));
    }

    [Fact]
    public void The_same_id_for_another_payment_is_refused()
    {
        Pay(Start());
        Assert.Throws<DomainRuleViolation>(() => Pay(Start(), amount: 31m));
        Assert.Equal((70m, 70m), Now(Start()));
    }

    [Fact]
    public void Two_payments_with_the_same_content_are_two_payments()
    {
        Pay(Start(), "P-1");
        Pay(Start(), "P-2");
        Assert.Equal((40m, 40m), Now(Start()));
    }

    [Fact]
    public void An_account_recognizes_a_hold_that_it_knows()
    {
        var account = Account.Open(Iban.Parse(Anna), "Anna", Currency.Eur);
        account.Deposit(Money.Euro(100));
        account.Reserve("P-1", Money.Euro(80));
        account.Reserve("P-1", Money.Euro(80));
        Assert.Equal(Money.Euro(20), account.Available);
        Assert.Throws<DomainRuleViolation>(() => account.Reserve("P-1", Money.Euro(10)));

        account.Settle("P-1");
        account.Settle("P-1");
        Assert.Equal(Money.Euro(20), account.Balance);
        Assert.Throws<DomainRuleViolation>(() => account.Release("P-1"));

        account.Reserve("P-2", Money.Euro(5));
        account.Release("P-2");
        account.Release("P-2");
        Assert.Throws<DomainRuleViolation>(() => account.Settle("P-2"));
        Assert.Throws<DomainRuleViolation>(() => account.Reserve("P-2", Money.Euro(5)));
    }

    // ---- at the same moment ----

    [Fact]
    public void Two_programs_cannot_spend_the_same_money()
    {
        var other = Start();
        var first = true;
        var slow = Start(_stores with
        {
            // Between our reading and our saving, the other program reserves 80.
            Accounts = () => new WatchedAccounts(_stores.Accounts(), beforeSave: () =>
            {
                if (!first) return;
                first = false;
                other.Accounts.Reserve(Anna, "card-1", 80m);
            })
        });

        Assert.Throws<DomainRuleViolation>(() => slow.Accounts.Reserve(Anna, "card-2", 80m));

        Assert.Equal((100m, 20m), Now(Start()));
    }

    [Fact]
    public void If_there_is_enough_for_both_the_slower_one_succeeds_too()
    {
        var other = Start();
        var first = true;
        var slow = Start(_stores with
        {
            Accounts = () => new WatchedAccounts(_stores.Accounts(), beforeSave: () =>
            {
                if (!first) return;
                first = false;
                other.Accounts.Deposit(Anna, 10m);
            })
        });

        slow.Accounts.Deposit(Anna, 5m);

        Assert.Equal((115m, 115m), Now(Start()));
        Assert.Empty(Start().Differences());
    }

    // ---- a power cut at every possible moment ----

    [Theory]
    [InlineData("ACCP", 70)]
    [InlineData("RJCT", 100)]
    public void A_power_cut_at_any_moment_neither_loses_money_nor_pays_twice(string answer, int expected)
    {
        var moments = 0;
        for (var moment = 1; ; moment++)
        {
            var id = $"P-{moment}";
            var before = Start().Accounts.BalanceOf(Anna);
            var power = new Power(moment);
            _scheme.Answer = answer;
            _scheme.Moment = power.Tick;

            try
            {
                Pay(Start(WithPower(power)), id);
                break;                                                      // we got to the end without a power cut
            }
            catch (PowerCut) { moments++; }

            _scheme.Moment = () => { };
            var next = Start();
            next.PickUp();                                                  // the program starts again
            var payment = Pay(next, id);                                    // and the phone tries again, because it got no answer

            Assert.True(payment.IsOver, $"moment {moment}: the payment is still {payment.Status}");
            Assert.Equal((before - (100 - expected), before - (100 - expected)), Now(next));
            Assert.Equal(answer == "ACCP" ? 1 : 0, _scheme.Paid(id));
            Assert.Empty(next.Differences());
            next.Accounts.Deposit(Anna, 100m);                              // enough for the next round
        }
        Assert.True(moments >= 8, $"only {moments} moments were tried");
    }

    [Fact]
    public void If_the_message_never_arrived_it_is_sent_again()
    {
        _scheme.Swallow = 1;
        var bank = Start();
        Assert.Equal(PaymentStatus.Sent, Pay(bank).Status);
        bank.PickUp();
        Assert.Equal(PaymentStatus.Settled, bank.Payments.Find("P-1").Status);
        Assert.Equal(1, _scheme.Paid("P-1"));
    }

    // ---- tools for the tests ----

    private Stores WithPower(Power power) => new(
        () => new WatchedAccounts(_stores.Accounts(), power.Tick, power.Tick),
        () => new WatchedPayments(_stores.Payments(), power),
        () => new WatchedJournal(_stores.Journal(), power));

    private sealed class PowerCut : Exception;

    /// <summary>Counts moments, and switches the light off at one of them.</summary>
    private sealed class Power(int cutAt)
    {
        private int _now;
        public void Tick() { if (++_now == cutAt) throw new PowerCut(); }
    }

    private sealed class WatchedAccounts(IAccounts inner, Action beforeSave, Action? afterSave = null) : IAccounts
    {
        public Account? Find(Iban iban) => inner.Find(iban);
        public IReadOnlyList<Account> All() => inner.All();
        public void Add(Account account) => inner.Add(account);
        public IReadOnlyList<(long Number, MoneyMoved Moved)> MovementsAfter(long number) => inner.MovementsAfter(number);
        public void Save() { beforeSave(); inner.Save(); afterSave?.Invoke(); }
        public void Dispose() => inner.Dispose();
    }

    private sealed class WatchedPayments(IPayments inner, Power power) : IPayments
    {
        public Payment? Find(string id) => inner.Find(id);
        public IReadOnlyList<Payment> Open() => inner.Open();
        public void Add(Payment payment) => inner.Add(payment);
        public void Save() { power.Tick(); inner.Save(); power.Tick(); }
        public void Dispose() => inner.Dispose();
    }

    private sealed class WatchedJournal(IJournal inner, Power power) : IJournal
    {
        public IReadOnlyList<JournalEntry> Entries() => inner.Entries();
        public void Add(JournalEntry entry) => inner.Add(entry);
        public long Position { get => inner.Position; set => inner.Position = value; }
        public void Save() { power.Tick(); inner.Save(); power.Tick(); }
        public void Dispose() => inner.Dispose();
    }

    /// <summary>The network runs in another house. It keeps its light on when ours goes out.</summary>
    private sealed class SchemeForTests : IInstantScheme
    {
        private readonly Dictionary<string, StatusReport> _known = [];
        private readonly List<string> _paid = [];

        public string Answer { get; set; } = "ACCP";
        public Action Moment { get; set; } = () => { };
        public int Swallow { get; set; }

        public int Paid(string id) => _paid.Count(p => p == id);

        public StatusReport Submit(CreditTransfer transfer)
        {
            Moment();
            if (Swallow-- > 0) throw new TimeoutException();                // it never got here
            if (!_known.TryGetValue(transfer.EndToEndId, out var report))
            {
                _known[transfer.EndToEndId] = report = new StatusReport(transfer.EndToEndId, Answer, Answer == "RJCT" ? "AC04" : null);
                if (Answer == "ACCP") _paid.Add(transfer.EndToEndId);
            }
            Moment();
            return report;
        }

        public StatusReport? Status(string id) => _known.GetValueOrDefault(id);
    }
}
