/* Practice steps: Testing the domain model. The format is described in js/practice.js. */
DDD.practice.testing = [
  {
    kind: 'order', title: 'Given, when, then',
    task: 'Put the lines of this test in order.',
    items: [
      ['<code>public void A_closed_case_takes_no_evidence()</code>', 'First the promise.'],
      ['<code>var theCase = AnOpenCase().WithEvidence();</code>', 'Given: which situation?'],
      ['<code>theCase.CloseWithVerdict("FV-104", "I. Karra", Now);</code>', 'It has to be closed for the promise to matter.'],
      ['<code>var tooLate = () => theCase.AddEvidence(Tag, "late", Now);</code>', 'When: what does somebody try?'],
      ['<code>Assert.Throws&lt;DomainRuleViolation&gt;(tooLate);</code>', 'Then: what must happen?'],
      ['<code>Assert.Single(theCase.Evidence);</code>', 'It refused. Did it really stay as it was?']],
    after: 'The last line is often forgotten. A method that complains <b>and</b> changes something would pass without it.'
  },
  {
    kind: 'sort', title: 'Would the test notice it?',
    task: 'The rule: 10 or more alarms within 10 minutes are a flood. You have only one test: 50 alarms in one minute are a flood. Which mistakes does it notice?',
    groups: [['yes', 'noticed'], ['no', 'not noticed']],
    items: [
      ['<code>&gt;</code> instead of <code>&gt;=</code>', 'no', '50 is far away from the limit.'],
      ['The rule always answers no', 'yes', 'Here it would turn red.'],
      ['The rule always answers yes', 'no', 'There is no test in which the answer should be no.'],
      ['The window is one hour instead of ten minutes', 'no', 'One minute fits into both.'],
      ['Alarms are counted only up to 5', 'yes', 'Then there would never be a flood.']],
    after: 'You need the edges, 9 and 10, and at least one example for “no”.'
  },
  {
    kind: 'gaps', title: 'Always true',
    task: 'What is written as text can be read again. Complete the property for a unit of temperature.',
    code: `
using System.Globalization;

public readonly record struct Celsius(decimal Degrees)
{
    public override string ToString() => Degrees.ToString(CultureInfo.InvariantCulture) + " C";
    public static Celsius Parse(string text) => new(decimal.Parse(text[..^2], CultureInfo.InvariantCulture));
}

public static class CelsiusProperties
{
    public static void What_is_written_can_be_read_again()
    {
        var random = new [[Random]](42);
        for (var i = 0; i < 1000; i++)
        {
            var original = new Celsius(random.Next(-2000, 20000) / 10m);
            var copy = Celsius.[[Parse]](original.[[ToString]]());
            if (copy [[!=]] original) throw new Exception($"Lost: {original}");
        }
    }
}`,
    hints: ['where do the values come from?', 'from text to value.', 'from value to text.', 'when is the promise broken?'],
    after: 'Remove <code>InvariantCulture</code> in one of the two places and run it on a computer with Greek settings. The property finds it at once.'
  },
  {
    kind: 'spot', title: 'Green, and worthless',
    task: 'The rule: a parcel over 30 kg is refused. <b>Two</b> of these four tests would stay green if somebody deleted the rule. Tap their first line.',
    code: `
public sealed class Parcel
{
    public decimal Kg { get; }
    public Parcel(decimal kg)
    {
        if (kg > 30) throw new ArgumentException("Too heavy.");
        Kg = kg;
    }
}

public static class ParcelTests
{
    public static bool Thirty_kilos_are_accepted() => new Parcel(30).Kg == 30;
    public static bool More_than_thirty_is_refused() => Refuses(() => new Parcel(30.1m));
    public static bool Heavy_parcels_work() { try { _ = new Parcel(50); } catch { } return true; }
    public static bool A_hundred_kilos_are_refused() => Refuses(() => new Parcel(100));

    private static bool Refuses(Action act) { try { act(); return false; } catch (ArgumentException) { return true; } }
}`,
    flaws: [['Heavy_parcels_work', 'It catches everything and always says “good”. This test can’t fail.'], ['Thirty_kilos_are_accepted', 'It is a useful test for the edge, but it isn’t the one that protects the refusal. Without the rule, 30 kilos are accepted as well.']],
    fine: [['More_than_thirty_is_refused', 'Directly behind the edge. Without the rule, it turns red.'], ['A_hundred_kilos_are_refused', 'It would notice a deleted rule, though not a wrong limit of 50.'], ['static bool Refuses', 'A helper. If nothing is thrown, it returns false. That is right.']],
    after: 'One of the two is useless, and the other one is good at something else. “Stays green without the rule” is the quickest way to find out what a test really protects.'
  },
  {
    kind: 'judge', title: 'No time for tests',
    task: 'A release is due on Friday. Your team has written a new calculation of overtime pay. There are two days left: either 40 small tests for the rules, or one test that runs the whole way from the page to the database. What do you choose?',
    options: [
      ['Many small tests for the rules', 'Overtime is full of edges: midnight, holidays, breaks. That is where the mistakes are, and each small test names its rule.', 'All rules are right, and on Friday the button isn’t connected.'],
      ['One long way through everything', 'It proves that somebody can really use it. Without this, the best calculation has no effect.', 'It tests one ordinary Tuesday. The holiday that begins at midnight will be found by an employee.']],
    look: ['You thought about where a mistake costs the most.', 'You looked for a mix, such as 15 small ones and one click by hand.', 'You said what remains untested, and to whom.'],
    twist: ['Payroll says: “We compare the first month with the old calculation anyway, for everybody.”', 'This is a very large test, and somebody else has already planned it. It will find wrong amounts, but it won’t explain them. A few small tests for the edges help you to find the reason quickly.'],
    after: 'When time is short, say openly what isn’t tested. That is also a professional answer.'
  }
];
