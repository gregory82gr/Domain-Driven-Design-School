/* Lesson: CQRS and read models. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.rmCost = () => {
    let way = 'agg', n = 30;
    const pick = choice('How is the list made?', [['agg', 'Load the cases'], ['read', 'Ask for the lines']], k => { way = k; show(); });
    const range = h('input', { type: 'range', min: 10, max: 300, step: 10, value: n, 'aria-label': 'Open cases' });
    range.addEventListener('input', () => { n = +range.value; show(); });
    const label = h('span'), cards = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      pick.mark(way); label.textContent = `${n} open cases`;
      const rows = way === 'agg' ? n * (1 + 12 + 4) : n;
      cards.replaceChildren(card('c-blue', 'From the database', null, h('span', null, `${rows.toLocaleString('en')} rows`)), card('c-green', 'Objects built', null, h('span', null, way === 'agg' ? `${rows.toLocaleString('en')}, with all their rules` : `${n} simple lines`)), card('c-amber', 'On the screen', null, h('span', null, `${n} lines`)));
      out.textContent = way === 'agg' ? 'Each case comes with 12 pieces of evidence and 4 hypotheses (we assume that here). The screen shows a name and a number.' : 'The database counts, and only what the screen shows travels. No rule was needed, because nothing changes.';
    }
    show();
    return widget(pick.el, h('label', { class: 'range' }, label, range), cards, out);
  };

  W.rmSort = () => W.sides({
    start: 'Does it go through the model, or around it?',
    all: 'Whoever wants to change something goes through the model. Whoever only wants to look may go around it.',
    sides: [['model', 'Through the model', 'through the aggregate'], ['read', 'Read model', 'a query is enough']],
    items: [
      ['List of all open cases', '', 'read', 'Nothing changes, many lines.'],
      ['Close a case', '', 'model', 'Rules have to be checked.'],
      ['How many cases had FV-104 as a cause last year?', '', 'read', 'A question to all cases at once.'],
      ['Reject a hypothesis', '', 'model', 'A reason is necessary, and the case must be open.'],
      ['Is there already an open case for this unit? If yes, no new one may be opened', '', 'model', 'It looks like a question, but a decision depends on it. The final word belongs to the model, or to a unique key in the database.'],
      ['Search for “vibration” in all notes', '', 'read', 'A search.']]
  });

  W.rmSteps = () => W.cases({
    label: 'How far do you go?',
    cases: {
      one: ['1 · One model', [['c-green', 'Aggregate', 'for changing and for showing', 'RootCauseCase'], ['c-blue', 'Database', null, 'one']], 'Good for small contexts with short lists. Start here.'],
      two: ['2 · Two ways in the code', [['c-green', 'Aggregate', 'for changing', 'RootCauseCase'], ['c-amber', 'Projection', 'for showing', 'CaseLine'], ['c-blue', 'Database', null, 'one']], 'The same tables, two ways through the code. Lists are fast and always up to date. For most systems this is the best place.'],
      three: ['3 · Own tables for reading', [['c-green', 'Aggregate', 'for changing', 'RootCauseCase'], ['c-blue', 'Tables for writing', null, 'Cases, Evidence'], ['c-violet', 'Tables for reading', 'updated by events', 'CaseBoard']], 'Very fast, even for difficult questions. The price: the list is a little behind, and somebody has to repair it if an event was lost.'],
    }
  });

  DDD.registerPattern({
    id: 'read-models', section: 'technical', kind: 'lesson', category: 'Persistence', minutes: 15,
    name: 'CQRS and read models',
    tagline: 'Aggregates guard changes. A list on the screen changes nothing, so it doesn’t need them.',
    lesson: {
      why: `<p>The start page shows all open cases with the number of pieces of evidence. In summer it took half a second. In winter, it takes eight. For each line, the program loads a whole case, with all its rules, only to count something.</p>
<p>Then somebody has an idea: the aggregate gets a property <code>EvidenceCount</code>, then <code>LastChangedText</code>, then <code>ColorOnBoard</code>. Now the model of the engineers also has to carry the start page.</p>`,
      before: ['ef-core'],
      concepts: [
        {
          title: 'What a list costs',
          picture: '<p>You want to know how many books are on a shelf. You could borrow each one, carry it home and count at the kitchen table.</p>',
          guide: {
            see: 'A list of open cases, made in two ways.',
            play: ['Pull the slider to 300 cases, and switch between the two ways.'],
            keep: 'Ask only for what is on the screen, and let the database count.'
          },
          see: { widget: 'rmCost' },
          name: `<p>A <dfn>read model</dfn> is a simple class that has exactly the shape of a screen or a report. It has no methods and no rules. A <dfn>projection</dfn> fills it, in EF Core with <code>Select</code>. EF Core turns it into one SQL statement and doesn’t track anything.</p>`
        },
        {
          title: 'To change or to look?',
          picture: '<p>If you want to see a painting, you go into the museum. If you want to restore it, you need permission, gloves and a protocol.</p>',
          guide: {
            see: 'Six wishes of users.',
            play: ['Decide which ones need the aggregate.', 'Take your time for the one about an open case.'],
            keep: 'Look around the model, but never change around it.'
          },
          see: { widget: 'rmSort' },
          name: `<p>Separating the two ways is called <dfn>CQRS</dfn>, for “command query responsibility segregation”. The name is longer than the idea: <b>commands</b> go through the model, and <b>queries</b> may take a shorter way.</p>
<p>Don’t confuse it with <b>CQS</b>, a rule for single methods: a method either changes something or answers something.</p>`
        },
        {
          title: 'Three steps, and most stop at the second',
          picture: '<p>For a small family, one refrigerator is enough. A restaurant has one for the kitchen and one for the drinks. A chain has a warehouse and trucks, and sometimes the truck is late.</p>',
          guide: {
            see: 'Three degrees of separation.',
            play: ['Go from 1 to 3. What do you win each time, and what do you pay?'],
            keep: 'CQRS doesn’t need two databases.'
          },
          see: { widget: 'rmSteps' },
          name: `<p>From the third step on, what you read is a little older than what was written. This is <dfn>eventual consistency</dfn>, a subject with a <a href="#/technical/eventual-consistency">lesson of its own</a>. In steps 1 and 2 you don’t have this problem.</p>`
        }
      ],
      critical: `<p>A read model can have the shape that a person needs in a stressful situation: only the ten lines that matter. A model for investigations and a view for the control room have different tasks, so they should be allowed to look different.</p>
<p><b>The limit:</b> a list is a picture of a moment. If a decision depends on it, the picture must say how old it is, and the decision has to be checked again by the model. In sprint 5, the page gets the version for exactly this reason. For displays on which safety depends, there are standards of their own.</p>`,
      dev: [
        'Name read models after the screen: <code>CaseLine</code>, <code>OverdueReport</code>. A class <code>CaseDto</code> that serves five pages will soon have forty properties.',
        'Read models need no repository. A class with a <code>DbContext</code> and a few <code>Select</code> queries is enough.',
        'You may write SQL for them by hand. It is easy to test and easy to throw away.',
        'Projections in EF Core aren’t tracked, as long as they contain no entities. Otherwise add <code>AsNoTracking()</code>.',
        'If a rule needs a list, first ask whether an aggregate has the wrong border.'
      ],
      code: `using Microsoft.EntityFrameworkCore;

// How the data is stored (simplified here)
public sealed class CaseRow { public string Id { get; set; } = ""; public string UnitId { get; set; } = ""; public string? Verdict { get; set; } public List<EvidenceRow> Evidence { get; set; } = []; }
public sealed class EvidenceRow { public int Id { get; set; } public string Note { get; set; } = ""; }

public sealed class CaseDb(DbContextOptions<CaseDb> options) : DbContext(options)
{
    public DbSet<CaseRow> Cases => Set<CaseRow>();
}

/// <summary>One line on the start page. It has the shape of the screen and no rules.</summary>
public sealed record CaseLine(string Id, string UnitId, int EvidenceCount);

public sealed class CaseBoard(CaseDb db)
{
    public Task<List<CaseLine>> OpenCases(CancellationToken stop = default) =>
        db.Cases
          .Where(c => c.Verdict == null)
          .OrderBy(c => c.Id)
          .Select(c => new CaseLine(c.Id, c.UnitId, c.Evidence.Count))      // the database counts
          .ToListAsync(stop);
}`,
      codeNote: 'One SQL statement, however many cases there are. In NEXUS-1, <code>CaseBoard</code> reads directly from the mapped aggregates, without building them.',
      myths: [
        ['“CQRS needs two databases.”', 'It needs two ways through the code. Everything else is optional and has its price.'],
        ['“CQRS and event sourcing belong together.”', 'They are often mentioned together, but each works without the other.'],
        ['“Going around the model breaks DDD.”', 'The model guards changes. Reading changes nothing. Forcing lists through it makes both slower and uglier.'],
        ['“A read model is an anemic model.”', 'An anemic model has rules that live elsewhere. A read model has none. For a list, that is right.']
      ],
      keep: [
        'A read model has the shape of the screen.',
        'Commands go through the aggregate, and queries may go around it.',
        'One database is enough in most cases.',
        'If a decision depends on a list, the model checks it again.'
      ],
      next: 'testing',
      sprint: 'nexus-5'
    },
    quiz: [
      { q: 'What does a read model contain?', options: ['All the rules and methods of the aggregate', 'Exactly the data that a view shows', 'The history of all changes', 'The connection to the database'], answer: 1, explain: 'No rules and no methods. It is made for one view.' },
      { q: 'What is the core of CQRS?', options: ['Two databases', 'Storing the events instead of the current states', 'Different ways for changing and for reading', 'A special library'], answer: 2, explain: 'Commands go through the model, and queries take a shorter way. All the rest is optional.' },
      { q: 'A list shows a case as open. A user clicks “close”. What must happen?', options: ['Nothing, the list was right', 'The list closes the case itself', 'The list is locked for others while it is open', 'The aggregate is loaded and checks again'], answer: 3, explain: 'The list may be old by now. Only the aggregate decides.' },
      { q: 'The aggregate gets a property ColorOnBoard for the start page. Good idea?', options: ['No, that belongs to the view', 'Yes, then it is all in one place', 'Yes, if the property is read-only', 'No, colors can’t be stored in a table'], answer: 0, explain: 'No engineer would discuss it as a part of an investigation. The read model or the page decides on colors.' },
      { q: 'When are separate tables for reading worth their price?', options: ['Always, from the first day', 'When normal queries are too slow', 'Whenever you use DDD', 'Never'], answer: 1, explain: 'They cost delay and repair work. First try a good projection and an index.' }
    ]
  });
})();
