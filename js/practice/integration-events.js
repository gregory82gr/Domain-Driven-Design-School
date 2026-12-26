/* Practice steps: Integration events. The format is described in js/practice.js. */
DDD.practice['integration-events'] = [
  {
    kind: 'sort', title: 'Event or hidden command?',
    task: 'Read the names. Which ones say what happened, and which ones say what somebody should do?',
    groups: [['ev', 'event'], ['cmd', 'command']],
    items: [
      ['<code>OrderShipped</code>', 'ev', 'A fact. Whoever is interested may react.'],
      ['<code>SendInvoiceRequested</code>', 'cmd', 'The past tense doesn’t help. It asks for an action.'],
      ['<code>CustomerMoved</code>', 'ev', 'Shipping, invoices and marketing each do something different with it.'],
      ['<code>UpdateSearchIndex</code>', 'cmd', 'An order to the search.'],
      ['<code>PaymentRefused</code>', 'ev', 'Something not working is a fact too.']],
    after: 'Commands are not bad. In sprint 8, <code>NoticeRequested</code> is one on purpose. Only call it by its name.'
  },
  {
    kind: 'gaps', title: 'From inside to outside',
    task: 'A library tells others that a book is available again. The reader is nobody’s business. Complete the translation.',
    code: `
// inside
public sealed record BookReturned(string Isbn, string ReaderName, int DaysLate, DateTimeOffset At);

// the contract
public sealed record BookAvailable[[V1]](string Isbn, DateTimeOffset AvailableSince)
{
    public const string Name = "library.book-available.[[v1]]";
}

public static class LibraryNews
{
    public static BookAvailableV1 Translate(BookReturned e) => new(e.[[Isbn]], e.[[At]]);
}`,
    hints: ['the first version of the contract.', 'the same in the name on the envelope.', 'which book?', 'since when?'],
    after: 'The name of the reader and the days of delay stay inside. Nobody had to forbid it. There is just no field for them.'
  },
  {
    kind: 'order', title: 'The way of a message',
    task: 'From the click of an engineer to the deadline at Compliance.',
    items: [
      ['The case accepts the verdict and announces <code>CaseClosed</code>', 'First something must happen in the model.'],
      ['The publisher decides that others should hear about it', 'There is a domain event. Is it interesting outside?'],
      ['It writes <code>CauseEstablishedV1</code> with three values', 'Yes. In which words?'],
      ['The message travels as text', 'It is written. How does it get there?'],
      ['Compliance recognizes the type and reads it', 'It has arrived. Is it for us?'],
      ['It becomes a <code>ReportedCause</code>, in the words of Compliance', 'And what is it called in our house?']],
    after: 'Two translations, one at each side. Each context protects its own words.'
  },
  {
    kind: 'spot', title: 'Too much for the outside',
    task: 'A clinic tells other systems that a patient may go home. <b>Two</b> fields of this contract will cause trouble. Tap them.',
    code: `
public enum BedState { Free = 0, Occupied = 1, Cleaning = 2 }

public sealed record PatientDischargedV1(
    Guid MessageId,
    Guid StayId,
    DateTimeOffset DischargedAt,
    BedState InternalBedState,
    string DiagnosisText);`,
    flaws: [['BedState InternalBedState', 'An enum from inside. If somebody reorders its values, all receivers read something wrong. Outside, nobody needs it either.'], ['string DiagnosisText', 'The kitchen and the taxi service would get the diagnosis. Whoever needs it should ask for it, with permission.']],
    fine: [['Guid MessageId', 'It lets a receiver recognize a message that arrives twice.'], ['DateTimeOffset DischargedAt', 'The time of the fact, and not the time of sending. Good.'], ['Guid StayId', 'An id that all sides may know.']],
    after: 'A field that was sent once is hard to take back. Begin with little.'
  },
  {
    kind: 'judge', title: 'Thin or fat?',
    task: 'The context Orders announces <code>OrderPlaced</code>. Shipping needs address and weight, the statistics need the amount. Do you put everything into the event, or only the id, so that each receiver asks for the rest?',
    options: [
      ['Everything that receivers need', 'Shipping can work even if Orders is switched off for an hour. The event says what was true at that moment.', 'The contract grows with each new receiver, and personal data travels to places where nobody needs it.'],
      ['Only the id, the rest on request', 'The contract stays small and stable. Each receiver gets only what it asks for and is allowed to see.', 'Every message leads to a call back. If Orders is down, everybody waits. And the answer shows today’s state, not the one of that moment.']],
    look: ['You asked what happens when Orders is not available.', 'You treated the address differently from the amount.', 'You looked at the time: then or now?'],
    twist: ['A customer changes the address ten minutes after placing the order.', 'With a fat event, Shipping has the old address and needs a second event. With a thin one, it depends on when it asks. Neither saves you from the real question: until when may the address be changed, and who decides it?'],
    after: 'The usual answer is in the middle: what most receivers need at that moment, and nothing private.'
  }
];
