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
  }
];
