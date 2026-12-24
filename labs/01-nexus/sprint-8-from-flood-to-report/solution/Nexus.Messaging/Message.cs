using System.Text.Json;

namespace Nexus.Messaging;

/// <summary>An envelope. The id stays the same however often it is sent, so a receiver can recognize it.</summary>
public sealed record Message(Guid Id, string Type, string Body)
{
    public static Message Of<T>(string type, T content) => new(Guid.NewGuid(), type, JsonSerializer.Serialize(content));

    public T Read<T>() => JsonSerializer.Deserialize<T>(Body) ?? throw new FormatException($"Message {Id} is empty.");
}
