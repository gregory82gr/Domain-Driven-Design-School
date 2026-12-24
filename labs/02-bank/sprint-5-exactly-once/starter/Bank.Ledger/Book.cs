using Bank.Kernel;

namespace Bank.Ledger;

/// <summary>The books of the bank. Entries are only added. A balance isn't stored anywhere: it is the sum of the lines.</summary>
public sealed class Book(TimeProvider? clock = null)
{
    private readonly TimeProvider _clock = clock ?? TimeProvider.System;
    private readonly List<JournalEntry> _entries = [];

    public IReadOnlyList<JournalEntry> Entries => _entries.AsReadOnly();

    public void Post(string id, string text, params IReadOnlyList<Line> lines) =>
        Add(JournalEntry.Record(id, _clock.GetUtcNow(), text, lines));

    /// <summary>The mistake stays visible, and so does its correction.</summary>
    public void Reverse(string id, string reason)
    {
        var entry = _entries.Find(e => e.Id == id) ?? throw new DomainRuleViolation($"There is no entry {id}.");
        if (entry.Reverses is not null) throw new DomainRuleViolation("A reversal can't be reversed. Post a new entry.");
        if (string.IsNullOrWhiteSpace(reason)) throw new DomainRuleViolation("A reversal needs a reason.");
        Add(entry.Reversal(_clock.GetUtcNow(), reason));
    }

    /// <summary>How much is on this account? If a customer is given, only their part of it.</summary>
    public Money BalanceOf(LedgerAccount account, Currency currency, string? customer = null)
    {
        var lines = _entries.SelectMany(e => e.Lines)
            .Where(l => l.Account == account && l.Amount.Currency == currency && (customer is null || l.Customer == customer));
        return lines.Aggregate(Money.Zero(currency), (sum, l) => l.Side == account.GrowsOn ? sum + l.Amount : sum - l.Amount);
    }

    // Reversing an entry twice would give the same id twice, so this check covers that too.
    private void Add(JournalEntry entry)
    {
        if (_entries.Any(e => e.Id == entry.Id)) throw new DomainRuleViolation($"The entry {entry.Id} is already in the books.");
        _entries.Add(entry);
    }
}
