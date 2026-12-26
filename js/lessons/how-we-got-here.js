/* Lesson: How we got here. Five questions, one example. The years are the ones of the table in js/theory.js, which were checked against sources. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const rule = (x1, y, x2) => `<line class="fa" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`;

  const steps = {
    w: 480, h: 212, title: 'A list of steps',
    svg: box('', 130, 20, 220, 44, 'c-neutral', 'read balance') + arrow(240, 64, 240, 84) + box('', 130, 86, 220, 44, 'c-neutral', 'subtract 400') +
      arrow(240, 130, 240, 150) + box('', 130, 152, 220, 44, 'c-neutral', 'write balance'),
    caption: 'Nothing here says that this is a bank. Only the programmer knows.'
  };
  const object = {
    w: 480, h: 212, title: 'An object',
    svg: box('', 130, 20, 220, 172, 'c-blue', '') + T(240, 48, 'Account', { cls: 'fbold' }) + rule(130, 62, 350) + T(240, 92, 'owner: Anna') + T(240, 116, 'balance: 500') +
      rule(130, 132, 350) + T(240, 166, 'Pay(400)'),
    caption: 'What it knows and what it can do are in one place, under a name from the bank.'
  };
  const door = {
    w: 480, h: 212, title: 'A door, and something behind it',
    svg: box('', 14, 76, 120, 60, 'c-neutral', 'Card payment') + arrow(134, 106, 206, 106, { label: 'Pay(400)', ly: 96 }) + box('', 210, 20, 256, 172, 'c-blue', '') + T(338, 48, 'Account', { cls: 'fbold' }) +
      box('', 232, 74, 212, 88, 'c-amber', 'how it is stored', 'nobody else knows', { dash: 1 }),
    caption: 'One number today, a list of bookings tomorrow. The card payment doesn’t notice the change.'
  };
  const always = {
    w: 480, h: 212, title: 'A rule that always holds',
    svg: box('', 14, 56, 140, 44, 'c-green', 'Pay(400)', '500 left: accepted') + box('', 14, 122, 140, 44, 'c-rose', 'Pay(200)', '100 left: refused') + arrow(154, 80, 206, 92) + arrow(154, 142, 206, 130) +
      box('', 210, 20, 256, 172, 'c-blue', '') + T(338, 48, 'Account', { cls: 'fbold' }) + box('', 232, 80, 212, 62, 'c-green', 'never below zero', 'true before, true after'),
    caption: 'This simple account has no credit. The rule holds after every call, whoever calls.'
  };
  const meaning = {
    w: 480, h: 212, title: 'Two meanings, two borders',
    svg: box('', 14, 20, 214, 172, 'c-violet', '', null, { dash: 1 }) + T(121, 46, 'Payments', { cls: 'fbold' }) + box('', 38, 70, 166, 54, 'c-green', 'Available: 100', 'what Anna can spend') + T(121, 156, '“balance” means available', { cls: 'fsm' }) +
      box('', 252, 20, 214, 172, 'c-amber', '', null, { dash: 1 }) + T(359, 46, 'Accounting', { cls: 'fbold' }) + box('', 276, 70, 166, 54, 'c-green', 'Booked: 500', 'what is in the books') + T(359, 156, '“balance” means booked', { cls: 'fsm' }),
    caption: 'Both numbers are right. Each one is right inside its own border.'
  };

  DDD.registerPattern({
    id: 'how-we-got-here', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 12,
    name: 'How we got here',
    tagline: 'Five questions that people asked about programs, one after the other. The last one leads to DDD.',
    lesson: {
      why: `<p>Domain-Driven Design has many words, and it is hard to like an answer when you haven’t heard the question. So we start slowly. There is nothing to memorize here.</p>
<p>We follow one small thing: <b>Anna has 500 euros in her account and pays 400 by card.</b> Five times we look at the program behind it. Each time an idea solves a problem, and each time a new problem becomes visible.</p>
<p class="muted small">The example is ours. The people and the years are real, but history wasn’t such a straight line: many ideas grew side by side, and all five are still in use today.</p>`,
      concepts: [
        {
          title: 'At first: how do I tell the machine what to do?',
          picture: '<p>A recipe. Take this, add that, stir. If you follow the steps, you get a cake, and you don’t have to know what a cake is.</p>',
          see: { figure: steps },
          name: `<p>A program is a <b>list of steps</b>, and the balance is a number somewhere in memory. Anna’s 500 becomes 100. It works, and much good software is written like this.</p>
<p><b>What is still missing:</b> soon there are ten programs that change the same number. One day it is wrong, and nobody knows which of them did it.</p>`
        },
        {
          title: '1967: can the program look like the world?',
          picture: '<p>On a map, a city is a point with a name. You can put your finger on it and talk about it with others. With a list of coordinates you can’t.</p>',
          see: { figure: object },
          name: `<p>Two Norwegians, Ole-Johan Dahl and Kristen Nygaard, want to simulate parts of the world, and their language Simula gets <b>classes and objects</b>. Now there is an <code>Account</code> in the program, as there is one in the bank. Its data and its steps live together.</p>
<p><b>What is still missing:</b> everybody can look into the object and use what they find there. If you change something inside, something breaks in a place that you have never seen.</p>`
        },
        {
          title: '1972: what do the others not need to know?',
          picture: '<p>You drive a car with a wheel and three pedals. If the engine is replaced by an electric one, you still know how to drive.</p>',
          see: { figure: door },
          name: `<p>David Parnas asks how to divide a program into parts. His answer: let each part <b>hide a decision</b> that may change. The account has a door now. What lies behind it is its own business.</p>
<p><b>What is still missing:</b> a door says who may come in. It doesn’t say if what happens behind it is right.</p>`
        },
        {
          title: '1972 and 1986: what is always true?',
          picture: '<p>On a chess board there are always two kings. Nobody has to check it after each move, because no move exists that removes one.</p>',
          see: { figure: always },
          name: `<p>Tony Hoare describes rules that data always keep. Later, Bertrand Meyer builds them into classes, as a kind of contract. Such a rule is called an <dfn>invariant</dfn>. The account now refuses what would break it.</p>
<p><b>What is still missing:</b> everything is correct, and there is still a quarrel. The app says that Anna has 100 euros. Accounting says 500, because the card payment isn’t booked yet. Two good programs, two answers.</p>`
        },
        {
          title: '2003: what does the word mean, and for whom?',
          picture: '<p>Two friends agree to meet “at the bank”. One waits at the river, the other one at the cash machine. Better maps wouldn’t have helped them. One question would.</p>',
          see: { figure: meaning },
          name: `<p>No better class ends this quarrel. Somebody has to ask the people of the bank what they mean by “balance”. They will say: “It depends on who is asking.”</p>
<p>In 2003, Eric Evans puts this question in front of all the others. First find out <b>what the business means</b>, then build, and let each meaning have its own border. He calls it <dfn>Domain-Driven Design</dfn>. The older ideas don’t disappear. Objects, doors and rules that always hold are the tools with which you build what you have understood.</p>`
        }
      ],
      critical: `<p>A spacecraft, a power plant and a bank need all five answers. The first four help you to build a program that does exactly what you had in mind. The fifth asks if what you had in mind was right. A number with a wrong meaning can pass every test, because the tests were written with the same misunderstanding.</p>
<p><b>The limit:</b> this order is a way to tell it, and not a proof that the newer idea is the better one. In critical systems, the older ones carry much of the weight: the exact rules of Hoare and Meyer, for example, lead towards formal methods, and DDD doesn’t replace those.</p>`,
      dev: [
        'Take a class that you wrote last week and ask it the five questions. Which one has it never been asked?',
        'If two numbers with the same name differ, don’t look for the bug first. Ask if they mean the same.',
        'You don’t have to choose between these ideas. A good domain model is a normal class with a door, a rule and the right name.'
      ],
      code: `// The five answers in a few lines of C#.
public sealed class SpendingAccount(decimal available)       // an object, with a name from the bank
{
    private decimal _available = available;                  // hidden behind the door

    public decimal Available => _available;                  // the word that Payments uses, and not "Balance"

    public void Pay(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        if (amount > _available) throw new InvalidOperationException("Not enough available.");   // always true: never below zero
        _available -= amount;                                // the step from the beginning is still there
    }
}`,
      codeNote: 'Don’t worry about details yet. Later lessons replace the decimal with a type for money, and the exception with one that names the rule.',
      myths: [
        ['“DDD replaced object-oriented programming.”', 'It uses it. DDD adds the question what the objects should mean.'],
        ['“Older ideas are outdated.”', 'You use all five in the same afternoon. A list of steps is still the best answer for a small script.'],
        ['“Evans invented all of this.”', 'What is his is the question in front and the way that everything is connected. Many of the building blocks are older. The <a href="#/history">history with sources</a> shows what is older.']
      ],
      keep: [
        'Each idea is the answer to a question. Remember the questions, and the names will follow.',
        'Steps, objects, hidden decisions and rules help to build a program right.',
        'DDD asks first what the right program is: what does the word mean, and for whom?',
        'The new question doesn’t throw away the older answers. It needs them.'
      ],
      next: 'not-a-luxury'
    },
    quiz: [
      { q: 'Accounting says 500, the app says 100, and both programs are correct. Which question helps?', options: ['How is the number stored in memory?', 'Which steps run first, and which later?', 'What does each of them mean by “balance”?', 'Which of the two has more tests?'], answer: 2, explain: 'Both numbers are right, with two meanings. Only a conversation about the word can clear it up.' },
      { q: 'What did Parnas recommend that a part of a program should hide?', options: ['A decision that may change', 'Every error that happens inside', 'The name of its author', 'All the rules of the business'], answer: 0, explain: 'If a decision is hidden, you can change it and nobody else has to follow.' },
      { q: 'What is an invariant?', options: ['A variable that is never used', 'A rule that is true after every change', 'A step that always runs first', 'A number that two programs share'], answer: 1, explain: 'The account is never below zero, whoever calls it. The object refuses what would break the rule.' },
      { q: 'What happened to objects and hidden decisions when DDD came?', options: ['They were replaced by contexts', 'They are only used in old systems', 'They became part of the database', 'DDD builds with them'], answer: 3, explain: 'DDD tells you what to build. Objects, doors and rules are still the tools.' }
    ]
  });
})();
