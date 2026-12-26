/* Lesson: Microservices. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.csReasons = () => W.sides({
    start: 'Six reasons for making Compliance a service of its own. Which ones count?',
    all: 'Good reasons speak about operation: load, teams, failures, rules. The others speak about feelings.',
    sides: [['good', 'A good reason', 'counts'], ['bad', 'Not a reason', 'doesn’t count']],
    items: [
      ['The law requires that Compliance runs on servers of its own', '', 'good', 'Then the discussion is short.'],
      ['“Everybody does it like that now.”', '', 'bad', 'Everybody else has other problems.'],
      ['Another team in another city wants to release every day', '', 'good', 'Separate teams with a separate rhythm: the most frequent good reason.'],
      ['The code of Compliance is a mess', '', 'bad', 'Then you would have the mess and a network. Clean up first.'],
      ['The evaluation must keep running, even if the reports crash', '', 'good', 'Separate failures. But first check whether they really can live without each other.'],
      ['It is a bounded context', '', 'bad', 'That makes it possible and not necessary.']]
  });

  const CHECK = [['It has its own data, and nobody else writes to it', 'Otherwise two services share one table, the hardest form of coupling.'], ['It talks to others only through messages or an interface', 'Otherwise you will discover hidden calls after the move.'], ['It can work for an hour if the others are down', 'Otherwise every failure spreads.'], ['The contract has not changed for months', 'Otherwise the border is still moving.'], ['There is one team that is responsible for it, also at night', 'A service without an owner is an orphan with a pager.'], ['There is monitoring, a log across all parts, and automatic delivery', 'Otherwise you will search for errors in the dark.']];
  W.csReady = () => {
    const on = new Set(), out = says(), list = h('div', { class: 'rule-list' });
    function show() {
      list.replaceChildren(...CHECK.map(([t, why], i) => { const b = btn(on.has(i) ? 'True' : 'Not yet', () => { on.has(i) ? on.delete(i) : on.add(i); show(); }); b.setAttribute('aria-pressed', on.has(i)); return card(on.has(i) ? 'c-green' : 'c-amber', t, null, h('span', null, on.has(i) ? '✓' : why), h('div', { class: 'btn-row' }, b)); }));
      out.textContent = on.size === 6 ? 'You could separate it. Whether you should depends on the reasons above.' : on.size === 0 ? 'Go through the list for a context that you know. Be strict.' : `${6 - on.size} still missing. Each of them is worth doing even without a separate service.`;
    }
    show();
    return widget(list, out);
  };

  W.csMove = () => story({
    label: 'Compliance moves out', start: 'Everything in one program',
    runs: {
      way: ['Step by step', [
        ['Its own schema. Nobody else reads the tables any more.', null, 'one program, separate tables', 'nothing is noticeable'],
        ['Messages instead of calls, with outbox and inbox. Still in one program.', null, 'one program, messages', 'the reports are a second later'],
        ['A second program starts and receives the same messages. For two weeks you compare both.', 'warn', 'two programs, one of them in the shadow', 'nothing is noticeable'],
        ['The switch is turned. The old module stays for one more month.', 'ok', 'two programs', 'Compliance releases when it wants']]],
      jump: ['In one jump', [
        ['Copy the code into a new repository, and turn calls into HTTP.', null, 'two programs, one database', '—'],
        ['The first release: both read the same table, and one has renamed a column.', 'bad', 'two programs, one database', 'both are down'],
        ['Closing a case now waits for the other program.', 'bad', 'two programs that need each other', 'slower than before, and fails more often']]]
    },
    cards: now => [card('c-blue', 'What it looks like', null, h('span', null, now ? now[0] : 'one program')), card('c-amber', 'What the users notice', null, h('span', null, now ? now[1] : '—'))]
  });

  DDD.registerPattern({
    id: 'context-to-service', section: 'technical', kind: 'lesson', category: 'Evolving a system', minutes: 15,
    name: 'Microservices',
    tagline: 'A bounded context is a good candidate for a service. A candidate isn’t a winner.',
    lesson: {
      why: `<p>NEXUS-1 has four clean contexts. In the next meeting, somebody asks: “When do we turn them into microservices?” The question sounds as if services were the natural final stage, like a butterfly after the caterpillar.</p>
<p>They aren’t. They are the answer to certain problems of operation. If you don’t have these problems, you only get the side effects.</p>`,
      before: ['modular-monolith', 'eventual-consistency'],
      concepts: [
        {
          title: 'Reasons that count',
          picture: '<p>You open a second shop because there are customers in the other city, and not because your storeroom is untidy.</p>',
          guide: {
            see: 'Six reasons that somebody mentions in the meeting.',
            play: ['Which ones would convince you?'],
            keep: 'Ask: “What can we do afterwards that we can’t do today?” If nobody has an answer, wait.'
          },
          see: { widget: 'csReasons' },
          name: `<p>Three different things are often confused. A <b>bounded context</b> is a border of <b>meaning</b>. A <dfn>service</dfn> is something with an interface that others can call. A <dfn>deployment unit</dfn> is what is delivered and started together. One context can be delivered in one unit with others, and sometimes it consists of several units itself.</p>`
        },
        {
          title: 'Is it ready?',
          picture: '<p>Before somebody moves out, you check: can they cook, do they have a contract, and whom do they call if the water is off?</p>',
          guide: {
            see: 'Six conditions.',
            play: ['Go through them for a part of your own system.'],
            keep: 'Each condition is useful even if you never separate anything.'
          },
          see: { widget: 'csReady' },
          name: `<p>The third condition is the hardest. If a service has to ask another one for each request, the two fail together. This is called a <dfn>chatty</dfn> interface. Often the remedy is that the service keeps a small copy of what it needs, as Compliance does with the <code>ReportedCause</code>.</p>`
        },
        {
          title: 'The move',
          picture: '<p>You first put your things into boxes, then into the hallway, and only then into the van. You don’t throw them out of the window.</p>',
          guide: {
            see: 'Compliance moves out, in two ways.',
            play: ['Compare the first step of both. What makes the difference?'],
            keep: 'Separate the data first and the program last.'
          },
          see: { widget: 'csMove' },
          name: `<p>In sprint 7 you have already done the first two steps. The third one would be small: another program with <code>ComplianceInbox</code> and <code>ComplianceDb</code>, and a relay that sends over the network. That it <b>would</b> be small is the real value of the borders. You don’t have to do it.</p>`
        },
        {
          title: 'And how large?',
          picture: '<p>Nobody asks how many pages a good book has. You ask whether it tells one story.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Too small</th><th>About right</th><th>Too large</th></tr></thead><tbody>
<tr><td data-label="Too small">one service for each table</td><td data-label="About right">one service for one context, or for a few that belong together</td><td data-label="Too large">three teams work in it</td></tr>
<tr><td data-label="Too small">a rule is spread over two services</td><td data-label="About right">rules and their data live together</td><td data-label="Too large">two meanings of the same word</td></tr>
<tr><td data-label="Too small">a click needs eight calls</td><td data-label="About right">most requests need nobody else</td><td data-label="Too large">everybody waits for the same release</td></tr>
</tbody></table></div>` },
          name: `<p>An aggregate is a lower limit: what must be right together must not be divided. A bounded context is a sensible size. It is rarely a good idea to spread one context over several services, because then its language has to cross a network.</p>`
        }
      ],
      critical: `<p>Separation can be a means of protection. If the analysis crashes, the display should go on working. If somebody attacks the public report page, they shouldn’t be in the same network as the plant. In such cases separate operation is a requirement and not a matter of taste, and separate contexts are the preparation for it.</p>
<p><b>The limit:</b> more parts also mean more ways to fail. Several services in a row are, together, available less often than each one alone: five with 99.9% each give about 99.5%, if all are needed and fail independently. And the separation of critical and non-critical systems follows binding rules, not the drawing of a developer.</p>`,
      dev: [
        'Write down the reason in one sentence, together with a number that should improve. Look at it again after six months.',
        'Measure before you separate “for performance”. The network is usually slower than what it is supposed to speed up.',
        'Take out the context with the fewest arrows first. In NEXUS-1 that is Compliance and not Diagnostics.',
        'Going back is allowed. Two services that always change together belong in one.',
        'Tools such as .NET Aspire help to start several parts locally. They don’t decide whether you need them.'
      ],
      code: `/// <summary>Several parts in a row: how often is the whole available?</summary>
public static class Availability
{
    // Only true if all of them are needed and they fail independently of each other.
    public static double InARow(params double[] parts) => parts.Aggregate(1.0, (all, one) => all * one);

    public static TimeSpan DownPerYear(double availability) => TimeSpan.FromDays(365 * (1 - availability));
}

public sealed record SplitDecision(string Context, string WhatWeCanDoAfterwards, string Measure, IReadOnlyList<string> StillMissing)
{
    public string Advice => (WhatWeCanDoAfterwards, StillMissing.Count) switch
    {
        ("", _) => $"Keep {Context} where it is. Nobody has named a reason.",
        (_, > 0) => $"Not yet. First: {string.Join(", ", StillMissing)}.",
        _ => $"Go ahead, and look at \\"{Measure}\\" in six months."
    };
}

// Availability.InARow(0.999, 0.999, 0.999, 0.999, 0.999)  is about 0.995
// Availability.DownPerYear(0.999)                          is almost 9 hours
// Availability.DownPerYear(0.995)                          is almost 44 hours`,
      codeNote: 'If the parts talk through messages, the formula doesn’t hold in this form: then one of them may be down without the others failing. That is one of the strongest arguments for messages.',
      myths: [
        ['“One bounded context is one microservice.”', 'A context is about meaning, and a service about operation. Often it fits, but it isn’t a law.'],
        ['“Microservices are the modern way.”', 'They are one way, with a price. Many successful systems are monoliths, and some have gone back.'],
        ['“With services, teams become independent.”', 'Only if the borders are right. Otherwise they are just as dependent, but notice it later.'],
        ['“The smaller, the better.”', 'Each cut turns a method call into a message. Cut where little has to cross.']
      ],
      keep: [
        'Context, service and deployment unit are three things.',
        'Separate because of operation: teams, load, failures, rules.',
        'First the data, then the messages, then the program.',
        'Being able to separate is valuable, even if you never do it.'
      ],
      next: 'stay-or-split'
    },
    quiz: [
      { q: 'Which reason speaks for a service of its own?', options: ['The code is untidy', 'Another team has to release on its own', 'It is a bounded context, and each needs a service', 'The current program is already more than five years old'], answer: 1, explain: 'It names something that you can’t do today. The others can be solved without a network.' },
      { q: 'What do you separate first?', options: ['The data', 'The repository', 'The server', 'The team'], answer: 0, explain: 'As long as two programs share tables, they aren’t separate, wherever they run.' },
      { q: 'Five services are all needed for one request, each available 99.9% of the time. How available is the request?', options: ['99.9%, like each service', 'More than 99.9%', 'About 90%, five times worse', 'About 99.5%'], answer: 3, explain: '0.999 to the power of 5, if they fail independently. That is almost 44 hours a year instead of 9.' },
      { q: 'What is the relationship between a bounded context and a service?', options: ['They are two words for the same thing', 'A service always contains several contexts', 'A context may become a service', 'They exclude each other'], answer: 2, explain: 'The context is a border of meaning. Whether it becomes a unit of operation is another decision.' },
      { q: 'Two services have to be changed together for each feature. What do you consider?', options: ['A faster network between the two', 'Putting them together again', 'A third service that stands between them', 'More meetings'], answer: 1, explain: 'What always changes together belongs together. Going back isn’t a defeat.' }
    ]
  });
})();
