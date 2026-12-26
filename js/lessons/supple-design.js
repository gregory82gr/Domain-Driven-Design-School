/* Lesson: Supple design. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.sdNames = () => W.sides({
    start: 'Six names from three programs. Do you know what will happen, without looking inside?',
    all: 'A good name saves you the reading. A bad one costs it each time.',
    sides: [['clear', 'It tells me', 'the name tells the intention'], ['look', 'I must look', 'you have to look inside']],
    items: [
      ['theCase.SetStatus(3)', '', 'look', 'What is 3? And is it allowed now?'],
      ['theCase.CloseWithVerdict(verdict)', '', 'clear', 'It says what happens, and what is needed for it.'],
      ['order.Process()', '', 'look', 'Check it? Send it? Book it? All three?'],
      ['account.Reserve(amount)', '', 'clear', 'A word that people in the bank use, with one meaning.'],
      ['plan.Update(true, false)', '', 'look', 'Nobody will remember what the two values mean.'],
      ['plan.ApproveBy(engineer)', '', 'clear', 'You can read it aloud in a meeting.']]
  });

  W.sdAsk = () => story({
    label: 'Asking for the free amount', start: 'Ask three times',
    runs: {
      effect: ['A question that changes something', [
        ['The screen calls GetFreeAmount(). The method also reserves the amount, “because it is needed right after”.', 'warn', '900 of 1,000', 'reserved 100'],
        ['The screen refreshes and asks again.', 'warn', '800 of 1,000', 'reserved 200'],
        ['A developer looks at the value in the debugger. The debugger asks as well.', 'bad', '700 of 1,000', 'reserved 300']]],
      pure: ['A question that only answers', [
        ['The screen reads account.Free.', 'ok', '1,000 of 1,000', 'nothing reserved'],
        ['The screen refreshes and asks again. The same answer.', 'ok', '1,000 of 1,000', 'nothing reserved'],
        ['Only account.Reserve(100) changes something, and its name says so.', 'ok', '900 of 1,000', 'reserved 100']]]
    },
    cards: now => [card('c-green', 'Free', null, h('span', { class: 'mq-val' }, now ? now[0] : '1,000 of 1,000')), card('c-amber', 'Side effect', null, h('span', null, now ? now[1] : 'none yet'))]
  });

  W.sdSimple = () => W.cases({
    label: 'Four ways to keep it light',
    cases: {
      closure: ['Closure of operations', [['c-green', 'Like numbers', null, '3 + 4 = 7: numbers in, a number out'], ['c-blue', 'In the model', null, 'TimeWindow Overlap(TimeWindow other)']], 'The result has the same type as what you put in. So you can go on calculating, and you need no new idea.'],
      alone: ['Standalone classes', [['c-green', 'Money', null, 'knows nothing except amount and currency'], ['c-rose', 'Money', null, 'needs an account, a customer and a calendar']], 'You can understand the first one on a train. For the second you need the whole program.'],
      contours: ['Conceptual contours', [['c-green', 'Cut along the joints', null, 'Reserve, Book, Release'], ['c-rose', 'Cut anywhere', null, 'one method with nine parameters, or thirty with one line each']], 'Look for the lines along which the domain itself is divided. If each new wish cuts through the same class, the line is in the wrong place.'],
      declare: ['Declarative design', [['c-green', 'What should hold', null, 'isSerious.And(affectsSafetySystem)'], ['c-blue', 'How it is checked', null, 'inside the specification']], 'You describe the rule, and the code below it does the work. Specifications are a small beginning.']
    }
  });

  DDD.registerPattern({
    id: 'supple-design', section: 'tactical', kind: 'lesson', category: 'Shaping the model', minutes: 20,
    name: 'Supple design',
    tagline: 'A model that is easy to use correctly and pleasant to change. Seven habits of Eric Evans that you can begin with today.',
    lesson: {
      why: `<p>The model is right. All rules are inside, and the experts agree with the names of the classes. And still nobody likes to touch it. To use one method, you have to read four others. A question changes something. A small wish means changes in seven places.</p>
<p>Evans calls the opposite <b>supple design</b>: like a leather shoe that has been worn, and not like a new one that hurts. It is no new building block. It is about how the blocks feel in your hand.</p>`,
      before: ['value-objects', 'aggregate-roots', 'specifications'],
      concepts: [
        {
          title: 'Names that tell the intention',
          picture: '<p>On a door it says “Push”. You don’t have to know how the hinge works. If you need instructions for a door, the door is wrong.</p>',
          guide: {
            see: 'Six calls without the code behind them.',
            play: ['Decide for each one if you know what will happen.', 'Try to find a better name for the three bad ones.'],
            keep: 'Name what it achieves, not how it does it.'
          },
          see: { widget: 'sdNames' },
          name: `<p>These are <dfn>intention-revealing interfaces</dfn>. Somebody who has to read the inside in order to use a class has won nothing from encapsulation. Take the words from the ubiquitous language, and write a test with the name before you write the method.</p>`
        },
        {
          title: 'Ask without fear',
          picture: '<p>You can look at a thermometer a hundred times, and the room doesn’t get warmer.</p>',
          guide: {
            see: 'An account with 1,000 euros. Somebody only wants to look.',
            play: ['Go through the first version. Who has reserved 300 euros?', 'Go through the second one.'],
            keep: 'Either a method answers, or it changes something. Not both in secret.'
          },
          see: { widget: 'sdAsk' },
          name: `<p>A <dfn>side-effect-free function</dfn> calculates an answer and changes nothing. You can call it as often as you like, combine it and test it with one line. Put as much logic as possible into such functions. <b>Value objects</b> are their natural home.</p>
<p>What has to change something is a separate <b>command</b>, small and with a clear name.</p>`
        },
        {
          title: 'Say what holds afterwards',
          picture: '<p>The bank doesn’t explain how it counts your money. It promises: after the transfer, the sum on both accounts is the same as before.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Command</th><th>What holds afterwards</th><th>Where you say it</th></tr></thead><tbody>
<tr><td data-label="Command"><code>account.Reserve(100)</code></td><td data-label="Afterwards">free + reserved is the same as before</td><td data-label="Where">a test with many amounts</td></tr>
<tr><td data-label="Command"><code>plan.ApproveBy(engineer)</code></td><td data-label="Afterwards">the plan has at least one step and an approval</td><td data-label="Where">a check in the root, and a test</td></tr>
<tr><td data-label="Command"><code>theCase.CloseWithVerdict(…)</code></td><td data-label="Afterwards">the case is closed and has a signed verdict</td><td data-label="Where">the invariant of the aggregate</td></tr>
</tbody></table></div>` },
          name: `<p>Evans calls this <dfn>assertions</dfn>: write down what is true after an operation, and what is always true for an aggregate. C# has no language feature that proves it, so you use checks and tests. The reader then knows the consequence without following each step.</p>`
        },
        {
          title: 'Less to think about',
          picture: '<p>A good knife has one blade and one handle. You don’t need to know the whole kitchen in order to use it.</p>',
          guide: {
            see: 'Four more habits, each with a small example.',
            play: ['Look at all four. Which one is missing most in the code you know?'],
            keep: 'All of them have one goal: fewer things in your head at the same time.'
          },
          see: { widget: 'sdSimple' },
          name: `<p>In an operation with <dfn>closure</dfn>, the result has the same type as the input. A <dfn>standalone class</dfn> can be understood without any other. <dfn>Conceptual contours</dfn> are the natural lines of the domain along which you divide.</p>
<p>One more piece of advice from Evans: <b>use what others have already thought out</b>. For money there are centuries of bookkeeping, and for time windows a small algebra of intervals.</p>`
        }
      ],
      critical: `<p>Somebody who reviews critical software has to predict what a piece of code does. Functions without side effects make that much easier: the same input always gives the same answer, so one can test them with tables and with thousands of generated values. The part that changes something stays small, and that is where the reviewer looks longest.</p>
<p><b>The limit:</b> assertions in C# are checks at run time and in tests, not a proof. Where a proof is required, there are other tools: SPARK for Ada proves such statements about code, and TLA+ examines a design. A clear statement of what holds afterwards is useful for them too, but it doesn’t replace them.</p>`,
      dev: [
        'Read the call, not the method. If the call doesn’t explain itself, rename.',
        'Move calculations out of entities into value objects. The entity then only decides and remembers.',
        'Replace a <code>bool</code> parameter by two methods with two names.',
        'If a class needs six others in its constructor, look for the one idea that is hidden among them.',
        'Don’t do everything at once. Make the part supple that you change often, and usually this is the core.'
      ],
      code: `public readonly record struct TimeWindow
{
    public DateTimeOffset Start { get; }
    public DateTimeOffset End { get; }

    public TimeWindow(DateTimeOffset start, DateTimeOffset end)
    {
        if (end <= start) throw new ArgumentException("A time window must end after it starts.");
        (Start, End) = (start, end);
    }

    // Closure: a window in, a window out. No side effect: you can ask as often as you like.
    public TimeWindow? Overlap(TimeWindow other)
    {
        var start = Start > other.Start ? Start : other.Start;
        var end = End < other.End ? End : other.End;
        return start < end ? new TimeWindow(start, end) : null;
    }
}

// When can we send commands? When the satellite is over the station AND has enough power.
public static class CommandWindows
{
    public static TimeWindow? Find(TimeWindow overStation, TimeWindow enoughPower) => overStation.Overlap(enoughPower);
}`,
      codeNote: '<code>TimeWindow</code> knows no satellite and no station. So the same class could plan the maintenance of a power plant.',
      myths: [
        ['“Supple means flexible, so it needs many interfaces and options.”', 'Often the opposite. Flexibility for wishes that nobody has is weight that everybody carries.'],
        ['“This is only about clean code.”', 'It is close to it. The difference: names and lines come from the domain, and not only from good style.'],
        ['“A method may answer and change something if it is documented.”', 'Nobody reads the comment in the middle of the night. The name and the return type are read.'],
        ['“You design it like this from the beginning.”', 'Nobody does. It becomes supple because you use it, notice what hurts, and change it.']
      ],
      keep: [
        'Names say what is achieved.',
        'Questions change nothing. Commands are small and rare.',
        'Say what holds afterwards, and test it.',
        'Divide along the lines of the domain, and keep classes easy to understand alone.'
      ],
      next: 'solution-structure'
    },
    quiz: [
      { q: 'What is wrong with a method GetFreeAmount() that also reserves the amount?', options: ['It is too slow for a screen', 'A question has a side effect', 'Its name is much too long', 'It should be a static method'], answer: 1, explain: 'Whoever only wants to look changes something. Divide it into a question and a command.' },
      { q: 'Which operation has closure?', options: ['Two time windows give a time window', 'Closing a case returns nothing', 'The total of an order is a decimal', 'A plan and an id give a step'], answer: 0, explain: 'The same type goes in and comes out, as with the addition of numbers.' },
      { q: 'What do assertions in the sense of supple design do?', options: ['They prove that the code is right', 'They write each call into a log', 'They make unit tests unnecessary', 'They say what holds afterwards'], answer: 3, explain: 'The reader knows the consequence without reading the steps. In C# you support it with checks and tests.' },
      { q: 'Each new wish cuts through the same three classes. What is the hint?', options: ['You need more interfaces between them', 'The classes need more comments', 'The lines don’t follow the domain', 'The database has the wrong structure'], answer: 2, explain: 'If the division follows the domain, a typical change stays in one part.' },
      { q: 'Where is the best place for complicated calculations?', options: ['In the application service that needs them', 'In value objects, without side effects', 'In the repository', 'In the aggregate root'], answer: 1, explain: 'There they are easy to test and to combine. The root uses the result to decide.' }
    ]
  });
})();
