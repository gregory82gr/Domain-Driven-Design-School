/* Practice steps: DDD in legacy systems. The format is described in js/practice.js. */
DDD.practice.legacy = [
  {
    kind: 'order', title: 'The first month',
    task: 'You want to move the rules for discounts out of a class with 4,000 lines. Put the steps in order.',
    items: [
      ['Ask the experts for ten typical and five strange examples', 'Before you read code: what should come out?'],
      ['Hold on to today’s results with tests', 'You have examples. What does the system say to them?'],
      ['Move the calculation into a pure function, unchanged', 'The net is there. Now you may move something.'],
      ['Write a new model next to it, with the words of the experts', 'The old calculation stands alone and can be compared.'],
      ['Let both run, and compare them', 'Two calculations. Which one do you trust?'],
      ['Switch over, and delete the old one', 'For two weeks there was no unexplained difference.']],
    after: 'After each step you could go on holiday for a week.'
  },
  {
    kind: 'gaps', title: 'Get hold of a hidden rule',
    task: 'The old method reads the clock and the database by itself. Pull out the calculation so that it can be tested.',
    code: `
public static class OldFees
{
    // before: everything in one, with DateTime.Now and SQL
    public static decimal FeeFor(int loanId)
    {
        var dueOn = LoadDueDate(loanId);
        return LateFee.[[For]](dueOn, DateOnly.FromDateTime(DateTime.Now));
    }

    private static DateOnly LoadDueDate(int loanId) => new(2026, 4, 1);     // stands for the SQL
}

/// <summary>Only the rule. No clock, no database.</summary>
public static class LateFee
{
    public static decimal For(DateOnly dueOn, DateOnly [[today]])
    {
        var daysLate = today.DayNumber - [[dueOn]].DayNumber;
        return daysLate <= 0 ? 0 : Math.[[Min]](daysLate * 0.50m, 20m);       // never more than 20 euros
    }
}`,
    hints: ['how is the method of the new class called?', 'the time comes from outside.', 'when should it have been back?', 'the smaller one of the two.'],
    after: 'The old method still exists, and all callers are satisfied. But the rule can now be tested in milliseconds, and you have already asked: “Why 20 euros?”'
  },
  {
    kind: 'sort', title: 'Keep or leave behind?',
    task: 'You find these things in the old system. Do they belong in the new model?',
    groups: [['keep', 'take the knowledge along'], ['leave', 'leave it behind']],
    items: [
      ['Customers from before 1999 get another notice period', 'keep', 'Such contracts still exist. Ask which.'],
      ['A column <code>FAX2</code>, empty in all rows', 'leave', 'The data has answered.'],
      ['A blocked customer can still pay', 'keep', 'It looks like an error and is a rule.'],
      ['Names are cut off after 30 characters', 'leave', 'A limit of the old screen.'],
      ['On the last working day of the month, bookings close at noon', 'keep', 'Accounting needs it. Nobody would have mentioned it.']],
    after: 'You couldn’t have known any of these answers from the code alone. For each one you need a question to a person or a look at the data.'
  }
];
