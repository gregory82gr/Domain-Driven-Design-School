/* Lesson: DDD in legacy systems. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.leWays = () => story({
    label: 'Month', start: 'The old system runs, and people work with it',
    runs: {
      big: ['Rewrite everything', [
        ['Month 6: 40% are done. The users see nothing of it.', null, 'grows, because the law has changed', '40%, not in use'],
        ['Month 14: 80%. The old system has got 30 new rules in the meantime.', 'warn', 'still moving', '80% of yesterday'],
        ['Month 20: the budget is spent. The question is: go on, or throw it away?', 'bad', 'runs as always', '90%, not in use']]],
      grow: ['Grow around it', [
        ['Month 1: tests around the calculation that hurts most.', null, 'runs', 'only a net'],
        ['Month 3: verdicts are handled by a new model. All the rest is still old.', 'ok', 'runs, without verdicts', 'verdicts, in use'],
        ['Month 9: evidence and hypotheses have moved. The project could stop today, and the profit would remain.', 'ok', 'half', 'the core, in use'],
        ['Month 20: the rest is boring administration. It can stay old.', 'ok', 'small, and it doesn’t matter', 'everything important']]]
    },
    cards: now => [card('c-amber', 'Old system', null, h('span', null, now ? now[0] : 'does everything')), card('c-green', 'New model', null, h('span', null, now ? now[1] : '—'))]
  });

  W.leWhere = () => W.sides({
    start: 'Six places in the old code. Where is the first model worth it?',
    all: 'Core, painful, and often changed: that is where you begin.',
    sides: [['first', 'Begin here', 'a good beginning'], ['later', 'Leave it for now', 'better left alone']],
    items: [
      ['Rules for verdicts: changed every month, errors are expensive', '', 'first', 'All three signs at once.'],
      ['User administration: ugly, but unchanged for four years', '', 'later', 'Ugly code that nobody touches costs nothing.'],
      ['The PDF export with 3,000 lines', '', 'later', 'It hurts, but it isn’t the core. Perhaps you can buy it.'],
      ['The ranking of causes, copied into three screens', '', 'first', 'The core of the domain, and it contradicts itself.'],
      ['The login', '', 'later', 'Generic. Never build that yourself if you can avoid it.'],
      ['A calculation that only one person understands, and that person retires in May', '', 'first', 'The knowledge is leaving the house. The model is a way to keep it.']]
  });

  W.leFind = () => W.cases({
    label: 'A line from the old code',
    cases: {
      seven: ['if (prio == 7) return;', [['c-amber', 'Question', null, 'What is a seven?'], ['c-green', 'Answer', 'Petros, 20 years in the plant', '“The sensor is being repaired.”'], ['c-blue', 'In the model', null, 'SensorState.UnderRepair']], 'A rule of the business, disguised as a number.'],
      sleep: ['Thread.Sleep(200);', [['c-amber', 'Question', null, 'Why 200?'], ['c-green', 'Answer', 'the comment from 2009', '“Printer too slow”'], ['c-blue', 'In the model', null, '—']], 'The printer has been gone since 2014. Not everything old is wisdom.'],
      vat: ['score = score > 1 ? score / 100 : score;', [['c-amber', 'Question', null, 'When is it greater than 1?'], ['c-green', 'Answer', 'Ioanna', '“The import sends percent.” Pause. “And what about exactly 1?”'], ['c-blue', 'In the model', null, 'ConfidenceScore.FromPercent']], 'Two meanings in one number, and an error at the edge that nobody had noticed.'],
      dead: ['if (year < 1998) …', [['c-amber', 'Question', null, 'Does this still happen?'], ['c-green', 'Answer', 'one week of logging', 'Not once.'], ['c-blue', 'In the model', null, '—']], 'Measure before you migrate. What nobody uses doesn’t have to move.']
    }
  });

  const fig = {
    w: 480, h: 280, title: 'A bubble with a skin',
    svg: box('users', 170, 15, 140, 46, 'c-amber', 'Users, imports') + box('front', 150, 95, 180, 46, 'c-neutral', 'Switch', 'who handles it?') + box('old', 20, 190, 160, 70, 'c-rose', 'Old system', 'everything else') +
      box('acl', 215, 195, 70, 60, 'c-amber', 'Layer') + box('new', 320, 190, 140, 70, 'c-green', 'New model', 'verdicts') +
      arrow(240, 61, 240, 93) + arrow(190, 141, 110, 188) + arrow(300, 141, 380, 188) + arrow(320, 225, 287, 225) + arrow(215, 225, 182, 225),
    parts: {
      users: ['Users and imports', 'They notice nothing. The addresses stay the same.'],
      front: ['Switch', 'Sends requests about verdicts to the new model, and everything else to the old system. If something goes wrong, you switch back.'],
      old: ['Old system', 'It gets smaller, but it is allowed to live.'],
      acl: ['Anti-corruption layer', 'The new model needs data from the old one. It asks in its own words, and the layer translates.'],
      new: ['New model', 'A small, clean area with its own language. This is sometimes called a <b>bubble context</b>.']
    },
    caption: 'The new model grows, and the switch moves request by request. Tap a part.'
  };

  DDD.registerPattern({
    id: 'legacy', section: 'technical', kind: 'lesson', category: 'Evolving a system', minutes: 20,
    name: 'DDD in legacy systems',
    tagline: 'You don’t need a new system in order to begin. You need one painful place, a net of tests and a border around it.',
    lesson: {
      why: `<p>“That all sounds nice, but we have 400,000 lines from 2008.” Almost everybody says something like this. And often it is followed by one of two mistakes: “So we can’t do it” or “So we’ll write everything new”.</p>
<p>The old system isn’t only a burden. It contains 15 years of answers, also to questions that nobody remembers. The art is to get these answers out without stopping the business.</p>`,
      before: ['anti-corruption-layer', 'subdomains'],
      concepts: [
        {
          title: 'Replace, or grow around?',
          picture: '<p>You can’t rebuild a hospital by closing it for two years. You build a new wing, move one department and tear down the old wing at the end, if you still need to.</p>',
          guide: {
            see: 'Twenty months in two versions.',
            play: ['Go through both. When do the users have an advantage for the first time?', 'Imagine the project is stopped in month 9. What is left?'],
            keep: 'Each step must be useful on its own. Then you may stop at any time.'
          },
          see: { widget: 'leWays' },
          name: `<p>The second way is called the <dfn>strangler fig</dfn> pattern, after a plant that grows around a tree until it can stand by itself. The name comes from Martin Fowler. The numbers in the picture are invented, but you may recognize the shape.</p>`
        },
        {
          title: 'Where do you begin?',
          picture: '<p>If the whole house needs renovation, you begin with the leak and not with the wallpaper.</p>',
          guide: {
            see: 'Six places in the old code.',
            play: ['Choose where a model is worth the work. Remember the lesson on subdomains.'],
            keep: 'Three questions: Is it the core? Does it hurt? Does it change often?'
          },
          see: { widget: 'leWhere' },
          name: `<p>The history of your version control knows a lot about this: files that change often <b>and</b> in which errors are often repaired are your hot spots. An hour with <code>git log</code> tells you more than a week of discussion about ugly code.</p>`
        },
        {
          title: 'Dig for rules',
          picture: '<p>An archaeologist doesn’t throw away a broken pot because it is broken. They ask what it was for.</p>',
          guide: {
            see: 'Four strange lines of old code.',
            play: ['Before you tap, guess: a rule of the business, or rubbish?'],
            keep: 'Three sources: the code, the people, the data. Don’t trust any of them alone.'
          },
          see: { widget: 'leFind' },
          name: `<p>Before you change anything, write <dfn>characterization tests</dfn>. They hold on to what the code <b>does</b>, and not what it should do. In sprint 1 you did exactly this with <code>NexusConsole</code>, including its known bugs.</p>`
        },
        {
          title: 'A small clean area',
          picture: '<p>In a dusty building site, you set up a tent for the delicate work. Not the whole site has to be clean, only the tent.</p>',
          see: { figure: fig },
          name: `<p>The new model gets a border from the first day on. What it needs from the old system comes through an <a href="#/strategic/anti-corruption-layer">anti-corruption layer</a>. Without this layer, the old words will be in your new classes after three weeks.</p>
<p>For some time, you can let both calculate and compare the results without using the new ones. This is called a <dfn>shadow run</dfn> or parallel run.</p>`
        }
      ],
      critical: `<p>In plants, banks and aviation, old systems are the normal case, and there are good reasons for it: they are proven. Many years of operation are knowledge that a new system doesn’t have. A shadow run respects this: the new model has to show, on real cases, that it comes to the same result, or that it has a better reason.</p>
<p><b>The limit:</b> years of operation and a shadow run only show what has happened so far. The rare case, for which the system was perhaps built, may not have been among them. And if a system was approved or qualified, even a small change can require a new examination. Clarify this first, and refactor afterwards.</p>`,
      dev: [
        'Begin with one rule, one value object, one class. It fits into this week.',
        'A <code>static</code> method that you can’t test? Move the calculation into a pure function and let the old method call it.',
        'Write down in the switch how you get back. A migration without a way back is a jump.',
        'Two systems that both write to the same table are the most dangerous phase. Keep it short, and decide who owns it.',
        'Celebrate deleted code. If nothing is ever deleted, you have two systems and not a migration.'
      ],
      code: `/// <summary>The old calculation still decides. The new one runs in its shadow, and differences are written down.</summary>
public sealed class ShadowRun<TIn, TOut>(Func<TIn, TOut> old, Func<TIn, TOut> candidate, Action<string> report)
{
    private int _same, _different;

    public (int Same, int Different) Score => (_same, _different);

    public TOut Run(TIn input)
    {
        var answer = old(input);
        try
        {
            var other = candidate(input);
            if (EqualityComparer<TOut>.Default.Equals(answer, other)) _same++;
            else { _different++; report($"{input}: old says {answer}, new says {other}"); }
        }
        catch (Exception e)
        {
            _different++;
            report($"{input}: new failed with {e.Message}");        // it must never disturb the real work
        }
        return answer;
    }
}

public static class Ranking
{
    // the line from 2008, exactly as it was found
    public static decimal Old(decimal score) => score > 1 ? score / 100 : score;

    // the new idea: the caller has to say what it is
    public static decimal FromImport(decimal percent) => percent / 100;
}`,
      codeNote: 'Run both with an import value of <code>1</code>, meaning 1%. The old line says 100%, and the new one says 1%. The difference isn’t an error of the new model but a discovery about the old one.',
      myths: [
        ['“First we have to clean up everything.”', 'Clean up where you have to work anyway. The rest may stay ugly.'],
        ['“The old code is rubbish, nobody should look at it.”', 'It is the most precise description of your business that exists, even if it is hard to read.'],
        ['“DDD only works for new systems.”', 'With a new system, you know the least about the domain. With an old one, you have 15 years of examples.'],
        ['“The rewrite will be faster, because now we know what we want.”', 'You know what you want today. The old system knows the exceptions.']
      ],
      keep: [
        'Grow around the old system, in steps that are useful on their own.',
        'Begin where it is core, painful and often changed.',
        'First tests that show what it does, then the model.',
        'A border and a layer protect the new area.'
      ],
      next: 'modular-monolith'
    },
    quiz: [
      { q: 'Where do you begin with a model in an old system?', options: ['With the ugliest code', 'With the core that hurts and often changes', 'With the login, because everybody needs it each day', 'With the smallest class'], answer: 1, explain: 'That is where a better model pays off soonest. Ugly code that nobody touches can wait.' },
      { q: 'What does a characterization test hold on to?', options: ['What the experts wish for', 'What the code should do for the user', 'What the code does today', 'How fast the code is on this machine'], answer: 2, explain: 'Even if it is wrong. You want to notice each change, and then decide on it consciously.' },
      { q: 'What is the greatest advantage of growing around the old system?', options: ['You can stop at any time and keep the profit', 'You need no tests', 'The old system can be switched off on the very first day', 'The database stays the same forever'], answer: 0, explain: 'Each step is in use. A big rewrite brings something only at the very end, if it gets there.' },
      { q: 'In a shadow run, old and new give different results. What now?', options: ['The new model is wrong, so repair it at once', 'The old system is wrong', 'Use the average until the difference is gone', 'Find out why, with the experts'], answer: 3, explain: 'Sometimes the new one is wrong, and sometimes you have just found an error that is 15 years old.' },
      { q: 'What keeps the old words out of the new model?', options: ['A new programming language', 'An anti-corruption layer', 'A second database for the new model', 'A longer code review by the old team'], answer: 1, explain: 'The new model asks in its own words, and the layer translates.' }
    ]
  });
})();
