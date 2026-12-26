/* Practice steps: Anti-corruption layer. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'A leak in the layer',
    task: 'An old system sends readings of water tanks. The layer should translate. <b>Two</b> lines let something wrong or foreign through. Tap them.',
    code: `
public sealed record LegacyTank(string TK_NR, double LVL_CM, int ST_CD);

public enum TankState { Open, Closed }
public sealed record TankLevel(string Tank, decimal Meters, TankState State, int LegacyStatus);

public static class TankTranslator
{
    public static TankLevel Translate(LegacyTank row)
    {
        var state = row.ST_CD switch
        {
            1 => TankState.Open,
            2 => TankState.Closed,
            _ => TankState.Open
        };
        return new TankLevel(row.TK_NR.Trim(), (decimal)row.LVL_CM / 100, state, row.ST_CD);
    }
}`,
    flaws: [['_ => TankState.Open', 'An unknown code becomes “open”. The layer has invented a fact, and nobody will ever see that it was a guess.'], ['int LegacyStatus)', 'The code of the old system travels into our model. Soon somebody writes <code>if (LegacyStatus == 7)</code>.']],
    fine: [['record LegacyTank', 'These names are ugly and in the right place. The layer has to know the foreign words.'], ['LVL_CM / 100', 'Centimeters become meters. This is the work of the layer.'], ['1 => TankState.Open', 'A known code with a known meaning.']],
    after: 'For an unknown code, throw an exception or add a state <code>Unknown</code>. Which one is better depends on who has to react.'
  },
  {
    kind: 'judge', title: 'It makes no sense',
    task: 'Each night, 50,000 measurements arrive from an old system. The layer finds 12 with a date in the future. What should it do with them?',
    options: [
      ['Refuse the whole delivery', 'If the clock is wrong for 12, who says that the others are right? A loud stop is honest and gets attention.', 'In the morning, nobody has any data. After the third time, somebody switches the check off.'],
      ['Take 49,988 and put 12 aside', 'The good data arrives, and the 12 wait in a list with a reason. Somebody can look at them during the day.', 'Lists that nobody reads grow. Without a person and a limit, the 12 become 4,000.']],
    look: ['In no case did you correct the date silently.', 'You said who gets to know about it.', 'You asked what the data is used for.'],
    twist: ['You learn that the measurements control the dose of chlorine in drinking water for the next day.', 'Now a wrong picture is dangerous, and so is no picture. Probably neither answer is enough: put the 12 aside, <em>and</em> stop the automatic control for the tanks concerned until a person has looked.'],
    after: 'The layer may refuse or put aside. It may not guess.'
  }
];
