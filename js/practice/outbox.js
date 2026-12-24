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
  }
];
