using Bank.Kernel;

namespace Bank.Ledger;

/// <summary>Left and right in the books. Debit doesn't mean "less", and credit doesn't mean "more".</summary>
public enum Side { Debit, Credit }

/// <param name="Customer">For customer deposits: whose money is it? The books only note it down.</param>
public sealed record Line(LedgerAccount Account, Side Side, Money Amount, string? Customer = null)
{
    internal Line Opposite() => this with { Side = Side == Side.Debit ? Side.Credit : Side.Debit };
}

/// <summary>
/// One event, seen from both sides: where the money comes from and where it goes. An entry that doesn't balance can't exist.
/// Nobody changes an entry. A mistake is corrected with a second entry.
/// </summary>
public sealed class JournalEntry
{
    public string Id { get; }
    public DateTimeOffset At { get; }
    public string Text { get; }
    public string? Reverses { get; }
    public IReadOnlyList<Line> Lines { get; }

    private JournalEntry(string id, DateTimeOffset at, string text, string? reverses, IReadOnlyList<Line> lines) =>
        (Id, At, Text, Reverses, Lines) = (id, at, text, reverses, lines);

    public static JournalEntry Record(string id, DateTimeOffset at, string text, params IReadOnlyList<Line> lines)
    {
        if (string.IsNullOrWhiteSpace(id) || string.IsNullOrWhiteSpace(text)) throw new DomainRuleViolation("An entry needs an id and a text.");
        if (lines.Count < 2) throw new DomainRuleViolation("An entry needs two lines or more.");
        if (lines.Any(l => !l.Amount.IsPositive)) throw new DomainRuleViolation("The amount of a line is more than zero. The side says the direction.");
        foreach (var currency in lines.GroupBy(l => l.Amount.Currency))
        {
            var (debit, credit) = (Sum(currency, Side.Debit), Sum(currency, Side.Credit));
            if (debit != credit) throw new DomainRuleViolation($"The entry doesn't balance in {currency.Key}: debit {debit}, credit {credit}.");
        }
        return new JournalEntry(id, at, text, null, [.. lines]);
    }

    /// <summary>Only for the storage. The rules were checked when the entry was recorded, and nobody has changed it since.</summary>
    public static JournalEntry Load(string id, DateTimeOffset at, string text, string? reverses, IReadOnlyList<Line> lines) => new(id, at, text, reverses, lines);

    internal JournalEntry Reversal(DateTimeOffset at, string reason) =>
        new($"{Id}-reversed", at, reason, Id, [.. Lines.Select(l => l.Opposite())]);

    private static decimal Sum(IEnumerable<Line> lines, Side side) => lines.Where(l => l.Side == side).Sum(l => l.Amount.Amount);
}
