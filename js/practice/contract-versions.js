/* Practice steps: Contracts that change. The format is described in js/practice.js. */
DDD.practice['contract-versions'] = [
  {
    kind: 'order', title: 'Move the bridge',
    task: 'The field <code>name</code> should become <code>firstName</code> and <code>lastName</code>. Put the steps in order.',
    items: [
      ['Agree on V2 with the receivers', 'Before you write code.'],
      ['Send V1 and V2', 'Everybody knows what is coming. Nobody is ready yet.'],
      ['The first receivers read V2', 'It is there. Who has time?'],
      ['Measure who still reads V1', 'Some have moved. All of them?'],
      ['Stop sending V1', 'For a month, nobody has read it.'],
      ['Keep the upcaster for the archive', 'No new V1 messages will come. And the old ones?']],
    after: 'Between the second and the fifth step there may be half a year. That is fine, as long as it has an end.'
  },
  {
    kind: 'gaps', title: 'From old to new',
    task: 'V1 sends an amount in cents without a currency. At that time, everything was in euros. That is documented. Complete the upcaster.',
    code: `
public sealed record PriceChangedV1(string Sku, long Cents);
public sealed record PriceChangedV2(string Sku, decimal Amount, string [[Currency]]);

public static class PriceUpcaster
{
    // Agreed with the shop team in 2027: V1 was only used in the euro shop.
    public static PriceChangedV2 [[Upcast]](PriceChangedV1 old) =>
        new(old.[[Sku]], old.Cents / 100m, "[[EUR]]");
}`,
    hints: ['what was missing in V1?', 'what is the translation from old to new called?', 'it stays the same.', 'the three letters for euro.'],
    after: 'Here you may fill in a value, because somebody <b>knows</b> it. The comment says who. Without this knowledge, it would have to be “unknown”.'
  },
  {
    kind: 'sort', title: 'New version, or not?',
    task: 'Decide for each change to <code>OrderShipped</code>.',
    groups: [['same', 'same version'], ['new', 'new version']],
    items: [
      ['An additional optional field <code>trackingUrl</code>', 'same', 'Tolerant readers ignore it.'],
      ['<code>weight</code> is now in kilograms instead of grams', 'new', 'Same name, other meaning. Better also with a new name: <code>weightKg</code>.'],
      ['<code>address</code> becomes an object instead of a text', 'new', 'Old readers expect a text.'],
      ['A better description in the documentation, the meaning is the same', 'same', 'Nothing has changed in the message.'],
      ['<code>shippedAt</code> now means “planned for” instead of “has left”', 'new', 'That is even a different event.']],
    after: 'The last one deserves its own name: <code>ShipmentPlanned</code>.'
  }
];
