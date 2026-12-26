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
  },
  {
    kind: 'spot', title: 'The new area gets old',
    task: 'A team grows a clean area <code>Returns</code> beside an old shop system. <b>Two</b> lines let the old world into it. Tap them.',
    code: `
namespace OldShop
{
    public static class Db { public static string CurrentUser = ""; }
    public sealed class ORDER_HDR { public int ORD_NO; public string STAT = ""; }
}

namespace Returns
{
    public sealed record OrderNumber(int Value);
    public sealed record ReturnRequest(OrderNumber Order, string Reason);

    public static class OrderTranslator
    {
        public static OrderNumber Number(OldShop.ORDER_HDR old) => new(old.ORD_NO);
    }

    public sealed class ReturnPolicy
    {
        public bool IsAllowed(OldShop.ORDER_HDR order) => order.STAT is "S" or "S2";
        public string DecidedBy() => OldShop.Db.CurrentUser;
    }
}`,
    flaws: [['bool IsAllowed', 'The rule knows a class of the old system and its codes. What does “S2” mean? The translator should turn it into a word such as <code>WasShipped</code>.'], ['string DecidedBy', 'A global variable of the old system in the middle of the new rule. In a test, the result depends on who was there before.']],
    fine: [['class OrderTranslator', 'This class is allowed to know the old world. That is its work.'], ['OrderNumber Number(', 'The old class goes in, a new value comes out. This is the border.'], ['class ORDER_HDR', 'The old system may look like this. It should only stay on its side.']],
    after: 'Search for <code>OldShop.</code> in the new area. Only the translator should appear.'
  },
  {
    kind: 'judge', title: 'Rewrite, or grow around it?',
    task: 'The software of a ferry company is 15 years old. Changes take months, and two people still understand it. The management offers a budget for a complete rewrite in one year. Do you accept?',
    options: [
      ['No, step by step', 'Every few weeks, something useful goes live, and the old system keeps running. If the money ends, you keep what is finished.', 'For years, two systems live side by side with bridges between them. The management wanted an end, and you offer them a path.'],
      ['Yes, but with a smaller goal', 'A budget like this comes once. If you first find out what nobody uses any more, the new system may be half as large.', 'During the year, the old system has to change as well, and the new one runs after it. The most difficult rules appear at the end.']],
    look: ['You asked what hurts the company most.', 'You thought of the two people and their knowledge.', 'You offered the management something visible in the first three months.'],
    twist: ['One of the two people will retire in eight months.', 'The knowledge has a date, and this matters more than any plan. Whatever you decide, begin with them: tests that show what the system does, and conversations about the reasons.'],
    after: 'The greatest risk is rarely the old code. It is what only one person knows about it.'
  }
];
