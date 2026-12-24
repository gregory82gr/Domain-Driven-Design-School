/* Practice steps: The anti-corruption layer. The format is described in js/practice.js. */
DDD.practice['anti-corruption-layer'] = [
  {
    kind: 'sort', title: 'Does it belong in the layer?',
    task: 'You connect a bank that sends old text files. Which lines belong in the layer?',
    groups: [['layer', 'in the layer'], ['model', 'in the model']],
    items: [
      ['<code>"D"</code> means debit and <code>"C"</code> means credit', 'layer', 'A code of the other side.'],
      ['An account may not go below its limit', 'model', 'A rule of the business.'],
      ['Amounts arrive in cents without a decimal point', 'layer', 'A question of form.'],
      ['Payments above 10,000 need a second signature', 'model', 'It holds for each payment, wherever it comes from.'],
      ['The date <code>000000</code> means: not known yet', 'layer', 'A trick of the other side. Inside it is called “no date”.']],
    after: 'The test: if you changed banks tomorrow, would the line disappear? Then it belongs in the layer.'
  },
  {
    kind: 'gaps', title: 'Translate the bank',
    task: 'Complete the translator. What it doesn’t know, it refuses.',
    code: `
public enum Direction { In, Out }
public sealed record BankLine(string Code, long Cents);
public sealed record Booking([[Direction]] Direction, decimal Euro);

public static class BankTranslator
{
    public static Booking Translate(BankLine line) => new(
        line.[[Code]] switch
        {
            "C" => Direction.In,
            "D" => Direction.Out,
            _ => [[throw]] new FormatException($"Unknown code '{line.Code}'")
        },
        line.Cents / [[100m]]);
}`,
    hints: ['our own word for it.', 'which field of the other side?', 'never guess.', 'from cents to euros, without losing something.'],
    after: 'With <code>/ 100</code> instead of <code>/ 100m</code>, 1,999 cents would become 19 euros. The translator is the place to test that.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'The weather service sends <code>TempF</code> in Fahrenheit, and <code>-9999</code> means “no reading”. Write <code>public static class WeatherTranslator</code> with <code>public static decimal? Celsius(WeatherRow row)</code>: <code>null</code> for no reading, otherwise <code>(F - 32) * 5 / 9</code>.',
    start: `public sealed record WeatherRow(decimal TempF);

`,
    checks: [
      ['a static class with the method', /public static class WeatherTranslator\{.*public static decimal\?Celsius\(WeatherRow row\)/s, '<code>public static decimal? Celsius(WeatherRow row)</code> inside the class'],
      ['-9999 becomes null', /-9999m?[\s\S]*null|null[\s\S]*-9999/, '<code>row.TempF == -9999 ? null : …</code>'],
      ['the conversion', /\(row\.TempF-32m?\)\*5m?\/9m?/, '<code>(row.TempF - 32) * 5 / 9</code>']],
    solution: `
public sealed record WeatherRow(decimal TempF);

public static class WeatherTranslator
{
    private const decimal NoReading = -9999;

    public static decimal? Celsius(WeatherRow row) =>
        row.TempF == NoReading ? null : (row.TempF - 32) * 5 / 9;
}`,
    after: 'Without the first check, a missing reading would become about -5,573 degrees. At least that would be noticed. With <code>-1</code> as a code, it might not.'
  }
];
