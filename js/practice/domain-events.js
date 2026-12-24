/* Practice steps: Domain events. The format is described in js/practice.js. */
DDD.practice['domain-events'] = [
  {
    kind: 'sort', title: 'Who should do it?',
    task: 'A case is closed. Which work belongs in the aggregate, and which in a handler?',
    groups: [['agg', 'in the aggregate'], ['hand', 'in a handler']],
    items: [
      ['Check that there is evidence', 'agg', 'It decides if the closing is allowed.'],
      ['Write a line in the audit trail', 'hand', 'It follows from the closing and doesn’t decide about it.'],
      ['Store the verdict', 'agg', 'It is the change itself.'],
      ['Tell the shift leader', 'hand', 'If the mail server is down, the case is closed all the same.'],
      ['Create the event <code>CaseClosed</code>', 'agg', 'Only the case knows that it really happened.']],
    after: 'A good test: “If this fails, should the closing be undone?” If yes, it belongs to the aggregate.'
  },
  {
    kind: 'order', title: 'One use case, from start to end',
    task: 'An engineer closes a case. Put what happens in order.',
    items: [
      ['The application loads the case', 'You need the object before you can ask it.'],
      ['The case checks its rules', 'It is loaded and is asked to close.'],
      ['The case changes and remembers an event', 'Everything is allowed.'],
      ['The application saves the case', 'The change is only in memory so far.'],
      ['The application takes the events from the case', 'Now it is a fact.'],
      ['The handlers react', 'The news is on its way.']],
    after: 'Find the gap: what if the power fails after the fourth step? The lesson about the outbox has the answer.'
  },
  {
    kind: 'gaps', title: 'Tell the listeners',
    task: 'Complete a dispatcher that calls all handlers for the type of an event. It needs no library.',
    code: `
public interface IDomainEvent;
public sealed record CaseClosed(string CaseId) : [[IDomainEvent]];

public sealed class Dispatcher
{
    private readonly Dictionary<Type, List<Action<IDomainEvent>>> _handlers = [];

    public void On<T>([[Action]]<T> handler) where T : IDomainEvent
    {
        if (!_handlers.TryGetValue(typeof(T), out var list)) _handlers[typeof(T)] = list = [];
        list.[[Add]](e => handler((T)e));
    }

    public void Publish(IEnumerable<IDomainEvent> events)
    {
        foreach (var e in events)
            foreach (var handle in _handlers.GetValueOrDefault(e.[[GetType]]()) ?? [])
                handle(e);
    }
}`,
    hints: ['the record is an event.', 'a method with one parameter and no result.', 'remember one more handler.', 'we look for handlers of the real type of the event.'],
    after: 'Usage: <code>dispatcher.On&lt;CaseClosed&gt;(e => audit.Write(e.CaseId));</code> If nobody listens, nothing happens, and that is no error.'
  }
];
