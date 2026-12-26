/* Lesson: Subdomains and core domain. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.sdKinds = () => W.sides({
    start: 'Six parts of the NEXUS-1 demonstrator. What kind of subdomain is each one?',
    all: 'If you had made everything core, the word would have told you nothing.',
    sides: [['core', 'Core', 'core: here we want to be better than others'], ['sup', 'Supporting', 'supporting: needed, and special to us'], ['gen', 'Generic', 'generic: everybody needs the same']],
    items: [
      ['Root cause reasoning', 'from an alarm flood to a tested explanation', 'core', 'It is the reason why NEXUS-1 exists.'],
      ['Login and permissions', 'who may do what', 'gen', 'Thousands of systems need exactly this. Use a proven product.'],
      ['Alarm management', 'the life of an alarm', 'sup', 'The diagnosis needs it, and it has rules of its own. But nobody chooses NEXUS-1 because of its alarm list.'],
      ['Digital twin', 'compares the model with the measured plant', 'core', 'The other half of what makes the demonstrator special.'],
      ['Instrumentation', 'which signals exist, and how they are named', 'sup', 'Without stable signals there is no diagnosis. It feeds the core.'],
      ['Sending notifications', 'e-mail and text messages', 'gen', 'Buy it, and forget it.']]
  });

  /* Ten people, three parts. */
  W.sdTeam = () => {
    const parts = [['core', 'Root cause (core)', 'c-green'], ['sup', 'Alarms (supporting)', 'c-blue'], ['gen', 'Login (generic)', 'c-amber']];
    let n;
    const view = h('div', { class: 'mq-cards' }), out = says();
    const left = () => 10 - n.core - n.sup - n.gen;
    function verdict() {
      if (left()) return `${left()} of 10 people have no work yet.`;
      if (n.gen >= 4) return 'You are building a beautiful login. Your users have seen one before.';
      if (n.gen === 0) return 'Nobody takes care of the login. Even a product that you buy has to be installed and updated. One person is enough.';
      if (n.core === 0) return 'Nobody works on the reason why the system exists.';
      if (n.sup === 0) return 'The diagnosis is brilliant, and the alarms it needs arrive in a mess. Supporting doesn’t mean unimportant.';
      if (n.core >= 5) return 'Most of the effort goes where you are special, and the rest is covered. That is what the three words are for.';
      return 'Everything works, and nothing is excellent. That is how most systems are built without a decision.';
    }
    function show() {
      view.replaceChildren(...parts.map(([k, name, c]) => card(c, name, null, h('span', { class: 'mq-val' }, String(n[k])),
        h('div', { class: 'btn-row' }, btn('−', () => { if (n[k]) n[k]--; show(); }), btn('+', () => { if (left()) n[k]++; show(); })))));
      view.querySelectorAll('.btn-row').forEach((r, i) => { r.children[0].setAttribute('aria-label', 'One person less: ' + parts[i][1]); r.children[1].setAttribute('aria-label', 'One person more: ' + parts[i][1]); });
      out.textContent = verdict();
    }
    const reset = () => { n = { core: 3, sup: 3, gen: 4 }; show(); };
    reset();
    return widget(view, out, h('div', { class: 'btn-row' }, btn('Start over', reset)));
  };

  W.sdDepends = () => W.sides({
    start: 'The same activity in different organizations. Is it core there?',
    all: 'The activity didn’t change. The purpose of the organization did.',
    sides: [['core', 'Core there', 'core for them'], ['not', 'Not core there', 'not core for them']],
    items: [
      ['Login', 'at a company that sells login systems', 'core', 'For them it is the product.'],
      ['Login', 'at a hospital', 'not', 'It must work well, but nobody chooses a hospital for its login.'],
      ['Route planning', 'at a parcel service', 'core', 'A better route is money, every day.'],
      ['Route planning', 'at a bakery with two vans', 'not', 'A map application is enough.'],
      ['Currency conversion', 'at a bank’s foreign exchange desk', 'core', 'It is their business, with rules that competitors would like to see.'],
      ['Currency conversion', 'in a web shop', 'not', 'Take the rate of a provider and multiply.']]
  });

  DDD.registerPattern({
    id: 'subdomains', section: 'strategic', kind: 'lesson', category: 'Language and domain', minutes: 15,
    name: 'Subdomains and core domain',
    tagline: 'You can’t do everything equally well. Decide where your best work goes, and be proud of what you don’t build.',
    lesson: {
      why: `<p>The team of NEXUS-1 is proud of its permission system: roles, groups, inheritance, a language for rules. It took eight months. The diagnosis of incidents, which is the reason for the whole system, was written by a trainee in the last three weeks.</p>
<p>Nobody decided this. It happened because nobody had said aloud which part matters most.</p>`,
      before: ['ubiquitous-language'],
      concepts: [
        {
          title: 'Three kinds of parts',
          picture: '<p>A restaurant lives from its kitchen. It also needs a wine list that fits its food. And it needs electricity, but nobody comes for the electricity.</p>',
          guide: {
            see: 'Six parts of NEXUS-1.',
            play: ['For each one ask: “Would anybody choose this system because of this part?” If yes, it is core.', 'If no: “Could we buy exactly this?” If yes, it is generic. If not, supporting.'],
            keep: 'Two questions are enough to sort a whole system. The difficult part is to accept that most of it is not core.'
          },
          see: { widget: 'sdKinds' },
          name: `<p>A <dfn>subdomain</dfn> is a part of the business problem. The <dfn>core domain</dfn> is where you want to be better than others. A <dfn>supporting subdomain</dfn> is needed and special to you, but not a reason to choose you. A <dfn>generic subdomain</dfn> is the same for everybody.</p>
<p>Subdomains belong to the <b>problem</b>. You find them by looking at the business, not at your menu or your tables. One screen can show data from four of them.</p>`
        },
        {
          title: 'Effort is limited',
          picture: '<p>You have one free evening. You can clean every room a little, or cook a wonderful dinner in a kitchen that is clean enough.</p>',
          guide: {
            see: 'Ten people and three parts. This is how the work was divided until now.',
            play: ['Move people until you like the result. Read the comment each time.', 'Try to give the core everything. What happens?'],
            keep: 'The three words are useful only if they change something: who works where, what you buy, and where you accept “good enough”.'
          },
          see: { widget: 'sdTeam' },
          name: `<p>The kind of a subdomain suggests a style. Core: your best people, a rich model, close contact with experts. Supporting: simple and clean, perhaps CRUD. Generic: buy it, or use a library.</p>
<p>Generic is <b>not</b> a word for “bad quality”. A bought login must work perfectly. You only don’t need to <b>invent</b> it.</p>`
        },
        {
          title: 'It depends on who you are',
          picture: '<p>For a taxi driver, driving is the profession. For a surgeon on the way to work, it is just a way to arrive.</p>',
          guide: {
            see: 'Three activities, each in two organizations.',
            play: ['Decide for each one if it is core <b>there</b>.'],
            keep: 'There is no list in which you can look up what is core. It follows from the purpose, and when the purpose changes, the answer changes too.'
          },
          see: { widget: 'sdDepends' },
          name: `<p>So the classification is a <b>decision</b>, and the people who are responsible for the business have to make it. Developers can prepare it: “If we can be excellent in only one of these, which one should it be?”</p>
<p>Write the answer down in one sentence, with a date. In two years, read it again.</p>`
        },
        {
          title: 'Core is not the same as critical',
          picture: '<p>The brakes of a sports car must never fail. But nobody buys the car because of its brakes. People buy it for the way it drives.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Core?</th><th>Critical?</th><th>So we…</th></tr></thead><tbody>
<tr><th>Root cause reasoning</th><td data-label="Core?">yes</td><td data-label="Critical?">no: engineers check it</td><td data-label="So we…">invest in the model</td></tr>
<tr><th>Audit trail</th><td data-label="Core?">no</td><td data-label="Critical?">yes: it is evidence for an authority</td><td data-label="So we…">use a proven solution and test it hard</td></tr>
<tr><th>Login</th><td data-label="Core?">no</td><td data-label="Critical?">yes: a hole opens everything</td><td data-label="So we…">buy it from specialists</td></tr>
<tr><th>Colors of the dashboard</th><td data-label="Core?">no</td><td data-label="Critical?">no</td><td data-label="So we…">spend an afternoon</td></tr>
</tbody></table></div>` },
          name: `<p><b>Core</b> answers “where do we want to be special?”. <b>Critical</b> answers “what happens if it fails?”. These are two independent questions, and mixing them up leads to a homemade login: “it is critical, so it must be core, so we build it ourselves”.</p>
<p>The opposite is usually right. If something is critical and not core, it is a good reason to use what others have tested for years.</p>`
        }
      ],
      critical: `<p>Safety standards also sort software into classes, but by <b>another question</b>. DO-178C for aircraft has levels from A to E, according to how serious a failure would be. The level decides how much verification is needed. It says nothing about where you want to be special.</p>
<p><b>The limit:</b> never use “supporting” or “generic” as a reason for less verification. Subdomains guide where you invest your <b>modeling</b>. The hazard analysis decides how much <b>assurance</b> each part needs. You need both answers, and they come from different people.</p>`,
      dev: [
        'Write one sentence about your core domain. If the team writes five different ones, you have found your next meeting.',
        'Look at the last 50 changes. Do they go where the core is?',
        'Wrap a bought product in a small interface with your own words, so that you can replace it.',
        'Let supporting parts be simple. Rich models everywhere are as unbalanced as none at all.'
      ],
      code: `// Generic: somebody else does this better. We only say what we need, in our own words.
public interface INotifyEngineer
{
    Task CaseAssigned(string engineerId, string caseId);
}

// Supporting: simple and clean. A record is enough.
public sealed record AlarmNote(string AlarmId, string Text, DateTimeOffset WrittenAt);

// Core: here every name and every rule was discussed with the experts.
public sealed class CauseRanking
{
    private readonly Dictionary<string, decimal> _scores = [];

    public void Support(string cause, decimal weight)
    {
        if (weight is <= 0m or > 1m) throw new ArgumentOutOfRangeException(nameof(weight));
        // Every further piece of evidence closes a part of the gap to 1, so the score never exceeds it.
        var known = _scores.GetValueOrDefault(cause);
        _scores[cause] = known + (1m - known) * weight;
    }

    public string? Leading => _scores.Count == 0 ? null : _scores.MaxBy(s => s.Value).Key;
}`,
      codeNote: 'Three kinds, three styles in one system. The way in which the ranking combines weights is an illustration, not a validated method.',
      myths: [
        ['“Core means the most important tables.”', 'Core is about what makes you different. The table that everything refers to can be generic.'],
        ['“If we buy it, we don’t need to understand it.”', 'You need to understand what you want from it. Otherwise its words creep into your model.'],
        ['“Supporting is for the weaker developers.”', 'It is for simpler solutions. Making something simple and reliable is skilled work.'],
        ['“A subdomain is the same as a bounded context.”', 'A subdomain is found in the business. A context is drawn in the software. They often match, and sometimes an old program covers three subdomains with one model.']
      ],
      keep: [
        'Core: be better than others. Supporting: needed and special to you. Generic: the same for everybody.',
        'The words are useful only if they change where the effort goes.',
        'What is core depends on the purpose of the organization, and can change.',
        'Core is not the same as critical. Ask both questions.'
      ],
      next: 'distillation'
    },
    quiz: [
      { q: 'What makes a subdomain core?', options: ['Many tables and screens refer to it each day', 'We want to be better at it than others', 'It was written first', 'It would be dangerous for people if it failed'], answer: 1, explain: 'Tables, age and danger are other questions. Core is about what makes you special.' },
      { q: 'The login must never fail. What follows?', options: ['It is core, so we build it ourselves', 'It is supporting, so a trainee can do it', 'It is critical, so use a proven product', 'It is generic, so quality doesn’t matter'], answer: 2, explain: 'Critical and core are independent. For something critical that isn’t special to you, tested products are the best choice.' },
      { q: 'How should a supporting subdomain usually be built?', options: ['Simple and clean', 'With the richest model', 'Without any tests', 'By a different company'], answer: 0, explain: 'It has to work well, but the most careful modeling is reserved for the core.' },
      { q: 'Where do you find subdomains?', options: ['In the menu of the application', 'In the database schema', 'In the list of services', 'In the business and its activities'], answer: 3, explain: 'They exist without software. Menus and tables often mix several of them.' },
      { q: 'Your company starts to sell its scheduling system to others. What may change?', options: ['Scheduling can become core', 'Nothing, a subdomain never changes its kind', 'Scheduling becomes a generic part', 'All parts of the company become core'], answer: 0, explain: 'The purpose changed, so the classification changes. That is why the decision should have a date.' }
    ]
  });
})();
