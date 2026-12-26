/* Lesson: Factories. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.faSteps = () => story({
    label: 'How is a flood created?', start: 'Create it',
    runs: {
      setters: ['Empty, then filled', [
        ['var f = new AlarmFlood(); The object exists. It has no unit, no start and no alarms.', 'warn', 'unit: 0', 'alarms: 0', 'invalid'],
        ['f.UnitId = 1; f.Began = …; Better.', 'warn', 'unit: 1', 'alarms: 0', 'invalid'],
        ['An exception in the next line. Somebody catches it and saves f anyway.', 'bad', 'unit: 1', 'alarms: 0', 'invalid, and saved']]],
      whole: ['Complete, or not at all', [
        ['AlarmFlood.Detect(unit, alarms) with 6 alarms: refused. No object exists.', 'ok', 'no object', '—', 'nothing to repair'],
        ['With 12 alarms in 8 minutes: here it is, with unit, start and alarms.', 'ok', 'unit: 1', 'alarms: 12', 'valid']]]
    },
    cards: now => [card('c-blue', 'AlarmFlood', null, h('span', null, now ? now[0] : 'doesn’t exist'), h('span', null, now ? now[1] : '')), card('c-violet', 'State', null, h('span', null, now ? now[2] : '—'))]
  });

  W.faWhich = () => W.sides({
    start: 'Six things have to be created. What is the simplest way that is good enough?',
    all: 'Go from left to right, and stop at the first one that is enough.',
    sides: [['ctor', 'Constructor', 'a constructor'], ['static', 'Static method', 'a static method with a name'], ['class', 'Factory class', 'a factory class']],
    items: [
      ['TimeWindow', 'start and end, end is later', 'ctor', 'Two values and one check. Don’t add anything.'],
      ['ConfidenceScore from a percentage', '66 becomes 0.66', 'static', 'new ConfidenceScore(66) would be ambiguous. FromPercent(66) says it.'],
      ['A new case', 'born open and without a verdict', 'static', 'RootCauseCase.Open(…) uses the word of the experts and hides the empty lists.'],
      ['A case from a flood, with hypotheses that the plant graph suggests', 'needs the graph', 'class', 'The rule needs knowledge that the case shouldn’t carry around. A small class owns it.'],
      ['Evidence', 'tag, window, note', 'ctor', 'The parts check themselves already.'],
      ['A report in the format of each authority', 'four authorities, four structures', 'class', 'The choice of the right type is a decision with rules of its own.']]
  });

  DDD.registerPattern({
    id: 'factories', section: 'tactical', kind: 'lesson', category: 'Creating and finding', minutes: 15,
    name: 'Factories',
    tagline: 'An object that is half finished will be used half finished. Create things that are right from their first moment.',
    lesson: {
      why: `<p>In the alarm list there is a flood with zero alarms, on unit 0, which began on January 1 of the year 1. Nobody created it on purpose. A piece of code made an empty object, wanted to fill it, and stumbled on the way.</p>
<p>Your aggregates protect themselves against wrong <b>changes</b>. This lesson is about the moment before: how something comes into the world.</p>`,
      before: ['domain-services'],
      concepts: [
        {
          title: 'Whole from the first moment',
          picture: '<p>A bridge is opened when it reaches the other side. Nobody lets cars onto the first half with the remark that the rest will follow.</p>',
          guide: {
            see: 'Two ways to create an alarm flood.',
            play: ['Go through <b>Empty, then filled</b>. How many invalid states could somebody see?', 'Go through <b>Complete, or not at all</b>.'],
            keep: 'If there is no way to create an invalid object, nobody ever has to ask if an object is valid.'
          },
          see: { widget: 'faSteps' },
          name: `<p>Creating is also a command, and it can be refused. So the same rule applies as in the aggregate: <b>check everything first, and then create</b>. Afterwards all invariants hold.</p>
<p>That is why aggregates have no public constructor without parameters. EF Core can live with a private one, as you will see in <a href="#/technical/ef-core">Persistence with EF Core</a>.</p>`
        },
        {
          title: 'Three ways, from simple to large',
          picture: '<p>For coffee at home you need a machine. For a birthday you order a cake. For a wedding you hire somebody who organizes everything. Nobody hires a wedding planner for a cup of coffee.</p>',
          guide: {
            see: 'Six things that have to be created.',
            play: ['Choose the simplest way that is good enough for each.'],
            keep: 'A factory class is the last step, not the first.'
          },
          see: { widget: 'faWhich' },
          name: `<p>A <dfn>factory</dfn> is whatever knows how to create something valid. Mostly it is a <b>static method</b> with a name from the language of the experts: <code>Open</code>, <code>Detect</code>, <code>FromPercent</code>. A class of its own is worth it when creating needs knowledge that the finished object doesn’t.</p>
<p>In OOD you know <b>Factory Method</b> and <b>Abstract Factory</b>. They answer: “How do I create an object without knowing its class?” The factory in DDD answers: “How do I create it so that all rules hold?” You can use the first to build the second.</p>`
        },
        {
          title: 'Creating is not loading',
          picture: '<p>A child is born once. If it comes home from school every day, nobody writes a new birth certificate.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Creating</th><th>Loading</th></tr></thead><tbody>
<tr><th>What happens in the domain</th><td data-label="Creating">something new exists</td><td data-label="Loading">nothing</td></tr>
<tr><th>Id</th><td data-label="Creating">a new one</td><td data-label="Loading">the known one</td></tr>
<tr><th>Rules</th><td data-label="Creating">all rules of today</td><td data-label="Loading">it was valid when it was saved</td></tr>
<tr><th>Domain event</th><td data-label="Creating"><code>CaseOpened</code></td><td data-label="Loading">none</td></tr>
<tr><th>Who does it</th><td data-label="Creating">a factory</td><td data-label="Loading">the repository, or EF Core</td></tr>
</tbody></table></div>` },
          name: `<p>Building an object again from stored data is called <dfn>reconstitution</dfn>. If you use the same path for both, old cases raise <code>CaseOpened</code> again when they are loaded, or can’t be loaded because a <b>new</b> rule forbids them.</p>
<p>That happens in real life: since May, each case needs a unit. The cases from April don’t have one and must still be readable. The rule applies to creating and not to remembering.</p>`
        },
        {
          title: 'One thing creates another',
          picture: '<p>You can’t buy a train ticket “in general”. You buy it for a connection, and the connection knows what it costs and whether there is a seat.</p>',
          see: { html: `<pre class="code">${['// anybody can do this, with any values', 'var c = RootCauseCase.Open(id, "U1", now);', '', '// the flood knows its unit and its times', 'var c = flood.OpenCase(id, now);'].map(DDD.highlightLine).join('\n')}</pre><p class="muted small">In the second line, nobody can take the wrong unit by mistake.</p>` },
          name: `<p>Sometimes an existing aggregate is the best factory for another one, because it already knows half of the data, and perhaps a rule: “From a flood that has ended a year ago, no case is opened.”</p>
<p>The new object is an aggregate of its own. The flood creates it and lets it go. It doesn’t keep it.</p>`
        }
      ],
      critical: `<p>Half-initialized objects are dangerous because they look normal: a set point of 0, a date in the year 1, an empty list of alarms that means “no alarms” to the reader. Default values pretend to be data. Languages for critical software have strict rules about initialization for good reasons.</p>
<p>Factories, <code>required</code> members and nullable reference types let the C# compiler do part of this work. <b>The limit:</b> <code>default(MyStruct)</code> and deserializers can still create an empty value without calling your code. Choose structs whose empty value is valid or can be recognized, and check at the border of the system.</p>`,
      dev: [
        'Begin with a constructor. Change to a static method when a name would help the reader.',
        'Make the constructor private if there is a named method. Otherwise people use both.',
        'Use the words of the experts: a case is <em>opened</em>, a flood is <em>detected</em>.',
        'Raise the event in the factory, never in the constructor, because loading uses the constructor.',
        'If creating can fail for a normal reason, consider a method <code>TryDetect</code> that returns <code>null</code> or <code>false</code>.'
      ],
      code: `public sealed record RaisedAlarm(string Tag, DateTimeOffset At);

public sealed class AlarmFlood
{
    public const int Threshold = 10;
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(10);

    private readonly List<RaisedAlarm> _alarms;

    private AlarmFlood(int unitId, IEnumerable<RaisedAlarm> alarms) =>
        (UnitId, _alarms) = (unitId, [.. alarms]);

    public int UnitId { get; }
    public IReadOnlyList<RaisedAlarm> Alarms => _alarms.AsReadOnly();
    public DateTimeOffset Began => _alarms[0].At;           // safe: a flood always has alarms

    /// <summary>A flood, or null if these alarms are not one. Both answers are normal.</summary>
    public static AlarmFlood? TryDetect(int unitId, IEnumerable<RaisedAlarm> alarms, DateTimeOffset now)
    {
        RaisedAlarm[] recent = [.. alarms.Where(a => a.At > now - Window && a.At <= now).OrderBy(a => a.At)];
        return recent.Length >= Threshold ? new AlarmFlood(unitId, recent) : null;
    }
}`,
      codeNote: '<code>_alarms[0]</code> looks careless, and it is safe. There is no way to create a flood without alarms.',
      myths: [
        ['“DDD needs a factory class for each aggregate.”', 'Most have a static method with a good name. That is a factory.'],
        ['“A factory is only a fancy <code>new</code>.”', 'If it checks nothing and names nothing, yes. Then delete it.'],
        ['“Validation belongs in <code>IsValid()</code>.”', 'Then invalid objects exist, and each caller has to remember to ask.'],
        ['“Loaded objects must pass all rules of today.”', 'They were right under the rules of their time. Changing them is another matter.']
      ],
      keep: [
        'Create something complete and valid, or nothing at all.',
        'Constructor, static method, factory class: use the first one that is enough.',
        'Creating and loading are two different things.',
        'An aggregate that knows the data can create another one.'
      ],
      next: 'repositories'
    },
    quiz: [
      { q: 'What is wrong with creating an empty object and filling it step by step?', options: ['It needs more memory', 'An invalid object exists in between', 'Setters are slow', 'It works only with records, not with classes'], answer: 1, explain: 'If something fails halfway, the half-finished object still exists.' },
      { q: 'When is a separate factory class worth it?', options: ['Always, one for each aggregate in the model', 'When the constructor has two parameters', 'When creating needs extra knowledge', 'When the class is sealed'], answer: 2, explain: 'For example the graph of the plant. Otherwise a constructor or a static method is enough.' },
      { q: 'Why must loading a case not go through RootCauseCase.Open?', options: ['It would announce CaseOpened again', 'Static methods can’t be called by EF Core', 'It would be too slow for a list with many cases', 'Open is a method that only the tests may call'], answer: 0, explain: 'Loading is not an event in the domain. New rules could also refuse an old case that was valid in its time.' },
      { q: 'What does ConfidenceScore.FromPercent(66) do better than a constructor?', options: ['It is faster', 'It also allows percentages that are above 100', 'It creates two objects, one for each scale', 'Its name says how the number is meant'], answer: 3, explain: 'A constructor has no name of its own. With 66 or 0.66, the difference matters.' },
      { q: 'How does the DDD factory relate to the Factory Method pattern?', options: ['They are the same thing', 'One keeps rules, the other hides the concrete class', 'The pattern replaces the DDD factory', 'They must not be combined'], answer: 1, explain: 'They answer different questions. A DDD factory may use the pattern inside.' }
    ]
  });
})();
