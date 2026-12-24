/* Practice steps: EF Core without bending the model. The format is described in js/practice.js. */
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
  }
];
