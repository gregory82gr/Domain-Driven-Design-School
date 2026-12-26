/* Practice steps: How we got here. The format is described in js/practice.js. */
DDD.practice['how-we-got-here'] = [
  {
    kind: 'order', title: 'One question after the other',
    task: 'Put the five questions into the order of the lesson.',
    items: [
      ['How do I tell the machine what to do?', 'A list of steps.'],
      ['Can the program look like the world?', 'The steps work. Now the program should contain an account.'],
      ['What do the others not need to know?', 'There are objects, and everybody looks into them.'],
      ['What is always true?', 'There is a door. Is the right thing happening behind it?'],
      ['What does the word mean, and for whom?', 'Every program is correct, and still two of them disagree.']],
    after: 'You have just told the story of this lesson without a single technical term.'
  },
  {
    kind: 'sort', title: 'Built right, or the right thing?',
    task: 'Six problems in the software of a bank. Can a better class solve it, or does somebody have to ask what is meant?',
    groups: [['build', 'a better class'], ['mean', 'ask what is meant']],
    items: [
      ['Ten programs write to the same number', 'build', 'Give it a door. Hidden decisions are an idea of 1972.'],
      ['“Customer” is a person for one team and a company for the other', 'mean', 'Two meanings. No class can decide which one is right.'],
      ['An account can go below zero by accident', 'build', 'The rule is known. The object has to keep it.'],
      ['The report and the app show different balances, and both are tested', 'mean', 'Booked or available? Ask the people of the bank.'],
      ['If you change the storage, the screen breaks', 'build', 'The screen knows too much about the inside.'],
      ['Nobody knows if a cancelled payment counts as a payment', 'mean', 'Only the business can say it.']],
    after: 'Three of them are about building it right, and three about building the right thing. A good team can do both.'
  }
];
