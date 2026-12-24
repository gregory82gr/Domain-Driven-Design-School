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
  }
];
