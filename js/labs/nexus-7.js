/* The C# project, sprint 7: integration events, outbox and inbox. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('desk', cls('desk', 10, 20, 220, 'DiagnosticsDesk', null, ['closes the case'], { stereo: 'application', c: 'c-green' })) + line(120, 88, 120, 120) +
    G('ndb', cls('ndb', 10, 120, 220, 'NexusDb', ['Cases, Outbox'], ['case + message: one save'], { stereo: 'database of Diagnostics', c: 'c-green' })) +
    G('tr', cls('tr', 280, 20, 220, 'CaseMessages', null, ['CaseClosed becomes', 'CauseEstablishedV1'], { c: 'c-amber' })) + line(230, 150, 300, 88, { dash: true }) +
    G('relay', cls('relay', 280, 150, 220, 'OutboxRelay', null, ['+SendWaiting()', 'again and again'], { c: 'c-blue' })) + line(280, 195, 230, 185, { dash: true }) +
    G('gap', note('gap', 20, 255, 470, 'The gap: another database, perhaps another server.\nEverything here can fail, and everything can arrive twice.')) + line(390, 218, 390, 255) +
    G('inbox', cls('inbox', 280, 340, 220, 'ComplianceInbox', null, ['known? then nothing.', 'new? translate it.'], { c: 'c-amber' })) + line(390, 312, 390, 340) +
    G('cdb', cls('cdb', 10, 340, 220, 'ComplianceDb', ['Reports, Inbox'], ['report + note: one save'], { stereo: 'database of Compliance', c: 'c-violet' })) + line(280, 385, 230, 385);

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'nexus-7', kind: 'sprint', name: 'Sprint 7: Messages that don’t get lost',
    tagline: 'Two contexts, two databases, and a power cut at the worst moment. Nothing gets lost, and nothing happens twice.',
    sprint: {
      proj: 'nexus', n: 7, prefix: 'Nexus', folder: 'labs/01-nexus/sprint-7-integration-events',
      difficulty: 9, hours: '5–6 hours', practices: ['integration-events', 'outbox', 'inbox', 'anti-corruption-layer'],
      brief: {
        id: 'NX-191', from: 'Danai, audit and compliance',
        subject: 'The case that nobody told us about',
        body: `<p>On Thursday the server was restarted for an update. On Friday I compared my list with Ioanna’s, by chance. One case had been closed on Thursday at 14:03, and I had never heard of it. There was no error in any log.</p>
<p>If I hadn’t looked, we would have missed the deadline, and nobody could have explained why.</p>
<p>By the way, IT gives us our own database next month. Ioanna’s team shouldn’t have access to our reports, and we shouldn’t have access to their open investigations.</p>`,
        acceptance: [
          'If a case is closed, there is a message about it in the same database. If saving fails, there isn’t one.',
          'If Compliance is down, messages wait and arrive later in the right order.',
          'A message that arrives twice, even at the same moment, starts one report.',
          'The text of the message is exactly what the two teams have agreed on.',
          'Opened cases, evidence and scores stay inside Diagnostics.',
          'Reports and deadlines survive a restart.'
        ],
        constraints: ['No transaction over both databases.', 'The models <code>Nexus.Diagnostics</code> and <code>Nexus.Compliance</code> don’t know that messages exist.', 'The contract in <code>Nexus.Contracts</code> is agreed. Don’t change it.']
      },
      diagnose: {
        file: 'Nexus.Host/ReportPolicy.cs',
        intro: '<p>Eight lines of code from the last sprint. They are right, and they still lose a message now and then. Find the moment.</p>',
        smells: [
          { t: 'A listener in the same process', find: ['events.On<CaseClosed>('], html: '<p>The dispatcher calls this after saving. If the process ends between saving and calling, the news exists nowhere any more. It was only in memory.</p>' },
          { t: 'Compliance hears the inner voice of Diagnostics', find: ['e.Verdict.Cause', 'e.Verdict.IssuedAt'], html: '<p>The host translates, and that is good. But it can only do it because it sees the domain event with all its types. As soon as Compliance runs somewhere else, these types aren’t there.</p>' },
          { t: 'The call assumes that Compliance is there', find: ['compliance.CauseWasFound('], html: '<p>If it throws an exception, the dispatcher writes a line into <code>Failures</code>, and that list is in memory too.</p>' }
        ],
        questions: [
          ['Would it help to call Compliance first and save afterwards?', '<p>Then a report could be started for a case whose closing was refused because of a <code>ConcurrentChange</code>. An invented message is worse than a lost one.</p>'],
          ['Why not simply one database for both?', '<p>Technically it would be the easiest way, and as long as both live in one program it is a legitimate choice. Here, the ticket excludes it. But think about which of the tests would then be superfluous.</p>'],
          ['Who may decide that opened cases stay inside?', '<p>Diagnostics. The context that publishes decides what it promises. In the next sprint somebody will ask for this news, and then there will be a reason.</p>']
        ]
      },
      design: {
        intro: '<p>From top to bottom: the way of one message. On both sides of the gap there is exactly one save.</p>',
        figures: [{ title: 'The way of a message', w: 510, h: 440, svg: fig, parts: {
          desk: ['DiagnosticsDesk', 'Unchanged! It still does load, ask, save, tell.'],
          ndb: ['NexusDb', 'While saving, it looks at what the cases have announced, and adds rows to the outbox.'],
          tr: ['CaseMessages', 'The translation at the way out. Everything that isn’t mentioned here stays inside.'],
          relay: ['OutboxRelay', 'Sends, makes a note, and stops at the first problem, so that nothing is overtaken.'],
          gap: ['The gap', 'There is no transaction across it. The outbox above and the inbox below make it harmless.'],
          inbox: ['ComplianceInbox', 'The translation at the way in, and the memory for known messages.'],
          cdb: ['ComplianceDb', 'The note and the report are saved together.'] } }],
        decisions: [
          ['Where does the message come from: from the desk or from SaveChanges?', '<p>From <code>SaveChanges</code>. Then no use case can forget it. The price: it is a little hidden. A good name and a comment help.</p>'],
          ['Why may Nexus.Messaging be shared, although a shared kernel should stay small?', '<p>Because it carries <b>no meaning</b>. An outbox works for payments, too. It is a library that you could also buy. Shared <b>technique</b> connects less than shared <b>words</b>.</p>'],
          ['Why no message broker?', '<p>Because a table and a loop show what it is about. The relay gets a function <code>send</code>. Whether it calls a method, sends HTTP or writes to RabbitMQ makes no difference to the rest.</p>'],
          ['What does the inbox do with an unknown type?', '<p>It ignores it. In this sprint, everybody receives everything. But a <b>known</b> type with unreadable content throws an exception, and the message stays in the outbox. There, a person can find it.</p>'],
          ['What about the old console?', '<p>It still runs in memory and still uses <code>ReportPolicy</code>. When it is switched off, the policy goes with it. Two ways at the same time for the same news would be a mistake.</p>']
        ],
        hints: [
          '<p>The storage must see the events without taking them away, because the desk still wants to publish them afterwards. Give <code>AggregateRoot</code> a property <code>Announced</code>.</p>',
          '<p>The id of the message must be created when it is written. If the relay creates it, the inbox recognizes nothing.</p>',
          '<p>For the two copies at the same moment, you need no lock. The primary key of the inbox is enough, if the note and the report are in the same <code>SaveChanges</code>.</p>',
          '<p><code>ReportFile</code> needs a private constructor without parameters, because EF Core can’t pass a <code>ReportedCause</code> to a constructor.</p>'
        ]
      },
      refactor: {
        intro: '<p>First the sender, then the receiver, and the relay at the end.</p>',
        steps: [
          'Write <code>Message</code> and <code>OutboxMessage</code> in <code>Nexus.Messaging</code>.',
          'Write <code>CaseMessages</code>: one event goes out, and everything else stays inside.',
          'Fill the outbox in <code>NexusDb.SaveChanges</code>. The first three tests turn green.',
          'Give Compliance an interface <code>IReportFiles</code> and its own <code>ComplianceDb</code>.',
          'Write <code>ComplianceInbox</code>: recognize, translate, save together.',
          'Write <code>OutboxRelay</code>, and then pull the plug in the tests.'
        ],
        mistakes: [
          'Marking the message as sent before it was sent. That is “at most once”, and exactly what Danai has complained about.',
          'A transaction around sending. The database then waits for the network, and with it everybody else.',
          'Letting the inbox throw an exception for a known message. The relay would repeat it forever.',
          'Putting <code>ConfidenceScore</code> into the contract “because it is practical”.'
        ],
        first: ['Nexus.Storage/CaseMessages.cs', 'Nexus.Storage/NexusDb.cs', 'Nexus.Messaging/Message.cs', 'Nexus.Messaging/Outbox.cs', 'Nexus.Messaging/Inbox.cs', 'Nexus.Compliance.Storage/ComplianceInbox.cs', 'Nexus.Compliance.Storage/ComplianceDb.cs']
      },
      tests: {
        intro: '<p>The tests have two databases and a relay that you start by hand. The function <code>send</code> is the network. If it throws an exception <b>after</b> delivering, that is the power cut at the worst moment.</p>',
        run: '<p>Read <code>A_power_cut_after_delivery…</code> first. If you understand this test, you have understood the sprint.</p>',
        challenge: '<p>A message can never be read, and all the others wait behind it. Extend the relay: after five attempts, the message is put aside, and the next one gets its turn. Who is told about it? And what does putting it aside mean for the promise that the order stays the same?</p>'
      },
      reflect: {
        questions: [
          ['Which promise does your system make now?', '<p>Each saved closing reaches Compliance at least once and has an effect once, as long as the relay runs and nobody deletes the table. Try to say it that precisely in your own projects, too.</p>'],
          ['What do you still have to monitor?', '<p>The age of the oldest waiting message. If the relay stands still, everything looks fine, exactly like before this sprint.</p>'],
          ['Which class would change if a broker came?', '<p>Only the function that is passed as <code>send</code>, and the place that calls <code>Receive</code>. Outbox and inbox stay.</p>']
        ],
        review: [
          { code: 'db.SaveChanges();\nawait bus.Publish(new CauseEstablishedV1(…));', comment: '<p>A dual write. It works on every day except on the Thursday with the restart. Ask: “What happens if the process ends between these two lines?”</p>' },
          { code: 'if (db.Reports.Any(r => r.IncidentNumber == said.IncidentNumber)) return;', comment: '<p>This isn’t an inbox but a rule of the business: one report for each incident. It is useful as a second net. But for messages without such a natural number, it doesn’t help.</p>' }
        ],
        rubric: [
          'Both test projects are green, and the desk is unchanged.',
          'I can draw the way of a message and show at each arrow what happens if the power fails there.',
          'I can explain the difference between “delivered once” and “has an effect once”.',
          'Neither of the two models has a reference to messaging.',
          'I know what my system does not promise.'
        ],
        next: '<p>Messages arrive now. But what if there is nothing to tell, because somebody has simply stopped working on a case? Nobody sends a message about that. <a href="#/labs/nexus-8">Sprint 8</a> brings a clock.</p>'
      }
    }
  });
})();
