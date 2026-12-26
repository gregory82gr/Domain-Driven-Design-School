/* Practice steps: Aggregate boundaries. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'Too much luggage',
    task: 'A shop for concert tickets. The rule: one booking has at most 6 seats. <b>Two</b> members don’t help this rule and make the aggregate larger. Tap them.',
    code: `
public sealed class Customer { public string Name { get; set; } = ""; }
public sealed class Concert { public List<Booking> AllBookings { get; } = []; }

public sealed class Booking(Guid customerId, Guid concertId)
{
    private readonly List<string> _seats = [];

    public Guid CustomerId { get; } = customerId;
    public Guid ConcertId { get; } = concertId;
    public Customer? Customer { get; set; }
    public Concert? Concert { get; set; }
    public IReadOnlyList<string> Seats => _seats.AsReadOnly();

    public void AddSeat(string seat)
    {
        if (_seats.Count == 6) throw new InvalidOperationException("At most 6 seats.");
        _seats.Add(seat);
    }
}`,
    flaws: [['public Customer? Customer', 'The rule doesn’t need the customer. The id says who it is, and it already stands above.'], ['public Concert? Concert', 'Through the concert, all other bookings hang on this one. One small change can load the whole evening.']],
    fine: [['Guid CustomerId', 'A reference by id. This is the light version.'], ['Seats => _seats', 'The seats belong inside, because the rule counts them.'], ['class Concert {', 'This class isn’t beautiful, but here we look at the members of the booking.']],
    after: '“But the page shows the name of the customer!” That is right, and it is the work of a query, not of the aggregate.'
  },
  {
    kind: 'write', title: 'Smaller, and still safe',
    task: 'A <code>Shelf</code> held all of its <code>Book</code> objects. The only rule is: at most 40 kg on one shelf. Write <code>public sealed class Shelf</code> that remembers only what the rule needs. <code>Place(Guid bookId, decimal kg)</code> keeps id and weight, and throws an <code>InvalidOperationException</code> above 40 kg. <code>Holds(Guid bookId)</code> says if the book is there. Use the dictionary that is given.',
    start: `public sealed class Shelf
{
    private readonly Dictionary<Guid, decimal> _weights = [];

}
`,
    checks: [
      ['<code>Place</code> takes id and weight, no book', /public void Place\(Guid bookId,decimal kg\)/, 'write <code>public void Place(Guid bookId, decimal kg)</code>'],
      ['the sum with the new weight is checked', /(_weights\.Values\.Sum\(\)\+kg>40|_weights\.Sum\(\w+=>\w+\.Value\)\+kg>40|kg\+_weights\.Values\.Sum\(\)>40)/, 'check before adding: <code>if (_weights.Values.Sum() + kg &gt; 40) throw …</code>'],
      ['too much is refused', /throw new InvalidOperationException\(/, '<code>throw new InvalidOperationException("…");</code>'],
      ['id and weight are remembered', /_weights(\.Add\(bookId,kg\)|\[bookId\]=kg)/, '<code>_weights.Add(bookId, kg);</code>'],
      ['<code>Holds</code> answers by id', /public bool Holds\(Guid bookId\)[\s\S]*?_weights\.ContainsKey\(bookId\)/, 'write <code>public bool Holds(Guid bookId) =&gt; _weights.ContainsKey(bookId);</code>']],
    solution: `
public sealed class Shelf
{
    private readonly Dictionary<Guid, decimal> _weights = [];

    public void Place(Guid bookId, decimal kg)
    {
        if (_weights.Values.Sum() + kg > 40) throw new InvalidOperationException("The shelf can’t carry more.");
        _weights.Add(bookId, kg);
    }

    public bool Holds(Guid bookId) => _weights.ContainsKey(bookId);
}`,
    after: 'Title, author and photo are not here, because no rule asks for them. With <code>Add</code>, placing the same book twice throws an exception. With <code>_weights[bookId] = kg</code>, it would replace the weight, and then the check above would count the book twice.'
  },
  {
    kind: 'judge', title: 'The limit over all accounts',
    task: 'A bank gives families a common limit: all cards of a family together may spend at most 2,000 € per day. There are families with six cards, and cards are used at the same moment. How large is the aggregate?',
    options: [
      ['One aggregate for the family’s day', 'The rule needs the sum. In one aggregate it is kept exactly, and no evening ends at 2,300 €.', 'Six people pay at the same time and wait for each other, or one of them has to try again at the till.'],
      ['One for each card, and check a little later', 'Paying stays fast. If the sum is exceeded, the cards are blocked a few seconds later.', 'For a short time, the limit can be exceeded. Somebody has to say what happens with this money.']],
    look: ['You asked what an exceeded limit costs, and who pays it.', 'You estimated how often two cards are really used in the same second.', 'You kept only the numbers for the rule in the aggregate, not the cards.'],
    twist: ['The product manager says: “The limit is a promise to the parents. It’s in the contract.”', 'A contract speaks for keeping it exactly, and one small aggregate with one sum for each family and day is probably fast enough. In a family, a collision is rare, and trying again takes milliseconds.'],
    after: 'The number of objects doesn’t decide. The question is which numbers must be right at the same moment.'
  }
];
