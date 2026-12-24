/* Practice steps: Three meanings of Unit. The format is described in js/practice.js. */
DDD.practice['bounded-contexts'] = [
  {
    kind: 'sort', title: 'A border, or not?',
    task: 'Does the observation suggest a border between two contexts, or not?',
    groups: [['yes', 'suggests a border'], ['no', 'doesn’t suggest one']],
    items: [
      ['For the shop a <em>product</em> has a price and photos. For the warehouse it has a weight and a shelf.', 'yes', 'Same thing in the hand, two models in the head.'],
      ['The case and its evidence are always saved together', 'no', 'They depend on each other at every moment. Keep them together.'],
      ['The file with the class has 900 lines', 'no', 'It may need better structure. Length says nothing about meaning.'],
      ['Alarm rules are decided by operators, verdict rules by engineers', 'yes', 'Different people, different reasons for change.'],
      ['Two screens show the same list with different colors', 'no', 'Two views of one model.']],
    after: 'Contexts follow meaning and people. Files, screens and tables follow later.'
  },
  {
    kind: 'gaps', title: 'Two units, one solution',
    task: 'Complete the two contexts. The reading must carry its unit of measurement, and the shutdown must know which reactor unit it means.',
    code: `
namespace Plant
{
    public readonly record struct UnitId(int Value);
}

namespace Instrumentation
{
    public sealed record Unit(string Symbol);

    public sealed record Reading(decimal Number, [[Unit]] Unit)
    {
        public bool CanCompareWith(Reading other) => Unit [[==]] other.Unit;
    }
}

namespace Operations
{
    public sealed record Shutdown([[Plant]].UnitId Unit, DateTimeOffset At);

    public static class Example
    {
        public static Shutdown Friday => new(new Plant.[[UnitId]](2), DateTimeOffset.UnixEpoch);
    }
}`,
    hints: ['in this namespace the word has one meaning, so its short name is enough.', 'two records are equal when their values are equal.', 'which context owns the identity of a reactor unit?', 'the identity type, not the whole unit.'],
    after: 'Inside <code>Instrumentation</code>, nobody writes “unit of measurement”. The context says it.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'For the shop, a product has a title and a price. For the warehouse, it has a weight and a shelf. Write two namespaces <code>Shop</code> and <code>Warehouse</code>, each with its own <code>public record Product</code>. Both begin with <code>string Sku</code>, the number that they share. Use <code>Title</code>, <code>Price</code>, <code>WeightKg</code> and <code>Shelf</code> as names.',
    start: `namespace Shop
{

}

namespace Warehouse
{

}
`,
    checks: [
      ['the shop has its own <code>Product</code> with title and price', /namespace Shop\{[^}]*record Product\(string Sku,[^)]*Title[^)]*Price\)/, 'in <code>Shop</code>: <code>public record Product(string Sku, string Title, decimal Price);</code>'],
      ['the warehouse has its own <code>Product</code> with weight and shelf', /namespace Warehouse\{[^}]*record Product\(string Sku,[^)]*WeightKg[^)]*Shelf\)/, 'in <code>Warehouse</code>: <code>public record Product(string Sku, decimal WeightKg, string Shelf);</code>'],
      ['the shop doesn’t know the shelf', /^(?![\s\S]*namespace Shop\{[^}]*Shelf)[\s\S]*$/, 'remove <code>Shelf</code> from the product of the shop.']],
    solution: `
namespace Shop
{
    public record Product(string Sku, string Title, decimal Price);
}

namespace Warehouse
{
    public record Product(string Sku, decimal WeightKg, string Shelf);
}`,
    after: 'They share the number and nothing else. If the shop adds photos, the warehouse doesn’t notice.'
  }
];
