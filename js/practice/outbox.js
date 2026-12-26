/* Practice steps: Outbox. The format is described in js/practice.js. */
DDD.practice.outbox = [
  {
    kind: 'order', title: 'In one transaction',
    task: 'An order is confirmed, and the warehouse must hear about it. Put the steps in order.',
    items: [
      ['The order changes its state and announces an event', 'First the model.'],
      ['The event becomes a row in the outbox', 'There is news. Where is it kept?'],
      ['One commit saves the order and the row', 'Both are in memory. Now make it real.'],
      ['The relay finds the row', 'From here on, nothing can be forgotten.'],
      ['It sends the message', 'It was found.'],
      ['It notes that the message was sent', 'If the power fails before this step, the previous one is repeated.']],
    after: 'The user gets an answer after the third step. The rest happens without them.'
  },
  {
    kind: 'gaps', title: 'A tiny outbox',
    task: 'Complete it. The list stands for a table, and <code>send</code> may fail.',
    code: `
public sealed class Letter(string text)
{
    public Guid Id { get; } = [[Guid.NewGuid]]();
    public string Text { get; } = text;
    public bool Sent { get; set; }
}

public sealed class Mailbox(List<Letter> table, Action<Letter> send)
{
    public void Write(string text) => table.[[Add]](new Letter(text));

    public void Empty()
    {
        foreach (var letter in table.Where(l => [[!]]l.Sent).ToList())
        {
            try { send(letter); }
            catch (Exception) { [[return]]; }     // later again, in the same order
            letter.Sent = true;
        }
    }
}`,
    hints: ['the id is created once.', 'write it down first.', 'only what is still waiting.', 'no letter may overtake another one.'],
    after: 'The line <code>letter.Sent = true</code> comes after sending. In the other order, a letter could be marked and never sent.'
  },
  {
    kind: 'sort', title: 'Do you need an outbox?',
    task: 'It costs a table and a background job. Is it worth it?',
    groups: [['yes', 'yes'], ['no', 'no']],
    items: [
      ['A payment was received, and the goods must be shipped', 'yes', 'If this message gets lost, a customer waits for nothing.'],
      ['A live display shows the temperature every second', 'no', 'The next value comes in a second.'],
      ['Two classes in the same transaction', 'no', 'There is no second system.'],
      ['A cause was established, and the 30 days begin', 'yes', 'A lost message is a missed deadline.'],
      ['A counter for page views', 'no', 'If one is missing, nobody is hurt.']],
    after: 'The question is always: “What happens if exactly this message never arrives, and nobody notices?”'
  },
  {
    kind: 'spot', title: 'Where can it get lost?',
    task: 'A relay sends waiting messages. It is written so that a crash can <b>lose</b> a message. Tap the <b>one</b> line that is in the wrong place.',
    code: `
public sealed class OutboxMessage(string text)
{
    public string Text { get; } = text;
    public bool IsSent { get; set; }
}

public sealed class Relay(List<OutboxMessage> table, Action save, Action<string> send)
{
    public void Run()
    {
        foreach (var message in table.Where(m => !m.IsSent).ToList())
        {
            message.IsSent = true;
            save();
            send(message.Text);
        }
    }
}`,
    flaws: [['message.IsSent = true', 'The message is marked as sent before it is sent. If the power fails after <code>save()</code>, nobody will ever send it. First send, then mark and save.']],
    fine: [['send(message.Text)', 'Sending is fine. It only comes too late.'], ['save();', 'It saves what is written above it. The mistake is what stands there.'], ['!m.IsSent', 'Only what is still waiting. Right.']],
    after: 'After the change, a crash between sending and saving leads to a message that is sent twice. That is the honest price: at least once, and the receiver must cope with it.'
  },
  {
    kind: 'judge', title: 'The mail after the booking',
    task: 'After booking a course at a dance school, a confirmation is sent by mail. About one in 2,000 mails gets lost, because the program crashed or the mail server didn’t answer. Do you build an outbox?',
    options: [
      ['Yes', 'Whoever gets no mail calls, or books a second time. With a table and a small job, no confirmation gets lost any more, and other messages can use the same way.', 'It is one more job that has to run and be watched, for one mail every few weeks.'],
      ['No, a button “send again”', 'The booking is in the database, and that is what counts. The page shows it, and whoever misses the mail presses the button.', 'You rely on people noticing that something is missing. Some only notice it at the door.']],
    look: ['You translated “one in 2,000” into real numbers for this school.', 'You asked what a lost mail costs.', 'You didn’t confuse the mail with the booking.'],
    twist: ['The school begins to take payments. After each booking, a message must go to the payment service.', 'A lost payment message costs money, and nobody presses a button for it. Now the outbox is worth it, and the mail can use it as well.'],
    after: 'The outbox is a tool against a certain loss. Ask what is lost, how often, and who notices.'
  }
];
