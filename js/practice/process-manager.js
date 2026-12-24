/* Practice steps: Process managers and sagas. The format is described in js/practice.js. */
DDD.practice['process-manager'] = [
  {
    kind: 'sort', title: 'Policy or process?',
    task: 'Is one sentence without a memory enough, or do you need a process with a state?',
    groups: [['pol', 'policy'], ['pro', 'process manager']],
    items: [
      ['Whenever a flood is detected, open a case', 'pol', 'One event, one reaction.'],
      ['If nobody has paid after 7 days, cancel the order', 'pro', 'Somebody has to remember when it began.'],
      ['Ship when the payment <b>and</b> the approval have arrived, in any order', 'pro', 'It has to remember the first one until the second one comes.'],
      ['Whenever somebody moves, change the delivery address', 'pol', 'No waiting, no memory.'],
      ['Book the flight, then the hotel. If there is no hotel, cancel the flight', 'pro', 'Several steps with a way back: a saga.']],
    after: 'The words “if not”, “and” and “after 7 days” are good signs for a process.'
  },
  {
    kind: 'gaps', title: 'Two signatures',
    task: 'A payment is released when two people have signed, in any order. After 48 hours it expires. Complete it.',
    code: `
public sealed class Release(DateTimeOffset requestedAt)
{
    private readonly HashSet<string> _signedBy = [];
    public DateTimeOffset? ReleasedAt { get; private set; }
    public bool Expired { get; private set; }

    public void Signed(string person, DateTimeOffset at)
    {
        if (Expired || ReleasedAt [[is not null]]) return;
        _signedBy.[[Add]](person);                      // twice the same person counts once
        if (_signedBy.Count == [[2]]) ReleasedAt = at;
    }

    public void LookAtTheClock(DateTimeOffset now)
    {
        if (ReleasedAt is null && now > requestedAt + TimeSpan.FromHours([[48]])) Expired = true;
    }
}`,
    hints: ['if it is already released, nothing changes.', 'a set knows no duplicates.', 'the four-eyes principle.', 'how long do we wait?'],
    after: 'The <code>HashSet</code> does two things at once: the same message twice is harmless, and nobody can sign twice.'
  },
  {
    kind: 'order', title: 'One tick of the timer',
    task: 'Put in order what happens once a minute.',
    items: [
      ['Load all processes that aren’t done yet', 'The old ones are of no interest.'],
      ['Let each one look at the clock', 'Here they are. Is somebody late?'],
      ['The process remembers “already reminded”', 'It is too late. What must not happen a second time?'],
      ['A message about the reminder is put into the outbox', 'It is remembered. Who carries it out?'],
      ['Save both together', 'Two changes, and between them the power could fail.'],
      ['The relay sends the message', 'Only now does something leave the house.']],
    after: 'If two servers tick at the same moment, the version of the process makes one of the two saves fail. So there is one reminder.'
  }
];
