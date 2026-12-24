using System.Reflection;
using Bank.Accounts;
using Bank.Accounts.Door;
using Bank.Contracts;
using Bank.Host;
using Bank.Kernel;
using Bank.Ledger;
using Bank.Network;
using Bank.Payments;
using Bank.Payments.Remote;
using Xunit;

namespace Bank.Spec;

public class Sprint6_SplitTests
{
    private const string Anna = "GR5009900010000000000000001", Dora = "DE53999999990000000042";

    private readonly SchemeForTests _scheme = new();

    private BankApp Bank(Func<AccountsDoor, IWire>? wire = null)
    {
        var bank = new BankApp(scheme: _scheme, wire: wire);
        bank.Accounts.Open(Anna, "Anna", "EUR");
        bank.Accounts.Deposit(Anna, 1000m);
        return bank;
    }

    private static Payment Pay(BankApp bank, string id = "P-1", decimal amount = 30m) => bank.Payments.Pay(id, Anna, "Dora", Dora, amount);

    // ---- the same behavior, wherever Accounts lives ----

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void The_rules_are_the_same_in_one_program_and_in_two(bool two)
    {
        var bank = Bank(two ? door => new Wire(door) : null);

        Assert.Equal(PaymentStatus.Settled, Pay(bank, "P-1").Status);
        var tooMuch = Pay(bank, "P-2", 5000m);
        Assert.Equal((PaymentStatus.Refused, RefusalReason.OurSide), (tooMuch.Status, tooMuch.Refusal!.Reason));
        Assert.Contains("5000.00 EUR", tooMuch.Refusal.Detail);
        _scheme.Rejects = true;
        Assert.Equal(PaymentStatus.Refused, Pay(bank, "P-3").Status);

        Assert.Equal((970m, 970m), (bank.Accounts.BalanceOf(Anna), bank.Accounts.AvailableOn(Anna)));
        Assert.Empty(bank.Differences());
    }

    // ---- what the network adds ----

    [Fact]
    public void While_the_accounts_are_down_a_payment_waits()
    {
        Wire wire = null!;
        var bank = Bank(door => wire = new Wire(door));
        wire.IsDown = true;

        Assert.Equal(PaymentStatus.Requested, Pay(bank).Status);            // in one program, this could not happen
        Assert.Empty(_scheme.Paid);

        wire.IsDown = false;
        bank.PickUp();
        Assert.Equal(PaymentStatus.Settled, bank.Payments.Find("P-1").Status);
        Assert.Equal(970m, bank.Accounts.BalanceOf(Anna));
    }

    [Fact]
    public void A_lost_answer_does_not_reserve_twice()
    {
        Wire wire = null!;
        var bank = Bank(door => wire = new Wire(door));
        wire.AnswerIsLost = true;
        Pay(bank);
        Assert.Equal(970m, bank.Accounts.AvailableOn(Anna));                // the work was done, and Payments doesn't know it

        wire.AnswerIsLost = false;
        bank.PickUp();
        Assert.Equal((970m, 970m), (bank.Accounts.BalanceOf(Anna), bank.Accounts.AvailableOn(Anna)));
        Assert.Single(_scheme.Paid);
    }

    [Fact]
    public void On_a_very_bad_day_no_cent_is_lost()
    {
        for (var day = 1; day <= 200; day++)
        {
            var random = new Random(day);                                   // a day that fails can be repeated exactly
            _scheme.Paid.Clear();
            var bank = Bank(door => new Wire(door) { Mood = random });

            for (var i = 1; i <= 10; i++) Pay(bank, $"D{day}-{i}", i);
            for (var i = 0; i < 100 && bank.Payments.Open().Count > 0; i++) bank.PickUp();

            Assert.Empty(bank.Payments.Open());
            Assert.Equal(10, _scheme.Paid.Count);
            Assert.Equal(1000m - 55m, bank.Accounts.BalanceOf(Anna));       // 1 + 2 + ... + 10
            Assert.Equal(1000m - 55m, bank.Accounts.AvailableOn(Anna));
            Assert.Empty(bank.Differences());
        }
    }

    // ---- ready to be separated, and not separated ----

    [Fact]
    public void A_contract_contains_only_simple_values()
    {
        Type[] simple = [typeof(string), typeof(decimal), typeof(bool)];
        Assert.All(typeof(ReserveMoneyV1).Assembly.GetExportedTypes().SelectMany(t => t.GetProperties()), p => Assert.Contains(p.PropertyType, simple));
    }

    // The context map. Who may know whom?
    private static readonly Dictionary<Type, string[]> Map = new()
    {
        [typeof(Money)] = [],
        [typeof(ReserveMoneyV1)] = [],
        [typeof(Account)] = ["Bank.Kernel"],
        [typeof(Book)] = ["Bank.Kernel"],
        [typeof(Payment)] = ["Bank.Kernel"],
        [typeof(InstantNetwork)] = ["Bank.Kernel", "Bank.Payments"],
        [typeof(AccountsDoor)] = ["Bank.Accounts", "Bank.Contracts", "Bank.Kernel"],
        [typeof(MoneyOverTheWire)] = ["Bank.Contracts", "Bank.Kernel", "Bank.Payments"],
        [typeof(Bank.Accounts.Storage.AccountsDb)] = ["Bank.Accounts", "Bank.Kernel"],
        [typeof(Bank.Payments.Storage.PaymentsDb)] = ["Bank.Kernel", "Bank.Payments"],
        [typeof(Bank.Ledger.Storage.LedgerDb)] = ["Bank.Kernel", "Bank.Ledger"]
    };

    [Fact]
    public void Each_project_knows_only_what_the_map_allows() =>
        Assert.All(Map, pair => Assert.Equal(pair.Value, OurReferences(pair.Key.Assembly)));

    private static string[] OurReferences(Assembly assembly) =>
        [.. assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => n.StartsWith("Bank.")).Order()];

    // ---- tools for the tests ----

    /// <summary>A network between two programs, in memory. It carries text, and it isn't reliable.</summary>
    private sealed class Wire(AccountsDoor door) : IWire
    {
        public bool IsDown { get; set; }
        public bool AnswerIsLost { get; set; }
        public Random? Mood { get; init; }

        public string Ask(string type, string body)
        {
            var luck = Mood?.Next(100) ?? 100;
            if (IsDown || luck < 20) throw new TimeoutException();          // the request never arrived
            var answer = door.Receive(type, body);
            if (luck is >= 20 and < 30) answer = door.Receive(type, body);  // it arrived twice
            return AnswerIsLost || luck is >= 30 and < 50 ? throw new TimeoutException() : answer;
        }
    }

    private sealed class SchemeForTests : IInstantScheme
    {
        private readonly Dictionary<string, StatusReport> _known = [];
        public List<string> Paid { get; } = [];
        public bool Rejects { get; set; }

        public StatusReport Submit(CreditTransfer t)
        {
            if (_known.TryGetValue(t.EndToEndId, out var known)) return known;
            if (!Rejects) Paid.Add(t.EndToEndId);
            return _known[t.EndToEndId] = new StatusReport(t.EndToEndId, Rejects ? "RJCT" : "ACCP", Rejects ? "AC04" : null);
        }

        public StatusReport? Status(string id) => _known.GetValueOrDefault(id);
    }
}
