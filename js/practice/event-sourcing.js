/* Practice steps: Event sourcing. The format is described in js/practice.js. */
DDD.practice['event-sourcing'] = [
  {
    kind: 'sort', title: 'Three things with events',
    task: 'What is the sentence about?',
    groups: [['es', 'event sourcing'], ['msg', 'messages to others'], ['aud', 'audit trail']],
    items: [
      ['We load the account by adding up all its bookings', 'es', 'The events are the storage.'],
      ['Compliance learns that a cause was established', 'msg', 'News for another context.'],
      ['Next to the table there is a list for the auditor', 'aud', 'The table is still the truth.'],
      ['We build the list of open cases from scratch', 'es', 'A projection, created again from the events.'],
      ['If the log and the table differ, the table is right', 'aud', 'With event sourcing, there is nothing it could differ from.']],
    after: 'The test question: “If you deleted the current state, could you calculate it again?” Only then is it event sourcing.'
  },
  {
    kind: 'gaps', title: 'The oldest example in the world',
    task: 'An account whose balance is never stored. Complete it.',
    code: `
public abstract record AccountEvent;
public sealed record PaidIn(decimal Amount) : AccountEvent;
public sealed record PaidOut(decimal Amount) : AccountEvent;

public sealed class SourcedAccount
{
    private readonly List<AccountEvent> _events = [];
    public decimal Balance { get; private set; }

    public static SourcedAccount [[Replay]](IEnumerable<AccountEvent> history)
    {
        var account = new SourcedAccount();
        foreach (var e in history) account.[[Apply]](e);
        return account;
    }

    public void PayOut(decimal amount)
    {
        if (amount > Balance) [[throw]] new InvalidOperationException("Not enough money.");
        var e = new PaidOut(amount);
        Apply(e);
        _events.Add(e);
    }

    private void Apply(AccountEvent e) => Balance += e switch
    {
        PaidIn i => i.Amount,
        PaidOut o => [[-]]o.Amount,
        _ => 0
    };
}`,
    hints: ['play everything again.', 'what is done with each old event?', 'the rule is checked before something happens.', 'the money leaves.'],
    after: 'The rule is in <code>PayOut</code> and not in <code>Apply</code>. If the bank introduces a stricter limit tomorrow, old withdrawals must still be loaded.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'How warm was it at nine? Write <code>public static class History</code> with <code>public static decimal? ValueAt(IEnumerable&lt;Measured&gt; events, DateTimeOffset moment)</code>. It returns the value of the last event that is not later than <code>moment</code>, or <code>null</code> if there is none. The events are already sorted.',
    start: `public sealed record Measured(decimal Value, DateTimeOffset At);

`,
    checks: [
      ['the method in a static class', /public static class History\{.*public static decimal\?ValueAt\(IEnumerable<Measured>events,DateTimeOffset moment\)/s, '<code>public static decimal? ValueAt(IEnumerable&lt;Measured&gt; events, DateTimeOffset moment)</code>'],
      ['only events up to this moment', /\.At<=moment|moment>=\w+\.At|\.At>moment/, '<code>e.At &lt;= moment</code>'],
      ['the last one of them', /LastOrDefault\(|foreach/, '<code>events.LastOrDefault(e => e.At &lt;= moment)</code>'],
      ['null if there is none', /\?\.Value|null/, '<code>?.Value</code>']],
    solution: `
public sealed record Measured(decimal Value, DateTimeOffset At);

public static class History
{
    public static decimal? ValueAt(IEnumerable<Measured> events, DateTimeOffset moment) =>
        events.LastOrDefault(e => e.At <= moment)?.Value;
}`,
    after: 'You have just answered a question about the past that nobody had thought of when the data was stored. That is the real strength of a history.'
  },
  {
    kind: 'spot', title: 'Yesterday’s events, today’s rules',
    task: 'A gift card is stored as events. A new law allows at most 150 € per card. After the change, old cards can’t be loaded any more. <b>One</b> line is the reason. Tap it.',
    code: `
public sealed record Loaded(decimal Amount);

public sealed class GiftCard
{
    private readonly List<Loaded> _new = [];
    public decimal Balance { get; private set; }
    public IReadOnlyList<Loaded> NewEvents => _new;

    public static GiftCard From(IEnumerable<Loaded> history)
    {
        var card = new GiftCard();
        foreach (var e in history) card.Apply(e);
        return card;
    }

    public void Load(decimal amount)
    {
        if (Balance + amount > 150) throw new InvalidOperationException("At most 150 €.");
        var e = new Loaded(amount);
        Apply(e);
        _new.Add(e);
    }

    private void Apply(Loaded e) => Balance = Balance + e.Amount <= 150 ? Balance + e.Amount : throw new InvalidOperationException();
}`,
    flaws: [['private void Apply(Loaded e)', 'Apply checks the rule of today against the past. A card that got 200 € two years ago really exists. Applying only calculates: <code>Balance += e.Amount</code>.']],
    fine: [['Balance + amount > 150', 'Here something new is decided, so today’s rule is in the right place.'], ['card.Apply(e)', 'This replays the history. It is right as long as Apply doesn’t refuse anything.'], ['_new.Add(e)', 'New events are collected for saving.']],
    after: 'Deciding may say no. Remembering may not.'
  },
  {
    kind: 'judge', title: 'The event with a mistake',
    task: 'In a system with event sourcing, a clerk entered a donation of 5,000 € instead of 50 €. The event has been stored for three days, and a report has already been sent. How do you correct it?',
    options: [
      ['A new event <code>DonationCorrected</code>', 'The history stays true: first there was a mistake, then a correction. Everybody can see who did what, and the report can be explained.', 'Each projection has to understand the new event. If one is forgotten, it still shows 5,000 €.'],
      ['Change the stored event', 'The number is simply wrong, and three days are short. After a new calculation, everything is right, and no code has to change.', 'The report that was sent now contradicts the history. And if events may be changed once, nobody can rely on them any more.']],
    look: ['You thought of the report that is already outside.', 'You asked what the auditors want to see.', 'You saw the price of each new kind of event.'],
    twist: ['It turns out that the event also contains the private address of the donor, who asks for it to be deleted.', 'This is another question. An amount is corrected with a new event, but the right to deletion can’t be fulfilled by adding something. One usual way is to keep personal data outside the events from the start. Ask a lawyer before you decide.'],
    after: 'In accounting, nobody has used an eraser for a long time. A wrong entry gets a counter-entry.'
  }
];
