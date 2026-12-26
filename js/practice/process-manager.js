/* Practice steps: Process managers and sagas. The format is described in js/practice.js. */
DDD.practice['process-manager'] = [
  {
    kind: 'sort', title: 'Policy or process?',
    task: 'Is one sentence without a memory enough, or do you need a process with a state?',
    groups: [['pol', 'policy'], ['pro', 'process manager']],
    items: [
      ['Whenever a flood is detected, open a case', 'pol', 'One event, one reaction.'],
      ['If nobody has paid after 7 days, cancel the order', 'pro', 'Somebody has to remember when it began.'],
      ['Ship when the payment <b>and</b> the approval have arrived, in any order', 'pro', 'It has to remember the first one until the second one comes.'],
      ['Whenever somebody moves, change the delivery address', 'pol', 'No waiting, no memory.'],
      ['Book the flight, then the hotel. If there is no hotel, cancel the flight', 'pro', 'Several steps with a way back: a saga.']],
    after: 'The words “if not”, “and” and “after 7 days” are good signs for a process.'
  },
  {
    kind: 'gaps', title: 'Two signatures',
    task: 'A payment is released when two people have signed, in any order. After 48 hours it expires. Complete it.',
    code: `
public sealed class Release(DateTimeOffset requestedAt)
{
    private readonly HashSet<string> _signedBy = [];
    public DateTimeOffset? ReleasedAt { get; private set; }
    public bool Expired { get; private set; }

    public void Signed(string person, DateTimeOffset at)
    {
        if (Expired || ReleasedAt [[is not null]]) return;
        _signedBy.[[Add]](person);                      // twice the same person counts once
        if (_signedBy.Count == [[2]]) ReleasedAt = at;
    }

    public void LookAtTheClock(DateTimeOffset now)
    {
        if (ReleasedAt is null && now > requestedAt + TimeSpan.FromHours([[48]])) Expired = true;
    }
}`,
    hints: ['if it is already released, nothing changes.', 'a set knows no duplicates.', 'the four-eyes principle.', 'how long do we wait?'],
    after: 'The <code>HashSet</code> does two things at once: the same message twice is harmless, and nobody can sign twice.'
  },
  {
    kind: 'order', title: 'One tick of the timer',
    task: 'Put in order what happens once a minute.',
    items: [
      ['Load all processes that aren’t done yet', 'The old ones are of no interest.'],
      ['Let each one look at the clock', 'Here they are. Is somebody late?'],
      ['The process remembers “already reminded”', 'It is too late. What must not happen a second time?'],
      ['A message about the reminder is put into the outbox', 'It is remembered. Who carries it out?'],
      ['Save both together', 'Two changes, and between them the power could fail.'],
      ['The relay sends the message', 'Only now does something leave the house.']],
    after: 'If two servers tick at the same moment, the version of the process makes one of the two saves fail. So there is one reminder.'
  },
  {
    kind: 'spot', title: 'What if nothing comes?',
    task: 'A process follows a visa application: photo and payment must arrive within 14 days. <b>One</b> line forgets something that has already arrived. Tap it.',
    code: `
public sealed class VisaProcess(DateTimeOffset startedAt)
{
    private bool _photo;
    private bool _payment;

    public bool IsComplete => _photo && _payment;
    public bool IsExpired { get; private set; }

    public void PhotoArrived() => _photo = true;
    public void PaymentArrived() { _payment = true; _photo = false; }

    public void Tick(DateTimeOffset now)
    {
        if (!IsComplete && now - startedAt > TimeSpan.FromDays(14)) IsExpired = true;
    }
}`,
    flaws: [['void PaymentArrived', 'Whoever sends the photo first and then pays loses the photo. Messages can arrive in any order, and each one should only add what it knows.']],
    fine: [['void Tick', 'A clock notices what doesn’t happen. Without it, an application would wait forever.'], ['IsComplete => _photo && _payment', 'The state follows from the facts, in any order.'], ['void PhotoArrived', 'It adds one fact, and it is harmless when it comes twice.']],
    after: 'Test all orders: photo then payment, payment then photo, one of them twice, one of them never.'
  },
  {
    kind: 'write', title: 'The dog that didn’t bark',
    task: 'After an online exam ends, the teacher has 7 days to enter the grade. Write <code>public sealed class GradingProcess(DateTimeOffset examEndedAt)</code>. <code>GradeEntered()</code> remembers that the grade is there. <code>Tick(DateTimeOffset now)</code> sets <code>ReminderNeeded</code> to true when more than 7 days have passed and there is no grade. If the grade comes later, no reminder is needed any more. Others can only read <code>ReminderNeeded</code>.',
    start: `public sealed class GradingProcess(DateTimeOffset examEndedAt)
{
    private bool _graded;

}
`,
    checks: [
      ['others can only read <code>ReminderNeeded</code>', /public bool ReminderNeeded\{get;private set;\}/, 'write <code>public bool ReminderNeeded { get; private set; }</code>'],
      ['the grade is remembered', /void GradeEntered\(\)[\s\S]*?_graded=true;/, 'in <code>GradeEntered</code>: <code>_graded = true;</code>'],
      ['a late grade takes the reminder back', /void GradeEntered\(\)[\s\S]*?ReminderNeeded=false;/, 'in <code>GradeEntered</code>, also set <code>ReminderNeeded = false;</code>'],
      ['the clock asks if there is a grade', /void Tick\(DateTimeOffset now\)[\s\S]*?!_graded/, 'in <code>Tick</code>, look at <code>!_graded</code> first.'],
      ['more than 7 days', /(now-examEndedAt>TimeSpan\.FromDays\(7\)|now>examEndedAt\.AddDays\(7\)|now>examEndedAt\+TimeSpan\.FromDays\(7\)|examEndedAt\.AddDays\(7\)<now)/, '<code>now - examEndedAt &gt; TimeSpan.FromDays(7)</code>'],
      ['then the reminder is needed', /void Tick[\s\S]*?ReminderNeeded=(true|!_graded)/, '<code>ReminderNeeded = true;</code>']],
    solution: `
public sealed class GradingProcess(DateTimeOffset examEndedAt)
{
    private bool _graded;
    public bool ReminderNeeded { get; private set; }

    public void GradeEntered()
    {
        _graded = true;
        ReminderNeeded = false;
    }

    public void Tick(DateTimeOffset now)
    {
        if (!_graded && now - examEndedAt > TimeSpan.FromDays(7)) ReminderNeeded = true;
    }
}`,
    after: 'No event says “the grade didn’t come”. Only a clock can notice it. And the time comes in from outside, so that a test doesn’t have to wait for seven days.'
  },
  {
    kind: 'judge', title: 'Who leads the dance?',
    task: 'In a flower shop, an order leads to: payment, bouquet, delivery, thank-you mail. Each step reacts to the event of the step before it. It works. Now the owner asks: “Where is order 4711?”, and nobody can say it quickly. Do you introduce a process manager?',
    options: [
      ['Yes, one place that follows each order', 'The question gets an answer in one place. The process also notices when a bouquet isn’t ready after two hours.', 'A new component knows the way of all orders. If somebody puts rules about bouquets into it, it becomes the center of everything.'],
      ['No, a read model is enough', 'The owner wants to <em>see</em> something. A table that listens to all four events shows the state without leading anybody.', 'It shows what happened. It doesn’t react if something fails to happen.']],
    look: ['You separated “see where it is” from “do something when it stops”.', 'You asked how often an order gets stuck, and who notices it today.', 'You began with the smaller solution, or gave a reason not to.'],
    twist: ['On Valentine’s Day, eleven bouquets were paid and never tied. Nobody noticed it until customers called.', 'Something didn’t happen, and nobody reacted. A table could have shown it, if somebody had looked. A deadline that reports by itself is the work of a process manager.'],
    after: 'Look for the missing event. If a missing event must have consequences, somebody has to hold a clock.'
  }
];
