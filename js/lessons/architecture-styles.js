/* Lesson: Hexagonal, onion, clean, vertical slices. Who names whom was checked in the articles of the authors (see js/sources.js); keep it that careful. */
(function () {
  const { T, box, arrow, path } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const { says, widget, choice } = DDD.lessonKit;
  const line = (x1, y1, x2, y2) => `<line class="fa fdash" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;

  const family = {
    w: 480, h: 560, title: 'Who built on whom?', sel: 'ddd',
    svg: box('layers', 180, 14, 170, 50, 'c-neutral', 'Layers', 'older than all of these') + box('ddd', 14, 104, 140, 62, 'c-green', 'DDD', 'Eric Evans, 2003') +
      path('M180,40 C110,40 84,60 84,102', { label: 'uses', lx: 92, ly: 52 }) +
      box('hex', 180, 164, 170, 58, 'c-blue', 'Hexagonal', '2005, first drawn in 1994') + box('onion', 180, 264, 170, 58, 'c-blue', 'Onion', 'Jeffrey Palermo, 2008') + arrow(265, 222, 265, 262) +
      box('clean', 180, 364, 170, 58, 'c-blue', 'Clean', 'Robert C. Martin, 2012') + arrow(265, 322, 265, 362) + path('M350,193 C398,220 398,350 352,382') +
      box('dci', 396, 264, 78, 58, 'c-neutral', 'DCI, BCE', 'older') + path('M435,322 C435,380 400,400 352,400') +
      box('slice', 180, 484, 170, 58, 'c-violet', 'Vertical slices', 'Jimmy Bogard, 2018') + path('M180,300 C146,340 146,480 178,506', { dash: 1, label: 'moved away', lx: 104, ly: 440 }) +
      box('cqrs', 396, 484, 78, 58, 'c-neutral', 'CQRS') + arrow(396, 513, 352, 513) +
      line(84, 166, 84, 293) + line(84, 293, 178, 293) + line(84, 193, 178, 193) + T(78, 250, 'fit together', { cls: 'fsm flab', a: 'end' }),
    parts: {
      ddd: ['DDD', 'Evans uses a layered architecture to <b>isolate the domain model</b>. His DDD Reference (2015) adds that hexagonal architecture may serve as well or better.'],
      layers: ['Layers', 'Screens on top, database at the bottom, and each layer uses the ones below. The newer styles are answers to this one.'],
      hex: ['Hexagonal', 'Alistair Cockburn first drew it in 1994, before the DDD book, and published it in 2005. It keeps an application apart from screens and databases. The book about it (2024) calls it and DDD different concepts, and compatible.'],
      onion: ['Onion', 'Palermo puts the domain model in the center and names Cockburn’s hexagon as a relative. In 2013 he wrote that it works well <b>with and without</b> the patterns of DDD.'],
      clean: ['Clean', 'Martin brings together five earlier ideas, among them the hexagon and the onion, under one rule: references point inwards. His article doesn’t mention DDD.'],
      dci: ['DCI, BCE', 'Two of the ideas that Martin names: DCI by James Coplien and Trygve Reenskaug, and BCE by Ivar Jacobson. The fifth is his own “screaming architecture”.'],
      slice: ['Vertical slices', 'Bogard’s team began with an onion and saw its cracks after a few months. They moved to CQRS and then arranged the code by request instead of by layer.'],
      cqrs: ['CQRS', 'Commands that change something and queries that only read go separate ways. For Bogard, it was the step before the slices.']
    },
    caption: 'Solid arrow: used by the one it points to, or named there as a source or a relative. Dashed: a reaction, or two things that fit together without one coming from the other.'
  };

  const rings = {
    w: 480, h: 264, title: 'Every reference points inwards',
    svg: `<g data-k="out"><circle class="fs c-neutral" cx="170" cy="131" r="122"/>${T(170, 36, 'Screens, database', { cls: 'fbold' })}</g>` +
      `<g data-k="app"><circle class="fs c-blue" cx="170" cy="131" r="82"/>${T(170, 78, 'Use cases', { cls: 'fbold' })}</g>` +
      `<g data-k="model"><circle class="fs c-green" cx="170" cy="131" r="42"/>${T(170, 136, 'Model', { cls: 'fbold' })}</g>` +
      arrow(62, 131, 124, 131) + arrow(278, 131, 216, 131) + T(310, 126, 'refers to', { a: 'start' }) + T(310, 144, 'what is inside', { a: 'start' }),
    parts: {
      model: ['Model', 'The rules of the business. Nothing in here knows that there is a database.'],
      app: ['Use cases', 'The steps of an application: load, ask, save, tell. They know the model, and an interface for storage.'],
      out: ['Screens, database', 'Everything that can be exchanged. The class with EF Core implements an interface that was defined further inside.']
    },
    caption: 'The common core of the three styles. The names of the rings differ from author to author.'
  };

  /* One wish at a time in three arrangements: the cells that change are the same, the folders around them are not. */
  DDD.widgets.asWish = () => {
    const COLS = ['Open', 'Evidence', 'Close'], ROWS = ['screen', 'steps', 'rules', 'storage'];
    const WISH = { field: ['One more field for “Close”', (c, r) => c === 2], db: ['Another database', (c, r) => r === 3] };
    const SHAPE = {
      layers: ['Layers', { field: ['4 of 4', 'One small wish, and it goes through all the layers.'], db: ['2 of 4', 'The storage changes, and the rules above it refer to it. So they have to follow, although no rule of the business has changed.'] }],
      inward: ['Hexagonal, onion, clean', { field: ['4 of 4', 'The rules are well protected, but this wish still walks through all four folders.'], db: ['1 of 4', 'Only the storage changes. The rules defined an interface and don’t notice anything. This is what these styles are for.'] }],
      slices: ['Vertical slices', { field: ['1 of 3', 'Everything that belongs to “Close” is in one folder. This is what slices are for.'], db: ['3 of 3', 'Each slice has its own storage code, so each one changes. With few slices this is quick. With a hundred, you will be glad about a common helper.'] }]
    };
    let shape = 'layers', wish = 'field';
    const pickS = choice('Arrangement', Object.entries(SHAPE).map(([k, v]) => [k, v[0]]), k => { shape = k; show(); });
    const pickW = choice('Wish', Object.entries(WISH).map(([k, v]) => [k, v[0]]), k => { wish = k; show(); });
    const pic = h('div', { class: 'fig-wrap' }), out = says();
    function show() {
      pickS.mark(shape); pickW.mark(wish);
      const slices = shape === 'slices', hit = (c, r) => WISH[wish][1](c, r) || (shape === 'layers' && wish === 'db' && r === 2);
      const X = c => 104 + c * 122, Y = r => 46 + r * 54;
      let svg = '';
      if (slices) COLS.forEach((_, c) => { svg += box('', X(c) - 6, 14, 114, 246, 'c-violet', '', null, { dash: 1 }); });
      else ROWS.forEach((_, r) => { svg += box('', 10, Y(r) - 6, 458, 46, 'c-blue', '', null, { dash: 1 }); });
      COLS.forEach((n, c) => { svg += T(X(c) + 51, 34, n, { cls: 'fbold' }); });
      ROWS.forEach((n, r) => { svg += T(50, Y(r) + 22, n, { cls: 'fbold' }); });
      COLS.forEach((_, c) => ROWS.forEach((_, r) => { svg += box('', X(c), Y(r), 102, 34, hit(c, r) ? 'c-rose' : 'c-neutral', hit(c, r) ? 'changes' : '·', null, { rx: 6 }); }));
      const [n, text] = SHAPE[shape][1][wish];
      pic.innerHTML = DDD.figSvg({ w: 480, h: 270, title: `${SHAPE[shape][0]}, ${WISH[wish][0]}: ${n} folders change`, svg });
      out.textContent = `Folders that you open: ${n}. ${text}`;
    }
    show();
    return widget(pickS.el, pickW.el, pic, out);
  };

  DDD.widgets.asWhose = () => DDD.widgets.sides({
    start: 'Six sentences from one project. Which idea is each one about?',
    all: 'Three different questions. That is why one system can use all three answers.',
    sides: [['ddd', 'DDD', 'meaning and rules'], ['in', 'Inwards', 'protection from technology'], ['slice', 'Slices', 'things that change together']],
    items: [
      ['“A closed case” means something else in Compliance', '', 'ddd', 'A border of meaning. No folder structure can find it for you.'],
      ['The rules run in a test without a database', '', 'in', 'The rules don’t refer to the outside, so they can run alone.'],
      ['The new field is ready, and I only touched one folder', '', 'slice', 'The code of one request is close together.'],
      ['Who decides that a verdict needs evidence?', '', 'ddd', 'A question for the experts, whatever the folders look like.'],
      ['Next year we replace the mail server', '', 'in', 'An adapter at the edge is exchanged, and the inside stays.'],
      ['The simple list doesn’t have to follow the pattern of the difficult command', '', 'slice', 'Each slice may choose how much structure it needs.']]
  });

  DDD.registerPattern({
    id: 'architecture-styles', section: 'technical', kind: 'lesson', category: 'Architecture', minutes: 18,
    name: 'Hexagonal, onion, clean, vertical slices',
    tagline: 'Four famous drawings, two ideas behind them, and what they have to do with DDD.',
    lesson: {
      why: `<p>A new colleague asks: “Do we do DDD or clean architecture?” Somebody answers: “Clean architecture <b>is</b> DDD.” A third person has read that both are out of date and that everybody uses slices now. The meeting is over before anybody has asked what these drawings are good for.</p>
<p>It is easy to believe that one led to the other: first DDD, then onion, then clean, then slices. The authors tell it differently. In this lesson you see where each style comes from, which question it answers, and how it fits together with DDD.</p>`,
      before: ['solution-structure'],
      concepts: [
        {
          title: 'Not children of DDD, but good neighbors',
          picture: '<p>A gardener and a carpenter work on the same house. The garden doesn’t come from the carpentry. Still, they have to talk about where the door goes.</p>',
          see: { figure: family },
          name: `<p>None of these styles was derived from DDD. The hexagon was even drawn before the DDD book appeared. What they share with DDD is a <b>wish</b>: the part with the rules should be free of technology. Evans wanted it too, and used layers for it.</p>
<p>So many DDD teams choose one of them, and that is why you often see them together. In this school they carry the mark “Companion”. The page <a href="#/origins">From DDD or not?</a> sorts all the other ideas in the same way.</p>`
        },
        {
          title: 'Hexagonal, onion, clean: what does the model depend on?',
          picture: '<p>In a castle, the well is in the middle. The walls are there for the well. Nobody would build the well for the walls.</p>',
          see: { figure: rings },
          seeAfter: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Style</th><th>How it divides</th><th>What it stresses</th></tr></thead><tbody>
<tr><th>Hexagonal</th><td data-label="How it divides">only inside and outside</td><td data-label="What it stresses">Every conversation with the outside goes through a <b>port</b>. A test and a screen are equal guests.</td></tr>
<tr><th>Onion</th><td data-label="How it divides">rings, with the domain model in the very center</td><td data-label="What it stresses">The database is not the center. It lies outside.</td></tr>
<tr><th>Clean</th><td data-label="How it divides">four circles: entities, use cases, interface adapters, frameworks and drivers</td><td data-label="What it stresses">The <b>dependency rule</b>: nothing inside knows anything about what is outside. The number four isn’t sacred.</td></tr>
</tbody></table></div>`,
          name: `<p>You know the common rule from <a href="#/technical/solution-structure">Layers, ports and adapters</a>: references point to the model. The hexagon says nothing about how the inside is divided. Onion and clean do. If your references are right, the argument about the name isn’t worth an afternoon.</p>`
        },
        {
          title: 'Vertical slices: what changes together?',
          picture: '<p>In one kitchen, all the knives are in one drawer and all the pans in another. In the other kitchen, there is a box “pancakes” with a pan, a bowl and a spoon. Which one is better? It depends on whether you replace knives or make pancakes.</p>',
          guide: {
            see: 'One small system with three requests (columns) and four kinds of code (rows). The dashed frames are the folders.',
            play: ['Stay with <b>One more field</b> and try the three arrangements. How many folders do you open?', 'Now choose <b>Another database</b> and try them again.'],
            keep: 'The red fields hardly move. What changes is the way the folders lie around them. Each arrangement makes one kind of change cheap.'
          },
          see: { widget: 'asWish' },
          name: `<p>In a <dfn>vertical slice architecture</dfn>, the code of one request lies together, from the screen to the data. Bogard’s advice: little coupling <b>between</b> slices, and much <b>inside</b> a slice. Each request can start as a simple list of steps, and it gets a richer model when it needs one.</p>
<p>His own warning belongs to it: the team must notice when code becomes difficult and must know how to improve it. Otherwise the same rule soon stands in five slices, and you are back at <a href="#/why/scattered-rules">rules with no home</a>.</p>`
        },
        {
          title: 'Three questions, one system',
          picture: '<p>A city map, a building plan and a list of who lives where describe the same street. You wouldn’t ask which one is the modern one.</p>',
          guide: {
            see: 'Six sentences and three ideas.',
            play: ['For each sentence: is it about meaning, about protection from technology, or about things that change together?'],
            keep: 'DDD says what the parts <b>mean</b>. The other two arrange the code of these parts.'
          },
          see: { widget: 'asWhose' },
          name: `<p>Begin with the border of meaning: the <a href="#/strategic/bounded-contexts">bounded context</a>. Then decide <b>inside each context</b>, and the answers may differ:</p>
<ul>
<li>a context with difficult rules: model in the middle, references inwards</li>
<li>a context that mostly shows and stores: slices with simple steps</li>
<li>both: slices for the use cases, and one shared model for the rules that belong to several of them</li>
</ul>
<p>The aggregate stays in one place in the last case. A slice may load it and ask it. It may not copy its rules.</p>`
        }
      ],
      critical: `<p>Whoever examines critical software wants to know two things: where is this rule, and what can influence it? References that point inwards help with the second question, because the part with the rules is small and has no surprises. Slices help to follow <b>one</b> requirement from the screen to the data.</p>
<p><b>The limit:</b> all of these are arrangements of source code. At run time, everything can still share one process and one memory. And for a critical rule, a copy in each slice is dangerous: it should have one home, whichever drawing you like.</p>`,
      dev: [
        'Look at your last five changes. How many folders did you open for each? This tells you more than an article about architecture.',
        'You can begin with slices in one context without rebuilding the others.',
        'If you use slices, keep the aggregate outside of them, in the model of the context.',
        'Don’t create four projects because a drawing has four circles.',
        'Write down in one sentence which kind of change should be cheap in your system.'
      ],
      code: `// One slice: everything about "add a note to a case" is in this file.
public static class AddNote
{
    public sealed record Command(string CaseId, string Text);

    // The slice says what it needs. No repository for the whole system, just this.
    public interface INoteStore
    {
        void Add(string caseId, string text);
    }

    public sealed class Handler(INoteStore notes)
    {
        public void Handle(Command command)
        {
            if (string.IsNullOrWhiteSpace(command.Text)) throw new ArgumentException("A note needs a text.");
            notes.Add(command.CaseId, command.Text);
        }
    }
}

// Closing a case is another matter. Its slice loads the aggregate and calls CloseWithVerdict:
// the rule about evidence stays in RootCauseCase, because other slices need it too.`,
      codeNote: 'A note has hardly any rules, so a few steps are enough. Even here, the interface lets you test the slice without a database: the two ideas can be combined.',
      myths: [
        ['“Clean architecture came out of DDD.”', 'Martin names five sources, and DDD isn’t one of them. The two fit together well.'],
        ['“If I use an onion, I do DDD.”', 'You have a protected center. DDD asks what is in it, and if an expert would recognize it.'],
        ['“Vertical slices make aggregates unnecessary.”', 'A rule that several requests share still needs one home. Slices arrange the requests, not the rules.'],
        ['“A vertical slice is a bounded context.”', 'A slice is one request, such as “close a case”. A context is a border of meaning and contains many requests.'],
        ['“The newest style is the best one.”', 'Each one makes one kind of change cheap and another one expensive. Ask which changes you have.']
      ],
      keep: [
        'Hexagonal, onion and clean share one rule: references point inwards, to the model.',
        'Vertical slices put together what changes together.',
        'None of them came from DDD. They fit it, because they leave room for a model without technology.',
        'First find the context, then choose the arrangement inside it.'
      ],
      next: 'application-services'
    },
    quiz: [
      { q: 'How is hexagonal architecture related to DDD?', options: ['It was derived from the book of Evans', 'It is the technical chapter of DDD, under another name', 'It has an origin of its own, and the two fit together', 'The two contradict each other'], answer: 2, explain: 'Cockburn drew it in 1994, and the DDD book is from 2003. Evans later named it as a good way to isolate the model.' },
      { q: 'What do hexagonal, onion and clean architecture have in common?', options: ['Exactly four projects', 'References that point to the inside', 'One folder for each request', 'A database in the center'], answer: 1, explain: 'The drawings and the names of the rings differ. The direction of the references is the same.' },
      { q: 'Most of your changes add something to one single request. Which arrangement makes them cheap?', options: ['Vertical slices', 'Classic layers with the database at the bottom', 'An onion with six rings', 'None, folders have no influence'], answer: 0, explain: 'The code of one request is in one place, so you open one folder.' },
      { q: 'The rule “no verdict without evidence” is needed in three slices. Where does it belong?', options: ['In each of the three slices', 'In a trigger in the database', 'In the first slice, and the others call it', 'In the aggregate, outside the slices'], answer: 3, explain: 'A rule needs one home. The slices load the aggregate and ask it.' },
      { q: 'What should you decide first?', options: ['How many rings the onion has', 'Where the borders of meaning are', 'If each slice gets its own database', 'Which style is the most recent'], answer: 1, explain: 'The bounded contexts come first. Then each context can have the arrangement that suits it.' }
    ]
  });
})();
