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
  },
  {
    kind: 'spot', title: 'Which sentence goes too far?',
    task: 'A colleague explains the history of programming in six sentences. <b>One</b> of them is wrong. Tap it.',
    lines: [
      'With procedures, we gave a name to a group of steps.',
      'With objects, a program could look a little like the part of the world that it describes.',
      'Hiding a decision means that others don’t have to change when it changes.',
      'A contract says what must be true before and after a call.',
      'Since DDD exists, we no longer need these older ideas.',
      'DDD adds a question: what does this word mean, and for whom?'],
    flaws: [['no longer need', 'DDD uses all of them. An aggregate hides decisions, keeps a contract and is made of objects. The new question was added, and nothing was thrown away.']],
    fine: [['what must be true', 'This is right. It is the idea of Design by Contract, and an aggregate still lives from it.'], ['look a little like', 'This is right. It says “a little”, and that is important: no program is a copy of the world.']],
    after: 'Sentences that say “since X, we no longer need Y” deserve a second look.'
  },
  {
    kind: 'judge', title: 'Which question comes first?',
    task: 'A pharmacy chain has a program for its stock. Pharmacists complain: “It says that we have the medicine, and the shelf is empty.” The code is a procedure of 2,000 lines without tests. You have two weeks. Where do you begin?',
    options: [
      ['Clean up the code first', 'Nobody can change 2,000 lines without tests safely. With small functions and a few tests, every later step becomes easier.', 'You may spend two weeks on making a wrong answer more readable.'],
      ['Ask first what “we have it” means', 'Perhaps the medicine is there, but reserved, expired or still in a box. Then the code does exactly what somebody wrote, and the word is the problem.', 'After two days of talking you have understood more, and not one line has changed. Somebody will ask about it.']],
    look: ['You said what you need to know before you decide.', 'You separated “is it built right?” from “is it the right thing?”.', 'You named a small result for the end of the two weeks.'],
    twist: ['You find out that the number is right each morning and wrong each evening.', 'Now it looks more like an ordinary defect: something isn’t counted during the day. Both first steps are still useful, but the one that you can check quickest is to follow one box through one day.'],
    after: 'The five questions of the lesson are tools. A good start is to know which one you are asking.'
  }
];
