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
        chargePercent < [[LowestCharge]] || sinceLastContact > LongestSilence;
}`,
    hints: ['the word of the engineers.', 'the unit is in the name of the method.', 'not the bare number: the limit has a name.'],
    after: 'Now there is one place to discuss. The limits here are invented. The next question to the engineers: how does the satellite get out of safe mode again?'
  },
  {
    kind: 'spot', title: 'The model and the code',
    task: 'The experts of a ferry company say: “A <em>crossing</em> is full when its <em>deck</em> has no meters left. Then we open the <em>waiting list</em>.” In <b>two</b> lines, the code tells another story. Tap them.',
    code: `
public sealed class Crossing(int deckMeters)
{
    private readonly List<string> _waitingList = [];
    private int _usedMeters;

    public bool IsFull => _usedMeters >= deckMeters;
    public int Status { get; private set; }

    public void Board(string plate, int meters)
    {
        if (_usedMeters + meters > deckMeters) { _waitingList.Add(plate); Status = 3; return; }
        _usedMeters += meters;
    }

    public void ProcessData2(string plate) => _waitingList.Remove(plate);
}`,
    flaws: [['public int Status', 'What is a status 3? No expert can say it. The code has a word that doesn’t exist in the conversation.'], ['ProcessData2', 'Somebody leaves the waiting list. That has a name in the language of the ferry, and the code hides it.']],
    fine: [['IsFull', 'Exactly the sentence of the experts: full when no meters are left.'], ['_waitingList = []', 'The word of the experts, in the code.'], ['void Board', 'Vehicles board a ferry. An expert would recognize it.']],
    after: 'Test it by reading aloud: “The crossing processes data two.” Nobody at the harbor talks like this.'
  },
  {
    kind: 'judge', title: 'The model of the architect',
    task: 'An architect has drawn a model for the insurance of ships. It took three months and it is good. While programming, the team finds out that one central idea, the “voyage”, doesn’t work for ships that stay in port. The architect is in another project now. What does the team do?',
    options: [
      ['Change the model themselves', 'The code has shown something that the drawing couldn’t. If only the drawing keeps the old idea, there are two models from now on.', 'The team may not know why the voyage was there. A good reason could be lost.'],
      ['Work around it and ask for a review', 'The model was agreed with many people. A special case for ships in port is quickly written, and the architect can decide with an overview.', 'The special case stays, as they usually do. The next person learns the model from the code and finds two of them.']],
    look: ['You wanted to know the reason behind the old idea.', 'You took the new case to an expert, not only to the architect.', 'In the end, there is one model and not two.'],
    twist: ['An expert says: “We never insure voyages. We insure periods. A voyage is only the usual reason for one.”', 'This is the missing word. It explains both cases, and the special case disappears. Now changing the model is less work than keeping the workaround.'],
    after: 'Whoever programs meets the cases that a drawing leaves out. That is why modelers should touch the code.'
  }
];
