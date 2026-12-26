/* Lesson: Aggregate roots. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.arDoor = () => story({
    label: 'How does the score change?', start: 'A new measurement arrives',
    runs: {
      window: ['Through the window', [
        ['The import loads the hypothesis FT-7 directly from its table.', 'warn', 'rejected on Tuesday', 'isn’t asked'],
        ['It sets Confidence = 0.80. The hypothesis is a correct object, and the number is a correct score.', 'warn', '80%', 'isn’t asked'],
        ['FT-7 now leads the list, although an engineer had ruled it out. Only the case knows that a rejected hypothesis stays rejected.', 'bad', '80%, and rejected', 'rule broken']]],
      door: ['Through the root', [
        ['The import asks the case: Score("FT-7", 0.80).', null, 'rejected on Tuesday', 'is asked'],
        ['The case finds the hypothesis and sees the rejection.', 'ok', 'rejected on Tuesday', 'checks the rule'],
        ['It refuses: “FT-7 was rejected: the sensor checks out healthy.” The import writes this into its log.', 'ok', 'rejected on Tuesday', 'rule kept']]]
    },
    cards: now => [card('c-violet', 'Hypothesis FT-7', null, h('span', null, now ? now[0] : 'rejected on Tuesday')), card('c-green', 'The case', 'the root', h('span', null, now ? now[1] : 'waiting'))]
  });

  W.arWhich = () => W.sides({
    start: 'Six things from a plant, a bank and a satellite. Is each one a root, or does it live inside something else?',
    all: 'The question was never “how important is it?”. It was “does anybody ask for it by its own name?”.',
    sides: [['root', 'A root', 'a root'], ['in', 'Inside', 'inside another aggregate']],
    items: [
      ['Root cause case', 'RCA-1', 'root', 'People open it, quote its number and close it.'],
      ['Hypothesis', 'the valve FV-104 in case RCA-1', 'in', 'Nobody asks for “the hypothesis FV-104”. They ask for the one in this case.'],
      ['Payment order', 'with its own reference', 'root', 'The customer, the bank and the auditor all use its reference.'],
      ['Signature on a payment order', 'the second of two', 'in', 'The rule “two different people sign” belongs to the order. A signature alone means nothing.'],
      ['Command plan for a satellite', 'for one pass over the ground station', 'root', 'It is written, checked, approved and sent as one thing.'],
      ['Step 7 of the command plan', 'switch the heater off', 'in', 'Its place in the order matters, and only the plan knows the order.']]
  });

  W.arWindows = () => W.cases({
    label: 'What does the case give away?',
    cases: {
      list: ['The list itself', [['c-rose', 'In the case', null, 'public List<Hypothesis> Hypotheses'], ['c-rose', 'Any caller', null, 'theCase.Hypotheses.Clear()']], 'The window is wide open. No method of the case runs.'],
      iface: ['Only the interface', [['c-amber', 'In the case', null, 'public IReadOnlyList<Hypothesis> Hypotheses => _hypotheses'], ['c-rose', 'A clever caller', null, '((List<Hypothesis>)theCase.Hypotheses).Clear()']], 'Better, but it is still the same list. Somebody can cast it back.'],
      child: ['A part with public methods', [['c-green', 'In the case', null, '_hypotheses.AsReadOnly()'], ['c-rose', 'Any caller', null, 'theCase.Hypotheses[0].Reject("")']], 'The list is safe, and its content isn’t. The part changes, and the root doesn’t notice.'],
      safe: ['A view, with parts that keep still', [['c-green', 'In the case', null, '_hypotheses.AsReadOnly()'], ['c-green', 'In Hypothesis', null, 'internal void Reject(string reason)']], 'Everybody can read. Other projects can’t change anything without the case. Inside its own project, internal is only a sign on the door, so keep that project small.']
    }
  });

  DDD.registerPattern({
    id: 'aggregate-roots', section: 'tactical', kind: 'lesson', category: 'Aggregates', minutes: 20,
    name: 'Aggregate roots',
    tagline: 'A group of objects needs one that speaks for all. Choose it well, and leave no other way in.',
    lesson: {
      why: `<p>The case of NEXUS-1 has clear rules, and they are all in the class <code>RootCauseCase</code>. Then an import needs to be fast. It updates one row in the table of hypotheses, directly. The number is correct, the program is tested, and on the next morning a cause that was ruled out leads the list again.</p>
<p>Nobody broke a rule on purpose. They took a way that didn’t lead past the one who knows the rules. The <b>aggregate</b> is the group. This lesson is about its <b>root</b>: the only object that others may hold and call.</p>`,
      before: ['root-cause-case', 'entities'],
      concepts: [
        {
          title: 'Everything goes through one door',
          picture: '<p>In a hospital you don’t walk into the operating room to ask how your brother is. You ask at the desk. The desk knows who may know what, and nobody has to explain the rules of the operating room to each visitor.</p>',
          guide: {
            see: 'One new score for the hypothesis FT-7, which was rejected on Tuesday.',
            play: ['Go <b>through the window</b> to the end. Which object was wrong?', 'Go <b>through the root</b> and compare.'],
            keep: 'Each object was right on its own. The rule was between them, and only the root sees both sides.'
          },
          see: { widget: 'arDoor' },
          name: `<p>The <dfn>aggregate root</dfn> is the one entity of an aggregate that the outside may refer to. Every change of the group goes through its methods. So the root can check the rules that cover several objects.</p>
<p>The root doesn’t have to do all the work. It may pass a task on to a part. What matters is that it is <b>asked first</b>.</p>`
        },
        {
          title: 'Which object is the root?',
          picture: '<p>A letter has a sender, a text and a stamp. The post office asks for none of them by name. It asks for the number of the letter.</p>',
          guide: {
            see: 'Six things from three critical fields.',
            play: ['For each one ask: “Would somebody look for it by its own number?”', 'Then ask: “Does it make sense without the thing around it?”'],
            keep: 'The root is what people name when they talk about the whole.'
          },
          see: { widget: 'arWhich' },
          name: `<p>A root is always an <b>entity</b>, because others have to find it again. It is not the biggest class, and not the parent table with the most foreign keys. If two objects both seem to be the root, you probably have two aggregates.</p>`
        },
        {
          title: 'Two kinds of names',
          picture: '<p>“Room 12” is clear while you are inside the hotel. In a taxi you have to say the name of the hotel as well.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>The root</th><th>A part inside</th></tr></thead><tbody>
<tr><th>Its id is unique</th><td data-label="The root">everywhere in the context: <code>RCA-1</code></td><td data-label="A part inside">only inside the aggregate: cause <code>FV-104</code> in case <code>RCA-1</code></td></tr>
<tr><th>Others may keep</th><td data-label="The root">its id</td><td data-label="A part inside">nothing. They may look at it for a moment</td></tr>
<tr><th>It is found</th><td data-label="The root">through a repository</td><td data-label="A part inside">through its root</td></tr>
<tr><th>It is deleted</th><td data-label="The root">with everything inside</td><td data-label="A part inside">when the root decides it</td></tr>
</tbody></table></div>` },
          name: `<p>The root has a <dfn>global identity</dfn>, and the entities inside have a <dfn>local identity</dfn>. That is why the code of a hypothesis can be as simple as <code>FV-104</code>, although ten cases have a hypothesis with this name.</p>
<p>If another context needs a part again and again, listen. Perhaps the part has a life of its own, and it is time for a second aggregate.</p>`
        },
        {
          title: 'Close the windows',
          picture: '<p>A bank with a very good lock on the front door and an open window next to it doesn’t have a very good lock.</p>',
          guide: {
            see: 'Four versions of the same property in C#.',
            play: ['Go through all four. In each one, find out who can still change a hypothesis.'],
            keep: 'Check two things: can somebody change the <b>list</b>, and can somebody change <b>what is in it</b>?'
          },
          see: { widget: 'arWindows' },
          name: `<p>The names of the methods matter as much as the access. <code>CloseWithVerdict</code> says what happens and why. <code>SetStatus(3)</code> is a window with a curtain. Evans calls names like the first one <dfn>intention-revealing interfaces</dfn>.</p>`
        }
      ],
      critical: `<p>In critical systems, people have to show that something <b>can’t</b> happen, for example that a payment never leaves with one signature, or that no command is added to a plan after its approval. With one root, you have one list of methods to examine. With five ways in, you have to examine every caller, also the ones that will be written next year.</p>
<p><b>The limit:</b> the root protects against mistakes in the code that uses it. It doesn’t protect against somebody who writes into the database with another tool, and it is no protection against an attack. For that you need permissions, separate accounts and a record of who did what.</p>`,
      dev: [
        'Write the public methods of the root as a list and show it to an expert. It should read like the things that people do.',
        'Return views of lists (<code>AsReadOnly()</code>), and give parts no public methods that change them.',
        'Others keep the id of the root and never a reference to a part.',
        'A common base class <code>AggregateRoot</code> is practical for collecting domain events. It doesn’t make a class a root. Only the rules do.',
        'If the root becomes long, look for value objects inside it before you divide the aggregate.'
      ],
      code: `public sealed record Signature(string Person, DateTimeOffset At);

// The root: a payment order that needs two different people.
public sealed class PaymentOrder(string reference, decimal amount, string createdBy)
{
    private readonly List<Signature> _signatures = [];

    public string Reference { get; } = reference;                       // global identity: everybody uses it
    public decimal Amount { get; } = amount;
    public IReadOnlyList<Signature> Signatures => _signatures.AsReadOnly();
    public bool IsReleased => _signatures.Count == 2;

    public void Sign(string person, DateTimeOffset now)
    {
        if (IsReleased) throw new InvalidOperationException($"{Reference} is already released.");
        if (person == createdBy) throw new InvalidOperationException("Whoever creates an order doesn't sign it.");
        if (_signatures.Any(s => s.Person == person)) throw new InvalidOperationException($"{person} has already signed.");
        _signatures.Add(new Signature(person, now));
    }
}`,
      codeNote: 'No signature can judge the rule alone: it doesn’t know the other one, nor who created the order. The root knows all three.',
      myths: [
        ['“Every entity is an aggregate root.”', 'Then nobody protects the rules between them. Most entities should live inside, or be value objects.'],
        ['“The root is the parent table.”', 'A foreign key says that rows are connected. A root says who checks the rules.'],
        ['“Nobody may ever see a part.”', 'Reading is fine. The parts just must not be changed, or kept for later, behind the back of the root.'],
        ['“A class that inherits from AggregateRoot is a root.”', 'It has a base class. If others change its parts directly, it is a root in name only.']
      ],
      keep: [
        'The root is the one entity that others may hold and call.',
        'Choose what people name when they talk about the whole.',
        'Global identity for the root, local identity for the parts.',
        'Close the list and also what is in it.'
      ],
      next: 'aggregate-size'
    },
    quiz: [
      { q: 'Why may the import not change a hypothesis directly?', options: ['It would be much slower than through the root', 'Only the root knows all the rules', 'Hypotheses are value objects and can’t change', 'C# doesn’t allow a change from another class'], answer: 1, explain: 'The hypothesis alone was fine. The rule about rejected hypotheses belongs to the case.' },
      { q: 'What makes a good aggregate root?', options: ['The class with the most fields', 'The table with the most foreign keys', 'The entity that people ask for by its own id', 'The class that was written first'], answer: 2, explain: 'Others have to find it again, so it is an entity with an id that means something outside.' },
      { q: 'Two cases both have a hypothesis with the id FV-104. Is that a problem?', options: ['No, its id is local', 'Yes, ids must be unique everywhere', 'Yes, unless they have the same score', 'No, because hypotheses have no identity'], answer: 0, explain: 'Inside one case, FV-104 is clear. Outside you say: FV-104 in case RCA-1.' },
      { q: 'A case returns _hypotheses.AsReadOnly(), and Hypothesis has a public method Reject. What is still open?', options: ['Nothing, the list is read-only', 'The list can be cleared', 'The view can be cast back to the private list', 'A caller can change a part behind the root'], answer: 3, explain: 'The view protects the list, not the objects in it. The method of the part should not be public.' },
      { q: 'Compliance keeps asking for one certain hypothesis by a number of its own. What could that mean?', options: ['The hypothesis needs a public setter', 'It may have a life of its own and be another aggregate', 'Compliance should read the table of hypotheses directly', 'The case needs a base class'], answer: 1, explain: 'If others refer to a part again and again, look at the border once more. Ask which rule still needs both.' }
    ]
  });
})();
