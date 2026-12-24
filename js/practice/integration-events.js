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
  }
];
