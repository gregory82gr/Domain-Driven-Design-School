/* The C# project, sprint 5: EF Core and optimistic concurrency. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('desk', cls('desk', 20, 20, 210, 'DiagnosticsDesk', null, ['load, ask, save, tell'], { stereo: 'application', c: 'c-blue' })) + line(230, 50, 280, 50) +
    G('repo', cls('repo', 280, 20, 210, 'ICaseRepository', null, ['+Find(id)', '+Add(case)', '+Save()'], { stereo: 'interface', c: 'c-green' })) +
    G('case', cls('case', 20, 130, 210, 'RootCauseCase', ['+Version'], ['knows no database'], { stereo: 'aggregate root', c: 'c-green' })) + line(100, 88, 100, 130) +
    G('border', note('border', 20, 240, 470, 'Above this line: Nexus.Diagnostics, without EF Core.\nBelow: Nexus.Storage. The references point upwards only.')) +
    G('impl', cls('impl', 20, 310, 210, 'CasesInDatabase', null, ['a conflict becomes', 'ConcurrentChange'], { c: 'c-violet' })) + line(230, 340, 255, 340, { end: 'none', dash: true }) + line(255, 340, 255, 118, { end: 'none', dash: true }) + line(255, 118, 280, 100, { end: 'tri', dash: true }) +
    G('db', cls('db', 280, 310, 210, 'NexusDb', null, ['raises the version', 'with every change inside'], { stereo: 'DbContext', c: 'c-violet' })) +
    G('map', cls('map', 280, 420, 210, 'CaseMapping', null, ['tables, keys, conversions'], { c: 'c-violet' })) + line(385, 400, 385, 420) + line(230, 370, 280, 370) +
    G('board', cls('board', 20, 420, 210, 'CaseBoard', null, ['+OpenCases() : CaseLine[]'], { stereo: 'read model', c: 'c-amber' })) + line(230, 440, 300, 398);

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'nexus-5', kind: 'sprint', name: 'Sprint 5: A database that doesn’t bend the model',
    tagline: 'Store cases with EF Core, and let two engineers work on the same one without losing anything.',
    sprint: {
      proj: 'nexus', n: 5, prefix: 'Nexus', folder: 'labs/01-nexus/sprint-5-database',
      difficulty: 8, hours: '4–5 hours', practices: ['ef-core', 'concurrency', 'read-models', 'application-services'],
      brief: {
        id: 'NX-158', from: 'Petros, operations',
        subject: 'After the restart, everything was gone',
        body: `<p>We restarted the server on Tuesday, and all open cases had disappeared. I know, you had told us. Now we need a database, please.</p>
<p>And another thing, from the time of the old system: Ioanna and I had the same case on our screens. She added evidence that the vibration had begun first. I closed the case five minutes later, with what I saw on <b>my</b> screen. Her evidence was in the case, my verdict was too, and they contradicted each other. Nobody had made a mistake.</p>
<p>If somebody else was faster, tell me. I would rather look again than sign something that I don’t know.</p>`,
        acceptance: [
          'A case comes back from the database with its evidence, hypotheses, rejections and verdict, and still guards its rules.',
          'If two people save the same case at the same moment, the second one gets a <code>ConcurrentChange</code>, and nothing is overwritten.',
          'New evidence counts as a change of the whole case.',
          'A verdict refers to the version that was on the screen, even if that was ten minutes ago.',
          'If saving fails, no listener hears about the change.',
          'The list of open cases is one query and builds no cases.'
        ],
        constraints: ['<code>Nexus.Diagnostics</code> doesn’t refer to EF Core. A test checks it.', 'The old tests stay as they are. They continue to run in memory.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/DiagnosticsDesk.cs',
        intro: '<p>Before you install anything: where does the desk assume that there is only one of it?</p>',
        smells: [
          { t: 'The memory of the program is the storage', find: ['private readonly Dictionary<string, RootCauseCase> _cases = [];'], html: '<p>With the program, the cases end. And the desk decides <b>how</b> they are stored, although it only wants to find them.</p>' },
          { t: 'Looking and adding are two steps', find: ['if (_cases.ContainsKey(id))'], html: '<p>In one program with one user, that is enough. With two servers, both can look at the same moment, and both see that the id is free. In the end only the database can guarantee uniqueness, because only the database sees both.</p>' },
          { t: 'The news comes directly after the change', find: ['_events.Publish(c.TakeEvents());'], html: '<p>In memory, the change is real as soon as it is made. With a database it becomes real with the save. The save must come between these two lines.</p>' },
          { t: 'Nobody asks what the user had seen', find: ['public void CloseCase(string id, string verdict, string user)'], html: '<p>The desk loads the case <b>now</b>. Petros decided ten minutes ago. If nobody passes on what he saw, the program can’t notice the difference.</p>' }
        ],
        questions: [
          ['Would a lock solve the problem of Petros?', '<p>Yes, and it would create another one. If the case is locked while his page is open, nobody can work after he has gone to lunch. So we don’t lock. We check when saving. This is called <b>optimistic</b>: collisions are rare, and we notice them.</p>'],
          ['Why isn’t it enough that EF Core compares the version when saving?', '<p>It compares with the version that it loaded a millisecond ago in the same request. That catches two saves at the same moment. The ten minutes in front of the screen are only caught if the version travels to the screen and back.</p>'],
          ['Two people add evidence at the same time. Is that really a conflict?', '<p>For the database yes, for the business probably not: both pieces of evidence are welcome. You could load the case again and repeat the command. For a verdict you must never do that automatically.</p>']
        ]
      },
      design: {
        intro: '<p>The model says what it needs: an interface with three methods. A second project fulfills it with EF Core. The reference points from the storage to the model and never back.</p>',
        figures: [{ title: 'The database is a guest', w: 510, h: 500, svg: fig, parts: {
          desk: ['DiagnosticsDesk', 'Four steps for every use case: load, ask, save, tell.'],
          repo: ['ICaseRepository', 'It belongs to the model, because the model has the wish. The word “table” doesn’t occur.'],
          case: ['RootCauseCase', 'New: a version number. No attributes, no public setters, no <code>virtual</code>.'],
          border: ['The border', 'Two projects. The compiler refuses a reference in the wrong direction, because it would be a circle.'],
          impl: ['CasesInDatabase', 'Translates exceptions of EF Core into a sentence that the desk understands.'],
          db: ['NexusDb', 'If only a piece of evidence was added, the row of the case doesn’t change. So we raise its version ourselves.'],
          map: ['CaseMapping', 'All the knowledge about tables, keys and conversions in one file.'],
          board: ['CaseBoard', 'Goes around the model on purpose. Reading a list needs no rules.'] } }],
        decisions: [
          ['How much may EF Core demand from the model?', '<p>In this sprint it got two things: a private constructor in <code>Evidence</code>, because it can’t pass a <code>TimeWindow</code> to a constructor, and the property <code>Version</code>. Both are small and visible. If it had asked for public setters, separate classes for the tables would have been the better way.</p>'],
          ['A version number or a rowversion?', '<p>SQL Server can count by itself with <code>rowversion</code>. But it counts <b>rows</b>. New evidence is a row in another table, and the row of the case stays the same. The border of an aggregate is something that only your code knows.</p>'],
          ['Why is ConcurrentChange not a DomainRuleViolation?', '<p>No rule of the business was broken. The request may be perfectly fine, only the basis is old. A screen reacts differently: not “you may not”, but “please look again”.</p>'],
          ['Why SQLite in the tests and not the in-memory provider of EF Core?', '<p>The in-memory provider isn’t a relational database. It knows no unique keys, no real transactions and no SQL that could fail. SQLite in memory is almost as fast and much more honest. Your production database can still behave differently, so run a few tests there too.</p>']
        ],
        hints: [
          '<p>First introduce <code>ICaseRepository</code> with an implementation in memory. All old tests stay green. Only then touch EF Core.</p>',
          '<p>“No suitable constructor was found”: properties with only a getter are not mapped by themselves. Name them: <code>w.Property(x => x.Start)</code>.</p>',
          '<p>For the private lists: <code>Navigation(c => c.Evidence).HasField("_evidence")</code>.</p>',
          '<p>For the version: override <code>SaveChanges</code>, find each case where the root or one of its parts has changed, and add 1 to the original value.</p>'
        ]
      },
      refactor: {
        intro: '<p>In small steps, from the inside to the outside.</p>',
        steps: [
          'Write <code>ICaseRepository</code>, <code>ConcurrentChange</code> and <code>CasesInMemory</code>, and let the desk use them.',
          'Change the order in the desk: load, ask, save, tell. The test with the repository that never saves turns green.',
          'Write <code>CaseMapping</code> and <code>NexusDb</code>. Aim at one test: a case comes back with everything inside.',
          'Write <code>CasesInDatabase</code> and translate the exceptions.',
          'Add <code>Version</code>, first as a concurrency token, then with the rule “every change inside counts”.',
          'Let the version travel with the command: <code>seenVersion</code>.',
          'Write <code>CaseBoard</code> with one projection.'
        ],
        mistakes: [
          'One <code>DbContext</code> for the whole program. It never forgets a case that it has loaded, and shows data from this morning.',
          'Catching the conflict and simply saving again. Then you have built “the last one wins”, only with more code.',
          'Making <code>Evidence</code> a public <code>List</code>, “because EF needs it”. It doesn’t.',
          'Using the repository for the list on the screen: 300 cases with all their evidence, to show 300 names.'
        ],
        first: ['Nexus.Storage/CaseMapping.cs', 'Nexus.Storage/NexusDb.cs', 'Nexus.Storage/CasesInDatabase.cs', 'Nexus.Storage/CaseBoard.cs', 'Nexus.Diagnostics/ICaseRepository.cs', 'Nexus.Diagnostics/DiagnosticsDesk.cs']
      },
      tests: {
        intro: '<p>The tests use a real SQLite database in memory. Each request gets its own <code>DbContext</code>, like in a web application. Without this, many tests would be green because nothing was ever loaded.</p>',
        run: '<p>The first run downloads EF Core. If the spec doesn’t compile at first, that is right: <code>Nexus.Storage</code> is still an empty project.</p>',
        challenge: '<p>Two engineers add evidence at the same time. Write <code>AddEvidence</code> so that after a conflict it loads the case again and repeats the command, at most three times. You need a new <code>DbContext</code> for each attempt. Who creates it? And why would the same code be dangerous for <code>CloseCase</code>?</p>'
      },
      reflect: {
        questions: [
          ['Which part of the model changed because of the database?', '<p>A private constructor and a version number. Everything else is new code outside. Compare this with systems in which each class begins with <code>[Table("T_CASE")]</code>.</p>'],
          ['What happens if the program crashes after saving and before telling?', '<p>The case is closed, and Compliance never hears about it. No exception, no trace. It happens rarely, which makes it worse. Sprint 7 closes this gap with an outbox.</p>'],
          ['Is the repository unnecessary, because <code>DbSet</code> is already one?', '<p>Here it earns its place: it keeps EF Core out of the model, translates conflicts, and gives the old tests a simple version in memory. For a table without rules, use the <code>DbContext</code> directly.</p>']
        ],
        review: [
          { code: 'public void Save(RootCauseCase c) { db.Update(c); db.SaveChanges(); }', comment: '<p><code>Update</code> marks everything as changed, also what nobody touched. Loaded objects are tracked, so <code>SaveChanges</code> is enough. <code>Update</code> hides a missing understanding of what is tracked.</p>' },
          { code: 'catch (ConcurrentChange) { CloseCase(id, verdict, user); }', comment: '<p>The second attempt has no version any more, so it always succeeds. That is exactly the case that Petros described, only automated.</p>' }
        ],
        rubric: [
          'Both test projects are green, and I changed no old test.',
          'The project <code>Nexus.Diagnostics</code> has no package reference.',
          'I can explain both kinds of collisions: at the same moment, and ten minutes later.',
          'I can say why new evidence raises the version of the case.',
          'I know which of my queries build aggregates, and which don’t.'
        ],
        next: '<p>The model has a home. But alarms and investigations still live in one project, and Compliance would like to move in as well. Time for borders: <a href="#/labs/nexus-6">sprint 6</a>.</p>'
      }
    }
  });
})();
