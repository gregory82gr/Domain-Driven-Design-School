namespace Nexus.Kernel;

// Writes lines with the time of writing. What is worth a line is decided by each context for its own events.
public sealed class AuditTrail(IClock clock)
{
    private readonly List<string> _lines = [];

    public IReadOnlyList<string> Lines => _lines.AsReadOnly();

    public void Write(string what) => _lines.Add($"{clock.UtcNow:HH:mm:ss} {what}");
}
