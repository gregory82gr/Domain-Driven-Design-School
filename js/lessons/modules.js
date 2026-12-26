/* Lesson: Modules. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;

  W.moFolders = () => W.cases({
    label: 'How is the model divided?',
    cases: {
      kind: ['By kind of class', [['c-rose', 'Entities', '14 classes', 'RootCauseCase, Alarm, Unit, …'], ['c-rose', 'ValueObjects', '31 classes', 'Verdict, SignalTag, TimeWindow, …'], ['c-rose', 'Services', '9 classes', 'CausalRanking, FloodPolicy, …']], 'A change to investigations touches all three folders. And the folders tell you that this is a program with entities. You knew that.'],
      meaning: ['By meaning', [['c-green', 'Investigations', '26 classes', 'RootCauseCase, Hypothesis, Verdict, …'], ['c-green', 'Floods', '15 classes', 'AlarmFlood, FloodPolicy, …'], ['c-green', 'Causality', '13 classes', 'CausalGraph, CausalRanking, …']], 'A change to investigations stays in one folder. And an engineer can read the names of the folders as a table of contents of their own work.']
    }
  });

  W.moTogether = () => W.sides({
    start: 'Five new classes for the software of a satellite. Do they go into the module PowerBudget, or somewhere else?',
    all: 'What changes for the same reason lives together.',
    sides: [['in', 'PowerBudget', 'in PowerBudget'], ['out', 'Another module', 'in another module']],
    items: [
      ['BatteryCharge', 'how full the battery is', 'in', 'The budget can’t be explained without it.'],
      ['SolarPanel', 'how much power it gives in the sun', 'in', 'It is the income of the budget.'],
      ['GroundStation', 'where the satellite can be reached', 'out', 'It belongs to the contacts. If an antenna moves, no budget changes.'],
      ['PowerBudgetPage', 'shows the budget on a screen', 'out', 'It isn’t part of the model at all.'],
      ['ShedLoad', 'the rule for what is switched off first', 'in', 'The people who plan the budget also decide this rule.']]
  });

  DDD.registerPattern({
    id: 'modules', section: 'tactical', kind: 'lesson', category: 'Shaping the model', minutes: 15,
    name: 'Modules',
    tagline: 'Your folders tell a story to everybody who opens the project. Let it be the story of the domain.',
    lesson: {
      why: `<p>A new developer opens the project and sees the folders <code>Entities</code>, <code>ValueObjects</code>, <code>Services</code> and <code>Helpers</code>. She knows now that somebody has read a book about DDD. She doesn’t know that this program is about investigations in a power plant.</p>
<p>Her first task is a small rule about verdicts. She opens nine files in five folders. It isn’t her fault, and none of the nine files is bad.</p>`,
      before: ['aggregate-size', 'domain-services'],
      concepts: [
        {
          title: 'Folders that tell a story',
          picture: '<p>In your kitchen, the coffee, the filter and the cups are in one place. You could also sort everything by material: all metal here, all paper there. It would look very tidy, and nobody could make coffee.</p>',
          guide: {
            see: 'One model with 54 classes, divided in two ways.',
            play: ['Look at both. In which folder would you search for the rule about verdicts?', 'Cover the names of the classes. From which version do you still learn what the program is about?'],
            keep: 'Divide by what the classes are about, and not by what kind of class they are.'
          },
          see: { widget: 'moFolders' },
          name: `<p>A <dfn>module</dfn> is a part of the model with a name of its own. In C#, it is a <b>namespace</b>, or a whole project if the border has to be stronger. For Evans, modules are a part of the model and not only a way to tidy up: their names belong to the <b>ubiquitous language</b>.</p>`
        },
        {
          title: 'What belongs together?',
          picture: '<p>You don’t put the first aid kit in five drawers because it contains five kinds of things.</p>',
          guide: {
            see: 'Five new classes in the software of a satellite.',
            play: ['For each one ask: “If the rules of the power budget change, does this class change too?”'],
            keep: 'Inside a module, the classes need each other. Between modules, there are few connections.'
          },
          see: { widget: 'moTogether' },
          name: `<p>These are the old rules of <dfn>high cohesion</dfn> and <dfn>low coupling</dfn>. DDD adds that you look for them in the <b>ideas</b>, and not only in the code: can you think about one module without thinking about all the others?</p>`
        },
        {
          title: 'Module, context or project?',
          picture: '<p>A country, a city and a street are all “places”. If somebody asks where you live, it matters which one they mean.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>What it is</th><th>How many</th></tr></thead><tbody>
<tr><th>Bounded context</th><td data-label="What it is">a border of <b>meaning</b>: outside, the same word may mean something else</td><td data-label="How many">one for each model</td></tr>
<tr><th>Module</th><td data-label="What it is">a <b>chapter</b> inside one model: all chapters use the words in the same sense</td><td data-label="How many">several in a context</td></tr>
<tr><th>Aggregate</th><td data-label="What it is">a border of <b>rules</b>: right together after each save</td><td data-label="How many">one or more in a module</td></tr>
<tr><th>Project (.csproj)</th><td data-label="What it is">a unit for the <b>compiler</b></td><td data-label="How many">as many as you need borders that the compiler guards</td></tr>
</tbody></table></div>` },
          name: `<p>In a <a href="#/technical/modular-monolith">modular monolith</a>, people use the same word for something larger: there, one module usually holds a whole bounded context. So when a colleague says “module”, ask which one they mean.</p>`
        },
        {
          title: 'When the name no longer fits',
          picture: '<p>The drawer once was for batteries. Now it holds batteries, candles, keys and a passport, and everybody calls it “the drawer”.</p>',
          see: { html: `<ol class="mq-steps"><li>The module <b>Floods</b> gets a class for single alarms, because “it is almost the same”.</li><li>Later it gets one for sensors that are being repaired.</li><li class="warn">Somebody renames it to <b>Common</b>. Now everything fits, and the name says nothing.</li><li class="ok">Somebody asks an operator. “Alarms, and what we do with them: that is one job. The sensors belong to maintenance.” Two modules, two honest names.</li></ol>` },
          name: `<p>Names such as <code>Common</code>, <code>Shared</code>, <code>Utils</code> and <code>Core</code> are a sign that a decision was postponed. Moving a class to another namespace is cheap in C#. Do it when your understanding changes, not once in five years.</p>`
        }
      ],
      critical: `<p>In critical software, somebody has to answer: “What can this change affect?” If a module holds one subject and has few connections, the answer is short, and so is the list of what must be examined and tested again. It also helps to give each module to people who know its subject: the power budget to the engineers for power.</p>
<p><b>The limit:</b> a namespace separates ideas, not failures. All modules share the memory and the process, so an endless loop in one stops all of them. Where a standard asks for separation between parts of different criticality, it has to come from the operating system or the hardware, and it has to be shown.</p>`,
      dev: [
        'Read your namespaces aloud to an expert. If they ask “what is a Manager?”, you have work to do.',
        'Put the aggregate, its value objects, its events and its repository interface into the same module.',
        'Use <code>internal</code> and a project of its own when a border must hold. A namespace is only an agreement.',
        'Watch circles: if A needs B and B needs A, they are one module, or a third idea is missing.',
        'With five classes you need no modules. Begin when you have to scroll.'
      ],
      code: `namespace Satellite.PowerBudget
{
    public readonly record struct Watts(decimal Value);

    public sealed record Consumer(string Name, Watts Needs, bool CanWait);

    /// <summary>What is switched off first when there isn't enough power.</summary>
    public static class LoadShedding
    {
        public static IReadOnlyList<Consumer> SwitchOff(IEnumerable<Consumer> running, Watts missing)
        {
            var off = new List<Consumer>();
            foreach (var consumer in running.Where(c => c.CanWait).OrderByDescending(c => c.Needs.Value))
            {
                if (off.Sum(c => c.Needs.Value) >= missing.Value) break;
                off.Add(consumer);
            }
            return off;
        }
    }
}

namespace Satellite.Contacts
{
    public sealed record GroundStation(string Name);
    public sealed record Pass(GroundStation Station, DateTimeOffset From, DateTimeOffset To);
}`,
      codeNote: 'You see from the namespaces that this program is about power and contacts. No folder says <code>Services</code>.',
      myths: [
        ['“Folders are a matter of taste.”', 'They decide how many places you have to open for one change, and what a new colleague learns on the first day.'],
        ['“One module for each aggregate.”', 'Sometimes. Often two or three aggregates tell one story together.'],
        ['“A module is a small bounded context.”', 'Between modules, a word keeps its meaning. Between contexts, it may change.'],
        ['“Common is a good place for things that everybody needs.”', 'It becomes the place on which everything depends. Give the thing its real name and its own home.']
      ],
      keep: [
        'Modules are chapters of the model, and their names belong to the language.',
        'Divide by meaning, not by kind of class.',
        'What changes for the same reason lives together.',
        'Rename and move when your understanding changes.'
      ],
      next: 'supple-design'
    },
    quiz: [
      { q: 'Which list of namespaces follows DDD best?', options: ['Entities, Services, Repositories', 'Investigations, Floods, Causality', 'Data, Logic, Helpers', 'Common, Core, Utils'], answer: 1, explain: 'An expert recognizes the first three as their work. The others describe kinds of code.' },
      { q: 'What is the difference between a module and a bounded context?', options: ['A module is always a project in C#', 'A context is smaller than a module', 'Words keep their sense between modules', 'There is none, both are only namespaces in C#'], answer: 2, explain: 'A module is a chapter of one model. A context is the border of the model itself.' },
      { q: 'A module is called “Common”, and 40 classes use it. What does it show?', options: ['A decision about meaning was postponed', 'The code is well shared', 'The module has become the core domain of the system', 'A project file is missing'], answer: 0, explain: 'The name says nothing about the domain. Look for the real subjects inside it.' },
      { q: 'Modules A and B need each other in both directions. What do you do first?', options: ['Add an interface to both of them', 'Move both of them into a module called Common', 'Ignore it, because C# allows it', 'Ask if they are really one idea'], answer: 3, explain: 'The circle is a hint about the model. A technical trick would only hide it.' },
      { q: 'Does a namespace protect a critical part from failures in another one?', options: ['Yes, if all of its classes are internal', 'No, both run in the same process', 'Yes, if the program runs on .NET 10 or later', 'Only with an architecture test'], answer: 1, explain: 'It separates ideas. Separation of failures needs processes, an operating system or hardware.' }
    ]
  });
})();
