using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Nexus.Diagnostics;

namespace Nexus.Storage;

/// <summary>One use case, one instance: it remembers what it has loaded, and saves all changes together.</summary>
public sealed class NexusDb(DbContextOptions<NexusDb> options) : DbContext(options)
{
    public DbSet<RootCauseCase> Cases => Set<RootCauseCase>();

    protected override void OnModelCreating(ModelBuilder model) => model.ApplyConfiguration(new CaseMapping());

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        RaiseVersions();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancel = default)
    {
        RaiseVersions();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancel);
    }

    // New evidence changes a row in another table, and the row of the case stays the same.
    // But for us the case has changed. So the version of the root goes up with every change inside.
    private void RaiseVersions()
    {
        ChangeTracker.DetectChanges();
        foreach (var root in ChangeTracker.Entries<RootCauseCase>().Where(HasChanged).ToList())
        {
            var version = root.Property(c => c.Version);
            version.CurrentValue = version.OriginalValue + 1;
        }
    }

    private bool HasChanged(EntityEntry<RootCauseCase> root) =>
        root.State is EntityState.Added or EntityState.Modified
        || root.Navigations.SelectMany(PartsOf).Any(part => Entry(part).State != EntityState.Unchanged);

    private static IEnumerable<object> PartsOf(NavigationEntry navigation) => navigation switch
    {
        CollectionEntry { CurrentValue: { } many } => many.Cast<object>(),
        { CurrentValue: { } one } => [one],
        _ => []
    };
}
