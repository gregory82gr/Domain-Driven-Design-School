/* Practice steps: DDD in one example. The format is described in js/practice.js. */
DDD.practice['two-truths'] = [
  {
    kind: 'sort', title: 'Which context owns it?',
    task: '<b>Incident Analysis</b> asks what was damaged and what to do about it. <b>Diagnostics</b> asks what started the chain. Who decides each of these facts?',
    groups: [['ia', 'Incident Analysis'], ['rc', 'Diagnostics']],
    items: [
      ['The bearing of RCP-1B is worn', 'ia', 'It is damage, and it leads to a repair.'],
      ['The hypothesis \u201Csensor FT-7\u201D was ruled out', 'rc', 'Ruling out a candidate is part of looking for the origin.'],
      ['A new bearing was ordered on Monday', 'ia', 'It is an action after the damage was found.'],
      ['The verdict: FV-104, signed by an engineer', 'rc', 'Only one context may issue a verdict. The other one can show it.'],
      ['The evidence that the valve reacted too slowly', 'rc', 'It supports a hypothesis about the origin.']],
    after: 'Both contexts talk about the same incident, and only the number is shared.'
  },
  {
    kind: 'order', title: 'Before you draw a border',
    task: 'Two reports disagree about \u201Cthe cause\u201D. Put your steps in order.',
    items: [
      ['Put the two statements side by side', 'Start with what people actually wrote.'],
      ['Ask each team what it does with the answer', 'You have the statements. Now find out what they are for.'],
      ['Decide: one question or two?', 'You know what each team needs. Is it the same thing?'],
      ['Give each meaning its own name', 'There are two meanings with one name, and that is the trouble.'],
      ['Decide which context owns each fact', 'The names are clear. Who may change what?']],
    after: 'Only now is it time to write a class.'
  },
  {
    kind: 'gaps', title: 'Translate at the border',
    task: 'Incident Analysis learns about a verdict. It keeps its own small copy and doesn\u2019t let anybody change it. Complete the code.',
    code: `
public record Verdict(string IncidentId, string Origin, string SignedBy);   // owned by Diagnostics

public record ReportedOrigin(string Component);                             // the words of Incident Analysis

public class IncidentReport(string incidentId)
{
    public string IncidentId { get; } = incidentId;
    public ReportedOrigin? Origin { get; [[private]] set; }

    public void Learn(Verdict verdict)
    {
        if (verdict.IncidentId [[!=]] IncidentId) throw new ArgumentException("Another incident");
        Origin = new [[ReportedOrigin]](verdict.[[Origin]]);
    }
}`,
    hints: ['everybody may read it, but only this class may set it.', 'refuse when the two ids are <em>different</em>.', 'which type belongs to Incident Analysis?', 'which part of the verdict answers \u201Cwhat started it?\u201D'],
    after: 'The report has no idea what a hypothesis is, and it doesn\u2019t need to.'
  },
  {
    kind: 'spot', title: 'The shared record',
    task: 'A hospital wants one record of a stay for everybody. The code compiles and all tests are green. Tap the <b>one</b> member where two meanings have been squeezed into one.',
    code: `
public sealed record StayId(Guid Value);

public sealed class Stay(StayId id, DateOnly arrivedOn)
{
    public StayId Id { get; } = id;
    public DateOnly ArrivedOn { get; } = arrivedOn;
    public string? Ward { get; set; }

    // doctors: the patient is healthy enough; accounting: the bill is paid
    public bool IsFinished { get; set; }
}`,
    flaws: [['bool IsFinished', 'Two departments ask two different questions and get one answer. If accounting sets it to true, a doctor believes that the patient may go home.']],
    fine: [['ArrivedOn', 'The day of arrival is the same fact for everybody. One context owns it, and the others may copy it.'], ['StayId Id', 'The id is exactly what both sides should share.'], ['string? Ward', 'It may be empty for a while. That isn’t beautiful, but it has one meaning.']],
    after: 'The comment gives it away. If you need “for these it means …, for those it means …”, you have found two models.'
  },
  {
    kind: 'judge', title: 'One number for the board',
    task: 'Sales reports 1,240 customers, and support reports 1,410. The board wants one number by Friday. Sales counts whoever has a contract. Support counts whoever may call, including people with a trial version. What do you propose?',
    options: [
      ['Two numbers with two names', 'Both are right. “Customers with a contract” and “people we support” each answer a question, and nobody has to give up the own work.', 'The board asked for one number. Somebody has to explain why there are two, and explain it well.'],
      ['One official definition', 'A company needs a number that can be compared from year to year. For the report, one definition wins, and it is written down.', 'If the definition moves from the report into the programs, one department loses the number that it works with.']],
    look: ['You asked which question the board wants to answer.', 'You kept the report apart from the models in the programs.', 'You gave each number a name that explains it.'],
    twist: ['You learn that 60 people with a contract are missing in the support system.', 'This is no second meaning. By its own definition, support should know them. So there are two meanings <em>and</em> a mistake, and each needs its own answer.'],
    after: 'Before you repair a difference, ask if it is one question with a wrong answer, or two questions.'
  }
];
