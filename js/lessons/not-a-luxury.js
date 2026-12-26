/* Lesson: Why DDD is not a luxury. The claims about studies are checked against their abstracts; keep them that careful. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.nlSkip = () => story({
    label: 'A bank wants “the balance” on the phone', start: 'Monday',
    runs: {
      skip: ['“No time for this”', [
        ['The developer finds a column called Balance and shows it. Done before lunch.', 'ok', 'nobody asked', 'done'],
        ['A customer has 500 euros and has just paid 400 by card. The app still says 500, because the payment isn’t booked yet.', 'warn', 'the developer decided it, without knowing', 'customers complain'],
        ['Transfers use the same number. The account goes 300 below zero.', 'bad', 'the developer decided it, without knowing', 'money is missing'],
        ['Now the team asks the question that it saved on Monday. By now six programs use the column.', 'bad', 'asked at last', 'six programs to change']]],
      ask: ['One hour with an expert', [
        ['“Which balance do you mean?” asks the woman from accounting. “Booked, or available?”', null, 'two words, two meanings', 'not started'],
        ['They go through three real accounts. A card payment reserves money at once and is booked later.', null, 'written down with examples', 'not started'],
        ['The app shows the available balance. Transfers check the same one.', 'ok', 'names in the code', 'done on Tuesday']]]
    },
    cards: now => [card('c-violet', 'The question', 'which balance?', h('span', null, now ? now[0] : 'nobody has noticed it')), card('c-blue', 'The program', null, h('span', null, now ? now[1] : 'not started'))]
  });

  W.nlNeed = () => W.sides({
    start: 'A new system for a bank or a satellite, with many rules. Seven pieces of work from DDD. Which ones can it not do without?',
    all: 'You can’t do without the understanding. The tools are chosen where they earn their price.',
    sides: [['must', 'Don’t skip', 'something you shouldn’t skip'], ['may', 'Choose', 'a tool to choose']],
    items: [
      ['Talk with the people who know the subject', '', 'must', 'Without them, somebody guesses. And nobody notices that it was a guess.'],
      ['Agree on what each important word means', '', 'must', 'The program will contain one meaning in any case. It should be the right one.'],
      ['Know where a word changes its meaning', '', 'must', 'Otherwise two parts exchange a number and mean different things.'],
      ['Give the most important rules one home', 'and test them', 'must', 'This is the difference between “we have the rule” and “it holds”.'],
      ['Store every change as an event', '', 'may', 'A strong tool for some parts and a burden for most.'],
      ['Split the system into microservices', '', 'may', 'A question of teams and operation. It isn’t part of understanding.'],
      ['Write a class for every small value', '', 'may', 'Worth it where a mix-up is likely or expensive.']]
  });

  DDD.registerPattern({
    id: 'not-a-luxury', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 15,
    name: 'Why DDD is not a luxury',
    tagline: 'Every program contains an understanding of its domain. The only question is if somebody has checked it.',
    lesson: {
      why: `<p>“Domain-Driven Design? Very nice. When we have time.” You hear this sentence in many projects. It sounds reasonable, as if DDD were the good chairs in a new office: pleasant, and you can work without them.</p>
<p>But the work that DDD puts first is this: find out what the business means, and make the program say the same. You can’t leave that out. You can only do it <b>carefully</b>, or <b>by accident</b>.</p>`,
      concepts: [
        {
          title: 'The question doesn’t go away',
          picture: '<p>You build a house and don’t ask where the water pipe is, to save an hour. The pipe is still there. You will find it with the drill.</p>',
          guide: {
            see: 'The same wish from a bank, handled in two ways.',
            play: ['Follow <b>“No time for this”</b>. At which step did somebody decide what “balance” means?', 'Follow <b>One hour with an expert</b>. How much later is it done?'],
            keep: 'If nobody decides what a word means, the code decides it. And each program that builds on it makes the change harder.'
          },
          see: { widget: 'nlSkip' },
          name: `<p>The <dfn>domain</dfn> is the part of the world that your software is about: accounts, orbits, alarms. In <dfn>Domain-Driven Design</dfn>, understanding this part leads the design, and not the tables or the framework.</p>
<p class="muted small">The story is an illustration. It isn’t always as clear as here, and an hour isn’t always enough.</p>`
        },
        {
          title: 'What you can’t skip, and what you can',
          picture: '<p>A doctor may work with or without a robot. A doctor who doesn’t ask what hurts isn’t saving time.</p>',
          guide: {
            see: 'Seven pieces of work that people connect with DDD.',
            play: ['Decide for each one: must a system with many rules have it, or is it a tool for some places?'],
            keep: 'Four of them are about understanding. When people call DDD a luxury, they usually think of the other three.'
          },
          see: { widget: 'nlNeed' },
          name: `<p>The first group is, for the most part, <dfn>strategic design</dfn>: language, meanings and borders. It costs mainly conversations. Many of the classes and patterns belong to <dfn>tactical design</dfn>. You use them in the part where the rules are difficult. A <a href="#/why/three-designs">later lesson</a> explains the difference in detail.</p>
<p>So two sentences are true at the same time: <b>understanding the domain isn’t a luxury</b>, and <b>not every program needs all of DDD</b>. The lesson <a href="#/why/when-ddd">When to use DDD</a> is about the second one.</p>`
        },
        {
          title: 'What is known, and what isn’t',
          picture: '<p>A good witness says what they saw, and also what they only believe.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Statement</th><th>What supports it</th></tr></thead><tbody>
<tr><th>Large projects suffer when knowledge of the domain is thin</th><td data-label="What supports it"><b>Observed.</b> Curtis, Krasner and Iscoe interviewed people from <a href="https://doi.org/10.1145/50087.50089" target="_blank" rel="noopener">17 large projects</a> (1988). They describe three problems for productivity and quality: domain knowledge that only few people have, requirements that change and contradict each other, and communication that breaks down.</td></tr>
<tr><th>Misunderstood requirements cause serious faults</th><td data-label="What supports it"><b>Measured in two spacecraft.</b> Lutz examined 387 errors in the software of Voyager and Galileo (1993). The numbers are in the <a href="#/why">overview</a>.</td></tr>
<tr><th>DDD helps against this</th><td data-label="What supports it"><b>A reasoned argument with some evidence.</b> DDD works on exactly these three problems. A <a href="https://arxiv.org/abs/2310.01905v4" target="_blank" rel="noopener">review of 36 studies</a> gives a positive picture, but 17 of them measured nothing concrete.</td></tr>
<tr><th>“A mistake found late costs 100 times more”</th><td data-label="What supports it"><b>Not a general rule.</b> A study of <a href="https://arxiv.org/abs/1609.04886" target="_blank" rel="noopener">171 projects</a> (2016) didn’t find that issues became harder to fix the longer they were in the system.</td></tr>
</tbody></table></div>` },
          name: `<p>So don’t argue for DDD with a magic number. Argue with something that everybody in the room can check: “Which balance do we mean? Who decides it? And where is it written?” If nobody can answer, you have your reason.</p>`
        },
        {
          title: 'How much care does this project need?',
          picture: '<p>For a walk in the park you need shoes. For a mountain you need a map and a guide, and people who tell you that they are a luxury are not the ones who will come with you.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Project</th><th>Don’t skip</th><th>You may leave out</th></tr></thead><tbody>
<tr><th>A list of contacts</th><td data-label="Don’t skip">a short talk with the people who use it</td><td data-label="You may leave out">almost all the rest of DDD</td></tr>
<tr><th>Many rules, or several departments</th><td data-label="Don’t skip">one language, clear borders, a home for the rules</td><td data-label="You may leave out">rich models in the simple parts</td></tr>
<tr><th>Software around a plant, a satellite or a payment system</th><td data-label="Don’t skip">the same, checked by experts and written down with examples</td><td data-label="You may leave out">patterns that nobody needs: here, each extra part must be examined too</td></tr>
<tr><th>The small safety function itself</th><td data-label="Don’t skip">its standard, its analysis, its independent examination</td><td data-label="You may leave out">a rich model, if it is one comparison with a limit</td></tr>
</tbody></table></div>` },
          name: `<p>“Proper DDD” therefore doesn’t mean “many patterns”. It means that somebody asked, that the answer is in the code, and that an expert would recognize it.</p>`
        }
      ],
      critical: `<p>In a satellite, a power plant or a bank, a misunderstanding can cost a mission, a stop of the plant or other people’s money. And often you can’t simply repair it the next day. So the step that finds misunderstandings, a common language with checked meanings, belongs in the plan of such a project from the first day, with time and with experts who are really available. That is why we say that it isn’t a luxury there.</p>
<p><b>The limit:</b> this is an argument, not a measurement. We know of no study that shows that DDD makes a system safer. It doesn’t replace the analysis of hazards, the standards or formal methods. There are also other good ways to understand a domain, such as careful requirements engineering. What you can’t choose is to do without any of them.</p>`,
      dev: [
        'Take three important words of your system and ask two colleagues what they mean. If the answers differ, you have found your first task.',
        'Ask your manager for one hour with an expert, not for “DDD”. The hour is easy to understand and easy to allow.',
        'When you guess, write it down as a question, so that everybody can see that it is one.',
        'Begin with one part that hurts. DDD isn’t a phase that has to be finished before the work starts.',
        'If a pattern has no rule to protect, leave it out. That is proper DDD too.'
      ],
      code: `// By accident: somebody has decided what "balance" means, and nobody knows who.
public class AccountRow
{
    public decimal Balance { get; set; }
}

// With care: the two words of the bank, and the rule that connects them.
public sealed record AccountBalance(decimal Booked, decimal Reserved)
{
    /// <summary>What the customer can still use. Card payments reserve money before they are booked.</summary>
    public decimal Available => Booked - Reserved;

    public bool Covers(decimal amount) => amount <= Available;
}`,
      codeNote: 'The second version has a few more lines. What was expensive about it is the conversation, and you would have needed that for the first version too. Real banks know more kinds of balances.',
      myths: [
        ['“We are agile, so we discover it on the way.”', 'You do discover much on the way. But only if somebody who knows the domain looks at each step.'],
        ['“DDD costs too much time.”', 'Some of its tools do, in the wrong place. The questions cost hours, and you will have to answer them in any case.'],
        ['“Then every project needs full DDD.”', 'No. Each project needs somebody who understands what it is about. How much more it needs depends on its rules and on the damage that a mistake can do.'],
        ['“Our specification is long enough, we don’t need this.”', 'A long text can use one word in two senses for 300 pages. Ask for examples.']
      ],
      keep: [
        'Every program contains an understanding of its domain, checked or not.',
        'Language, meanings and borders are not a luxury where rules are many or mistakes are expensive.',
        'Patterns are tools. Choose them where they earn their price.',
        'Argue honestly: there are good reasons and some evidence, and no magic number.'
      ],
      next: 'two-truths'
    },
    quiz: [
      { q: 'Nobody has discussed what “balance” means. What happens?', options: ['The program can’t be built', 'The code decides it, and nobody notices', 'The database reports an error as soon as it matters', 'The tests find the mistake'], answer: 1, explain: 'The program contains one meaning in any case. Tests only check what somebody thought of.' },
      { q: 'Which part can a complex system least afford to skip?', options: ['Storing every change as an event', 'Independent deployment of the parts', 'A class of its own for each value', 'Agreement on what the words mean'], answer: 3, explain: 'The others are tools. They help in some places, and they help nobody who has misunderstood the domain.' },
      { q: 'What do we honestly know about DDD and safety?', options: ['A reasoned argument supports it, unmeasured', 'Studies show that accidents have become rarer', 'It can replace the safety standards', 'Studies show that it has no effect'], answer: 0, explain: 'Misunderstandings are a well-documented source of faults, and DDD works against them. The effect on safety hasn’t been measured.' },
      { q: 'A contact list doesn’t use aggregates or events. Is that a mistake?', options: ['Yes, DDD is never a luxury', 'Yes, but only in a bank', 'No, it has no rules that need them', 'No, contact lists have no users'], answer: 2, explain: 'Understanding what it is for is enough. Extra patterns would only add weight.' },
      { q: 'Which argument for DDD is the best one in a meeting?', options: ['“Late mistakes cost exactly 100 times more”', '“We have two answers to what a closed case is. Who decides it?”', '“All large and successful companies have been using it for many years”', '“The book is famous”'], answer: 1, explain: 'It is concrete, and everybody can check it at once. The number 100 isn’t a general rule.' }
    ]
  });
})();
