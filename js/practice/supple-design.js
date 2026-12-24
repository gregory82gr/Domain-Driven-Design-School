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
  }
];
