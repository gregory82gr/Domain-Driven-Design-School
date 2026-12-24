/* Practice steps: Event sourcing. The format is described in js/practice.js. */
DDD.practice['event-sourcing'] = [
  {
    kind: 'sort', title: 'Three things with events',
    task: 'What is the sentence about?',
    groups: [['es', 'event sourcing'], ['msg', 'messages to others'], ['aud', 'audit trail']],
    items: [
      ['We load the account by adding up all its bookings', 'es', 'The events are the storage.'],
      ['Compliance learns that a cause was established', 'msg', 'News for another context.'],
      ['Next to the table there is a list for the auditor', 'aud', 'The table is still the truth.'],
      ['We build the list of open cases from scratch', 'es', 'A projection, created again from the events.'],
      ['If the log and the table differ, the table is right', 'aud', 'With event sourcing, there is nothing it could differ from.']],
    after: 'The test question: “If you deleted the current state, could you calculate it again?” Only then is it event sourcing.'
  },
  {
    kind: 'gaps', title: 'The oldest example in the world',
    task: 'An account whose balance is never stored. Complete it.',
    code: `
public abstract record AccountEvent;
public sealed record PaidIn(decimal Amount) : AccountEvent;
public sealed record PaidOut(decimal Amount) : AccountEvent;

public sealed class SourcedAccount
{
    private readonly List<AccountEvent> _events = [];
    public decimal Balance { get; private set; }

    public static SourcedAccount [[Replay]](IEnumerable<AccountEvent> history)
    {
        var account = new SourcedAccount();
        foreach (var e in history) account.[[Apply]](e);
        return account;
    }

    public void PayOut(decimal amount)
    {
        if (amount > Balance) [[throw]] new InvalidOperationException("Not enough money.");
        var e = new PaidOut(amount);
        Apply(e);
        _events.Add(e);
    }

    private void Apply(AccountEvent e) => Balance += e switch
    {
        PaidIn i => i.Amount,
        PaidOut o => [[-]]o.Amount,
        _ => 0
    };
}`,
    hints: ['play everything again.', 'what is done with each old event?', 'the rule is checked before something happens.', 'the money leaves.'],
    after: 'The rule is in <code>PayOut</code> and not in <code>Apply</code>. If the bank introduces a stricter limit tomorrow, old withdrawals must still be loaded.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'How warm was it at nine? Write <code>public static class History</code> with <code>public static decimal? ValueAt(IEnumerable&lt;Measured&gt; events, DateTimeOffset moment)</code>. It returns the value of the last event that is not later than <code>moment</code>, or <code>null</code> if there is none. The events are already sorted.',
    start: `public sealed record Measured(decimal Value, DateTimeOffset At);

`,
    checks: [
      ['the method in a static class', /public static class History\{.*public static decimal\?ValueAt\(IEnumerable<Measured>events,DateTimeOffset moment\)/s, '<code>public static decimal? ValueAt(IEnumerable&lt;Measured&gt; events, DateTimeOffset moment)</code>'],
      ['only events up to this moment', /\.At<=moment|moment>=\w+\.At|\.At>moment/, '<code>e.At &lt;= moment</code>'],
      ['the last one of them', /LastOrDefault\(|foreach/, '<code>events.LastOrDefault(e => e.At &lt;= moment)</code>'],
      ['null if there is none', /\?\.Value|null/, '<code>?.Value</code>']],
    solution: `
public sealed record Measured(decimal Value, DateTimeOffset At);

public static class History
{
    public static decimal? ValueAt(IEnumerable<Measured> events, DateTimeOffset moment) =>
        events.LastOrDefault(e => e.At <= moment)?.Value;
}`,
    after: 'You have just answered a question about the past that nobody had thought of when the data was stored. That is the real strength of a history.'
  }
];
