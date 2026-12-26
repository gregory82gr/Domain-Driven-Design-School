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
  },
  {
    kind: 'spot', title: 'Almost a value object',
    task: 'Somebody has written a value object for a percentage between 0 and 100. It compiles. <b>Two</b> lines allow a percentage that breaks its own rule, or that changes later. Tap them.',
    code: `
public sealed record Percentage
{
    public decimal Value { get; set; }

    private Percentage(decimal value) => Value = value;

    public static Percentage Of(decimal value)
    {
        if (value is < 0 or > 100) throw new ArgumentOutOfRangeException(nameof(value));
        return new Percentage(value);
    }

    public static readonly Percentage None = new(0);

    public Percentage Plus(Percentage other) => new(Value + other.Value);
}`,
    flaws: [['get; set;', 'After the check, everybody can still write −5 into it. With <code>get;</code> alone, the promise holds for its whole life.'], ['Percentage Plus', '60 plus 60 gives 120. The method uses the private constructor and goes around the check. It should call <code>Of</code>.']],
    fine: [['new Percentage(value)', 'The check stands directly above. This is the front door.'], ['private Percentage(decimal value)', 'It is private on purpose, so that others have to use <code>Of</code>. But look at who else inside the class uses it.'], ['Percentage None', 'Zero is a valid percentage, and a constant with a name is easy to read.']],
    after: 'If the check stands in the constructor itself, no method can forget it. Then the second mistake can’t happen at all.'
  },
  {
    kind: 'judge', title: 'How many types are enough?',
    task: 'In a program for a swimming school, a course has a name, a price, a maximum number of children, and a minimum age. A colleague wants four value objects. Another one wants none. What do you do?',
    options: [
      ['Only where a rule or a mix-up is possible', 'A price needs a currency and rounding. Number and age are both whole numbers and can easily be swapped in a call. The name has no rule.', 'The line isn’t sharp. You will have to discuss it again for each new field.'],
      ['Begin with none, add them when it hurts', 'Four fields in a small program are easy to overlook. A type that protects nothing only makes reading longer.', 'It hurts for the first time when two numbers are swapped in production. The compiler could have said it for free.']],
    look: ['You gave a reason for each field and not one for all of them.', 'You asked which mistake the type would prevent.', 'You looked at how many places use the value.'],
    twist: ['A child of 12 was booked into the course with “at most 4 children”. Somebody had swapped the two numbers in the import.', 'This is precisely the mistake that two small types prevent. For these two, the question has been answered. For the name, nothing has changed.'],
    after: 'Ask for each value: what could go wrong if it is only a <code>string</code> or an <code>int</code>?'
  }
];
