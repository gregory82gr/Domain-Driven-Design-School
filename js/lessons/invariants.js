/* Lesson: Invariants. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.inAccount = () => story({
    label: 'The rule: booked money + agreed credit − reserved money is never below zero', start: 'Open the account',
    runs: {
      guarded: ['The account guards it', [
        ['Opened with 300 euros and an agreed credit of 200. The rule holds from the first moment.', 'ok', '300 + 200 − 0 = 500', 'saved'],
        ['A card payment reserves 450.', 'ok', '300 + 200 − 450 = 50', 'saved'],
        ['The bank wants to lower the credit to 100. Nobody takes money, and still the rule would break: 300 + 100 − 450 is −50.', 'warn', '300 + 200 − 450 = 50', 'refused'],
        ['The payment is booked: 450 less in the account, and nothing reserved any more.', 'ok', '−150 + 200 − 0 = 50', 'saved']]],
      door: ['Only one door is checked', [
        ['Opened with 300 euros and an agreed credit of 200.', 'ok', '300 + 200 − 0 = 500', 'saved'],
        ['A card payment reserves 450. The payment screen has checked it.', 'ok', '300 + 200 − 450 = 50', 'saved'],
        ['The bank lowers the credit to 100 on another screen. Nobody thought of the check there.', 'bad', '300 + 100 − 450 = −50', 'saved!']]]
    },
    cards: now => [card('c-green', 'The rule', 'must not be below zero', h('span', { class: 'mq-val' }, now ? now[0] : '?')), card('c-blue', 'The change', null, h('span', null, now ? now[1] : 'not yet'))]
  });

  W.inWhich = () => W.sides({
    start: 'Eight rules. Which ones are invariants of an aggregate?',
    all: 'The word “never” is a good sign. “Please check” and “then do” are signs of something else.',
    sides: [['inv', 'Invariant', 'an invariant'], ['val', 'Input check', 'a check of the input'], ['then', 'Reaction', 'a reaction']],
    items: [
      ['A closed case has a signed verdict', 'power plant', 'inv', 'It is true in each saved state, whoever closed the case.'],
      ['The date field must contain a date', 'power plant', 'val', 'It is about what somebody typed. The model never sees the text.'],
      ['When a case is closed, compliance gets a report', 'power plant', 'then', 'It happens afterwards. For a short time, there is a closed case without a report.'],
      ['Two contacts in one plan never overlap', 'satellite', 'inv', 'The plan has to know all its contacts in order to keep it.'],
      ['When a contact is lost, a new one is planned', 'satellite', 'then', 'One thing happens, and then another one.'],
      ['The two sides of a transfer always have the same amount', 'bank', 'inv', 'One of the oldest rules of bookkeeping.'],
      ['The IBAN is typed without letters that don’t exist', 'bank', 'val', 'Tell the user at once. In the model, a value object keeps the rule for itself.'],
      ['A payment is released by two different people', 'bank', 'inv', 'A released payment with one signature must not exist.']]
  });

  W.inWhen = () => W.cases({
    label: 'When must it be true?',
    cases: {
      inside: ['Inside a method', [['c-amber', 'For a moment', null, 'the first contact has moved, and the second one hasn’t yet'], ['c-green', 'At the end', null, 'both have moved, and nothing overlaps']], 'In the middle of a method, it may be broken for a moment. Nobody else can see it. At the end it must be true again, or everything must be as before.'],
      save: ['After each save', [['c-green', 'One aggregate', null, 'case, evidence and verdict'], ['c-blue', 'One transaction', null, 'all of it, or nothing']], 'This is the promise of an aggregate. Therefore everything that an invariant needs is inside one aggregate.'],
      across: ['Across two aggregates', [['c-green', 'Case RCA-1', null, 'closed at 10:00'], ['c-rose', 'Report', null, 'written at 10:02']], 'For two minutes, the rule “each closed case has a report” isn’t true. If the experts accept that, it isn’t an invariant. If they don’t, your boundary may be in the wrong place.']
    }
  });

  DDD.registerPattern({
    id: 'invariants', section: 'tactical', kind: 'lesson', category: 'Aggregates', minutes: 20,
    name: 'Invariants',
    tagline: 'Some rules are true sometimes. An invariant is true each time somebody looks. It is what aggregates are for.',
    lesson: {
      why: `<p>“An account may not go below its agreed credit.” The team checks it when a customer pays. Months later, an account is too far below zero, and no payment was wrong: somebody had lowered the credit. The rule was checked at one door, and the house has four.</p>
<p>The mistake was to see the rule as a step of the payment. It is a promise of the <b>account</b>, and it holds whatever happens. Such a promise is called an <b>invariant</b>: something that doesn’t vary.</p>
<p>You met the word in <a href="#/tactical/root-cause-case">Aggregates</a>. Here you learn to find invariants, and to tell them apart from other rules.</p>`,
      before: ['root-cause-case'],
      concepts: [
        {
          title: 'A promise, not a step',
          picture: '<p>A chess board has two kings, always. No move has the job of checking it. There simply is no move that takes a king off the board.</p>',
          guide: {
            see: 'An account, and a rule about three numbers.',
            play: ['Follow the first version. Which change would break the rule, although nobody spends money?', 'Follow the second version. Which screen forgot something?'],
            keep: 'Don’t ask “where do we check it?”. Ask “which changes could break it?”. All of them have to go through the same object.'
          },
          see: { widget: 'inAccount' },
          name: `<p>An <dfn>invariant</dfn> is a rule that is true in every saved state, whoever made the change. The aggregate keeps it, because every change goes through its root.</p>
<p>It also works the other way round: <b>the invariants show you how large the aggregate must be</b>. What a rule needs in order to be checked belongs inside.</p>`
        },
        {
          title: 'Which rules are invariants?',
          picture: '<p>“The door is always closed during the flight” is one thing. “Please show your ticket” and “after landing, open the door” are something else.</p>',
          guide: {
            see: 'Eight rules from three domains.',
            play: ['Try to say each one with “never” or “always”. Is it still exactly right?', 'If you have to say “first … and then”, it is a reaction.'],
            keep: 'An input check helps a person. An invariant protects the data. A reaction starts the next step.'
          },
          see: { widget: 'inWhich' },
          name: `<p>Often you need the input check <b>and</b> the invariant for the same subject: the screen explains the problem early and in a friendly way, and the model refuses it in any case. A rule of the form “whenever this happens, do that” is a <dfn>policy</dfn>.</p>`
        },
        {
          title: 'When must it be true?',
          picture: '<p>When you change trains, there is a moment in which you are in no train at all. That is fine, as long as nobody photographs you and calls it your seat.</p>',
          guide: {
            see: 'The same question at three moments.',
            play: ['Look at all three. In which one may the rule be broken for a while?'],
            keep: 'True after each save, inside one aggregate. If a rule may be late, it isn’t an invariant.'
          },
          see: { widget: 'inWhen' },
          name: `<p>So ask the experts a very concrete question: “What happens if this isn’t true for two minutes?” The answer decides if you need one larger aggregate, or two and an event. <a href="#/tactical/aggregate-size">Aggregate boundaries</a> goes on from here.</p>`
        },
        {
          title: 'Three kinds of promises',
          picture: '<p>You hand in your coat at the theater. You must have a ticket. You get back the same coat. And the whole evening, there is one number for each coat.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Promise</th><th>Who keeps it</th><th>When</th><th>Example: release a payment</th></tr></thead><tbody>
<tr><th>Precondition</th><td data-label="Who keeps it">the caller</td><td data-label="When">before the call</td><td data-label="Example">the person who signs is known</td></tr>
<tr><th>Postcondition</th><td data-label="Who keeps it">the method</td><td data-label="When">after the call</td><td data-label="Example">this signature has been added</td></tr>
<tr><th>Invariant</th><td data-label="Who keeps it">the whole object</td><td data-label="When">after each call, of any method</td><td data-label="Example">a released payment has two different signatures</td></tr>
</tbody></table></div>` },
          name: `<p>These three come from <dfn>Design by Contract</dfn>, and they are older than DDD. In 1972, Tony Hoare described rules that data always keep. Bertrand Meyer brought the idea into classes with his language Eiffel, from 1986 on, and <a href="https://www.kth.se/social/files/59526bfb56be5b4f17000807/meyer-92-contracts.pdf" target="_blank" rel="noopener">wrote himself</a> that his class invariant comes directly from Hoare.</p>
<p><b>What DDD added in 2003:</b> the invariant often covers <b>several</b> objects, it comes from the business, and it decides where the border of an aggregate lies. So the word was borrowed, and it is still part of the core vocabulary of DDD.</p>`
        },
        {
          title: 'Four ways to keep it',
          picture: '<p>You can put up a sign “no trucks”. You can put a guard there. Or you can build the gate two meters wide.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Way</th><th>In C#</th><th>Good to know</th></tr></thead><tbody>
<tr><th>Make it impossible</th><td data-label="In C#">a type that has no wrong value: <code>Verdict</code> needs a signature to exist</td><td data-label="Good to know">the strongest one: nothing to check, nothing to forget</td></tr>
<tr><th>Begin right</th><td data-label="In C#">constructor or factory</td><td data-label="Good to know">without it, the first state is already wrong</td></tr>
<tr><th>Check each change</th><td data-label="In C#">in every method of the root, <b>before</b> something changes</td><td data-label="Good to know">so a refusal leaves everything as it was</td></tr>
<tr><th>A second net</th><td data-label="In C#">a constraint in the database</td><td data-label="Good to know">it catches scripts that go around the model. It doesn’t explain anything to the user</td></tr>
</tbody></table></div>` },
          name: `<p>Try them from top to bottom. Each invariant that a type already keeps is one less to check in the root.</p>`
        }
      ],
      critical: `<p>In critical systems, the sentence “this never happens” needs an owner. Invariants are such sentences in a form that you can discuss, test and trace: “no command below the reserve”, “no payment released by one person”. A list of the invariants of an aggregate fits on half a page, and an expert can check if one is missing. They are also a natural link to formal methods, where people state and prove properties of exactly this kind.</p>
<p><b>The limit:</b> an invariant in C# holds for the data in this program. It doesn’t hold for the world: the model can say “valve closed” while the valve is open. And a check with tests is no proof. Where a standard asks for more, use the methods that it names, and never let the model of a monitoring program be the only protection.</p>`,
      dev: [
        'Collect the invariants of an aggregate in a comment or a test class, one sentence each. If you can’t write the list, the experts can’t check it.',
        'For each invariant, list <b>all</b> methods that could break it, and also the ones that lower a limit.',
        'Check first, change afterwards.',
        'Write one test for each refusal, and one with many random commands after which all invariants must still hold.',
        'If you need a second aggregate in order to check a rule, stop. Either the border is wrong, or the rule isn’t an invariant.'
      ],
      code: `public sealed class Account
{
    // Invariant: Booked + AgreedCredit - Reserved is never below zero.
    public decimal Booked { get; private set; }
    public decimal AgreedCredit { get; private set; }
    public decimal Reserved { get; private set; }

    public Account(decimal firstDeposit, decimal agreedCredit)
    {
        if (agreedCredit < 0) throw new ArgumentException("Credit can't be negative.");
        MustHold(firstDeposit, agreedCredit, 0);
        (Booked, AgreedCredit) = (firstDeposit, agreedCredit);
    }

    public void Reserve(decimal amount)
    {
        if (amount <= 0) throw new ArgumentException("Reserve a positive amount.");
        MustHold(Booked, AgreedCredit, Reserved + amount);      // check first ...
        Reserved += amount;                                     // ... change afterwards
    }

    // Nobody spends money here, and still this could break the rule.
    public void ChangeCredit(decimal newCredit)
    {
        if (newCredit < 0) throw new ArgumentException("Credit can't be negative.");
        MustHold(Booked, newCredit, Reserved);
        AgreedCredit = newCredit;
    }

    private static void MustHold(decimal booked, decimal credit, decimal reserved)
    {
        if (booked + credit - reserved < 0)
            throw new InvalidOperationException("The account would go below its agreed credit.");
    }
}`,
      codeNote: 'The rule has one name and one place, and each method asks it with the values as they <b>would be</b>. The rule is simplified: a real bank also charges fees and interest, which can take an account below its limit, and the experts decide what happens then.',
      myths: [
        ['“An invariant is another word for validation.”', 'Validation looks at what comes in. An invariant looks at what is, after any change, also one without input.'],
        ['“The database can keep all invariants.”', 'It can keep some, and it is a good second net. Rules with several rows, with time or with words of the business quickly get hard to read there.'],
        ['“Every rule is an invariant.”', 'Then every aggregate becomes as large as the whole system. Many rules may be true a little later.'],
        ['“Invariants aren’t DDD, because the word is older.”', 'The word is older. But the border of an aggregate is drawn around invariants, so tactical design can’t do without them.']
      ],
      keep: [
        'An invariant is true in every saved state.',
        'Ask which changes could break it, not where it is checked.',
        'Everything it needs is inside one aggregate.',
        'The best invariant is one that a type makes impossible to break.'
      ],
      next: 'aggregate-roots'
    },
    quiz: [
      { q: 'Which sentence is an invariant?', options: ['The field for the name is required in the web form', 'When a case is closed, send a report', 'A released payment always has two signatures', 'Please check the amount twice'], answer: 2, explain: 'It is true in each saved state. The others are an input check, a reaction and a piece of advice.' },
      { q: 'The rule is checked in Reserve. Where else could it break?', options: ['Nowhere, reserving is the only danger', 'When the agreed credit gets lower', 'When two people read the account at once', 'When the balance is shown in another currency'], answer: 1, explain: 'Look for all changes that touch one of the numbers in the rule.' },
      { q: 'For two minutes, a closed case has no report, and the experts accept it. What does that say?', options: ['It isn’t an invariant', 'The case must stay open', 'Both belong in one aggregate', 'The experts are wrong'], answer: 0, explain: 'A rule that may be late connects two aggregates, usually with an event.' },
      { q: 'What do invariants have to do with the size of an aggregate?', options: ['Nothing, they are two separate subjects', 'More rules always mean more tables in it', 'A small aggregate has no invariants', 'What a rule needs belongs inside'], answer: 3, explain: 'The root can only guarantee what it can see and what changes together in one save.' },
      { q: 'Where does the idea of the class invariant come from?', options: ['From Evans, in 2003', 'From SQL databases', 'From Hoare and Meyer', 'From microservices'], answer: 2, explain: 'Hoare described it for data in 1972, and Meyer brought it into classes. DDD uses it to draw the border of an aggregate.' }
    ]
  });
})();
