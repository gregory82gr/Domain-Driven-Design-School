/* Practice steps: Distillation. The format is described in js/practice.js. */
DDD.practice.distillation = [
  {
    kind: 'sort', title: 'Does the sentence belong in the vision?',
    task: 'A bank builds a program that finds suspicious payments. Which sentences belong in the domain vision statement?',
    groups: [['yes', 'into the vision'], ['no', 'somewhere else']],
    items: [
      ['“We recognize unusual payments before the money has left the bank.”', 'yes', 'This is the value.'],
      ['“The system runs in containers.”', 'no', 'It would fit any program.'],
      ['“For each suspicion we can say why, in words that a customer understands.”', 'yes', 'It says what is special, and it helps you to refuse a wish.'],
      ['“Employees log in with their usual account.”', 'no', 'Generic.'],
      ['“A person decides, and the system prepares the decision.”', 'yes', 'A border that shapes the whole model.'],
      ['“The first version is planned for March.”', 'no', 'A schedule. It will be out of date in April.']],
    after: 'Try the opposite of a sentence. “We can’t say why” would be a real, different product. “The system doesn’t run” wouldn’t.'
  },
  {
    kind: 'order', title: 'From cheap to expensive',
    task: 'Put the steps of distillation in a sensible order.',
    items: [
      ['Write half a page about the core and its value', 'It costs an afternoon and no code.'],
      ['Mark the classes that this text needs', 'You know what the core is. Where is it?'],
      ['Move generic parts into modules of their own', 'You see the core among many other things. Which of them does everybody have?'],
      ['Put difficult algorithms behind a small interface', 'What is left is special or complicated. Separate the two.'],
      ['Give the core a module with nothing else in it', 'Now there is hardly anything left around it.']],
    after: 'You may stop after each step. Many teams win most of it with the first two.'
  },
  {
    kind: 'gaps', title: 'Hide the mechanism',
    task: 'The rule speaks about payments, and the statistics hide behind an interface. Complete it.',
    code: `
// the mechanism: pure mathematics
public [[interface]] IDistribution
{
    double ShareAbove(double value);        // which share of the known values is larger?
}

// the core: a rule that an expert for fraud can read
public sealed class UnusualAmount([[IDistribution]] usualAmounts)
{
    private const double OneInAThousand = 0.001;

    public bool Applies(double amount) =>
        usualAmounts.[[ShareAbove]](amount) [[<]] OneInAThousand;
}`,
    hints: ['the core only says what it needs.', 'what does the rule get?', 'the only question that you can ask it.', 'unusual means: hardly any payment is larger.'],
    after: 'The limit of one in a thousand is an example. In a real bank, it is a decision with an owner and a date.'
  },
  {
    kind: 'spot', title: 'Half a page, and not more',
    task: 'The domain vision statement of a company that predicts landslides. <b>Two</b> sentences don’t belong in it. Tap them.',
    lines: [
      'We warn villages before a slope begins to move.',
      'Our model connects rain, soil and small movements into one estimate for each slope.',
      'The data is stored in PostgreSQL and is backed up every night.',
      'We would rather warn once too often than once too late.',
      'Users can change the colors of the map and export it as a PDF.'],
    flaws: [['PostgreSQL', 'True and useful, but it says nothing about what makes the model valuable. It belongs in the technical documentation.'], ['colors of the map', 'Every map can do this. If it stands beside the warning, nobody sees any more what matters.']],
    fine: [['rather warn once too often', 'This sentence decides hundreds of small questions later. It belongs here.'], ['rain, soil and small movements', 'It describes the heart of the model in one line.']],
    after: 'If a sentence could stand in the description of any other product, leave it out.'
  },
  {
    kind: 'judge', title: 'How far do you go?',
    task: 'In a program for wind farms, the core is the forecast of the power for tomorrow. It is spread over 14 classes in four projects, together with imports and reports. The team wants to bring it out. How far do you go this quarter?',
    options: [
      ['Mark it and write half a page', 'Two days of work. Everybody sees what is core, reviews become stricter there, and nothing breaks.', 'The forecast still depends on imports and reports. Each change is as slow as before.'],
      ['Move it into its own project', 'The compiler shows every connection that shouldn’t be there. Afterwards, the core can be tested in seconds.', 'It costs weeks, and in this time nobody improves the forecast itself.']],
    look: ['You began with the cheapest step, or you gave a reason to skip it.', 'You named the change that should become easier.', 'You planned when to look at it again.'],
    twist: ['In autumn, a second team will work on forecasts for solar power.', 'Now somebody else needs parts of the core. This is a reason to separate it. But ask first which parts are really common: wind and sun may share less than it seems.'],
    after: 'Distillation has steps, and each of them is useful on its own. You may stop after any of them.'
  }
];
