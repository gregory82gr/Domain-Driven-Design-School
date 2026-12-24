/* Practice steps: Model-driven design. The format is described in js/practice.js. */
DDD.practice['model-driven-design'] = [
  {
    kind: 'sort', title: 'Which kind of refactoring?',
    task: 'Six changes in the program of a bank. Do they only clean the code, or do they show a new insight?',
    groups: [['clean', 'cleaner code'], ['insight', 'deeper insight']],
    items: [
      ['A method with 80 lines becomes four methods', 'clean', 'Easier to read. The model is the same.'],
      ['Five flags become an object <code>Transfer</code> with a life of its own', 'insight', 'An idea got a name.'],
      ['<code>var x</code> becomes <code>var amount</code>', 'clean', 'A good name for a variable, and no new idea.'],
      ['“Blocked” turns out to be two things: blocked by the customer and by the court', 'insight', 'One word hid two rules.'],
      ['Two copies of a function become one', 'clean', 'Less code. Unless the copies meant different things!'],
      ['“Overdraft” becomes an agreement with its own limit and end date', 'insight', 'It was a negative number before.']],
    after: 'You need both. Clean code makes it cheap to follow an insight when it comes.'
  },
  {
    kind: 'order', title: 'From the conversation to the code',
    task: 'An engineer mentions a word that isn’t in the program: “safe mode”. Put the steps in order.',
    items: [
      ['Ask for three real examples', 'You have heard a word. What happens in reality?'],
      ['Ask how it begins and how it ends', 'You have examples. What do they have in common over time?'],
      ['Write a test with the word in its name', 'You can explain it. Now say it in a way that the compiler reads.'],
      ['Write the class that makes the test green', 'The test is red. What is missing?'],
      ['Read the names aloud to the engineer', 'It works. But is it what they meant?']],
    after: 'If the engineer frowns at the last step, you have learned something for the price of an hour.'
  },
  {
    kind: 'gaps', title: 'Give the idea a name',
    task: 'The condition “battery under 30 percent, or no contact for 24 hours” is in five places. The engineers call it a reason for safe mode. Complete the class.',
    code: `
public static class [[SafeMode]]
{
    private const decimal LowestCharge = 30m;
    private static readonly TimeSpan LongestSilence = TimeSpan.[[FromHours]](24);

    public static bool IsNeeded(decimal chargePercent, TimeSpan sinceLastContact) =>
        chargePercent < [[LowestCharge]] [[||]] sinceLastContact > LongestSilence;
}`,
    hints: ['the word of the engineers.', 'the unit is in the name of the method.', 'not the bare number: the limit has a name.', 'one of the two is enough.'],
    after: 'Now there is one place to discuss. The limits here are invented. The next question to the engineers: how does the satellite get out of safe mode again?'
  }
];
