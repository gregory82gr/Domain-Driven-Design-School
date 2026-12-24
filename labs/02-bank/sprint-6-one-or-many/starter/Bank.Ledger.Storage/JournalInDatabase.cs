using Bank.Kernel;
using Microsoft.EntityFrameworkCore;

namespace Bank.Ledger.Storage;

public sealed class JournalInDatabase(LedgerDb db) : IJournal
{
    public IReadOnlyList<JournalEntry> Entries() => [.. db.Entries.AsNoTracking().OrderBy(e => e.Number).AsEnumerable().Select(ToEntry)];

    public void Add(JournalEntry e) => db.Entries.Add(new EntryRow
    {
        Id = e.Id, At = e.At, Text = e.Text, Reverses = e.Reverses,
        Lines = [.. e.Lines.Select(l => new LineRow { Account = l.Account.Number, Side = l.Side.ToString(), Amount = l.Amount.Amount, Currency = l.Amount.Currency.Code, Customer = l.Customer })]
    });

    public long Position
    {
        get => db.Progress.Find(1)?.Position ?? 0;
        set
        {
            if (db.Progress.Find(1) is { } row) row.Position = value;
            else db.Progress.Add(new ProgressRow { Id = 1, Position = value });
        }
    }

    public void Save() => db.SaveChanges();
    public void Dispose() => db.Dispose();

    private static JournalEntry ToEntry(EntryRow e) => JournalEntry.Load(e.Id, e.At, e.Text, e.Reverses,
        [.. e.Lines.Select(l => new Line(LedgerAccount.Of(l.Account), Enum.Parse<Side>(l.Side), new Money(l.Amount, Currency.Parse(l.Currency)), l.Customer))]);
}
