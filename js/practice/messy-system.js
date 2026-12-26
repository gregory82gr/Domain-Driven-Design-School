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
  },
  {
    kind: 'spot', title: 'A map with tricks',
    task: 'A colleague explains the map that they drew for a hospital. In <b>two</b> sentences, the border comes from something else than meaning. Tap them.',
    lines: [
      'Treatment and billing are separate, because “finished” means something else in each of them.',
      'Reports are a context, because they have their own folder.',
      'The pharmacy decides about medicines, and the wards only see a copy.',
      'Patients A to K and patients L to Z are two contexts, because the table was too large.',
      'We were not sure about the laboratory. We have drawn it inside treatment, and we will look again in March.'],
    flaws: [['their own folder', 'A folder shows where somebody put the files. Ask instead: do the reports have words and rules of their own?'], ['the table was too large', 'The first half of the alphabet means the same as the second. This is dividing data, and not dividing a model.']],
    fine: [['something else in each', 'A word with two meanings. The best reason there is.'], ['decides about medicines', 'One owner, and copies for the others.'], ['look again in March', 'A doubt with a date is a strength of a map.']],
    after: 'Ask for every line of a map: “Which word would change its meaning if I crossed it?”'
  },
  {
    kind: 'judge', title: 'Your map, or theirs?',
    task: 'You have drawn a map for a transport company: four contexts, well founded. The three teams are used to something else, and one of them would lose half of its work. They say: “In theory you are right.” What do you do?',
    options: [
      ['Stay with the four contexts', 'The borders follow the meaning. If they follow today’s teams instead, the next reorganization makes them wrong.', 'A map that nobody follows changes nothing. Three teams can wait longer than you.'],
      ['Draw a second one that fits three teams', 'Two of the four can live together for now, with a clear line inside. Each team then has something it can finish.', 'The line inside will become weaker, and in two years nobody may remember that it was one.']],
    look: ['You listened to what stands behind “in theory”.', 'You could defend both maps.', 'You said what must not get lost in the compromise.'],
    twist: ['A developer of the team says: “It isn’t about the work. We know the rules of customs, and nobody else does.”', 'This is knowledge, and not resistance. Perhaps customs belongs to this team as a context of its own, and the map gets better because of the objection. You wouldn’t have found it in the tables.'],
    after: 'The second map isn’t the worse version of the first. It is the version with people in it.'
  }
];
