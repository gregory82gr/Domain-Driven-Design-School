/* Practice steps: Schema or bounded context. The format is described in js/practice.js. */
DDD.practice['schema-or-context'] = [
  {
    kind: 'sort', title: 'How many contexts?',
    task: 'Five databases. Look at the meaning and not at the number of schemas. How many contexts does each one hold?',
    groups: [['one', 'one context'], ['many', 'more than one']],
    items: [
      ['The schemas <code>sales</code> and <code>sales_history</code>. An order means the same in both.', 'one', 'The history was separated for its size. Nothing has to be translated.'],
      ['Only <code>dbo</code>. For the shop, a customer is somebody who buys. For support, it is somebody with a contract.', 'many', 'One word with two meanings, in one schema.'],
      ['The schemas <code>import</code>, <code>clean</code> and <code>report</code>. The same bookings pass through all three.', 'one', 'They are three steps of a technical process, and a booking is a booking in each of them.'],
      ['The schemas <code>loans</code> and <code>cards</code>. A “limit” is a contract in one and a daily maximum in the other.', 'many', 'Here the schemas match the meanings. But the meaning tells you so, not the schemas.'],
      ['One table <code>Status</code> for orders, machines and employees', 'many', '“Active” means three things. The shared table only hides it.']],
    after: 'Only in the fourth example does the number of schemas match the number of contexts.'
  },
  {
    kind: 'order', title: 'Out of dbo',
    task: 'An old database has everything in <code>dbo</code>. Put the steps in order.',
    items: [
      ['Ask the teams what “unit” and “closed” mean for them', 'Before you touch anything: where does a word change its meaning?'],
      ['Draw the contexts, and write one owner next to each table', 'You know the meanings. Who decides about what?'],
      ['Write a model for each context, in its own project', 'The owners are clear. Where does the meaning live?'],
      ['Divide the table <code>Units</code>, which had three owners', 'The code is divided. One table still serves everybody.'],
      ['<code>ALTER SCHEMA diagnostics TRANSFER dbo.Cases</code>', 'Each table has one owner now. It can get its place.'],
      ['Give each program permission for its own schema only', 'The tables are in place. What guards the border?']],
    after: 'The first command for the database comes late. If you begin with it, you only move the confusion.'
  },
  {
    kind: 'gaps', title: 'A border between two tables',
    task: 'Diagnostics refers to a unit of Plant. It may ask Plant for the name, and it never reads its tables. Complete the code.',
    code: `
// ---- Plant: offers one question to the others ----
public interface IUnitNames
{
    string? NameOf(int unitId);
}

// ---- Diagnostics: keeps only the identity of the unit ----
public sealed class CaseFile(string id, int [[unitId]])
{
    public string Id { get; } = id;
    public int UnitId { get; } = unitId;
}

public sealed class CaseHeader([[IUnitNames]] units)
{
    // there is no foreign key across the border, so "unknown" is a possible answer
    public string For(CaseFile file) => $"{file.Id}: {units.NameOf(file.[[UnitId]]) [[??]] "unknown unit"}";
}`,
    hints: ['what does a case keep of its neighbor?', 'what does Plant offer?', 'which unit is meant?', 'and if there is no name?'],
    after: 'In the old version this was a join with <code>dbo.Units</code>. Now Plant can rename its columns, or divide its table, and this code stays as it is.'
  }
];
