/* Lesson: Large-scale structure. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.lsLayers = () => W.sides({
    start: 'Seven parts of the software around a power plant. Which responsibility does each one have?',
    all: 'Each part has one place, and it only needs what lies in its own layer or below.',
    sides: [['pol', 'Policy', 'policy'], ['dec', 'Decision support', 'decision support'], ['op', 'Operations', 'operations'], ['cap', 'Capability', 'capability']],
    items: [
      ['Pumps, valves and how they are connected', '', 'cap', 'What the plant has and can do. It changes rarely.'],
      ['The alarms of today', '', 'op', 'What is happening right now.'],
      ['The ranking of possible causes', '', 'dec', 'It thinks about what happens and suggests something.'],
      ['“Every incident is reported within 30 days”', 'as an example of a rule', 'pol', 'A rule or a goal that stands above the daily work.'],
      ['The case RCA-1 with its evidence', '', 'dec', 'It prepares a judgment about what has happened.'],
      ['Maintenance work that is going on', '', 'op', 'It happens now, and it uses the pumps.'],
      ['“Safety comes before production”', '', 'pol', 'It limits what the layers below may suggest.']]
  });

  W.lsFour = () => W.cases({
    label: 'Four kinds of structure',
    cases: {
      metaphor: ['System metaphor', [['c-violet', 'The picture', null, 'a desktop with folders and a bin'], ['c-blue', 'It helps', null, 'everybody guesses correctly how a new part will behave']], 'One comparison for the whole system. Be careful: a comparison also suggests things that aren’t true. Drop it when it gets in the way.'],
      layers: ['Responsibility layers', [['c-violet', 'The picture', null, 'policy, decision support, operations, capability'], ['c-blue', 'It helps', null, 'each part has one place, and references only point down']], 'For systems in which some things change every second and others every ten years.'],
      knowledge: ['Knowledge level', [['c-violet', 'The picture', null, 'objects that describe how other objects may behave'], ['c-blue', 'It helps', null, 'experts change rules without a new version of the program']], 'For systems in which the rules themselves are data: kinds of accounts, kinds of inspections.'],
      plug: ['Pluggable components', [['c-violet', 'The picture', null, 'a socket with an exact description, and many devices'], ['c-blue', 'It helps', null, 'several teams or vendors can exchange their parts']], 'For mature models with several applications in one field. It is the most demanding of the four, and rarely the first step.']
    }
  });

  W.lsOrder = () => story({
    label: 'When does the structure come?', start: 'Year 1',
    runs: {
      early: ['On the first day', [
        ['An architect draws seven layers for a system that doesn’t exist yet.', null, '7 layers', 'everybody nods'],
        ['The first real use case needs three of them. The other four pass data on.', 'warn', '7 layers', 'much empty code'],
        ['The model learns something new that doesn’t fit the drawing. The team hides it in a “helper”.', 'bad', '7 layers', 'works against the drawing']]],
      grow: ['When it is needed', [
        ['The team builds the first context without a large structure.', 'ok', 'none', 'few parts, easy to see'],
        ['There are 20 modules now, and new people get lost. Four responsibilities have become visible.', null, '4 layers', 'the drawing says what is already there'],
        ['One module fits nowhere. The team moves the line, and not the module.', 'ok', '4 layers, changed once', 'the structure serves the model']]]
    },
    cards: now => [card('c-violet', 'Structure', null, h('span', null, now ? now[0] : '?')), card('c-blue', 'The team', null, h('span', null, now ? now[1] : 'begins'))]
  });

  DDD.registerPattern({
    id: 'large-scale-structure', section: 'strategic', kind: 'lesson', category: 'The system as a whole', minutes: 20,
    name: 'Large-scale structure',
    tagline: 'Forty modules, each of them clear, and nobody sees the whole. A few simple rules can give the system a shape.',
    lesson: {
      why: `<p>Each module of the system is well made. Each has a good name and clear rules. A new engineer reads for two weeks and then asks: “And how does it all fit together?” Everybody draws another picture on the whiteboard.</p>
<p>The context map shows the borders and the relationships. Sometimes a large system needs something more: an idea that runs through <b>all</b> parts and tells you where a new one belongs. Evans calls it a <b>large-scale structure</b>.</p>
<p>It is the part of DDD that you need least often. Know it, and use it late.</p>`,
      before: ['context-map', 'distillation'],
      concepts: [
        {
          title: 'Layers of responsibility',
          picture: '<p>On a ship there are the ship itself, the daily work on deck, the navigator who thinks ahead, and the orders of the shipping company. The orders change once a year, the work on deck every minute. Nobody has to explain to a sailor which of the four a new task belongs to.</p>',
          guide: {
            see: 'Seven parts from the software around a power plant, and four responsibilities.',
            play: ['For each part ask: “Is it what we <b>have</b>, what <b>happens</b>, what we <b>conclude</b>, or what we <b>want</b>?”'],
            keep: 'A layer refers only to the layers below it, and the things inside one layer change at a similar pace.'
          },
          see: { widget: 'lsLayers' },
          name: `<p><dfn>Responsibility layers</dfn> divide the <b>domain</b>, and not the technology. Don’t confuse them with the layers of an architecture (user interface, application, model, infrastructure). Those exist inside each context. These four go through the whole system.</p>
<p>The names are examples. Yours come from your domain.</p>`
        },
        {
          title: 'Four kinds of structure',
          picture: '<p>A city can be organized by a river, by a grid of streets or by rings around an old center. Each helps you to find your way, and none is right for every city.</p>',
          guide: {
            see: 'The four structures that Evans describes.',
            play: ['Look at all four, and find one in a system that you know.'],
            keep: 'One is enough. A system with three large structures has none.'
          },
          see: { widget: 'lsFour' },
          name: `<p>A <dfn>system metaphor</dfn>, <dfn>responsibility layers</dfn>, a <dfn>knowledge level</dfn> and a <dfn>pluggable component framework</dfn>. They answer different needs: a common picture, a place for each part, rules that can be changed, and parts that can be exchanged.</p>`
        },
        {
          title: 'Rules about rules',
          picture: '<p>In a board game there are the pieces and the instructions. If you change a sentence in the instructions, the same pieces play another game.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Knowledge level</th><th>Operations level</th></tr></thead><tbody>
<tr><th>Bank</th><td data-label="Knowledge level">kind of account: limit, notice period, who has to sign</td><td data-label="Operations level">the account of Mrs. Berg</td></tr>
<tr><th>Power plant</th><td data-label="Knowledge level">kind of inspection: what is checked, how often, by whom</td><td data-label="Operations level">the inspection of pump RCP-1B in June</td></tr>
<tr><th>Satellite</th><td data-label="Knowledge level">kind of command: who approves it, in which mode it is allowed</td><td data-label="Operations level">“heater off” in today’s plan</td></tr>
<tr><th>Who changes it</th><td data-label="Knowledge level">a few experts, rarely and with care</td><td data-label="Operations level">everybody, all day</td></tr>
</tbody></table></div>` },
          name: `<p>On a <dfn>knowledge level</dfn>, objects describe how other objects may behave. It is worth it if there are really many kinds and they change. For three kinds that have been the same for ten years, an <code>enum</code> is the better answer.</p>`
        },
        {
          title: 'Let it grow',
          picture: '<p>In some parks, the paths were paved only after a year, where people had walked. They are still used today.</p>',
          guide: {
            see: 'Two teams and the same system.',
            play: ['Follow both. In which one does the model have to give way?'],
            keep: 'A structure that doesn’t fit is worse than none.'
          },
          see: { widget: 'lsOrder' },
          name: `<p>Evans calls this <dfn>evolving order</dfn>: the structure grows and changes with the system, and it never dictates the details. If you can’t explain a real need for it in one sentence, wait.</p>`
        }
      ],
      critical: `<p>A clear direction of the references helps when somebody asks what a change can affect. If operations never refer to decision support, a new ranking of causes can’t change how alarms are received. And a knowledge level makes rules such as “who approves which command” readable for people who don’t read C#.</p>
<p><b>The limit:</b> rules that are data are easy to change, and that is also the danger. In a critical system, a new limit in a table deserves the same review, test and approval as a new line of code. And layers in the model aren’t independent levels of protection. In nuclear safety, “defense in depth” means real, separate barriers. Four namespaces are something else.</p>`,
      dev: [
        'First ask if the context map is enough. Usually it is.',
        'Write the structure down in five sentences. If you need ten pages, nobody will follow it.',
        'Let a test guard the direction of the references, as in <a href="#/technical/solution-structure">Layers, ports and adapters</a>.',
        'Give changes on the knowledge level a version, a date and a signature.',
        'Move the lines when the model tells you to. The structure serves it, and not the other way round.'
      ],
      code: `// Knowledge level: what kinds of commands exist, and what holds for them. Experts maintain it.
public sealed record CommandKind(string Name, int ApprovalsNeeded, bool AllowedInSafeMode);

// Operations level: one command in today's plan
public sealed class PlannedCommand(CommandKind kind)
{
    private readonly HashSet<string> _approvedBy = [];

    public CommandKind Kind { get; } = kind;
    public void ApproveBy(string engineer) => _approvedBy.Add(engineer);        // the same person counts once

    public bool MayBeSent(bool satelliteIsInSafeMode) =>
        _approvedBy.Count >= Kind.ApprovalsNeeded
        && (!satelliteIsInSafeMode || Kind.AllowedInSafeMode);
}

public static class Example
{
    public static readonly CommandKind HeaterOn = new("Heater on", ApprovalsNeeded: 1, AllowedInSafeMode: true);
    public static readonly CommandKind FireThruster = new("Fire thruster", ApprovalsNeeded: 2, AllowedInSafeMode: false);
}`,
      codeNote: 'A new kind of command needs no new class, only a new description. The rule about how a description is used stays in code, with tests. The example is invented.',
      myths: [
        ['“A large system needs a large-scale structure.”', 'It needs clear borders first. Many large systems work well with a context map and nothing else.'],
        ['“These are the layers of the architecture.”', 'Those divide technology. Responsibility layers divide the domain.'],
        ['“If the rules are data, the business can do everything alone.”', 'They can change values. Somebody still has to think through and test what the values mean together.'],
        ['“Once decided, the structure is fixed.”', 'Then it slowly becomes a corset. It should change with your understanding.']
      ],
      keep: [
        'A large-scale structure tells you where each part of the system belongs.',
        'Responsibility layers: what we have, what happens, what we conclude, what we want.',
        'A knowledge level describes the behavior of other objects.',
        'Late, small and changeable. If in doubt, none.'
      ],
      next: 'value-objects'
    },
    quiz: [
      { q: 'What do responsibility layers divide?', options: ['The program into interface, model and database', 'The domain by responsibility', 'The teams by location', 'The servers by load and importance'], answer: 1, explain: 'Policy, decision support, operations and capability are parts of the domain. The technical layers are another subject.' },
      { q: 'What is on the knowledge level?', options: ['Descriptions of how other objects may behave', 'The documentation of the system', 'What the users have learned in their training', 'The core domain'], answer: 0, explain: 'For example a kind of account with its limits. The account of a certain person belongs to the operations level.' },
      { q: 'When do you introduce a large-scale structure?', options: ['On the first day, before the code', 'Before you draw the context map', 'As soon as a second team joins the project', 'When people get lost and a shape shows'], answer: 3, explain: 'Early structures are guesses. Later they describe what is already there.' },
      { q: 'A new module doesn’t fit into any layer. What do you do first?', options: ['Put it into a layer called “Other”', 'Forbid the module', 'Ask if the lines between the layers are right', 'Divide it into four parts'], answer: 2, explain: 'The structure serves the model. A part that fits nowhere can be a hint that the structure has to change.' },
      { q: 'A limit is stored as data on the knowledge level of a critical system. Who may change it?', options: ['Everybody, because it isn’t code', 'Few people, reviewed like code', 'Nobody, it is fixed forever', 'Only the database administrator'], answer: 1, explain: 'It has the same effect as a change in the code, so it deserves the same care.' }
    ]
  });
})();
