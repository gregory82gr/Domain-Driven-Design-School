/* Lesson: Event sourcing. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  const LOG = [['08:10', 'case opened', s => ({ ...s, state: 'open' })], ['08:40', 'evidence: valve reacts slowly', s => ({ ...s, ev: s.ev + 1 })], ['09:05', 'RCP-1B scored with 0.74', s => ({ ...s, top: 'RCP-1B' })], ['10:20', 'evidence: vibration began later', s => ({ ...s, ev: s.ev + 1 })], ['10:30', 'RCP-1B rejected: vibration began later', s => ({ ...s, top: '—' })], ['10:35', 'FV-104 scored with 0.66', s => ({ ...s, top: 'FV-104' })], ['11:00', 'closed by Ioanna: FV-104', s => ({ ...s, state: 'closed' })]];
  W.esReplay = () => {
    let n = LOG.length;
    const range = h('input', { type: 'range', min: 0, max: LOG.length, step: 1, value: n, 'aria-label': 'Until when?' });
    range.addEventListener('input', () => { n = +range.value; show(); });
    const label = h('span'), cards = h('div', { class: 'mq-cards' }), list = h('ol'), out = says();
    function show() {
      const s = LOG.slice(0, n).reduce((x, e) => e[2](x), { state: 'doesn’t exist', ev: 0, top: '—' });
      label.textContent = n ? `State at ${LOG[n - 1][0]}` : 'Before everything'; range.setAttribute('aria-valuetext', label.textContent);
      list.replaceChildren(...LOG.slice(0, n).map(([t, e]) => h('li', null, `${t} ${e}`)));
      cards.replaceChildren(card('c-green', 'State', null, h('span', null, s.state)), card('c-blue', 'Evidence', null, h('span', null, `${s.ev}`)), card('c-amber', 'Leading cause', null, h('span', null, s.top)));
      out.textContent = n === LOG.length ? 'A normal table would know only this: closed, 2 pieces of evidence, FV-104. That RCP-1B was ahead for an hour and a half would be lost.' : 'The state isn’t stored anywhere. It is calculated from the list each time.';
    }
    show();
    return widget(h('label', { class: 'range' }, label, range), cards, list, out);
  };

  W.esFit = () => W.sides({
    start: 'Is event sourcing worth its price here?',
    all: 'It is worth it where the way to the result is as important as the result.',
    sides: [['yes', 'Worth a thought', 'the history is part of the business'], ['no', 'Too expensive', 'the current state is enough']],
    items: [
      ['An account with all its movements', '', 'yes', 'The balance has always been the sum of the bookings.'],
      ['The list of employees with phone numbers', '', 'no', 'Who wants to replay phone numbers?'],
      ['An investigation in which it matters who knew what, and when', '', 'yes', 'Exactly the questions of an auditor.'],
      ['The settings of a user', '', 'no', 'Light or dark: the last one counts.'],
      ['A game of chess', '', 'yes', 'The moves are the game. The position follows from them.'],
      ['A catalog with 5,000 products', '', 'no', 'A table with a column “changed on” is enough.']]
  });

  W.esCompare = () => W.cases({
    label: 'What is in the database?',
    cases: {
      state: ['State', [['c-green', 'Table Cases', null, 'RCA-1 | closed | FV-104'], ['c-green', 'Easy', null, 'reading, searching, repairing'], ['c-rose', 'Not possible', null, 'How did we get here?']], 'The normal case, and right for most things.'],
      audit: ['State + audit trail', [['c-green', 'Table Cases', null, 'RCA-1 | closed | FV-104'], ['c-blue', 'Table Audit', null, '10:30 rejected RCP-1B, …'], ['c-amber', 'Risk', null, 'The two can contradict each other. The state wins.']], 'A good compromise. The history is there, but it isn’t the source. NEXUS-1 does it like this.'],
      es: ['Events', [['c-violet', 'Table Events', null, 'RCA-1 #1 opened, #2 evidence, …, #7 closed'], ['c-green', 'Easy', null, 'every earlier state, new questions about old times'], ['c-rose', 'Difficult', null, 'searching, changing, deleting']], 'The history is the only truth. State and lists are calculated from it.']
    }
  });

  DDD.registerPattern({
    id: 'event-sourcing', section: 'technical', kind: 'lesson', category: 'Time and history', minutes: 20,
    name: 'Event sourcing',
    tagline: 'Store what happened, and calculate how things are. Powerful where the history matters, and a burden where it doesn’t.',
    lesson: {
      why: `<p>The verdict is FV-104. “When did you stop suspecting the pump?” asks Danai. “And what did you know at that moment?” The table says: closed, FV-104. Everything else was overwritten. The audit trail contains a few lines, but nobody can prove that they are complete.</p>
<p>A bank couldn’t work like that. It doesn’t store your balance and forget how it came about. It stores the bookings.</p>`,
      before: ['domain-events', 'contract-versions'],
      concepts: [
        {
          title: 'The list is the truth',
          picture: '<p>If you know all the moves of a chess game, you can set up each position. If you only have a photo of the last position, you don’t know how it came about.</p>',
          guide: {
            see: 'The history of a case, and the state that follows from it.',
            play: ['Pull the slider to the left. What did the engineers believe at 09:05?', 'Find the moment when they changed their mind, and the reason.'],
            keep: 'The state is a result. The events are the source.'
          },
          see: { widget: 'esReplay' },
          name: `<p>With <dfn>event sourcing</dfn>, the events of an aggregate are stored in a list to which you can only <b>add</b>. This list is its <dfn>stream</dfn>. To load the aggregate, you begin with an empty object and apply all its events one after the other: <dfn>replay</dfn>.</p>
<p>The rules stay where they were. A method checks them, and if everything is right, it creates an event. Applying an event no longer checks anything, because it has already happened.</p>`
        },
        {
          title: 'Three ways to remember',
          picture: '<p>A photo, a photo with a diary, or a film.</p>',
          guide: {
            see: 'The same case, stored in three ways.',
            play: ['Compare them. In which one can history and state contradict each other?'],
            keep: 'For many requirements that sound like event sourcing, a good audit trail is enough.'
          },
          see: { widget: 'esCompare' },
          name: `<p>Domain events, an audit trail and event sourcing use similar words for different things. Domain events tell <b>others</b> something. An audit trail tells <b>people</b> something. In event sourcing, the events are the <b>storage</b>. You can have each of them without the others.</p>`
        },
        {
          title: 'When is it worth it?',
          picture: '<p>You keep every version of your will, but not of your shopping list.</p>',
          guide: {
            see: 'Six kinds of data.',
            play: ['For which ones is the history a part of the business?'],
            keep: 'Decide for each aggregate, and never for a whole system.'
          },
          see: { widget: 'esFit' },
          name: `<p>For lists and searches you need a <dfn>projection</dfn>: a table that is built from the events. If it is wrong or has to look different, you throw it away and build it again from the beginning. That is one of the nicest properties of this way.</p>`
        },
        {
          title: 'The price',
          picture: '<p>A film needs more space than a photo, and somebody has to be able to play it in 20 years.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Difficulty</th><th>Why</th><th>What helps</th></tr></thead><tbody>
<tr><td data-label="Difficulty"><b>Old events</b></td><td data-label="Why">they stay forever, also in their old form</td><td data-label="What helps">upcasters, good names from the beginning</td></tr>
<tr><td data-label="Difficulty"><b>Errors</b></td><td data-label="Why">you can’t correct an event</td><td data-label="What helps">a new event that corrects it</td></tr>
<tr><td data-label="Difficulty"><b>Personal data</b></td><td data-label="Why">there is a right to deletion, but nothing may be deleted</td><td data-label="What helps">keep it outside, or encrypt it with a key that you can destroy; ask a lawyer</td></tr>
<tr><td data-label="Difficulty"><b>Long streams</b></td><td data-label="Why">10,000 events for one load</td><td data-label="What helps">short life cycles; a snapshot only when you have measured it</td></tr>
<tr><td data-label="Difficulty"><b>Lists</b></td><td data-label="Why">no table to search in</td><td data-label="What helps">projections, which lag behind a little</td></tr>
</tbody></table></div>` },
          name: `<p>In .NET, <b>Marten</b> (on PostgreSQL) and <b>KurrentDB</b> (formerly EventStoreDB) are well-known tools for this. But first build the 40 lines below yourself. Then you know what they do for you.</p>`
        }
      ],
      critical: `<p>In investigations of accidents, one of the most important questions is: “What could the people know at that moment?” With event sourcing, you can calculate the state of 09:05 again, without knowledge that came later. This is a real protection against being wise after the event. A flight recorder follows a similar idea: it writes down what happened, one after the other.</p>
<p><b>The limit:</b> the list contains only what somebody has entered into the program. What Ioanna saw on the wall and didn’t write down is missing. And “only add” is a rule of your software and no proof: an administrator can still change the table. If it has to be tamper-proof, you need signatures, chained checksums or a second, independent place of storage.</p>`,
      dev: [
        'Name events after intentions: <code>HypothesisRejected</code>, not <code>HypothesisUpdated</code>. A list of “updated” is a table with a detour.',
        'Two methods for each change: one decides (and may refuse), and one applies (and never refuses).',
        'The number of the last event is your version. A unique key on stream and number gives you optimistic concurrency for free.',
        'Don’t publish stored events directly to other contexts. They are the inside. Translate them into integration events.',
        'Begin with one aggregate whose history the business really needs.'
      ],
      code: `public abstract record CaseEvent(DateTimeOffset At);
public sealed record Opened(string CaseId, DateTimeOffset At) : CaseEvent(At);
public sealed record EvidenceNoted(string Note, DateTimeOffset At) : CaseEvent(At);
public sealed record CauseSigned(string Cause, string SignedBy, DateTimeOffset At) : CaseEvent(At);

public sealed class SourcedCase
{
    private readonly List<CaseEvent> _new = [];
    private int _evidence;

    public string Id { get; private set; } = "";
    public string? Cause { get; private set; }
    public int Version { get; private set; }                            // how many events we know
    public IReadOnlyList<CaseEvent> New => _new;

    public static SourcedCase Open(string id, DateTimeOffset at) { var c = new SourcedCase(); c.Happened(new Opened(id, at)); return c; }

    /// <summary>Load: apply everything that has happened. With a shorter list, you get an earlier state.</summary>
    public static SourcedCase Replay(IEnumerable<CaseEvent> history)
    {
        var c = new SourcedCase();
        foreach (var e in history) c.Apply(e);
        return c;
    }

    // ---- decide: here the rules are checked ----
    public void NoteEvidence(string note, DateTimeOffset at)
    {
        if (Cause is not null) throw new InvalidOperationException("The case is closed.");
        Happened(new EvidenceNoted(note, at));
    }

    public void Sign(string cause, string by, DateTimeOffset at)
    {
        if (Cause is not null) throw new InvalidOperationException("The case is closed.");
        if (_evidence == 0) throw new InvalidOperationException("No verdict without evidence.");
        Happened(new CauseSigned(cause, by, at));
    }

    private void Happened(CaseEvent e) { Apply(e); _new.Add(e); }

    // ---- apply: it has happened, so nothing is checked any more ----
    private void Apply(CaseEvent e)
    {
        switch (e)
        {
            case Opened o: Id = o.CaseId; break;
            case EvidenceNoted: _evidence++; break;
            case CauseSigned s: Cause = s.Cause; break;
        }
        Version++;
    }
}`,
      codeNote: '<code>SourcedCase.Replay(history.Where(e => e.At &lt;= nineOclock))</code> gives you the case as it was at nine. Try that with a normal table.',
      myths: [
        ['“Event sourcing belongs to DDD.”', 'It fits well with it, but most DDD systems store states. NEXUS-1 does too.'],
        ['“We send events over a broker, so we do event sourcing.”', 'That is messaging. Event sourcing means that the events are your <b>storage</b>.'],
        ['“Then we automatically have an audit trail.”', 'You have events. Whether they contain who did something, and why, depends on what you put into them.'],
        ['“We can still add it later everywhere.”', 'Going there is possible for one aggregate at a time. But the history before that day no longer exists.']
      ],
      keep: [
        'The events are the source, and the state is calculated.',
        'Deciding checks the rules. Applying doesn’t.',
        'It is worth it where the history is part of the business.',
        'Decide for each aggregate. Often, an audit trail is enough.'
      ],
      next: 'legacy'
    },
    quiz: [
      { q: 'What does an event-sourced system store?', options: ['The current state and a log', 'The list of what happened', 'A copy of the database each night', 'All messages from other systems'], answer: 1, explain: 'The state is calculated from it. If both are stored and the state wins, it is an audit trail.' },
      { q: 'Why does applying an event not check any rules?', options: ['It would be too slow with long streams', 'The rules are in the database', 'It has already happened', 'Events are checked by the database'], answer: 2, explain: 'The rules were checked when it was decided. Today’s rules must not refuse yesterday’s facts.' },
      { q: 'A wrong event was stored. What do you do?', options: ['Add a new event that corrects it', 'Correct the event directly in the table', 'Delete the stream and begin again', 'Ignore it when loading'], answer: 0, explain: 'Like a bank that books something back. The mistake and its correction both stay visible.' },
      { q: 'For which data is event sourcing hardly worth it?', options: ['Movements of an account in a bank', 'The course of an investigation', 'Moves of a chess game, one by one', 'Phone numbers of employees'], answer: 3, explain: 'Only the current number matters. The history isn’t part of the business.' },
      { q: 'What is the difference between event sourcing and messaging?', options: ['There is none, both are about events', 'Messaging is faster, and otherwise the same', 'The first is storage, the second communication', 'Event sourcing always needs a broker'], answer: 2, explain: 'Both speak about events. One remembers for itself, and the other one tells others.' }
    ]
  });
})();
