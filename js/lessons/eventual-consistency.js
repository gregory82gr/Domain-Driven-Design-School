/* Lesson: Eventual consistency. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.ecDelay = () => {
    const WHAT = [['The start page shows the case as open', 600, 'Somebody clicks on it and sees that it is closed.'], ['Compliance starts the 30 days', 86400, 'The time of the fact is in the message, so nothing gets shorter.'], ['The morning meeting discusses the wrong list', 14400, 'Ten people talk about a closed case.'], ['The operator sees the pressure', 2, 'An old value in the control room can lead to a wrong action.']];
    const TIMES = [[1, '1 second'], [10, '10 seconds'], [300, '5 minutes'], [3600, '1 hour'], [43200, '12 hours']];
    let at = 1;
    const range = h('input', { type: 'range', min: 0, max: 4, step: 1, value: at, 'aria-label': 'Delay' });
    range.addEventListener('input', () => { at = +range.value; show(); });
    const label = h('span'), cards = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      const [s, name] = TIMES[at]; label.textContent = `Delay: ${name}`; range.setAttribute('aria-valuetext', name);
      const bad = WHAT.filter(w => s > w[1]);
      cards.replaceChildren(...WHAT.map(([t, max, why]) => card(s > max ? 'c-rose' : 'c-green', t, null, h('span', null, s > max ? why : 'nobody is harmed'))));
      out.textContent = `${bad.length} of 4 have a problem with it. The limits here are examples. In a real plant, the experts set them.`;
    }
    show();
    return widget(h('label', { class: 'range' }, label, range), cards, out);
  };

  W.ecAsk = () => W.sides({
    start: 'Which of these must be right at the same moment?',
    all: 'It is a question to the business: “What does it cost if it is wrong for a minute?”',
    sides: [['now', 'Right at once', 'one transaction, one aggregate'], ['soon', 'Right soon', 'a message is enough']],
    items: [
      ['A closed case has a verdict', '', 'now', 'There is no moment in which it may be otherwise.'],
      ['The number of open cases on the wall', '', 'soon', 'Ten seconds don’t matter.'],
      ['Money leaves one account and arrives at another bank', '', 'soon', 'It has always been like this. Between them there is a state: “on its way”.'],
      ['The lines of an invoice add up to the total', '', 'now', 'Otherwise it isn’t an invoice.'],
      ['The report deadline begins after the verdict', '', 'soon', 'If it is counted from the time of the fact.'],
      ['An account stays above its limit', '', 'now', 'At least within the bank that decides on it.']]
  });

  W.ecShow = () => W.cases({
    label: 'After the click on “Close case”',
    cases: {
      lie: ['The page pretends', [['c-rose', 'Shows', null, '“Closed. Compliance has been informed.”'], ['c-rose', 'Truth', null, 'The message is still waiting.']], 'In most cases nobody notices. When it matters, nobody believes the page any more.'],
      wait: ['The page waits', [['c-amber', 'Shows', null, 'a spinning wheel, until Compliance has answered'], ['c-amber', 'Truth', null, 'consistent, and slow']], 'You have built the temporal coupling again, only with an animation.'],
      honest: ['The page is honest', [['c-green', 'Shows', null, '“Closed. Compliance will be informed.” Later: “Informed at 17:09.”'], ['c-green', 'Truth', null, 'exactly that']], 'The state in between has a name. People can live with it very well: “order received”, “on its way”.']
    }
  });

  DDD.registerPattern({
    id: 'eventual-consistency', section: 'technical', kind: 'lesson', category: 'Time and history', minutes: 15,
    name: 'Eventual consistency',
    tagline: 'For a short time, two contexts say different things. Decide with the business how long that may last.',
    lesson: {
      why: `<p>17:08: the case is closed. 17:08 and one second: the start page still shows it as open. A tester writes a bug report, and a developer wants to put everything into one transaction. Before you do that, ask Petros. He says: “A second? I look at the list twice a day.”</p>
<p>In another place, he answers differently: “That number must be fresh. If not, I want to <b>see</b> that it is old.”</p>`,
      before: ['inbox', 'aggregate-size'],
      concepts: [
        {
          title: 'How late is too late?',
          picture: '<p>Yesterday’s newspaper is fine for a crossword, but not for the weather.</p>',
          guide: {
            see: 'Four places that learn later that a case was closed or a value has changed.',
            play: ['Pull the slider from one second to twelve hours. Who complains first?'],
            keep: 'There isn’t one delay for the whole system. Each use has its own limit.'
          },
          see: { widget: 'ecDelay' },
          name: `<p><dfn>Eventual consistency</dfn> means: if nothing new happens, all parts will agree in the end. The word “eventually” in English means “in the end” and not “perhaps”. The promise says nothing about <b>when</b>. You have to agree on that yourself, and measure it.</p>`
        },
        {
          title: 'At once, or soon?',
          picture: '<p>Your left and your right hand should agree when you carry a tray. You and your accountant can compare your lists at the end of the month.</p>',
          guide: {
            see: 'Six statements that should be true.',
            play: ['Decide which ones may be wrong for a short time.'],
            keep: 'At once: inside one aggregate. Soon: between aggregates and contexts.'
          },
          see: { widget: 'ecAsk' },
          name: `<p>Don’t ask: “Must it be consistent?” Everybody says yes to that. Ask: “How was it <b>before</b> the computer?” The form took two days to get to the other department, and the business had learned to live with it.</p>`
        },
        {
          title: 'Don’t hide it',
          picture: '<p>The sign “the next bus comes in 4 minutes” makes waiting easier than a clean, empty bus stop.</p>',
          guide: {
            see: 'Three ways to deal with the moment in between.',
            play: ['Which page would you trust after a year?'],
            keep: 'Give the state in between a name in the language of the domain.'
          },
          see: { widget: 'ecShow' },
          name: `<p>“Requested”, “on its way”, “being checked”: such states are often not technical at all. They are missing in the model because nobody asked about the time in between.</p>`
        },
        {
          title: 'If it doesn’t become consistent',
          picture: '<p>If the package was lost, no “on its way” helps. Somebody has to notice, and somebody has to send another one.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Task</th><th>Means</th><th>In NEXUS-1</th></tr></thead><tbody>
<tr><td data-label="Task"><b>Measure</b></td><td data-label="Means">how old is the oldest message?</td><td data-label="In NEXUS-1">an alarm if it is older than five minutes</td></tr>
<tr><td data-label="Task"><b>Compare</b></td><td data-label="Means">reconciliation: do both sides know the same?</td><td data-label="In NEXUS-1">at night: each closed case has a report file</td></tr>
<tr><td data-label="Task"><b>Compensate</b></td><td data-label="Means">undo something by doing something new</td><td data-label="In NEXUS-1">“The report on RCA-1 is withdrawn, because the case was reopened”</td></tr>
</tbody></table></div>` },
          name: `<p>A <dfn>compensation</dfn> isn’t a rollback. What has happened has happened, and others have seen it. The bank doesn’t erase a wrong booking. It books it back.</p>`
        }
      ],
      critical: `<p>Banks are a good example against the opinion that critical systems must always be consistent everywhere. Between two banks, a transfer has been “on its way” for centuries, and the business consists of making this state safe: with references, daily comparison and reversals. What matters isn’t that there is no delay, but that it is known, limited and watched.</p>
<p><b>The limit:</b> this only holds if somebody has really thought about the delay. For a value on which an operator acts immediately, “eventually” is the wrong word. Such displays need a guaranteed maximum age, and they must show visibly when a value is too old. That is the task of other systems with their own proofs, and not of a diagnostics tool.</p>`,
      dev: [
        'Write the agreed limit next to the use: “The list may be 60 seconds old (Petros, May)”.',
        'After a change, show the user their own change immediately, even if the list still lags behind.',
        'Always send the time of the fact. Then being late doesn’t change the meaning.',
        'Test with a delay: let the relay pause, and look at what the pages say.',
        'If everybody demands “immediately” between two contexts, check whether the border is in the right place.'
      ],
      code: `/// <summary>A number that says how old it is. Whoever shows it can't forget the age.</summary>
public readonly record struct AsOf<T>(T Value, DateTimeOffset KnownAt)
{
    public bool IsOlderThan(TimeSpan limit, DateTimeOffset now) => now - KnownAt > limit;
}

/// <summary>The state in between has a name. It isn't an error.</summary>
public abstract record NoticeToCompliance
{
    public sealed record OnItsWay(DateTimeOffset Since) : NoticeToCompliance;
    public sealed record Received(DateTimeOffset At) : NoticeToCompliance;

    public string InWords(DateTimeOffset now) => this switch
    {
        Received r => $"Compliance was informed at {r.At:HH:mm}.",
        OnItsWay w when now - w.Since > TimeSpan.FromMinutes(5) => $"Compliance has not been reached since {w.Since:HH:mm}. Please call.",
        OnItsWay => "Compliance will be informed.",
        _ => throw new InvalidOperationException()
    };
}

/// <summary>At night: does the other side know everything?</summary>
public static class Reconciliation
{
    public static IReadOnlyList<string> Missing(IEnumerable<string> closedCases, IEnumerable<string> reportFiles) =>
        [.. closedCases.Except(reportFiles).Order()];
}`,
      codeNote: 'Three small things: an age that you can’t overlook, a name for the state in between, and a comparison. None of them needs a library.',
      myths: [
        ['“Eventual consistency means that it is sometimes wrong.”', 'It means that it is sometimes <b>old</b>. Old and labeled is something different from wrong.'],
        ['“Critical systems need one big transaction.”', 'Then the whole system stands still when one part does. That is a risk too.'],
        ['“It is a technical decision.”', 'What a minute of delay costs is known by the business. Ask them.'],
        ['“A few milliseconds, nobody notices that.”', 'Usually. On the day with the restart, it is an hour. Then it matters what the page says.']
      ],
      keep: [
        'Each use has its own limit for the delay.',
        'At once inside an aggregate, soon between them.',
        'Give the state in between a name and show it.',
        'Measure, compare, compensate.'
      ],
      next: 'process-manager'
    },
    quiz: [
      { q: 'What does eventual consistency promise?', options: ['That the parts agree within a second', 'That data is sometimes lost', 'That the parts agree in the end', 'That all parts change in one transaction'], answer: 2, explain: 'It says nothing about when. You agree on the limit with the business and measure it.' },
      { q: 'Whom do you ask how old a list may be?', options: ['Those who work with it', 'The database administrator', 'The vendor of the broker', 'Nobody, it must always be new'], answer: 0, explain: 'They know what a delay costs. Often the answer is surprisingly relaxed, and sometimes surprisingly strict.' },
      { q: 'A case is reopened, but Compliance has already started a report. What do you do?', options: ['Delete the row at Compliance', 'Send news, and Compliance withdraws the report', 'Undo the transaction that reopened the case at once', 'Nothing, it will become consistent'], answer: 1, explain: 'That is a compensation: something new corrects what has already happened, and both remain visible.' },
      { q: 'What should the page show right after closing, when the message is still waiting?', options: ['“Compliance has been informed”', 'Nothing, until the message has arrived', 'An error, because the data isn’t complete', '“Compliance will be informed”'], answer: 3, explain: 'It is true, and it gives the state in between a name.' },
      { q: 'What does reconciliation find that an inbox can’t?', options: ['Messages that never arrived', 'Messages that arrive more than once', 'Slow queries', 'Messages with a wrong class name'], answer: 0, explain: 'You only notice something missing if you compare both sides.' }
    ]
  });
})();
