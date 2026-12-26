/* Lesson: Aggregate boundaries? */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.asBig = () => story({
    label: 'How big is the aggregate?', start: '14:00',
    runs: {
      huge: ['The whole unit', [
        ['Ioanna opens “Unit 1” to add evidence to a case. The program loads 60 cases and 4,000 alarms.', 'warn', '4,060 objects', 'editing'],
        ['At the same time an operator acknowledges an alarm. It is in the same aggregate.', 'warn', '4,060 objects', 'editing'],
        ['The operator saves first. Ioanna’s save is refused: “Unit 1 was changed by somebody else.”', 'bad', '4,060 objects', 'refused'],
        ['The two changes had nothing to do with each other. No rule connects them, only our border.', 'bad', '4,060 objects', 'angry']]],
      right: ['One case', [
        ['Ioanna opens case RCA-1. The program loads the case, five pieces of evidence and three hypotheses.', 'ok', '9 objects', 'editing'],
        ['An operator acknowledges an alarm. That is another aggregate.', 'ok', '9 objects', 'editing'],
        ['Both save. Nobody notices the other one.', 'ok', '9 objects', 'saved']]],
      tiny: ['Every object alone', [
        ['Evidence and case are saved separately. Everything is wonderfully small.', 'ok', '1 object', 'editing'],
        ['One engineer removes the last piece of evidence, because it was wrong. Allowed: the case is open.', null, '1 object', 'saved'],
        ['In the same second another one closes the case. Allowed: there was still evidence when the page was loaded.', 'warn', '1 object', 'saved'],
        ['Now there is a closed case without evidence. Each step was correct, and the rule is broken.', 'bad', '1 object', 'rule broken']]]
    },
    cards: now => [card('c-blue', 'Loaded', null, h('span', { class: 'mq-val' }, now ? now[0] : '0 objects')), card('c-violet', 'Ioanna', null, h('span', null, now ? now[1] : 'coffee'))]
  });

  W.asWhen = () => W.sides({
    start: 'Six rules. Must each one hold in the same instant, or is a moment later fine?',
    all: 'Three of six belong inside one aggregate. That is why aggregates can be small.',
    sides: [['now', 'In the same instant', 'inside one aggregate'], ['later', 'A moment later', 'between aggregates']],
    items: [
      ['A closed case has evidence', '', 'now', 'There must be no moment in which an auditor could see it otherwise.'],
      ['When a case closes, the report deadline starts', '', 'later', 'If it starts a few seconds later, nobody is hurt.'],
      ['A case has one verdict at most', '', 'now', 'Two verdicts, even for a second, are two truths.'],
      ['The dashboard shows how many cases are open', '', 'later', 'It is a number to look at. It may be ten seconds old.'],
      ['A rejected hypothesis is not the verdict', '', 'now', 'Hypotheses and verdict must be checked together.'],
      ['When a pump is replaced, open cases about it get a note', '', 'later', 'Ask the expert: “Would it be bad if it takes a minute?” Usually you get a laugh.']]
  });

  const refs = {
    w: 480, h: 300, title: 'Small aggregates that know each other by id',
    svg: box('case', 150, 20, 180, 100, 'c-green', '') + T(240, 44, 'RootCauseCase', { cls: 'fbold' }) + T(240, 68, 'Evidence, Hypothesis') + T(240, 90, 'Verdict') + T(240, 110, 'saved together', { cls: 'fsm' }) +
      box('unit', 10, 200, 140, 60, 'c-blue', 'Unit', 'U1') + box('flood', 170, 200, 140, 60, 'c-amber', 'AlarmFlood', 'FL-12') + box('eng', 330, 200, 140, 60, 'c-violet', 'Engineer', '2210') +
      arrow(190, 122, 90, 198, { dash: true }) + arrow(240, 122, 240, 198, { dash: true }) + arrow(290, 122, 390, 198, { dash: true }) +
      T(100, 160, 'UnitId', { cls: 'fsm' }) + T(276, 160, 'FloodId', { cls: 'fsm' }) + T(384, 160, 'IssuedBy', { cls: 'fsm' }) + T(240, 288, 'dashed: only the id, never the object', { cls: 'fsm fmuted' }),
    parts: {
      case: ['RootCauseCase', 'Everything inside is loaded and saved as one.'],
      unit: ['Unit', 'The case doesn’t change the unit. So it doesn’t need the object, only its id.'],
      flood: ['AlarmFlood', 'It has its own life and its own rules. It ends when the alarms are quiet, whether the case is closed or not.'],
      eng: ['Engineer', 'The verdict keeps who signed it. If the engineer changes the name later, the verdict stays as it was.']
    },
    caption: 'Each box is an aggregate: one load, one save. Tap a box.'
  };

  DDD.registerPattern({
    id: 'aggregate-size', section: 'tactical', kind: 'lesson', category: 'Aggregates', minutes: 20,
    name: 'Aggregate boundaries',
    tagline: 'Too big, and people block each other. Too small, and rules break between two saves. Find the size in between with one question.',
    lesson: {
      why: `<p>The new aggregate for cases works so well that the team wants more: “A unit has cases, and cases have alarms. So <code>Unit</code> is the aggregate root of everything!” It looks logical on the whiteboard. On Monday every second save fails with “somebody else has changed this unit”.</p>
<p>The border of an aggregate is not about what <b>belongs</b> to what. It is about which rules must hold <b>together</b>.</p>`,
      before: ['root-cause-case'],
      concepts: [
        {
          title: 'Too big, too small',
          picture: '<p>If a whole apartment building shares one key, only one person can come home at a time. If every drawer has its own key, you never leave the house.</p>',
          guide: {
            see: 'The same afternoon with three different borders.',
            play: ['Go through <b>The whole unit</b>. Which rule connects the two changes?', 'Go through <b>Every object alone</b>. Who made the mistake?', 'Compare with <b>One case</b>.'],
            keep: 'Too big gives false alarms. Too small gives silent damage. The second is worse, because nobody sees a message.'
          },
          see: { widget: 'asBig' },
          name: `<p>An aggregate is a <dfn>consistency boundary</dfn>: everything inside is right after each save. It is also a <b>conflict boundary</b>: two people who change the same aggregate get in each other’s way.</p>
<p>The bigger the border, the more rules it can protect, and the more people it stops. So make it <b>as small as its rules allow</b>.</p>`
        },
        {
          title: 'Now, or a moment later?',
          picture: '<p>When you pay with a card, the money and the receipt must match at once. The points on your loyalty card may arrive tomorrow.</p>',
          guide: {
            see: 'Six rules of NEXUS-1.',
            play: ['For each rule ask: “What happens if it is broken for one minute?”'],
            keep: 'Ask the experts exactly this question, with a minute and an example. “Must it be consistent?” is always answered with yes.'
          },
          see: { widget: 'asWhen' },
          name: `<p>A rule that must be true at every moment is an <dfn>invariant</dfn>, and it needs <b>one</b> aggregate. If a moment later is fine, use two aggregates and a <b>domain event</b> between them. That is called <dfn>eventual consistency</dfn>.</p>
<p>It isn’t a weaker solution. It is an honest one: in the paper world, a copy was also late.</p>`
        },
        {
          title: 'Know each other by id',
          picture: '<p>In your phone you have the number of a friend. You don’t carry the friend around.</p>',
          see: { figure: refs },
          name: `<p>Other aggregates are mentioned by their id: <code>UnitId Unit</code> and not <code>Unit Unit</code>. If the whole object were there, somebody would write <code>theCase.Unit.Rename(…)</code> one day, and change two aggregates in one save.</p>
<p>From this follows a simple rule: <b>one use case changes one aggregate</b> in one transaction. There are exceptions, but each one should have a reason that you can write down.</p>`
        },
        {
          title: 'Four questions for the border',
          picture: '<p>Before a move, you hold up each thing and ask: does it go into this box, or does it only live next to it?</p>',
          see: { html: `<ol class="mq-steps"><li><b>Which rule needs both?</b> If you can’t name one, they don’t belong together.</li><li><b>May it be wrong for a minute?</b> If yes, use two aggregates.</li><li><b>Do different people change it at the same time?</b> If yes, a common border will cost you conflicts.</li><li><b>Does it grow without limit?</b> A list that gets longer every day doesn’t belong inside. A case has ten pieces of evidence. A signal has millions of readings.</li></ol>` },
          name: `<p>“A unit <b>has</b> cases” is a sentence about the world, and it is true. But it isn’t a rule. This is the most frequent mistake: people draw the aggregate along the word <em>has</em>.</p>
<p>If the answers contradict each other, talk about the rule. “Not more than three open cases for each unit” needs all cases of the unit. Is it really never four? Or should somebody just be told?</p>`
        }
      ],
      critical: `<p>In a bank, a transfer between two accounts looks as if both must change in the same instant. In practice, banks often record the transfer as a thing of its own, with a life: requested, taken from here, arrived there. Money on its way is visible in between, and nothing is lost.</p>
<p>In critical systems, write down for each border <b>which rule holds immediately and which one later, and how late</b>. <b>The limit:</b> “a moment later” is only acceptable if somebody notices when the moment doesn’t come. And when a machine must react within milliseconds, you need a real-time design with proven timing. An aggregate offers nothing of that kind.</p>`,
      dev: [
        'Start with one entity and its value objects. Add more only when a rule demands it.',
        'If you load an aggregate and need less than half of it for most use cases, it is probably too big.',
        'Avoid navigation properties between aggregates in EF Core. Store the id.',
        'If a use case changes two aggregates, stop and ask: is there a missing event, or a missing aggregate?'
      ],
      code: `public readonly record struct UnitId(int Value);
public readonly record struct FloodId(Guid Value);

// Small on purpose: only what the rules about a verdict need.
public sealed class SmallCase(string id, UnitId unit, FloodId? startedBy)
{
    private readonly List<string> _evidence = [];

    public string Id { get; } = id;
    public UnitId Unit { get; } = unit;                 // another aggregate, so only its id
    public FloodId? StartedBy { get; } = startedBy;     // another aggregate, so only its id
    public string? Verdict { get; private set; }

    public void AddEvidence(string note) => _evidence.Add(note);

    public void WithdrawEvidence(string note)
    {
        if (Verdict is not null) throw new InvalidOperationException("The case is closed.");
        _evidence.Remove(note);
    }

    // This rule needs evidence and verdict. That is why both are in here.
    public void Close(string cause)
    {
        if (Verdict is not null) throw new InvalidOperationException("The case is closed.");
        if (_evidence.Count == 0) throw new InvalidOperationException("No verdict without evidence.");
        Verdict = cause;
    }
}`,
      codeNote: 'One rule was forgotten on purpose. In which method is <code>Verdict</code> not checked, although it should be? A small aggregate makes such a gap easy to find.',
      myths: [
        ['“A unit has cases, so Unit is the root.”', '“Has” describes the world. The border follows rules that must hold together.'],
        ['“Small aggregates are always better.”', 'Only until a rule falls between two of them. Then the damage is silent.'],
        ['“Eventual consistency means that the data may be wrong.”', 'It means that it may be <b>late</b>, by a time that somebody has accepted.'],
        ['“If I need the data for a screen, it must be in the aggregate.”', 'Screens have read models. The aggregate exists for changes.']
      ],
      keep: [
        'As small as possible, as big as the rules demand.',
        'Ask: “What happens if this is broken for one minute?”',
        'Mention other aggregates only by id.',
        'One use case changes one aggregate. An event carries the news to the others.'
      ],
      next: 'domain-events'
    },
    quiz: [
      { q: 'What decides which objects belong in one aggregate?', options: ['The foreign keys', 'The rules that must hold together at every moment', 'The word “has” in the description', 'Everything that one screen shows at the same time'], answer: 1, explain: 'If no rule needs both, they don’t have to be saved together, whatever the drawing says.' },
      { q: 'Users often see “somebody else has changed this”, although their changes are unrelated. What is likely?', options: ['The aggregate is too big', 'The aggregate is too small', 'The database is too slow for so many users', 'The ids of the aggregates are not unique'], answer: 0, explain: 'Unrelated changes meet inside one border. A smaller aggregate removes the conflict.' },
      { q: 'A deadline must start after a case is closed. Two minutes of delay are fine. What do you do?', options: ['Put the deadline into the case', 'Lock both tables', 'Check it in the screen', 'Use an event between two aggregates'], answer: 3, explain: 'If a delay is acceptable, the two don’t need a common border.' },
      { q: 'Why does a case store UnitId and not a Unit object?', options: ['It saves memory, nothing else', 'EF Core can’t store a reference to another object', 'The unit is another aggregate, with its own border', 'A unit has no identity'], answer: 2, explain: 'With the object in reach, one save could change two aggregates, and the border would be gone.' },
      { q: 'What happens when aggregates are too small?', options: ['Rules can break without a message', 'Users get too many conflict messages', 'Loading takes too long, because of the many joins', 'Nothing, smaller is always safer'], answer: 0, explain: 'Each save is correct alone, and together they break the rule. Nobody is told.' }
    ]
  });
})();
