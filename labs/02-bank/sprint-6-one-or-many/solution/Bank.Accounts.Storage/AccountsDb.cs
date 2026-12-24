using Bank.Kernel;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Bank.Accounts.Storage;

public sealed class AccountsDb(DbContextOptions<AccountsDb> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<MovementRow> Movements => Set<MovementRow>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Account>(a =>
        {
            a.ToTable("Accounts").HasKey(x => x.Iban);
            a.Property(x => x.Iban).HasConversion(i => i.Value, s => Iban.Parse(s)).HasMaxLength(34);
            a.Property(x => x.Owner);
            a.Property(x => x.Status).HasConversion<string>();
            a.ComplexProperty(x => x.Balance, AsTwoColumns);
            a.ComplexProperty(x => x.Overdraft, AsTwoColumns);
            a.Property<int>("_movements").HasColumnName("Movements");
            a.Property<int>("Version").IsConcurrencyToken();                // only the database needs it, so the model doesn't have it
            a.Ignore(x => x.Reserved);
            a.Ignore(x => x.Available);
            a.HasMany(x => x.Holds).WithOne().HasForeignKey("Account").IsRequired();
            a.Navigation(x => x.Holds).HasField("_holds").UsePropertyAccessMode(PropertyAccessMode.Field).AutoInclude();
        });
        model.Entity<Hold>(h =>
        {
            h.ToTable("Holds").HasKey("Account", nameof(Hold.Id));          // inside an account, the id is unique
            h.Property(x => x.Purpose).HasConversion<string>();
            h.Property(x => x.Status).HasConversion<string>();
            h.ComplexProperty(x => x.Amount, AsTwoColumns);
        });
        model.Entity<MovementRow>(m =>
        {
            m.ToTable("Movements").HasKey(x => x.Number);
            m.Property(x => x.Number).ValueGeneratedOnAdd();
            m.HasIndex(x => x.Id).IsUnique();
        });
    }

    // An amount without its currency would be only a number again. So there are always two columns next to each other.
    private static void AsTwoColumns(ComplexPropertyBuilder<Money> money)
    {
        money.Property(m => m.Amount);
        money.Property(m => m.Currency).HasConversion(c => c.Code, s => Currency.Parse(s)).HasMaxLength(3);
    }
}

/// <summary>A line of the account statement. It is written together with the balance and never changed.</summary>
public sealed class MovementRow
{
    public long Number { get; init; }
    public required string Id { get; init; }
    public required string Account { get; init; }
    public decimal Change { get; init; }
    public required string Currency { get; init; }
    public required string Purpose { get; init; }

    internal static MovementRow From(MoneyMoved m) => new()
    {
        Id = m.Id, Account = m.Account.Value, Change = m.Change.Amount, Currency = m.Change.Currency.Code, Purpose = m.Purpose.ToString()
    };

    internal MoneyMoved ToEvent() =>
        new(Id, Iban.Parse(Account), new Money(Change, Kernel.Currency.Parse(Currency)), Enum.Parse<Purpose>(Purpose));
}
