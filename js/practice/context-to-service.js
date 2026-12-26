/* Practice steps: Microservices. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'Reasons that aren’t reasons',
    task: 'A team wants to turn the context Newsletter into its own service. From their list of reasons, <b>two</b> don’t speak for a separate service. Tap them.',
    lines: [
      'On Fridays it sends 400,000 mails, and the shop gets slow.',
      'The code of the newsletter is hard to understand.',
      'Marketing wants to release changes without waiting for the shop.',
      'If the newsletter crashes, the shop should continue to sell.',
      'Then we could finally use a new programming language.'],
    flaws: [['hard to understand', 'A network doesn’t make code clearer. The service would be just as hard to understand, and further away.'], ['new programming language', 'That is a wish of the team, and not a need of the system. The price is paid by whoever maintains two languages.']],
    fine: [['400,000 mails', 'Different load is a real reason. But a second process might already be enough.'], ['without waiting for the shop', 'Independent releases are one of the strongest reasons.'], ['continue to sell', 'Separate failures are a real reason, if the shop can really do without it.']],
    after: 'Three of five reasons remain. That is a good case, and it is easier to defend without the other two.'
  },
  {
    kind: 'judge', title: 'Is it ready?',
    task: 'The context Pricing should move out by the end of the quarter. It has clear rules and its own team. But four other contexts read its tables directly. The date is already in the plan. What do you do?',
    options: [
      ['First close the tables, then move', 'Without this, the service would be separate only on paper. The four readers get an interface while everything still runs in one program, and mistakes are cheap.', 'The date will probably not be kept, and from outside there is nothing to see for weeks.'],
      ['Move now, leave the tables for later', 'The date is kept, the team releases alone, and the pressure to clean up the rest becomes visible.', 'The database is shared by two programs. If Pricing changes a table, four others break, and now without the compiler’s warning.']],
    look: ['You said what “moved out” means before you talked about the date.', 'You proposed a visible first step.', 'You found out what the four readers really need.'],
    twist: ['You ask the four teams. Three of them need only one number: the price of today.', 'The work is smaller than it looked. One interface with one method frees three of four readers within days, and then the date can be discussed again.'],
    after: 'First the data, then the messages, then the program. In the other order, you pay for the network without getting the freedom.'
  }
];
