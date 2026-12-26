/* Lesson: Domain model. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget } = DDD.lessonKit;

  /* The rule changes from one signal to two. Which copies do you find? */
  const PLACES = [
    ['screen', 'Root Cause screen', 'if (evidence.Count > 0) closeButton.Enabled = true;', 'You wrote this one. Of course you remember it.'],
    ['api', 'Web request', 'if (!body.Evidence.Any()) return BadRequest();', 'Found by searching for “Evidence”.'],
    ['import', 'Nightly import', 'if (row.EvCnt < 1) skip(row);', 'The field has another name here, so the search missed it.'],
    ['report', 'Monthly report', 'WHERE Status = \'Closed\' AND EvidenceId IS NOT NULL', 'It is SQL. The C# compiler doesn’t look at it.'],
    ['db', 'Database trigger', 'IF @count = 0 ROLLBACK', 'Nobody in the team knew that it exists.']];
  W.srHunt = () => {
    let done, ran;
    const list = h('div', { class: 'mq-cards' }), out = says();
    const tools = h('div', { class: 'btn-row' });
    function show(text) {
      list.replaceChildren(...PLACES.map(([k, name, code, why]) => card(done.has(k) ? 'c-green' : ran ? 'c-rose' : 'c-blue', name, null, h('code', null, code),
        ran ? h('span', null, done.has(k) ? '✓ new rule' : '✗ still the old rule. ' + why) : btn(done.has(k) ? '✓ updated' : 'Update this one', () => { done.has(k) ? done.delete(k) : done.add(k); show(`${done.size} of 5 places updated.`); }))));
      out.textContent = text;
      tools.replaceChildren(btn('Run the night shift', () => { ran = true; const n = 5 - done.size; show(n ? `${n} ${n === 1 ? 'place follows' : 'places follow'} the old rule. The program compiles, and the cases contradict each other.` : 'All five agree, this time. You had the complete list in front of you. In a real system nobody has it.'); }, 'btn-primary'), btn('Start over', reset));
    }
    const reset = () => { done = new Set(['screen', 'api']); ran = false; show('A new rule: evidence must come from two different signals. You have already changed the two places you found.'); };
    reset();
    return widget(list, out, tools);
  };

  W.srWhose = () => W.sides({
    start: 'Six conditions from the code of NEXUS-1. Is each one a rule of the business, or of the technology?',
    all: 'The test is simple: would the rule exist in a plant that works with paper?',
    sides: [['biz', 'Business', 'a rule of the business'], ['tech', 'Technology', 'a rule of the technology']],
    items: [
      ['Evidence before verdict', 'a case without evidence can’t close', 'biz', 'It was true when investigations were kept in a paper folder.'],
      ['Retry three times', 'when the database doesn’t answer', 'tech', 'No engineer ever asked for it. A better network would make it unnecessary.'],
      ['Two signatures', 'for a verdict about a safety system', 'biz', 'It is about responsibility between people.'],
      ['At most 200 rows', 'in one page of the list', 'tech', 'It protects the screen and the network.'],
      ['Reason for a rejection', 'a cause isn’t ruled out without one', 'biz', 'The auditor needs it, with or without a computer.'],
      ['Text of 80 characters', 'because the column is that long', 'tech', 'If the experts gave no such limit, it comes from the table.']]
  });

  const layers = {
    w: 480, h: 320, title: 'One home for the rules',
    svg: box('screen', 10, 20, 140, 50, 'c-amber', 'Screen') + box('api', 170, 20, 140, 50, 'c-amber', 'Web request') + box('import', 330, 20, 140, 50, 'c-amber', 'Nightly import') +
      box('app', 90, 110, 300, 52, 'c-blue', 'Application', 'find, ask, save') + arrow(80, 70, 150, 108) + arrow(240, 70, 240, 108) + arrow(400, 70, 330, 108) +
      box('model', 90, 204, 300, 60, 'c-green', 'Domain model', 'the rules, in the words of the experts') + arrow(240, 162, 240, 202) +
      T(240, 296, 'Ask “where is this rule?” and there is one answer.', { cls: 'fsm fmuted' }),
    parts: {
      screen: ['The screen', 'It may gray out a button to be helpful. If it forgets, nothing bad happens.'],
      api: ['The web request', 'It checks the form of the input: is it JSON, is a field missing?'],
      import: ['The nightly import', 'It uses the same model as everybody else, so it can’t follow an older rule.'],
      app: ['The application', 'It arranges the steps of a use case. It contains no condition that an expert would care about.'],
      model: ['The domain model', 'Ordinary C# classes without database or web code. A new rule changes one class and one test.']
    },
    caption: 'All paths go through one place. Tap a part.'
  };

  DDD.registerPattern({
    id: 'scattered-rules', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'Domain model',
    tagline: 'One business rule, five copies, one change. Find out what a domain model really is and what it saves you.',
    lesson: {
      why: `<p>The experts of NEXUS-1 change one sentence: “evidence must come from <b>two</b> different signals”. The estimate is an hour. Three weeks later, some cases still close with one signal, and nobody can say why.</p>
<p>The rule was in the code. It was in the code <b>five times</b>, and each copy looked different. This lesson is about the most common reason for DDD: rules that live nowhere in particular.</p>`,
      before: ['two-truths'],
      concepts: [
        {
          title: 'One rule, five copies',
          picture: '<p>You move to a new house and tell your bank, your doctor and your friends. A year later a letter still goes to the old address, from a shop you had forgotten.</p>',
          guide: {
            see: 'Five places in NEXUS-1 that know the rule about evidence. You have already changed the two that you found.',
            play: ['Press <b>Run the night shift</b> and read why the others were missed.', 'Start over and update all five. It is easy now. Why wasn’t it easy before?'],
            keep: 'The problem is not that you were careless. No tool can give you the list of all copies, because they don’t look alike.'
          },
          see: { widget: 'srHunt' },
          name: `<p>Each copy was reasonable on the day it was written. When rules are written wherever they are needed, as a list of steps for each request, we speak of a <dfn>transaction script</dfn>. It is a good style while the rules are few.</p>
<p>It becomes expensive when many scripts share the same rules. Then every change begins with a search, and you never know if the search is complete.</p>`
        },
        {
          title: 'Whose rule is it?',
          picture: '<p>“No shoes on the carpet” is a rule of the family. “The door opens to the inside” is a rule of the door. If you buy a new door, only one of them changes.</p>',
          guide: {
            see: 'Six conditions that stand next to each other in the code, all written with <code>if</code>.',
            play: ['For each one ask: “Would this rule exist in a plant that works with paper?”'],
            keep: 'In code both kinds look the same. They change for different reasons and are decided by different people, so they shouldn’t live together.'
          },
          see: { widget: 'srWhose' },
          name: `<p>A <dfn>business rule</dfn> is true because of the domain. The experts can explain it and may change it. A technical rule is true because of our tools, and the developers may change it.</p>
<p>Before you can give the business rules a home, you have to <b>recognize</b> them. Limits such as “80 characters” are a good exercise: did an expert say so, or a table?</p>`
        },
        {
          title: 'A model is more than data',
          picture: '<p>A cookbook that only lists ingredients isn’t much help. What makes it a cookbook is that it also says what to do with them, and what never to do.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Only data</th><th>A model</th></tr></thead><tbody>
<tr><th>What you see</th><td data-label="Only data"><code>Status</code>, <code>EvidenceCount</code>, <code>Cause</code></td><td data-label="A model"><code>AddEvidence</code>, <code>Reject</code>, <code>CloseWithVerdict</code></td></tr>
<tr><th>Who knows the rules</th><td data-label="Only data">everybody who uses the class</td><td data-label="A model">the class</td></tr>
<tr><th>What an expert says</th><td data-label="Only data">“These are the columns of our form.”</td><td data-label="A model">“Yes, this is how we work.”</td></tr>
<tr><th>What a new rule costs</th><td data-label="Only data">a search</td><td data-label="A model">one method and one test</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>domain model</dfn> contains the ideas of the domain <b>and their rules</b>. If the classes hold only data and the rules are around them, the model is <dfn>anemic</dfn>.</p>
<p>The model is not the database and not the diagram. Those are ways to store it and to show it. If you deleted both, the experts would still agree or disagree with what it says.</p>`
        },
        {
          title: 'Give the rules a home',
          picture: '<p>In a good kitchen, everybody knows where the knives are. Not because of a rule about knives, but because there is only one drawer for them.</p>',
          see: { figure: layers },
          name: `<p>All callers go through the application to the model. The model knows nothing about screens, requests or tables, so nothing in it changes when they change. This is the <dfn>domain layer</dfn>.</p>
<p>Does the screen still check anything? Yes, to help the user early. That copy may be wrong for a day, and no wrong case is stored. The difference between a <b>helpful</b> check and a <b>responsible</b> one is worth more than the wish to have no copies at all.</p>`
        }
      ],
      critical: `<p>In a critical system, somebody will ask: “Where is requirement 4.2 implemented, and which test shows it?” With one home for each rule, the answer is a method and a test with the same words as the requirement. With five copies, the honest answer is “we think we found them all”.</p>
<p><b>The limit:</b> one place makes a rule easier to find, review and test. It doesn’t make the rule <b>right</b>. If the experts forgot a case, a clean model repeats their mistake faithfully.</p>`,
      dev: [
        'Take one rule and search for all its copies. The number you find is the best argument for a model, better than any theory.',
        'Move the rule first, in one small step, and improve it afterwards.',
        'Name the method after what people do, and the test after what they say.',
        'Leave friendly checks in the screen, and let a comment say that the model decides.'
      ],
      code: `// The rule and its reason, in one place. Every caller asks here.
public sealed class Investigation
{
    private readonly HashSet<string> _signals = [];

    public string? Cause { get; private set; }

    public void AddEvidence(string signalTag)
    {
        if (Cause is not null) throw new InvalidOperationException("This investigation is closed.");
        _signals.Add(signalTag);
    }

    public void Close(string cause)
    {
        // One sensor can be broken. Two different ones rarely lie in the same way.
        if (_signals.Count < 2)
            throw new InvalidOperationException("Evidence must come from two different signals.");
        Cause = cause;
    }
}`,
      codeNote: 'A small example for this lesson. The project uses the simpler rule “at least one piece of evidence”, and a richer class.',
      myths: [
        ['“We have a service layer, so our rules have a home.”', 'Look inside. If five services each check the evidence, the rules have five homes.'],
        ['“A shared helper class solves it.”', 'It removes the copies, but nobody is forced to call it. The rule is safe only when there is no way around it.'],
        ['“The database can keep the rules.”', 'It is good at simple ones: unique, not empty, exists. Rules with reasons and exceptions become hard to read there, and hard to test.'],
        ['“No duplicate code means no duplicate rules.”', 'The five copies had no line in common. What was repeated was the <b>knowledge</b>.']
      ],
      keep: [
        'A rule with several copies will disagree with itself after the next change.',
        'Business rules and technical rules change for different reasons. Separate them.',
        'A domain model is ideas together with their rules, not a set of tables.',
        'One place decides. Others may help, but they are not responsible.'
      ],
      next: 'three-designs'
    },
    quiz: [
      { q: 'Why is it so hard to find all the copies of a business rule?', options: ['Because C# has no search for rules', 'Because they don’t look alike', 'Because they are always in the database', 'Because the rules are kept secret by experts'], answer: 1, explain: 'One copy is an if, another is SQL, a third uses a different field name. They share knowledge, not text.' },
      { q: 'Which of these is a business rule?', options: ['Try again after a second when the database is busy', 'Show at most 200 rows on each page of the list', 'Store dates in UTC', 'Nobody rules out a cause without a reason'], answer: 3, explain: 'It would also be true in a plant that works with paper. The others come from our tools.' },
      { q: 'What makes a model more than data?', options: ['It contains the rules about the data', 'It has more classes and more relationships', 'It is stored in a database of its own', 'It is drawn in UML'], answer: 0, explain: 'If the rules are somewhere else, the classes are only a form with fields.' },
      { q: 'The screen grays out the button when there is no evidence. Is that wrong?', options: ['Yes, a rule may never appear twice', 'No, and it makes the check in the model unnecessary', 'No, as long as the model decides', 'Yes, screens must not contain any if'], answer: 2, explain: 'It is a helpful check. If it is out of date, the user is surprised, but no wrong case is stored.' },
      { q: 'When is a simple script for each request a good choice?', options: ['When the rules are few and rarely shared', 'When the system is critical', 'Never, it is an anti-pattern', 'When there are many teams'], answer: 0, explain: 'A model pays for itself when many use cases share many rules. The lesson When to use DDD is about exactly this.' }
    ]
  });
})();
