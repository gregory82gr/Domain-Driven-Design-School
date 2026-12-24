using Microsoft.EntityFrameworkCore;
using Nexus.Contracts;
using Nexus.Messaging;

namespace Nexus.FollowUp.Storage;

public sealed class FollowUpDb(DbContextOptions<FollowUpDb> options) : DbContext(options)
{
    public DbSet<IncidentFollowUp> FollowUps => Set<IncidentFollowUp>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<IncidentFollowUp>(f =>
        {
            f.ToTable("FollowUps").HasKey(x => x.IncidentNumber);
            f.Property(x => x.Version).IsConcurrencyToken();
            f.Ignore(x => x.Stage);                     // calculated from the facts
        });
        model.AddInbox();
        model.AddOutbox();
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess) { Prepare(); return base.SaveChanges(acceptAllChangesOnSuccess); }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancel = default) { Prepare(); return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancel); }

    // Every change raises the version, and every notice goes into the outbox of the same save.
    private void Prepare()
    {
        ChangeTracker.DetectChanges();
        foreach (var f in ChangeTracker.Entries<IncidentFollowUp>().Where(e => e.State is EntityState.Added or EntityState.Modified).ToList())
        {
            f.Property(x => x.Version).CurrentValue = f.Property(x => x.Version).OriginalValue + 1;
            foreach (var n in f.Entity.TakeEvents().OfType<NoticeNeeded>())
                Add(OutboxMessage.From(Message.Of(NoticeRequestedV1.Name, new NoticeRequestedV1(n.IncidentNumber, n.Role.ToString(), n.Text))));
        }
    }
}
