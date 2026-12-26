/* Practice steps: Supple design. The format is described in js/practice.js. */
DDD.practice['supple-design'] = [
  {
    kind: 'sort', title: 'Question or command?',
    task: 'Each method should do one of the two. What is it, judged by its name?',
    groups: [['q', 'a question'], ['c', 'a command'], ['bad', 'unclear or both']],
    items: [
      ['<code>decimal Free { get; }</code>', 'q', 'You can ask as often as you like.'],
      ['<code>void Reserve(decimal amount)</code>', 'c', 'It changes the account and returns nothing.'],
      ['<code>bool CheckAndBook(Order order)</code>', 'bad', 'The word “and” gives it away.'],
      ['<code>TimeWindow? Overlap(TimeWindow other)</code>', 'q', 'It calculates a new value and changes neither of the two.'],
      ['<code>void ApproveBy(string engineer)</code>', 'c', 'Afterwards the plan is approved.'],
      ['<code>int Handle(object data)</code>', 'bad', 'Neither the name nor the types tell you anything.']],
    after: 'Some commands do return something, for example the id of what was created. That is fine as long as the name says that something happens.'
  },
  {
    kind: 'gaps', title: 'Calculate without side effects',
    task: 'Complete the money of a bank. Adding gives new money and leaves the old one alone.',
    code: `
public readonly record struct Money(decimal Amount, string Currency)
{
    public [[Money]] Plus(Money other)
    {
        if (Currency [[!=]] other.Currency)
            throw new InvalidOperationException("Exchange it first.");
        return [[new]] Money(Amount [[+]] other.Amount, Currency);
    }
}`,
    hints: ['closure: the same type comes out.', 'when is it refused?', 'the old value doesn’t change.', 'the calculation itself.'],
    after: 'Because the type is the same, you can write <code>a.Plus(b).Plus(c)</code>.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'A plan has a method <code>Update(bool approve)</code>. Write the class <code>Plan</code> with a question <code>IsApproved</code>, which others can only read, and a command <code>Approve()</code>.',
    start: `public sealed class Plan
{
}`,
    checks: [
      ['a question that others can only read', /public bool IsApproved\{get;private set;\}/, '<code>public bool IsApproved { get; private set; }</code>'],
      ['a command with a clear name', /public void Approve\(\)/, '<code>public void Approve()</code>'],
      ['it changes the state', /IsApproved=true/, 'afterwards, <code>IsApproved</code> is <code>true</code>']],
    solution: `
public sealed class Plan
{
    public bool IsApproved { get; private set; }
    public void Approve() => IsApproved = true;
}`,
    after: 'And <code>Update(false)</code>? Ask what it means. Perhaps “withdraw the approval”, and that surely needs a reason.'
  },
  {
    kind: 'spot', title: 'An innocent question',
    task: 'The class of a parking garage. <b>Two</b> members have a surprise for the caller: their name promises something else than they do. In each of them, tap the line with the surprise.',
    code: `
public sealed class Garage(int capacity)
{
    private int _cars;
    private int _refused;

    public int FreePlaces() => capacity - _cars;

    public bool HasPlace()
    {
        if (_cars < capacity) return true;
        _refused++;
        return false;
    }

    public void Enter() => _cars++;
    public void Validate() => _cars = Math.Min(_cars, capacity);
    public int RefusedToday() => _refused;
}`,
    flaws: [['_refused++', 'A question that counts something. If the display asks every second, the statistics say that thousands of cars were refused.'], ['void Validate', 'It sounds like a check and changes the number of cars. Worse, it hides that something went wrong before.']],
    fine: [['int FreePlaces', 'A question that only answers.'], ['int RefusedToday', 'It only reads. The number itself is wrong because of another line.'], ['void Enter()', 'It has a gap: it doesn’t refuse when the garage is full. But its name says honestly that it changes something.']],
    after: 'You should be able to ask a question twice without a second thought.'
  },
  {
    kind: 'judge', title: 'One method with a switch',
    task: 'A class for loans has <code>Calculate(bool withFees, bool save, int mode)</code>. It is called from 40 places and works. You need a fourth mode. What do you do?',
    options: [
      ['Add mode 4 and go on', 'Everybody knows the method. In an hour you are done, and none of the 40 callers is touched.', 'The call <code>Calculate(true, false, 4)</code> explains nothing. With each mode, the next change becomes harder.'],
      ['Write a new method with a clear name', 'Your new case is readable and tested. The old method can disappear step by step.', 'For a while there are two ways, and a new colleague will ask which one is right.']],
    look: ['You thought about the reader of the call.', 'You separated calculating from saving.', 'You didn’t plan to change all 40 places at once.'],
    twist: ['Of the 40 callers, 35 use exactly <code>Calculate(true, false, 1)</code>.', 'This one combination has a meaning and deserves a name, for example <code>MonthlyRate()</code>. With a second good method, you have already cleared up most of it, and the callers can move one by one.'],
    after: 'Supple design is rarely there on the first day. It grows in the places that you touch often.'
  }
];
