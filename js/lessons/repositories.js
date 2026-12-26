/* Lesson: Repositories. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.rpShelf = () => story({
    label: 'Who fetches the case?', start: 'Close case RCA-1',
    runs: {
      sql: ['The use case knows the tables', [
        ['The use case reads Cases, then Hypotheses. It forgets Evidence, because this screen doesn’t show it.', 'warn', '2 of 3 tables', 'incomplete'],
        ['It asks the case to close. The case counts its evidence: none. It refuses.', 'bad', '2 of 3 tables', 'refuses wrongly'],
        ['Somebody “repairs” it by removing the check for evidence.', 'bad', '2 of 3 tables', 'rule lost']]],
      repo: ['The use case asks a repository', [
        ['cases.Find("RCA-1") returns the whole case, with everything inside its border.', 'ok', 'doesn’t see tables', 'complete'],
        ['theCase.CloseWithVerdict(…). The case has all it needs to decide.', 'ok', 'doesn’t see tables', 'closed'],
        ['cases.Save(). Where and how it is stored can change next year.', 'ok', 'doesn’t see tables', 'saved']]]
    },
    cards: now => [card('c-blue', 'The use case', null, h('span', null, now ? now[0] : 'has an id')), card('c-green', 'The case', null, h('span', null, now ? now[1] : 'somewhere'))]
  });

  W.rpNeeds = () => W.sides({
    start: 'Six things that a program wants to load. Which ones need a repository?',
    all: 'Three roots, three repositories. Everything else comes with its root or takes a shorter way.',
    sides: [['repo', 'Repository', 'a repository'], ['no', 'No repository', 'no repository']],
    items: [
      ['Root cause case', 'a root with rules', 'repo', 'It is changed, so it has to come out whole.'],
      ['Evidence of a case', 'a part', 'no', 'It comes with its case.'],
      ['The list of open cases', 'for the dashboard', 'no', 'Nothing is changed. A read model is enough.'],
      ['Payment order', 'a root with signatures', 'repo', 'The rule about two signatures needs all of them.'],
      ['Currencies for a selection list', '', 'no', 'Reference data. A query, or a file.'],
      ['Command plan of a satellite', 'a root with steps', 'repo', 'It is approved and sent as a whole.']]
  });

  W.rpMethods = () => W.sides({
    start: 'Seven methods that somebody wants to add to ICaseRepository. Do they fit?',
    all: 'A good repository is short. When it grows, it is usually because questions of screens move in.',
    sides: [['yes', 'Fits', 'fits'], ['no', 'Doesn’t fit', 'doesn’t fit']],
    items: [
      ['Find(CaseId id)', '', 'yes', 'The most important method. Often the only one for reading.'],
      ['Add(RootCauseCase newCase)', '', 'yes', 'Like adding to a collection.'],
      ['IQueryable<RootCauseCase> All()', '', 'no', 'Now each caller writes its own database query, and the repository hides nothing.'],
      ['UpdateScore(hypothesisId, score)', '', 'no', 'It changes a part around the root.'],
      ['OpenCasesAbout(UnitId unit)', 'needed before a unit is shut down', 'yes', 'Whole cases, and a question that the experts ask in these words.'],
      ['GetPageSortedByDate(page, size)', '', 'no', 'A list for a screen. That is a job for a read model.'],
      ['Delete(CaseId id)', '', 'no', 'Ask an expert. Investigations are closed, not deleted. In another domain the answer may be yes.']]
  });

  W.rpBehind = () => W.cases({
    label: 'What is behind the interface?',
    cases: {
      mem: ['A dictionary', [['c-green', 'The model sees', null, 'ICaseRepository'], ['c-blue', 'Behind it', null, 'CasesInMemory: a Dictionary<string, RootCauseCase>']], 'Ten lines, and the tests of the use cases run without a database. But it can’t show mistakes in the mapping.'],
      ef: ['EF Core', [['c-green', 'The model sees', null, 'ICaseRepository'], ['c-blue', 'Behind it', null, 'CasesInDatabase: db.Cases.Find(id), db.SaveChanges()']], 'The parts of the case are loaded with it. SaveChanges finds out by itself what is new.'],
      old: ['An old system', [['c-green', 'The model sees', null, 'ICaseRepository'], ['c-blue', 'Behind it', null, 'CasesInOldSystem: calls and an anti-corruption layer']], 'The model doesn’t know that the data still lives in a program from 1997. One day you exchange it, and no rule has to change.']
    }
  });

  DDD.registerPattern({
    id: 'repositories', section: 'tactical', kind: 'lesson', category: 'Creating and finding', minutes: 20,
    name: 'Repositories',
    tagline: 'Ask for a case and get the whole case. The model says what it needs, and doesn’t hear a word about tables.',
    lesson: {
      why: `<p>To close a case, a use case reads three tables. Another one reads only two of them, because its screen shows less. The case that comes out looks complete, and it isn’t: it has no evidence. So it refuses to close, and a tired developer removes the rule that “makes trouble”.</p>
<p>An aggregate can only protect its rules if it is <b>whole</b>. Somebody has to make sure of that, every time and in one place.</p>`,
      before: ['aggregate-roots', 'factories'],
      concepts: [
        {
          title: 'As if it were a collection',
          picture: '<p>At the coat check you show your number and get your coat. The whole coat, with both sleeves. You don’t know on which rack it was, and the rack may be another one tomorrow.</p>',
          guide: {
            see: 'The same use case, once with tables and once with a repository.',
            play: ['Follow <b>The use case knows the tables</b>. At which step did the trouble begin?', 'Follow the other version. How often does it mention a table?'],
            keep: 'Half an aggregate is worse than none, because it looks like a whole one.'
          },
          see: { widget: 'rpShelf' },
          name: `<p>A <dfn>repository</dfn> gives you aggregates as if they were in a collection in memory: you find one by its id, and you add a new one. How it is stored is hidden behind an interface.</p>
<p>A <b>factory</b> stands at the beginning of a life, and the repository in the middle: it finds what already exists.</p>`
        },
        {
          title: 'One for each root',
          picture: '<p>The coat check has a number for each coat. It has none for each button.</p>',
          guide: {
            see: 'Six things that a program loads.',
            play: ['First ask: “Is it the root of an aggregate?”', 'Then ask: “Do I want to change it, or only to show it?”'],
            keep: 'No repository for a part. If there were one, everybody could walk around the root.'
          },
          see: { widget: 'rpNeeds' },
          name: `<p>There is one repository for each <b>aggregate root</b> that is loaded in order to change, and not one for each table. The case has three tables and one repository.</p>`
        },
        {
          title: 'It speaks the language of the model',
          picture: '<p>A good librarian understands “the book about the reactor in the north”. They don’t ask you for shelf 14, row 3.</p>',
          guide: {
            see: 'Seven methods that people want to add.',
            play: ['Decide for each one. Does a <b>whole</b> aggregate come out? Would an expert ask in these words?'],
            keep: 'If you need many different questions, they are about reading. Give them a way of their own.'
          },
          see: { widget: 'rpMethods' },
          name: `<p>The interface belongs to the <b>model</b> and uses its words. When a condition has a name and occurs in several places, a <dfn>specification</dfn> can describe it, and the repository looks for it.</p>`
        },
        {
          title: 'Interface here, implementation there',
          picture: '<p>The socket is in your wall. The power plant is somewhere else, and it can be replaced while you make coffee.</p>',
          guide: {
            see: 'Three implementations of one interface.',
            play: ['Compare them. What does the model notice when you change from one to the other?'],
            keep: 'The version in memory is good for fast tests of use cases. Test the real one against a real database as well.'
          },
          see: { widget: 'rpBehind' },
          name: `<p>A repository decides <b>which</b> objects come out. When all changes are saved together, that is a <dfn>unit of work</dfn>. In EF Core, <code>DbSet</code> and <code>DbContext</code> already play the two roles.</p>`
        },
        {
          title: 'Do you need one at all?',
          picture: '<p>In a small shop you take the bread from the shelf yourself. In a pharmacy somebody gives it to you over the counter, for good reasons.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>DbContext directly</th><th>Repository for an aggregate</th></tr></thead><tbody>
<tr><th>Good for</th><td data-label="DbContext directly">CRUD parts, lists, reports</td><td data-label="Repository">aggregates with rules</td></tr>
<tr><th>Advantage</th><td data-label="DbContext directly">no extra code</td><td data-label="Repository">the model stays free of EF Core; only whole aggregates come out</td></tr>
<tr><th>Danger</th><td data-label="DbContext directly">somebody loads a hypothesis without its case</td><td data-label="Repository">methods such as <code>GetAllByUnitAndStatusSorted</code></td></tr>
<tr><th>Remember</th><td data-label="DbContext directly">projection instead of whole objects</td><td data-label="Repository">one for each <b>aggregate</b>, not for each table</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>generic repository</dfn>, one class <code>Repository&lt;T&gt;</code> for everything, promises less work. It also gives every type a <code>Delete</code> and an <code>Update</code>, and so the model offers things that the domain doesn’t know.</p>`
        }
      ],
      critical: `<p>If a decision is made on half of the data, it can look completely normal. A repository that only returns whole aggregates makes this mistake harder: a payment order always comes with all its signatures, and a command plan with all its steps. It is also one place in which you can check what comes out of storage, for example against a checksum.</p>
<p><b>The limit:</b> a repository can’t know if the stored data is still true. A row that was changed by hand is loaded just like any other. And a copy in memory is a picture of a moment: before a decision with consequences, notice if somebody has changed the original. That is the subject of <a href="#/technical/concurrency">optimistic concurrency</a>.</p>`,
      dev: [
        'Begin with <code>Find</code> and <code>Add</code>. Add another method only when a use case needs it.',
        'Never return <code>IQueryable</code>. It lets the database out through the back door.',
        'Write a test: save a full aggregate, load it in a fresh context, compare every part.',
        'No business rules in a repository. “Only open cases can be closed” belongs to the case.',
        'Say what happens when nothing is found: <code>null</code> with a <code>?</code> in the type, or an exception with the id in it. Decide it once.'
      ],
      code: `public sealed class CommandPlan(string id)
{
    private readonly List<string> _steps = [];
    public string Id { get; } = id;
    public IReadOnlyList<string> Steps => _steps.AsReadOnly();
    public void Add(string step) => _steps.Add(step);
}

// In the model: what it needs, in its own words
public interface ICommandPlans
{
    CommandPlan? Find(string id);
    void Add(CommandPlan plan);
}

// Outside the model: one of several ways to do it
public sealed class CommandPlansInMemory : ICommandPlans
{
    private readonly Dictionary<string, CommandPlan> _plans = [];

    public CommandPlan? Find(string id) => _plans.GetValueOrDefault(id);
    public void Add(CommandPlan plan) => _plans.Add(plan.Id, plan);         // the same id twice is refused
}

// The use case: no table, no SQL, no DbContext
public sealed class AddHeaterStep(ICommandPlans plans)
{
    public void Run(string planId)
    {
        var plan = plans.Find(planId) ?? throw new KeyNotFoundException($"There is no plan {planId}.");
        plan.Add("HEATER OFF");
    }
}`,
      codeNote: 'The interface is called <code>ICommandPlans</code>, like the collection it pretends to be. <code>ICommandPlanRepository</code> is just as common. The version with EF Core follows in <a href="#/technical/ef-core">Persistence with EF Core</a>.',
      myths: [
        ['“A repository is a class for a table.”', 'That is a table gateway or a DAO. A repository gives out aggregates, however many tables they need.'],
        ['“Every query belongs in a repository.”', 'Only those that load something in order to change it. Lists for screens are read models.'],
        ['“We need it so that we can change the database one day.”', 'This day rarely comes. The daily gain is another one: whole aggregates, and use cases that you can read and test.'],
        ['“EF Core makes repositories useless.”', 'EF Core can do the work behind them. Whether you want an interface in front of it depends on how much the rules matter.']
      ],
      keep: [
        'A repository acts like a collection of whole aggregates.',
        'One for each root, none for a part.',
        'The interface belongs to the model, the implementation to the infrastructure.',
        'Lists and reports take another way.'
      ],
      next: 'specifications'
    },
    quiz: [
      { q: 'A case consists of three tables. How many repositories does it need?', options: ['Three, one for each table', 'One, for the root', 'None, EF Core is enough', 'Four, with one for the connections'], answer: 1, explain: 'The parts come and go with the root. A repository of their own would be a way around it.' },
      { q: 'Why is IQueryable a bad return type for a repository?', options: ['It is always slower than a list of whole objects', 'It can’t be tested', 'Every caller then builds database queries', 'It works only with the newest version of C#'], answer: 2, explain: 'The knowledge about the storage spreads over the whole program again, and parts can be loaded without their root.' },
      { q: 'Where does the interface ICaseRepository belong?', options: ['With the model', 'In the project with the database', 'In the user interface', 'In a library for all projects'], answer: 0, explain: 'The model says what it needs. The database project fulfills it.' },
      { q: 'A dashboard shows 200 cases with three columns. What do you use?', options: ['The repository, 200 times', 'A generic repository', 'A specification for each column', 'A read model with its own query'], answer: 3, explain: 'Nothing is changed, so no rule has to be protected. Load only what is shown.' },
      { q: 'What is the difference between a factory and a repository?', options: ['The factory is for tests', 'One creates something new, the other finds what exists', 'There is none in C#', 'The repository also checks the rules of the aggregate'], answer: 1, explain: 'The factory stands at the beginning of a life. The repository gives you something that is already living.' }
    ]
  });
})();
