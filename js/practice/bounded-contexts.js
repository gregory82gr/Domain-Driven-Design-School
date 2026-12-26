/* Practice steps: Bounded contexts. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'A stranger in the context',
    task: 'The context <code>Kitchen</code> of a restaurant cooks. The context <code>Billing</code> charges. The code compiles. Tap the <b>two</b> lines where a meaning from the other side has moved into the kitchen.',
    code: `
namespace Billing
{
    public sealed record Order(Guid Id, decimal Total, string TaxCode);
}

namespace Kitchen
{
    public sealed record Dish(string Name, TimeSpan CookingTime);

    public sealed class Ticket(Guid orderId, IReadOnlyList<Dish> dishes)
    {
        public Guid OrderId { get; } = orderId;
        public TimeSpan ReadyIn => dishes.Max(d => d.CookingTime);
        public Billing.Order? Order { get; set; }
        public bool MustHurry() => Order?.TaxCode == "TAKEAWAY";
    }
}`,
    flaws: [['Billing.Order? Order', 'The kitchen holds the whole class of the other context. When billing changes its order, the kitchen has to be compiled and tested again.'], ['MustHurry', 'A tax code decides how fast somebody cooks. It works until the tax office changes the codes.']],
    fine: [['Guid OrderId', 'Sharing the id is fine. It says which order, and nothing more.'], ['record Order(Guid Id', 'This is the home of the word in billing. The kitchen has its own word: ticket.']],
    after: 'If the kitchen needs to know that somebody is waiting at the counter, give it its own word for that, such as <code>IsTakeaway</code>, and translate at the border.'
  },
  {
    kind: 'judge', title: 'The patient',
    task: 'A clinic has one team and one program. The class <code>Patient</code> has 35 fields: treatment, bills, appointments. The doctors, the accountants and the reception each use about ten of them. Do you divide it now?',
    options: [
      ['Yes, into three contexts', 'Three groups, three vocabularies, three reasons for change. The class will grow with each wish, and dividing it gets more expensive each year.', 'One small team has to maintain three models and the translations between them.'],
      ['Not yet, begin with the part that hurts', 'Take out only billing, where rules change most often. You learn how to cut, and you see if the next cut is worth it.', 'For a while, there are two styles, and the rest stays as mixed as it was.']],
    look: ['You argued with meaning and change, not with the number of fields.', 'You said what all of them would continue to share.', 'You thought about how one team copes with it.'],
    twist: ['You learn that “patient” at the reception includes people who have only called and never came.', 'Here is a real difference in meaning, and not only in fields. A bill for somebody who has never been there would be a mistake. The reception becomes a stronger candidate for its own context.'],
    after: 'Thirty-five fields are a hint. The different meaning is the reason.'
  }
];
