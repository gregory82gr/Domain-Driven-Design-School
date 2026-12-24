/* Lesson: EF Core without bending the model. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.efBend = () => W.sides({
    start: 'Seven things that people do to their model because of the database. Is each one necessary with EF Core?',
    all: 'A private constructor, a key and a version. That is the whole price.',
    sides: [['need', 'Fair price', 'a fair price'], ['not', 'Not necessary', 'not necessary']],
    items: [
      ['Public setters', 'so that EF can fill the object', 'not', 'EF Core uses private setters, constructors and fields.'],
      ['A public List<Evidence>', 'instead of the read-only one', 'not', 'HasField("_evidence") lets it fill the private list.'],
      ['A private constructor', 'without parameters', 'need', 'Sometimes: if the real constructor takes something that EF can’t pass, such as another object.'],
      ['[Table] and [Column] attributes', 'on each class', 'not', 'The mapping can live in a class of its own, in another project.'],
      ['string instead of SignalTag', 'because the column is text', 'not', 'A conversion translates in both directions.'],
      ['A version number', 'to notice collisions', 'need', 'It is even useful for the user.'],
      ['virtual on every property', '', 'not', 'That is only for lazy loading. In an aggregate you don’t want it: it is loaded as a whole.']]
  });

  W.efMap = () => W.cases({
    label: 'Part of the model',
    cases: {
      id: ['Simple value', [['c-green', 'Model', null, 'string UnitId { get; }'], ['c-violet', 'Mapping', null, 'Property(c => c.UnitId)'], ['c-blue', 'Table Cases', null, 'UnitId  "U1"']], 'A property without a setter isn’t mapped by itself. Name it, and EF Core passes the value to the constructor parameter with the same name.'],
      vo: ['Value object, one value', [['c-green', 'Model', null, 'SignalTag Tag'], ['c-violet', 'Mapping', null, 'HasConversion(t => t.Value, s => SignalTag.Parse(s))'], ['c-blue', 'Table Evidence', null, 'Tag  "U1.FW.FV104.POS"']], 'One type, one column, two directions. Careful: when loading, Parse checks again. If you make the rule stricter, old rows can’t be read any more.'],
      multi: ['Value object, several values', [['c-green', 'Model', null, 'TimeWindow Window'], ['c-violet', 'Mapping', null, 'OwnsOne(x => x.Window, …)'], ['c-blue', 'Table Evidence', null, 'Window_Start, Window_End']], 'The columns are in the same table. The value has no key, because it has no identity. For structs, use ComplexProperty instead of OwnsOne.'],
      list: ['Parts of the aggregate', [['c-green', 'Model', null, 'IReadOnlyList<Hypothesis>'], ['c-violet', 'Mapping', null, 'OwnsMany(c => c.Hypotheses, …) .HasField("_hypotheses")'], ['c-blue', 'Table Hypotheses', null, 'CaseId, Cause, Confidence, RejectedBecause']], 'Owned means: it is loaded, saved and deleted together with the case. That is exactly the border of the aggregate.'],
      calc: ['Calculated', [['c-green', 'Model', null, 'Status => Verdict is null ? …'], ['c-violet', 'Mapping', null, 'Ignore(c => c.Status)'], ['c-blue', 'Table', null, 'no column']], 'What the model can calculate doesn’t need to be stored. If you want to search for it, search for the reason: Verdict == null.']
    }
  });

  W.efTrack = () => story({
    label: 'What does EF Core notice?', start: 'Load the case',
    runs: {
      track: ['One DbContext for the use case', [
        ['db.Cases.Find("RCA-1"). EF Core builds the case and remembers a copy of all values.', null, 'like in the table', 'nothing'],
        ['theCase.AddEvidence(…). An ordinary method. EF Core isn’t called.', null, 'one evidence more', 'nothing'],
        ['db.SaveChanges(). EF Core compares with its copy and finds one new row.', 'ok', 'one evidence more', 'INSERT INTO Evidence …'],
        ['The DbContext is thrown away. The next request begins fresh.', 'ok', '—', 'done']]],
      stale: ['One DbContext for the whole program', [
        ['Monday: the case is loaded and remembered.', null, 'state of Monday', 'nothing'],
        ['Tuesday: another server closes the case.', 'warn', 'state of Monday', 'closed'],
        ['Wednesday: db.Cases.Find("RCA-1") returns the remembered object from Monday, without asking the database.', 'bad', 'state of Monday', 'closed']]]
    },
    cards: now => [card('c-green', 'Object in memory', null, h('span', null, now ? now[0] : '—')), card('c-blue', 'Database', null, h('span', null, now ? now[1] : 'RCA-1'))]
  });

  DDD.registerPattern({
    id: 'ef-core', section: 'application', kind: 'lesson', category: 'Storage', minutes: 25,
    name: 'EF Core without bending the model',
    tagline: 'Private setters, read-only lists, value objects: EF Core can store them all. The mapping adapts to the model, and not the other way round.',
    lesson: {
      why: `<p>Your aggregate is tight: private constructor, read-only lists, value objects. Then the database arrives, and a tutorial says: “An entity needs a constructor without parameters and public properties with get and set.” One afternoon later the doors are open again, and everything you built in level 2 is gone.</p>
<p>The tutorial is outdated. EF Core can work with your model as it is, almost.</p>`,
      before: ['application-services'],
      concepts: [
        {
          title: 'What may the database ask for?',
          picture: '<p>When you move, the furniture has to fit through the door. Sometimes you unscrew a table leg. But you don’t saw the piano in half.</p>',
          guide: {
            see: 'Seven changes that you can find in many models.',
            play: ['Decide which ones EF Core really needs.'],
            keep: 'If the model has to give up a rule for the database, look for another mapping, not for a weaker model.'
          },
          see: { widget: 'efBend' },
          name: `<p>EF Core is an <dfn>object-relational mapper</dfn>: it translates between objects and rows. <b>Its</b> word “entity” means a class with a key that is stored in a table. <b>Your</b> word “entity” means something that is followed through time. They often meet in one class, but they are not the same idea.</p>`
        },
        {
          title: 'The mapping is a dictionary',
          picture: '<p>A good interpreter lets both sides speak naturally. Nobody has to speak in a strange way so that the translation becomes easier.</p>',
          guide: {
            see: 'Five kinds of things in a case: in the model, in the mapping and in the table.',
            play: ['Go through all five. Compare the first and the last box each time.'],
            keep: 'One value: conversion. Several values: owned or complex. Parts of the aggregate: owned collection. Calculated: ignore.'
          },
          see: { widget: 'efMap' },
          name: `<p>An <dfn>owned type</dfn> has no life of its own: it is loaded, saved and deleted together with its owner. That makes it the natural translation for the inside of an aggregate. For other aggregates, store only the id, as a simple column.</p>
<p>The mapping lives in a class <code>IEntityTypeConfiguration&lt;T&gt;</code>, in the project for storage. The model doesn’t see it.</p>`
        },
        {
          title: 'One use case, one DbContext',
          picture: '<p>A shopping list is for one trip to the shop. If you use the same one for years, you buy milk that you already have.</p>',
          guide: {
            see: 'What EF Core remembers, in two styles.',
            play: ['Follow <b>One DbContext for the use case</b>. When does the database hear about the evidence?', 'Follow the other version until Wednesday.'],
            keep: 'Create, use, save, throw away. In ASP.NET Core this is the default: one for each request.'
          },
          see: { widget: 'efTrack' },
          name: `<p>EF Core remembers what it has loaded and compares it when saving. This is called <dfn>change tracking</dfn>. All changes are saved together or not at all: the <code>DbContext</code> is a <dfn>unit of work</dfn>.</p>
<p>That is why your model has no method <code>Save</code>. It just changes, and EF Core finds the differences.</p>`
        },
        {
          title: 'Repository, or directly?',
          picture: '<p>In a small shop you take the bread from the shelf yourself. In a pharmacy somebody gives it to you over the counter, for good reasons.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>DbContext directly</th><th>Repository for an aggregate</th></tr></thead><tbody>
<tr><th>Good for</th><td data-label="DbContext directly">CRUD parts, lists, reports</td><td data-label="Repository">aggregates with rules</td></tr>
<tr><th>Advantage</th><td data-label="DbContext directly">no extra code</td><td data-label="Repository">the model stays free of EF Core; only whole aggregates come out</td></tr>
<tr><th>Danger</th><td data-label="DbContext directly">somebody loads a hypothesis without its case</td><td data-label="Repository">methods such as <code>GetAllByUnitAndStatusSorted</code></td></tr>
<tr><th>Remember</th><td data-label="DbContext directly">projection instead of whole objects</td><td data-label="Repository">one for each <b>aggregate</b>, not for each table</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>repository</dfn> behaves like a collection of aggregates: find one, add one. If it returns <code>IQueryable</code> or has 30 search methods, it has become a query tool. For questions there are <b>read models</b>, two lessons from now.</p>`
        }
      ],
      critical: `<p>Stored data often outlives the program by decades. The engineer who opens a case in 20 years will have the table and perhaps not your C#. So the mapping is worth care: clear names for the columns, units in the names, times with their offset.</p>
<p><b>The limit:</b> a mapping that compiles isn’t necessarily right. In this lesson’s sprint, scores would have been sorted as text, because SQLite has no decimal type, and no compiler would have complained. Test saving and loading against a real database of the kind that you use in production, including the edges of each value.</p>`,
      dev: [
        'Write one test for each aggregate: fill it completely, save it, load it with a <b>new</b> <code>DbContext</code>, compare everything.',
        'Use <code>HasConversion</code> for ids too. <code>CaseId</code> can be a type in the model and a simple column in the table.',
        'Be careful with rules in constructors that become stricter. Loading uses them as well.',
        'Look at the SQL that is created. Switching on the log for one afternoon teaches you more than a book.',
        'If the table can’t be changed and looks completely different from your model, write separate classes for the rows and translate by hand.'
      ],
      code: `using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

// ---- the model: knows nothing about storage ----
public sealed record Tag
{
    public string Value { get; }
    private Tag(string value) => Value = value;
    public static Tag Parse(string text) => text.Contains('.') ? new(text.Trim().ToUpperInvariant()) : throw new ArgumentException("Not a tag");
}

public sealed record Finding(Tag Tag, string Note);

public sealed class Inspection(string id, DateTimeOffset startedAt)
{
    private readonly List<Finding> _findings = [];

    public string Id { get; } = id;
    public DateTimeOffset StartedAt { get; } = startedAt;
    public IReadOnlyList<Finding> Findings => _findings.AsReadOnly();

    public void Report(Tag tag, string note) => _findings.Add(new Finding(tag, note));
}

// ---- the mapping: in the project for storage ----
public sealed class InspectionMapping : IEntityTypeConfiguration<Inspection>
{
    public void Configure(EntityTypeBuilder<Inspection> inspection)
    {
        inspection.HasKey(i => i.Id);
        inspection.Property(i => i.StartedAt);                              // no setter, so it has to be named
        inspection.OwnsMany(i => i.Findings, f =>
        {
            f.Property(x => x.Tag).HasConversion(t => t.Value, s => Tag.Parse(s));
            f.Property(x => x.Note).HasMaxLength(500);
        });
        inspection.Navigation(i => i.Findings).HasField("_findings").UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}`,
      codeNote: 'Compiled with EF Core 10. Delete the second half, and the first half still works.',
      myths: [
        ['“EF Core needs public setters.”', 'It hasn’t for a long time. Constructors, private setters and fields all work.'],
        ['“The database schema is the model.”', 'The schema is one way to store it. It is designed for searching and saving, and the model for rules.'],
        ['“Every table gets a repository.”', 'Every <b>aggregate</b> with rules gets one. Hypotheses can be reached only through their case.'],
        ['“With a good ORM, I can forget the database.”', 'You can hide it from the model. You yourself have to know it: indexes, transactions and types still matter.']
      ],
      keep: [
        'The mapping adapts to the model.',
        'Conversion for one value, owned types for the inside of an aggregate.',
        'One DbContext for each use case.',
        'Test by loading with a new DbContext from a real database.'
      ],
      next: 'concurrency'
    },
    quiz: [
      { q: 'EF Core shall fill a private list behind a read-only property. What do you do?', options: ['Make the list public', 'Tell the mapping which field to use', 'Store the list as text', 'Give up the read-only property'], answer: 1, explain: 'HasField with access to the field is enough. The model stays closed for everybody else.' },
      { q: 'How is a SignalTag with one value stored?', options: ['In its own table with a key', 'As a public string property', 'With a conversion to one column', 'Not at all, value objects can’t be stored'], answer: 2, explain: 'One function for each direction. The type stays in the model, and the text in the table.' },
      { q: 'What does it mean that hypotheses are “owned” by a case?', options: ['They are loaded, saved and deleted with it', 'Only one user may read them', 'They can be shared by several cases', 'They are stored in memory only'], answer: 0, explain: 'That is the border of the aggregate, expressed in the mapping.' },
      { q: 'A test saves and loads with the same DbContext and is green. What is it worth?', options: ['A lot: everything was saved and loaded', 'A lot: it is faster than the others', 'Little: it tests the database twice', 'Little: it may get the remembered object'], answer: 3, explain: 'The DbContext returns the object that it already tracks. Load with a new one to see what is really stored.' },
      { q: 'How many repositories does the context of root causes need?', options: ['One for each table', 'One for each aggregate', 'One for each screen', 'One for the whole program'], answer: 1, explain: 'Only whole aggregates come out of a repository. The hypotheses come along with their case.' }
    ]
  });
})();
