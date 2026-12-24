using Microsoft.EntityFrameworkCore;
using Nexus.Messaging;

namespace Nexus.Compliance.Storage;

/// <summary>The database of Compliance. There is no table with cases in here.</summary>
public sealed class ComplianceDb(DbContextOptions<ComplianceDb> options) : DbContext(options)
{
    public DbSet<ReportFile> Reports => Set<ReportFile>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<ReportFile>(r =>
        {
            r.ToTable("Reports").HasKey(x => x.IncidentNumber);
            r.OwnsOne(x => x.Cause, c => { c.Property(x => x.Component); c.Property(x => x.AsOf); });
            r.Navigation(x => x.Cause).IsRequired();
            r.Property(x => x.SubmittedAt).IsConcurrencyToken();        // two people can't both be the first to submit
            r.Ignore(x => x.Version);
            r.Ignore(x => x.DueAt);
        });
        model.AddInbox();
    }
}

public sealed class ReportFilesInDatabase(ComplianceDb db) : IReportFiles
{
    public ReportFile? Find(string incidentNumber) => db.Reports.Find(incidentNumber);
    public void Add(ReportFile file) => db.Reports.Add(file);
    public IReadOnlyList<ReportFile> NotSubmitted() => [.. db.Reports.Where(r => r.SubmittedAt == null)];
    public void Save() => db.SaveChanges();
}
