/* Practice steps: Relationships between teams. The format is described in js/practice.js. */
DDD.practice['context-relationships'] = [
  {
    kind: 'sort', title: 'What would you do?',
    task: 'You lead the team of an online shop. Choose a relationship for each neighbor.',
    groups: [['conf', 'conformist'], ['acl', 'translate'], ['cs', 'customer/supplier'], ['sep', 'separate ways']],
    items: [
      ['The payment provider. Its interface is good and well described.', 'conf', 'Millions use it like this. A translation would bring little.'],
      ['The warehouse system from 1998 with fields such as <code>KZ_7</code>', 'acl', 'It won’t change, and nobody wants <code>KZ_7</code> in the shop.'],
      ['The team for product data, two doors away. It asks you what you need.', 'cs', 'They listen, and you are their customer.'],
      ['The marketing department has its own list of seasons', 'sep', 'A connection for four words isn’t worth it.'],
      ['The rules for value added tax in the EU', 'conf', 'There is little room for negotiation.']],
    after: 'For the payment provider, a thin wrapper is still useful, for tests and for a later change. But its words may stay.'
  },
  {
    kind: 'gaps', title: 'Rely only on what you need',
    task: 'The warehouse sends JSON with 40 fields. You need two of them. Complete the reader.',
    code: `
using System.Text.Json;

public sealed record StockLevel(string Sku, int Available);

public static class WarehouseReader
{
    public static StockLevel [[Read]](string json)
    {
        using var document = JsonDocument.[[Parse]](json);
        var root = document.RootElement;
        return new StockLevel(
            root.GetProperty("sku").GetString() ?? throw new FormatException("sku is [[missing]]"),
            root.[[GetProperty]]("available").GetInt32());
    }
}`,
    hints: ['what does the method do? See the name of the class.', 'text becomes a document.', 'what is wrong if there is no value?', 'the same method as one line above.'],
    after: 'If the warehouse adds a 41st field or removes one of the other 38, you don’t notice anything. This is called a <b>tolerant reader</b>.'
  }
];
