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
  },
  {
    kind: 'spot', title: 'A repository that knows too much',
    task: 'The interface belongs to the model of a bicycle rental. <b>Two</b> lines don’t fit a repository in the model. Tap them.',
    code: `
public sealed class Rental(Guid id) { public Guid Id { get; } = id; }
public sealed record MonthlyReportRow(string Month, int Rentals, decimal Revenue);

public interface IRentals
{
    Rental? Find(Guid id);
    void Add(Rental rental);
    IReadOnlyList<Rental> OverdueOn(DateOnly day);
    IQueryable<Rental> Query();
    IReadOnlyList<MonthlyReportRow> MonthlyReport(int year);
}`,
    flaws: [['IQueryable<Rental> Query', 'Now each caller writes queries, and some of them will work in memory and fail in the database. The interface promises nothing any more.'], ['MonthlyReport(int year)', 'A report needs no aggregates. It is a read model, and it changes when the accountants want another column.']],
    fine: [['OverdueOn', 'A question from the language of the rental, and it returns whole aggregates to work with.'], ['Rental? Find', 'It may find nothing, and the type says so.'], ['void Add', 'Like a collection. Good.']],
    after: 'Three lines remain. A short repository is a good sign.'
  },
  {
    kind: 'judge', title: 'One method for each question?',
    task: 'After a year, the repository of a travel agency has 23 methods: <code>FindByCustomer</code>, <code>FindByCustomerAndYear</code>, <code>FindOpenByCustomer</code>, and so on. New wishes come each month. What do you do?',
    options: [
      ['Look at who asks, and move lists out', 'Many of these methods feed pages that only show something. As queries of their own, they can grow without disturbing the model.', 'You have to check 23 methods, and for some of them the answer isn’t clear.'],
      ['Combine them with a specification', 'The conditions get names from the business and can be combined. One method takes them all.', 'It is one more idea for everybody to learn, and each condition has to be translatable into SQL.']],
    look: ['You first asked what the results are used for.', 'You separated “show” from “change”.', 'You didn’t propose a generic repository for everything.'],
    twist: ['You count: 19 of the 23 are used only by pages. In the other four, a trip is loaded and changed.', 'So the main problem isn’t the number of conditions. The lists have taken the wrong way. Four methods can stay as they are, and nobody needs a specification for them.'],
    after: 'Count before you design. The answer is often in the list of callers.'
  }
];
