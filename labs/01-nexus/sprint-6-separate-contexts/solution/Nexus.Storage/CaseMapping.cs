using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Nexus.Diagnostics;
using Nexus.Kernel;

namespace Nexus.Storage;

/// <summary>Everything that the database needs to know about a case, and that the case doesn't need to know about the database.</summary>
public sealed class CaseMapping : IEntityTypeConfiguration<RootCauseCase>
{
    // SQLite has no decimal type and would sort the scores as text. So they are stored as numbers.
    private static readonly ValueConverter<ConfidenceScore, double> Score = new(s => (double)s.Value, d => new ConfidenceScore((decimal)d));

    public void Configure(EntityTypeBuilder<RootCauseCase> theCase)
    {
        theCase.ToTable("Cases").HasKey(c => c.Id);
        // properties without a setter have to be named, and then EF Core passes them to the constructor
        theCase.Property(c => c.UnitId);
        theCase.Property(c => c.OpenedAt);
        theCase.Property(c => c.Version).IsConcurrencyToken();

        // calculated by the model, so there is nothing to store
        theCase.Ignore(c => c.Status);
        theCase.Ignore(c => c.Leading);

        theCase.OwnsOne(c => c.Verdict, v => v.Property(x => x.Confidence).HasConversion(Score));

        theCase.OwnsMany(c => c.Evidence, e =>
        {
            e.ToTable("Evidence").WithOwner().HasForeignKey("CaseId");
            e.Property<int>("Number").ValueGeneratedOnAdd();
            e.HasKey("Number");                                     // a key for the table; the model has no use for it
            e.Property(x => x.Tag).HasConversion(t => t.Value, s => SignalTag.Parse(s)).HasMaxLength(80);
            e.OwnsOne(x => x.Window, w => { w.Property(x => x.Start); w.Property(x => x.End); });
            e.Navigation(x => x.Window).IsRequired();
        });

        theCase.OwnsMany(c => c.Hypotheses, h =>
        {
            h.ToTable("Hypotheses").WithOwner().HasForeignKey("CaseId");
            h.Property(x => x.Cause);
            h.HasKey("CaseId", nameof(Hypothesis.Cause));           // inside a case, the cause is the identity
            h.Property(x => x.Confidence).HasConversion(Score);
            h.Property(x => x.RejectedBecause);
            h.Ignore(x => x.IsRejected);
        });

        // EF Core fills the private lists. The public properties stay read-only.
        theCase.Navigation(c => c.Evidence).HasField("_evidence").UsePropertyAccessMode(PropertyAccessMode.Field);
        theCase.Navigation(c => c.Hypotheses).HasField("_hypotheses").UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
