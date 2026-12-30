/* Lesson: DDD in one example. The figures are those of the NEXUS-1 demonstrator (EVT-2026-0418). */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  /* ---------- widgets ---------- */
  const SCREENS = {
    ia: ['Incident Analysis', '14:02 to 14:21', [['RCP-1B bearing wear', 74], ['Voltage transient', 19], ['Sensor fault', 7]], 'The bearing of pump RCP-1B is the primary cause. Order a new bearing.'],
    rc: ['Root Cause Graph', '17:07:58 to 17:12:14', [['FV-104 actuator latency', 66], ['Pump 2A bearing', 20], ['RCP-1B bearing wear', 7], ['4kV bus voltage', 5], ['FT-7 flow sensor', 2]], 'The valve FV-104 is the origin. The bearing of RCP-1B adds to the trouble, but started nothing.']
  };
  W.ttScreens = () => {
    const view = h('div', { class: 'mq-cards tt-screens' }), out = says();
    const pick = choice('Which screen do you open?', [['ia', 'Incident Analysis'], ['rc', 'Root Cause Graph'], ['both', 'Both']], show);
    function screen(k) {
      const [name, time, causes, advice] = SCREENS[k];
      return card(k === 'ia' ? 'c-violet' : 'c-blue', name, `EVT-2026-0418 \u00B7 ${time}`,
        h('div', { class: 'bars' }, ...causes.map(([c, p]) => h('div', { class: 'bar-row' + (/RCP-1B/.test(c) ? ' hot' : '') }, h('span', null, c), h('span', { class: 'bar' }, h('i', { style: `width:${p}%` })), h('b', null, p + '%')))),
        h('span', { class: 'small' }, advice));
    }
    function show(k) {
      pick.mark(k);
      view.replaceChildren(...(k === 'both' ? ['ia', 'rc'] : [k]).map(screen));
      out.textContent = k === 'both' ? 'The same incident number, two answers. The bearing of RCP-1B has 74% on one screen and 7% on the other. Even the times are different.' : 'You are the engineer on duty. Would you do what this screen says?';
    }
    show('ia');
    return widget(pick.el, view, out);
  };

  W.ttShared = () => story({
    label: 'How the two teams store the cause', start: 'Start the week',
    runs: {
      one: ['One shared record', [
        ['Both teams use the same class Incident, with one field PrimaryCause. It is empty.', null, 'empty', '\u2014', '\u2014'],
        ['The analysts look at the damage. They save \u201CRCP-1B bearing\u201D.', null, 'RCP-1B bearing', 'saved', '\u2014'],
        ['The diagnosis engineers follow the chain back to its start. They save \u201CFV-104 valve\u201D.', 'warn', 'FV-104 valve', 'lost', 'saved'],
        ['Maintenance reads the record. The worn bearing is no longer there, so nobody orders one.', 'bad', 'FV-104 valve', 'lost', 'saved']]],
      two: ['One model for each team', [
        ['Each team has its own model. They share only the number of the incident.', null, 'only the number', 'empty', 'empty'],
        ['The analysts save the worst damage: \u201CRCP-1B bearing\u201D.', null, 'only the number', 'worst damage: RCP-1B', 'empty'],
        ['The diagnosis engineers save the origin: \u201CFV-104 valve\u201D.', null, 'only the number', 'worst damage: RCP-1B', 'origin: FV-104'],
        ['Maintenance reads both, and the names say what each one means. It orders a bearing and repairs the valve.', 'ok', 'only the number', 'worst damage: RCP-1B', 'origin: FV-104']]]
    },
    cards: (now, run) => [
      card(run === 'one' ? 'c-rose' : 'c-blue', 'Shared', run === 'one' ? 'Incident.PrimaryCause' : 'IncidentId', h('span', null, now ? now[0] : 'waiting')),
      card('c-violet', 'Analysts', 'what is damaged?', h('span', null, now ? now[1] : 'waiting')),
      card('c-green', 'Diagnosis', 'what started it?', h('span', null, now ? now[2] : 'waiting'))]
  });

  W.ttAsk = () => W.sides({
    start: 'Four pairs of statements that don\u2019t seem to agree. For each one: is it one question or two?',
    all: 'This is the check to do before you draw any border.',
    sides: [['one', 'One question', 'one question: somebody is wrong'], ['two', 'Two questions', 'two questions: two models']],
    items: [
      ['Origin of the fault', '\u201CIt began in the valve.\u201D \u201CIt began in the bearing.\u201D', 'one', 'Both say where it began. An engineer has to check, and one record must be corrected.'],
      ['Cause', '\u201CThe most damaged part is the bearing.\u201D \u201CThe chain began in the valve.\u201D', 'two', 'Damage and origin are different things. The only problem is that both were called cause.'],
      ['Time of the trip', '\u201C14:21.\u201D \u201C17:12.\u201D', 'one', 'The reactor tripped once. If both records mean the same trip, one of them is wrong.'],
      ['Severity', '\u201CLow: one quiet warning.\u201D \u201CHigh: it can stop the plant.\u201D', 'two', 'One is about the alarm on the screen, the other about the consequences. Both can be true.']]
  });

  /* ---------- figure ---------- */
  const map = {
    w: 480, h: 336, title: 'Two contexts, one incident',
    svg: '<rect class="fs c-violet fdash" x="10" y="34" width="210" height="206" rx="14"/>' + T(20, 24, 'Incident Analysis', { cls: 'fbold', a: 'start' }) +
      box('report', 24, 50, 182, 54, 'c-violet', 'IncidentReport', 'what is damaged?') + box('damage', 24, 124, 182, 48, 'c-violet', 'DamageFinding', 'RCP-1B bearing') +
      box('origin', 24, 184, 182, 46, 'c-amber', 'ReportedOrigin', 'a copy, read only') +
      '<rect class="fs c-green fdash" x="260" y="34" width="210" height="206" rx="14"/>' + T(270, 24, 'Diagnostics', { cls: 'fbold', a: 'start' }) +
      box('case', 274, 50, 182, 54, 'c-green', 'RootCauseCase', 'what started it?') + box('verdict', 274, 184, 182, 46, 'c-green', 'Verdict', 'FV-104, signed') +
      arrow(365, 104, 365, 182) + arrow(274, 207, 208, 207) +
      T(240, 270, 'Diagnostics owns the word \u201Cverdict\u201D.', { cls: 'fsm fmuted' }) + T(240, 292, 'Incident Analysis shows it, translated into its own words,', { cls: 'fsm fmuted' }) + T(240, 312, 'and never changes it.', { cls: 'fsm fmuted' }),
    parts: {
      report: ['IncidentReport', 'The model of the analysts. It has times, damage and actions. It has no field called cause.'],
      damage: ['DamageFinding', 'What the analysts used to call the primary cause. Now the name says what it is.'],
      origin: ['ReportedOrigin', 'What Incident Analysis keeps of the verdict: the component and the date. If the verdict ever has to be corrected, that happens in Diagnostics.'],
      case: ['RootCauseCase', 'The model of the diagnosis: evidence, hypotheses, verdict. You will build it in the lesson about the aggregate.'],
      verdict: ['Verdict', 'The origin, with the name of the engineer who signed it. Only Diagnostics can create one.']
    },
    caption: 'Each dashed line is a border of meaning. The arrow between them is a translation. Tap a part.'
  };

  DDD.registerPattern({
    id: 'two-truths', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'DDD in one example',
    tagline: 'Two screens of one system name two different causes. Find out why, and why better classes won\u2019t repair it.',
    lesson: {
      why: `<p>NEXUS-1 is a teaching demonstrator of a power plant console. One day the engineer on duty opens incident <b>EVT-2026-0418</b> on two screens. One says that a worn bearing caused it. The other says that it was a slow valve. Which part should be repaired tonight?</p>
<p>Neither screen crashed, and every test was green. This lesson shows how correct programs can contradict each other, and the first tool of DDD against it.</p>
<p>Three people of the plant will come back in many lessons. <b>Ioanna</b> is a diagnosis engineer and knows how an investigation works. <b>Petros</b> works in operations and runs the nightly import. <b>Danai</b> audits the investigations and asks who decided what, and when.</p>`,
      concepts: [
        {
          title: 'The same incident, two answers',
          picture: '<p>You ask two doctors, \u201CWhat is wrong with me?\u201D One says, \u201CYour knee is badly swollen.\u201D The other says, \u201CYou are wearing the wrong shoes.\u201D They don\u2019t disagree. They answered different questions, and nobody noticed.</p>',
          guide: {
            see: 'Two screens of NEXUS-1. RCP-1B is a large pump, and FV-104 is a valve in the water supply. Each screen lists possible causes with a percentage.',
            play: ['Read the first screen. What would you repair?', 'Open <b>Root Cause Graph</b>. Would you still do the same?', 'Open <b>Both</b> and look for RCP-1B on each one.'],
            keep: 'Each screen is consistent on its own. The contradiction appears only when you put them side by side, and no test does that.'
          },
          see: { widget: 'ttScreens' },
          name: `<p>The part of the world that the software is about is the <dfn>domain</dfn>: here, pumps, valves, alarms and the people who investigate them. What a program knows about it is a <dfn>domain model</dfn>, a chosen simplification. NEXUS-1 has <b>two</b> models of one incident, and nobody decided that on purpose.</p>
<p>The percentages are illustrative scores that put the candidates in order. They are <b>not</b> probabilities, and 66 on one screen can\u2019t be compared with 74 on the other.</p>`
        },
        {
          title: 'Can\u2019t they share one record?',
          picture: '<p>Two families share a calendar with one line for each day. One writes \u201Cdentist\u201D, the other erases it and writes \u201Cfootball\u201D. A bigger pencil won\u2019t help. They need two lines.</p>',
          guide: {
            see: 'The usual first idea: \u201COne incident, so one class <code>Incident</code> with one field <code>PrimaryCause</code>.\u201D',
            play: ['Follow <b>One shared record</b> to the end. What does maintenance miss?', 'Choose <b>One model for each team</b> and compare.'],
            keep: 'One field can\u2019t hold the answers to two questions. The last one who saves wins, and the program doesn\u2019t even warn you.'
          },
          see: { widget: 'ttShared' },
          name: `<p>The words that a team and its experts share, in conversation and in code, are the <dfn>ubiquitous language</dfn>. Here two teams use the word <em>cause</em>, and each has a language of its own.</p>
<p>Notice what went wrong: the class <code>Incident</code> may be perfectly encapsulated. Good object-oriented design makes a class do its job well. It can\u2019t tell you that one class was given two jobs with the same name.</p>`
        },
        {
          title: 'A mistake, or two meanings?',
          picture: '<p>If two clocks in one room show different times, you repair one of them. If a clock in Athens and a clock in London show different times, you repair neither.</p>',
          guide: {
            see: 'Pairs of statements that seem to disagree. Some are real contradictions. In others, people talk about different things.',
            play: ['For each pair ask: \u201CAre these two answers to <b>one</b> question?\u201D', 'Choose, and read the reason.'],
            keep: 'Two answers to one question: somebody is wrong, so correct the data. Two questions with one word: nobody is wrong, so separate the models.'
          },
          see: { widget: 'ttAsk' },
          name: `<p>This is the finest distinction of the lesson, and both mistakes are expensive. If you separate the models too quickly, a real error can hide behind the border. If you merge them too quickly, a correct answer disappears.</p>
<p>You can\u2019t decide it by reading code. You have to ask: \u201CWhen you say <em>cause</em>, what do you do next?\u201D The analyst orders a part. The diagnosis engineer looks for the start of the chain. Now you know that there are two questions. The two different times on the screens are another matter: that one looks like a mistake.</p>`
        },
        {
          title: 'Draw the border',
          picture: '<p>A border between two countries doesn\u2019t stop anybody from traveling. It tells you which law holds on each side, and where you have to show your passport.</p>',
          see: { figure: map },
          name: `<p>A border inside which every word has one meaning is a <dfn>bounded context</dfn>. The two contexts share only the <b>id</b> of the incident. When a fact crosses the border, it is translated into the words of the other side.</p>
<p>The names of the contexts are ours to choose. The screen is called Root Cause Graph, and the context behind it is called <b>Diagnostics</b>, because diagnosing is what its people do. A <em>root cause</em> is one word inside it.</p>
<p>And each fact has <b>one owner</b>. Incident Analysis may show the verdict, but only Diagnostics can issue one. A drawing of all contexts and their relationships is a <dfn>context map</dfn>.</p>
<p>A bounded context is a border of <b>meaning</b>. It is not automatically a microservice, a database or a folder. Here, two C# projects in the same program are enough.</p>`
        }
      ],
      critical: `<p>In Robyn Lutz\u2019s study of the Voyager and Galileo spacecraft, the safety-related <b>interface</b> faults came mostly from communication errors <b>between</b> teams and not inside one team: 93% on Voyager and 72% on Galileo (<a href="https://www.academia.edu/845001/Analyzing_software_requirements_errors_in_safety_critical_embedded_systems" target="_blank" rel="noopener">Lutz, 1993</a>). A context map makes these places visible.</p>
<p><b>The limit:</b> the study doesn\u2019t test DDD. And a border between models is not a safety barrier. It separates meanings, not equipment. <a href="#/why">How strong is the argument for critical systems?</a></p>`,
      dev: [
        'Before you add a field to a shared class, ask who will read it and what they will do with it. Two different answers are a warning.',
        'The same class name in two namespaces is not duplication, as long as the meanings are different.',
        'Let contexts refer to each other by id. Don\u2019t pass the objects of one model to another.',
        'Translate at one place, in a method with a name. If the other side changes, that is the only place you have to open.'
      ],
      code: `namespace Nexus.Diagnostics
{
    // The owner of the word. Only this context creates a verdict.
    public sealed record Verdict(string IncidentId, string Origin, string SignedBy, DateTimeOffset SignedAt);
}

namespace Nexus.IncidentAnalysis
{
    public sealed record DamageFinding(string Component, string Description);

    // What this context keeps of a verdict, in its own words.
    public sealed record ReportedOrigin(string Component, DateOnly DecidedOn);

    public sealed class IncidentReport(string incidentId)
    {
        private readonly List<DamageFinding> _damage = [];

        public string IncidentId { get; } = incidentId;
        public IReadOnlyList<DamageFinding> Damage => _damage.AsReadOnly();
        public ReportedOrigin? Origin { get; private set; }

        public void Add(DamageFinding finding) => _damage.Add(finding);

        // The border: the only method that knows both languages.
        public void Learn(Diagnostics.Verdict verdict)
        {
            if (verdict.IncidentId != IncidentId)
                throw new ArgumentException("This verdict is about another incident.", nameof(verdict));
            Origin = new ReportedOrigin(verdict.Origin, DateOnly.FromDateTime(verdict.SignedAt.UtcDateTime));
        }
    }
}`,
      codeNote: 'There is no property called <code>PrimaryCause</code> any more. Inside one program this direct translation is fine. Between separate programs, the verdict would travel as a message; technical design shows how.',
      myths: [
        ['\u201CGood object-oriented design would have prevented this.\u201D', 'OOD helps you build each class well. Here both classes were built well. What was missing is a conversation about a word. <a href="#/why/ood-and-ddd">OOD and DDD, side by side</a>.'],
        ['\u201CTwo models of one thing are duplication.\u201D', 'Duplication is one piece of <b>knowledge</b> in two places. Damage and origin are two pieces of knowledge that happened to share a name.'],
        ['\u201CEvery bounded context is a microservice.\u201D', 'A context is about meaning, a service is about deployment. Start with projects in one program, and split later if you have a reason.'],
        ['\u201CUbiquitous language means one dictionary for the company.\u201D', 'It is ubiquitous inside one context: in the talk, the tests and the code of one team.']
      ],
      keep: [
        'Two correct programs can contradict each other when one word has two meanings.',
        'First ask: one question or two? One question means a mistake to correct. Two questions mean two models.',
        'A bounded context is a border inside which every word has one meaning.',
        'Every fact has one owner. Others keep an id, or a translated copy that they never change.'
      ],
      next: 'scattered-rules',
      sprint: 'nexus-1'
    },
    quiz: [
      { q: 'Two screens show different causes for the same incident. What should you do first?', options: ['Show the average of both percentages', 'Ask each team what it means by cause', 'Delete the screen with the lower score', 'Move both screens to one shared class'], answer: 1, explain: 'Until you know if they answer the same question, you can\u2019t know if one of them is wrong.' },
      { q: 'What is a bounded context?', options: ['A program that is deployed and started on its own', 'A database with its own users', 'A border inside which every word has one meaning', 'A folder with the classes of one team'], answer: 2, explain: 'It is a border of meaning. It can later become a project, a service or a database, but it doesn\u2019t have to.' },
      { q: 'Two records give a different time for the same reactor trip. What is this most likely?', options: ['Two meanings, so we need two contexts', 'Normal, because every team has its own time', 'A reason for a shared class', 'A contradiction: one is wrong'], answer: 3, explain: 'The trip happened once. It is one question with two answers, so somebody has to correct a record.' },
      { q: 'Incident Analysis wants to show the verdict of Diagnostics. How?', options: ['It keeps a translated copy that it never changes', 'It writes its own verdict with the same name', 'It gets the RootCauseCase object and edits it', 'It asks the user to type the verdict again'], answer: 0, explain: 'Diagnostics owns the verdict. Others can show it in their own words, but only the owner can change it.' },
      { q: 'Why was a well-encapsulated class Incident not enough?', options: ['Its fields should have been public', 'It was missing an interface for each of the two screens', 'One class had to answer two different questions', 'It was too small for two teams'], answer: 2, explain: 'Encapsulation protects the field. It can\u2019t tell you that the field means two things.' },
      { q: 'What do the two contexts share about incident EVT-2026-0418?', options: ['The class RootCauseCase', 'Only its id', 'One table with a field for the cause', 'The percentages of the candidates'], answer: 1, explain: 'The id says which incident both are talking about. Everything else is translated when it crosses the border.' }
    ]
  });
})();
