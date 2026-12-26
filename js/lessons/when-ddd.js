/* Lesson: When to use DDD. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.wdGrow = () => story({
    label: 'Two programs, two styles', start: 'Begin',
    runs: {
      list: ['A contact list', [
        ['Version 1: store names and phone numbers. The simple style is done on Monday. The one with a model is still discussing if a phone number is a value object.', 'ok', 'done', 'later'],
        ['Version 2: also store an e-mail address. One field in each style, plus three extra files in the model.', null, 'done', 'later'],
        ['Five years later there are ten fields and still no rule that anybody argues about. The model never paid back its price.', 'warn', 'fine', 'too much']]],
      cases: ['Investigations', [
        ['Version 1: store a case and its verdict. The simple style is done on Monday. The model needs until Thursday.', 'ok', 'done', 'later'],
        ['Version 2: evidence is required, and rejections need a reason. The simple style checks it in three screens.', null, 'getting crowded', 'on time'],
        ['Two years later there are thirty rules with exceptions. In the simple style every change breaks another one. The model has thirty tests that an engineer can read.', 'bad', 'stuck', 'on time']]]
    },
    cards: now => [card('c-blue', 'Simple style', 'a form over a table', h('span', null, now ? now[0] : 'waiting')), card('c-green', 'Domain model', 'rules in objects', h('span', null, now ? now[1] : 'waiting'))]
  });

  const SIGNS = [
    ['rules', 'People argue about the rules, and there are exceptions to the exceptions', 2],
    ['words', 'The same word means different things to different departments', 2],
    ['experts', 'Experts are available, and they want to talk with us', 1],
    ['life', 'We will change this software for years', 1],
    ['wrong', 'A wrong decision of the software is expensive', 1],
    ['table', 'Most screens only show and save fields', -2],
    ['buy', 'Good products for this can be bought', -2]];
  W.wdSigns = () => {
    const on = new Set();
    const list = h('div', { class: 'rule-list' }), out = says(), verdict = h('div', { class: 'mq-cards' });
    function show() {
      const sum = SIGNS.reduce((n, [k, , w]) => n + (on.has(k) ? w : 0), 0), words = on.has('words');
      list.replaceChildren(...SIGNS.map(([k, text]) => { const b = btn((on.has(k) ? '✓ ' : '') + text, () => { on.has(k) ? on.delete(k) : on.add(k); show(); }, on.has(k) ? 'btn-primary wrap-btn' : 'wrap-btn'); b.setAttribute('aria-pressed', on.has(k)); return b; }));
      const [c, title, why] = !on.size ? ['c-blue', 'Choose what is true', 'Think of a system that you know.']
        : on.has('buy') && sum < 3 ? ['c-amber', 'Look at products first', 'Somebody else has already solved it. Spend your time where you are special.']
        : sum >= 4 ? ['c-green', 'A domain model will probably pay off', words ? 'Start with the words and the borders, then build the model for the hardest part.' : 'Start with the part that has the most rules.']
        : words ? ['c-violet', 'Strategic design, simple code', 'Separate the meanings. Inside each border, simple code may be enough.']
        : ['c-amber', 'Keep it simple for now', 'Write clean, simple code. Look again when the rules start to grow.'];
      verdict.replaceChildren(card(c, title, null, h('span', null, why)));
      out.textContent = 'This is a rule of thumb for a conversation, not a measurement. The weights are our own judgment.';
    }
    show();
    return widget(list, verdict, out);
  };

  W.wdParts = () => W.sides({
    start: 'Six parts of NEXUS-1. Which style fits each one?',
    all: 'Two of six got a rich model. That is typical, and it is not a failure of DDD.',
    sides: [['model', 'Rich model', 'a domain model'], ['simple', 'Simple code', 'simple code'], ['buy', 'Buy it', 'a finished product']],
    items: [
      ['Root cause cases', 'evidence, hypotheses, verdicts', 'model', 'Many rules, experts who disagree, and expensive mistakes.'],
      ['List of plant units', 'name, type, location', 'simple', 'A form over a table. It changes once a year.'],
      ['Login', 'users, passwords, two factors', 'buy', 'Your own login is not better, only younger and less tested.'],
      ['Alarm floods', 'when does a flood begin and end?', 'model', 'The rules are subtle, and the operators have strong opinions.'],
      ['Monthly report', 'numbers from closed cases', 'simple', 'It reads and shows. It decides nothing.'],
      ['Sending e-mail', 'one message when a case closes', 'buy', 'A library or a service does it.']]
  });

  DDD.registerPattern({
    id: 'when-ddd', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'When to use DDD',
    tagline: 'DDD has a price. Learn to recognize software that is better served by something simpler, before you pay it.',
    lesson: {
      why: `<p>A team reads a book about DDD. Six months later, their contact list has 40 classes, a repository for phone numbers, and an event that nobody listens to. They conclude that DDD is nonsense. They used a good tool on the wrong thing.</p>
<p>A school that only praises its subject isn’t honest. Understanding the domain is <a href="#/why/not-a-luxury">not a luxury</a>. Aggregates for phone numbers are. This lesson is about <b>no</b>, and about <b>only here</b>.</p>`,
      before: ['not-a-luxury', 'scattered-rules'],
      concepts: [
        {
          title: 'The price and the profit',
          picture: '<p>To hang one picture, you take a hammer. To build a kitchen, you first set up a workshop. The workshop is wasted on the picture, and the hammer is not enough for the kitchen.</p>',
          guide: {
            see: 'Two programs, each written in two styles, over several years.',
            play: ['Follow <b>A contact list</b> to the end. Who was right?', 'Now follow <b>Investigations</b>. When does the simple style begin to hurt?'],
            keep: 'On the first day the simple style always wins. What decides is how the <b>rules</b> grow, not how the program grows.'
          },
          see: { widget: 'wdGrow' },
          name: `<p>Complexity comes in two kinds. <dfn>Essential complexity</dfn> is in the problem itself: thirty rules are thirty rules. <dfn>Accidental complexity</dfn> is what we add with our tools and habits. The terms come from Fred Brooks.</p>
<p>DDD helps with the first kind. If there is little of it, DDD <b>is</b> the second kind.</p>
<p class="muted small">The story is an illustration. We know of no study that says after how many rules a model pays off.</p>`
        },
        {
          title: 'Read the signs',
          picture: '<p>Before a hike you look at the sky, the map and your shoes. None of them gives you a number. Together they tell you what to pack.</p>',
          guide: {
            see: 'Seven statements about a system.',
            play: ['Choose what is true for a system you know.', 'Choose only the sign about the <b>same word</b>. Notice the answer: you can use one half of DDD without the other.'],
            keep: 'Size isn’t on the list. A large program can be simple, and a small one can be full of subtle rules.'
          },
          see: { widget: 'wdSigns' },
          name: `<p>The two halves have different prices. <b>Strategic design</b> costs mostly conversations, and it helps almost every system with more than one department. <b>Tactical design</b> costs code and discipline, and it helps where the rules are.</p>
<p>So “do we use DDD?” is the wrong question. Ask: “Which parts of DDD, and for which part of the system?”</p>`
        },
        {
          title: 'One system, several styles',
          picture: '<p>A hospital has an operating room and a cafeteria. Nobody asks the cook to wear sterile gloves up to the elbow, and nobody finds that inconsistent.</p>',
          guide: {
            see: 'Six parts of NEXUS-1 and three ways to get them.',
            play: ['Decide for each part. The right choice depends on its rules, not on its importance for the user.'],
            keep: 'Different styles in one system are fine when a border separates them. Mixed styles <b>inside</b> one part are what confuses people.'
          },
          see: { widget: 'wdParts' },
          name: `<p>Software that only creates, reads, updates and deletes records is called <dfn>CRUD</dfn>. It isn’t an insult. For a list of units it is the best design, because there is nothing to model.</p>
<p>Check from time to time. When the form for units gets its fourth special rule, it is no longer CRUD, and it is time to think again.</p>`
        },
        {
          title: 'DDD for show',
          picture: '<p>A person buys running shoes, a running watch and a book about running. What is missing is easy to see from outside.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>You see</th><th>What is missing</th></tr></thead><tbody>
<tr><td data-label="You see">Folders called <code>Aggregates</code> and <code>ValueObjects</code>, and public setters inside</td><td data-label="What is missing">the rules</td></tr>
<tr><td data-label="You see">A repository, an interface and a mapper for each table</td><td data-label="What is missing">a reason</td></tr>
<tr><td data-label="You see">Class names such as <code>DataManager</code> and <code>ItemProcessor</code></td><td data-label="What is missing">the words of the experts</td></tr>
<tr><td data-label="You see">A context for every table, and a call between them for every click</td><td data-label="What is missing">a border of meaning</td></tr>
<tr><td data-label="You see">Developers who have never met an expert</td><td data-label="What is missing">DDD</td></tr>
</tbody></table></div>` },
          name: `<p>Taking the building blocks without the conversations is sometimes called <dfn>DDD-lite</dfn>. You get the cost of the structure and little of its value.</p>
<p>The cheapest test: show the names of your classes and tests to an expert. If they correct you, you are doing DDD. If they yawn, you aren’t yet.</p>`
        }
      ],
      critical: `<p>“Critical” doesn’t automatically mean “use DDD”. A safety function that stops a machine is often very small: compare a value with a limit, and act. What it needs is simplicity, independence and proof. A rich domain model would only add things that can fail.</p>
<p>DDD fits better in the software <b>around</b> it, where the rules are many and people interpret them: investigations, planning, maintenance, reports to an authority. <b>The limit</b> of this advice: it is a judgment from the nature of the work, not the result of a study.</p>`,
      dev: [
        'Write down why a part gets a rich model. If you can’t name five rules, wait.',
        'Start simple and keep the door open: put the few rules in one place, even if it is just a method.',
        'Use the framework for CRUD parts. A repository around <code>DbContext</code> for a list of units helps nobody.',
        'Decide again when the rules change. Going from simple to rich is normal, and also the other way round.'
      ],
      code: `// A list of units has no rules worth a model. This is all it needs, and that is good design.
public class PlantUnit
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Location { get; set; }
}

public class UnitList
{
    private readonly Dictionary<int, PlantUnit> _units = [];

    public void Save(PlantUnit unit) => _units[unit.Id] = unit;
    public PlantUnit? Find(int id) => _units.GetValueOrDefault(id);
}`,
      codeNote: 'Public setters, no value objects, no events. In the context of root causes this would be a mistake. Here it is a decision.',
      myths: [
        ['“DDD is for large systems.”', 'It is for systems with many rules. Size and rules often grow together, but not always.'],
        ['“If we use DDD, we must use all of it.”', 'Many teams get the most from one language and clear borders, and have three aggregates in the whole system.'],
        ['“CRUD is bad design.”', 'CRUD is bad design for things that aren’t CRUD.'],
        ['“We can add DDD at the end.”', 'You can add patterns at the end. The conversations about words and rules are worth most at the beginning.']
      ],
      keep: [
        'DDD helps with complexity that is in the problem. It adds complexity where there is none.',
        'Look at the rules, not at the size.',
        'Strategic design is cheap and helps often. Tactical design is for the difficult part.',
        'Several styles in one system are fine when a border separates them.'
      ],
      next: 'ubiquitous-language'
    },
    quiz: [
      { q: 'Which sign speaks most strongly for a domain model?', options: ['The database has 200 tables', 'The rules have many exceptions', 'The team likes new techniques', 'The program must be fast'], answer: 1, explain: 'A model is a home for rules. Tables, speed and enthusiasm are other subjects.' },
      { q: 'What is accidental complexity?', options: ['Complexity that our own tools and habits add', 'Complexity that comes from the rules of the domain', 'A bug that appears only sometimes', 'Rules that the experts forgot to mention at first'], answer: 0, explain: 'If you use DDD where there are no rules, you add exactly this kind.' },
      { q: 'A part of the system only stores and shows fields. What is the best design?', options: ['An aggregate for every table', 'Events for every change of a field', 'A simple form over a table', 'A microservice with its own database'], answer: 2, explain: 'There is nothing to protect. Simple code is the good design here, not the lazy one.' },
      { q: 'Two departments use one word differently, but the rules are easy. What helps?', options: ['Strategic design, with simple code inside', 'Nothing from DDD', 'Rich aggregates for both', 'One shared class for the word in both departments'], answer: 0, explain: 'You need the border between the meanings. You don’t need rich models behind it.' },
      { q: 'A small safety function compares a value with a limit. Should it get a rich domain model?', options: ['Yes, because it is critical', 'Yes, but only with events', 'Yes, because each rule deserves an aggregate', 'No, it should stay as simple as possible'], answer: 3, explain: 'Every additional part can fail and must be verified. Critical is not the same as complex.' }
    ]
  });
})();
