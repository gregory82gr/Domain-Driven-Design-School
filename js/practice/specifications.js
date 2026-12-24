/* Practice steps: Specifications. The format is described in js/practice.js. */
DDD.practice.specifications = [
  {
    kind: 'sort', title: 'Ask, forbid or react?',
    task: 'Three kinds of rules. Which one is it?',
    groups: [['spec', 'specification (asks)'], ['inv', 'invariant (forbids)'], ['pol', 'policy (reacts)']],
    items: [
      ['A loan is <em>risky</em> if it is above 80% of the value of the house', 'spec', 'A risky loan may exist. We want to recognize it.'],
      ['The sum of all parts of a loan is the total amount', 'inv', 'Anything else would be a wrong loan.'],
      ['Whenever a payment is 10 days late, a letter is sent', 'pol', '“Whenever … then”.'],
      ['A customer counts as <em>active</em> with a purchase in the last year', 'spec', 'A question about a customer, used in many places.'],
      ['An account of a child is never overdrawn', 'inv', '“Never” is the signal word.']],
    after: 'If you are not sure, ask: what happens if the answer is no?'
  },
  {
    kind: 'gaps', title: 'Combine two conditions',
    task: 'In memory, combining is easy. Complete the two operations.',
    code: `
public abstract class Spec<T>
{
    public abstract bool IsMetBy(T item);

    public Spec<T> And(Spec<T> other) => new Combined<T>(x => IsMetBy(x) [[&&]] other.IsMetBy(x));
    public Spec<T> Not() => new Combined<T>(x => [[!]]IsMetBy(x));
}

public sealed class Combined<T>(Func<T, [[bool]]> condition) : Spec<T>
{
    public override bool IsMetBy(T item) => [[condition]](item);
}

public sealed class LongerThan(int length) : Spec<string>
{
    public override bool IsMetBy(string item) => item.Length > length;
}`,
    hints: ['both must be true.', 'the opposite.', 'a condition answers yes or no.', 'just call the function that was given.'],
    after: '<code>new LongerThan(3).And(new LongerThan(8).Not())</code> reads: longer than 3, but not longer than 8.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'An alarm is <em>stale</em> if nobody has acknowledged it and it was raised more than 24 hours ago. Write <code>public sealed class StaleAlarm(DateTimeOffset now)</code> with <code>public bool IsMetBy(Alarm alarm)</code>.',
    start: `public record Alarm(string Tag, DateTimeOffset RaisedAt, bool IsAcknowledged);

`,
    checks: [
      ['the time comes in from outside', /public sealed class StaleAlarm\(DateTimeOffset now\)/, '<code>public sealed class StaleAlarm(DateTimeOffset now)</code>'],
      ['it answers for one alarm', /public bool IsMetBy\(Alarm alarm\)/, '<code>public bool IsMetBy(Alarm alarm)</code>'],
      ['an acknowledged alarm isn’t stale', /(!alarm\.IsAcknowledged|alarm\.IsAcknowledged==false|if\(alarm\.IsAcknowledged\)return false)/, 'the alarm is <b>not</b> acknowledged: <code>!alarm.IsAcknowledged</code>'],
      ['more than 24 hours', /(alarm\.RaisedAt<now\.Add(Hours\(-24\)|Days\(-1\))|now-alarm\.RaisedAt>TimeSpan\.From(Hours\(24\)|Days\(1\)))/, '<code>now - alarm.RaisedAt &gt; TimeSpan.FromHours(24)</code>']],
    solution: `
public record Alarm(string Tag, DateTimeOffset RaisedAt, bool IsAcknowledged);

public sealed class StaleAlarm(DateTimeOffset now)
{
    public bool IsMetBy(Alarm alarm) =>
        !alarm.IsAcknowledged && now - alarm.RaisedAt > TimeSpan.FromHours(24);
}`,
    after: 'Is an alarm stale after exactly 24 hours? Your code says no. Did an operator say so too?'
  }
];
