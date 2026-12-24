/* The C# project, sprint 8: a process manager with deadlines. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('diag', cls('diag', 10, 20, 220, 'Diagnostics', ['InvestigationOpenedV1', 'CauseEstablishedV1'], null, { stereo: 'context', c: 'c-green' })) +
    G('comp', cls('comp', 280, 20, 220, 'Compliance', ['ReportSubmittedV1'], null, { stereo: 'context', c: 'c-violet' })) +
    line(120, 100, 200, 160) + line(390, 84, 310, 160) +
    G('inbox', cls('inbox', 145, 160, 220, 'FollowUpInbox', null, ['messages become facts'], { c: 'c-amber' })) + line(255, 210, 255, 240) +
    G('proc', cls('proc', 125, 240, 260, 'IncidentFollowUp', ['OpenedAt, CauseKnownAt, ReportedAt', 'EngineerReminded, ManagerInformed'], ['+CheckDeadlines(now)'], { stereo: 'process manager', c: 'c-blue' })) +
    G('timer', cls('timer', 10, 390, 200, 'DeadlineTimer', null, ['+Tick(), once a minute'], { c: 'c-rose' })) + line(110, 390, 180, 348) +
    G('out', cls('out', 300, 390, 200, 'Outbox', ['NoticeRequestedV1'], null, { c: 'c-amber' })) + line(330, 348, 400, 390);

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'nexus-8', kind: 'sprint', name: 'Sprint 8: From alarm to compliance',
    tagline: 'Follow an incident over days and three contexts, and notice when nothing happens.',
    sprint: {
      proj: 'nexus', n: 8, prefix: 'Nexus', folder: 'labs/01-nexus/sprint-8-from-flood-to-report',
      difficulty: 8, hours: '4–5 hours', practices: ['process-manager', 'eventual-consistency', 'contract-versions', 'event-storming'],
      brief: {
        id: 'NX-207', from: 'Petros, Ioanna and Danai',
        subject: 'It lay there for three weeks',
        body: `<p>Case RCA-31 was opened in May. Then Ioanna was on holiday, her deputy thought that Petros was waiting for data, and Petros thought that the case was closed. Danai heard about it when the authority called.</p>
<p>None of our three programs did anything wrong. We have drawn the way on a board together:</p>
<p>“If there is no cause after <b>72 hours</b>, remind the engineer on duty. If there is no report <b>25 days</b> after the cause, tell the plant manager. Then there are still five days left. One reminder each. If we get an email every hour, we will set up a filter, and then you might as well leave it.”</p>`,
        acceptance: [
          'The process can be followed from the opening to the report.',
          'After 72 hours without a cause, the engineer on duty gets exactly one reminder.',
          '25 days after the cause without a report, the plant manager gets exactly one notice.',
          'Messages may arrive in any order, and twice.',
          'If one receiver is down, the others don’t handle a message twice.',
          'Two timers at the same moment create one notice.'
        ],
        constraints: ['The process decides nothing about causes or reports.', 'Diagnostics and Compliance don’t know that they are being followed.', 'No waiting in the code: no <code>Task.Delay</code> of 72 hours.']
      },
      diagnose: {
        file: 'Nexus.Compliance/ComplianceDesk.cs',
        intro: '<p>There is already a list of overdue reports. Why wasn’t it enough?</p>',
        smells: [
          { t: 'Somebody has to ask', find: ['public IReadOnlyList<ReportFile> Overdue()'], html: '<p>The list is right, but only if somebody opens it. In May, nobody did. And when a report is overdue, the deadline has already passed.</p>' },
          { t: 'It only knows what has been told', find: ['public void CauseWasFound('], html: '<p>Compliance learns about an incident when the cause is known. An investigation that stands still is invisible here. That isn’t a mistake, because Compliance isn’t responsible for it.</p>' },
          { t: 'Where would the 72 hours belong?', find: ['.Where(f => f.IsOverdue(clock.UtcNow))'], html: '<p>You could add them here, or in Diagnostics. In both places, one context would have to watch the other. The rule lies between them, so it gets a home of its own.</p>' }
        ],
        questions: [
          ['Which event starts the reminder?', '<p>None. That is the point. Look again at your list from the lesson on event storming: “time has passed” is an event that only a clock can create.</p>'],
          ['Why isn’t FollowUp simply a part of the host?', '<p>It has a state that must survive 30 days, its own rules and its own words. The host only connects things.</p>'],
          ['May the process close a case after 30 days by itself?', '<p>No. A verdict carries the name of a person. The process may remind, and more isn’t in its power.</p>']
        ]
      },
      design: {
        intro: '<p>The process has two inputs, messages and time, and one output: requests to inform somebody.</p>',
        figures: [{ title: 'Follow-up listens and has a clock', w: 510, h: 470, svg: fig, parts: {
          diag: ['Diagnostics', 'New: it also tells when an investigation is opened. Now there is a reason for it.'],
          comp: ['Compliance', 'New: it has an outbox of its own and tells when the report was submitted.'],
          inbox: ['FollowUpInbox', 'Translates three messages into three facts. Whatever arrives first starts the process.'],
          proc: ['IncidentFollowUp', 'An aggregate like the others: it guards its state and announces what is necessary.'],
          timer: ['DeadlineTimer', 'Loads everything that isn’t done yet and lets it look at the clock.'],
          out: ['Outbox', '“Please inform the engineer on duty.” How that is done is decided by whoever receives it.'] } }],
        decisions: [
          ['States, or facts with times?', '<p>Facts. A state machine with fixed transitions would have to refuse “report submitted” if “cause established” is still on its way. With facts, each order leads to the same result. A test tries all six.</p>'],
          ['Why does the process have its own 25 days, although Compliance has 30?', '<p>They are two rules. The 30 days belong to the authority, and the 25 to this plant, because somebody wants to have time to react. If one changes, the other doesn’t have to.</p>'],
          ['Why NoticeRequested, and not NoticeSent or an email?', '<p>The process knows <b>who</b> should be informed and why. Mail, phone or pager is a matter of the receiver. It is honestly named as a request.</p>'],
          ['Does everybody receive every message?', '<p>Yes, that is the simplest form. If FollowUp is down, the whole message is repeated, and Compliance gets it twice. The inbox from sprint 7 makes that harmless. A broker with a queue for each receiver would be more elegant.</p>']
        ],
        hints: [
          '<p>Begin with <code>IncidentFollowUp</code> and the five tests without a database. Everything else is technique that you already know.</p>',
          '<p><code>??=</code> does two things: it notes a fact the first time and ignores it the second time.</p>',
          '<p>“Already reminded” and the message must be in the same save. Otherwise a power cut leads to two reminders or none.</p>',
          '<p>For the two timers: a version as a concurrency token, as in sprint 5.</p>'
        ]
      },
      refactor: {
        intro: '<p>From the inside to the outside again: first the rules, then the storage, then the connections.</p>',
        steps: [
          'Write <code>IncidentFollowUp</code> with three facts and a calculated state.',
          'Write <code>CheckDeadlines(now)</code>. It announces <code>NoticeNeeded</code>, once each.',
          'Write <code>FollowUpDb</code> with inbox, outbox and version.',
          'Write <code>FollowUpInbox</code>. It translates three contracts.',
          'Let Diagnostics tell about opened investigations, and Compliance about submitted reports.',
          'Write <code>DeadlineTimer</code>, and play a whole incident in the test.'
        ],
        mistakes: [
          'Starting a timer in memory for each case. The next restart forgets all of them.',
          'Reading <code>DateTimeOffset.UtcNow</code> inside the process. Then your test needs 72 hours.',
          'An exception, because “report submitted” came first. The message would be stuck in the outbox forever, and everything behind it as well.',
          'Letting the process look into the database of Diagnostics, “just to check”.'
        ],
        first: ['Nexus.FollowUp/IncidentFollowUp.cs', 'Nexus.FollowUp.Storage/FollowUpInbox.cs', 'Nexus.FollowUp.Storage/DeadlineTimer.cs', 'Nexus.FollowUp.Storage/FollowUpDb.cs', 'Nexus.Storage/CaseMessages.cs', 'Nexus.Compliance.Storage/ComplianceDb.cs']
      },
      tests: {
        intro: '<p>The first class tests the rules with facts and times only. The second one plays the whole way over three databases: 100 days in about a second.</p>',
        run: '<p>One old test got one more line, because opening a case now sends a message too. It is marked with “sprint 8”.</p>',
        challenge: '<p>A closed case turns out to be wrong and is reopened. Which new message do you need? What happens to a report that was started, and what to one that was already submitted? Talk about it before you write code. The interesting part is the language and not the C#.</p>'
      },
      reflect: {
        questions: [
          ['Who watches the timer?', '<p>If it stands still, there are no reminders, and everything looks fine. A daily message “follow-up is alive, 3 incidents open” is a simple solution. Somebody must notice when it is missing, and that is a person or another system.</p>'],
          ['Look back at sprint 1. What has become of the first class?', '<p>One class with dictionaries has become four contexts with borders, messages and a history. Not every program needs that. But you now know for each part <b>which problem</b> it solves, and when you can leave it out.</p>'],
          ['Is NEXUS-1 now suitable for a real plant?', '<p>No. It helps people to understand incidents, and it is a school example. For real use you would need, among many other things, access rights, backups, monitoring, a qualification according to the rules of the field, and people who are responsible for it. It would never be a protection system.</p>']
        ],
        review: [
          { code: 'if (Stage != Stage.Reporting) throw new InvalidOperationException("Wrong state");', comment: '<p>Logical in a drawing, and dangerous with messages. The order of arrival isn’t the order of the facts. Note the fact and calculate the state.</p>' },
          { code: 'await Task.Delay(TimeSpan.FromHours(72));', comment: '<p>After the first restart, nobody waits any more. Deadlines belong in the database, and a timer looks at them.</p>' }
        ],
        rubric: [
          'Both test projects are green.',
          'I can tell the way of an incident, with all messages and both deadlines, without looking at the code.',
          'The process contains no rule of Diagnostics or Compliance.',
          'I can explain why there is exactly one reminder, even with two timers and a power cut.',
          'I can say for each part of the project when I would leave it out.'
        ],
        next: '<p>That was the last sprint. The project is complete, and you can still go on: the last lessons of <a href="#/technical">Technical design</a> look at what happens to such a system in the years after. Your four contexts still run in one program. <a href="#/technical/stay-or-split">Monolith or microservices?</a> asks if that should change. And if you want to use everything once more in another domain, <a href="#/labs/lab-bank">Alcyone Bank</a> is waiting.</p>'
      }
    }
  });
})();
