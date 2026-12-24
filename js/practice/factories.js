/* Practice steps: Factories. The format is described in js/practice.js. */
DDD.practice.factories = [
  {
    kind: 'sort', title: 'New, or known already?',
    task: 'Is something <b>created</b> here, or <b>loaded</b>?',
    groups: [['new', 'created'], ['load', 'loaded']],
    items: [
      ['An engineer opens a case', 'new', 'It exists from this moment.'],
      ['The screen shows a case from last year', 'load', 'It was born long ago.'],
      ['The nightly import reads old paper cases into the system for the first time', 'new', 'New for the software. But careful: they happened years ago, and the rules of today may not fit. This needs a factory method of its own.'],
      ['After a restart, the program continues with the open floods', 'load', 'The floods never stopped existing.']],
    after: 'The import shows why names are useful: <code>Open</code> and <code>ImportFromArchive</code> can have different rules.'
  },
  {
    kind: 'gaps', title: 'Complete, or not at all',
    task: 'A rental contract is created with a name from the language of the business. Complete it.',
    code: `
public sealed class RentalContract
{
    [[private]] RentalContract(string customer, DateOnly from, DateOnly to) =>
        (Customer, From, To) = (customer, from, to);

    public string Customer { get; }
    public DateOnly From { get; }
    public DateOnly To { get; }

    public [[static]] RentalContract Sign(string customer, DateOnly from, DateOnly to)
    {
        if (string.IsNullOrWhiteSpace(customer)) throw new ArgumentException("Who signs?");
        if (to [[<]] from) throw new ArgumentException("The contract ends before it begins.");
        return [[new]] RentalContract(customer, from, to);
    }
}`,
    hints: ['nobody else may use this constructor.', 'the method is called before an object exists.', 'when is the period wrong?', 'all checks are done.'],
    after: 'A contract is signed, not “created”. Whoever reads <code>RentalContract.Sign(…)</code> knows what happened.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'Temperatures come in °C or in kelvin. Write <code>public sealed record Temperature</code> with a private constructor, a property <code>public decimal Kelvin { get; }</code>, and two static methods: <code>FromKelvin(decimal value)</code> and <code>FromCelsius(decimal value)</code>, which adds 273.15. Nothing is colder than 0 K: throw an <code>ArgumentOutOfRangeException</code> in the constructor.',
    start: `public sealed record Temperature
{
    public decimal Kelvin { get; }

}
`,
    checks: [
      ['the constructor is private', /private Temperature\(decimal \w+\)/, '<code>private Temperature(decimal kelvin)</code>'],
      ['the constructor refuses values below 0', /private Temperature\(decimal (\w+)\)[\s\S]*?(\1<0|ThrowIfNegative\(\1\))/, '<code>ArgumentOutOfRangeException.ThrowIfNegative(kelvin);</code>'],
      ['<code>FromKelvin</code> creates it directly', /public static Temperature FromKelvin\(decimal value\)(=>|\{return )new(?: Temperature)?\(value\)/, '<code>public static Temperature FromKelvin(decimal value) => new(value);</code>'],
      ['<code>FromCelsius</code> converts', /public static Temperature FromCelsius\(decimal value\)(=>|\{return )new(?: Temperature)?\((value\+273\.15m|273\.15m\+value)\)/, '<code>public static Temperature FromCelsius(decimal value) => new(value + 273.15m);</code>']],
    solution: `
public sealed record Temperature
{
    public decimal Kelvin { get; }

    private Temperature(decimal kelvin)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(kelvin);
        Kelvin = kelvin;
    }

    public static Temperature FromKelvin(decimal value) => new(value);
    public static Temperature FromCelsius(decimal value) => new(value + 273.15m);
}`,
    after: 'Nobody can write <code>new Temperature(330)</code> any more. They have to say whether they mean K or °C.'
  }
];
