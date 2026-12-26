/* Practice steps: When to use DDD. The format is described in js/practice.js. */
DDD.practice['when-ddd'] = [
  {
    kind: 'sort', title: 'In the problem, or added by us?',
    task: 'Is this complexity <b>essential</b> (it is in the problem) or <b>accidental</b> (we added it)?',
    groups: [['ess', 'essential'], ['acc', 'accidental']],
    items: [
      ['A verdict about a safety system needs a second signature', 'ess', 'The rule exists without software.'],
      ['Every field is copied through four classes with the same shape', 'acc', 'No expert asked for the copies.'],
      ['An alarm that returns within five minutes belongs to the same flood', 'ess', 'Operators work like this, and the software has to follow.'],
      ['You need three tools and a script to build the program', 'acc', 'It is our choice, and we could change it.'],
      ['Two regulations count “one incident” differently', 'ess', 'It is annoying, but it is the real world.']],
    after: 'You can remove accidental complexity. The essential kind can only be put in order.'
  },
  {
    kind: 'sort', title: 'Three requests for advice',
    task: 'What would you recommend? Several answers can be defended. Choose the best <b>first</b> step.',
    groups: [['simple', 'keep it simple'], ['words', 'clear up the words'], ['model', 'build a model']],
    items: [
      ['“We want a page with the phone numbers of the shift.”', 'simple', 'A table and a form. Done today.'],
      ['“Sales and support both have <em>customers</em>, but the numbers never match.”', 'words', 'Before any code: do both mean the same people?'],
      ['“Our price rules have 40 exceptions, and nobody dares to touch them.”', 'model', 'Many rules that change, in code that nobody trusts. Here a model pays off.'],
      ['“We copy a file from one folder to another every night.”', 'simple', 'There is nothing to model in a copied file.']],
    after: 'Notice that nobody asked “should we use DDD?”. They described a problem, and that is how you recognize it.'
  },
  {
    kind: 'gaps', title: 'A rule arrives',
    task: 'The list of units was simple. Now an expert says: “A unit that has been shut down for good keeps its name forever.” Give just this rule a home, without turning the class into a monument.',
    code: `
public class PlantUnit(int id, string name)
{
    public int Id { get; } = id;
    public string Name { get; [[private]] set; } = name;
    public string? Location { get; set; }          // no rule, so it stays simple
    public bool IsRetired { get; private set; }

    public void Rename(string name)
    {
        if ([[IsRetired]]) [[throw]] new InvalidOperationException("A retired unit keeps its name.");
        Name = name;
    }

    public void Retire() => IsRetired = [[true]];
}`,
    hints: ['the name may only change through <code>Rename</code>.', 'when is renaming forbidden?', 'how do you refuse?', 'after this call, the unit is retired.'],
    after: 'One rule, one method. <code>Location</code> stayed as it was, because nobody has a rule about it.'
  },
  {
    kind: 'spot', title: 'DDD for show',
    task: 'A team describes its program for the list of meeting rooms: name, floor, number of seats. <b>Two</b> sentences show effort that nothing in the problem asks for. Tap them.',
    lines: [
      'The office changes a room about twice a year.',
      'RoomRenamed is published as an event. Nobody listens to it yet.',
      'We asked the office if two rooms may have the same name. They may not.',
      'Room is an aggregate with a repository, a factory and a specification.',
      'The page is a simple form with a table behind it.'],
    flaws: [['Nobody listens', 'An event without a listener is a cost without a benefit. It can be added on the day when somebody needs it.'], ['a factory and a specification', 'Three patterns for three fields. They protect no rule, and each new colleague has to read them.']],
    fine: [['may not', 'A good question to an expert. Finding a rule is never too much, even in a small program.'], ['simple form', 'This is the right size for the problem.']],
    after: 'Asking about the rule was the DDD in this story. The patterns were decoration.'
  },
  {
    kind: 'judge', title: 'A small program with one difficult corner',
    task: 'A sports club wants software: members, courts, a newsletter, and the fees. The fees are difficult: families, students, half years, honorary members, and exceptions that only the treasurer knows. You are two developers. How much DDD?',
    options: [
      ['Only for the fees', 'The rules are there and nowhere else. A small model with tests for the fees, and simple forms for the rest: the effort goes where the difficulty is.', 'There are two styles in one small program. You need a visible border, or the simple style will creep into the fees.'],
      ['None, and good functions instead', 'Two developers, one club. A pure function that calculates a fee, with thirty tests, is easy to understand. Nobody has to learn a method.', 'If fees get a history, corrections and refunds, one function won’t be enough, and the rules will look for other places.']],
    look: ['You looked at the rules and not at the number of screens.', 'You planned to talk with the treasurer in both cases.', 'You said what would make you change your mind.'],
    twist: ['The treasurer wants to correct fees of last year and see why each amount was what it was.', 'Now a fee isn’t only a number that is calculated. It has a life, a reason and a correction. This speaks for a small model with a <code>Fee</code> that can explain itself.'],
    after: 'Both answers talk with the expert and test the rules. That part isn’t optional. The rest is.'
  }
];
