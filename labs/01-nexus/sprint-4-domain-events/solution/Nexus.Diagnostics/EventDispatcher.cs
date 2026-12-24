namespace Nexus.Diagnostics;

/// <summary>Brings events to the listeners inside this program. A list and a loop, no library.</summary>
public sealed class EventDispatcher
{
    private readonly Dictionary<Type, List<Action<IDomainEvent>>> _listeners = [];
    private readonly List<string> _failures = [];

    /// <summary>What went wrong in a listener. The event has happened anyway, so somebody has to look at this list.</summary>
    public IReadOnlyList<string> Failures => _failures.AsReadOnly();

    public void On<T>(Action<T> listener) where T : IDomainEvent
    {
        if (!_listeners.TryGetValue(typeof(T), out var list)) _listeners[typeof(T)] = list = [];
        list.Add(e => listener((T)e));
    }

    public void Publish(IEnumerable<IDomainEvent> events)
    {
        foreach (var e in events)
            foreach (var tell in _listeners.GetValueOrDefault(e.GetType()) ?? [])
                try { tell(e); }
                catch (Exception problem) { _failures.Add($"{e.GetType().Name}: {problem.Message}"); }   // the others still hear about it
    }
}
