using Bank.Kernel;
using Microsoft.EntityFrameworkCore;

namespace Bank.Payments.Storage;

public sealed class PaymentsDb(DbContextOptions<PaymentsDb> options) : DbContext(options)
{
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder model) => model.Entity<Payment>(p =>
    {
        p.ToTable("Payments").HasKey(x => x.Id);                            // two taps with one id can't become two rows
        p.Property(x => x.From).HasConversion(i => i.Value, s => Iban.Parse(s)).HasMaxLength(34);
        p.Property(x => x.Status).HasConversion<string>().IsConcurrencyToken();
        p.Ignore(x => x.IsOver);
        p.ComplexProperty(x => x.To, to =>
        {
            to.Property(b => b.Name);
            to.Property(b => b.Iban).HasConversion(i => i.Value, s => Iban.Parse(s)).HasMaxLength(34);
        });
        p.ComplexProperty(x => x.Amount, m =>
        {
            m.Property(x => x.Amount);
            m.Property(x => x.Currency).HasConversion(c => c.Code, s => Currency.Parse(s)).HasMaxLength(3);
        });
        p.OwnsOne(x => x.Refusal, r => { r.Property(x => x.Reason).HasConversion<string>(); r.Property(x => x.Detail); });
    });
}

public sealed class PaymentsInDatabase(PaymentsDb db) : IPayments
{
    public Payment? Find(string id) => db.Payments.SingleOrDefault(p => p.Id == id);
    public IReadOnlyList<Payment> Open() =>
        [.. db.Payments.AsNoTracking().Where(p => p.Status == PaymentStatus.Requested || p.Status == PaymentStatus.Sent)];
    public void Add(Payment payment) => db.Payments.Add(payment);

    public void Save()
    {
        try { db.SaveChanges(); }
        catch (DbUpdateConcurrencyException) { throw new PaymentChangedMeanwhile(); }
        catch (DbUpdateException) when (db.ChangeTracker.Entries<Payment>().Any(p => p.State == EntityState.Added)) { throw new PaymentChangedMeanwhile(); }
    }

    public void Dispose() => db.Dispose();
}
