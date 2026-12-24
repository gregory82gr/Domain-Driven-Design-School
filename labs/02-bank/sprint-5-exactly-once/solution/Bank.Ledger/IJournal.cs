namespace Bank.Ledger;

/// <summary>Where the entries are kept. There is no method to change or delete one.</summary>
public interface IJournal : IDisposable
{
    IReadOnlyList<JournalEntry> Entries();
    void Add(JournalEntry entry);

    /// <summary>The number of the last movement that is in the books. It is saved together with the entry.</summary>
    long Position { get; set; }

    void Save();
}

/// <summary>For tests and for trying things out. It forgets everything when the program ends.</summary>
public sealed class JournalInMemory : IJournal
{
    private readonly List<JournalEntry> _entries = [];

    public IReadOnlyList<JournalEntry> Entries() => _entries.AsReadOnly();
    public void Add(JournalEntry entry) => _entries.Add(entry);
    public long Position { get; set; }
    public void Save() { }
    public void Dispose() { }
}
