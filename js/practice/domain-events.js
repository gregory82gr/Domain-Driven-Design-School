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
  },
  {
    kind: 'spot', title: 'A strange event',
    task: 'A veterinary clinic announces what happens. <b>Two</b> lines in these events are a bad idea. Tap them.',
    code: `
public sealed class Animal { public string Name { get; set; } = ""; public decimal WeightKg { get; set; } }

public interface IDomainEvent { DateTimeOffset At { get; } }

public sealed record AnimalVaccinated(Guid AnimalId, string Vaccine, DateTimeOffset At) : IDomainEvent;

public sealed record OwnerMoved(Guid OwnerId, string NewCity, DateTimeOffset At) : IDomainEvent;

public sealed record SendVaccinationMail(Guid OwnerId, DateTimeOffset At) : IDomainEvent;

public sealed record AnimalWeighed(Animal Animal, DateTimeOffset At) : IDomainEvent;`,
    flaws: [['SendVaccinationMail', 'This is an instruction in the clothes of an event. The clinic says what happened, and a handler decides to send a mail.'], ['record AnimalWeighed', 'The event holds the living object. If the animal is weighed again later, the old event shows the new weight. Take the id and the value.']],
    fine: [['AnimalVaccinated', 'Past tense, id, values and time. A good event.'], ['OwnerMoved', 'It says which owner and where to. If somebody needs the old city, it can be added.'], ['class Animal {', 'The class itself isn’t the problem. Look at who carries it around.']],
    after: 'An event is like a line in a diary. It isn’t an instruction, and it doesn’t change when life goes on.'
  },
  {
    kind: 'write', title: 'Remember now, tell later',
    task: 'A <code>Greenhouse</code> notices when it gets too warm. Write <code>public sealed class Greenhouse(Guid id)</code>. <code>Measure(decimal celsius, DateTimeOffset at)</code> remembers the event <code>GotTooWarm</code>, but only at the moment when the temperature goes above 35 and wasn’t above it before. Others read the events from <code>Events</code>, an <code>IReadOnlyList&lt;GotTooWarm&gt;</code>.',
    given: `public sealed record GotTooWarm(Guid GreenhouseId, decimal Celsius, DateTimeOffset At);`,
    start: `public sealed class Greenhouse(Guid id)
{
    private readonly List<GotTooWarm> _events = [];
    private bool _isTooWarm;

}
`,
    checks: [
      ['the events can be read from outside', /public IReadOnlyList<GotTooWarm>Events(=>|\{get)/, 'write <code>public IReadOnlyList&lt;GotTooWarm&gt; Events =&gt; _events.AsReadOnly();</code>'],
      ['<code>Measure</code> takes value and time', /public void Measure\(decimal celsius,DateTimeOffset at\)/, 'write <code>public void Measure(decimal celsius, DateTimeOffset at)</code>'],
      ['it looks at the state before', /!_isTooWarm|_isTooWarm==false|_isTooWarm is false|if\(_isTooWarm\)|_isTooWarm\|\||wasTooWarm|before/, 'only when it was <em>not</em> too warm before: <code>if (tooWarm &amp;&amp; !_isTooWarm)</code>'],
      ['the event is remembered with its values', /_events\.Add\(new(?: GotTooWarm)?\(id,celsius,at\)\)/, '<code>_events.Add(new GotTooWarm(id, celsius, at));</code>'],
      ['the new state is remembered', /_isTooWarm=(?!=)/, 'at the end, store the state, so that the next measurement can compare: <code>_isTooWarm = tooWarm;</code>']],
    solution: `
public sealed class Greenhouse(Guid id)
{
    private readonly List<GotTooWarm> _events = [];
    private bool _isTooWarm;

    public IReadOnlyList<GotTooWarm> Events => _events.AsReadOnly();

    public void Measure(decimal celsius, DateTimeOffset at)
    {
        var tooWarm = celsius > 35;
        if (tooWarm && !_isTooWarm) _events.Add(new GotTooWarm(id, celsius, at));
        _isTooWarm = tooWarm;
    }
}`,
    after: 'Without the look at the state before, a hot afternoon would raise an event every minute. “It <em>became</em> too warm” is news. “It is still too warm” isn’t.'
  },
  {
    kind: 'judge', title: 'An event, or simply a call?',
    task: 'When a library card is blocked, open reservations should be canceled. Both classes are in the same context, and there is one place that blocks cards. Do you raise an event <code>CardBlocked</code>, or does the use case simply call both?',
    options: [
      ['Raise an event', 'Blocking a card is something librarians talk about. The next one who needs to know can listen, without anybody touching the card.', 'Whoever reads the use case no longer sees that reservations are canceled. For one listener, that is a detour.'],
      ['Two calls, one after the other', 'It is easy to read and to debug. If a second and third consequence come, you can still change it in an hour.', 'The use case knows everything that follows from a blocked card, and it will grow with each wish.']],
    look: ['You asked how many consequences there are, and how many are expected.', 'You thought about who has to understand the flow.', 'You said if both have to succeed together.'],
    twist: ['Three wishes come at once: a mail to the reader, a line in the statistics, and a note at the counter.', 'Four consequences now, and they have nothing to do with each other. The use case would become a list. This is the moment at which an event pays off.'],
    after: 'Events are good at “and then this should also happen”. For exactly one consequence, a call is often clearer.'
  }
];
