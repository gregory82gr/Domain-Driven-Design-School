/* Practice steps: Tests that speak the language. The format is described in js/practice.js. */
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
    task: 'The rule: more than 10 alarms within 10 minutes are a flood. You have only one test: 50 alarms in one minute are a flood. Which mistakes does it notice?',
    groups: [['yes', 'noticed'], ['no', 'not noticed']],
    items: [
      ['<code>&gt;=</code> instead of <code>&gt;</code>', 'no', '50 is far away from the limit.'],
      ['The rule always answers no', 'yes', 'Here it would turn red.'],
      ['The rule always answers yes', 'no', 'There is no test in which the answer should be no.'],
      ['The window is one hour instead of ten minutes', 'no', 'One minute fits into both.'],
      ['Alarms are counted only up to 5', 'yes', 'Then there would never be a flood.']],
    after: 'You need the edges, 10 and 11, and at least one example for “no”.'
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
  }
];
