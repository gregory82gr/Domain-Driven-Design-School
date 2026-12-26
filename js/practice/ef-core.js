/* Practice steps: Persistence with EF Core. The format is described in js/practice.js. */
DDD.practice['ef-core'] = [
  {
    kind: 'sort', title: 'How is it mapped?',
    task: 'You store the aggregate <code>Order</code>. Choose the mapping.',
    groups: [['conv', 'conversion'], ['own', 'owned'], ['id', 'only the id'], ['ign', 'ignore']],
    items: [
      ['<code>Email ContactEmail</code>, a type with one text', 'conv', 'One value, one column.'],
      ['<code>IReadOnlyList&lt;OrderLine&gt; Lines</code>', 'own', 'The lines live and die with the order.'],
      ['The customer who ordered', 'id', 'Another aggregate.'],
      ['<code>decimal Total</code>, the sum of the lines', 'ign', 'The model calculates it.'],
      ['<code>Address ShipTo</code> with street, city and country', 'own', 'Several values without an identity. <code>OwnsOne</code> or <code>ComplexProperty</code>.']],
    after: 'If you often have to search for large totals, storing them can be worth it. Then it is a decision for speed, and somebody has to keep it correct.'
  },
  {
    kind: 'gaps', title: 'Two directions',
    task: 'Store a <code>Temperature</code> as a number in kelvin. Complete the mapping.',
    code: `
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

public readonly record struct Temperature(decimal Kelvin);

public sealed class Measurement(Guid id, Temperature value)
{
    public Guid Id { get; } = id;
    public Temperature Value { get; } = value;
}

public sealed class MeasurementMapping : [[IEntityTypeConfiguration]]<Measurement>
{
    public void Configure(EntityTypeBuilder<Measurement> m)
    {
        m.[[HasKey]](x => x.Id);
        m.Property(x => x.Value)
            .HasColumnName("ValueInKelvin")
            .[[HasConversion]](t => t.[[Kelvin]], k => new Temperature(k));
    }
}`,
    hints: ['the interface for a mapping in a class of its own.', 'what identifies the row?', 'one function for saving and one for loading.', 'which number goes into the column?'],
    after: 'The unit is in the name of the column. In 20 years, somebody will be grateful.'
  },
  {
    kind: 'order', title: 'Does it really come back?',
    task: 'Put the steps of a good storage test in order.',
    items: [
      ['Fill the aggregate completely, also the optional parts', 'What isn’t filled isn’t tested.'],
      ['Save it with the first <code>DbContext</code>', 'The object is ready.'],
      ['Throw this <code>DbContext</code> away', 'It is stored. What does the DbContext still remember?'],
      ['Load it with a new <code>DbContext</code>', 'Now nobody remembers the old object.'],
      ['Compare everything with the original', 'Here it is again. Is it the same?'],
      ['Ask it for something forbidden', 'The data is right. And the rules?']],
    after: 'The last step shows that a complete aggregate came back and not just its data.'
  },
  {
    kind: 'spot', title: 'The model bends',
    task: 'A team stores its aggregate with an ORM. <b>Two</b> lines are only there because the database is “easier” with them, and both harm the model. Tap them.',
    code: `
public sealed class Voyage
{
    private readonly List<string> _ports = [];

    private Voyage() { }                       // for the ORM
    public Voyage(Guid id, string firstPort) { Id = id; _ports.Add(firstPort); }

    public Guid Id { get; private set; }
    public IReadOnlyList<string> Ports => _ports.AsReadOnly();
    public string PortsAsText { get; set; } = "";
    public bool IsOver { get; set; }           // so that it can be loaded

    public void Finish()
    {
        if (_ports.Count < 2) throw new InvalidOperationException("A voyage needs two ports.");
        IsOver = true;
    }
}`,
    flaws: [['PortsAsText', 'A second copy of the ports, only for a column. It can contradict the list. A conversion in the mapping does the same without touching the model.'], ['so that it can be loaded', 'The setter is open to everybody, and <code>voyage.IsOver = true</code> goes around the rule. EF Core can write private setters.']],
    fine: [['private Voyage() { }', 'A small and usual concession. It is private, so nobody else can create a half-finished voyage.'], ['Guid Id { get; private set; }', 'Private setters are fine. EF Core can use them.'], ['IsOver = true', 'The rule stands above it. This is the intended way.']],
    after: 'The mapping adapts to the model. If the model gets public members “for the database”, look at the mapping again.'
  },
  {
    kind: 'judge', title: 'The slow page',
    task: 'An order with its 300 lines is loaded completely to change the delivery date. It takes 400 ms. A colleague wants to switch on lazy loading, so that the lines are loaded only when somebody needs them. What do you think?',
    options: [
      ['No, load the whole aggregate', 'An aggregate is loaded and saved as a whole. Its rules can rely on everything being there, and nobody is surprised by hidden queries.', '400 ms remain 400 ms, and the users won’t be satisfied by an explanation.'],
      ['Ask if the lines belong inside', 'If changing the date needs no line, perhaps date and lines are two things. A smaller aggregate is fast without tricks.', 'It is a real change of the model because of a slow page. You have to check which rules connect the two.']],
    look: ['You measured, or wanted to measure, where the 400 ms come from.', 'You asked which rule needs the lines.', 'You saw lazy loading as a hint and not as the solution.'],
    twist: ['There is a rule: “An express order has at most 20 lines, and its date may not be changed.”', 'Now something connects the lines, the kind of delivery and the date. But the date itself needs only one bit: is it express? This can stand in the order. The rule survives a division if you put it into words carefully.'],
    after: 'A slow aggregate often asks a question about its border.'
  }
];
