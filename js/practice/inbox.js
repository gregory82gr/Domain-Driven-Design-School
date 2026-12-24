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
  }
];
