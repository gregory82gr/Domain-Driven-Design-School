namespace Nexus.Messaging;

/// <summary>A note at the receiver: this message was handled. Its id is the key, so the note can exist only once.</summary>
public sealed class InboxMessage(Guid id, string type, DateTimeOffset handledAt)
{
    public Guid Id { get; } = id;
    public string Type { get; } = type;
    public DateTimeOffset HandledAt { get; } = handledAt;
}
