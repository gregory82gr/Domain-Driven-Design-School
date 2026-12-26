/* Practice steps: A sheet for your own system. The format is described in js/practice.js. */
DDD.practice['own-system'] = [
  {
    kind: 'sort', title: 'Which line of the sheet?',
    task: 'You talk to people at a repair shop for bicycles. Into which line do you write what they say?',
    groups: [['pain', 'pain'], ['words', 'words'], ['rules', 'rules'], ['time', 'time']],
    items: [
      ['“On Saturday, we gave a customer the wrong bicycle.”', 'pain', 'An event with a day. That is a good beginning.'],
      ['“For me, <em>ready</em> means repaired. For the front desk, it means paid.”', 'words', 'Two people, two decisions, one word.'],
      ['“Nobody leaves with a bicycle whose brakes we haven’t tested.”', 'rules', 'A sentence that must always be true. Now ask who refuses today.'],
      ['“Spare parts may be entered in the evening. By eight the next morning, they must be in.”', 'time', 'What may be late, and for how long.'],
      ['“An estimate is valid for 14 days, and then never again.”', 'rules', 'It contains a number of days, but it says what is allowed. So it is a rule.']],
    after: 'The last one is easy to get wrong. “Time” asks what may arrive <b>late</b>. A rule may speak about days, too.'
  },
  {
    kind: 'order', title: 'The sheet of the repair shop',
    task: 'Put these answers in the order of the sheet.',
    items: [
      ['Without the program, we would look for bicycles by hand every morning.', 'What would people have to do without it?'],
      ['On Saturday, a customer got the wrong bicycle.', 'The purpose is clear. What hurts?'],
      ['“Ready” means repaired for one of us, and paid for the other.', 'It hurts. Is there a word behind it?'],
      ['We want to be the fastest shop in town. The bookkeeping may be ordinary.', 'The words are clear. Where do we want to be good?'],
      ['The front desk and the workshop both write the status.', 'Who writes the same fact?'],
      ['No bicycle leaves without a brake test. Today, nobody refuses.', 'The borders are visible. What must always hold?'],
      ['By 15 June: two words instead of “ready”, on paper first.', 'Now you know enough. What happens on Monday?']],
    after: '“On paper first” is allowed. The cheapest first step doesn’t change any program.'
  },
  {
    kind: 'spot', title: 'A sheet that doesn’t help',
    task: 'Somebody has filled in the sheet for the program of a driving school. <b>Two</b> lines are too vague to act on. Tap them.',
    lines: [
      'Pain: the software is bad and everybody is annoyed.',
      'Words: “lesson” means 45 minutes for the teacher and 90 for the office.',
      'Rules: nobody goes to the exam without 12 night lessons. Today, nobody refuses it.',
      'Next step: improve the architecture.',
      'Time: a canceled lesson may be shown up to an hour later.'],
    flaws: [['software is bad', 'Without a day and an example, nobody can look for a cause. “On Tuesday, two pupils were sitting in one car” would help.'], ['improve the architecture', 'What will you do on Monday at nine? A step needs something that is finished at the end.']],
    fine: [['45 minutes for the teacher', 'One word, two numbers. That may already explain some of the pain.'], ['nobody refuses it', 'A rule, and the honest sentence that it has no guard.'], ['up to an hour later', 'A limit that somebody can check.']],
    after: 'Read each line and ask: “Could somebody else begin to work with this tomorrow?”'
  },
  {
    kind: 'judge', title: 'What do you show your boss?',
    task: 'You have filled in the sheet for your own system. It shows two mixed meanings, five rules without a guard, and one team that writes into the tables of another. You have 15 minutes with your boss. What do you talk about?',
    options: [
      ['About one pain, with its price', '“Last month we paid three invoices twice, and this is why.” One example, one cause, one small step. Your boss can say yes at once.', 'The bigger picture stays unsaid. After the small step, everybody may believe that the problem is solved.'],
      ['About the whole picture', 'The seven points have one common cause. Whoever sees only one of them will pay for seven repairs.', 'In 15 minutes, a list of problems sounds like a complaint, and the answer is: “We have no time for this.”']],
    look: ['You translated your words into the ones of your boss.', 'You had a number, or a day on which it happened.', 'You asked for something concrete.'],
    twist: ['Your boss says: “In March, we take over a company with twice as many invoices.”', 'Now there is a date, and the double payments get a multiplication sign. Begin with the one pain, and say what happens to it in March. After that, the whole picture is no longer a complaint. It is a preparation.'],
    after: 'You learned words such as “bounded context” to think clearly. For others, use a story with a number.'
  }
];
