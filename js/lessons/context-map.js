/* Lesson: Context maps. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  const nexus = {
    w: 480, h: 360, title: 'Context map of NEXUS-1',
    svg: box('plant', 20, 20, 190, 56, 'c-blue', 'Plant', 'which units exist') + box('inst', 270, 20, 190, 56, 'c-blue', 'Instrumentation', 'signals and readings') +
      box('alarm', 270, 130, 190, 56, 'c-amber', 'Alarms', 'the life of an alarm') + box('rc', 20, 150, 190, 66, 'c-green', 'Diagnostics', 'hypotheses, verdicts') +
      box('ia', 20, 290, 190, 56, 'c-violet', 'Incident Analysis', 'damage, actions') + box('comp', 270, 290, 190, 56, 'c-violet', 'Compliance', 'deadlines, reports') +
      arrow(365, 76, 365, 128) + arrow(115, 76, 115, 148) + arrow(268, 162, 212, 176) + arrow(115, 216, 115, 288) + arrow(200, 216, 290, 288) +
      T(376, 108, 'SignalTag', { cls: 'fsm', a: 'start' }) + T(126, 116, 'UnitId', { cls: 'fsm', a: 'start' }) + T(240, 150, 'alarms', { cls: 'fsm' }) + T(106, 258, 'verdict', { cls: 'fsm', a: 'end' }) + T(268, 254, 'case closed', { cls: 'fsm', a: 'start' }),
    parts: {
      plant: ['Plant', 'It decides which units exist. Others keep only the <code>UnitId</code>.'],
      inst: ['Instrumentation', 'It owns the names of the signals. If a tag is renamed, everybody below feels it.'],
      alarm: ['Alarms', 'It is <b>downstream</b> of the signals and <b>upstream</b> of Diagnostics. Most contexts are both.'],
      rc: ['Diagnostics', 'The core. It treats alarms as symptoms and decides about the origin.'],
      ia: ['Incident Analysis', 'It learns the verdict and decides what to repair.'],
      comp: ['Compliance', 'It needs to know that a case was closed, and when. The evidence is not its business.']
    },
    caption: 'An arrow points in the direction in which meaning flows: from upstream to downstream. Tap a context.'
  };

  /* A change in one context: who feels it? */
  const RIPPLE = {
    inst: ['Instrumentation renames a signal', ['Alarms', 'must follow'], ['Diagnostics', 'feels it through the alarms'], ['Compliance', 'feels nothing'], 'The upstream context changed, so the ones below have work to do.'],
    rc: ['Diagnostics changes how it ranks causes', ['Alarms', 'feels nothing'], ['Incident Analysis', 'feels nothing, if the verdict looks the same'], ['Compliance', 'feels nothing'], 'A change inside a border is free, as long as the thing that crosses it stays the same.'],
    verdict: ['Diagnostics changes the form of the verdict', ['Alarms', 'feels nothing: it is upstream'], ['Incident Analysis', 'must follow'], ['Compliance', 'must check its report'], 'What crosses the border is a contract. This change needs a conversation first.'],
    comp: ['Compliance changes its deadline', ['Instrumentation', 'feels nothing'], ['Diagnostics', 'feels nothing'], ['Incident Analysis', 'feels nothing'], 'It is at the end of the map. It may change its own rules at any time.']
  };
  W.cmRipple = () => W.cases({
    label: 'The change',
    cases: Object.fromEntries(Object.entries(RIPPLE).map(([k, [name, a, b, c, text]]) => [k, [name, [a, b, c].map(([who, what]) => [/nothing/.test(what) ? 'c-green' : 'c-rose', who, null, what]), text]]))
  });

  W.cmFlow = () => W.sides({
    start: 'Between two teams: who is upstream, whose decisions must the other one live with?',
    all: 'Twice the data flowed one way and the influence the other. Follow the influence.',
    sides: [['a', 'The first', 'the first one is upstream'], ['b', 'The second', 'the second one is upstream']],
    items: [
      ['Instrumentation and Alarms', 'Alarms uses the names of the signals', 'a', 'If a name changes, Alarms has to follow.'],
      ['NEXUS-1 and the authority', 'we send reports in a form that the authority prescribes', 'b', 'The data flows from us to them. But they decide the form, and we have to follow.'],
      ['Diagnostics and Incident Analysis', 'a verdict is taken over', 'a', 'Diagnostics decides what a verdict is.'],
      ['Our program and the SMS service', 'we send them messages', 'b', 'They decide what their interface looks like. We adapt.']]
  });

  DDD.registerPattern({
    id: 'context-map', section: 'strategic', kind: 'lesson', category: 'Context mapping', minutes: 20,
    name: 'Context maps',
    tagline: 'The contexts are clear. Now show how they depend on each other, and who feels a change, on a single page.',
    lesson: {
      why: `<p>The signal team renames <code>FT-7</code> to <code>FT-007</code>, to make the names neat. It is a small change with a good review. On Monday the alarms are silent, Diagnostics finds no evidence, and three teams search for the error in their own code.</p>
<p>Everybody knew their own context. Nobody had a picture of what lies <b>between</b> them.</p>`,
      before: ['bounded-contexts'],
      concepts: [
        {
          title: 'A map of meaning',
          picture: '<p>A subway map shows neither streets nor distances. It shows where you can change trains, and that is why it fits on one page.</p>',
          guide: {
            see: 'The six contexts that matter most for an investigation. An arrow shows what is handed over.',
            play: ['Tap <b>Alarms</b>. Why does it have two roles?', 'Find the context that nobody depends on.'],
            keep: 'Each arrow carries a word: <code>UnitId</code>, alarms, verdict. If you can’t name what crosses a border, you haven’t understood it yet.'
          },
          see: { figure: nexus },
          name: `<p>A <dfn>context map</dfn> shows the bounded contexts and the relationships between them. It is not a picture of servers or of tables. All six contexts could run in one process, and the map would be the same.</p>
<p>Draw what <b>is</b>, not what you wish. An honest map also shows the place where two teams write to the same table.</p>`
        },
        {
          title: 'Upstream and downstream',
          picture: '<p>If the village up the river throws something into the water, the village below has a problem. The other way round it doesn’t work.</p>',
          guide: {
            see: 'Four pairs. Data crosses each border.',
            play: ['Decide who is <b>upstream</b>. Careful: twice the data flows against the influence.'],
            keep: 'Don’t ask who sends. Ask: “If this one changes its model, must the other one follow?”'
          },
          see: { widget: 'cmFlow' },
          name: `<p>The context whose decisions influence the other one is <dfn>upstream</dfn>. The one that has to live with them is <dfn>downstream</dfn>. The words describe <b>influence</b>, not the direction of the data and not the importance of a team.</p>
<p>It also depends on the concept. A context can be upstream for signals and downstream for units.</p>`
        },
        {
          title: 'Who feels the change?',
          picture: '<p>Before you turn off the water in a house, you look at the plan: which apartments are behind this valve?</p>',
          guide: {
            see: 'Four changes in NEXUS-1. For each one, three contexts that may feel it.',
            play: ['Before you tap a change, guess who feels it. Use the map above.', 'Compare the two changes in <b>Diagnostics</b>. Why does only one of them reach others?'],
            keep: 'Changes inside a context are free. Changes to what crosses the border need a conversation.'
          },
          see: { widget: 'cmRipple' },
          name: `<p>What crosses a border is a <dfn>contract</dfn>, whether somebody wrote it down or not. A rename is harmless inside, and a breaking change outside.</p>
<p>So the map answers the most practical question of all: “Whom do I have to talk to before I change this?”</p>`
        },
        {
          title: 'What is on the line?',
          picture: '<p>Neighbors can share a garden, ask each other for favors, or talk only through lawyers. The fence is the same in all three cases.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Relationship</th><th>In plain words</th><th>In NEXUS-1</th></tr></thead><tbody>
<tr><td data-label="Relationship"><b>Customer/supplier</b></td><td data-label="Plain words">The downstream team may ask for things, and is heard.</td><td data-label="In NEXUS-1">Incident Analysis asks Diagnostics to add the signature date</td></tr>
<tr><td data-label="Relationship"><b>Conformist</b></td><td data-label="Plain words">We take their model as it is.</td><td data-label="In NEXUS-1">the report form of the authority</td></tr>
<tr><td data-label="Relationship"><b>Anti-corruption layer</b></td><td data-label="Plain words">We translate, so that their words stay outside.</td><td data-label="In NEXUS-1">the old alarm system with its numeric codes</td></tr>
<tr><td data-label="Relationship"><b>Shared kernel</b></td><td data-label="Plain words">We own a small piece of code together.</td><td data-label="In NEXUS-1"><code>UnitId</code>, and nothing more</td></tr>
<tr><td data-label="Relationship"><b>Separate ways</b></td><td data-label="Plain words">No connection. It isn’t worth it.</td><td data-label="In NEXUS-1">the cafeteria plan</td></tr>
</tbody></table></div>` },
          name: `<p>These are <b>relationships between teams</b> first, and code second. A shared kernel between teams that don’t talk is a time bomb. Conforming is no shame when the other side is a law or a giant.</p>
<p>The next lesson looks at each of these relationships. For the map it is enough to write the name on the line.</p>`
        }
      ],
      critical: `<p>In Lutz’s study of <a href="https://www.academia.edu/845001/Analyzing_software_requirements_errors_in_safety_critical_embedded_systems" target="_blank" rel="noopener">Voyager and Galileo</a>, the most frequent cause of safety-related <b>interface</b> faults was communication between teams: 93% on Voyager and 72% on Galileo. The faults were not in the difficult algorithms. They were between people who each understood their own part.</p>
<p>A context map puts these places on one page and gives each a name and an owner. <b>The limit:</b> it is a drawing. It doesn’t replace an interface specification with units, ranges, timing and error behavior. It tells you which specifications you need.</p>`,
      dev: [
        'Draw it by hand with both teams in the room. The discussion is worth more than the picture.',
        'Write on every arrow what crosses, in the words of the upstream context.',
        'Mark the painful places: shared tables, copied enums, a team that never answers.',
        'Keep the map in the repository, and look at it when somebody plans a change that crosses a border.',
        'References between projects should follow the map. If they don’t, one of the two is wrong.'
      ],
      code: `// The map as data. A test can compare it with the real project references.
public sealed record Relation(string Upstream, string Downstream, string WhatCrosses);

public sealed class ContextMap(params Relation[] relations)
{
    // Who has to be asked before this context changes what it hands over?
    public IReadOnlyList<string> AffectedBy(string context) =>
        [.. relations.Where(r => r.Upstream == context).Select(r => r.Downstream).Distinct()];

    public bool Allows(string from, string to) =>
        relations.Any(r => r.Downstream == from && r.Upstream == to);

    public static ContextMap Nexus => new(
        new("Plant", "Diagnostics", "UnitId"),
        new("Instrumentation", "Alarms", "SignalTag"),
        new("Alarms", "Diagnostics", "alarms"),
        new("Diagnostics", "IncidentAnalysis", "verdict"),
        new("Diagnostics", "Compliance", "case closed"));
}`,
      codeNote: '<code>Allows("Diagnostics", "Alarms")</code> is true, and the other way round it is false. In sprint 6, a test like this will guard the real projects.',
      myths: [
        ['“The context map is our architecture diagram.”', 'An architecture diagram shows what runs where. The map shows who depends on whose meaning.'],
        ['“Upstream is more important.”', 'It has more influence, not more value. The core of NEXUS-1 is downstream of almost everything.'],
        ['“The arrow follows the data.”', 'It follows the influence. A report goes to the authority, and the rules come from there.'],
        ['“A good map shows everything.”', 'It shows contexts and relationships. If you add classes, nobody will read it.']
      ],
      keep: [
        'A context map shows contexts, relationships, and what crosses each border.',
        'Upstream influences downstream. Data can flow the other way.',
        'Inside a border you change freely. What crosses it is a contract.',
        'Draw what is there, including the ugly places.'
      ],
      next: 'context-relationships'
    },
    quiz: [
      { q: 'What does “upstream” mean on a context map?', options: ['It sends more data than the other', 'It was built first', 'Its decisions influence the other', 'It is the core domain'], answer: 2, explain: 'It is about influence: if it changes its model, the downstream context has to follow.' },
      { q: 'We send reports in a form prescribed by an authority. Who is upstream?', options: ['The authority', 'We are, because we send the data', 'Nobody, it is only a file', 'Both are'], answer: 0, explain: 'The authority decides the form and we follow. Data and influence flow in opposite directions here.' },
      { q: 'Diagnostics changes its internal ranking. The verdict looks the same as before. Who has to follow?', options: ['All downstream contexts', 'Nobody', 'All upstream contexts', 'Only Compliance'], answer: 1, explain: 'Only what crosses the border is a contract. The rest is free.' },
      { q: 'What belongs on an arrow of the map?', options: ['The name of the server that sends it', 'The speed of the connection', 'The number of requests in one hour', 'What crosses the border'], answer: 3, explain: 'For example the verdict, or a UnitId. If you can’t name it, the relationship isn’t clear yet.' },
      { q: 'Two teams write to the same table. What do you do on the map?', options: ['Leave it out, because it is ugly', 'Draw it, because the map shows what is', 'Draw the solution that both teams wish for', 'Replace both with one context'], answer: 1, explain: 'An honest map shows exactly the places that hurt. Only then can you discuss them.' }
    ]
  });
})();
