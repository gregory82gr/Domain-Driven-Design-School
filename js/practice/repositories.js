/* Practice steps: Repositories. The format is described in js/practice.js. */
DDD.practice.repositories = [
  {
    kind: 'sort', title: 'Repository or read model?',
    task: 'A bank program loads payment orders in six places. Which way fits?',
    groups: [['repo', 'the repository'], ['read', 'a read model']],
    items: [
      ['A second person signs an order', 'repo', 'The order has to check who has signed already.'],
      ['The list of today’s orders on the screen', 'read', 'It is only looked at.'],
      ['An order is cancelled', 'repo', 'A change, with rules about what was already sent.'],
      ['The sum of all orders for the monthly report', 'read', 'The database can add up better than your objects.'],
      ['A search with ten optional filters', 'read', 'The result is a list, and nobody changes it.'],
      ['An order is released when the limit is raised', 'repo', 'Load it whole, ask it, save it.']],
    after: 'The word that decides is the verb: sign, cancel, release. Or: show, add up, search.'
  },
  {
    kind: 'gaps', title: 'A repository in memory',
    task: 'Complete the interface and the version for tests.',
    code: `
public sealed record PaymentOrder(string Reference, decimal Amount);

public [[interface]] IPaymentOrders
{
    PaymentOrder[[?]] Find(string reference);
    void Add(PaymentOrder order);
}

public sealed class PaymentOrdersInMemory : [[IPaymentOrders]]
{
    private readonly Dictionary<string, PaymentOrder> _orders = [];

    public PaymentOrder? Find(string reference) => _orders.[[GetValueOrDefault]](reference);
    public void Add(PaymentOrder order) => _orders.[[Add]](order.Reference, order);
}`,
    hints: ['the model only says what it needs.', 'perhaps there is no such order.', 'what does this class fulfill?', 'null when the key is missing.', 'it throws if the reference exists already. An assignment with [ ] would overwrite.'],
    after: 'With <code>_orders[order.Reference] = order</code>, a second order with the same reference would silently replace the first one. In a bank that would be a bad day.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'Write the interface <code>ISatellites</code> for the aggregate <code>Satellite</code>: <code>Find</code> takes a <code>string id</code> and may find nothing, and <code>Add</code> takes a satellite.',
    start: `public sealed class Satellite(string id)
{
    public string Id { get; } = id;
}

`,
    checks: [
      ['a public interface', /public interface ISatellites/, '<code>public interface ISatellites { … }</code>'],
      ['Find may return nothing', /Satellite\?Find\(string id\)/, '<code>Satellite? Find(string id);</code>'],
      ['Add takes a satellite', /void Add\(Satellite \w+\)/, '<code>void Add(Satellite satellite);</code>']],
    solution: `
public sealed class Satellite(string id)
{
    public string Id { get; } = id;
}

public interface ISatellites
{
    Satellite? Find(string id);
    void Add(Satellite satellite);
}`,
    after: 'Nothing here says where satellites are stored. That is the point.'
  }
];
