/* Lesson: Application services. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  const LINES = [
    ['var c = cases.Find(command.CaseId);', 'step', 'Load. A step of the use case.'],
    ['if (c is null) throw new CaseNotFound(command.CaseId);', 'step', 'It is about finding, not about investigating. Fine here.'],
    ['if (c.Evidence.Count == 0) return "No evidence";', 'rule', 'A rule of the engineers! The case already knows it. Here it is a second copy.'],
    ['c.CloseWithVerdict(command.Cause, user.Name, clock.UtcNow);', 'step', 'Ask the model. The heart of the use case.'],
    ['if (c.Verdict!.Confidence.Value < 0.5m) c.Reopen();', 'rule', 'A decision about cases, hidden in the plumbing. Who agreed to that?'],
    ['cases.Save();', 'step', 'Save.'],
    ['events.Publish(c.TakeEvents());', 'step', 'Tell the others, after saving.']];
  W.apFind = () => {
    const seen = new Map(), out = says(), list = h('div', { class: 'rule-list' });
    function show(text) {
      list.replaceChildren(...LINES.map(([code, kind], i) => card(!seen.has(i) ? 'c-blue' : seen.get(i) === kind ? 'c-green' : 'c-rose', '', null, h('code', null, code),
        h('div', { class: 'btn-row' }, ...[['step', 'A step'], ['rule', 'A business rule']].map(([k, t]) => { const b = btn(t, () => { seen.set(i, k); const good = LINES.every((l, j) => seen.get(j) === l[1]); show(`${k === kind ? 'Yes' : 'Look again'}. ${LINES[i][2]}${good ? ' Done: two lines don’t belong here.' : ''}`); }); b.setAttribute('aria-pressed', seen.get(i) === k); return b; })))));
      out.textContent = text;
    }
    show('Seven lines of an application service. Which ones decide something that an engineer would care about?');
    return widget(list, out);
  };

  W.apDoors = () => W.cases({
    label: 'Who is calling?',
    cases: {
      web: ['Web page', [['c-amber', 'Web request', 'JSON, login, status codes', 'POST /cases/RCA-1/verdict'], ['c-blue', 'CloseCase', 'the use case', 'load, ask, save, tell'], ['c-green', 'RootCauseCase', 'the rules', 'no verdict without evidence']], 'The controller translates JSON into a command, and the result into a status code. It decides nothing.'],
      job: ['Nightly import', [['c-amber', 'Import', 'files, rows, schedule', 'line 1,204 of cases.csv'], ['c-blue', 'CloseCase', 'the use case', 'load, ask, save, tell'], ['c-green', 'RootCauseCase', 'the rules', 'no verdict without evidence']], 'Another door, the same use case. In the old system the import had its own way into the database, and 40 cases closed without evidence.'],
      test: ['Test', [['c-amber', 'Test', 'no server, no browser', 'new CloseCase("RCA-1", …)'], ['c-blue', 'CloseCase', 'the use case', 'load, ask, save, tell'], ['c-green', 'RootCauseCase', 'the rules', 'no verdict without evidence']], 'A test is just another caller. If it needs a browser to check a rule, the rule is in the wrong place.']
    }
  });

  W.apResult = () => W.sides({
    start: 'Something didn’t work. Who should hear what?',
    all: 'Three kinds of “no”, and each one needs another answer.',
    sides: [['user', 'Explain it to the user', 'a sentence for the user'], ['again', 'Ask to look again', 'show the new state'], ['dev', 'Tell the developers', 'an error report']],
    items: [
      ['“A case can’t close without evidence.”', 'DomainRuleViolation', 'user', 'A normal answer. The sentence comes from the model and can be shown as it is.'],
      ['“Somebody else has changed the case.”', 'ConcurrentChange', 'again', 'The request may be right. Its basis is old.'],
      ['“Object reference not set to an instance …”', 'NullReferenceException', 'dev', 'A programming error. The user can’t do anything about it.'],
      ['“66 is not between 0 and 1.”', 'ArgumentOutOfRangeException', 'dev', 'A caller passed a percentage. The input should have been checked at the edge.'],
      ['“FT-7 was rejected: the sensor is healthy.”', 'DomainRuleViolation', 'user', 'It even gives the reason.']]
  });

  DDD.registerPattern({
    id: 'application-services', section: 'technical', kind: 'lesson', category: 'Architecture', minutes: 15,
    name: 'Application services',
    tagline: 'Load, ask, save, tell. The class that runs a use case should be almost boring, and that is a compliment.',
    lesson: {
      why: `<p>A case closes through the web page, through the nightly import and through a button for administrators. Three doors. Each one loads, checks, changes and saves in its own way. When the rule about the second signature came, two of the three doors learned it.</p>
<p>The model has the rules now. What is missing is the thin layer between the doors and the model: <b>one</b> place for each thing that a user can do.</p>`,
      before: ['solution-structure'],
      concepts: [
        {
          title: 'Four steps',
          picture: '<p>A good receptionist finds the right person, passes on your request, writes the appointment into the book and informs whoever has to know. But the receptionist doesn’t make the diagnosis.</p>',
          guide: {
            see: 'Seven lines of code that close a case.',
            play: ['Decide for each line: a step, or a business rule?', 'What would happen if you deleted the two wrong lines?'],
            keep: 'An if about finding, permission or technology is fine here. An if about the business belongs in the model.'
          },
          see: { widget: 'apFind' },
          name: `<p>An <dfn>application service</dfn> runs one <dfn>use case</dfn>: something that a user wants to achieve. Its four steps are almost always the same: <b>load</b> the aggregate, <b>ask</b> it to do something, <b>save</b> it, <b>tell</b> the others.</p>
<p>Whether you write one class with several methods (<code>DiagnosticsDesk</code>) or one small class for each use case (<code>CloseCaseHandler</code>) is a matter of taste.</p>`
        },
        {
          title: 'Many doors, one use case',
          picture: '<p>You can order in a restaurant at the table, by phone or with an app. There is only one kitchen.</p>',
          guide: {
            see: 'Three callers of the same use case.',
            play: ['Switch between them. Which box changes, and which two stay the same?'],
            keep: 'What belongs to the door (JSON, files, status codes) stays at the door. Everything else is shared.'
          },
          see: { widget: 'apDoors' },
          name: `<p>The input of a use case is a <dfn>command</dfn>: a small record with simple values, named after the intention, such as <code>CloseCase</code>. The service turns these values into the types of the model: a string becomes a <code>SignalTag</code>.</p>
<p>Don’t return the aggregate to the door. Otherwise the web page will one day call its methods, without saving and without telling anybody.</p>`
        },
        {
          title: 'One use case, one transaction',
          picture: '<p>When you check out, the hotel closes your bill as a whole. It doesn’t save the minibar today and the breakfast tomorrow.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>Who decides</th></tr></thead><tbody>
<tr><td data-label="Question">Where does the transaction begin and end?</td><td data-label="Who decides">the application service: it is the use case</td></tr>
<tr><td data-label="Question">Is this user allowed to do it at all?</td><td data-label="Who decides">the application service, or something in front of it</td></tr>
<tr><td data-label="Question">Is the person who signs allowed to sign <b>this</b> verdict?</td><td data-label="Who decides">the model, if engineers have a rule for it (for example: not the one who raised the alarm)</td></tr>
<tr><td data-label="Question">What time is it?</td><td data-label="Who decides">the application service asks the clock and passes on the answer</td></tr>
<tr><td data-label="Question">Is the case ready to be closed?</td><td data-label="Who decides">only the case</td></tr>
</tbody></table></div>` },
          name: `<p>The two lines about permission are a fine distinction. “Only engineers may use this button” is about <b>access</b> to the software. “Nobody signs their own verdict” would also be true with paper, so it is a rule of the domain.</p>`
        },
        {
          title: 'Refused, out of date or broken?',
          picture: '<p>“The kitchen is closed”, “the menu has changed, please look again” and “there is a fire in the kitchen” are three different messages. A good waiter doesn’t say “error” to all of them.</p>',
          guide: {
            see: 'Five problems from one day.',
            play: ['Who has to hear about each one, and what should they hear?'],
            keep: 'A refused request is a normal result and no malfunction.'
          },
          see: { widget: 'apResult' },
          name: `<p>In this school the model refuses with an exception of its own, <code>DomainRuleViolation</code>. Other teams return a <dfn>result object</dfn> with success or a reason. The result is visible in the signature and can’t be forgotten so easily. The exception keeps the methods short. Choose one, and use it everywhere in a context.</p>`
        }
      ],
      critical: `<p>In a critical system, each action has to be traceable: who wanted what, was it allowed, and what came of it. The application service is the natural place to record it, because everything passes through it once. If there are side doors, the record has gaps, as Danai found out with the 40 cases.</p>
<p><b>The limit:</b> it records only what goes through your program. Somebody with access to the database can still change data directly. For real protection against that, you need permissions, separation of duties and storage that can’t be changed unnoticed.</p>`,
      dev: [
        'Read the service aloud. If you hear “if … and … but not when …”, a rule has slipped in.',
        'Test the rules on the model and not on the service. For the service, one test for success and one for refusal are often enough.',
        'One application service shouldn’t call another. Put the common part into the model, or react to an event.',
        'Mediator libraries are an option. Without them, a class with a constructor and one method does the same.'
      ],
      code: `public sealed record CloseCase(string CaseId, string Cause, string SignedBy, int SeenVersion);

public interface ICases
{
    InvestigationCase? Find(string id);
    void Save();
}

public sealed class InvestigationCase(string id)
{
    public string Id { get; } = id;
    public int Version { get; private set; }
    public string? Verdict { get; private set; }

    public void CloseWithVerdict(string cause, string signedBy, DateTimeOffset at)
    {
        if (Verdict is not null) throw new InvalidOperationException("The case is closed.");
        Verdict = $"{cause}, {signedBy}, {at:u}";
    }
}

/// <summary>One use case. No rule about investigations is in here.</summary>
public sealed class CloseCaseHandler(ICases cases, TimeProvider clock, Action<string> tell)
{
    public void Handle(CloseCase command)
    {
        var theCase = cases.Find(command.CaseId) ?? throw new KeyNotFoundException(command.CaseId);     // load
        if (theCase.Version != command.SeenVersion) throw new InvalidOperationException("Please look again.");

        theCase.CloseWithVerdict(command.Cause, command.SignedBy, clock.GetUtcNow());                   // ask
        cases.Save();                                                                                   // save
        tell($"{theCase.Id} was closed");                                                               // tell
    }
}`,
      codeNote: '<code>TimeProvider</code> is the clock that .NET itself brings along. NEXUS-1 has its own small <code>IClock</code>, so that you can see what is behind it.',
      myths: [
        ['“The application service contains the business logic.”', 'It contains the order of the steps. If you find the logic there, the model is probably anemic.'],
        ['“Such a thin class is superfluous.”', 'Without it, each door has its own copy of the four steps, and soon each copy is a little different.'],
        ['“The service should check everything before it asks the model.”', 'Then there are two places that decide. Just ask, and let the model refuse.'],
        ['“Commands need a library and a bus.”', 'A command is a record. A method call is an excellent bus.']
      ],
      keep: [
        'Load, ask, save, tell.',
        'One use case for all doors: web page, import, test.',
        'An if about the business belongs in the model.',
        'Refused, outdated and broken are three different answers.'
      ],
      next: 'ef-core'
    },
    quiz: [
      { q: 'Which line doesn’t belong in an application service?', options: ['var c = cases.Find(id);', 'if (c.Evidence.Count == 0) return;', 'cases.Save();', 'events.Publish(c.TakeEvents());'], answer: 1, explain: 'It is a rule of the investigation, and the case knows it already. The others are steps.' },
      { q: 'Where does the current time come from?', options: ['The aggregate calls DateTime.Now', 'The database sets it when saving', 'The application service passes it on', 'The browser sends it along with the request'], answer: 2, explain: 'Then the model needs no clock, and a test can choose any time.' },
      { q: 'The import needs to close cases as well. What do you do?', options: ['It uses the same use case as the web page', 'It gets an SQL statement of its own for closing', 'It sends the same HTTP requests as the web page', 'It gets a copy of the rules'], answer: 0, explain: 'Another door to the same use case. Everything else creates a second version of the rules.' },
      { q: '“Nobody signs their own verdict.” Where does this rule belong?', options: ['In the login', 'In the web page', 'In the database', 'In the model'], answer: 3, explain: 'It would also hold with paper files. It is about investigations and not about access to software.' },
      { q: 'A request is refused by a business rule. How should the program treat it?', options: ['As a crash that is reported to the developers', 'As a normal answer for the user', 'It should repeat the request three times', 'It should ignore it'], answer: 1, explain: 'The model did its job. The user gets the sentence that explains the rule.' }
    ]
  });
})();
