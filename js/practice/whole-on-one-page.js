/* Practice steps: The whole on one page. The format is described in js/practice.js. */
DDD.practice['whole-on-one-page'] = [
  {
    kind: 'sort', title: 'Where does it come from?',
    task: 'Six pains in a bank, and what the team found out about each one. On which level is the cause?',
    groups: [['mean', 'meaning and border'], ['rule', 'rule and object'], ['prog', 'program']],
    items: [
      ['Two reports show two balances. One of them counts payments that are only promised.', 'mean', 'Balance and available amount: two meanings under one name.'],
      ['The nightly job stops when a file is empty.', 'prog', 'Repair the job. Nobody has misunderstood anything.'],
      ['An account went below zero, because the import doesn’t use the class Account.', 'rule', 'The rule is known, but there is a second door without a guard.'],
      ['Loans can’t release without Payments. Both use the same class Customer.', 'mean', 'Two parts of the business in one class. The border is missing.'],
      ['A page needs eight seconds, because it asks the database once for each row.', 'prog', 'One query instead of hundreds. It would be a mistake to look for more.'],
      ['Two employees released the same payment at the same time.', 'rule', '“Released only once” is a rule. The object has to refuse the second time, and the storage helps with a version number.']],
    after: 'Two causes on each level. If you had known only the pains, you might have repaired all six in the program.'
  },
  {
    kind: 'order', title: 'Follow it down',
    task: 'A library wants to charge a fee for late books. Put the decisions in the order in which one limits the next.',
    items: [
      ['Ask why the library wants a fee at all', 'What is it for?'],
      ['Ask what “late” means: also on holidays, also for children?', 'The purpose is clear. Now the word.'],
      ['Decide that lending knows “late”, and the cash desk knows “owed”', 'There are two meanings. Where does each one hold?'],
      ['Decide that lending reports it and the cash desk decides on the amount', 'There are two places. Who tells whom?'],
      ['Write the rule: no fee before the reminder was sent', 'The borders are clear. What must always be true?'],
      ['Let the loan refuse to be reported too early', 'The rule is clear. Who guards it?'],
      ['Save the loan and send the message', 'The model works. Now it has to run.']],
    after: 'Perhaps the first question already ends the project: if the library only wants its books back, a friendly reminder may be enough.'
  },
  {
    kind: 'gaps', title: 'From the sentence to the code',
    task: 'The library says: “No fee before the reminder was sent.” Lending knows when a book is late. The cash desk knows the price. Complete the code.',
    code: `
namespace Lending
{
    public sealed record BookIsLate(string LoanId, int Days);

    public sealed class Loan(string id, DateOnly due)
    {
        private bool _reminded;
        public void SendReminder() => [[_reminded]] = true;

        public BookIsLate Report(DateOnly today)
        {
            if ([[!]]_reminded) throw new InvalidOperationException("First the reminder, then the fee.");
            if (today <= [[due]]) throw new InvalidOperationException("It isn't late.");
            return new BookIsLate(id, today.DayNumber - due.DayNumber);
        }
    }
}

namespace CashDesk
{
    public static class Fees
    {
        public static decimal For([[int]] daysLate) => daysLate * 0.20m;
    }
}`,
    hints: ['the loan has to remember that it was done.', 'refuse if it did <b>not</b> happen.', 'compare with the last day on which the book may be returned.', 'the cash desk needs only a number of days, not the whole loan.'],
    after: 'The price is in one context, and the meaning of “late” in the other one. Each can change without the other.'
  }
];
