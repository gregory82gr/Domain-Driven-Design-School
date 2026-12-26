/* Practice steps: Draw the map yourself. The format is described in js/practice.js. */
DDD.practice['messy-system'] = [
  {
    kind: 'sort', title: 'Whose “employee” is it?',
    task: 'Six sentences from Boreas Ferries. In which context would you write them down?',
    groups: [['per', 'personnel'], ['pay', 'payroll'], ['crew', 'crew planning'], ['duty', 'signed hours']],
    items: [
      ['“She is on unpaid leave until autumn, and then she comes back.”', 'per', 'It is about what was agreed with her.'],
      ['“He left in April, and we still owe him six hours.”', 'pay', 'Somebody is owed money, with or without a contract.'],
      ['“His certificate ends on Friday, so he can’t sail on Saturday.”', 'crew', 'A decision about tomorrow’s voyage.'],
      ['“The plan said eight hours, but the storm made it nineteen.”', 'duty', 'What really happened, signed by the captain.'],
      ['“The cook comes from the agency. I only need to know that he can cook.”', 'crew', 'Crew, without a contract with us.'],
      ['“This month is closed. We correct it in the next one.”', 'pay', 'The rule of payroll that never has an exception.']],
    after: 'All six are about “employees”, and only one of them needs a contract.'
  },
  {
    kind: 'order', title: 'Into an unknown system',
    task: 'On Monday, you begin at a hospital with an old program for appointments. Put your steps in order.',
    items: [
      ['Ask what hurts, and when it last happened', 'Is there a reason to do anything at all?'],
      ['Ask five people the same three questions', 'You know the pain. Now the words and the decisions.'],
      ['Look for who writes which table, and for private spreadsheets', 'You know what people say. What does the program say?'],
      ['Draw a first map in half an hour', 'You have words and facts. Make a guess.'],
      ['Tell the map four difficult stories', 'There is a guess. Where does it break?'],
      ['Draw a second map that you could also defend', 'It holds now. But is it the only one that does?'],
      ['Choose one, and write down when you will look again', 'You know both prices.']],
    after: 'You can do all of this in two weeks, and without changing one line of code.'
  },
  {
    kind: 'gaps', title: 'Translate the list of the union',
    task: 'The union sends its own member numbers. A number that nobody knows must become a question and never a deduction. And a list that arrives twice must count only once. Complete the translation.',
    code: `
public sealed record UnionLine(string MemberNo, decimal Dues);          // their words
public sealed record Deduction(string PersonId, decimal Amount);        // our words

public sealed class UnionTranslator(IReadOnlyDictionary<string, string> personByMemberNo)
{
    private readonly HashSet<string> _seen = [];
    public List<string> Questions { get; } = [];

    public IReadOnlyList<Deduction> Translate(string listId, IEnumerable<[[UnionLine]]> lines)
    {
        if (!_seen.[[Add]](listId)) return [];                           // the same list again
        var result = new List<Deduction>();
        foreach (var line in lines)
            if (personByMemberNo.TryGetValue(line.[[MemberNo]], out var personId))
                result.Add(new [[Deduction]](personId, line.Dues));
            else
                [[Questions]].Add(line.MemberNo);
        return result;
    }
}`,
    hints: ['what comes in is written in their words.', 'a <code>HashSet</code> says true only for the first time.', 'they identify people by their own number.', 'what goes out is written in our words.', 'somebody has to look at the unknown numbers.'],
    after: 'Two different protections in one small class: the translation is an anti-corruption layer, and the set of known lists is a very small inbox. A real one would keep that set in the database.'
  }
];
