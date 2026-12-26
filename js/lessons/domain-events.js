/* Lesson: Domain events. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  /* Listeners come and go; the case doesn't change. */
  const LISTENERS = [['audit', 'Audit trail', 'writes: engineer-2210 closed RCA-1'], ['due', 'Report deadline', 'sets: report due in 30 days'], ['mail', 'Shift leader', 'gets a short message'], ['dash', 'Dashboard', 'open cases: 11 → 10']];
  W.deListen = () => {
    let style, on, told;
    const pick = choice('Style', [['call', 'The case calls everybody'], ['event', 'The case announces an event']], k => { style = k; told = false; show(); });
    const view = h('div', { class: 'mq-cards' }), out = says(), code = h('pre', { class: 'code' }), tools = h('div', { class: 'btn-row' });
    function show() {
      pick.mark(style);
      const keys = LISTENERS.filter(l => on.has(l[0]));
      const lines = style === 'call'
        ? ['public void CloseWithVerdict(...)', '{', '    ...', ...keys.map(l => ({ audit: '    _audit.Write(...);', due: '    _compliance.StartDeadline(...);', mail: '    _mail.SendTo(shiftLeader);', dash: '    _dashboard.Refresh();' })[l[0]]), '}']
        : ['public void CloseWithVerdict(...)', '{', '    ...', '    Announce(new CaseClosed(Id, cause, issuedBy, issuedAt));', '}'];
      code.innerHTML = lines.map(DDD.highlightLine).join('\n');
      view.replaceChildren(...LISTENERS.map(([k, name, does]) => card(on.has(k) ? 'c-green' : 'c-blue', name, null, h('span', null, !on.has(k) ? 'not listening' : told ? does : 'listening'),
        btn(on.has(k) ? 'Remove' : 'Add', () => { on.has(k) ? on.delete(k) : on.add(k); told = false; show(); }))));
      out.textContent = style === 'call'
        ? `The case knows ${keys.length} other ${keys.length === 1 ? 'part' : 'parts'} of the system. Each new wish changes the class with the rules about verdicts, and each test needs ${keys.length} fake ${keys.length === 1 ? 'object' : 'objects'}.`
        : told ? `One announcement, ${keys.length} ${keys.length === 1 ? 'listener' : 'listeners'}. The case has no idea who they are.` : 'The case says what happened and nothing more. Add and remove listeners: the code of the case stays as it is.';
      tools.replaceChildren(btn('Close the case', () => { told = true; show(); }, 'btn-primary'));
    }
    style = 'call'; on = new Set(['audit']); told = false; show();
    return widget(pick.el, code, view, out, tools);
  };

  W.deWhen = () => story({
    label: 'When are the listeners told?', start: 'Close the case',
    runs: {
      early: ['Before saving', [
        ['The case is closed in memory, and the event goes out at once.', null, 'not saved', 'nothing'],
        ['The shift leader gets the message “RCA-1 is closed”.', 'warn', 'not saved', 'sent'],
        ['The save fails: a colleague has changed the case. It is still open.', 'bad', 'open', 'sent'],
        ['The message tells about something that never happened, and nobody can take it back.', 'bad', 'open', 'a lie']]],
      late: ['After saving', [
        ['The case is closed in memory. It <em>remembers</em> the event.'.replace(/<\/?em>/g, ''), null, 'not saved', 'nothing'],
        ['The case is saved.', 'ok', 'closed', 'nothing'],
        ['Now the application takes the events and tells the listeners.', 'ok', 'closed', 'sent'],
        ['One weakness is left: if the program crashes exactly between saving and telling, nobody hears about it. The outbox, a pattern of technical design, closes this gap.', 'warn', 'closed', 'sent']]]
    },
    cards: now => [card('c-green', 'Database', null, h('span', null, now ? now[0] : 'open')), card('c-amber', 'Message', null, h('span', null, now ? now[1] : 'nothing'))]
  });

  W.deGood = () => W.sides({
    start: 'Six events. Would you accept them in a code review?',
    all: 'A good event is a sentence that an expert could say about yesterday.',
    sides: [['ok', 'Accept', 'fine'], ['no', 'Discuss', 'needs a talk']],
    items: [
      ['CaseClosed', '(CaseId, Cause, IssuedBy, IssuedAt)', 'ok', 'It says what happened, and has what a listener needs.'],
      ['CaseUpdated', '(CaseId)', 'no', 'What happened? Every listener has to load the case and guess.'],
      ['SendMailToShiftLeader', '(CaseId, Address)', 'no', 'This is a command in disguise. The event is what happened before it.'],
      ['HypothesisRejected', '(CaseId, Cause, Reason)', 'ok', 'The reason is the interesting part, and it is there.'],
      ['CaseClosed', '(RootCauseCase theCase)', 'no', 'The whole living object travels along. The listener can call its methods, and tomorrow it shows other data than at the moment of closing.'],
      ['EvidenceAdded', '(CaseId, SignalTag, Window)', 'ok', 'Small, and made of values that never change.']]
  });

  DDD.registerPattern({
    id: 'domain-events', section: 'tactical', kind: 'lesson', category: 'Behavior', minutes: 20,
    name: 'Domain events',
    tagline: 'When a case is closed, five others want to know. Let the model say what happened, without knowing who listens.',
    lesson: {
      why: `<p>A case closes. The audit trail needs a line, Compliance a deadline, the shift leader a message, and the dashboard a new number. The first idea is to call all of them from <code>CloseWithVerdict</code>. After four wishes, the class with the most important rules of the system sends e-mails.</p>
<p>In sprint 3 the case became safe. But it is silent. Now it learns to say one sentence: “This has happened.”</p>`,
      before: ['aggregate-size'],
      concepts: [
        {
          title: 'Say what happened, not what to do',
          picture: '<p>The church bell rings at noon. The bell doesn’t know who starts cooking, who goes home and who only checks the watch. If somebody new moves into the village, nobody has to tell the bell.</p>',
          guide: {
            see: 'The method that closes a case, in two styles, and four parts of the system that care.',
            play: ['Stay with <b>The case calls everybody</b> and add all four listeners. Watch the code.', 'Switch to <b>The case announces an event</b> and do it again.'],
            keep: 'With an event, the dependency turns around. The listeners know the case, and the case knows nobody.'
          },
          see: { widget: 'deListen' },
          name: `<p>A <dfn>domain event</dfn> is an object that says: this happened in the domain. It has a name in the past tense and never changes. The code that reacts is an <dfn>event handler</dfn>.</p>
<p>In OOD you know this as the <b>Observer</b> pattern. DDD adds the question of <b>which</b> events exist: those that experts talk about, and not every changed property.</p>`
        },
        {
          title: 'What belongs in an event?',
          picture: '<p>A good postcard says who, what and when. It doesn’t say “something changed, call me”. And you don’t send the whole suitcase along.</p>',
          guide: {
            see: 'Six events from a pull request.',
            play: ['Accept, or ask for a discussion? Look at the name first and then at the data.'],
            keep: 'Name: a fact in the past tense. Data: ids and values as they were at that moment. Never a living entity.'
          },
          see: { widget: 'deGood' },
          name: `<p>Use a <code>sealed record</code> with values. Put in what the listeners need to react to <b>this</b> fact, and the time at which it happened. If they need more, they can load it, but then they see the state of <b>now</b> and not of then.</p>`
        },
        {
          title: 'Remember first, tell later',
          picture: '<p>You say “I have a new job!” after the contract is signed. Not while you are still looking for a pen.</p>',
          guide: {
            see: 'Closing a case, with a save that fails.',
            play: ['Tell the listeners <b>Before saving</b>. What is the message worth?', 'Tell them <b>After saving</b>. What gap is left?'],
            keep: 'An event reports a fact. Until the save has succeeded, there is no fact.'
          },
          see: { widget: 'deWhen' },
          name: `<p>So the aggregate only <b>collects</b> its events in a list. The application saves the aggregate, takes the events and gives them to the handlers. That step is called <dfn>dispatching</dfn>.</p>
<p>There is an exception: if a reaction must succeed <b>together</b> with the change, run it before the commit, in the same transaction. Do this rarely. It is a hidden, larger aggregate.</p>`
        },
        {
          title: 'Domain event, C# event, message',
          picture: '<p>A remark at the dinner table, a doorbell and a registered letter all “announce” something. You would not use one in place of another.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>What it is</th><th>Who hears it</th></tr></thead><tbody>
<tr><th>Domain event</th><td data-label="What it is">a fact from the model, as a record</td><td data-label="Who hears it">handlers in the same context</td></tr>
<tr><th>C# <code>event</code></th><td data-label="What it is">a language feature: a list of methods that are called at once</td><td data-label="Who hears it">objects in memory that have subscribed</td></tr>
<tr><th>Integration event</th><td data-label="What it is">a message with a contract that lasts for years</td><td data-label="Who hears it">other contexts, perhaps other programs</td></tr>
<tr><th>Log line</th><td data-label="What it is">a text for developers</td><td data-label="Who hears it">whoever searches for an error</td></tr>
</tbody></table></div>` },
          name: `<p>The C# keyword <code>event</code> doesn’t fit well for domain events: it calls the listeners immediately, before anything is saved, and it keeps a connection between living objects. A simple list of records is better.</p>
<p>And don’t send domain events directly to other systems. As soon as others depend on them, you can’t rename them any more. <a href="#/technical/integration-events">Integration events</a> shows how to translate them.</p>`
        }
      ],
      critical: `<p>After an incident, investigators rebuild the order of what happened: what was detected, who decided, and when. Systems that store only the current state can’t answer. A model that names its events gives you the vocabulary for such a record.</p>
<p><b>The limit:</b> a domain event in memory is not evidence. It can be lost in a crash, and its time comes from a clock that may be wrong. An audit trail that an authority accepts needs reliable storage, protected against changes, with synchronized clocks. And the order of events is not the order of causes: NEXUS-1 must never conclude “first alarm, therefore root cause”.</p>`,
      dev: [
        'Find the events on the wall of the event storming. Don’t invent them at the keyboard.',
        'Take the time from outside. The event says when it <b>happened</b>, not when it was handled.',
        'Handlers should be small, and independent of the order in which they run.',
        'Decide what happens if one handler fails. The case is closed anyway, so “cancel everything” isn’t an answer.',
        'You need no library for this. Thirty lines of C# are enough, as sprint 4 shows.'
      ],
      code: `public interface IDomainEvent { DateTimeOffset OccurredAt { get; } }

public sealed record CaseClosed(string CaseId, string Cause, string IssuedBy, DateTimeOffset OccurredAt) : IDomainEvent;

public abstract class AggregateRoot
{
    private readonly List<IDomainEvent> _events = [];

    protected void Announce(IDomainEvent e) => _events.Add(e);

    /// <summary>The application calls this after saving. Every event is handed out once.</summary>
    public IReadOnlyList<IDomainEvent> TakeEvents()
    {
        IDomainEvent[] taken = [.. _events];
        _events.Clear();
        return taken;
    }
}

public sealed class Case(string id) : AggregateRoot
{
    public string Id { get; } = id;
    public string? Cause { get; private set; }

    public void Close(string cause, string issuedBy, DateTimeOffset at)
    {
        if (Cause is not null) throw new InvalidOperationException("The case is closed.");
        Cause = cause;                                        // first the change,
        Announce(new CaseClosed(Id, cause, issuedBy, at));    // then the news about it
    }
}`,
      codeNote: 'If <code>Close</code> refuses, no event exists. A test can check that easily: <code>Assert.Empty(theCase.TakeEvents())</code>.',
      myths: [
        ['“With events, nobody understands the flow any more.”', 'It can happen, if the names are vague and handlers trigger handlers. Keep the chains short, and write them on the context map.'],
        ['“Domain events need a message broker.”', 'A list and a loop in the same process are enough. A broker is for messages between programs.'],
        ['“Every change should raise an event.”', 'Only those that an expert cares about. <code>NoteFontChanged</code> interests nobody.'],
        ['“A handler can refuse an event.”', 'It can fail, but it can’t refuse. What happened has happened. Refusing is for commands.']
      ],
      keep: [
        'An event is a fact in the past tense, made of values.',
        'The aggregate announces. It doesn’t know who listens.',
        'Collect events during the change, and tell the listeners after the save.',
        'Domain events stay inside the context.'
      ],
      next: 'domain-services'
    },
    quiz: [
      { q: 'Why should the case not call the audit trail and the mail service itself?', options: ['It would be slower', 'Rules and side effects would be mixed in one class', 'A sealed class isn’t allowed to call other services', 'The audit trail must not know about cases'], answer: 1, explain: 'Every new listener would change the class that guards the rules, and each test would need all the others.' },
      { q: 'Which is the best domain event?', options: ['CaseUpdated(CaseId)', 'SendReport(CaseId)', 'CaseClosed(RootCauseCase theCase)', 'HypothesisRejected(CaseId, Cause, Reason)'], answer: 3, explain: 'It is a precise fact in the past tense, and it consists of values.' },
      { q: 'When should the listeners be told?', options: ['After the change has been saved', 'Before the method checks the rules', 'While the aggregate is being loaded', 'Once a day, when the system is quiet'], answer: 0, explain: 'If the save fails, there is no fact. A message about it would be wrong.' },
      { q: 'A handler wants to prevent that a case is closed. What is wrong?', options: ['It runs before the other handlers have finished', 'Handlers must return void and can’t say no', 'What has happened can’t be refused', 'It should throw a different exception'], answer: 2, explain: 'The place for “no” is the aggregate, before the event exists.' },
      { q: 'Why does an event carry the reason of the rejection and not just the case id?', options: ['Because ids are not allowed', 'Because the case may change later', 'Because it makes the event larger', 'Because handlers aren’t allowed to load data'], answer: 1, explain: 'The event tells how it was then. Loading the case shows how it is now.' }
    ]
  });
})();
