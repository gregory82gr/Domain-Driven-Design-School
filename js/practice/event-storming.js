/* Practice steps: Event storming. The format is described in js/practice.js. */
DDD.practice['event-storming'] = [
  {
    kind: 'sort', title: 'Which color?',
    task: 'A library wants to understand how it lends books. Give each note its kind.',
    groups: [['e', 'event'], ['c', 'command'], ['p', 'policy'], ['q', 'hot spot']],
    items: [
      ['Book returned', 'e', 'It happened.'],
      ['Reserve this book', 'c', 'Somebody wants something, and the library may refuse.'],
      ['Whenever a reserved book comes back, tell the next reader', 'p', '“Whenever” is the signal word.'],
      ['What if the next reader doesn’t come?', 'q', 'Nobody in the room knew.'],
      ['Loan became overdue', 'e', 'Nobody did anything, and still it happened: time passed.']],
    after: 'Now try to say the whole story aloud, with the notes in the right order.'
  },
  {
    kind: 'order', title: 'Tell the story',
    task: 'Put the notes for a flood of alarms in the order of the story.',
    items: [
      ['Event: Alarm raised', 'Something in the plant changed.'],
      ['Policy: Whenever ten alarms come in ten minutes, it is a flood', 'Many alarms are there. Which rule reacts?'],
      ['Event: Flood detected', 'The rule applied. What is the result?'],
      ['Command: Open a case', 'There is a flood. What does the shift leader want?'],
      ['Event: Case opened', 'The wish was accepted.']],
    after: '“Ten in ten minutes” is a common value in alarm management. Your plant may use another one, so ask.'
  },
  {
    kind: 'gaps', title: 'A policy in C#',
    task: 'From the wall: “Whenever a reserved book comes back, keep it for the next reader for three days.” Complete the policy.',
    code: `
public record BookReturned(string BookId, DateOnly On);
public record BookKeptFor(string BookId, string Reader, DateOnly Until);

public class ReservationPolicy(Queue<string> waiting)
{
    public BookKeptFor? [[When]](BookReturned e)
    {
        if (!waiting.TryDequeue(out var reader)) return [[null]];     // nobody is waiting
        return new BookKeptFor(e.[[BookId]], reader, e.On.[[AddDays]](3));
    }
}`,
    hints: ['the first word of the policy.', 'no event follows.', 'which book?', 'three days later.'],
    after: 'The answer to the hot spot “what if the next reader doesn’t come?” will be the next policy.'
  },
  {
    kind: 'spot', title: 'Is that an event?',
    task: 'The orange notes from a workshop at a theater. An event is something that happened and that matters to somebody there. <b>Two</b> notes are no events. Tap them.',
    lines: [
      'Ticket reserved',
      'Send reminder',
      'Reservation expired',
      'Performance canceled',
      'Database updated',
      'Seat released'],
    flaws: [['Send reminder', 'This is a command: somebody wants it to be done. The event would be “Reminder sent”.'], ['Database updated', 'It did happen, but nobody at the theater would tell this story. Ask what it means: perhaps “Price list changed”.']],
    fine: [['Reservation expired', 'A good find. Nobody did anything, only time passed, and it still matters.'], ['Seat released', 'Past tense, and important for the people on the waiting list.']],
    after: 'Two questions help: “Is it in the past?” and “Who in the theater would tell it to a colleague?”'
  },
  {
    kind: 'judge', title: 'An argument at the wall',
    task: 'At a workshop for a car repair shop, two foremen argue for ten minutes: is a car “finished” when the repair is done, or when the test drive is over? There are 20 people in the room, and an hour is left. What do you do?',
    options: [
      ['Let them go on', 'The most valuable moment of the day is happening. Two experts disagree about a word that everybody uses.', 'Eighteen people wait, and after another ten minutes they look at their phones.'],
      ['A pink note, and go on', 'The hot spot is visible to everybody. The wall gets finished, and the two can clear it up tomorrow with real cases.', 'The energy is gone tomorrow. Many pink notes are never looked at again.']],
    look: ['You didn’t decide the argument yourself.', 'You wrote something on the wall in both cases.', 'You named a person or a date for the next step.'],
    twist: ['A receptionist says quietly: “I call the customer when it says finished. Twice last week, the car then went back into the shop.”', 'Now you know what depends on the word, and who is hurt by it. Two events instead of one, “Repair completed” and “Test drive passed”, and the call belongs to the second one. That took a minute and was worth the wait.'],
    after: 'Often the quietest person in the room has the example that settles it.'
  }
];
