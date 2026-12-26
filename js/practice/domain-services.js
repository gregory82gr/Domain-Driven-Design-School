/* Practice steps: Domain services. The format is described in js/practice.js. */
DDD.practice['domain-services'] = [
  {
    kind: 'sort', title: 'Which kind of service?',
    task: 'All these classes have “service” in their old names. What are they really?',
    groups: [['dom', 'domain service'], ['app', 'application service'], ['inf', 'infrastructure']],
    items: [
      ['Decides if two transfers are part of the same fraud pattern', 'dom', 'Specialists have rules for it, and no single transfer can know.'],
      ['Sends a text message', 'inf', 'It talks to the outside world.'],
      ['Receives a request, loads an account, asks it to block the card, saves', 'app', 'The steps of a use case.'],
      ['Calculates the exchange with a rate and a margin that depends on the customer', 'dom', 'A rule between rate, amount and customer.'],
      ['Reads a file with exchange rates', 'inf', 'Where the rates come from is technology.']],
    after: 'You could give all of them better names, without the word “service”.'
  },
  {
    kind: 'sort', title: 'Can it go home?',
    task: 'These methods stand in a service. Could each one move into one of its parameters without that object needing anything new?',
    groups: [['home', 'move it home'], ['stay', 'stays a service']],
    items: [
      ['<code>bool IsOverdue(Loan loan, DateOnly today)</code>', 'home', 'The loan knows its due date: <code>loan.IsOverdue(today)</code>.'],
      ['<code>Route Best(Truck t, IReadOnlyList&lt;Stop&gt; stops, RoadMap map)</code>', 'stay', 'Truck, stops and map are equal partners. None of them owns the rule.'],
      ['<code>decimal Total(Order order)</code>', 'home', 'The order has all its lines.'],
      ['<code>bool SameIncident(Flood a, Flood b)</code>', 'stay', 'It would be possible in <code>Flood</code>. But the rule is about the pair, and it often grows and then needs more.']],
    after: 'The last one can be discussed. If the rule stays a one-liner, <code>a.OverlapsWith(b)</code> is just as good.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'Two floods belong to the same incident if they are on the same unit and the second begins at most 30 minutes after the first has ended. Write <code>public static class IncidentMatching</code> with <code>public static bool SameIncident(Flood first, Flood second)</code>. The record <code>Flood</code> is given.',
    start: `public record Flood(int UnitId, DateTimeOffset Began, DateTimeOffset Ended);

`,
    checks: [
      ['a static class without state', /public static class IncidentMatching/, '<code>public static class IncidentMatching { … }</code>'],
      ['the method takes two floods', /public static bool SameIncident\(Flood first,Flood second\)/, '<code>public static bool SameIncident(Flood first, Flood second)</code>'],
      ['it compares the units', /(first\.UnitId==second\.UnitId|second\.UnitId==first\.UnitId|first\.UnitId!=second\.UnitId)/, 'compare <code>first.UnitId</code> with <code>second.UnitId</code>.'],
      ['it compares the time between them with 30 minutes', /(second\.Began-first\.Ended<=TimeSpan\.FromMinutes\(30\)|second\.Began<=first\.Ended\.AddMinutes\(30\)|second\.Began<=first\.Ended\+TimeSpan\.FromMinutes\(30\))/, '<code>second.Began - first.Ended &lt;= TimeSpan.FromMinutes(30)</code>']],
    solution: `
public record Flood(int UnitId, DateTimeOffset Began, DateTimeOffset Ended);

public static class IncidentMatching
{
    public static bool SameIncident(Flood first, Flood second) =>
        first.UnitId == second.UnitId
        && second.Began - first.Ended <= TimeSpan.FromMinutes(30);
}`,
    after: 'What if the caller swaps the two floods? The difference becomes negative and the answer is always yes. Would you sort them, or refuse?'
  },
  {
    kind: 'spot', title: 'A service that does too much',
    task: 'A domain service calculates if two people can be a pair in a dance class. <b>Two</b> lines don’t belong in a domain service. Tap them.',
    code: `
public sealed class Dancer(Guid id, int level)
{
    public Guid Id { get; } = id;
    public int Level { get; } = level;
    public Guid? PartnerId { get; set; }
}

public interface IDancers { Dancer Find(Guid id); }

public sealed class PairMatching(IDancers dancers)
{
    public bool CanDanceTogether(Dancer a, Guid otherId)
    {
        var b = dancers.Find(otherId);
        if (a.Id == b.Id) return false;
        if (Math.Abs(a.Level - b.Level) > 1) return false;
        a.PartnerId = b.Id;
        return true;
    }
}`,
    flaws: [['dancers.Find(otherId)', 'Loading is the work of the application service. The domain service should get both dancers and only decide.'], ['a.PartnerId = b.Id', 'The method asks “can they?” and quietly changes one of them. The dancer should do this through a method of its own.']],
    fine: [['Math.Abs(a.Level', 'This is the rule. It needs two dancers and belongs to neither of them alone.'], ['a.Id == b.Id', 'Nobody dances with themselves. Part of the rule.'], ['Guid? PartnerId { get; set; }', 'An open setter is no good idea, but it isn’t in the service. It made the mistake below possible.']],
    after: 'Without the two lines, the class has no constructor parameter and no state left: <code>static bool CanDanceTogether(Dancer a, Dancer b)</code>.'
  },
  {
    kind: 'judge', title: 'Where does the price come from?',
    task: 'A company rents tents. The price depends on the tent, the season, and how many the customer has rented this year. Where do you put the calculation?',
    options: [
      ['A domain service <code>Pricing</code>', 'The rule needs three things, and none of them is its natural home. The class has a name that the sales people use.', 'It attracts more: discounts, vouchers, taxes. Without care, all rules move there, and the tent knows only its color.'],
      ['Into <code>Rental</code>, with parameters', 'The rental is what costs something. It gets season and number and knows its price from then on.', 'The rental has to know rules about seasons and loyal customers that have nothing to do with it.']],
    look: ['You first looked for an object that could do it.', 'You separated calculating the price from storing it.', 'You kept loading from the database out of both answers.'],
    twist: ['The website should show a price before anybody rents anything.', 'Now there is no rental yet that could be asked. This speaks for a calculation of its own, whose result the rental later stores as an agreed price.'],
    after: 'A domain service isn’t a second choice. It is only not the first question.'
  }
];
