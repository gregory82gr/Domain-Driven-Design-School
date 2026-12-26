/* Lesson: Distillation of the core domain. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.diSort = () => W.sides({
    start: 'Six parts of a program that plans the orbits of a satellite. What is each one?',
    all: 'Two parts deserve the best people. The rest should be good, and out of the way.',
    sides: [['core', 'Core', 'the core'], ['gen', 'Generic', 'generic'], ['mech', 'Mechanism', 'a cohesive mechanism']],
    items: [
      ['Decide when to avoid a piece of debris', 'fuel against risk', 'core', 'This judgment is why the program exists.'],
      ['Users and permissions', '', 'gen', 'The same in every program. Take a proven product.'],
      ['Solve a system of equations', 'needed for the orbit', 'mech', 'Difficult, but the difficulty is mathematics. Put it behind a small interface.'],
      ['Weigh a maneuver against lost working time', '', 'core', 'Rules that only this team knows.'],
      ['Time zones and calendars', '', 'gen', 'Everybody needs them. Use a library.'],
      ['Find the shortest way in a graph', 'used by the planning', 'mech', 'A known algorithm. The planning should ask what it wants and not see how it is found.']]
  });

  W.diSegregate = () => story({
    label: 'Bringing out the core', start: 'Open the module Diagnostics',
    runs: {
      way: ['Step by step', [
        ['Diagnostics has 70 classes: ranking causes, sending mails, exporting PDFs, walking through graphs.', 'warn', 'somewhere among 70', '70'],
        ['The team writes half a page: “Our core is to rank possible causes so that an engineer can check the best ones first.”', null, 'described in half a page', '70'],
        ['They mark the classes that this sentence needs. There are nine.', null, '9 classes, marked', '70'],
        ['Mail and PDF move to modules of their own. The search in graphs goes behind an interface.', 'ok', '9 classes, marked', '24'],
        ['The nine move into the module Causality, with nothing else in it.', 'ok', '9 classes, alone', '15']]],
      never: ['Without it', [
        ['A new expert for the ranking joins the team. She is the best one you ever had.', null, 'somewhere among 70', '70'],
        ['For three months she repairs the PDF export, because it is in the same module.', 'bad', 'somewhere among 70', '72']]]
    },
    cards: now => [card('c-violet', 'The core', null, h('span', null, now ? now[0] : 'nobody can point at it')), card('c-blue', 'Classes around it', 'in the same module', h('span', { class: 'mq-val' }, now ? now[1] : '70'))]
  });

  DDD.registerPattern({
    id: 'distillation', section: 'strategic', kind: 'lesson', category: 'Language and domain', minutes: 15,
    name: 'Distillation',
    tagline: 'You know what your core domain is. Now make it visible, so that nobody has to dig for it.',
    lesson: {
      why: `<p>In a workshop, everybody agreed: the core of NEXUS-1 is to rank the possible causes of an incident. A year later, a new colleague asks where it is. The answer: “Partly in Diagnostics, some of it in the import, and there is a method in the PDF export that you must not touch.”</p>
<p>To <b>name</b> the core is a decision of one afternoon. To keep it <b>visible</b> is work. Evans calls this work <b>distillation</b>: you separate what is precious from what only surrounds it.</p>`,
      before: ['subdomains'],
      concepts: [
        {
          title: 'Half a page that everybody has read',
          picture: '<p>On the wall of a good kitchen there is one sentence about what this restaurant wants to be. Nobody has read the folder with 80 pages, and everybody knows the sentence.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>A good vision</th><th>Not a vision</th></tr></thead><tbody>
<tr><th>Text</th><td data-label="Good">“NEXUS-1 ranks the possible causes of an incident, with the evidence for each, so that an engineer can check the most likely ones first. It never decides alone.”</td><td data-label="Not a vision">“NEXUS-1 is a modern, scalable platform with microservices and a user-friendly interface.”</td></tr>
<tr><th>Test</th><td data-label="Good">it helps you to say no to a wish</td><td data-label="Not a vision">it would also fit a pizza service</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>domain vision statement</dfn> describes the core domain and the value it brings, on about one page or less. It leaves out what isn’t special. Write it early, and change it when you understand more.</p>
<p>The next step is the <dfn>highlighted core</dfn>: a few pages that describe the most important parts and how they work together, or simply a mark on these classes in the code. A change to them is then a matter for the whole team.</p>`
        },
        {
          title: 'What is only around it?',
          picture: '<p>A heart surgeon needs light, clean instruments and electricity. All of it must be excellent. None of it is surgery.</p>',
          guide: {
            see: 'Six parts of a program for satellites.',
            play: ['First look for what <b>everybody</b> needs. That is generic.', 'Then look for what is difficult, but only as mathematics or as an algorithm.'],
            keep: 'Difficult is not the same as core. An algorithm can be difficult and available in every good library.'
          },
          see: { widget: 'diSort' },
          name: `<p><dfn>Generic subdomains</dfn> go into modules of their own, or you buy them. A <dfn>cohesive mechanism</dfn> is a complicated <b>how</b>, such as a search in a graph. Put it into a small framework with a clear interface. The model then says <b>what</b> it wants.</p>`
        },
        {
          title: 'Bring out the core',
          picture: '<p>A sculptor was asked how he made the lion. He took a stone, he said, and removed everything that didn’t look like a lion.</p>',
          guide: {
            see: 'The module Diagnostics, with 70 classes.',
            play: ['Follow <b>Step by step</b>. When could the team stop and already have won something?', 'Look at the other version. What does it cost?'],
            keep: 'You mostly move the <b>other</b> things. The core itself hardly changes.'
          },
          see: { widget: 'diSegregate' },
          name: `<p>The result is a <dfn>segregated core</dfn>: a module that contains the core and nothing else. Sometimes you have to separate classes that were close neighbors. That hurts for a while, and it is worth it only for the core.</p>`
        },
        {
          title: 'How far do you go?',
          picture: '<p>You can sweep the floor, tidy up or renovate. Each of the three is right on some days.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Step</th><th>Effort</th><th>You win</th></tr></thead><tbody>
<tr><td data-label="Step"><b>Vision statement</b></td><td data-label="Effort">an afternoon</td><td data-label="You win">a common direction</td></tr>
<tr><td data-label="Step"><b>Highlighted core</b></td><td data-label="Effort">a few days</td><td data-label="You win">everybody knows which classes count</td></tr>
<tr><td data-label="Step"><b>Generic parts and mechanisms outside</b></td><td data-label="Effort">bit by bit, with other work</td><td data-label="You win">the model gets lighter</td></tr>
<tr><td data-label="Step"><b>Segregated core</b></td><td data-label="Effort">weeks, with many tests</td><td data-label="You win">the core can be understood on its own</td></tr>
<tr><td data-label="Step"><b>Abstract core</b></td><td data-label="Effort">much, and only in large systems</td><td data-label="You win">the main ideas and how they interact, as interfaces in one module</td></tr>
</tbody></table></div>` },
          name: `<p>An <dfn>abstract core</dfn> makes sense when even the core is so large that nobody sees it as a whole. Most systems never need it. The first two steps need no change in the code at all, so there is no reason to wait with them.</p>`
        }
      ],
      critical: `<p>In a critical project, attention is the scarcest good. The people who really understand orbits, reactor physics or fraud are few. Distillation shows them where to look. In the software around a plant or a satellite, a core of nine classes can be read by a specialist in a day. The same rules among 70 classes can’t.</p>
<p><b>The limit:</b> core means “here we want to be better than others”. It doesn’t mean “here a failure is dangerous”. A generic part such as the clock can be highly critical. So keep two lists, the core for the effort of <b>modeling</b>, and the criticality for the effort of <b>verification</b>, and never save on the second because of the first.</p>`,
      dev: [
        'Write the vision with an expert, and read it to somebody from another department. If they yawn, it is too general.',
        'Mark the core in the code with one simple means, for example a namespace or a comment with a link to the vision.',
        'Look at your last 20 changes: how many were in the core? If there were few, you have an answer to give your manager.',
        'Hide a mechanism behind an interface that uses words of the domain: <code>PathsFrom(fault)</code> and not <code>BreadthFirstSearch</code>.',
        'Buy or take over what is generic, before you write it.'
      ],
      code: `public readonly record struct Component(string Tag);

// The mechanism: knows graphs, and has never heard of an incident.
public sealed class Graph<T>(IEnumerable<(T From, T To)> edges) where T : notnull
{
    private readonly ILookup<T, T> _next = edges.ToLookup(e => e.From, e => e.To);

    public IReadOnlySet<T> ReachableFrom(T start)
    {
        var seen = new HashSet<T> { start };       // a fault also affects the place where it is
        var open = new Queue<T>([start]);
        while (open.TryDequeue(out var at))
            foreach (var next in _next[at])
                if (seen.Add(next)) open.Enqueue(next);
        return seen;
    }
}

// The core: a rule about causes that an engineer can read.
public sealed class CausalModel(Graph<Component> influences)
{
    /// <summary>A component can be the root cause only if every symptom lies on a path that starts at it.</summary>
    public bool CouldExplain(Component suspect, IReadOnlyCollection<Component> symptoms)
    {
        var affected = influences.ReachableFrom(suspect);
        return symptoms.All(affected.Contains);
    }
}`,
      codeNote: 'The queue and the set are gone from the core. What is left is one sentence that you can discuss with an engineer. The rule is simplified for teaching: it assumes a single cause.',
      myths: [
        ['“The core is the most complicated code.”', 'It is what makes the difference for the business. The most complicated code is sometimes a mechanism.'],
        ['“We know our core, so we are done.”', 'Ask three colleagues to point at it in the code. If they point at three places, the work has just begun.'],
        ['“Distillation means a big rewrite.”', 'Half a page of text is the first step. Most of the others are moves of classes with tests.'],
        ['“Everything in our system is core.”', 'Then nothing is. A list with one priority helps nobody.']
      ],
      keep: [
        'Naming the core isn’t enough. It has to be visible.',
        'Begin with half a page and a mark in the code.',
        'Move generic parts and mechanisms away from it.',
        'Core is about effort for the model. Criticality is another list.'
      ],
      next: 'bounded-contexts'
    },
    quiz: [
      { q: 'What does a domain vision statement contain?', options: ['The architecture and the most important technologies', 'The core domain and the value it brings', 'All requirements in short form', 'The schedule of the project'], answer: 1, explain: 'About a page, without everything that isn’t special.' },
      { q: 'A search in a graph is used by the ranking of causes. What is it?', options: ['The core, because it is difficult', 'A supporting subdomain', 'A bounded context', 'A cohesive mechanism'], answer: 3, explain: 'It is a complicated “how”. Behind a small interface, the model only says what it wants.' },
      { q: 'What do you mostly move in order to get a segregated core?', options: ['Everything that isn’t core', 'The core into a new service', 'The database tables of all modules', 'The user interface'], answer: 0, explain: 'You remove what surrounds it. The core itself hardly changes.' },
      { q: 'The system clock is a generic part. Does it need less verification?', options: ['Yes, generic parts are unimportant', 'Yes, because it was bought', 'No, core and criticality are two different lists', 'No, because all generic parts of a system are critical'], answer: 2, explain: 'Generic says that it doesn’t make you special. A wrong clock can still do great harm.' },
      { q: 'Which step gives you something after one afternoon?', options: ['The abstract core with its interfaces', 'The vision statement', 'The segregated core, in its own module', 'A new framework for mechanisms'], answer: 1, explain: 'It needs no change in the code, and it tells everybody where the best work should go.' }
    ]
  });
})();
