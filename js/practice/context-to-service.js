/* Practice steps: When a context becomes a service. The format is described in js/practice.js. */
DDD.practice['context-to-service'] = [
  {
    kind: 'sort', title: 'Meaning, interface or delivery?',
    task: 'Three things that are often called “service”. What is each sentence about?',
    groups: [['ctx', 'bounded context'], ['svc', 'service'], ['dep', 'deployment unit']],
    items: [
      ['Here, “unit” means a reactor with its instruments', 'ctx', 'A border of meaning.'],
      ['Others can call <code>GET /reports/overdue</code>', 'svc', 'An interface.'],
      ['Alarms and Diagnostics are started with the same <code>dotnet run</code>', 'dep', 'Delivered together.'],
      ['The word “verdict” isn’t used here', 'ctx', 'A border of language.'],
      ['We release every Tuesday, independently of the others', 'dep', 'Its own delivery.']],
    after: 'If somebody says “service”, ask which of the three they mean. It shortens many meetings.'
  },
  {
    kind: 'order', title: 'Move out',
    task: 'The context for invoices should become a program of its own. Put the steps in order.',
    items: [
      ['Name the reason and a number that should improve', 'Before anybody writes code.'],
      ['Give the invoices their own tables', 'There is a reason. What ties them to the others most strongly?'],
      ['Replace direct calls with messages', 'The data is separate. How do they talk?'],
      ['Start the new program next to the old one, and compare', 'It could run alone. Does it do the same?'],
      ['Turn the switch', 'For two weeks they have agreed.'],
      ['Delete the old module, and look at the number', 'It runs. Was it worth it?']],
    after: 'After the third step you may stop. Then you have a modular monolith with very good borders.'
  },
  {
    kind: 'gaps', title: 'What does a chain cost?',
    task: 'Calculate how available a chain of services is, and how much a second copy of one of them helps.',
    code: `
public static class Chain
{
    /// <summary>All of them are needed.</summary>
    public static double AllNeeded(params double[] parts) =>
        parts.Aggregate(1.0, (all, one) => all [[*]] one);

    /// <summary>One of two copies is enough. It fails only if both fail.</summary>
    public static double OneOfTwo(double part) =>
        1 - (1 - part) * (1 [[-]] [[part]]);
}

// Chain.AllNeeded(0.99, 0.99)   is about 0.98
// Chain.OneOfTwo(0.99)          is 0.9999`,
    hints: ['both must work: multiply.', 'how often does it fail?', 'the second copy is as good as the first one.'],
    after: 'Both formulas assume that the parts fail independently. Two copies behind the same power switch don’t.'
  }
];
