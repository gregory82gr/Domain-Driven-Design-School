/* Practice steps: A moment of disagreement. The format is described in js/practice.js. */
DDD.practice['eventual-consistency'] = [
  {
    kind: 'sort', title: 'Undo or compensate?',
    task: 'Something has to be taken back. Can you still undo it, or do you need something new?',
    groups: [['undo', 'undo (rollback)'], ['comp', 'compensate']],
    items: [
      ['Saving failed, and nothing was committed', 'undo', 'Nobody has seen anything.'],
      ['The mail with the wrong price is out', 'comp', 'Only a second mail helps.'],
      ['The amount was booked to the wrong account yesterday', 'comp', 'It is booked back. Both lines stay visible.'],
      ['The user presses “cancel” in the form', 'undo', 'It was only on the screen.'],
      ['The hotel room is booked, but no flight could be found', 'comp', 'Cancel the room, perhaps with a fee.']],
    after: 'The border is always the same: has somebody else seen it?'
  },
  {
    kind: 'gaps', title: 'Say how old it is',
    task: 'A display may show a value only if it is at most 10 seconds old. Complete it.',
    code: `
public readonly record struct Reading(decimal Bar, DateTimeOffset [[MeasuredAt]]);

public sealed class Display(TimeSpan maxAge)
{
    public string Show(Reading? reading, DateTimeOffset now) => reading switch
    {
        [[null]] => "no reading",
        { } r when now - r.MeasuredAt [[>]] maxAge => $"too old ({(now - r.MeasuredAt).TotalSeconds:0} s)",
        { } r => $"{r.[[Bar]]:0.0} bar"
    };
}`,
    hints: ['when was it true?', 'there may be nothing at all.', 'when is it too old?', 'the value itself.'],
    after: 'Three honest answers. The most dangerous display is the one that simply keeps showing the last value.'
  }
];
