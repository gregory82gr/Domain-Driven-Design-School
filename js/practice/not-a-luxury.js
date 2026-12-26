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
  },
  {
    kind: 'spot', title: 'Hidden guesses',
    task: 'From the plan of a project for blood donations. In <b>two</b> sentences, a guess is dressed up as a fact. Tap them.',
    lines: [
      'A donor has to wait between two donations. Dr. Lind gave us the table with the periods.',
      '“Active donor” obviously means: has an account.',
      'We asked two nurses what they do when a donor feels unwell, and wrote down both answers.',
      'We don’t know yet if a canceled appointment counts. Question for Monday.',
      'The blood group never changes, so we don’t need to ask who may correct it.'],
    flaws: [['obviously means', '“Obviously” is a warning sign. For the doctors, an active donor may be somebody who has donated in the last two years.'], ['never changes', 'Perhaps the group doesn’t change, but the entry can be wrong. Who may correct it, and who has to be told, is an important rule in this domain.']],
    fine: [['Question for Monday', 'This one is honest. An open question with a date is the opposite of a hidden guess.'], ['wrote down both answers', 'Two answers are not a mistake. They are material for the next conversation.']],
    after: 'Look for “obviously”, “of course” and “never”. They often stand where somebody should have asked.'
  },
  {
    kind: 'judge', title: 'Three weeks until the date',
    task: 'A team builds the software for the dosing pump of a hospital laboratory. The date is in three weeks. Two rules about the maximum dose contradict each other in the documents. The project lead says: “Take the stricter one, we’ll talk about meanings later.” What do you do?',
    options: [
      ['Take the stricter rule and note it', 'The stricter one looks safe, the date can be kept, and the open question stays visible in a list.', '“Stricter” is itself a guess. For some patients too little can be as bad as too much.'],
      ['Stop this part until somebody answers', 'It is one conversation, and the mistake could hurt somebody. Everything else can go on in the meantime.', 'If the expert is away for ten days, the date is lost, and you need the courage to say so today.']],
    look: ['You said what could happen if the guess is wrong.', 'You didn’t stop the whole project, only this rule.', 'You named the person who can answer.'],
    twist: ['The expert says on the phone: “Both rules are right. One is for adults, one is for children.”', 'So there never was a stricter rule. There were two cases, and the documents had lost the word that separates them. A note in a list would have hidden this.'],
    after: 'How much care is enough depends on the price of the mistake, and not on the size of the project.'
  }
];
