/* Lesson: Process managers and sagas. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.pmDays = () => story({
    label: 'What happens?', start: 'RCA-1 is opened',
    runs: {
      good: ['Everything in time', [
        ['Hour 0: “investigation opened”.', null, 'investigating', 'due in 72 h', '—'],
        ['Hour 10: “cause established”.', null, 'reporting', 'due in 25 days', '—'],
        ['Day 3: “report submitted”.', 'ok', 'done', 'none', '—']]],
      late: ['Nobody finds the cause', [
        ['Hour 0: “investigation opened”.', null, 'investigating', 'due in 72 h', '—'],
        ['Hour 73: no message. Exactly that is the news. The timer looks at its clock.', 'warn', 'investigating', 'passed', 'reminder to the engineer on duty'],
        ['Hour 80: the timer looks again. It has already reminded somebody, and it remembers that.', null, 'investigating', 'passed', 'nothing new'],
        ['Hour 90: “cause established”. Late, but the process goes on.', 'ok', 'reporting', 'due in 25 days', '—']]],
      mixed: ['The messages overtake each other', [
        ['“Report submitted” arrives first, because the other relay was stuck.', 'warn', 'done', 'none', '—'],
        ['“Investigation opened” arrives. The process notes the fact and stays done.', null, 'done', 'none', '—'],
        ['“Cause established” arrives. All three facts are there, in the end the same as always.', 'ok', 'done', 'none', '—']]]
    },
    cards: now => [card('c-green', 'State of the process', null, h('span', null, now ? now[0] : 'doesn’t exist yet')), card('c-amber', 'Deadline', null, h('span', null, now ? now[1] : '—')), card('c-violet', 'Does', null, h('span', null, now ? now[2] : '—'))]
  });

  W.pmWho = () => W.cases({
    label: 'Who knows the whole way?',
    cases: {
      chor: ['Nobody: choreography', [['c-amber', 'Alarms', null, 'tells: flood detected'], ['c-green', 'Diagnostics', null, 'reacts, tells: cause established'], ['c-violet', 'Compliance', null, 'reacts, tells: report submitted']], 'Each one knows only its own step. That is light and very independent. But who notices when a step doesn’t happen? And where can you read what the way looks like?'],
      orch: ['One place: orchestration', [['c-blue', 'Follow-up', 'knows the way', 'listens, remembers, reminds'], ['c-green', 'Diagnostics', null, 'does its work'], ['c-violet', 'Compliance', null, 'does its work']], 'The process has a home, a state and tests. The danger: it learns more and more and finally makes the decisions of the others.']
    }
  });

  W.pmBelongs = () => W.sides({
    start: 'Does the process manager know this?',
    all: 'It knows the way and the time. How each step is done is known by the contexts.',
    sides: [['pm', 'Process manager', 'the process'], ['ctx', 'The context', 'the context itself']],
    items: [
      ['After 72 hours without a cause, somebody is reminded', '', 'pm', 'Nobody else notices that something does not happen.'],
      ['A case needs evidence to be closed', '', 'ctx', 'A rule of the case.'],
      ['What was already done for RCA-1', '', 'pm', 'That is its state.'],
      ['What a report to the authority has to contain', '', 'ctx', 'Compliance knows that.'],
      ['After the cause comes the report', '', 'pm', 'The order of the steps.'],
      ['Which hypothesis is the most probable', '', 'ctx', 'Diagnostics decides.']]
  });

  const states = {
    w: 480, h: 220, title: 'The way of an incident',
    svg: box('inv', 15, 70, 130, 60, 'c-green', 'Investigating', 'max. 72 h') + box('rep', 180, 70, 130, 60, 'c-amber', 'Reporting', 'max. 25 days') + box('done', 345, 70, 120, 60, 'c-blue', 'Done') +
      box('r1', 25, 170, 110, 40, 'c-rose', 'Remind') + box('r2', 190, 170, 110, 40, 'c-rose', 'Escalate') +
      arrow(145, 100, 178, 100) + arrow(310, 100, 343, 100) + arrow(80, 130, 80, 168) + arrow(245, 130, 245, 168) + T(162, 56, 'cause established', { cls: 'fsm' }) + T(328, 56, 'report submitted', { cls: 'fsm' }),
    parts: {
      inv: ['Investigating', 'Begins with “investigation opened”.'], rep: ['Reporting', 'The cause is known. Compliance is working.'],
      done: ['Done', 'The report is submitted. The timer doesn’t look at it any more.'],
      r1: ['Remind', 'An effect of time and not of a message. The state stays the same.'], r2: ['Escalate', 'The plant manager hears of it while there are still five days left.']
    },
    caption: 'Two kinds of arrows: messages move the process, and time only makes it speak. Tap a part.'
  };

  DDD.registerPattern({
    id: 'process-manager', section: 'technical', kind: 'lesson', category: 'Time and history', minutes: 20,
    name: 'Process managers and sagas',
    tagline: 'Some things take days and pass through several contexts. Somebody has to know where they are, and notice when nothing happens.',
    lesson: {
      why: `<p>The flood was on April 18. The investigation stopped on April 20, because the engineer became ill. No context has made a mistake: Diagnostics has an open case, and that is allowed. Compliance hasn’t heard of anything, so everything is fine for them. On May 25 the authority calls.</p>
<p>All parts were right, and the whole was wrong. Nobody was responsible for the way <b>between</b> them.</p>`,
      before: ['eventual-consistency', 'event-storming'],
      concepts: [
        {
          title: 'The dog that didn’t bark',
          picture: '<p>If the train arrives, you hear it. If it doesn’t, only the person with a watch notices.</p>',
          guide: {
            see: 'The way of an incident over several days.',
            play: ['Play <b>Nobody finds the cause</b>. Which message triggers the reminder?', 'Play the version in which the messages overtake each other.'],
            keep: 'Nobody sends a message about something that didn’t happen. You need a clock.'
          },
          see: { widget: 'pmDays' },
          name: `<p>A <dfn>process manager</dfn> follows <b>one</b> case of a long process. It has an identity (the number of the incident), a stored state and rules about what comes next. In code it is an aggregate whose inputs are the messages of others and time.</p>`
        },
        {
          title: 'Dance or orchestra?',
          picture: '<p>In a folk dance, everybody reacts to their neighbor. In an orchestra, everybody looks at the conductor. Both can sound wonderful.</p>',
          guide: {
            see: 'The same way, once without and once with somebody who knows it.',
            play: ['Compare them. What do you do in the first version if one step is missing?'],
            keep: 'Two steps without a deadline: let them dance. Several steps, deadlines, ways back: give the process a home.'
          },
          see: { widget: 'pmWho' },
          name: `<p>In a <dfn>choreography</dfn>, each context reacts to events, and nobody knows the whole. With <dfn>orchestration</dfn>, one place leads the way. In sprint 7 you have the first one. Sprint 8 adds a process that <b>watches</b>, without taking work away from anybody.</p>`
        },
        {
          title: 'What does it know, and what not?',
          picture: '<p>The conductor knows when the violins begin. But they don’t tell them how to hold the bow.</p>',
          guide: {
            see: 'Six pieces of knowledge.',
            play: ['Does it belong to the process, or to a context?'],
            keep: 'If the process manager decides about causes or reports, it steals the rules of the others.'
          },
          see: { widget: 'pmBelongs' },
          name: `<p>Policy, process manager, saga: three neighbors. A <b>policy</b> is one sentence without a memory: “whenever this, then that”. A <b>process manager</b> has a memory. A <dfn>saga</dfn> originally means a chain of transactions in which each one has a compensation that takes it back. In many libraries, the word saga is also used for process managers.</p>`
        },
        {
          title: 'The state follows from the facts',
          picture: '<p>If the letters arrive in the wrong order, you put them on the table and read their dates. You don’t send one back because it came too early.</p>',
          see: { figure: states },
          name: `<p>A naive process says: “Report submitted? But I am still in state 1!” and throws an exception. Then it is stuck, because the message has been sent. It is better to remember <b>facts with their times</b> and to calculate the state from them. Then the order of arrival doesn’t matter.</p>`
        }
      ],
      critical: `<p>In regulated fields, many obligations are about time: report within 24 hours, check every 30 days, repeat if there is no answer. Such rules get lost easily, because they lie between departments. A process with a name, a state and a test for “73 hours without a cause” makes them visible.</p>
<p><b>The limit:</b> the watcher can fail too. If the timer doesn’t run, there are no reminders, and silence looks like good news. So somebody has to watch the timer, for example with a daily sign of life. And a reminder is only a reminder: whether a person acts is outside the program.</p>`,
      dev: [
        'Pass the time in from outside. Then a test can play 30 days in a millisecond.',
        'Remember what was already done (“reminded”) in the same save as the message about it. Otherwise there are 60 reminders in an hour.',
        'Test all orders of arrival. With three messages there are only six.',
        'Don’t let the process call other contexts directly. It sends messages through its own outbox.',
        'Let it end. Without a last state, the timer looks at more and more old processes.'
      ],
      code: `public enum Step { WaitingForPayment, WaitingForShipment, Done, Cancelled }

/// <summary>The way of one order. It remembers facts, and the state follows from them.</summary>
public sealed class OrderProcess(string orderNumber, DateTimeOffset orderedAt)
{
    private static readonly TimeSpan TimeToPay = TimeSpan.FromDays(7);
    private bool _reminded;

    public string OrderNumber { get; } = orderNumber;
    public DateTimeOffset? PaidAt { get; private set; }
    public DateTimeOffset? ShippedAt { get; private set; }
    public DateTimeOffset? CancelledAt { get; private set; }

    public Step Step => ShippedAt is not null ? Step.Done
        : CancelledAt is not null ? Step.Cancelled
        : PaidAt is not null ? Step.WaitingForShipment
        : Step.WaitingForPayment;

    // facts from others: in any order, and as often as they like
    public void Paid(DateTimeOffset at) => PaidAt ??= at;
    public void Shipped(DateTimeOffset at) => ShippedAt ??= at;

    /// <summary>Called again and again. It returns what should be done now.</summary>
    public IEnumerable<string> LookAtTheClock(DateTimeOffset now)
    {
        if (Step != Step.WaitingForPayment) yield break;

        if (now > orderedAt + TimeToPay)
        {
            CancelledAt = now;
            yield return $"Release the goods reserved for {OrderNumber}";       // a compensation
        }
        else if (!_reminded && now > orderedAt + TimeToPay / 2)
        {
            _reminded = true;
            yield return $"Remind the customer of {OrderNumber}";
        }
    }
}`,
      codeNote: 'What happens if the payment arrives after the cancellation? The code notes the fact, and the order stays cancelled. Whether the customer gets their money back or their goods must be decided by the business. That is the most interesting question of the whole process.',
      myths: [
        ['“A process manager is a workflow engine.”', 'It can be one. For three steps and two deadlines, a class with a table is enough.'],
        ['“Events are enough, we don’t need a process.”', 'As long as everything goes well. Events say nothing about what does <b>not</b> happen.'],
        ['“It has to know everything about the steps.”', 'It knows that a cause was found, not how. Otherwise it becomes the new center of the system.'],
        ['“We don’t need to store the state. The process runs in memory.”', 'A process that takes 30 days will live through several restarts.']
      ],
      keep: [
        'A process manager follows one case of a long process over several contexts.',
        'Messages move it, and a clock notices what is missing.',
        'It remembers facts, and the state follows from them.',
        'It knows the way. The rules of the steps stay in the contexts.'
      ],
      next: 'event-sourcing',
      sprint: 'nexus-8'
    },
    quiz: [
      { q: 'How does the process learn that nobody has found a cause within 72 hours?', options: ['Diagnostics sends an event after 72 hours', 'It looks regularly at the clock', 'Compliance asks for it after three days', 'The database informs it with a trigger'], answer: 1, explain: 'Nobody sends a message about something that didn’t happen.' },
      { q: 'What distinguishes a process manager from a policy?', options: ['It has a memory', 'It reacts faster to an event', 'It belongs to the database', 'It contains no rules at all'], answer: 0, explain: 'A policy reacts to one event. A process manager knows what has already happened in this case.' },
      { q: '“Report submitted” arrives before “cause established”. What should the process do?', options: ['Throw an exception', 'Ignore the message', 'Remember the fact', 'Delete the process'], answer: 2, explain: 'Messages from different senders can overtake each other. If the state follows from facts, the order doesn’t matter.' },
      { q: 'What doesn’t belong in the process manager?', options: ['The deadline of 72 hours for the report', 'Which reminders have already been sent', 'The order of the steps', 'Whether the evidence is enough'], answer: 3, explain: 'That is decided by the case itself. The process only learns the result.' },
      { q: 'When is a choreography without a process manager enough?', options: ['When there are few steps and no deadlines', 'When the process takes months', 'When steps must be taken back', 'When an authority often asks for its current state'], answer: 0, explain: 'Then nobody needs a view of the whole. The other three are good reasons for a process with a home.' }
    ]
  });
})();
