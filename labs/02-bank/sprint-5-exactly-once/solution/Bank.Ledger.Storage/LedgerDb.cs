using Bank.Kernel;
using Microsoft.EntityFrameworkCore;

namespace Bank.Ledger.Storage;

public sealed class LedgerDb(DbContextOptions<LedgerDb> options) : DbContext(options)
{
    public DbSet<EntryRow> Entries => Set<EntryRow>();
    public DbSet<ProgressRow> Progress => Set<ProgressRow>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<EntryRow>(e =>
        {
            e.ToTable("Entries").HasKey(x => x.Number);
            e.HasIndex(x => x.Id).IsUnique();
            e.HasMany(x => x.Lines).WithOne().HasForeignKey("Entry").IsRequired();
            e.Navigation(x => x.Lines).AutoInclude();
        });
        model.Entity<LineRow>(l =>
        {
            l.ToTable("Lines").Property<long>("Number");
            l.HasKey("Number");
        });
        model.Entity<ProgressRow>().ToTable("Progress").Property(p => p.Position).IsConcurrencyToken();     // two readers can't both go on from here
    }
}

// An entry never changes, so there is nothing for EF Core to track. Simple rows and a translation by hand are clearer here.
public sealed class EntryRow
{
    public long Number { get; init; }
    public required string Id { get; init; }
    public DateTimeOffset At { get; init; }
    public required string Text { get; init; }
    public string? Reverses { get; init; }
    public List<LineRow> Lines { get; init; } = [];
}

public sealed class LineRow
{
    public int Account { get; init; }
    public required string Side { get; init; }
    public decimal Amount { get; init; }
    public required string Currency { get; init; }
    public string? Customer { get; init; }
}

public sealed class ProgressRow
{
    public int Id { get; init; }
    public long Position { get; set; }
}
