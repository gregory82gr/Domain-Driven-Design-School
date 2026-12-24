/* The C# project, sprint 6: one project becomes several contexts. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('host', cls('host', 130, 20, 250, 'Nexus.Host', ['FloodPolicy, ReportPolicy'], ['knows everybody, decides nothing'], { c: 'c-neutral' })) +
    line(170, 106, 90, 160) + line(255, 106, 255, 160) + line(340, 106, 420, 160) +
    G('alarms', cls('alarms', 10, 160, 150, 'Nexus.Alarms', ['Alarm', 'AlarmFlood'], null, { stereo: 'context', c: 'c-amber' })) +
    G('diag', cls('diag', 175, 160, 160, 'Nexus.Diagnostics', ['RootCauseCase', 'Verdict'], null, { stereo: 'context', c: 'c-green' })) +
    G('comp', cls('comp', 350, 160, 150, 'Nexus.Compliance', ['ReportFile', 'ReportedCause'], null, { stereo: 'context', c: 'c-violet' })) +
    line(85, 236, 200, 300) + line(255, 236, 255, 300) + line(425, 236, 310, 300) +
    G('kernel', cls('kernel', 130, 300, 250, 'Nexus.Kernel', ['SignalTag, AggregateRoot', 'IDomainEvent, IClock'], null, { stereo: 'shared kernel', c: 'c-blue' })) +
    G('note', note('note', 20, 400, 470, 'There is no arrow between the three contexts.\nA test compares this picture with the real projects.'));

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'nexus-6', kind: 'sprint', name: 'Sprint 6: Separate contexts',
    tagline: 'Turn one project into three contexts with a small shared kernel, and let a test guard the borders.',
    sprint: {
      proj: 'nexus', n: 6, prefix: 'Nexus', folder: 'labs/01-nexus/sprint-6-separate-contexts',
      difficulty: 7, hours: '3–4 hours', practices: ['solution-structure', 'bounded-contexts', 'context-map', 'context-ownership'],
      brief: {
        id: 'NX-173', from: 'Danai, audit and compliance',
        subject: 'We would like to move in',
        body: `<p>Thirty days after the cause of an incident is known, our report must be with the authority. So far I keep the deadlines in a spreadsheet. Could NEXUS-1 do it?</p>
<p>A colleague suggested adding <code>ReportDueAt</code> and <code>ReportSubmittedBy</code> to the case. Ioanna didn’t like it at all: “My case is closed when the cause is found. What happens with your papers afterwards is not a part of my investigation.” I have to admit that she is right.</p>
<p>We also speak differently. For her it is a verdict, for us a reported cause. For her it is a case, for us an incident with a number.</p>`,
        acceptance: [
          'A report is due 30 days after the verdict. It is submitted once, by a person with a name. Late reports are accepted and stay visible.',
          'There is a list of overdue reports.',
          'Alarms, Diagnostics and Compliance are projects that don’t refer to each other.',
          'The shared kernel contains only what a test lists by name.',
          'A test compares the projects with the context map.'
        ],
        constraints: ['No rule changes. Code only moves.', 'The console keeps its methods. Petros must not notice anything.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/DomainEvents.cs',
        intro: '<p>A small, harmless file. Read it once with the question: who is speaking here?</p>',
        smells: [
          { t: 'Two languages in one file', find: ['public sealed record CaseClosed', 'public sealed record FloodDetected'], html: '<p>Engineers speak about cases, and operators about floods. If operators want another threshold, the project of the engineers changes.</p>' },
          { t: 'Something that everybody needs', find: ['public interface IDomainEvent;'], html: '<p>This belongs to neither of them. It is a candidate for the shared kernel. Be strict: “needed by everybody” is not the same as “practical for everybody”.</p>' },
          { t: 'Everything is public for everybody', find: ['namespace Nexus.Diagnostics;'], html: '<p>In one project, each class can use each other class. That nobody has done it yet is luck and discipline. A border that depends on discipline isn’t one.</p>' }
        ],
        questions: [
          ['Is Compliance a context of its own, or only two more fields?', '<p>Look at the signs: other people decide, other words are used, and it changes for other reasons (a new regulation). Three out of three.</p>'],
          ['Does SignalTag belong in the shared kernel?', '<p>It can be discussed. Alarms and Diagnostics both use it with exactly the same meaning, and it hardly ever changes. The alternative would be two equal classes and a translation. If the meanings drift apart one day, you have to separate them.</p>'],
          ['Who may know that a flood opens a case?', '<p>Neither Alarms nor Diagnostics. This knowledge lies between them, so it gets its own place: the host, which connects them.</p>']
        ]
      },
      design: {
        intro: '<p>Three contexts next to each other, a small kernel below, and the host above. All arrows point downwards.</p>',
        figures: [{ title: 'The context map as projects', w: 510, h: 460, svg: fig, parts: {
          host: ['Nexus.Host', 'The only place that knows all contexts. If you find an <code>if</code> about the business here, it is in the wrong place.'],
          alarms: ['Nexus.Alarms', 'Doesn’t know that investigations exist.'],
          diag: ['Nexus.Diagnostics', 'The core. The database project belongs to it and isn’t shown here.'],
          comp: ['Nexus.Compliance', 'New. It keeps a <code>ReportedCause</code> with a date: a copy that it never changes.'],
          kernel: ['Nexus.Kernel', 'Eight types. A test knows their names, so that the ninth is a decision and not an accident.'],
          note: ['The missing arrow', 'The most important thing in this picture is what you don’t see.'] } }],
        decisions: [
          ['Why projects and not just namespaces?', '<p>A namespace is a sign, and a project reference is a gate. If somebody in Alarms writes <code>RootCauseCase</code>, it doesn’t compile. The person notices it within a second and not in the next review.</p>'],
          ['Why another test, if the compiler already guards the border?', '<p>Because a reference is added with one click. The test makes sure that this click is noticed, and its list explains what is allowed. It is the context map in a form that can’t become outdated.</p>'],
          ['Does Compliance refer to the verdict or copy it?', '<p>It copies what it needs, in its own words and with a date. If it used the type <code>Verdict</code>, each change in Diagnostics would also be a change in Compliance.</p>'],
          ['Is the host a context?', '<p>No. It has no language and no rules. It is often called the <b>composition root</b>: the place where the parts are put together.</p>'],
          ['Where does the audit trail live now?', '<p>Each context keeps its own, because only the context knows which of its events deserve a line. The tool that writes with a time is in the kernel.</p>']
        ],
        hints: [
          '<p>Create the kernel first and move the types that depend on nothing. After each move, build and run the tests.</p>',
          '<p>In the old tests, a single file <code>Usings.cs</code> with <code>global using</code> is enough.</p>',
          '<p><code>typeof(X).Assembly.GetReferencedAssemblies()</code> gives you the projects that are really used.</p>'
        ]
      },
      refactor: {
        intro: '<p>Move, don’t improve. If you see something ugly on the way, write it down and leave it.</p>',
        steps: [
          'Create <code>Nexus.Kernel</code> and move the eight shared types.',
          'Create <code>Nexus.Alarms</code>. Its events go with it. <code>DomainEvents.cs</code> disappears.',
          'Create <code>Nexus.Host</code> and move the console and <code>FloodPolicy</code>.',
          'Make the old tests green again with <code>Usings.cs</code>.',
          'Write <code>Nexus.Compliance</code> with <code>ReportFile</code> and <code>ComplianceDesk</code>.',
          'Connect it with <code>ReportPolicy</code> in the host.'
        ],
        mistakes: [
          'Putting <code>Verdict</code> into the kernel because Compliance needs it too. Then the most important word of the engineers belongs to everybody and to nobody.',
          'A project <code>Nexus.Common</code>. It begins with three helpers and ends with half the system.',
          'Splitting by technology: <code>Nexus.Entities</code>, <code>Nexus.Services</code>, <code>Nexus.Events</code>. Then each change touches all of them.',
          'Making everything <code>public</code> while moving. What only the context needs can be <code>internal</code>.'
        ],
        first: ['Nexus.Compliance/ReportFile.cs', 'Nexus.Compliance/ComplianceDesk.cs', 'Nexus.Host/ReportPolicy.cs', 'Nexus.Host/FloodPolicy.cs', 'Nexus.Host/NexusConsole.cs', 'Nexus.Kernel/AuditTrail.cs']
      },
      tests: {
        intro: '<p>The first four tests are about the shape of the program and not about its behavior. They are called <b>architecture tests</b>. The dictionary <code>Map</code> is the context map in C#.</p>',
        run: '<p>In the old tests, only one test changes its content: the audit trail of the flood is now in the context of alarms.</p>',
        challenge: '<p>Try to break the border on purpose: let Compliance use the type <code>Verdict</code>. How many steps do you need, and which of them would a colleague notice? Then undo it.</p>'
      },
      reflect: {
        questions: [
          ['Three contexts in one process. Is it now a system of microservices?', '<p>No, and it doesn’t have to become one. It is a <b>modular monolith</b>: borders of meaning without a network. You got most of the advantages and none of the new kinds of failures.</p>'],
          ['What happens if Compliance has an error when a case is closed?', '<p>The dispatcher writes it into a list, and the deadline is missing. In one process, with everything in memory, this gap is still open. It is the subject of the next sprint.</p>'],
          ['Which class would you put into the kernel next?', '<p>The best answer is: none. A shared kernel is a promise between teams, and each class in it makes every change slower.</p>']
        ],
        review: [
          { code: 'public class ComplianceDesk(DiagnosticsDesk diagnostics)', comment: '<p>Compliance asks the other context whenever it needs something. The border is gone, and Compliance can’t work without Diagnostics any more, not even in a test.</p>' },
          { code: '[Kernel] = [Diagnostics],   // only temporary', comment: '<p>The kernel depends on a context, and with it all the others do too. If a comment says “temporary”, ask for the date on which it will be removed.</p>' }
        ],
        rubric: [
          'Both test projects are green, and only one old test has a new content.',
          'I can draw the map from memory, including the arrows that are missing.',
          'Compliance uses none of the words of Diagnostics.',
          'I can name a good reason for each type in the kernel.',
          'The host contains no rule.'
        ],
        next: '<p>The contexts are separate, but they still talk to each other directly, in memory. If the program stops at the wrong moment, a message is lost. <a href="#/labs/nexus-7">Sprint 7</a> changes that.</p>'
      }
    }
  });
})();
