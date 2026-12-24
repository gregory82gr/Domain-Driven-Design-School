/* Lesson: The aggregate RootCauseCase, with the Aggregate lab. The rules and messages are those of sprint 3 (labs/01-nexus). */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  /* ---------- widgets ---------- */
  W.rcDoor = () => story({
    label: 'Who knows the rule?', start: 'Try to close the case',
    runs: {
      open: ['The callers check', [
        ['The Root Cause screen checks if there is evidence. There is none, so its button stays gray.', 'ok', 'Open', 'no evidence', 'the screen'],
        ['The nightly import closes old cases. Nobody told it about the rule. It writes Status = "Closed".', 'bad', 'Closed', 'no evidence', 'nobody'],
        ['Next month somebody writes a third program. Will they find the check inside the screen?', 'warn', 'Closed', 'no evidence', 'nobody']]],
      door: ['The case checks', [
        ['The screen asks the case to close. The case says: a case can\u2019t close without evidence.', 'ok', 'Open', 'no evidence', 'the case'],
        ['The import asks the same case and gets the same answer.', 'ok', 'Open', 'no evidence', 'the case'],
        ['A third program can\u2019t get it wrong either. There is no other way to close a case.', 'ok', 'Open', 'no evidence', 'the case']]]
    },
    cards: now => [card(now && now[0] === 'Closed' ? 'c-rose' : 'c-green', 'Case RCA-1', now ? now[1] : 'no evidence', h('span', { class: 'mq-val' }, now ? now[0] : 'Open')), card('c-blue', 'Who checked?', null, h('span', null, now ? now[2] : 'waiting'))]
  });

  /* The Aggregate lab: the same rules, in the same order, as RootCauseCase.cs. */
  const RULES = [
    ['open', 'A closed case doesn\u2019t change', 'MustBeOpen()'],
    ['evidence', 'No verdict without evidence', '_evidence.Count == 0'],
    ['signed', 'Somebody signs the verdict', 'IsNullOrWhiteSpace(issuedBy)'],
    ['known', 'The verdict is one of the hypotheses', 'Find(cause) ?? throw'],
    ['ruledout', 'A rejected hypothesis can\u2019t be the verdict', 'hypothesis.IsRejected'],
    ['reason', 'A rejection has a reason', 'IsNullOrWhiteSpace(reason)'],
    ['back', 'A rejected hypothesis stays rejected', 'known.IsRejected']];
  function newCase() {
    const s = { evidence: 0, hyps: [], verdict: null };
    const find = c => s.hyps.find(x => x.cause === c);
    const no = (rule, msg) => { throw Object.assign(new Error(msg), { rule }); };
    const open = () => { if (s.verdict) no('open', 'Case RCA-1 is closed.'); };
    return {
      s,
      leading: () => s.hyps.filter(x => !x.why).sort((a, b) => b.score - a.score)[0],
      addEvidence() { open(); s.evidence++; return 'Evidence added.'; },
      score(cause, score) {
        open();
        const k = find(cause);
        if (!k) s.hyps.push({ cause, score, why: null });
        else if (k.why) no('back', `${cause} was rejected: ${k.why}`);
        else k.score = score;
        return `${cause} has a score of ${Math.round(score * 100)}%.`;
      },
      reject(cause, why) {
        open();
        if (!why) no('reason', 'A rejection needs a reason.');
        const k = find(cause) || no('known', `${cause} is not a hypothesis of this case.`);
        if (k.why) no('back', `${cause} is already rejected.`);
        k.why = why;
        return `${cause} is rejected, and it stays in the case with its reason.`;
      },
      close(cause, by) {
        open();
        if (!by) no('signed', 'Somebody must sign the verdict.');
        if (!s.evidence) no('evidence', 'A case can\u2019t close without evidence.');
        const k = find(cause) || no('known', `${cause} is not a hypothesis of this case.`);
        if (k.why) no('ruledout', `${cause} was rejected, so it can\u2019t be the verdict.`);
        s.verdict = { cause, score: k.score, by };
        return `Closed. Verdict: ${cause}, ${Math.round(k.score * 100)}%, signed by ${by}.`;
      }
    };
  }
  W.rcLab = () => {
    let c, log;
    const seen = new Set();
    const state = h('div', { class: 'mq-cards' }), out = h('ol', { class: 'mq-steps', 'aria-live': 'polite' }), rules = h('ul', { class: 'rule-list' }), count = says();
    const pick = (label, options) => { const el = h('select', { class: 'speed', 'aria-label': label }, ...options.map(([v, t]) => h('option', { value: v }, t))); return el; };
    const CAUSES = [['FV-104', 'FV-104 valve'], ['RCP-1B', 'RCP-1B bearing'], ['FT-7', 'FT-7 sensor'], ['bad luck', 'bad luck']];
    const cause = pick('Cause', CAUSES), points = pick('Score', [['0.66', '66%'], ['0.07', '7%'], ['0.02', '2%'], ['0.9', '90%']]),
      why = pick('Reason', [['the sensor checks out healthy', 'with a reason'], ['', 'without a reason']]), by = pick('Signature', [['engineer-2210', 'signed by engineer-2210'], ['', 'not signed']]);
    const run = (code, f) => {
      try { log.push([code, 'ok', f()]); } catch (e) { if (!e.rule) throw e; seen.add(e.rule); log.push([code, 'bad', 'Refused: ' + e.message]); }
      show();
    };
    const q = v => (v ? `"${v}"` : '""');
    const row = (label, ...kids) => h('div', { class: 'cmd-row' }, h('b', null, label), ...kids);
    const cmds = h('div', { class: 'cmd-rows' },
      row('Cause', cause),
      row('Evidence', btn('AddEvidence', () => run('AddEvidence(valve was slow)', () => c.addEvidence()), 'btn-primary')),
      row('Hypothesis', points, btn('Score', () => run(`Score(${q(cause.value)}, ${points.value})`, () => c.score(cause.value, +points.value)), 'btn-primary')),
      row('Rule it out', why, btn('Reject', () => run(`Reject(${q(cause.value)}, ${q(why.value)})`, () => c.reject(cause.value, why.value)), 'btn-primary')),
      row('Verdict', by, btn('CloseWithVerdict', () => run(`CloseWithVerdict(${q(cause.value)}, ${q(by.value)})`, () => c.close(cause.value, by.value)), 'btn-primary')));
    function show() {
      const lead = c.leading(), v = c.s.verdict;
      state.replaceChildren(
        card(v ? 'c-violet' : 'c-green', 'Case RCA-1', `unit U1 \u00B7 ${c.s.evidence} evidence`, h('span', { class: 'mq-val' }, v ? 'Closed' : 'Open'), h('span', null, v ? `${v.cause}, ${Math.round(v.score * 100)}%, ${v.by}` : 'no verdict')),
        card('c-blue', 'Hypotheses', lead ? `leading: ${lead.cause}` : 'none yet', ...c.s.hyps.map(x => h('span', { class: x.why ? 'struck' : '' }, `${x.cause} ${Math.round(x.score * 100)}%`, x.why ? h('small', null, ` rejected: ${x.why}`) : null))));
      const last = log.slice(-4);
      out.replaceChildren(...(last.length ? last.map(([code, kind, text]) => h('li', { class: kind }, h('code', null, code), ' ', text)) : [h('li', null, 'The case is open and empty. Send it a command.')]));
      out.start = Math.max(1, log.length - 3);
      rules.replaceChildren(...RULES.map(([k, text, code]) => h('li', { class: seen.has(k) ? 'on' : '' }, h('span', { 'aria-hidden': 'true' }, seen.has(k) ? '\u2713' : '\u25CB'), h('span', null, seen.has(k) ? text : 'A rule you haven\u2019t met yet', seen.has(k) ? h('code', null, code) : null))));
      count.textContent = seen.size === RULES.length ? 'You have met all seven rules. You know this aggregate better than most users of it.' : `Rules that have said no to you: ${seen.size} of ${RULES.length}.`;
    }
    const reset = () => { c = newCase(); log = []; show(); };
    reset();
    return widget(cmds, state, out, h('div', { class: 'btn-row' }, btn('Open a new case', reset)), count, rules);
  };

  W.rcSort = () => W.sides({
    start: 'Six things that have to do with a case. Does a rule of the case need them inside?',
    all: 'Small aggregate, clear rules.',
    sides: [['in', 'Inside', 'inside the case'], ['id', 'Only the id', 'outside, known by its id']],
    items: [
      ['Evidence', 'the valve was slow', 'in', 'The rule \u201Cno verdict without evidence\u201D has to count it.'],
      ['Reactor unit', 'U1', 'id', 'The case notes which unit it is about. The unit has its own life and its own rules.'],
      ['Hypotheses', 'FV-104, RCP-1B, FT-7', 'in', 'The verdict must be one of them, and a rejected one must stay rejected.'],
      ['Engineer', 'engineer-2210', 'id', 'The case keeps who signed. It doesn\u2019t need the address or the training record.'],
      ['Verdict', 'FV-104, signed', 'in', 'It decides whether the case is open or closed.'],
      ['Repair order', 'replace the valve', 'id', 'It begins after the case is closed, and other people work on it. It can refer to the case.']]
  });

  W.rcNo = () => W.sides({
    start: 'Five requests that somebody refuses. Who should say no?',
    all: 'Three kinds of no, in three places.',
    sides: [['vo', 'Value object', 'the value object'], ['ag', 'The case', 'the aggregate'], ['desk', 'Around it', 'the code around the case']],
    items: [
      ['Score 66', 'on a scale from 0 to 1', 'vo', 'The number makes no sense, whatever the case looks like.'],
      ['Close now', 'but there is no evidence', 'ag', 'You have to look into the case to know.'],
      ['Add evidence', 'to a closed case', 'ag', 'The evidence is fine. The state of the case is the reason.'],
      ['Open RCA-1', 'but RCA-1 already exists', 'desk', 'A case can\u2019t know about other cases. Whoever keeps all the cases has to check, and a unique key in the database makes it certain.'],
      ['Tag \u201Cvalve\u201D', 'not a signal tag', 'vo', 'The text alone is enough to refuse it.']]
  });

  /* ---------- figure ---------- */
  const inside = {
    w: 480, h: 352, title: 'One door, one border',
    svg: '<rect class="fs c-green fdash" x="110" y="46" width="360" height="236" rx="14"/>' + T(122, 36, 'Aggregate: the whole group', { cls: 'fbold', a: 'start' }) +
      box('root', 150, 66, 280, 60, 'c-green', 'RootCauseCase', 'the root: checks every rule') +
      box('ev', 124, 188, 100, 66, 'c-blue', 'Evidence', 'value') + box('hyp', 236, 188, 108, 66, 'c-violet', 'Hypothesis', 'entity') + box('ver', 356, 188, 100, 66, 'c-blue', 'Verdict', 'value') +
      arrow(200, 126, 176, 186) + arrow(290, 126, 290, 186) + arrow(380, 126, 404, 186) +
      box('caller', 6, 74, 84, 44, 'c-amber', 'Caller') + arrow(90, 96, 148, 96) +
      box('unit', 124, 300, 200, 44, 'c-amber', 'Unit U1', null, { dash: true }) + DDD.uk.line(150, 112, 117, 112, { end: 'none', dash: true }) + DDD.uk.line(117, 112, 117, 322, { end: 'none', dash: true }) + DDD.uk.line(117, 322, 124, 322, { dash: true, end: 'none' }) + T(334, 327, 'known only by its id', { cls: 'fsm fmuted', a: 'start' }),
    parts: {
      root: ['RootCauseCase, the aggregate root', 'The only object that outside code can ask for a change. It is one class. The aggregate is everything inside the dashed line.'],
      ev: ['Evidence', 'A value object. Equal evidence is the same evidence, so the case doesn\u2019t count it twice.'],
      hyp: ['Hypothesis', 'An entity inside the aggregate: its score changes, and it stays the same hypothesis. Everybody can read it. Its methods for changes are <code>internal</code>, so other projects can\u2019t call them.'],
      ver: ['Verdict', 'A value object that is created once, when the case closes.'],
      caller: ['The caller', 'A screen or a nightly job. It talks to the root and never to a hypothesis.'],
      unit: ['The reactor unit', 'Another aggregate. The case holds only <code>UnitId</code>.']
    },
    caption: 'The aggregate is the house, and the root is its door. Tap a part.'
  };

  DDD.registerPattern({
    id: 'root-cause-case', section: 'tactical', kind: 'lesson', category: 'Building blocks', minutes: 25,
    name: 'The aggregate: a case that guards itself',
    tagline: 'Put the rules of an investigation into the case itself, and try to break them in the Aggregate lab.',
    lesson: {
      why: `<p>An investigation in NEXUS-1 has clear rules. No verdict without evidence. Somebody signs. What was ruled out stays on record. Everybody agrees on them, and still the nightly import closed 40 cases that had no evidence.</p>
<p>The rules were in the code, in one screen. This lesson puts them where nobody can walk around them.</p>`,
      before: ['value-objects'],
      concepts: [
        {
          title: 'A rule that nobody owns',
          picture: '<p>\u201CThe last one to leave turns off the light.\u201D In a house with one person, that works. In an office with fifty people, everybody thinks that somebody else is the last one.</p>',
          guide: {
            see: 'A case without evidence. Several programs want to close it.',
            play: ['Follow <b>The callers check</b>. Which program breaks the rule, and is it the fault of its author?', 'Choose <b>The case checks</b> and compare.'],
            keep: 'A rule that every caller has to remember will be forgotten by one of them. A rule inside the case can\u2019t be.'
          },
          see: { widget: 'rcDoor' },
          name: `<p>A rule that must be true in every saved state is an <dfn>invariant</dfn>: \u201Ca closed case has a verdict, and a verdict has evidence\u201D.</p>
<p>A check in a screen is <dfn>input validation</dfn>. It is polite: it tells the user early and in a friendly way. Keep it! But it is not the guard. The guard is the object that owns the data.</p>`
        },
        {
          title: 'The Aggregate lab',
          picture: '<p>A good notary doesn\u2019t need you to know the law. You say what you want. The notary does it, or says no and tells you why.</p>',
          guide: {
            title: 'How to use the lab (start here)',
            see: 'One open case with seven rules. You send it commands, as a screen or an import would. The rules are hidden until one of them refuses you.',
            play: ['Choose a cause and press <b>CloseWithVerdict</b> at once. Read the answer.', 'Now do it properly: add evidence, score FV-104 with 66%, and close.', 'Open a new case and try to break it. Can you meet <b>all seven rules</b>?'],
            keep: 'You never set a field. You asked, and the case decided. Whatever you tried, the case never told two stories at once.'
          },
          see: { widget: 'rcLab' },
          name: `<p>A group of objects that is changed as one unit, under common rules, is an <dfn>aggregate</dfn>. The one object that others may talk to is its <dfn>aggregate root</dfn>.</p>
<p>The methods have the names of what people do: <code>Reject</code>, <code>CloseWithVerdict</code>. There is no <code>SetStatus</code>. The status isn\u2019t even stored. A case with a verdict <b>is</b> closed, so the two can\u2019t disagree.</p>`
        },
        {
          title: 'The house and its door',
          picture: '<p>When you ring at a house, you talk to whoever opens the door. You don\u2019t climb through a window to move the furniture, even if the window is open.</p>',
          see: { figure: inside },
          name: `<p><b>Aggregate</b> and <b>aggregate root</b> are not the same. The aggregate is the whole group inside the border. The root is one class in it.</p>
<p>In C#, a list can be a window. <code>public List&lt;Hypothesis&gt; Hypotheses</code> lets anybody call <code>Clear()</code>. Return <code>_hypotheses.AsReadOnly()</code> and not only the interface <code>IReadOnlyList</code>: if you return the list itself, a caller can cast it back to <code>List</code> and change it.</p>`
        },
        {
          title: 'What belongs inside?',
          picture: '<p>Your passport contains your photo. It doesn\u2019t contain your country. It says which one it is.</p>',
          guide: {
            see: 'Six things that are connected to a case.',
            play: ['For each one ask: \u201CDoes a rule of the case need it at the moment of saving?\u201D', 'If yes, it goes inside. If not, the id is enough.'],
            keep: 'Being connected is not a reason to be inside. In a real plant, everything is connected to everything.'
          },
          see: { widget: 'rcSort' },
          name: `<p>The border of an aggregate is a <dfn>consistency boundary</dfn>: everything inside is right together, after every save. What lies outside may follow a moment later. It is another kind of border than a bounded context. That one is about <b>meaning</b>, and many aggregates fit inside it.</p>
<p>This is where DDD goes a step beyond encapsulation. An object protects its own fields. An aggregate protects a rule that covers <b>several</b> objects, and tells you what to load and save in one piece.</p>`
        },
        {
          title: 'Three kinds of no',
          picture: '<p>At the airport, the machine refuses a ticket it can\u2019t read. The officer refuses a passport that has expired. The airline refuses a seat that is already taken. Each one knows something that the others don\u2019t.</p>',
          guide: {
            see: 'Five requests that must be refused.',
            play: ['For each one ask: \u201CWhat do I have to know in order to say no?\u201D', 'Only the value? Then the value object. The state of the case? Then the aggregate. All the cases? Then the code around them.'],
            keep: 'A rule belongs to the smallest thing that knows enough to check it.'
          },
          see: { widget: 'rcNo' },
          name: `<p>In the project we use two kinds of exceptions. <code>ArgumentException</code> means that the <b>call</b> makes no sense and never will. <code>DomainRuleViolation</code> means that the request makes sense, and a rule says no <b>now</b>.</p>
<p>The difference reaches the user. The first is a bug report. The second is a normal answer: \u201CThis case has no evidence yet.\u201D</p>`
        }
      ],
      critical: `<p>In a critical system you want to be able to show where a rule is enforced and how it is tested. An aggregate gives you one place and tests that an expert can read, such as <code>A_case_cannot_close_without_evidence</code>. That makes it easier to trace a requirement to the code.</p>
<p><b>The limit:</b> testing an invariant is not proving it. Tests show the paths that you tried. Where a proof is required, teams use formal methods, for example TLA+ or PVS. The invariants of the model are a good beginning for such a specification. And an aggregate keeps <b>data</b> consistent. It is not a safety function of the plant.</p>`,
      dev: [
        'Give the root methods with names of the business. If you want to write <code>Set\u2026</code>, ask what really happens.',
        'Calculate what you can. <code>Status</code> comes from <code>Verdict</code>, so they can\u2019t contradict each other.',
        'Check everything first, change afterwards. A refused command leaves the case exactly as it was.',
        'Pass the time in as a value. The case doesn\u2019t need a clock, and the test decides what time it is.',
        'Load and save the whole aggregate. There is no repository for hypotheses.'
      ],
      code: `public sealed class RootCauseCase
{
    private readonly List<Evidence> _evidence = [];
    private readonly List<Hypothesis> _hypotheses = [];

    public string Id { get; }
    public string UnitId { get; }                       // another aggregate: only its id
    public Verdict? Verdict { get; private set; }
    public CaseStatus Status => Verdict is null ? CaseStatus.Open : CaseStatus.Closed;
    public IReadOnlyList<Hypothesis> Hypotheses => _hypotheses.AsReadOnly();

    // ... Open, AddEvidence, Score ...

    public void Reject(string cause, string reason)
    {
        MustBeOpen();
        if (string.IsNullOrWhiteSpace(reason)) throw new DomainRuleViolation("A rejection needs a reason.");
        var hypothesis = Find(cause) ?? throw new DomainRuleViolation($"{cause} is not a hypothesis of this case.");
        if (hypothesis.IsRejected) throw new DomainRuleViolation($"{cause} is already rejected.");
        hypothesis.Reject(reason);                      // it stays in the case: ruling it out is part of the story
    }

    public void CloseWithVerdict(string cause, string issuedBy, DateTimeOffset issuedAt)
    {
        MustBeOpen();
        if (string.IsNullOrWhiteSpace(issuedBy)) throw new DomainRuleViolation("Somebody must sign the verdict.");
        if (_evidence.Count == 0) throw new DomainRuleViolation("A case can't close without evidence.");
        var hypothesis = Find(cause) ?? throw new DomainRuleViolation($"{cause} is not a hypothesis of this case.");
        if (hypothesis.IsRejected) throw new DomainRuleViolation($"{cause} was rejected, so it can't be the verdict.");
        Verdict = new Verdict(cause, hypothesis.Confidence, issuedBy, issuedAt);
    }
}`,
      codeNote: 'An extract from the solution of <a href="#/labs/nexus-3">sprint 3</a>. The complete class is in the project, with a test for every rule.',
      myths: [
        ['\u201CThe aggregate is the class RootCauseCase.\u201D', 'That is the root. The aggregate also includes its evidence, its hypotheses and the verdict.'],
        ['\u201CIf the setters are private, the model is safe.\u201D', 'A public <code>SetStatus(string)</code> is a setter with another name. Ask who makes the decision: the object or the caller?'],
        ['\u201CThe highest score is the verdict.\u201D', 'The highest score is the leading <b>hypothesis</b>. It becomes a verdict when a person signs it.'],
        ['\u201CNow the validation in the screen is useless.\u201D', 'It still helps the user. It is just no longer the only thing between a mistake and your data.']
      ],
      keep: [
        'An invariant is a rule that is true in every saved state.',
        'An aggregate is a group that keeps its invariants together. The root is its only door.',
        'Inside goes what a rule needs. For everything else, the id is enough.',
        'Ask the object to do something. Don\u2019t set its data.',
        'A rule belongs to the smallest thing that knows enough to check it.'
      ],
      next: 'aggregate-size',
      sprint: 'nexus-3'
    },
    quiz: [
      { q: 'What is the difference between an aggregate and its root?', options: ['There is none, they are two names for one class', 'The aggregate is the whole group, the root is its only door', 'The root is the database table of the aggregate', 'The aggregate is the base class of the root'], answer: 1, explain: 'RootCauseCase is the root. The aggregate is the case together with its evidence, hypotheses and verdict.' },
      { q: 'The screen already checks that there is evidence. Why check again in the case?', options: ['Because the screen may be slow', 'Because two checks are always better', 'Because other callers don\u2019t know the rule', 'Because C# requires it'], answer: 2, explain: 'The check in the screen helps its users. Only the check in the case holds for everybody.' },
      { q: 'How should a case know the reactor unit it is about?', options: ['It holds the id of the unit', 'It holds the Unit object with its alarms', 'It holds a list of all units', 'It inherits from Unit'], answer: 0, explain: 'No rule of the case needs the unit itself. The unit is another aggregate with its own rules.' },
      { q: 'Two cases must not have the same id. Who can check that?', options: ['The case, in its constructor', 'The value object SignalTag', 'The hypothesis with the highest score', 'The code that keeps all the cases'], answer: 3, explain: 'One case doesn\u2019t know the others. The code around them checks, and a unique key in the database makes it certain.' },
      { q: 'What happens to a hypothesis that is rejected?', options: ['It is removed, so that the list stays short', 'It stays in the case with its reason', 'It becomes the verdict of another case', 'Its score is set to 0'], answer: 1, explain: 'What was ruled out, and why, is part of the investigation. If you delete it, nobody can check it later.' },
      { q: 'Why does Status have no setter?', options: ['A property of an enum type can\u2019t have a setter', 'To save memory when there are many cases', 'It follows from the verdict, so they can\u2019t disagree', 'EF Core doesn\u2019t allow setters in an aggregate'], answer: 2, explain: 'A case with a verdict is closed. If the status were stored separately, somebody could change one and forget the other.' }
    ]
  });
})();
