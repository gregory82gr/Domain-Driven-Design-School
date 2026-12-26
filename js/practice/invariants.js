/* Practice steps: Invariants. The format is described in js/practice.js. */
DDD.practice.invariants = [
  {
    kind: 'sort', title: 'Can this change break it?',
    task: 'The invariant: “All reservations of a battery together are never more than its charge.” Which changes could break it?',
    groups: [['yes', 'could break it'], ['no', 'can’t break it']],
    items: [
      ['A new reservation is added', 'yes', 'The obvious one.'],
      ['The charge is corrected to a lower value', 'yes', 'Nobody reserves anything, and still it can break.'],
      ['A reservation is cancelled', 'no', 'The sum only gets smaller.'],
      ['An existing reservation gets larger', 'yes', 'Often forgotten, because it already exists.'],
      ['A reservation gets another name', 'no', 'The name isn’t part of the rule.'],
      ['Two reservations are combined into one with the same sum', 'no', 'The sum stays the same.']],
    after: 'What do you do when a real measurement shows a lower charge? You can’t refuse reality. The model has to accept it and say what follows, for example which reservation is dropped. Such questions are why you talk with experts.'
  },
  {
    kind: 'gaps', title: 'Two different signatures',
    task: 'The invariant: a released payment has two different signatures. Complete the class.',
    code: `
public sealed class Payment
{
    private readonly [[HashSet]]<string> _signedBy = [];

    public int Signatures => _signedBy.Count;
    public bool IsReleased { get; [[private]] set; }

    public void Sign(string person) => _signedBy.Add(person);     // the same person counts once

    public void Release()
    {
        if (_signedBy.Count [[<]] 2)
            [[throw]] new InvalidOperationException("Two different people must sign.");
        IsReleased = true;
    }
}`,
    hints: ['a collection in which nothing occurs twice.', 'others may only read it.', 'when is it refused?', 'how does the method refuse?'],
    after: 'The set makes one half of the rule impossible to break. Only the number has to be checked.'
  },
  {
    kind: 'order', title: 'Find the invariants',
    task: 'You are talking with an expert about plans for the contacts of a satellite. Put the steps in order.',
    items: [
      ['Ask: “What must never be true of a plan?”', 'Begin with the question that experts like to answer.'],
      ['Ask what happens if it is untrue for two minutes', 'You have some candidates. Which ones are real invariants?'],
      ['List which data the rule needs', 'You know that it is one. What must be inside the aggregate?'],
      ['List all changes that could break it', 'The border is clear. Now look at the doors.'],
      ['Write one test for each refused change', 'You know the doors. Say it so that a computer can check it.'],
      ['Write the checks into the root', 'The tests are red.']],
    after: 'The second question saves you the most work: rules that may be late don’t make the aggregate larger.'
  },
  {
    kind: 'spot', title: 'The forgotten door',
    task: 'The invariant of a lift: the load is never more than the maximum. <b>One</b> method can break it. Tap the line that does it.',
    code: `
public sealed class Lift
{
    private readonly List<int> _loads = [];
    public int MaxKg { get; private set; }
    public int LoadKg => _loads.Sum();

    public Lift(int maxKg)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(maxKg);
        MaxKg = maxKg;
    }

    public void Enter(int kg)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(kg);
        if (LoadKg + kg > MaxKg) throw new InvalidOperationException("Too heavy.");
        _loads.Add(kg);
    }

    public void Leave(int kg) => _loads.Remove(kg);
    public void ReduceMaximum(int maxKg) => MaxKg = Math.Min(MaxKg, maxKg);
}`,
    flaws: [['ReduceMaximum', 'With 600 kg inside and a new maximum of 500, the rule is broken, although nobody has entered. An invariant with two numbers can be broken from both sides.']],
    fine: [['void Leave', 'Taking something out can’t make the load too large. If the weight isn’t in the list, nothing happens.'], ['_loads.Add(kg)', 'The check above has looked at the sum with the new weight.'], ['LoadKg => _loads.Sum()', 'It is calculated and not stored, so it can’t contradict the list.'], ['MaxKg = maxKg;', 'The lift is still empty in the constructor.']],
    after: 'Don’t ask “Where is it checked?”. Ask: “Which changes could break it?” Then look at all of them.'
  },
  {
    kind: 'write', title: 'A rule with two sides',
    task: 'A workshop has places. The invariant: never more participants than places. Write <code>public sealed class Workshop(int places)</code> with <code>Places</code> and <code>Participants</code>, both <code>int</code> and only readable for others. <code>Register()</code> adds one participant. <code>ChangePlaces(int places)</code> sets a new number. Both throw an <code>InvalidOperationException</code> if the rule would be broken.',
    start: `public sealed class Workshop(int places)
{

}
`,
    checks: [
      ['others can only read <code>Places</code>', /public int Places\{get;private set;\}=places;/, 'write <code>public int Places { get; private set; } = places;</code>'],
      ['others can only read <code>Participants</code>', /public int Participants\{get;private set;\}/, 'write <code>public int Participants { get; private set; }</code>'],
      ['<code>Register</code> refuses when it is full', /void Register\(\)[\s\S]*?(Participants>=Places|Participants==Places|Participants\+1>Places|Places<=Participants)[\s\S]*?throw new InvalidOperationException/, 'before adding: <code>if (Participants &gt;= Places) throw …</code>'],
      ['<code>Register</code> adds one', /Participants(\+\+|\+=1|=Participants\+1)/, '<code>Participants++;</code>'],
      ['<code>ChangePlaces</code> refuses too few places', /void ChangePlaces\(int places\)[\s\S]*?(places<Participants|Participants>places)[\s\S]*?throw new InvalidOperationException/, 'the other side of the rule: <code>if (places &lt; Participants) throw …</code>'],
      ['<code>ChangePlaces</code> sets the number', /void ChangePlaces[\s\S]*?Places=places;/, 'at the end: <code>Places = places;</code>']],
    solution: `
public sealed class Workshop(int places)
{
    public int Places { get; private set; } = places;
    public int Participants { get; private set; }

    public void Register()
    {
        if (Participants >= Places) throw new InvalidOperationException("The workshop is full.");
        Participants++;
    }

    public void ChangePlaces(int places)
    {
        if (places < Participants) throw new InvalidOperationException("More people have registered than that.");
        Places = places;
    }
}`,
    after: 'Many people think of the first check, and few think of the second. A negative number of places is refused as well, because participants are never fewer than zero. Only the constructor would still accept it: could you close that door, too?'
  },
  {
    kind: 'judge', title: 'Always true, or almost always?',
    task: 'A blood bank says: “There are always at least 20 units of O negative in stock.” Is this an invariant of the aggregate <code>Stock</code>?',
    options: [
      ['Yes, the stock refuses to go lower', 'They said “always”. Whoever takes a unit when there are 20 left has to be stopped, or the word means nothing.', 'At night, somebody needs the twentieth unit for an accident. The software says no.'],
      ['No, it is a goal with an alarm', 'Taking blood must stay possible. When the number falls below 20, an event is raised and somebody orders more.', 'If nobody reacts to the alarm, the reserve melts away, and the software has watched.']],
    look: ['You asked what should happen when it is broken.', 'You didn’t take the word “always” literally at once.', 'You found a rule that really is always true, such as “never less than zero”.'],
    twist: ['The doctor on duty says: “Below 20, I have to approve each unit myself.”', 'This is a new rule, and a strict one: below 20, no unit without an approval. The stock may go down, and it can refuse whoever has no approval. The real invariant was hidden behind the first sentence.'],
    after: 'Experts say “always” for rules, goals and habits. The question “And if not?” separates them.'
  }
];
