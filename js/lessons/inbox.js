/* Lesson: Inbox. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.inTwice = () => W.sides({
    start: 'The message arrives a second time. Is that a problem?',
    all: 'You recognize harmless ones by the question: “Does the result depend on how often?”',
    sides: [['ok', 'Harmless', 'twice is the same as once'], ['bad', 'A problem', 'twice is different from once']],
    items: [
      ['“The price is 95 euros”', 'price = 95', 'ok', 'Setting it twice changes nothing.'],
      ['“Add 100 euros”', 'balance += 100', 'bad', 'Twice is 200.'],
      ['“The case is closed”', 'closedAt ??= at', 'ok', 'The second time, the value is already there.'],
      ['“Send a mail to the customer”', 'mailer.Send(…)', 'bad', 'Two mails. A computer doesn’t mind, but the customer does.'],
      ['“Start a report for RCA-1”', 'reports.Add(…)', 'bad', 'Two deadlines, or an exception for a duplicate key.'],
      ['“Delete the draft 17”', 'drafts.Remove(17)', 'ok', 'Gone is gone, as long as you don’t complain about it.']]
  });

  W.inFlow = () => {
    let box = [], reports = 0, way = 'without', n = 0;
    const pick = choice('Compliance', [['without', 'Without an inbox'], ['with', 'With an inbox']], k => { way = k; box = []; reports = 0; show('Start again.'); });
    const cards = h('div', { class: 'mq-cards' }), out = says();
    const receive = id => {
      n++;
      if (way === 'with' && box.includes(id)) return show(`Message ${id} is already noted. Nothing to do. Compliance answers “all right”, so that the sender stops.`);
      if (way === 'with') box.push(id);
      reports++; show(way === 'with' ? `New. The note “${id}” and the report are saved together.` : reports > 1 ? `Another report. Now there are ${reports}, although there was only one cause.` : 'A report is started.');
    };
    function show(text) {
      pick.mark(way);
      cards.replaceChildren(card('c-violet', 'Inbox', null, h('span', null, way === 'with' ? (box.join(', ') || 'empty') : 'doesn’t exist')), card(reports > 1 ? 'c-rose' : 'c-green', 'Reports on RCA-1', null, h('span', null, `${reports}`)));
      out.textContent = text;
    }
    show('Send the message, and then send it again.');
    return widget(pick.el, cards, h('div', { class: 'btn-row' }, btn('Message a1 arrives', () => receive('a1'))), out);
  };

  W.inOrder = () => story({
    label: 'The note about the message', start: 'Message a1 arrives',
    runs: {
      before: ['Noted before, in a save of its own', [
        ['The note “a1 handled” is saved.', null, 'a1', '—'],
        ['Power cut.', 'warn', 'a1', '—'],
        ['The sender repeats a1. The inbox says: I know this one.', 'bad', 'a1', '— (never)']]],
      after: ['Noted after, in a save of its own', [
        ['The report is saved.', null, 'empty', '1 report'],
        ['Power cut.', 'warn', 'empty', '1 report'],
        ['The sender repeats a1. The inbox doesn’t know it.', 'bad', 'a1', '2 reports']]],
      same: ['Both in one save', [
        ['The note and the report are prepared.', null, 'empty', '—'],
        ['Power cut.', 'warn', 'empty', '—'],
        ['The sender repeats a1. Everything begins again, and both are saved together.', 'ok', 'a1', '1 report'],
        ['And if two copies arrive at the same moment? The id is the key of the table. The second save fails as a whole.', 'ok', 'a1', '1 report']]]
    },
    cards: now => [card('c-violet', 'Inbox', null, h('span', null, now ? now[0] : 'empty')), card('c-green', 'Reports', null, h('span', null, now ? now[1] : '—'))]
  });

  DDD.registerPattern({
    id: 'inbox', section: 'technical', kind: 'lesson', category: 'Messages between contexts', minutes: 15,
    name: 'Inbox',
    tagline: 'Messages arrive twice. Make sure that twice has the same effect as once.',
    lesson: {
      why: `<p>The outbox has promised: no message gets lost. The price was in the small print: “once or more often”. On a day with a shaky network, “cause established” arrives four times. Compliance starts four reports, and three of them will never be submitted. After 30 days the authority asks about the other three.</p>
<p>The sender can’t prevent it. Only the receiver can know what it has already done.</p>`,
      before: ['outbox'],
      concepts: [
        {
          title: 'When does twice hurt?',
          picture: '<p>If you press the elevator button twice, it comes once. If you press the button of the coffee machine twice, you get two coffees.</p>',
          guide: {
            see: 'Six messages, each of which arrives a second time.',
            play: ['Elevator or coffee machine? Decide for each one.', 'How could you rewrite “add 100 euros” so that it becomes harmless?'],
            keep: 'Some operations are harmless by nature. If you can choose, choose those.'
          },
          see: { widget: 'inTwice' },
          name: `<p>An operation is <dfn>idempotent</dfn> if doing it several times has the same effect as doing it once. “Set to 95” is. “Add 100” isn’t. But “booking number 4711: 100 euros” is again, because the second one with the same number can be recognized.</p>`
        },
        {
          title: 'A list of what you know',
          picture: '<p>A good secretary stamps each letter on arrival and writes down its number. If the same letter comes again, they put it aside.</p>',
          guide: {
            see: 'Compliance with and without an inbox.',
            play: ['Send the same message three times, first without and then with an inbox.'],
            keep: 'Recognize the message by its id and never by its content. Two equal contents can be two different facts.'
          },
          see: { widget: 'inFlow' },
          name: `<p>An <dfn>inbox</dfn> is a table with the ids of all messages that were handled. Before handling a message, you look inside. A known message isn’t an error: answer “all right”, or the sender will never stop.</p>`
        },
        {
          title: 'In the same save',
          picture: '<p>If you tick off “paid” before you have paid, and somebody interrupts you, you will get a reminder. If you pay first and don’t tick it off, you will pay twice.</p>',
          guide: {
            see: 'Three moments for the note, and a power cut each time.',
            play: ['Play all three. The first two are the two halves of the same mistake.'],
            keep: 'The note and the effect belong in one transaction. It is the outbox in a mirror.'
          },
          see: { widget: 'inOrder' },
          name: `<p>That is why each context has its <b>own</b> inbox in its own database. A central list of handled messages would again be a second system.</p>
<p>If the effect lies outside your database, such as a mail, one save doesn’t help. Then write the mail into <b>your</b> outbox, and accept that in rare cases it is sent twice. Or give the mail service an id, if it can recognize repetitions itself.</p>`
        },
        {
          title: 'Two safety nets',
          picture: '<p>The secretary has stamps, and the archive also refuses a second file with the same number.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Inbox</th><th>Rule in the model</th></tr></thead><tbody>
<tr><th>Asks</th><td data-label="Inbox">Do I know this <b>message</b>?</td><td data-label="Rule in the model">Is there already a report on this <b>incident</b>?</td></tr>
<tr><th>Catches</th><td data-label="Inbox">the same message, sent again</td><td data-label="Rule in the model">two different messages about the same fact</td></tr>
<tr><th>Belongs to</th><td data-label="Inbox">technique</td><td data-label="Rule in the model">the business</td></tr>
<tr><th>In NEXUS-1</th><td data-label="Inbox">table <code>Inbox</code>, key: id of the message</td><td data-label="Rule in the model">table <code>Reports</code>, key: number of the incident</td></tr>
</tbody></table></div>` },
          name: `<p>If the business has a natural number for something, such as an incident or an order, use it as a key. Then the second line of defense costs nothing.</p>`
        }
      ],
      critical: `<p>In payment systems, repeated messages are part of everyday life. That is why payment orders carry their own unique reference, and why many payment interfaces accept an <b>idempotency key</b>. It would be careless to rely on everything arriving only once, and the model can say so openly: “twice” is a normal case with a test.</p>
<p><b>The limit:</b> an inbox recognizes repetitions, and nothing more. It doesn’t notice that a message is missing, that it is wrong or that it is a forgery. For this you need numbering without gaps, comparison of both sides (reconciliation) and signatures.</p>`,
      dev: [
        'Make the id of the message the primary key of the inbox. Then the database protects you even if two copies arrive at the same moment.',
        'Test it: handle the same message twice, and check the <b>effect</b>, not the inbox.',
        'Clean up old entries, but keep them longer than any sender will repeat.',
        'If several handlers in one context react to the same message, the key is message <b>and</b> handler.',
        'Write the handler so that you can throw it away and play all messages again. This is a good test for its design.'
      ],
      code: `using Microsoft.EntityFrameworkCore;

public sealed record Incoming(Guid Id, string IncidentNumber, DateTimeOffset CauseKnownAt);

public sealed class HandledMessage(Guid id) { public Guid Id { get; } = id; }
public sealed class Report(string incidentNumber, DateTimeOffset dueAt)
{
    public string IncidentNumber { get; } = incidentNumber;
    public DateTimeOffset DueAt { get; } = dueAt;
}

public sealed class ReportDb(DbContextOptions<ReportDb> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<HandledMessage>().HasKey(m => m.Id);                   // a message can be noted only once
        model.Entity<Report>(r => { r.HasKey(x => x.IncidentNumber); r.Property(x => x.DueAt); });
    }
}

public sealed class ReportStarter(ReportDb db)
{
    public async Task Handle(Incoming message, CancellationToken stop = default)
    {
        if (await db.FindAsync<HandledMessage>([message.Id], stop) is not null) return;     // known: all right

        db.Add(new HandledMessage(message.Id));
        db.Add(new Report(message.IncidentNumber, message.CauseKnownAt.AddDays(30)));
        await db.SaveChangesAsync(stop);                                    // the note and the effect, or neither
    }
}`,
      codeNote: 'If two copies arrive at the same moment, both may pass the first line. Then the key makes one of the two saves fail, and nothing of it remains.',
      myths: [
        ['“Our broker removes duplicates.”', 'Usually within a certain time and only between sender and broker. If your handler dies before it confirms, the message comes again.'],
        ['“We compare the content.”', 'Two alarms with the same text can be two alarms. Only the id says whether it is the same message.'],
        ['“A duplicate is an error, so we throw an exception.”', 'Then the sender believes that it failed, and sends it again. Forever.'],
        ['“That happens so rarely.”', 'It happens when the network is shaky and servers restart: on the worst day, with everything at once.']
      ],
      keep: [
        'Twice is normal. Plan for it.',
        'Prefer operations that are harmless when repeated.',
        'The inbox recognizes messages by their id.',
        'Save the note and the effect together.'
      ],
      next: 'contract-versions',
      sprint: 'nexus-7'
    },
    quiz: [
      { q: 'Which operation is idempotent?', options: ['Add 1 to the counter', 'Send a mail', 'Set the status to “closed”', 'Append a line to the log'], answer: 2, explain: 'If it is already closed, nothing changes. The others do something again each time.' },
      { q: 'A known message arrives again. What does the receiver answer?', options: ['“All right”', '“Error: duplicate”', 'Nothing', '“Please send it later”'], answer: 0, explain: 'From the sender’s point of view it has been handled. Everything else would lead to more repetitions.' },
      { q: 'Why must the note and the effect be saved together?', options: ['It is faster than two separate transactions', 'The message is shorter then', 'The sender waits until both of them are saved', 'Otherwise a power cut separates them'], answer: 3, explain: 'Then the effect is either missing forever or happens twice.' },
      { q: 'How do you recognize that it is the same message?', options: ['By the same content', 'By its id', 'By the time of arrival', 'By the name of the sender'], answer: 1, explain: 'It stays the same for each attempt. Equal content can be two different facts.' },
      { q: 'Outbox plus inbox gives you …', options: ['delivery of each message exactly once', 'faster messages', 'an effect that happens once', 'messages that need no order'], answer: 2, explain: 'The message may travel several times. Only one of them has an effect.' }
    ]
  });
})();
