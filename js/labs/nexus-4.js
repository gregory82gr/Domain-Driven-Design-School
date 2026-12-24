/* The C# project, sprint 4: domain events and the aggregate AlarmFlood. */
(function () {
  const { cls, line, note, G } = DDD.uk;

  const fig =
    G('flood', cls('flood', 20, 20, 210, 'AlarmFlood', ['+Began +LastAlarmAt'], ['+TryDetect(alarms)', '+Record(alarm)', '+EndIfQuiet(now)'], { stereo: 'aggregate root', c: 'c-green' })) +
    G('case', cls('case', 280, 20, 210, 'RootCauseCase', null, ['as in sprint 3,', 'and it announces'], { stereo: 'aggregate root', c: 'c-green' })) +
    G('events', cls('events', 20, 210, 210, 'Domain events', ['FloodDetected, FloodEnded', 'CaseOpened, CaseClosed', 'EvidenceAdded …'], null, { stereo: 'records', c: 'c-amber' })) + line(125, 150, 125, 210) + line(330, 128, 200, 210) +
    G('disp', cls('disp', 280, 210, 210, 'EventDispatcher', ['+Failures'], ['+On<T>(listener)', '+Publish(events)'], { c: 'c-blue' })) + line(230, 250, 280, 250) +
    G('policy', cls('policy', 20, 360, 210, 'FloodPolicy', null, ['flood detected?', 'then open one case'], { stereo: 'policy', c: 'c-violet' })) + line(290, 320, 200, 360) +
    G('audit', cls('audit', 280, 360, 210, 'AuditTrail', ['+Lines'], ['+ListenTo(events)'], { stereo: 'listener', c: 'c-violet' })) + line(385, 320, 385, 360);

  DDD.registerPattern({
    section: 'labs', category: 'Project', id: 'nexus-4', kind: 'sprint', name: 'Sprint 4: Alarm floods and domain events',
    tagline: 'Give the model a voice. Floods and cases announce what happened, and others react without touching the model.',
    sprint: {
      proj: 'nexus', n: 4, prefix: 'Nexus', folder: 'labs/01-nexus/sprint-4-domain-events',
      difficulty: 6, hours: '3–4 hours', practices: ['domain-events', 'aggregate-size', 'factories'],
      brief: {
        id: 'NX-141', from: 'Ioanna, diagnosis engineer',
        subject: 'Forty-seven alarms, forty-seven tickets?',
        body: `<p>On April 18, unit 1 raised 47 alarms in four minutes. I opened the investigation by hand, 20 minutes later, because first I had to understand that all of them belong together.</p>
<p>Please open <b>one</b> case automatically when a flood begins. Ten alarms in ten minutes on one unit is a flood for us. After ten quiet minutes it is over.</p>
<p>One request: don’t write a cause into the case. The old system always put the first alarm there, and we lost hours on the wrong pump. The first alarm is only the first alarm.</p>
<p>And Danai asks me to tell you that Compliance also wants to know when a case is closed. She says there will be more wishes of this kind.</p>`,
        acceptance: [
          'Ten alarms within ten minutes on one unit are a flood. Nine are not, and ten in an hour are not.',
          'A flood opens exactly one case, and the case has no hypothesis yet.',
          'After ten quiet minutes the flood is over. Later alarms can begin a new one.',
          'A case announces that it was opened or closed, that evidence was added, and that a hypothesis was rejected. A refused request announces nothing.',
          'A new listener needs no change in the model, and a listener that fails doesn’t disturb the others.',
          'The audit trail looks exactly as before.'
        ],
        constraints: ['No library for events. You should see how little is behind it.', 'No old test changes in this sprint.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/DiagnosticsDesk.cs',
        intro: '<p>The model is in good shape. Look at what happens <b>after</b> it has decided.</p>',
        smells: [
          { t: 'The desk writes the news itself', find: ['Log($"{user} closed {id}: {verdict}");'], html: '<p>The desk decides what is worth telling and how. The next wish, for Compliance, would be a second line here. After five wishes, this method is about everything except closing a case.</p>' },
          { t: 'The answer is thrown away', find: ['if (Load(id).AddEvidence(evidence)) Log('], html: '<p>The case returns <code>true</code> or <code>false</code>, so that the caller knows if there is news. The case could just say it.</p>' },
          { t: 'Somebody forgot a line', find: ['public void ScoreHypothesis'], html: '<p>Scoring leaves no audit line. On purpose or forgotten? You can’t see it. Later, a missing listener will at least be a visible decision in one place.</p>' }
        ],
        questions: [
          ['Is a flood an entity or a value object?', '<p>An entity. It begins, grows and ends, and it is still the same flood. We follow it through time. And it is an aggregate of its own, because its rules need only its own alarms.</p>'],
          ['Should the flood open the case?', '<p>No. The flood knows alarms. That a case follows is a decision of the engineers, and it can change: perhaps next year only for some units. It is a <b>policy</b>: whenever a flood is detected, open a case.</p>'],
          ['Must the case exist in the same instant as the flood?', '<p>Ask Ioanna. If the case appears a second later, nobody is hurt. So there are two aggregates and an event between them.</p>']
        ]
      },
      design: {
        intro: '<p>Two aggregates that don’t know each other, and a dispatcher that brings the news to whoever listens.</p>',
        figures: [{ title: 'Who announces, who listens', w: 510, h: 480, svg: fig, parts: {
          flood: ['AlarmFlood', 'Counts and waits. Its factory method <code>TryDetect</code> returns nothing if the alarms are not a flood.'],
          case: ['RootCauseCase', 'All rules stay as they are. After each successful change it calls <code>Announce</code>.'],
          events: ['Domain events', 'Small records in the past tense. They contain values, never a living case.'],
          disp: ['EventDispatcher', 'About 25 lines. It keeps failures in a list, because the event has happened anyway.'],
          policy: ['FloodPolicy', 'One sentence of Ioanna as one line of code.'],
          audit: ['AuditTrail', 'It used to be part of the desk. Now it is one listener among others.'] } }],
        decisions: [
          ['When are the listeners told?', '<p>After the change. In this sprint everything is in memory, so “after” is simply the next line. In sprint 5 the database comes in between, and the order becomes important.</p>'],
          ['Should every event carry a time?', '<p>It would be good. But <code>AddEvidence</code> and <code>Reject</code> don’t get a time, and we promised to change no old test. So <code>CaseOpened</code> and <code>CaseClosed</code> say when it happened, and for the others the audit trail notes when it <b>heard</b> about it. For NEXUS-1 this is the same moment. If it ever isn’t, you must add the parameter.</p>'],
          ['What happens if a listener fails?', '<p>The case is closed, and no exception can change that. So the dispatcher tells the others and remembers the failure. It is an honest solution and a weak one: after a restart, the list is empty. Sprint 7 does it properly.</p>'],
          ['Why does TryDetect return null and not throw?', '<p>Because “no flood” is the normal case, thousands of times a day. Exceptions are for requests that are refused.</p>'],
          ['Where does the clock tick?', '<p>Silence sends no alarm, so somebody has to ask now and then: <code>CheckForQuiet()</code>. The flood itself gets the time as a parameter. A model never waits.</p>']
        ],
        hints: [
          '<p>Begin with <code>AggregateRoot</code> and <code>CaseClosed</code> only, and make the first test green. The other events are the same again.</p>',
          '<p>In the factory <code>Open</code>, you can call <code>opened.Announce(…)</code>, because you are inside the class. Don’t do it in the constructor. In sprint 5 the database will use the constructor, and loading is not opening.</p>',
          '<p>For the flood: take the latest alarm and count how many lie less than ten minutes before it.</p>'
        ]
      },
      refactor: {
        intro: '<p>First the voice of the case, then the audit trail, and only then the new flood. The old tests stay green all the time.</p>',
        steps: [
          'Add <code>IDomainEvent</code>, <code>AggregateRoot</code> and the four events of a case.',
          'Let <code>RootCauseCase</code> announce, always as the last line of a method.',
          'Write <code>EventDispatcher</code> with <code>On</code> and <code>Publish</code>.',
          'Move the audit lines from the desk to <code>AuditTrail</code>. The old tests show if a word is missing.',
          'Write <code>AlarmFlood</code> with its tests, still without any connection.',
          'Add <code>AlarmDesk</code> and <code>FloodPolicy</code>, and connect everything in <code>NexusConsole.Reset</code>.'
        ],
        mistakes: [
          'Announcing before the last check. Then a refused request leaves a false report.',
          'A property <code>ProbableCause</code> on the flood, filled with the first alarm. This is exactly the mistake that Ioanna described.',
          'Passing the <code>RootCauseCase</code> along in the event “so that listeners have everything”. A listener could then change it.',
          'Two listeners that depend on each other’s order. If B needs what A has done, let A announce an event of its own.'
        ],
        first: ['AlarmFlood.cs', 'AggregateRoot.cs', 'DomainEvents.cs', 'EventDispatcher.cs', 'RootCauseCase.cs', 'DiagnosticsDesk.cs'].map(f => 'Nexus.Diagnostics/' + f)
      },
      tests: {
        intro: '<p>Three groups: what a case announces, what happens with listeners, and when a flood is a flood. Look at the edges: nine alarms, ten in an hour, 15.9 minutes.</p>',
        run: '<p>In this sprint, no old test changes. If one turns red, your audit trail tells the story differently than before.</p>',
        challenge: '<p>One broken sensor raises the same alarm 200 times in a minute. Is that a flood? Our code says yes. Ioanna says: “Of course not, that is one chattering alarm.” Write her sentence as a test, then change the rule. Which number do you count now?</p>'
      },
      reflect: {
        questions: [
          ['Compliance wants the news about closed cases. What do you change in the model?', '<p>Nothing. You add one line where the listeners are connected. A test in this sprint does exactly that.</p>'],
          ['Do you now understand the program less, because the flow is no longer in one method?', '<p>That is a real price. The connection between flood and case isn’t visible in either class. That is why all connections are in one place, in <code>Reset</code>, and the policy has a name. If you hide them all over the program, the critics of events are right.</p>'],
          ['Is the flood “ten alarms in ten minutes” everywhere?', '<p>This number is widely used in alarm management as a rule of thumb for one operator. It isn’t a law of nature. That is why it is a named constant in the model, and not a number inside a query.</p>']
        ],
        review: [
          { code: 'events.On<CaseClosed>(e => desk.CloseCase(Next(e.CaseId), "same as before", "system"));', comment: '<p>A listener closes the next case, which triggers the listener again. And the verdict is signed by nobody. Automatic reactions may open and remind, but in NEXUS-1 a person signs every verdict.</p>' },
          { code: 'public sealed record CaseChanged(string CaseId, string Property, object NewValue) : IDomainEvent;', comment: '<p>This is a technical log. No expert says “property Verdict changed”. They say “the case is closed”.</p>' }
        ],
        rubric: [
          'Both test projects are green, and I changed no old test.',
          'The model doesn’t know the dispatcher, the audit trail or the desk.',
          'I can say why FloodPolicy is neither in the flood nor in the case.',
          'I can explain the difference between a command and an event with an example from this sprint.',
          'Nowhere does the code treat the first alarm as the cause.'
        ],
        next: '<p>The model can speak, and forgets everything when the program ends. In <a href="#/labs/nexus-5">sprint 5</a> it gets a database, and two engineers who save the same case.</p>'
      }
    }
  });
})();
