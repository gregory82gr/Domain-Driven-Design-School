/* Practice steps: Modules. The format is described in js/practice.js. */
DDD.practice.modules = [
  {
    kind: 'sort', title: 'Find the module',
    task: 'A bank program for loans has three modules. Where does each class belong?',
    groups: [['app', 'Applications'], ['risk', 'RiskAssessment'], ['pay', 'Repayment']],
    items: [
      ['<code>LoanApplication</code> with its documents', 'app', 'It is what the customer hands in.'],
      ['<code>CreditScore</code>', 'risk', 'It says how likely a problem is.'],
      ['<code>Installment</code>, due on the first of the month', 'pay', 'It exists only after the loan was paid out.'],
      ['<code>MissingDocument</code>', 'app', 'A question about the application.'],
      ['<code>LatePaymentPolicy</code>', 'pay', 'It reacts to installments that didn’t arrive.'],
      ['<code>AffordabilityRule</code>: installments may not exceed a share of the income', 'risk', 'It is about installments, and still the people from risk decide it.']],
    after: 'The last one shows the test: not “which word is in it?”, but “who changes this rule, and why?”.'
  },
  {
    kind: 'order', title: 'From kinds to meanings',
    task: 'A project has the folders Entities, Services and Repositories. Put the steps in order.',
    items: [
      ['Take one change from last month and list the files it touched', 'Start with something that really happened.'],
      ['Give this group of files a name that an expert would use', 'You see which files move together. What are they about?'],
      ['Move them into a namespace with this name', 'The name is there. Now the code can follow.'],
      ['Run the tests', 'You moved classes and changed no rule. Is that true?'],
      ['Do the same with the next change', 'One module exists. The rest can wait for its turn.']],
    after: 'After five or six changes, most of the old folders are almost empty. You never needed a big reorganization.'
  },
  {
    kind: 'gaps', title: 'Say it with namespaces',
    task: 'Complete the two modules. The passes over a ground station know nothing about batteries.',
    code: `
[[namespace]] Satellite.PowerBudget
{
    public readonly record struct BatteryCharge(decimal Percent)
    {
        public bool IsCritical => Percent [[<]] 30m;
    }
}

namespace Satellite.[[Contacts]]
{
    public sealed record GroundStation(string Name);
    public sealed record Pass([[GroundStation]] Station, DateTimeOffset From, DateTimeOffset To)
    {
        public TimeSpan Length => To - From;
    }
}`,
    hints: ['the C# word for a module.', 'when is it critical?', 'the module is about when we can talk to the satellite.', 'over which place does the satellite pass?'],
    after: 'The limit of 30 percent is invented. In a real project, it has an owner and a source, and both are written next to it.'
  },
  {
    kind: 'spot', title: 'In the wrong chapter',
    task: 'A program for a cinema has the modules <code>Program</code>, <code>Tickets</code> and <code>Snacks</code>. <b>Two</b> of these lines are in the wrong place. Tap them.',
    code: `
namespace Cinema.Program
{
    public sealed record Showing(string Film, DateTimeOffset StartsAt);
    public sealed record SeatReservation(string Seat, TimeSpan ValidFor);
}

namespace Cinema.Tickets
{
    public sealed record Ticket(string Seat, decimal Price);
    public sealed record Refund(string Seat, string Reason);
}

namespace Cinema.Snacks
{
    public sealed record Menu(string Name, decimal Price);
    public sealed record AgeLimit(string Film, int Years);
}`,
    flaws: [['SeatReservation', 'It belongs to the story of selling tickets. When the time limit for reservations changes, nobody looks into the program of films.'], ['AgeLimit', 'The age limit belongs to the film. In Snacks, only somebody who already knows would find it.']],
    fine: [['record Refund', 'Selling and giving back: one chapter.'], ['record Menu(', 'A menu of popcorn and a drink. In this chapter, the word is clear.']],
    after: 'Tell a new colleague what each module is about, in one sentence. What doesn’t fit the sentence is in the wrong place.'
  },
  {
    kind: 'judge', title: 'The folder Common',
    task: 'In a program for farms, the folder <code>Common</code> has 48 classes. <code>Area</code>, <code>Weight</code>, <code>FarmId</code>, but also <code>HarvestHelper</code> and <code>SubsidyCalculator</code>. Everybody uses it, and everybody complains. What do you do?',
    options: [
      ['Clean it up now', 'Each class gets a home, and what remains is small and honest: area, weight, id. Then the modules can be understood again.', 'You touch files in the whole program. For a week, everybody who works in parallel gets conflicts.'],
      ['Freeze it, and move on touch', 'Nothing new comes in. Whoever changes a class in it takes it home. It costs almost nothing.', 'What is never changed stays forever, and rules without a guard are forgotten.']],
    look: ['You distinguished between really common things and homeless ones.', 'You asked why the classes ended up there.', 'You named a way to stop new ones, such as a test.'],
    twist: ['You see that <code>SubsidyCalculator</code> was changed 30 times last year, each time together with the module Subsidies.', 'What changes together should live together. This one class is worth moving today. The history of changes tells you the order for the others as well.'],
    after: '“Common” is often another word for “We didn’t know where”.'
  }
];
