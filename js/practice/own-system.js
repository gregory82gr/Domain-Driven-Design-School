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
  }
];
