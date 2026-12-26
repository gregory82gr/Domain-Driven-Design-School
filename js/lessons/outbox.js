/* Lesson: Outbox. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.obCrash = () => {
    let way = 'save', at = null;
    const STEPS = { save: ['save the case', 'send the message'], send: ['send the message', 'save the case'], outbox: ['save the case and the message in one transaction', 'the relay sends the message', 'the relay notes “sent”'] };
    const END = {
      save: ['nothing happened, the engineer tries again', 'The case is closed, and Compliance never learns it. No error, no trace.', 'fine'],
      send: ['nothing happened', 'Compliance starts a deadline for a case that is still open.', 'fine'],
      outbox: ['nothing happened, the engineer tries again', 'The message waits in the table. After the restart, it is sent.', 'The message is sent a second time. The receiver has to notice that.', 'fine']
    };
    const pick = choice('Order', [['save', 'Save, then send'], ['send', 'Send, then save'], ['outbox', 'Outbox']], k => { way = k; at = null; show(); });
    const cards = h('div', { class: 'mq-cards' }), out = says(), row = h('div', { class: 'btn-row' });
    function show() {
      pick.mark(way);
      const s = STEPS[way];
      cards.replaceChildren(...s.map((t, i) => card(at === null ? 'c-blue' : i < at ? 'c-green' : 'c-rose', `${i + 1}`, null, h('span', null, t), h('small', null, at === null ? '' : i < at ? 'done' : 'never happens'))));
      row.replaceChildren(...[...s.map((_, i) => [i, `Power cut before ${i + 1}`]), [s.length, 'No power cut']].map(([i, t]) => { const b = btn(t, () => { at = i; show(); }); b.setAttribute('aria-pressed', at === i); return b; }));
      out.textContent = at === null ? 'Pull the plug at different moments.' : at === s.length ? 'Everything is fine. This is the case that everybody tests.' : END[way][at];
    }
    show();
    return widget(pick.el, cards, row, out);
  };

  W.obRelay = () => story({
    label: 'What does the relay do?', start: 'Three messages wait',
    runs: {
      ok: ['Everything works', [
        ['It reads what isn’t sent yet, in the order of the numbers: 1, 2, 3.', null, '1 · 2 · 3', '—'],
        ['It sends 1 and notes the time.', null, '2 · 3', '1'],
        ['It sends 2 and 3.', 'ok', '—', '1 · 2 · 3']]],
      down: ['Compliance is down', [
        ['It sends 1. No answer.', 'warn', '1 · 2 · 3', '—'],
        ['It notes: attempt 1, “timeout”, and stops. If it sent 2 now, 2 would overtake 1.', null, '1 (1 attempt) · 2 · 3', '—'],
        ['One minute later it tries again, then after two, then after four.', null, '1 (3 attempts) · 2 · 3', '—'],
        ['Compliance is back.', 'ok', '—', '1 · 2 · 3']]],
      poison: ['Message 1 can never be handled', [
        ['It sends 1. Compliance answers: “I can’t read this.”', 'warn', '1 · 2 · 3', '—'],
        ['It tries again. And again. 2 and 3 wait behind it.', 'bad', '1 (50 attempts) · 2 · 3', '—'],
        ['Somebody has to decide: put 1 aside, and report it to a person.', 'warn', 'aside: 1', '2 · 3']]]
    },
    cards: now => [card('c-amber', 'Waiting in the outbox', null, h('span', null, now ? now[0] : '1 · 2 · 3')), card('c-violet', 'Arrived at Compliance', null, h('span', null, now ? now[1] : '—'))]
  });

  DDD.registerPattern({
    id: 'outbox', section: 'technical', kind: 'lesson', category: 'Messages between contexts', minutes: 20,
    name: 'Outbox',
    tagline: 'Save the change and its message together in your own database. Sending can wait, forgetting can’t happen.',
    lesson: {
      why: `<p>The code has two lines: save the case, send the message. In between lies one millisecond. The server handles thousands of cases, and one day it is restarted exactly in this millisecond. The case is closed. Compliance knows nothing about it. There is no exception and no red light. After 31 days, the authority calls.</p>
<p>Turning the two lines around doesn’t help. Then Compliance learns something that never happened.</p>`,
      before: ['integration-events', 'ef-core'],
      concepts: [
        {
          title: 'Two systems, one plug',
          picture: '<p>You write “mail the letter” on your to-do list <b>before</b> you leave your desk. If somebody interrupts you on the way, the note is still there.</p>',
          guide: {
            see: 'Three orders, and a plug that you can pull.',
            play: ['Pull it at each moment, in all three versions.', 'In the third version, which problem remains?'],
            keep: 'With an outbox, a message can arrive twice but never not at all. The first problem can be solved.'
          },
          see: { widget: 'obCrash' },
          name: `<p>Writing to two systems that know nothing about each other is called a <dfn>dual write</dfn>. No order of the two makes it safe. An <dfn>outbox</dfn> is a table in <b>your</b> database. The change and the message are saved in the same transaction, both or neither.</p>`
        },
        {
          title: 'The relay',
          picture: '<p>The mail carrier empties the mailbox every day, whether you think of it or not. If the road is closed, they come again tomorrow.</p>',
          guide: {
            see: 'Three messages wait to be sent.',
            play: ['Play all three versions. Why does the relay stop when message 1 fails?', 'What is different in the last one?'],
            keep: 'Try again when somebody is down. Put it aside when it can never work.'
          },
          see: { widget: 'obRelay' },
          name: `<p>The <dfn>relay</dfn> runs in the background, reads what hasn’t been sent, sends it and makes a note. If it is interrupted between sending and noting, it sends again. This promise is called <dfn>at-least-once</dfn>: once or more often, but never not at all.</p>
<p>A message that can never be handled is a <dfn>poison message</dfn>. After several attempts it goes to a separate list (<b>dead letters</b>), and a person looks at it.</p>`
        },
        {
          title: 'Which promise do you need?',
          picture: '<p>A leaflet may get lost. A registered letter may not. For a love letter, twice is no problem. For a bank transfer, it is.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Promise</th><th>Means</th><th>Good for</th></tr></thead><tbody>
<tr><td data-label="Promise"><b>At most once</b></td><td data-label="Means">sent and forgotten; may get lost</td><td data-label="Good for">a live display that is refreshed every second</td></tr>
<tr><td data-label="Promise"><b>At least once</b></td><td data-label="Means">repeated until it is confirmed; may arrive twice</td><td data-label="Good for">nearly everything in business, together with an inbox</td></tr>
<tr><td data-label="Promise"><b>Exactly once</b></td><td data-label="Means">not possible for the delivery over a network that can fail</td><td data-label="Good for">advertising; look for the small print</td></tr>
<tr><td data-label="Promise"><b>Effect once</b></td><td data-label="Means">arrives perhaps twice, works only once</td><td data-label="Good for">what you really want: outbox plus inbox</td></tr>
</tbody></table></div>` },
          name: `<p>Why isn’t “exactly once” possible? If no answer comes, the sender can’t know whether the message or the answer got lost. It has to choose: send again (perhaps twice) or not (perhaps never).</p>`
        }
      ],
      critical: `<p>In banks, a transfer that is debited but never credited isn’t a detail. The same idea as in the outbox, writing down first what should be done, has been in their systems for decades, and databases themselves work this way with their transaction log. For an incident report, the table has another advantage: you can see at any time what is still waiting, and since when.</p>
<p><b>The limit:</b> the outbox moves the problem and doesn’t dissolve it. If the relay stands still, nothing is lost, but nothing arrives either, and at first nobody notices. So you need an alarm for “the oldest message has been waiting for more than five minutes”. And if the database itself is lost, the messages in it are lost too.</p>`,
      dev: [
        'Write the message in <code>SaveChanges</code>, derived from the domain events. Then nobody can forget it.',
        'The id of the message is created when it is written and not when it is sent. Otherwise the receiver can’t recognize a repetition.',
        'Run the relay as a <code>BackgroundService</code>. With several servers, only one may send at a time, or the rows must be locked.',
        'Watch two numbers: how many are waiting, and how old the oldest one is.',
        'Delete sent messages after some time, or move them to an archive. The table grows every day.',
        'Libraries such as MassTransit, Wolverine and NServiceBus bring an outbox along. Build it once by hand to understand what they promise.'
      ],
      code: `using Microsoft.EntityFrameworkCore;

public sealed class OutboxRow
{
    public long Number { get; private set; }                    // the order of sending
    public Guid Id { get; init; } = Guid.NewGuid();             // the same for every attempt
    public required string Type { get; init; }
    public required string Body { get; init; }
    public DateTimeOffset? SentAt { get; set; }
    public int Attempts { get; set; }
}

public sealed class OutboxRelay(DbContext db, Func<OutboxRow, CancellationToken, Task> send, TimeProvider clock)
{
    public async Task<int> SendWaiting(CancellationToken stop)
    {
        var waiting = await db.Set<OutboxRow>().Where(m => m.SentAt == null).OrderBy(m => m.Number).Take(100).ToListAsync(stop);
        var sent = 0;
        foreach (var message in waiting)
        {
            message.Attempts++;
            try { await send(message, stop); }
            catch (Exception) when (!stop.IsCancellationRequested)
            {
                await db.SaveChangesAsync(stop);                // remember the attempt
                break;                                          // the next one must not overtake it
            }
            message.SentAt = clock.GetUtcNow();                 // power cut before this line is saved: it is sent again
            await db.SaveChangesAsync(stop);
            sent++;
        }
        return sent;
    }
}`,
      codeNote: 'One <code>SaveChanges</code> for each message is slower than one for all. But after a power cut, at most one message is repeated and not a hundred.',
      myths: [
        ['“A try/catch around sending is enough.”', 'It helps when sending fails. If the process dies, no <code>catch</code> is executed.'],
        ['“We use a reliable broker, so we don’t need it.”', 'The broker is reliable from the moment when it has the message. The gap lies before that.'],
        ['“Then let’s use a distributed transaction.”', 'Many brokers and cloud databases don’t support them, and they make all parts wait for each other.'],
        ['“An outbox guarantees that it is handled.”', 'It guarantees that it is <b>sent</b>, again and again. The rest is the task of the receiver.']
      ],
      keep: [
        'Saving and sending are two systems, and between them the power can fail.',
        'Save the change and the message in one transaction.',
        'A relay sends until it is confirmed: at least once.',
        'Watch the age of the oldest waiting message.'
      ],
      next: 'inbox'
    },
    quiz: [
      { q: 'What does an outbox solve?', options: ['Messages arrive faster', 'A change is saved, but its message is lost', 'Messages arrive only once', 'The receiver can’t understand an old message'], answer: 1, explain: 'Both are saved in one transaction. After that, the relay can try as often as necessary.' },
      { q: 'Where is the outbox table?', options: ['In the message broker, next to the queue', 'At the receiver, in the same table as the inbox', 'In a central database for all contexts', 'In the same database as the change'], answer: 3, explain: 'Only then can one transaction cover both.' },
      { q: 'The relay sends a message, and the power fails before it can make a note. What happens?', options: ['The message is sent again', 'The message is lost, but the note is kept', 'The change is undone together with it', 'The receiver sends it back'], answer: 0, explain: 'At least once. That is why each message has an id that never changes.' },
      { q: 'Why does the relay stop after a failure instead of sending the next message?', options: ['To give the network some time to recover', 'Because the table is locked by the failure', 'So that no message overtakes another', 'Because the id would change'], answer: 2, explain: '“Report submitted” before “cause established” would surprise some receivers. Stopping keeps the order.' },
      { q: 'What should you monitor in an outbox?', options: ['The number of messages that were sent so far', 'The age of the oldest waiting message', 'The size of the largest message', 'How often the table is read'], answer: 1, explain: 'If the relay stands still, nothing fails visibly. Only the age tells you.' }
    ]
  });
})();
