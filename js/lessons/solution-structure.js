/* Lesson: Layers, ports and adapters. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  const NAMES = { screen: 'Screens', app: 'Application', model: 'Model', db: 'Database' };
  W.ssChange = () => {
    /* deps[x] = who uses x, for the two arrangements */
    const USERS = { down: { screen: [], app: ['screen'], model: ['app', 'screen'], db: ['model', 'app', 'screen'] }, in: { screen: [], app: ['screen'], model: ['app', 'db', 'screen'], db: [] } };
    let way = 'down', hit = null;
    const pick = choice('Arrangement', [['down', 'Model uses the database'], ['in', 'Database uses the model']], k => { way = k; hit = null; show(); });
    const view = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      pick.mark(way);
      const felt = hit ? USERS[way][hit] : [];
      view.replaceChildren(...Object.keys(NAMES).map(k => card(k === hit ? 'c-rose' : felt.includes(k) ? 'c-amber' : 'c-green', NAMES[k], null,
        h('span', null, k === hit ? 'changes' : felt.includes(k) ? 'must be built and tested again' : hit ? 'feels nothing' : 'quiet'), btn('Change this', () => { hit = k; show(); }))));
      out.textContent = !hit ? 'Press “Change this” on a part, and see who feels it.'
        : hit === 'db' ? (way === 'down' ? 'A new database, and everything above it moves, including the rules about verdicts.' : 'A new database, and nobody else notices. The rules of the business don’t depend on it.')
        : hit === 'model' ? 'If the rules change, the others have to follow. That is right: they exist for the sake of the rules.'
        : felt.length ? 'Only the parts above feel it.' : 'It is at the outside. Change it as often as you like.';
    }
    show();
    return widget(pick.el, view, out);
  };

  W.ssWhere = () => W.sides({
    start: 'Seven classes look for their project.',
    all: 'The model got what an expert would discuss, and nothing else.',
    sides: [['model', 'Model', 'the model'], ['app', 'Application', 'the application'], ['infra', 'Infrastructure', 'the infrastructure']],
    items: [
      ['RootCauseCase', '', 'model', 'Rules and words of the engineers.'],
      ['ICaseRepository', 'the interface', 'model', 'The model says what it needs. Some teams put it into the application. Both are fine, as long as it isn’t next to the database.'],
      ['CasesInDatabase', 'the class with EF Core', 'infra', 'It fulfills the wish of the model with a certain technology.'],
      ['CloseCaseHandler', 'load, ask, save, tell', 'app', 'The steps of a use case.'],
      ['SmtpMailer', '', 'infra', 'Talks to a server.'],
      ['ConfidenceScore', '', 'model', 'A value with a rule.'],
      ['CaseMapping', 'tables and columns', 'infra', 'Knowledge about the storage.']]
  });

  const rings = {
    w: 480, h: 330, title: 'References point to the model',
    svg: box('web', 20, 20, 200, 56, 'c-amber', 'Nexus.Web', 'screens, requests') + box('db', 260, 20, 200, 56, 'c-violet', 'Nexus.Storage', 'EF Core') +
      box('app', 20, 140, 200, 56, 'c-blue', 'Application', 'use cases') + box('model', 140, 250, 200, 60, 'c-green', 'Nexus.Diagnostics', 'the model: only .NET') +
      arrow(120, 76, 120, 138) + arrow(140, 196, 200, 248) + arrow(360, 76, 300, 248) + T(376, 170, 'implements', { cls: 'fsm' }) + T(376, 186, 'its interface', { cls: 'fsm' }),
    parts: {
      web: ['Web', 'Also the <b>composition root</b>: here the program decides that <code>ICaseRepository</code> means <code>CasesInDatabase</code>.'],
      db: ['Storage', 'It refers to the model, because it has to know the interface and the classes that it stores.'],
      app: ['Application', 'A project of its own or a folder in the model project. In NEXUS-1 it is <code>DiagnosticsDesk</code>, next to the model.'],
      model: ['Model', 'No arrow leaves this box. Look into the project file: there is nothing to refer to.']
    },
    caption: 'An arrow means “refers to”. Tap a project.'
  };

  DDD.registerPattern({
    id: 'solution-structure', section: 'technical', kind: 'lesson', category: 'Architecture', minutes: 15,
    name: 'Layers, ports and adapters',
    tagline: 'Turn one arrow around, and your model becomes independent of the database, the web and every framework.',
    lesson: {
      why: `<p>The team wants to change from one database to another. It is a technical matter, the experts don’t even need to know. After a week, the tests for verdicts are red. The class with the rules inherits from <code>DbRow</code>, and the new database has no <code>DbRow</code>.</p>
<p>Which project refers to which one is decided in the first five minutes, and it stays for ten years. This lesson is about these five minutes.</p>`,
      before: ['root-cause-case', 'domain-services'],
      concepts: [
        {
          title: 'Follow the arrow',
          picture: '<p>If your house stands on the neighbor’s cellar, you will notice when they renovate. Better to stand on your own ground and let the garage lean against your house.</p>',
          guide: {
            see: 'Four parts of a system in two arrangements.',
            play: ['Stay with <b>Model uses the database</b> and change the database.', 'Switch to <b>Database uses the model</b> and do the same.'],
            keep: 'Whoever refers to something feels its changes. So let the part that changes for bad reasons refer to the part that matters.'
          },
          see: { widget: 'ssChange' },
          name: `<p>A <dfn>dependency</dfn> is a reference in the code: A can’t be built without B. In the classic layers, everything finally stands on the database. If you turn the last arrow around, the model stands at the bottom, on its own.</p>
<p>In OOD this is the <b>D</b> of SOLID, the <dfn>dependency inversion principle</dfn>. DDD tells you <b>which</b> part deserves to be protected: the model of your core domain.</p>`
        },
        {
          title: 'How can the model save anything?',
          picture: '<p>A wall socket doesn’t know which lamp you will plug in. It only defines the shape of the plug, and every lamp has to fit.</p>',
          see: { figure: rings },
          name: `<p>The model defines an <b>interface</b> with its own words: <code>ICaseRepository.Find(id)</code>. The database project implements it. At run time the call goes from the model to the database, and in the code the arrow points the other way.</p>
<p>These interfaces are called <dfn>ports</dfn>, and their implementations <dfn>adapters</dfn>. The whole arrangement is known as <b>hexagonal</b>, <b>onion</b> or <b>clean architecture</b>. The drawings differ, and the rule is the same: references point to the model. The <a href="#/technical/architecture-styles">next lesson</a> tells where they come from, and what vertical slices are.</p>`
        },
        {
          title: 'What belongs where?',
          picture: '<p>In a theater there are the play, the director and the stage technology. If the light bulb breaks, nobody rewrites the play.</p>',
          guide: {
            see: 'Seven classes and three places.',
            play: ['Decide for each one. Ask: “Would an expert want to discuss it?” Then: “Does it name a certain technology?”'],
            keep: 'Interface and implementation live in different projects. That is the trick.'
          },
          see: { widget: 'ssWhere' },
          name: `<p>You don’t need four projects for each context. A good start is two: one for model and use cases, one for infrastructure. Divide further when a reason appears, and not because of a drawing.</p>`
        },
        {
          title: 'Let the compiler and a test guard it',
          picture: '<p>“Please keep the door closed” works until the first hot day. A door that closes by itself always works.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Guard</th><th>What it notices</th><th>What it doesn’t notice</th></tr></thead><tbody>
<tr><td data-label="Guard">Folders and good intentions</td><td data-label="Notices">nothing</td><td data-label="Doesn’t notice">everything</td></tr>
<tr><td data-label="Guard">Separate projects</td><td data-label="Notices">code that uses something without a reference</td><td data-label="Doesn’t notice">a reference that somebody adds with one click</td></tr>
<tr><td data-label="Guard">Architecture test</td><td data-label="Notices">a new reference, with an explanation</td><td data-label="Doesn’t notice">bad names and rules in the wrong place</td></tr>
<tr><td data-label="Guard">Review by a person</td><td data-label="Notices">bad names and rules in the wrong place</td><td data-label="Doesn’t notice">whatever happens on a stressful Friday</td></tr>
</tbody></table></div>` },
          name: `<p>An <dfn>architecture test</dfn> checks the shape of your program. Ten lines with reflection are enough: “This assembly refers to nothing except .NET.” Sprint 6 contains one.</p>`
        }
      ],
      critical: `<p>Critical software often has to be certified or examined, and each change costs a new examination. If the part with the rules is free of frameworks, it is smaller, and it changes only when the rules change. Partitioning is an old principle in this field: keep the critical part small and separate from the rest.</p>
<p><b>The limit:</b> separate projects separate the <b>source code</b> and not the execution. Everything still runs in one process, with one memory. An error in the web part can stop the model as well. Real partitioning in the sense of safety standards needs separation at run time, with proof that one part can’t disturb the other.</p>`,
      dev: [
        'Open the project file of your model. It should be almost empty.',
        'Put the interface next to whoever <b>needs</b> it, and not next to whoever implements it.',
        'One place connects everything, usually <code>Program.cs</code>. Nowhere else should <code>new CasesInDatabase</code> appear.',
        'Logging, JSON attributes and validation libraries are dependencies too. Think twice before the model gets one.',
        'Don’t create an interface for each class. You need one where an arrow has to be turned around.'
      ],
      code: `using System.Reflection;

public static class ArchitectureCheck
{
    /// <summary>What this assembly uses besides .NET itself and the allowed ones. It should be empty for a model.</summary>
    public static IReadOnlyList<string> Surprises(Assembly model, params string[] allowed) =>
        [.. model.GetReferencedAssemblies()
            .Select(a => a.Name!)
            .Where(name => !name.StartsWith("System") && name != "netstandard" && !allowed.Contains(name))
            .Order()];
}

// In a test project:
//   Assert.Empty(ArchitectureCheck.Surprises(typeof(RootCauseCase).Assembly, "Nexus.Kernel"));`,
      codeNote: 'It finds only references that are really used, because the compiler leaves out the others. There are libraries for this, but it is good to see how little is needed.',
      myths: [
        ['“Clean architecture needs four projects.”', 'It needs one rule: references point to the model. Two projects can fulfill it, and ten can break it.'],
        ['“We will never change the database.”', 'Perhaps. But you run the tests of the model every day, and without a database they take milliseconds.'],
        ['“Dependency injection means that we have no dependencies.”', 'It decides <b>who creates</b> an object. If your model needs <code>IConfiguration</code>, it depends on a framework, injected or not.'],
        ['“Architecture and DDD are the same.”', 'You can have clean arrows around an empty model, and a rich model in one single project.']
      ],
      keep: [
        'References point to the model, and none point away from it.',
        'The model defines interfaces, and the infrastructure implements them.',
        'Start with two projects and divide when there is a reason.',
        'Let the compiler and a small test guard the borders.'
      ],
      next: 'architecture-styles'
    },
    quiz: [
      { q: 'Project A has a reference to project B. Who feels a change in the other one?', options: ['B feels changes in A, and A feels none', 'A feels changes in B', 'Both feel each change of the other one', 'Nobody, because they are separate projects'], answer: 1, explain: 'A can’t be built without B. That is why the model shouldn’t refer to the database.' },
      { q: 'The model needs to load cases but must not know EF Core. How?', options: ['It defines an interface that the storage implements', 'It uses reflection to find the class that belongs to the storage', 'It asks the web layer to load the case', 'It gets a static DbContext'], answer: 0, explain: 'The wish is in the model and its fulfillment in the infrastructure. So the arrow points to the model.' },
      { q: 'Where does the mapping from classes to tables belong?', options: ['In attributes on the model classes', 'In the application service that saves', 'In the project for storage', 'In the shared kernel of all contexts'], answer: 2, explain: 'It is knowledge about the storage. The model works without it.' },
      { q: 'What does an architecture test check?', options: ['How fast the program is', 'If the users like the design', 'If the rules of the business are implemented correctly', 'Which parts refer to which others'], answer: 3, explain: 'It guards the shape. Whether the rules are right is a matter for other tests and for the experts.' },
      { q: 'Your context has 8 classes. What is a reasonable start?', options: ['Two projects: model with use cases, and infrastructure', 'Seven projects, one for each layer', 'One project for each class', 'One project for everything, with the database as its center'], answer: 0, explain: 'It keeps the most important arrow right with little effort. More can follow later.' }
    ]
  });
})();
