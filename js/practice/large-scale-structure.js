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
  },
  {
    kind: 'spot', title: 'Against the direction',
    task: 'A port has agreed on responsibility layers. From bottom to top: <em>Capability</em> (what we have), <em>Operations</em> (what is happening), <em>Decisions</em> (what we want). A part may know only the layers below it. <b>Two</b> sentences break the rule. Tap them.',
    lines: [
      'The plan for tomorrow (Decisions) asks which cranes exist (Capability).',
      'A crane (Capability) asks which ship it is unloading at the moment (Operations).',
      'The unloading of a ship (Operations) uses a crane (Capability).',
      'The unloading (Operations) checks if it is worth it according to the plan (Decisions).',
      'The plan (Decisions) looks at delays that are happening now (Operations).'],
    flaws: [['A crane (Capability) asks', 'What we have shouldn’t depend on what is happening right now. The unloading knows the crane, not the other way round.'], ['checks if it is worth it', 'Operations looks up to Decisions. Better: the plan looks at the operations and gives an instruction.']],
    fine: [['delays that are happening', 'From top to bottom. Allowed, and useful for planning.'], ['asks which cranes exist', 'It skips one layer, but it looks down. The rule allows it.']],
    after: 'A structure is only useful if somebody can say in one sentence whether something breaks it.'
  },
  {
    kind: 'judge', title: 'Rules that the business can change',
    task: 'A university has 60 kinds of courses with different rules for exams. Each term, a developer has to add new ones. Somebody proposes a knowledge level: the administration describes kinds of courses itself, as data. What do you think?',
    options: [
      ['Yes, build the knowledge level', 'The change comes each term, and it always has the same shape. Afterwards, the administration doesn’t have to wait for anybody.', 'Rules as data need tests, permissions and a history as well. You are building a small programming language without wanting to.'],
      ['No, keep the rules in the code', 'Two days per term is cheap. In the code, the rules are tested and reviewed, and each exception can be expressed.', 'The administration waits, and the developers do work that nobody needs them for.']],
    look: ['You looked at real changes of the last terms.', 'You asked who tests the rules when they are data.', 'You thought about exceptions that don’t fit the shape.'],
    twist: ['You look at the last six terms. Of 40 changes, 37 were only other numbers: credits, attempts, deadlines.', 'This is a clear shape. Make the numbers data and leave the three unusual rules in the code. Much of the benefit comes from a table with three columns.'],
    after: 'Look at the changes that really happened before you build something for the changes that you imagine.'
  }
];
