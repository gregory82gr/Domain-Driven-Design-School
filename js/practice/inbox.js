/* Practice steps: Inbox. The format is described in js/practice.js. */
DDD.practice.inbox = [
  {
    kind: 'gaps', title: 'Harmless by design',
    task: 'An account books transfers. The same transfer may arrive several times. Complete it without a separate inbox.',
    code: `
public sealed record Transfer(string Reference, decimal Amount);

public sealed class Account
{
    private readonly Dictionary<string, decimal> _booked = [];

    public decimal Balance => _booked.Values.[[Sum]]();

    public void Book(Transfer t)
    {
        if (_booked.TryGetValue(t.[[Reference]], out var known))
        {
            if (known [[!=]] t.Amount) throw new InvalidOperationException($"{t.Reference} was booked with another amount.");
            [[return]];
        }
        _booked.Add(t.Reference, t.Amount);
    }
}`,
    hints: ['the balance follows from the bookings.', 'what makes it recognizable?', 'the same number with another content: something is wrong.', 'known and equal: nothing to do.'],
    after: 'The reference comes from the business, so the model itself can recognize repetitions. The exception isn’t about a duplicate but about a contradiction.'
  },
  {
    kind: 'sort', title: 'Which net catches it?',
    task: 'You have an inbox and a unique key for the number of the incident. Who catches it?',
    groups: [['in', 'the inbox'], ['key', 'the key in the business'], ['none', 'neither of them']],
    items: [
      ['The relay sends the same message again after a power cut', 'in', 'Same id.'],
      ['An old program sends the same news once more, with a new id', 'key', 'For the inbox it is a new message.'],
      ['A message is lost, because somebody emptied the table by hand', 'none', 'Nobody notices what is missing. For that you compare both sides.'],
      ['The number of the incident is mistyped', 'none', 'It looks like a new incident.'],
      ['Two copies arrive in the same millisecond', 'in', 'The key of the inbox lets only one of them through.']],
    after: 'Two nets catch more than one, and still not everything.'
  },
  {
    kind: 'spot', title: 'A gap between two saves',
    task: 'A receiver books points for customers and has an inbox. Still, after a crash, points can be <b>missing</b>. Tap the <b>one</b> line that makes it possible.',
    code: `
public sealed class PointsReceiver(HashSet<Guid> inbox, Dictionary<string, int> points, Action saveInbox, Action savePoints)
{
    public void Handle(Guid messageId, string customer, int amount)
    {
        if (!inbox.Add(messageId)) return;
        saveInbox();
        points[customer] = points.GetValueOrDefault(customer) + amount;
        savePoints();
    }
}`,
    flaws: [['saveInbox();', 'If the power fails right after this line, the inbox knows the message and the points were never booked. When it arrives again, it is ignored.']],
    fine: [['inbox.Add(messageId)', 'A known message is left alone. This is what the inbox is for.'], ['points.GetValueOrDefault', 'The work itself is right.'], ['savePoints();', 'It saves the points. It only comes too late, because the note about them has already been saved.']],
    after: 'The note and the effect belong in one transaction: both, or neither.'
  },
  {
    kind: 'write', title: 'Twice is normal',
    task: 'A blood bank receives messages about donations. Write <code>public sealed class DonationCounter</code> with <code>Handle(Guid messageId)</code>. Each message counts once, no matter how often it arrives. A repeated message is no error: it is simply ignored. Others can read <code>Donations</code>, an <code>int</code>.',
    start: `public sealed class DonationCounter
{
    private readonly HashSet<Guid> _seen = [];

}
`,
    checks: [
      ['others can only read <code>Donations</code>', /public int Donations(\{get;private set;\}|=>_seen\.Count;)/, 'write <code>public int Donations { get; private set; }</code>'],
      ['<code>Handle</code> takes the id of the message', /public void Handle\(Guid messageId\)/, 'write <code>public void Handle(Guid messageId)</code>'],
      ['the id is remembered', /_seen\.Add\(messageId\)/, '<code>_seen.Add(messageId)</code> returns false if the id is already there. You can use this directly in an <code>if</code>.'],
      ['each message counts once', /(if\(!_seen\.Add\(messageId\)\)\{?return;\}?Donations(\+\+|\+=1)|if\(_seen\.Add\(messageId\)\)\{?Donations(\+\+|\+=1)|if\(_seen\.Contains\(messageId\)\)\{?return;[\s\S]*Donations(\+\+|\+=1)|=>_seen\.Count;)/, 'count only when the id is new: <code>if (!_seen.Add(messageId)) return;</code> and then <code>Donations++;</code>'],
      ['a repeated message isn’t an error', /^(?![\s\S]*throw )[\s\S]*Handle/, 'remove the exception. Whoever sent the message twice did nothing wrong.']],
    solution: `
public sealed class DonationCounter
{
    private readonly HashSet<Guid> _seen = [];
    public int Donations { get; private set; }

    public void Handle(Guid messageId)
    {
        if (!_seen.Add(messageId)) return;
        Donations++;
    }
}`,
    after: 'In a real program, the list of ids is a table, and it is saved together with the number in one transaction.'
  },
  {
    kind: 'judge', title: 'How long do you remember?',
    task: 'The inbox of a power supplier gets two million messages a day. The table with the ids grows and grows. A colleague wants to delete everything older than 7 days. Do you agree?',
    options: [
      ['Yes, after 7 days', 'Repeats usually come within minutes. A table with 14 million rows is easy to handle, one with billions isn’t.', 'If somebody replays last month’s messages after a failure, all of them count as new.'],
      ['Keep them, but make it harmless', 'If the work itself can be repeated safely, for example “set the meter to 512” instead of “add 12”, no list has to be complete.', 'Not each kind of work can be put like this. And changing it is more work than deleting rows.']],
    look: ['You asked how old a repeat can become in the worst case.', 'You thought of repairs and replays, not only of the network.', 'You looked for work that is harmless by design.'],
    twist: ['You learn that the sender keeps its messages for 14 days and can send all of them again.', 'Now there is a number to work with: 7 days are too short. Keep the ids for longer than the sender can repeat, for example 21 days, and write down why.'],
    after: 'The time limit isn’t a technical detail. It follows from a promise of the sender.'
  }
];
