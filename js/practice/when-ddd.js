/* Practice steps: When not to use DDD. The format is described in js/practice.js. */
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
  }
];
