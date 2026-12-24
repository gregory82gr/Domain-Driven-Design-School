/* Practice steps: Why DDD is not a luxury. The format is described in js/practice.js. */
DDD.practice['not-a-luxury'] = [
  {
    kind: 'sort', title: 'Checked or guessed?',
    task: 'Six sentences from a project for a satellite. Did somebody check the meaning, or did somebody guess it?',
    groups: [['checked', 'checked'], ['guess', 'a guess']],
    items: [
      ['“Contact means that we receive data. We asked the operators for three examples.”', 'checked', 'There is a meaning, a source and examples.'],
      ['“The field is called Power, so it is surely in watts.”', 'guess', '“Surely” often marks the place.'],
      ['“We do it as in the last project.”', 'guess', 'Perhaps it is right. Has anybody asked if this satellite is the same?'],
      ['“Eleni from operations read the names of the tests and corrected two.”', 'checked', 'Somebody who knows the domain has looked at it.'],
      ['“If it were wrong, somebody would have told us.”', 'guess', 'Only if somebody could see it.'],
      ['“The word mode has two meanings here. Both are in the list, with their owners.”', 'checked', 'They even found where the meaning changes.']],
    after: 'A guess isn’t shameful. It only becomes dangerous when nobody can see that it is one.'
  },
  {
    kind: 'order', title: 'The first week',
    task: 'You join a project for payments. There is little time. Put the steps in order.',
    items: [
      ['Collect the ten words that everybody uses', 'You only have to listen.'],
      ['Ask two people for the meaning of each', 'You have the words. Does everybody mean the same?'],
      ['Clear up the differences with an expert and real examples', 'You have found contradictions. Who can decide?'],
      ['Write the first rule as a test in these words', 'Now you know what is right. Make it hard to forget.'],
      ['Write the code that makes the test green', 'The test is red.'],
      ['Decide if this part needs more tools of DDD', 'You have seen a first rule. How difficult are the others?']],
    after: 'The question about patterns comes last. That is not contempt for them: you can only choose a tool when you know the work.'
  },
  {
    kind: 'gaps', title: 'Put the answer into the code',
    task: 'The expert says: “Reserved money can’t be used, and a payment may use exactly what is available.” Complete it.',
    code: `
public sealed record AccountBalance(decimal Booked, decimal [[Reserved]])
{
    public decimal [[Available]] => Booked [[-]] Reserved;
    public bool Covers(decimal amount) => amount [[<=]] Available;
}`,
    hints: ['the word of the expert for money that is held back.', 'the word for what can still be used.', 'reserved money can’t be used.', '“exactly what is available” is allowed.'],
    after: 'The last gap is a typical question that nobody asks: is the exact amount still allowed? Now the answer is in the code.'
  }
];
