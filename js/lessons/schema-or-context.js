/* Lesson: Schema or bounded context? For readers who know databases and meet DDD for the first time. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.scQuestion = () => W.sides({
    start: 'Eight sentences from one project. Is each one about the place of the tables, or about meaning?',
    all: 'The sentences about places need a database. The sentences about meaning would be true on paper as well.',
    sides: [['schema', 'Place', 'the place of tables: a matter of schemas'], ['context', 'Meaning', 'meaning and rules: a matter of contexts']],
    items: [
      ['“The table Cases moves from dbo to diagnostics.”', '', 'schema', 'The table has a new address. A case is still what it was.'],
      ['“For the signal team, a unit is °C or bar.”', '', 'context', 'It says what a word means for a group of people.'],
      ['“The report user may only read here.”', '', 'schema', 'A permission for a group of tables.'],
      ['“Closed means signed here. For alarms it means that the value is normal again.”', '', 'context', 'One word with two meanings. There is a border between them.'],
      ['“There are two tables called Units, so we need two schemas.”', '', 'schema', 'It solves a collision of names. Ask next why both have the same name: that may lead you to a context.'],
      ['“Only engineers decide what a verdict is.”', '', 'context', 'It names the people who own a rule.'],
      ['“We back up the archive tables on another disk.”', '', 'schema', 'It is about storage. In SQL Server it is even a matter of filegroups and not of schemas.'],
      ['“If the regulation changes, only this part has to follow.”', '', 'context', 'A reason to change that belongs to one part of the business.']]
  });

  W.scMove = () => story({
    label: 'What the team changes', start: 'Start the week',
    runs: {
      tables: ['Only the tables move', [
        ['Everything is in dbo. One class Unit serves the plant, the signals and the courses.', null, '1 schema: dbo', '1 class Unit, 3 meanings', 'not yet'],
        ['The team creates the schemas plant, signals and training, and moves 80 tables.', 'ok', '3 schemas', '1 class Unit, 3 meanings', 'tidy'],
        ['The class Unit is now stored in three schemas. Each query joins them again.', 'warn', '3 schemas, joined everywhere', '1 class Unit, 3 meanings', 'slower to read'],
        ['The training team makes the start date required. The signal team can’t save °C any more.', 'bad', '3 schemas', '1 class Unit, 3 meanings', 'the old problem']]],
      model: ['Only the model is divided', [
        ['Everything is in dbo. One class Unit serves the plant, the signals and the courses.', null, '1 schema: dbo', '1 class Unit, 3 meanings', 'not yet'],
        ['The team writes three classes in three projects. Each has only the fields that it needs.', 'ok', '1 schema: dbo', '3 classes, 1 meaning each', 'clear'],
        ['Each project writes only to its own tables. They are all still in dbo, with names such as PlantUnits.', null, '1 schema: dbo', '3 classes, 1 meaning each', 'clear, by agreement'],
        ['The training team makes its start date required. Nobody else notices.', 'ok', '1 schema: dbo', '3 classes, 1 meaning each', 'the problem is gone'],
        ['One night somebody writes a script that updates the tables of two contexts. The database lets it pass.', 'warn', '1 schema: dbo', '3 classes, 1 meaning each', 'nothing guards the tables']]],
      both: ['First the model, then the schemas', [
        ['The team divides the model into three contexts.', 'ok', '1 schema: dbo', '3 classes, 1 meaning each', 'clear'],
        ['Then each context gets a schema and a database user of its own.', 'ok', '3 schemas', '3 classes, 1 meaning each', 'clear and guarded'],
        ['The night script tries to update a neighbor. SQL Server answers: permission denied.', 'ok', '3 schemas', '3 classes, 1 meaning each', 'the border holds']]]
    },
    cards: now => [
      card('c-blue', 'Database', 'where is it stored?', h('span', null, now ? now[0] : 'waiting')),
      card('c-green', 'Model in C#', 'what does it mean?', h('span', null, now ? now[1] : 'waiting')),
      card('c-violet', 'Result', null, h('span', null, now ? now[2] : 'waiting'))]
  });

  W.scRelation = () => W.cases({
    label: 'Contexts and schemas', start: 'Five ways in which they can meet.',
    cases: {
      one: ['1 context, 1 schema', [['c-green', 'Context', 'Diagnostics', 'cases, evidence, verdicts'], ['c-blue', 'Schema', 'diagnostics', 'Cases, Evidence, Hypotheses']],
        'The simplest case, and a good default. But it is a decision that you made. It is not a law.'],
      many: ['1 context, many schemas', [['c-green', 'Context', 'Diagnostics', 'one language'], ['c-blue', 'Schema', 'diagnostics', 'the open cases'], ['c-blue', 'Schema', 'diagnostics_archive', 'cases older than five years'], ['c-blue', 'Schema', 'diagnostics_import', 'raw rows of the nightly import']],
        'A case in the archive is still a case, with the same words and the same rules. There are three schemas for technical reasons, and one context.'],
      dbo: ['Many contexts, 1 schema', [['c-green', 'Context', 'Alarms', 'closed: the value is normal again'], ['c-green', 'Context', 'Diagnostics', 'closed: signed by an engineer'], ['c-green', 'Context', 'Compliance', 'closed: accepted by the regulator'], ['c-blue', 'Schema', 'dbo', 'Alarms, Cases, Reports and 77 more']],
        'This is what most old databases look like. There are three meanings of “closed”, and the database doesn’t show any border. You find it only by talking to people.'],
      db: ['1 context, 1 database', [['c-green', 'Context', 'Compliance', 'reports and deadlines'], ['c-blue', 'Database', 'NexusCompliance', 'with the schemas dbo, history and audit']],
        'A context may have a whole database for itself, for example because other people run it or the backups follow other rules. It is still one context.'],
      none: ['1 context, no schema', [['c-green', 'Context', 'Causal ranking', 'causes, weights, order'], ['c-blue', 'Storage', 'none', 'it calculates and returns an answer']],
        'It has its own words and its own rules, and it stores nothing. If contexts were groups of tables, it couldn’t exist.']
    }
  });

  W.scHabit = () => W.sides({
    start: 'Six ideas from a database review. Inside one context, or across a border, too?',
    all: 'Inside a context, your database knowledge holds as before. At the border, tables stop and agreements begin.',
    sides: [['in', 'Inside', 'only inside one context'], ['any', 'Both', 'fine across a border as well']],
    items: [
      ['A foreign key from Evidence to Cases', '', 'in', 'Both belong to one case and are saved together. The database should guard that.'],
      ['Joining Cases with Hypotheses', '', 'in', 'One model, one owner. Join as much as you like.'],
      ['Keeping the UnitId of Plant in Cases', '', 'any', 'An id is all that you need to refer to a neighbor.'],
      ['Updating Cases and Reports in one stored procedure', '', 'in', 'Two owners would be changed by one script, past the rules of both.'],
      ['Reading a view that the neighbor offers and keeps stable', '', 'any', 'The view is a contract. The neighbor can change its tables behind it.'],
      ['One table Status with all the states of the company', '', 'in', '“Closed” has three meanings. A shared table mixes them again, with ids instead of words.']]
  });

  DDD.registerPattern({
    id: 'schema-or-context', section: 'strategic', kind: 'lesson', category: 'Bounded contexts', minutes: 30,
    name: 'Schema or bounded context?',
    tagline: 'If you know databases, a bounded context looks like a schema with a new name. It isn’t. They are related, but not one to one.',
    lesson: {
      why: `<p>You know databases. You have created schemas in SQL Server, such as <code>sales</code>, <code>hr</code> and <code>dbo</code>. Then somebody explains bounded contexts: parts, borders, names. You think: “I know that. It is a schema.”</p>
<p>It is a natural thought, and an expensive one. A team can move 80 tables into tidy schemas, call them contexts, and still have every problem that it had before. This lesson starts from what you know and shows where the two ideas meet, and where they part.</p>`,
      before: ['bounded-contexts', 'context-ownership'],
      concepts: [
        {
          title: 'Two different questions',
          picture: '<p>A library puts its books on shelves. The shelf tells you <b>where</b> a book is. The language of the book tells you <b>how to read</b> it. If you move a Greek book to another shelf, it is still Greek.</p>',
          guide: {
            see: 'Eight sentences that you could hear in a project.',
            play: ['For each one ask: “Would it still make sense without a database?”', 'If yes, it is about meaning. If not, it is about the place.'],
            keep: 'A schema answers “where is it, and who may touch it?”. A context answers “what does it mean, and who decides?”.'
          },
          see: { widget: 'scQuestion' },
          name: `<p>A <dfn>schema</dfn> in SQL Server is a named group of tables, views and procedures. It keeps names apart, so <code>plant.Units</code> and <code>signals.Units</code> can both exist. You can also give permissions for the whole group.</p>
<p>A <dfn>bounded context</dfn> is a border of meaning. Inside it are words, rules, people who decide, and the code that keeps the rules. Tables may be there too, as one part among many.</p>`
        },
        {
          title: 'The same table, read by three teams',
          picture: '<p>Three people read “Table 4 is free” in a restaurant. The waiter seats guests there. The accountant thinks that nobody has to pay. The carpenter believes that he may take it away.</p>',
          see: { html: `<pre class="code">CREATE TABLE dbo.Units
(
    Id         int            NOT NULL PRIMARY KEY,
    Name       nvarchar(100)  NOT NULL,
    PowerMw    decimal(9, 2)  NULL,   -- only for reactor units
    Symbol     nvarchar(10)   NULL,   -- only for units of measurement
    FactorToSi decimal(18, 9) NULL,   -- only for units of measurement
    StartsOn   date           NULL    -- only for course units
);</pre>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Row</th><th>What it is</th><th>Whose rules hold?</th></tr></thead><tbody>
<tr><td data-label="Row">1, Unit 1, 1000 MW</td><td data-label="What it is">a reactor unit</td><td data-label="Whose rules?">the plant team</td></tr>
<tr><td data-label="Row">2, degree Celsius, °C</td><td data-label="What it is">a unit of measurement</td><td data-label="Whose rules?">the signal team</td></tr>
<tr><td data-label="Row">3, Pumps for beginners, 4 May</td><td data-label="What it is">a unit of a course</td><td data-label="Whose rules?">the training team</td></tr>
</tbody></table></div>` },
          name: `<p>As a database person you see the columns that allow <code>NULL</code>, and you want to normalize. That is a good instinct. But ask one more question: <b>why</b> are they empty? Here, the table doesn’t describe one thing with missing values. It describes three things that share a name.</p>
<p>The database can’t tell you this. All three rows are valid, and every constraint is satisfied. Only people know that the three words mean different things. That is why you find a context in conversations, and not in the list of tables.</p>`
        },
        {
          title: 'Move the tables, or divide the meaning?',
          picture: '<p>Two people share one diary and always argue about it. You buy a cupboard with two drawers. Now the diary is in the left one, and they still argue. They needed two diaries.</p>',
          guide: {
            see: 'Three teams repair the same system. Each one starts in a different place.',
            play: ['Follow <b>Only the tables move</b> to the end. Which card has never changed?', 'Then watch <b>Only the model is divided</b>. The database looks as untidy as before. What is better anyway?', 'Look at the last version. What do the schemas add?'],
            keep: 'New schemas don’t repair a mixed model. A divided model works even in one schema, and schemas then protect it.'
          },
          see: { widget: 'scMove' },
          name: `<p>So the order is: <b>first</b> find the context, <b>then</b> decide where its tables live. The context is the reason, and the schema is one possible fence around it.</p>
<p>This also explains the confusion. In a well-built system you often see one schema for each context, so they look like the same thing. You see the result, and not the decision that came first.</p>`
        },
        {
          title: 'Related, but not one to one',
          picture: '<p>A family and a house often belong together. But a family can have two houses, three families can share one, and a family stays a family while it is moving.</p>',
          guide: {
            see: 'Five ways in which contexts and schemas can meet.',
            play: ['Go through all five. In each one, count the green cards and then the blue ones.', 'Which one looks like the database at your work?'],
            keep: 'You can’t count the schemas to find out how many contexts there are, and the other way round it doesn’t work either.'
          },
          see: { widget: 'scRelation' },
          name: `<p>In both directions the number can be different:</p>
<ul>
<li><b>One context can use several schemas</b>, for an archive, for an import or for permissions. The words mean the same in all of them, so nothing has to be translated.</li>
<li><b>One schema can hide several contexts.</b> In an old <code>dbo</code>, three meanings of “closed” sit next to each other, and nothing warns you.</li>
</ul>
<p>To find out what you have, ask about the words: “Does <em>closed</em> mean the same in these two tables?” If yes, two schemas can be one context. If not, one schema holds two.</p>`
        },
        {
          title: 'What changes in your database habits',
          picture: '<p>At home you walk from the kitchen to the living room without asking. At your neighbor’s house you ring the bell. You still know how to walk. Only the door is new.</p>',
          guide: {
            see: 'Six ideas, all of them normal in a database.',
            play: ['Which ones are fine only if everything belongs to one context?', 'Which ones also work across a border?'],
            keep: 'Foreign keys and joins are not wrong in DDD. They belong inside the border.'
          },
          see: { widget: 'scHabit' },
          name: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>You know</th><th>Inside a context</th><th>Across a border</th></tr></thead><tbody>
<tr><td data-label="You know"><b>Foreign key</b></td><td data-label="Inside">yes, as before</td><td data-label="Across">usually only the id, without the key</td></tr>
<tr><td data-label="You know"><b>Join</b></td><td data-label="Inside">yes, as before</td><td data-label="Across">ask the owner, keep a dated copy, or read a view that it offers</td></tr>
<tr><td data-label="You know"><b>Transaction</b></td><td data-label="Inside">yes, usually for one aggregate</td><td data-label="Across">no, the other side follows a moment later</td></tr>
<tr><td data-label="You know"><b>Each fact only once</b></td><td data-label="Inside">yes, normalize</td><td data-label="Across">one <b>owner</b> for each fact. Others may keep a copy that they don’t change</td></tr>
</tbody></table></div>
<p>This has a price, and you should know it. Without a foreign key across the border, the database no longer guarantees that the unit of a case exists. The owner must not simply delete units, and the reader needs an answer for “unknown”. In exchange, each side can change its tables without asking the other one.</p>`
        },
        {
          title: 'From dbo to clear borders, step by step',
          picture: '<p>You don’t tear down a house to add a wall. First you ask who lives in which room. Then you build, one wall at a time, while people go on living there.</p>',
          see: { html: `<ol class="mq-steps"><li>Collect the words and ask the people. Where does <em>unit</em> or <em>closed</em> change its meaning? This gives you the contexts, and you haven’t opened the database yet.</li>
<li>Take the list of tables, and write one owner next to each. A table with two owners is the interesting one.</li>
<li>Divide the model in the code: one project, one set of classes and one <code>DbContext</code> for each context.</li>
<li>Divide the tables that had two owners. Each context keeps the columns that it understands.</li>
<li>Replace queries that cross a border, one after the other.</li>
<li class="ok">Now create the schemas, move the tables and set the permissions. The database guards what you have decided.</li></ol>
<pre class="code">CREATE SCHEMA diagnostics;
GO
ALTER SCHEMA diagnostics TRANSFER dbo.Cases;
ALTER SCHEMA diagnostics TRANSFER dbo.Evidence;
GO
-- the program of Diagnostics may write here, and nowhere else
CREATE ROLE diagnostics_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::diagnostics TO diagnostics_app;</pre>` },
          name: `<p>The commands for the schemas are the <b>last</b> step, and the easiest one. The first two steps need no database at all, and they are where DDD happens.</p>
<p>Be careful with <code>TRANSFER</code>: SQL Server drops the permissions that were given directly on the moved table, and views and procedures that still say <code>dbo.Cases</code> have to be changed. Try it on a copy first.</p>`
        }
      ],
      critical: `<p>In a critical system, somebody will ask: “Who can change this value?” A schema with its own permissions gives one half of the answer: which programs and users can write to the table. The context gives the other half: which people decide what the value means, and which rules it must satisfy. You need both to trace a value back to a decision.</p>
<p><b>The limit:</b> a schema in the same database is a border for permissions and not for failures. If the server stops, all schemas stop. An administrator can still change everything. Where standards demand independence, for example separate equipment, neither a schema nor a bounded context provides it.</p>`,
      dev: [
        'Never begin with <code>CREATE SCHEMA</code>. Begin with a word that means two things.',
        'Give each context its own <code>DbContext</code>. Its <code>HasDefaultSchema</code> puts the tables in the right place, and a history table of its own keeps the migrations apart.',
        'A <code>DbContext</code> is a “context” only for EF Core: a tool for loading and saving. One bounded context can have two of them, for example one for writing and one for reading.',
        'If a report needs data of many contexts, build a read model for it. Don’t open all the tables to everybody.',
        'A schema named after a department is a hint and not a proof. Ask if the department uses its words in its own way.'
      ],
      code: `using Microsoft.EntityFrameworkCore;

namespace Nexus.Plant
{
    // here a unit is a reactor unit
    public sealed class Unit(int id, string name)
    {
        public int Id { get; } = id;
        public string Name { get; } = name;
    }

    public sealed class PlantDb(DbContextOptions<PlantDb> options) : DbContext(options)
    {
        protected override void OnModelCreating(ModelBuilder model)
        {
            model.HasDefaultSchema("plant");
            model.Entity<Unit>(u => { u.ToTable("Units").HasKey(x => x.Id); u.Property(x => x.Id).ValueGeneratedNever(); u.Property(x => x.Name); });
        }
    }
}

namespace Nexus.Diagnostics
{
    // no class Unit here: a case keeps only the id
    public sealed class CaseFile(string id, int unitId)
    {
        public string Id { get; } = id;
        public int UnitId { get; } = unitId;
    }

    // one bounded context, one DbContext, and two schemas
    public sealed class DiagnosticsDb(DbContextOptions<DiagnosticsDb> options) : DbContext(options)
    {
        protected override void OnModelCreating(ModelBuilder model)
        {
            model.HasDefaultSchema("diagnostics");
            model.Entity<CaseFile>(c =>
            {
                c.ToTable("Cases").HasKey(x => x.Id);
                c.Property(x => x.UnitId);              // an id of Plant, and no foreign key
            });
            model.Entity<ArchivedCase>(a =>
            {
                a.ToTable("Cases", "diagnostics_archive").HasKey(x => x.Id);
                a.Property(x => x.ArchivedAt);
            });
        }
    }

    public sealed class ArchivedCase(string id, DateTimeOffset archivedAt)
    {
        public string Id { get; } = id;
        public DateTimeOffset ArchivedAt { get; } = archivedAt;
    }
}`,
      codeNote: 'The border is the <code>namespace</code>, which would be a project in a real solution. The schema names are only strings inside it. Change them all to <code>dbo</code>, and there are still two contexts.',
      myths: [
        ['“A bounded context is a schema with a new name.”', 'A schema groups tables. A context groups meanings, rules and people. One can exist without the other.'],
        ['“We have twelve schemas, so we have twelve contexts.”', 'You have twelve groups of tables. Ask what the words mean in each one, and count again.'],
        ['“Everything is in <code>dbo</code>, so we can’t do DDD.”', 'You can divide the model today and leave the tables where they are. The schemas can come later.'],
        ['“DDD forbids foreign keys and joins.”', 'It doesn’t. Inside a context they are as useful as ever. Across a border you usually keep only the id.'],
        ['“A database for each context is the real thing.”', 'It is a stronger fence with more work behind it. It adds nothing to the meaning.']
      ],
      keep: [
        'A schema says where tables are and who may touch them. A context says what words mean and who decides.',
        'They are related, but not one to one: one context can use many schemas, and one schema can hide many contexts.',
        'Moving tables doesn’t divide a model. First the meaning, then the tables.',
        'A schema can protect a border that you have found. It can’t find or create one.'
      ],
      next: 'context-map'
    },
    quiz: [
      { q: 'What is the main difference between a schema and a bounded context?', options: ['A schema is older', 'A schema groups tables, a context groups meanings', 'A context is always larger than a schema', 'A context needs a server of its own'], answer: 1, explain: 'One is about the place and the permissions. The other is about what words mean and who decides.' },
      { q: 'A context keeps open cases in the schema diagnostics and old ones in diagnostics_archive. The words and rules are the same. How many contexts are there?', options: ['None, because contexts have no tables', 'Two, one for each schema', 'It depends on the number of tables', 'One'], answer: 3, explain: 'The archive was separated for technical reasons. Nothing has to be translated between the two.' },
      { q: 'In dbo, the table Alarms has a column Closed, and so has the table Cases. The operators and the engineers mean different things by it. What does this tell you?', options: ['There are probably two contexts in one schema', 'One of the columns must be deleted', 'There is one context, because there is one schema', 'The column needs a foreign key'], answer: 0, explain: 'The word changes its meaning. That the tables share a schema says nothing about it.' },
      { q: 'You want to bring order into an old database. What comes first?', options: ['Create a schema for each department', 'Move each of the large tables to its own database', 'Find out where words change their meaning', 'Remove all foreign keys'], answer: 2, explain: 'The meaning decides the borders. Schemas can then protect them.' },
      { q: 'A case of Diagnostics is about a unit that Plant owns. What does the table Cases usually keep?', options: ['The id of the unit', 'All columns of the unit', 'A foreign key that deletes the case with the unit', 'Nothing, a join finds it'], answer: 0, explain: 'The id says which unit it is. The rest stays with its owner, who can then change its tables freely.' },
      { q: 'What do separate schemas with separate permissions add to contexts that are already divided in the code?', options: ['New meanings for the same words', 'Faster queries for all reports', 'A guard against writing to a neighbor', 'Independence of the contexts if the server fails'], answer: 2, explain: 'It is a useful fence. It doesn’t change the model, and all schemas still depend on the same server.' }
    ]
  });
})();
