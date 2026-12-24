using Microsoft.EntityFrameworkCore;

namespace Nexus.Messaging;

/// <summary>Each context adds these tables to its own database.</summary>
public static class MessagingTables
{
    public static void AddOutbox(this ModelBuilder model) => model.Entity<OutboxMessage>(m =>
    {
        m.ToTable("Outbox").HasKey(x => x.Number);
        m.HasIndex(x => x.Id).IsUnique();
    });

    public static void AddInbox(this ModelBuilder model) => model.Entity<InboxMessage>(m =>
    {
        m.ToTable("Inbox").HasKey(x => x.Id);
        m.Property(x => x.Type);
        m.Property(x => x.HandledAt);
    });
}
