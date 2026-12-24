/* Practice steps: Value objects. The format is described in js/practice.js. */
DDD.practice['value-objects'] = [
  {
    kind: 'sort', title: 'What can the type promise?',
    task: 'Which checks belong in the value object <code>SignalTag</code>, and which need something outside it?',
    groups: [['type', 'in SignalTag'], ['out', 'somewhere else']],
    items: [
      ['It is not empty', 'type', 'The text alone tells you.'],
      ['The valve exists in the component register', 'out', 'Somebody has to look it up, and the answer can change tomorrow.'],
      ['Small and capital letters mean the same', 'type', 'It is a rule about when two tags are equal.'],
      ['The user may see this signal', 'out', 'It depends on the user and not on the tag.'],
      ['It has at least two parts, separated by dots', 'type', 'It is the form of the value.']],
    after: 'What you hold in your hands is a tag with the right form. Nothing more, and nothing less.'
  },
  {
    kind: 'gaps',
    task: 'A period must end after it starts. Nobody may change it later, and nobody may skip the check. Complete it.',
    code: `
public sealed [[record]] TimeWindow
{
    public DateTimeOffset Start { [[get;|get]] }
    public DateTimeOffset End { get; }

    public TimeWindow(DateTimeOffset start, DateTimeOffset end)
    {
        if (end [[<=]] start) [[throw]] new ArgumentException("A window must end after it starts.");
        Start = start;
        End = end;
    }

    public TimeSpan Length => End [[-]] Start;
}`,
    hints: ['which kind of class compares by value?', 'read only, without <code>init</code>, so that <code>with</code> can\u2019t skip the check.', 'refuse when the end comes before the start, and also when they are equal.', 'which keyword refuses?', 'the length is the end minus the start.'],
    after: 'Try to think of a way to get a wrong window now. There is none.'
  },
  {
    kind: 'write',
    task: 'Write <code>Temperature</code>, a value object in degrees Celsius. Nothing can be colder than \u2212273.15. A caller who has Kelvin uses <code>FromKelvin</code>.',
    start: `public readonly record struct Temperature
{

}
`,
    checks: [
      ['everybody can read <code>Celsius</code>, nobody can set it', /public decimal Celsius\{get;\}/, 'write <code>public decimal Celsius { get; }</code>, without <code>set</code> and without <code>init</code>.'],
      ['the constructor takes the degrees', /public Temperature\(decimal \w+\)/, 'write <code>public Temperature(decimal celsius)</code>.'],
      ['it refuses what is too cold', /public Temperature\(decimal \w+\)[\s\S]*?273\.15[\s\S]*?throw /, 'in the constructor: if the value is below <code>-273.15m</code>, <code>throw new ArgumentOutOfRangeException(...)</code>.'],
      ['<code>FromKelvin</code> creates one', /public static Temperature FromKelvin\(decimal \w+\)/, 'write <code>public static Temperature FromKelvin(decimal kelvin)</code> and return a new Temperature.']],
    solution: `
public readonly record struct Temperature
{
    public decimal Celsius { get; }

    public Temperature(decimal celsius)
    {
        if (celsius < -273.15m)
            throw new ArgumentOutOfRangeException(nameof(celsius), celsius, "Nothing is colder than -273.15 degrees.");
        Celsius = celsius;
    }

    public static Temperature FromKelvin(decimal kelvin) => new(kelvin - 273.15m);
}`,
    after: 'A question for later: its default is 0 degrees. Is that a good value for \u201Cnobody has measured yet\u201D, or should it be a class?'
  }
];
