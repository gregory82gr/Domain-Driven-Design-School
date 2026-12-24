/* Practice steps: How big is an aggregate? The format is described in js/practice.js. */
DDD.practice['aggregate-size'] = [
  {
    kind: 'sort', title: 'Inside or outside?',
    task: 'The aggregate <code>Order</code> of a shop has the rule: “The total never exceeds the credit limit that was agreed for this order.” What belongs inside?',
    groups: [['in', 'inside the order'], ['out', 'outside, by id or not at all']],
    items: [
      ['The order lines with quantity and price', 'in', 'The total is calculated from them.'],
      ['The agreed limit', 'in', 'The rule compares the total with it.'],
      ['The customer with name and address', 'out', 'No rule of the order needs them. The id is enough.'],
      ['The product with its description and photos', 'out', 'The line keeps the price at the time of the order, and the id of the product.'],
      ['All other orders of the customer', 'out', 'The rule is about <b>this</b> order. If it were about all orders, you would need another border.']],
    after: 'Read the rule again, and underline the nouns. They are inside.'
  },
  {
    kind: 'order', title: 'Too many conflicts',
    task: 'Users complain about “somebody else has changed this”. Put the steps in order.',
    items: [
      ['Collect which two changes collide', 'First you need facts.'],
      ['Look for a rule that needs both of them', 'You know the pairs. Is the conflict justified?'],
      ['Ask an expert if a delay between them would hurt', 'No rule was found, or one that sounds soft. Who can say?'],
      ['Move one part into an aggregate of its own', 'A delay is fine. What changes?'],
      ['Let an event carry the news to the other part', 'There are two aggregates now. How do they stay in touch?']],
    after: 'If you do find a rule in the second step, keep the border. Then the conflict is not a mistake, it is protection.'
  },
  {
    kind: 'gaps', title: 'Cut the connection',
    task: 'An order had references to whole objects. Leave only what the rule about the limit needs.',
    code: `
public readonly record struct CustomerId(Guid Value);
public readonly record struct ProductId(Guid Value);
public sealed record OrderLine([[ProductId]] Product, int Quantity, decimal UnitPrice);

public sealed class Order([[CustomerId]] customer, decimal limit)
{
    private readonly List<OrderLine> _lines = [];

    public CustomerId Customer { get; } = customer;
    public decimal Total => _lines.Sum(l => l.Quantity * l.[[UnitPrice]]);

    public void Add(OrderLine line)
    {
        if (Total + line.Quantity * line.UnitPrice [[>]] limit)
            throw new InvalidOperationException("This order would exceed the agreed limit.");
        _lines.Add(line);
    }
}`,
    hints: ['the line knows which product, not everything about it.', 'the same for the customer.', 'the price at the time of the order.', 'when is it refused?'],
    after: 'The price is copied into the line on purpose. If the product gets more expensive tomorrow, this order doesn’t change.'
  }
];
