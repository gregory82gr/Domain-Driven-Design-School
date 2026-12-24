/* Practice steps: Layers, ports and adapters. The format is described in js/practice.js. */
DDD.practice['solution-structure'] = [
  {
    kind: 'sort', title: 'May the model refer to it?',
    task: 'You find these lines in the project of the model. Allowed?',
    groups: [['ok', 'fine'], ['no', 'better not']],
    items: [
      ['<code>using System.Text.RegularExpressions;</code>', 'ok', 'It is part of .NET and describes the form of a value.'],
      ['<code>using Microsoft.EntityFrameworkCore;</code>', 'no', 'Now the rules depend on a database library.'],
      ['<code>[JsonPropertyName("cause_code")]</code>', 'no', 'A detail of a certain message. Next year it has another name.'],
      ['<code>using Nexus.Kernel;</code>', 'ok', 'The shared kernel was agreed on, and it is small.'],
      ['<code>ILogger&lt;RootCauseCase&gt; logger</code>', 'no', 'What is worth telling, the model says with an event. Who writes it down is not its business.']],
    after: 'The JSON attribute is the most common guest. A separate class for the message keeps it outside.'
  },
  {
    kind: 'gaps', title: 'Turn the arrow around',
    task: 'The model needs exchange rates. A bank offers them on the web. Complete the port and the adapter.',
    code: `
namespace Payments.Model
{
    public [[interface]] IExchangeRates
    {
        decimal Rate(string from, string to);
    }

    public sealed class Quote([[IExchangeRates]] rates)
    {
        public decimal InEuro(decimal amount, string currency) =>
            decimal.Round(amount * rates.Rate(currency, "EUR"), 2);
    }
}

namespace Payments.Infrastructure
{
    using Payments.[[Model]];

    public sealed class BankRates(Func<string, decimal> askTheBank) : [[IExchangeRates]]
    {
        public decimal Rate(string from, string to) => askTheBank(from + to);
    }
}`,
    hints: ['the model only describes what it needs.', 'the class knows the wish and not the bank.', 'the outside refers to the inside.', 'which wish does the bank fulfill?'],
    after: 'Search in <code>Payments.Model</code> for the word “bank”. It isn’t there.'
  },
  {
    kind: 'order', title: 'Free the model',
    task: 'The class with the rules inherits from <code>DbRow</code> of the database library. Put the steps in a safe order.',
    items: [
      ['Write tests for the rules, still with the old class', 'You need a net first.'],
      ['Create a project without any references', 'The tests are there. Where should the rules go?'],
      ['Write the class there, with the rules and without <code>DbRow</code>', 'The new place is empty.'],
      ['Let the storage translate between the class and the table', 'The new class can’t be saved yet.'],
      ['Move the callers over and delete the old class', 'Both ways work. Which one stays?'],
      ['Add a test that forbids the reference', 'It is clean today. And next year?']],
    after: 'In each step the program works. If the project is stopped after the third step, nothing is broken.'
  }
];
