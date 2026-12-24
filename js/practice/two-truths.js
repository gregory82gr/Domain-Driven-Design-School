/* Practice steps: One incident, two truths. The format is described in js/practice.js. */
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
  }
];
