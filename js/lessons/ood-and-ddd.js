/* Lesson: Object-oriented design and DDD. The rule for this page: the object-oriented examples are GOOD object-oriented design.
   A comparison with badly built classes would only show that bad design is bad. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;
  const code = src => `<pre class="code">${src.trim().split('\n').map(DDD.highlightLine).join('\n')}</pre>`;

  W.oddRepairs = () => W.cases({
    label: 'What do you try?',
    start: 'Payments shows 100, the books say 500, and the class is clean.',
    cases: {
      iface: ['An interface', [
        ['c-blue', 'IBalanceSource', 'both departments depend on it', 'Balance'],
        ['c-rose', 'The result', 'one property, two readers', 'still 100 for both']],
        'The dependency is cleaner now. The word is still the same, so the mistake has moved into the interface.'],
      sub: ['A subclass', [
        ['c-blue', 'Account', 'Balance is 100'],
        ['c-blue', 'AccountingAccount', 'overrides Balance', '500'],
        ['c-rose', 'The result', 'the answer depends on the type', 'nobody can say what Balance means']],
        'Both numbers exist, and one property now promises two things. Whoever gets an Account can’t know which one it is.'],
      split: ['A smaller class', [
        ['c-blue', 'BalanceCalculator', 'has one job', 'booked minus reserved'],
        ['c-blue', 'Account', 'is shorter'],
        ['c-rose', 'The result', 'a tidy formula', 'still 100 for both']],
        'The class is smaller, and it calculates the same number. But the principle behind this attempt can help you: it speaks of reasons to change. Ask who wants the changes, and you are on your way to the last button.'],
      ask: ['One question', [
        ['c-amber', '“What do you do with the balance?”', 'asked in both departments'],
        ['c-green', 'Payments', 'Available: 100', 'may she pay by card?'],
        ['c-green', 'Accounting', 'Booked: 500', 'do the books agree?']],
        'Two questions, two words, two models. Now each class is easy to write, and object-oriented design tells you how.']
    }
  });

  W.oddLimit = () => story({
    label: '“At most 1,000 € a day from one account”', start: 'Send the first transfer',
    runs: {
      objects: ['Good objects', [
        ['A transfer of 600 € is created. Its constructor checks the amount and the accounts. Everything is right.', 'ok', '600 €', 'each transfer guards itself'],
        ['A transfer of 500 € is created from the same account. Its constructor checks the same things. Everything is right.', 'ok', '1,100 €', 'each transfer guards itself'],
        ['Two correct objects, and together they break the rule of the bank. No transfer could notice it, because no transfer knows the others.', 'bad', '1,100 €', 'nobody guards the day']]],
      service: ['A check in front', [
        ['A service adds up the day before it saves. 600 € are fine.', 'ok', '600 €', 'whoever remembers to ask'],
        ['The next evening, two phones send 600 € and 500 € in the same second. Both checks read “0 € so far today”.', 'warn', '0 €', 'whoever remembers to ask'],
        ['Both are saved. The check was right, and it was too early.', 'bad', '1,100 €', 'nobody, for one second']]],
      border: ['A border around the rule', [
        ['The bank has a word for it: the transfers of a day. It becomes one object, and it accepts 600 €.', 'ok', '600 €', 'DailyTransfers'],
        ['500 € more? It knows its total and refuses.', 'ok', '600 €', 'DailyTransfers'],
        ['And two phones at once? The day is saved as a whole. The second save notices that the day has changed, reads it again, and is refused.', 'ok', '600 €', 'DailyTransfers, in every save']]]
    },
    cards: now => [card('c-blue', 'Sent on this day', null, h('span', null, now ? now[0] : '0 €')), card('c-violet', 'Who guards the limit?', null, h('span', null, now ? now[1] : 'not decided'))]
  });

  W.oddNeed = () => W.sides({
    start: 'Seven jobs. What do you need for each one?',
    all: 'None of these answers says that one is better. They say what is difficult.',
    sides: [['ood', 'OOD', 'OOD is enough'], ['str', 'DDD, simple code', 'strategic DDD, simple code'], ['both', 'Both', 'DDD and OOD together'], ['none', 'Neither', 'neither in depth']],
    items: [
      ['A library that draws charts', 'many shapes, many formats', 'ood', 'The difficulty is in the code. No department argues about what a circle is.'],
      ['The transfers of a bank', 'limits, holds, exceptions', 'both', 'Many rules from people, and expensive mistakes. DDD finds the rules, OOD helps to build them well.'],
      ['A list of meeting rooms', 'name, floor, chairs', 'none', 'A form over a table. It is a good solution.'],
      ['A parser for a file format', 'the format is a published standard', 'ood', 'The meaning is already written down, down to the last byte.'],
      ['Three departments, one word “customer”', 'each program is a simple form', 'str', 'The meanings need borders. Inside each border there is hardly a rule.'],
      ['When may a patient go home?', 'doctors, nurses, insurance', 'both', 'Three groups, three meanings of “finished”, and rules that nobody may break.'],
      ['A script that renames photos', 'you use it once', 'none', 'Twenty lines from top to bottom. Nobody will ever change them.']]
  });

  DDD.registerPattern({
    id: 'ood-and-ddd', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 20,
    name: 'Object-oriented design and DDD',
    tagline: '“But I do this already.” What good object-oriented design gives you, what it can’t tell you, and what DDD adds.',
    lesson: {
      why: `<p>An experienced developer reads about DDD for the first time. Classes that protect their data? “I do that.” Small types instead of strings? “I do that, too.” Interfaces in front of the database? “For years.” They close the book and say: <b>“DDD is good object-oriented design with new names.”</b></p>
<p>It is a fair objection, and it deserves a fair answer. So there is one rule in this lesson: <b>every object-oriented example is well built.</b> If DDD only helped against bad classes, you wouldn’t need it. You would need better classes.</p>
<p><b>Object-oriented design</b> (OOD) means here: to divide a program into objects with clear responsibilities, hidden data and few dependencies.</p>`,
      before: ['two-truths', 'scattered-rules'],
      concepts: [
        {
          title: 'What you do already, and what is new',
          picture: '<p>Two people build a house. One knows how to make walls that stand, and doors that close. The other one asks the family how they live: who gets up at five, and who needs silence? You want both. And with one person who can do both, you are lucky.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>DDD says</th><th>You know it from OOD as</th><th>What DDD adds</th></tr></thead><tbody>
<tr><th>Value object</th><td data-label="You know it from OOD as">a small type that can’t change</td><td data-label="What DDD adds">it is a word of the experts, with their rule</td></tr>
<tr><th>Entity</th><td data-label="You know it from OOD as">an object with an identity</td><td data-label="What DDD adds">the question what stays the same <b>for the business</b></td></tr>
<tr><th>Aggregate</th><td data-label="You know it from OOD as">encapsulation</td><td data-label="What DDD adds">a rule of the business decides what belongs inside, and all of it is saved together</td></tr>
<tr><th>Repository</th><td data-label="You know it from OOD as">an interface in front of the storage</td><td data-label="What DDD adds">one for each aggregate, and never for its parts</td></tr>
<tr><th>Ubiquitous language</th><td data-label="You know it from OOD as">good names</td><td data-label="What DDD adds">names that experts and developers <b>agreed on</b> and also speak</td></tr>
<tr><th>Bounded context</th><td data-label="You know it from OOD as">nothing with the same purpose. Packages divide code</td><td data-label="What DDD adds">it divides <b>meanings</b></td></tr>
<tr><th>Core domain</th><td data-label="You know it from OOD as">nothing. It isn’t a question about code</td><td data-label="What DDD adds">where the best work should go</td></tr>
</tbody></table></div>` },
          name: `<p>Read the table from top to bottom. At the top, the developer is almost right: the building blocks are close relatives. Further down, the objection becomes weaker, and in the last two rows there is nothing left to rename. <b>If you know DDD only from its building blocks, you know the part that is least new.</b></p>
<p>And be fair to the past. In 1989, Kent Beck and Ward Cunningham already wrote that the class names create a vocabulary for discussing a design, and they told learners to look for just the right words. Object-oriented design has never been only about code. DDD takes this thought and makes it the center: the vocabulary belongs to the <b>experts</b>, and it has a <b>border</b>.</p>`
        },
        {
          title: 'A perfect class with the wrong meaning',
          picture: '<p>You order a sign for the station. It arrives without a single mistake in the letters, it lights up at night, and it points to the wrong platform. The sign maker did excellent work.</p>',
          seeText: `<p>You met Anna in <a href="#/why/how-we-got-here">How we got here</a>: 500 euros in the account, 400 paid by card. Here is the class behind her app, and it is a good one. Its data is hidden, it refuses what is not allowed, and it has one job:</p>
${code(`
public sealed class Account(decimal opening)
{
    private readonly List<decimal> _booked = [opening];
    private readonly List<decimal> _reserved = [];

    public decimal Balance => _booked.Sum() - _reserved.Sum();

    public void Reserve(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        if (amount > Balance) throw new InvalidOperationException("Not enough money.");
        _reserved.Add(amount);
    }
}`)}
<p>All tests are green. Then accounting uses the same class for its report. The report says 100, and the books say 500.</p>`,
          guide: {
            see: 'Four attempts to repair it. The first three are what a good developer tries.',
            play: ['Try the first three. What gets better, and what stays the same?', 'Choose <b>One question</b>. Who could have asked it, and when?'],
            keep: 'The first three change the form of the code. The mistake is not in its form.'
          },
          see: { widget: 'oddRepairs' },
          name: `<p>Nothing in the class is wrong. It is <b>well built</b>, and for accounting it is the <b>wrong thing</b>. Encapsulation protects the number, and it can’t tell you what the number means. A test can’t either, because the developer who wrote it had the same idea of “balance” as the class.</p>
<p>This is the clearest difference between the two. OOD asks: <em>is this object built well?</em> DDD asks before that: <em>which object, in whose words, and for whom?</em> The border around each answer is a <dfn>bounded context</dfn>.</p>
<p>One principle of OOD comes close. The single responsibility principle says that a class should have one <b>reason to change</b>. If you follow this reason to the people who want the change, you leave the code and begin a conversation. Then you are doing what DDD asks for, whatever you call it.</p>`
        },
        {
          title: 'Each object is right, and together they are wrong',
          picture: '<p>An elevator carries 600 kilos. Nobody who steps in weighs 600 kilos. If you only check each person, the elevator will still get stuck one day.</p>',
          guide: {
            see: 'A rule of the bank, and three ways to keep it. In all three, a single transfer is a well-built object.',
            play: ['Follow <b>Good objects</b>. Which object should have noticed the mistake?', 'Follow <b>A check in front</b>. When exactly is the check too early?', 'Follow <b>A border around the rule</b>. What has got a name here?'],
            keep: 'An object can only guard what it knows. So first find the rule, and then make an object that knows enough to keep it.'
          },
          see: { widget: 'oddLimit' },
          name: `<p>The object with the border is an <dfn>aggregate</dfn>: a group that is always right as a whole, and that is loaded and saved as a whole. The full class is further down on this page.</p>
<p>Could you have found it without DDD? Yes. In the code it is ordinary encapsulation, and good designers have built such objects for a long time. What DDD gives you is a <b>reason and a method</b>: ask for the rule first, and let the rule draw the border.</p>
<p>And only the business can answer the next question: is the limit for each <b>account</b> or for each <b>customer</b>? The two answers lead to two different aggregates. No principle of design can choose for you.</p>`
        },
        {
          title: 'When good objects are enough',
          picture: '<p>To repair a clock, you don’t interview the family about what time means to them. You need good tools and a calm hand.</p>',
          seeText: `<p>The search in an archive should sort its hits by date or by relevance, and more ways will follow. A good object-oriented answer:</p>
${code(`
public sealed record Hit(string Title, DateOnly Date, double Relevance);

public interface IRanking { IEnumerable<Hit> Sort(IEnumerable<Hit> hits); }

public sealed class ByDate : IRanking
{
    public IEnumerable<Hit> Sort(IEnumerable<Hit> hits) => hits.OrderByDescending(x => x.Date);
}

public sealed class ByRelevance : IRanking
{
    public IEnumerable<Hit> Sort(IEnumerable<Hit> hits) => hits.OrderByDescending(x => x.Relevance);
}`)}
<p>This is the pattern <b>Strategy</b>, and it is finished. An aggregate, a context map or a workshop would only cost time here. Nobody disagrees about the words.</p>`,
          guide: {
            see: 'Seven jobs from different places.',
            play: ['For each one ask: “Is the difficulty in the <b>code</b>, in the <b>meaning</b>, in both, or nowhere?”'],
            keep: 'OOD helps when the code is difficult. DDD helps when the business is difficult. Many programs are neither.'
          },
          see: { widget: 'oddNeed' },
          name: `<p>So DDD is not the next level after OOD, which everybody has to reach. It answers a question that some programs have and others don’t. The lesson <a href="#/why/when-ddd">When to use DDD</a> looks at the price in detail.</p>
<p>The opposite mistake exists as well: wonderful conversations with the experts, a map on the wall, and behind it classes that nobody dares to change. In an object-oriented program, <b>DDD without good OOD doesn’t last</b>.</p>`
        },
        {
          title: 'The same model without the objects',
          picture: '<p>A melody can be played on a piano or on a violin. If you can take the instrument away and the melody remains, the two were never the same thing.</p>',
          seeText: `<p>The rule about the daily limit once more. This time the data can’t change and has no methods. A function takes the day and the amount, and returns an answer:</p>
${code(`
public sealed record TransferDay(string Account, DateOnly Day, decimal Limit, ImmutableList<decimal> Sent);

public abstract record Answer;
public sealed record Accepted(TransferDay Day) : Answer;
public sealed record Refused(string Reason) : Answer;

public static class Transfers
{
    public static Answer Send(TransferDay day, decimal amount) =>
        amount <= 0 ? new Refused("The amount must be positive.")
        : day.Sent.Sum() + amount > day.Limit ? new Refused("The daily limit is reached.")
        : new Accepted(day with { Sent = day.Sent.Add(amount) });
}`)}`,
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>With objects</th><th>With functions</th></tr></thead><tbody>
<tr><th>The words of the bank</th><td data-label="With objects">the same</td><td data-label="With functions">the same</td></tr>
<tr><th>The rule and its border</th><td data-label="With objects">one account, one day</td><td data-label="With functions">one account, one day</td></tr>
<tr><th>Where the rule stands</th><td data-label="With objects">in a method of the object</td><td data-label="With functions">in a function next to the data</td></tr>
<tr><th>Who protects the data</th><td data-label="With objects">the object: there is no other way in</td><td data-label="With functions">here nobody: anybody can create a <code>TransferDay</code> with a wrong list</td></tr>
</tbody></table></div>` },
          name: `<p>The first two rows are the work of DDD, and they didn’t change. The last two are the work of a programming style, and they did. Therefore DDD is <b>not a kind of OOD</b>. It needs <em>some</em> good way to write a model down.</p>
<p>In C#, objects are the natural way, because they protect the rule so well. That is why this school uses them. Records are technically classes, too, but the style above is the one of functional languages. In F#, whole books build DDD like this.</p>`
        }
      ],
      critical: `<p>Reviews of critical software look closely at the code: is it clear, is it tested, is every part separate? A well-designed class passes all of that, and it can still use the word “limit” for the wrong limit. So ask two questions in a review, and ask them separately. <b>Is it built well?</b> A good developer can answer that. <b>Is it the right thing?</b> For that, somebody who knows the plant, the aircraft or the bank has to read the names and the rules.</p>
<p><b>The limit:</b> the second question depends on people, and they can overlook something as well. DDD makes the meaning visible, so that it can be examined. It doesn’t examine it, and we know of no study that measured how many mistakes are found in this way.</p>`,
      dev: [
        'Before you improve a class, ask if it is the right class. Otherwise you polish a sign that points to the wrong platform.',
        'If two departments read the same property, ask both what they do with the value.',
        'If a rule contains “together”, “at most” or “each day”, no single small object can keep it. Look for the group, and for its name.',
        'Keep everything that you know about OOD. You need it from the moment when you know <b>what</b> to build.',
        'Don’t rename your <code>Manager</code> classes to aggregates. If the conversation has not changed, nothing has.'
      ],
      code: `// A single transfer: good object-oriented design. It can never be wrong by itself.
public sealed class Transfer
{
    public string From { get; }
    public string To { get; }
    public decimal Amount { get; }
    public DateOnly Day { get; }

    public Transfer(string from, string to, decimal amount, DateOnly day)
    {
        if (from == to) throw new ArgumentException("A transfer needs two different accounts.");
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        (From, To, Amount, Day) = (from, to, amount, day);
    }
}

// Also good object-oriented design. But why does this class exist, and why does it hold one account and one day?
// Because the bank says: "At most 1,000 a day from one account." This answer isn't in any book about design.
public sealed class DailyTransfers(string account, DateOnly day, decimal limit)
{
    private readonly List<Transfer> _transfers = [];

    public decimal Total => _transfers.Sum(t => t.Amount);

    public void Send(Transfer transfer)
    {
        if (transfer.From != account || transfer.Day != day)
            throw new ArgumentException("This transfer belongs to another account or another day.");
        if (Total + transfer.Amount > limit)
            throw new InvalidOperationException($"The daily limit of {limit} is reached.");
        _transfers.Add(transfer);
    }
}`,
      codeNote: 'Two phones at once are not solved by this class alone. The program has to save it as a whole and notice if somebody else was faster: <a href="#/technical/concurrency">Optimistic concurrency</a>. The rule is simplified, and the numbers are invented.',
      myths: [
        ['“DDD is OOD with new names.”', 'For some building blocks, that is nearly true. For ubiquitous language, bounded contexts and the core domain, it isn’t: they are decisions about the business, and you can make them before a single class exists.'],
        ['“DDD replaces OOD.”', 'No. DDD says what to build. In C#, OOD is how you build it so that it lasts.'],
        ['“With SOLID, this wouldn’t have happened.”', 'The class of Anna’s account can follow all five principles and still give accounting the wrong number. A principle can lead you to the question. It can’t answer it.'],
        ['“OOD is only technical and never cared about the business.”', 'Unfair. Objects were invented to describe parts of the world, and good designers have always looked for the right words. The border around a meaning is what DDD added.'],
        ['“I use aggregates, so I do DDD.”', 'Ask when you last changed a class because an expert corrected a word. If the answer is “never”, you use the building blocks without the approach.']
      ],
      keep: [
        'OOD: how do I build this object well? DDD: which object, what does it mean, and up to where?',
        'A class can be built perfectly and mean the wrong thing. Only a conversation shows it.',
        'Correct objects can break a rule together. The rule of the business tells you which of them need a common border.',
        'If only the code is difficult, OOD is enough. If the meaning is difficult, it isn’t.',
        'DDD also works without objects. In C#, it needs good ones.'
      ],
      next: 'three-designs'
    },
    quiz: [
      { q: 'A class is encapsulated, small and tested. Accounting still gets a wrong number from it. What is the best next step?', options: ['Put an interface in front of the class', 'Ask what accounting means by this word', 'Write more tests for the calculation', 'Move the calculation into its own class'], answer: 1, explain: 'The form of the class is fine. The other three steps change the form, and the number keeps its meaning.' },
      { q: 'Every transfer checks itself, and together they exceed the daily limit. Why?', options: ['The constructor checks too little', 'The amounts should be value objects', 'Transfers should inherit from a common class', 'No transfer knows the others'], answer: 3, explain: 'An object can only guard what it knows. The rule is about a day, so something has to know the day.' },
      { q: 'Which of these ideas has no counterpart in OOD that you could simply rename?', options: ['Bounded context', 'Value object', 'Repository', 'Entity'], answer: 0, explain: 'The other three are close relatives of things that you know. A border around a meaning is a decision about the business, and not about objects.' },
      { q: 'A tool converts pictures from one published format to another. What do you need?', options: ['A context map with the authors of both formats', 'Aggregates for pictures and pixels', 'Good object-oriented design', 'A workshop with domain experts'], answer: 2, explain: 'The meaning is already fixed in the standard. What is left is a difficulty in the code.' },
      { q: 'The daily limit can be written with objects or with functions. What does that show?', options: ['Functions are safer than objects are', 'DDD and OOD are two different things', 'C# isn’t an object-oriented language', 'Aggregates are only needed in F#'], answer: 1, explain: 'The words, the rule and its border stayed the same, and the programming style changed.' },
      { q: 'Is the limit for each account or for each customer? Who can decide this?', options: ['The architect, with the SOLID principles', 'The database, by its primary key', 'The developer who writes the class', 'The people who know the rules of the bank'], answer: 3, explain: 'It is a rule of the business. Their answer decides which aggregate you need.' }
    ]
  });
})();
