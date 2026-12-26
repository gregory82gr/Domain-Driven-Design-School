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
  },
  {
    kind: 'spot', title: 'Half an order',
    task: 'A pizza order must have an address and at least one pizza from its first moment. The code compiles. <b>One</b> line gives out an order that isn’t complete. Tap it.',
    code: `
public sealed class PizzaOrder
{
    private readonly List<string> _pizzas;
    public string Address { get; private set; }
    public int Count => _pizzas.Count;

    private PizzaOrder(string address, IEnumerable<string> pizzas)
    {
        Address = address;
        _pizzas = [.. pizzas];
    }

    public static PizzaOrder ByPhone(string address, params string[] pizzas)
    {
        if (string.IsNullOrWhiteSpace(address)) throw new ArgumentException("Where to?");
        if (pizzas.Length == 0) throw new ArgumentException("An order needs a pizza.");
        return new PizzaOrder(address, pizzas);
    }

    public static PizzaOrder Draft() => new("", []);
}`,
    flaws: [['PizzaOrder Draft', 'It goes around both checks. Every method that gets an order must now ask if it is a real one. If the business knows drafts, a draft is a type of its own.']],
    fine: [['return new PizzaOrder(address, pizzas)', 'Both checks stand above. This order is complete.'], ['private PizzaOrder(', 'Private, so that nobody outside can go around the factory methods.'], ['static PizzaOrder ByPhone', 'A name from the language of the business. Good.']],
    after: 'The compiler can’t say it, but the word “Draft” does: something here isn’t finished.'
  },
  {
    kind: 'judge', title: 'Old data, new rule',
    task: 'Since today, each contract of a gym needs an emergency contact. 8,000 old contracts have none. The factory method for new contracts checks it. What happens when an old one is loaded?',
    options: [
      ['Load it as it is', 'The old contract was valid when it was made. Creating and loading are different things, and the past doesn’t become wrong.', 'From now on, a contract in the program may have no contact. Whoever needs the number has to think of this case.'],
      ['Clean up the data first', 'After a letter to 8,000 members, the rule holds for all, and the code needs no exception.', 'Many won’t answer. Until then, you can’t switch the rule on, or you invent contacts called “unknown”.']],
    look: ['You separated creating from loading.', 'You didn’t propose an invented value.', 'You showed the gap somewhere, so that people can close it.'],
    twist: ['A trainer needs the number in an emergency, and the field is empty.', 'The gap was allowed in the data, and in practice it is dangerous. So the model should say it openly: <code>EmergencyContact?</code>, a list for the reception, and the question at the next visit. Old data stays loadable, and the gap gets smaller.'],
    after: 'A new rule has a date. Say what it means for everything before.'
  }
];
