/* Practice steps: Eventual consistency. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'Silently old',
    task: 'A page of a ski resort shows if a lift is running. The information arrives by messages and can be late. <b>One</b> line hides this from the reader. Tap it.',
    code: `
public sealed class LiftBoard
{
    private bool _isRunning;
    private DateTimeOffset? _lastNews;

    public void Apply(bool isRunning, DateTimeOffset at)
    {
        if (_lastNews is { } known && at <= known) return;
        _isRunning = isRunning;
        _lastNews = at;
    }

    public string Text(DateTimeOffset now)
    {
        if (_lastNews is null) return "No information yet";
        if (now - _lastNews > TimeSpan.FromMinutes(10)) return _isRunning ? "Running" : "Closed";
        return (_isRunning ? "Running" : "Closed") + ", as of " + _lastNews.Value.ToString("HH:mm");
    }
}`,
    flaws: [['TimeSpan.FromMinutes(10)', 'Of all cases, the time is missing when the news is old. After an hour without a message, the page still says “Running” as if it were sure.']],
    fine: [['No information yet', 'Honest: it doesn’t pretend to know anything.'], ['at <= known', 'Messages can arrive in the wrong order. Old news must not replace newer news.'], ['as of', 'The state with its time. This is how it should look.']],
    after: 'Better: “No news since 09:40. Please ask at the lift.” A display may be late, but it must not hide it.'
  },
  {
    kind: 'judge', title: 'Two people, one last room',
    task: 'A small hotel sells rooms on its own page and on a portal. The portal learns about bookings one to two minutes later. Now and then, the last room is sold twice. What do you propose?',
    options: [
      ['Accept it and have a plan', 'It happens a few times a year. A friendly call, a room next door, a dinner: that costs less than any perfect solution.', 'For a guest who arrives at midnight, a friendly plan isn’t enough. Somebody has to be there to carry it out.'],
      ['Keep the last room away from the portal', 'If only two rooms are left, the portal shows none. No room is sold twice there, and the solution is one line.', 'On some days, a room stays empty that the portal would have sold.']],
    look: ['You asked how often it happens and what it costs.', 'You saw that the hotel decides this, and not the developers.', 'You didn’t propose one transaction across two companies.'],
    twist: ['In August, there are 30 such cases in one month.', 'The price has changed, so the answer may change. In high season, the reserve is worth it. For the rest of the year, the plan is enough. A business rule can have a season.'],
    after: 'Eventual consistency is a business question: how late, how often, and what then?'
  }
];
