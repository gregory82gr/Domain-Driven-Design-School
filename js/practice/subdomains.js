/* Practice steps: Subdomains and core domain. The format is described in js/practice.js. */
DDD.practice.subdomains = [
  {
    kind: 'sort', title: 'A company that repairs elevators',
    task: 'The company is known for one thing: it notices faults <b>before</b> the elevator stops. Sort its parts.',
    groups: [['core', 'core'], ['sup', 'supporting'], ['gen', 'generic']],
    items: [
      ['Predicting faults from sensor data', 'core', 'It is what customers pay for.'],
      ['Planning the routes of its technicians', 'sup', 'It has special rules, such as who is certified for which elevator, but nobody chooses the company for it.'],
      ['Paying salaries', 'gen', 'Every company does it in the same way.'],
      ['The register of elevators and their parts', 'sup', 'The prediction can’t work without it, and no product fits exactly.'],
      ['Sending invoices', 'gen', 'Accounting software does it.']],
    after: 'If you put route planning into core, you weren’t foolish. Ask the owner: “If we could be excellent in one thing only?”'
  },
  {
    kind: 'sort', title: 'Which question is it?',
    task: 'Is the speaker asking “where do we want to be <b>special</b>?” or “what happens if it <b>fails</b>?”',
    groups: [['core', 'about core'], ['crit', 'about critical']],
    items: [
      ['“Our competitors take two days for a diagnosis. We take an hour.”', 'core', 'It is a difference that customers notice.'],
      ['“If this record is lost, we can’t prove anything to the authority.”', 'crit', 'It describes a consequence.'],
      ['“Which part should our best people work on?”', 'core', 'It is about investing effort.'],
      ['“Who is hurt if this value is wrong?”', 'crit', 'It is the first question of a hazard analysis.']],
    after: 'The people who answer the second question are often not the ones who answer the first.'
  },
  {
    kind: 'gaps', title: 'Keep a bought product at a distance',
    task: 'NEXUS-1 buys a service for text messages. Its class is called <code>SmsGatewayV2</code>. The rest of our code should only know our own words. Complete the wrapper.',
    code: `
// from the vendor, we can't change it
public class SmsGatewayV2
{
    public int SendMsg(string to, string body, int prio) => 0;    // 0 means OK
}

// our own words
public interface INotifyEngineer
{
    void CaseAssigned(string phone, string caseId);
}

public class SmsNotifier(SmsGatewayV2 gateway) : [[INotifyEngineer]]
{
    public void CaseAssigned(string phone, string caseId)
    {
        var result = gateway.[[SendMsg]](phone, $"You are responsible for case {caseId}.", 1);
        if (result [[!=]] 0) throw new InvalidOperationException($"The message was not sent (code {result}).");
    }
}`,
    hints: ['which interface contains our words?', 'what is the method of the vendor called?', '0 means OK, so any <em>other</em> number is a problem.'],
    after: 'The number 0 and the word <code>prio</code> stay in this class. If you change the vendor, you change one file.'
  }
];
