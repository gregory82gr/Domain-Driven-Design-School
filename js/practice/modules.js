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
  }
];
