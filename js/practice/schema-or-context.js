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
  },
  {
    kind: 'spot', title: 'The border that wasn’t one',
    task: 'A company has “introduced contexts”: <code>sales</code> and <code>stock</code> are now two schemas in SQL Server. <b>Two</b> sentences show that the meaning hasn’t been divided. Tap them.',
    lines: [
      'The tables sales.Orders and stock.Shelves are in the same database.',
      'The code of Stock reads sales.Orders directly, to know what was sold.',
      'Only the login of Sales may write into the schema sales.',
      'Both schemas use the column Status of sales.Orders, and each team adds its own values.',
      'Each schema has its own scripts for changes.'],
    flaws: [['reads sales.Orders directly', 'If Sales renames a column, Stock breaks. The other team’s table has become a contract that nobody wrote.'], ['adds its own values', 'One column, two meanings, two teams that decide. This is one shared model, whatever the schemas are called.']],
    fine: [['in the same database', 'That is allowed. Two contexts can share a database if neither touches the tables of the other.'], ['Only the login of Sales', 'Permissions protect a border well, once it has been found.']],
    after: 'The schema draws a line around tables. The two sentences step over it every day.'
  },
  {
    kind: 'judge', title: 'The foreign key across the border',
    task: 'Your database has the schemas <code>claims</code> and <code>policies</code>. They belong to two contexts in one program and one database. A table in <code>claims</code> has a foreign key to <code>policies.Policy</code>. A colleague wants to remove it, “because contexts must not know each other”. What do you say?',
    options: [
      ['Keep the key', 'The two are in one database, so it can check for free that the policy exists. The key only knows an id, and no meaning.', 'Policies can no longer delete, move or archive a row without asking Claims. That is a real dependency.'],
      ['Remove it', 'The claim keeps the id and nothing else. Policies becomes free to change its tables, and a later move is possible.', 'Now an id can point to nothing. Somebody has to notice that, and until yesterday the database did.']],
    look: ['You separated a reference by id from reading foreign tables.', 'You named what you lose, and who does this work afterwards.', 'You didn’t argue with “DDD forbids it”.'],
    twist: ['By law, Policies must delete data after ten years. Claims must keep some of its data for longer.', 'The life cycles are different. The key would block a deletion that the law demands. This is a strong reason to remove it, and it comes from the business and not from a method.'],
    after: 'A foreign key across a border is a decision with a price. It isn’t a sin.'
  }
];
