using Bank.Kernel;

namespace Bank.Ledger;

/// <summary>The books of the bank. Entries are only added. A balance isn't stored anywhere: it is the sum of the lines.</summary>
public sealed class Book(TimeProvider? clock, Func<IJournal> work)
{
    private readonly TimeProvider _clock = clock ?? TimeProvider.System;

    public Book(TimeProvider? clock = null) : this(clock, Same(new JournalInMemory())) { }

    public IReadOnlyList<JournalEntry> Entries => Look(journal => journal.Entries());

    /// <summary>The number of the last movement that is in the books.</summary>
    public long Position => Look(journal => journal.Position);

    public void Post(string id, string text, params IReadOnlyList<Line> lines) =>
        Do(journal => Add(journal, JournalEntry.Record(id, _clock.GetUtcNow(), text, lines)));

    /// <summary>Posts an entry for a movement and remembers its number, both or neither. After a power cut we know where to go on.</summary>
    public void Follow(long number, string id, string text, params IReadOnlyList<Line> lines) => Do(journal =>
    {
        if (number <= journal.Position) return;                             // it is already in the books
        Add(journal, JournalEntry.Record(id, _clock.GetUtcNow(), text, lines));
        journal.Position = number;
    });

    /// <summary>The mistake stays visible, and so does its correction.</summary>
    public void Reverse(string id, string reason) => Do(journal =>
    {
        var entry = journal.Entries().FirstOrDefault(e => e.Id == id) ?? throw new DomainRuleViolation($"There is no entry {id}.");
        if (entry.Reverses is not null) throw new DomainRuleViolation("A reversal can't be reversed. Post a new entry.");
        if (string.IsNullOrWhiteSpace(reason)) throw new DomainRuleViolation("A reversal needs a reason.");
        Add(journal, entry.Reversal(_clock.GetUtcNow(), reason));
    });

    /// <summary>How much is on this account? If a customer is given, only their part of it.</summary>
    public Money BalanceOf(LedgerAccount account, Currency currency, string? customer = null)
    {
        var lines = Entries.SelectMany(e => e.Lines)
            .Where(l => l.Account == account && l.Amount.Currency == currency && (customer is null || l.Customer == customer));
        return lines.Aggregate(Money.Zero(currency), (sum, l) => l.Side == account.GrowsOn ? sum + l.Amount : sum - l.Amount);
    }

    // Reversing an entry twice would give the same id twice, so this check covers that too.
    private static void Add(IJournal journal, JournalEntry entry)
    {
        if (journal.Entries().Any(e => e.Id == entry.Id)) throw new DomainRuleViolation($"The entry {entry.Id} is already in the books.");
        journal.Add(entry);
    }

    private void Do(Action<IJournal> useCase)
    {
        using var journal = work();
        useCase(journal);
        journal.Save();
    }

    private T Look<T>(Func<IJournal, T> question)
    {
        using var journal = work();
        return question(journal);
    }

    private static Func<IJournal> Same(IJournal journal) => () => journal;
}
