/* Practice steps: Contract versioning. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'A change with consequences',
    task: 'The message <code>BookingConfirmed</code> has been sent for a year, and three teams read it. Somebody has edited version 1 instead of adding version 2. <b>Two</b> of the marked changes break a receiver. Tap them.',
    code: `
public sealed record BookingConfirmedV1(
    Guid BookingId,
    string Guest,
    DateTimeOffset ArrivalAt,      // was: DateOnly Arrival
    decimal Total,                 // was: with tax, now without
    string? Remark = null);        // new, may be missing`,
    flaws: [['ArrivalAt', 'Another name and another type. Whoever reads <code>Arrival</code> finds nothing any more.'], ['decimal Total', 'The more dangerous one: everything still works, and all amounts are wrong. No program notices a new meaning.']],
    fine: [['string? Remark', 'A new optional field. Receivers that don’t know it can ignore it.'], ['Guid BookingId', 'Unchanged.'], ['string Guest', 'Unchanged.']],
    after: 'A new name breaks loudly. A new meaning breaks silently. Both need a new version.'
  },
  {
    kind: 'judge', title: 'The last reader of the old version',
    task: 'You have been sending version 1 and version 2 for eight months. Five of six receivers have moved. The sixth is a partner company that “will do it soon”. Each change costs you double work. What do you do?',
    options: [
      ['Set a date and switch V1 off', 'Without a date, “soon” never comes. An announcement three months ahead is fair, and everybody can plan.', 'If they don’t make it, their system stops, and your company loses a partner or gets an angry call.'],
      ['Translate for them at the edge', 'Your own code knows only V2. A small translator makes V1 out of it, and the partner notices nothing.', 'You maintain something that is their work, and they have no reason to hurry any more.']],
    look: ['You wanted to know who the partner is and what depends on them.', 'You freed your own model from V1 in any case.', 'You found a way to see if somebody still reads V1.'],
    twist: ['The logs show that the partner has read no message for six weeks.', 'Perhaps they have moved without saying so. Perhaps something is broken on their side. One phone call is cheaper than any translator, and it should come before the switch.'],
    after: 'Expand, move, contract: the third step is the one that is usually forgotten. Plan it together with the first.'
  }
];
