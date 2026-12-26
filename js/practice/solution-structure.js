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
  },
  {
    kind: 'spot', title: 'The arrow points outwards',
    task: 'Everything here stands in the project of the model. <b>Two</b> lines make the model depend on the world outside. Tap them.',
    code: `
public interface IWeather { decimal WindSpeed(DateOnly day); }

public sealed class Regatta(DateOnly day)
{
    public DateOnly Day { get; } = day;
    public bool IsCanceled { get; private set; }

    public void Decide(IWeather weather)
    {
        if (weather.WindSpeed(Day) > 60) IsCanceled = true;
    }

    public async Task Announce(HttpClient web) =>
        await web.PostAsync("https://example.org/news", new StringContent("Regatta on " + Day));

    public static Regatta FromFile(string path) => new(DateOnly.Parse(File.ReadAllText(path)));
}`,
    flaws: [['Task Announce', 'The model knows the web. A rule about boats can now fail because of a network, and a test needs a server.'], ['FromFile', 'Where the data comes from isn’t the business of the model. Reading a file belongs to the infrastructure.']],
    fine: [['interface IWeather', 'The model says what it needs, in its own words. The class that asks a weather service lives outside.'], ['Decide(IWeather weather)', 'It uses only its own interface. You could also pass the wind speed as a number, and that would be even simpler.'], ['web.PostAsync', 'Here the web is used. Tap the line that lets it in.']],
    after: 'Look at the types in the signatures. <code>HttpClient</code>, <code>File</code> and <code>DbContext</code> are the usual uninvited guests.'
  },
  {
    kind: 'judge', title: 'How many projects?',
    task: 'You start a program for a small museum: three aggregates, one web page, one database, two developers. How many projects do you create?',
    options: [
      ['One, with folders', 'It starts fast, and everything is close together. For three aggregates, nobody loses the overview.', 'Nothing stops the first <code>using</code> of EF Core in the model. You notice it when you want to test without a database.'],
      ['Two: the model, and the rest', 'The compiler guards the most important border from the first day. It costs ten minutes.', 'For small things you go back and forth between two projects, and somebody will ask why.']],
    look: ['You said which border has to be guarded.', 'You named how it is guarded: compiler, test or agreement.', 'You didn’t begin with four projects “because one does it like that”.'],
    twist: ['A volunteer will help in the project. They have never heard of layers.', 'An agreement that isn’t written anywhere won’t hold now. Two projects explain themselves: the code doesn’t compile. With one project, a small test for the references can do the same.'],
    after: 'The number isn’t important. What matters is that somebody other than your memory guards the border.'
  }
];
