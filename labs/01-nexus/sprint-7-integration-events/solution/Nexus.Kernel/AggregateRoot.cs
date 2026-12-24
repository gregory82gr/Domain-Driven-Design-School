namespace Nexus.Kernel;

/// <summary>Remembers what happened inside an aggregate until the application asks for it.</summary>
public abstract class AggregateRoot
{
    private readonly List<IDomainEvent> _events = [];

    /// <summary>How often it was saved. Whoever read an older version doesn't know the current state.</summary>
    public int Version { get; private set; }

    protected void Announce(IDomainEvent e) => _events.Add(e);

    /// <summary>What was announced and not handed out yet. For the storage, which has to look at it before the save.</summary>
    public IReadOnlyList<IDomainEvent> Announced => _events.AsReadOnly();

    /// <summary>For the application, after the change is saved. Every event is handed out once.</summary>
    public IReadOnlyList<IDomainEvent> TakeEvents()
    {
        IDomainEvent[] taken = [.. _events];
        _events.Clear();
        return taken;
    }
}
