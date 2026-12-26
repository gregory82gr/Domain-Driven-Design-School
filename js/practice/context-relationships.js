/* Practice steps: Context relationships. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'Promises and reality',
    task: 'Your team describes the relationship with the team Identity. The title says “Customer/supplier”. <b>Two</b> sentences don’t fit this title. Tap them.',
    lines: [
      'We tell Identity which fields we need for the next quarter.',
      'Last month they removed a field, and we noticed it in production.',
      'Our tests run in their pipeline, and they look at them before a release.',
      'If they have no time, our wish is dropped without an answer.',
      'Once a month, both teams plan together what comes next.'],
    flaws: [['noticed it in production', 'A supplier with customers says it before. This is how it feels when you are only following.'], ['without an answer', 'In a customer/supplier relationship, a wish can be refused, but it has a place in the planning.']],
    fine: [['tests run in their pipeline', 'A strong sign of customer/supplier: the supplier can see what they would break.'], ['plan together', 'Exactly what the pattern asks for.']],
    after: 'Three sentences describe the agreement, and two describe the daily life. The map should show the daily life.'
  },
  {
    kind: 'judge', title: 'The large neighbor',
    task: 'Your team of four builds the app for a museum. The ticket system belongs to a company with 300 employees and many customers. Its model is good, but it calls a guided tour a “resource slot”. What do you build?',
    options: [
      ['A conformist: use their words', 'The model is good and stable. A translation would cost time that four people don’t have, and their documentation uses the same words.', 'In a year your code says “resource slot” everywhere, and the museum’s staff no longer understands it.'],
      ['A thin translation at the border', 'Tours are the heart of your app. One small class with your own words keeps “tour” in the code, and the rest of the model stays free.', 'Each new field has to pass through your class. Some day it will be more than thin.']],
    look: ['You asked if this part is core for you.', 'You looked at the quality of the foreign model and not only at its size.', 'You decided for a part, not necessarily for everything.'],
    twist: ['The museum wants to change the provider of the ticket system in two years.', 'With a translation, one class changes. As a conformist, you would carry the words of a company that is no longer there. The date makes the translation much cheaper than it looked.'],
    after: 'You can also mix: conform for opening hours, translate for tours. The relationship may differ from subject to subject.'
  }
];
