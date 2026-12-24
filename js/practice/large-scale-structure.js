/* Practice steps: Large-scale structure. The format is described in js/practice.js. */
DDD.practice['large-scale-structure'] = [
  {
    kind: 'sort', title: 'Which level?',
    task: 'A bank has objects that describe kinds of things, and objects for the things themselves. Sort them.',
    groups: [['know', 'knowledge level'], ['op', 'operations level']],
    items: [
      ['“Savings accounts have a notice period of three months”', 'know', 'It holds for all accounts of this kind.'],
      ['The savings account DE-4711', 'op', 'One certain account.'],
      ['“Transfers above 10,000 need two signatures”', 'know', 'A rule about how transfers behave.'],
      ['The transfer from this morning', 'op', 'It happened, and it follows the rules.'],
      ['The list of all kinds of accounts that the bank offers', 'know', 'Experts maintain it.'],
      ['The two signatures on the transfer', 'op', 'They belong to one transfer.']],
    after: 'The amounts are examples. Ask for each rule who may change it. If the answer is “a few people, rarely”, you have found the knowledge level.'
  },
  {
    kind: 'gaps', title: 'Kinds of inspections',
    task: 'Experts describe kinds of inspections, and the program plans them. Complete it.',
    code: `
// knowledge level
public sealed [[record]] InspectionKind(string Name, int EveryDays);

// operations level
public sealed class Inspection([[InspectionKind]] kind, DateOnly doneOn)
{
    public InspectionKind Kind { get; } = kind;
    public DateOnly DoneOn { get; } = doneOn;
    public DateOnly NextDue => DoneOn.AddDays(Kind.[[EveryDays]]);
    public bool IsOverdue(DateOnly today) => today [[>]] NextDue;
}`,
    hints: ['a description is only its values.', 'each inspection knows its kind.', 'the rule is on the knowledge level.', 'on the day itself it isn’t overdue yet.'],
    after: 'What happens to old inspections if an expert changes <code>EveryDays</code>? That is a question for the expert, and a good reason to keep versions of the kinds.'
  },
  {
    kind: 'order', title: 'Do we need a structure?',
    task: 'New colleagues get lost in a system with 40 modules. Put the steps in order.',
    items: [
      ['Draw the context map, if there is none', 'The borders come first.'],
      ['Ask new people where they got lost', 'The map exists and isn’t enough. What exactly is missing?'],
      ['Look for a division that is already there without a name', 'You know the problem. Don’t invent anything yet.'],
      ['Describe it in five sentences', 'You have seen a shape. Can you explain it?'],
      ['Try it on the next three modules', 'The description is ready. Does it help with real work?'],
      ['Keep it, change it or drop it', 'You have three real cases. What did they teach you?']],
    after: '“Drop it” is a real option. Then you still have a good map.'
  }
];
