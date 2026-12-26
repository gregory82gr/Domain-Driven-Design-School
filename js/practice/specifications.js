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
  },
  {
    kind: 'spot', title: 'Two truths about “urgent”',
    task: 'In a hospital workshop, a repair is urgent if the device is in use on a ward and has waited for more than 4 hours. <b>One</b> line says something else. Tap it.',
    code: `
public sealed record Repair(bool OnWard, DateTimeOffset ReportedAt);

public sealed class UrgentRepair(DateTimeOffset now)
{
    public bool IsMetBy(Repair r) => r.OnWard && now - r.ReportedAt > TimeSpan.FromHours(4);
}

public static class Board
{
    public static int CountUrgent(IEnumerable<Repair> all, DateTimeOffset now) =>
        all.Count(new UrgentRepair(now).IsMetBy);

    public static IEnumerable<Repair> UrgentFirst(IEnumerable<Repair> all, DateTimeOffset now) =>
        all.OrderByDescending(r => r.OnWard && now - r.ReportedAt >= TimeSpan.FromHours(3));
}`,
    flaws: [['OrderByDescending', 'The list has its own idea of urgent: 3 hours instead of 4. The counter says 5, and 7 are marked at the top.']],
    fine: [['IsMetBy(Repair r) =>', 'This is the definition, and it says what the workshop says.'], ['all.Count(new UrgentRepair', 'The counter uses the named condition. This is how it should be.']],
    after: 'With <code>OrderByDescending(new UrgentRepair(now).IsMetBy)</code>, both agree, today and after the next change.'
  },
  {
    kind: 'judge', title: 'A class for one condition?',
    task: 'In a program for a marina, “may leave the harbor” means: fees paid, wind below 7, and radio tested. It is used in one method. A colleague wants to write a specification <code>MayLeaveHarbor</code>. Do you?',
    options: [
      ['Yes, it has a name', 'The harbor master says the sentence every day. With a class, the rule can be found and tested alone.', 'One use, one class, one more file. A private method with the same name does it as well.'],
      ['No, a method is enough', 'A property <code>MayLeave(wind)</code> on the boat says the same. If a second use comes, you can still take it out.', 'The second use often comes as a copy, because the next developer doesn’t find the method.']],
    look: ['The condition has a name in both cases.', 'You asked about a second use: search, list, combination.', 'You looked at where the wind comes from.'],
    twist: ['The harbor master wants a list each morning: all boats that may leave today.', 'Now the condition checks one boat <em>and</em> searches for many. This is the second use, and for the search the database may have to understand it. The specification begins to pay off.'],
    after: 'The name is the main thing. If it lives in a method or in a class is a question of how often you need it.'
  }
];
