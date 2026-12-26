/* Lesson: Bounded contexts. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.bcUnit = () => W.sides({
    start: 'Seven sentences from the plant. Which “unit” does each one mean?',
    all: 'You needed only a few words around it. A compiler doesn’t have them, unless you give it a border.',
    sides: [['fleet', 'Reactor unit', 'a reactor unit: a thing with a name'], ['meas', 'Unit of measure', 'a unit of measurement: a way to read a number'], ['learn', 'Training unit', 'a training unit: a piece of a course']],
    items: [
      ['“Unit 2 was shut down on Friday.”', '', 'fleet', 'Something that you can shut down has a location and a history.'],
      ['“The unit is missing. Is it 330 °C or 330 K?”', '', 'meas', 'It belongs to a number.'],
      ['“I finished two units before lunch.”', '', 'learn', 'Said in the simulator room.'],
      ['“Please convert the unit before you compare.”', '', 'meas', 'You can convert °C to K. You can’t convert Unit 2 to Unit 3.'],
      ['“Which units have this type of pump?”', '', 'fleet', 'A question about equipment.'],
      ['“This unit ends with a small test.”', '', 'learn', 'Like the page that you are reading.'],
      ['“How many units are there?”', '', 'fleet', 'Probably. But notice your doubt: without the speaker, nobody can be sure. That doubt is what a border removes.']]
  });

  const FIELDS = { fleet: ['name', 'location', 'startedUp'], meas: ['symbol', 'factorToSi'], learn: ['chapter', 'minutes', 'passMark'] };
  const LABEL = { fleet: 'Plant', meas: 'Instrumentation', learn: 'Training' };
  W.bcOne = () => {
    let on, split;
    const view = h('div', { class: 'mq-cards' }), out = says(), tools = h('div', { class: 'btn-row' });
    function show() {
      const keys = Object.keys(FIELDS).filter(k => on.has(k));
      if (split) view.replaceChildren(...keys.map(k => card('c-green', LABEL[k] + '.Unit', null, h('code', null, FIELDS[k].join(', ')))));
      else {
        const all = keys.flatMap(k => FIELDS[k]);
        view.replaceChildren(card(keys.length > 1 ? 'c-rose' : 'c-green', 'Unit', keys.map(k => LABEL[k]).join(' + '), h('code', null, all.map(f => f + (keys.length > 1 ? '?' : '')).join(', '))));
      }
      const n = keys.reduce((s, k) => s + FIELDS[k].length, 0);
      out.textContent = split ? `${keys.length} small classes, each with fields that are always filled. The name Unit appears ${keys.length} times, and nobody is confused, because nobody sees more than one.`
        : keys.length === 1 ? 'One department, one class. Everything is fine.'
        : `Every object uses at most 3 of ${n} fields. The rest is null, so every field needs a question mark. Is new Unit { symbol = "°C", passMark = 60 } allowed? The compiler says yes.`;
      tools.replaceChildren(...Object.keys(FIELDS).filter(k => !on.has(k)).map(k => btn('Add the wishes of ' + LABEL[k], () => { on.add(k); show(); }, 'btn-primary')),
        ...(on.size === 3 ? [btn(split ? 'Merge them again' : 'Draw borders', () => { split = !split; show(); }, 'btn-primary')] : []), btn('Start over', reset));
    }
    const reset = () => { on = new Set(['fleet']); split = false; show(); };
    reset();
    return widget(view, out, tools);
  };

  const borders = {
    w: 480, h: 330, title: 'A border in the code',
    svg: box('fleet', 10, 20, 220, 130, 'c-blue', '') + T(120, 46, 'Nexus.Plant', { cls: 'fbold' }) + T(120, 74, 'Unit: name, location') + T(120, 96, 'Reactor, Pump, Valve') + T(120, 128, 'owned by: plant team', { cls: 'fsm' }) +
      box('meas', 250, 20, 220, 130, 'c-amber', '') + T(360, 46, 'Nexus.Instrumentation', { cls: 'fbold' }) + T(360, 74, 'Unit: symbol, factor') + T(360, 96, 'Signal, Reading') + T(360, 128, 'owned by: signal team', { cls: 'fsm' }) +
      box('rc', 130, 200, 220, 110, 'c-green', '') + T(240, 226, 'Nexus.Diagnostics', { cls: 'fbold' }) + T(240, 254, 'Case, Hypothesis') + T(240, 284, 'has no class Unit', { cls: 'fsm' }) +
      arrow(180, 198, 130, 154, { dash: true }) + arrow(300, 198, 350, 154, { dash: true }) + T(120, 184, 'UnitId', { cls: 'fsm' }) + T(364, 184, 'SignalTag', { cls: 'fsm' }),
    parts: {
      fleet: ['Plant', 'Here a unit is a thing you can walk around. This context decides which units exist.'],
      meas: ['Instrumentation', 'Here a unit tells you how to read a number.'],
      rc: ['Diagnostics', 'It needs to know <b>which</b> unit a case is about, and nothing else. So it keeps only the identity.']
    },
    caption: 'Two classes with the same name, and no conflict. Tap a part.'
  };

  DDD.registerPattern({
    id: 'bounded-contexts', section: 'strategic', kind: 'lesson', category: 'Bounded contexts', minutes: 20,
    name: 'Bounded contexts',
    tagline: 'One word, three teams, one bloated class. Find the border between meanings and draw it in C#.',
    lesson: {
      why: `<p>NEXUS-1 has a class <code>Unit</code>. The plant team stored reactor units in it. Then the signal team needed “unit” for °C and bar, and the class existed already. Later the training team added its course units. Now the class has eight fields, and in every object most of them are empty.</p>
<p>In <a href="#/why/two-truths">DDD in one example</a> you saw a border from above. Now you learn how to <b>find</b> it, and how it looks in code.</p>`,
      before: ['ubiquitous-language', 'subdomains'],
      concepts: [
        {
          title: 'You know the meaning from the situation',
          picture: '<p>“Can you give me the key?” At the door it is made of metal. At the piano it is a sound. On a map it explains the symbols. You have never confused them.</p>',
          guide: {
            see: 'Seven sentences with the word “unit”.',
            play: ['Decide which meaning each sentence has.', 'Notice what helped you: was it the word, or what stands around it?'],
            keep: 'People carry the situation in their heads. Code doesn’t, so we must write it down.'
          },
          see: { widget: 'bcUnit' },
          name: `<p>A <dfn>bounded context</dfn> is the situation, written down: a border inside which every word has exactly one meaning. The word “bounded” is the important one. The model is right <b>here</b>, and makes no promise about other places.</p>`
        },
        {
          title: 'The class that wants to please everybody',
          picture: '<p>A tool that is a knife, a lamp, a phone and a corkscrew fits in your pocket. But nobody cooks with it.</p>',
          guide: {
            see: 'The class <code>Unit</code> on the day when only the plant team used it.',
            play: ['Add the wishes of the other teams. Watch the question marks.', 'Then draw borders. How many fields can be empty now?'],
            keep: 'The question marks are the smell. A field that is “sometimes” there often means that there are two things in one class.'
          },
          see: { widget: 'bcOne' },
          name: `<p>Good intentions create this class: “don’t repeat yourself”. But the three units don’t share knowledge. They share four letters. DRY speaks about knowledge, so it isn’t violated by three classes with the same name.</p>
<p>What about <b>one base class</b> <code>Unit</code>? Ask what code could do with it without knowing which kind it has. If the answer is “nothing”, the base class is only decoration.</p>`
        },
        {
          title: 'Where does one context end?',
          picture: '<p>Between two countries there may be a river or a fence, and sometimes just a sign. You notice the border when people begin to speak differently.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Sign of a border</th><th>In NEXUS-1</th><th>How strong?</th></tr></thead><tbody>
<tr><td data-label="Sign">A word changes its meaning</td><td data-label="In NEXUS-1">unit, close, cause</td><td data-label="How strong?">very strong</td></tr>
<tr><td data-label="Sign">Other people decide the rules</td><td data-label="In NEXUS-1">operators own the alarm rules, engineers the verdicts</td><td data-label="How strong?">strong</td></tr>
<tr><td data-label="Sign">Rules change for other reasons</td><td data-label="In NEXUS-1">new sensors, or a new regulation</td><td data-label="How strong?">strong</td></tr>
<tr><td data-label="Sign">The data must be correct at the same instant</td><td data-label="In NEXUS-1">a case and its evidence</td><td data-label="How strong?">a sign <b>against</b> a border</td></tr>
<tr><td data-label="Sign">There is a separate menu item</td><td data-label="In NEXUS-1">Dashboard, Settings</td><td data-label="How strong?">none</td></tr>
</tbody></table></div>` },
          name: `<p>No formula gives you the border. You collect signs, draw a proposal, and test it with a question: “Can a developer in this context work for a week without asking what a word means?”</p>
<p>Too small is also possible. If every change touches three contexts, you have cut through something that belongs together.</p>`
        },
        {
          title: 'The border in C#',
          picture: '<p>A line on a map keeps nobody out. A gate does.</p>',
          see: { figure: borders },
          name: `<p>In C#, a context can be a project of its own. Projects see only what is <code>public</code> and only the projects they refer to. So the <b>compiler</b> guards your border. Namespaces alone are the sign without the gate.</p>
<p>Diagnostics needs to know which unit a case is about, and keeps a <code>UnitId</code>. That is a <dfn>reference by identity</dfn>, like the number of a passport: it tells you who, and it doesn’t bring the person along.</p>`
        },
        {
          title: 'Is a schema in SQL Server a context?',
          picture: '<p>You sort your books onto shelves: cooking, travel, history. The shelves are tidy now. But a shelf doesn’t change a single word in a book, and one shelf can hold books in three languages.</p>',
          see: { html: `<pre class="code">-- three schemas, tidy names, and still one model
SELECT  c.Id, u.Name, r.DueAt
FROM    diagnostics.Cases  AS c
JOIN    plant.Units        AS u  ON u.Id = c.UnitId
JOIN    compliance.Reports AS r  ON r.CaseId = c.Id;</pre>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>Schema</th><th>Bounded context</th></tr></thead><tbody>
<tr><td data-label="Question">What does it group?</td><td data-label="Schema">tables, views and procedures</td><td data-label="Bounded context">words, rules and the code that keeps them</td></tr>
<tr><td data-label="Question">What does it promise?</td><td data-label="Schema">names don’t collide, and permissions can be given for the whole group</td><td data-label="Bounded context">every word has one meaning</td></tr>
<tr><td data-label="Question">Does it stop a join to the neighbor?</td><td data-label="Schema">no, only missing permissions do</td><td data-label="Bounded context">by agreement, yes: you ask the neighbor and don’t read its tables</td></tr>
<tr><td data-label="Question">Does it exist without a database?</td><td data-label="Schema">no</td><td data-label="Bounded context">yes, in conversations and in code</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>schema</dfn> such as <code>diagnostics</code> or <code>dbo</code> is a named group of tables. It answers “where is it stored, and who may read it?” A context answers “what does it mean, and who decides?”</p>
<p>Notice the trap in the name, too. A <code>DbContext</code> is a tool for loading and saving. It is a “context” only for EF Core.</p>
<p>The two are related, but <b>not one to one</b>. One context can use several schemas, and one schema such as <code>dbo</code> can hide several contexts. If you come from databases, the lesson <a href="#/strategic/schema-or-context">Schema or bounded context?</a> takes this apart step by step.</p>`
        }
      ],
      critical: `<p>In 1999 one part of the software for the <b>Mars Climate Orbiter</b> wrote values in pound-force seconds, and another part read them as newton seconds. The <a href="https://www.dcs.gla.ac.uk/~johnson/Mars/MCO_report.pdf" target="_blank" rel="noopener">investigation report</a> names this as the root cause, together with several organizational contributing causes. A number crossed a border between two teams, and its meaning didn’t come along.</p>
<p>An explicit border makes you ask at every crossing: “What does this value mean on the other side?” <b>The limit:</b> asking is not answering. There was a written interface specification, and it wasn’t followed. A border needs types that carry the meaning, tests of the interface, and people who check. We can’t claim that DDD would have saved the spacecraft.</p>`,
      dev: [
        'Look for classes with many optional fields, and for an enum called <code>Type</code> or <code>Kind</code>. They often hide two or three contexts.',
        'Start with a project for each context, in one solution and one process. That is a complete border.',
        'Put the name of the context into the namespace, and not into the class: <code>Nexus.Plant.Unit</code>, not <code>PlantUnit</code>.',
        'If two contexts need the same class, share its <b>identity</b> and not its content.',
        'Draw fewer and larger contexts at first. Splitting later is easier than merging.'
      ],
      code: `namespace Nexus.Plant
{
    public readonly record struct UnitId(int Value);

    // a reactor unit: it has an identity and a history
    public sealed class Unit(UnitId id, string name)
    {
        public UnitId Id { get; } = id;
        public string Name { get; } = name;
    }
}

namespace Nexus.Instrumentation
{
    // a unit of measurement: only its values matter
    public sealed record Unit(string Symbol, decimal FactorToSi);

    public sealed record Reading(string SignalTag, decimal Number, Unit Unit)
    {
        public decimal InSi => Number * Unit.FactorToSi;
    }
}

namespace Nexus.Diagnostics
{
    // no Unit here: the case keeps only the identity of the reactor unit
    public sealed record CaseSubject(string CaseId, Nexus.Plant.UnitId AffectedUnit);
}`,
      codeNote: 'One of the units is an entity and the other a value object. Even that differs between contexts. A factor is enough for bar or km/h. A unit such as °C would also need an offset. In a real solution, each namespace is a project of its own.',
      myths: [
        ['“A bounded context is a microservice.”', 'It is a border of meaning. One process can contain ten contexts, and that is a good start.'],
        ['“Two classes with the same name are duplicate code.”', 'They are two ideas. Compare the rules and not the names.'],
        ['“Every context needs its own database.”', 'It needs its own tables, which others don’t write to. A schema in one database can be enough.'],
        ['“We have a schema for each department, so we have bounded contexts.”', 'You have tidy tables. If one query joins all of them and one class is stored in all of them, there is still one model.'],
        ['“We draw the contexts once, at the start.”', 'You will understand the borders better in half a year. That is why it is good when they are cheap to move.']
      ],
      keep: [
        'Inside a context every word has one meaning. Outside, no promises.',
        'Optional fields and a <code>Type</code> flag are signs of two things in one class.',
        'Look for changes in language, in people and in reasons to change.',
        'A project is a border that the compiler guards. Share identities, not classes.',
        'A database schema groups tables. A context groups meanings. They often match, but not one to one.'
      ],
      next: 'context-ownership'
    },
    quiz: [
      { q: 'A class Unit has eight fields, and in each object most are empty. What is most likely?', options: ['The database has lost some of the values', 'Several concepts share one class', 'The class needs a base class and a few interfaces', 'The fields should be public and have a default'], answer: 1, explain: 'If each kind of object uses its own part of the fields, there are several things in one class.' },
      { q: 'Does Plant.Unit next to Instrumentation.Unit violate “don’t repeat yourself”?', options: ['Yes, a name may be used only once', 'Yes, unless they have a common base class', 'No, because DRY is only for methods', 'No, the knowledge differs'], answer: 3, explain: 'DRY is about knowledge. The two classes have different rules and change for different reasons.' },
      { q: 'What is the simplest border in C# that the compiler guards?', options: ['A separate project', 'A comment at the top', 'A region with a clear name', 'A folder with a README file'], answer: 0, explain: 'A project sees only the public parts of projects that it refers to. A folder or a region changes nothing for the compiler.' },
      { q: 'Diagnostics must know which reactor unit a case is about. What does it keep?', options: ['A copy of the whole class Unit', 'A reference to the object of Plant', 'The identity of the unit', 'The location and the start date'], answer: 2, explain: 'The identity is enough to say which one. The details stay with their owner.' },
      { q: 'Which of these speaks against a border?', options: ['A word changes its meaning in the middle', 'Another team decides the rules', 'The data must be right together', 'The rules have other reasons to change'], answer: 2, explain: 'What must be consistent at every moment should stay together, usually even in one aggregate.' },
      { q: 'A team moves its 80 tables from dbo into the schemas plant, alarms and diagnostics. The C# code still has one class Unit for everything. What has it gained?', options: ['Three bounded contexts, one for each schema', 'Three aggregates', 'Tidier tables, and still one model', 'A guarantee that nothing can be joined any more'], answer: 2, explain: 'The class still has three meanings. A schema can protect a border that exists in the model, but it can’t create one.' }
    ]
  });
})();
