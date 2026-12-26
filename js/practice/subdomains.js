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
  },
  {
    kind: 'spot', title: 'Core, or only important?',
    task: 'A company delivers meals to schools. It wins customers because it plans menus for children with allergies better than anybody else. A list from its strategy meeting has <b>two</b> wrong labels. Tap them.',
    lines: [
      'Planning menus with allergies: core.',
      'Paying the wages: core, because nobody comes to work without them.',
      'Planning the routes of the vans: supporting.',
      'Sending invoices: generic.',
      'The list of allergens for each ingredient: generic, because every kitchen has one.'],
    flaws: [['Paying the wages', 'It is important, and still generic. No school chooses this company because of its payroll. Buy it.'], ['list of allergens', 'It feeds the core directly. If this company knows it better than others, it is part of what makes it special.']],
    fine: [['routes of the vans', 'Needed and a little special: meals must arrive warm. But customers don’t come for the routes.'], ['Sending invoices', 'The same for everybody. A good candidate for a bought product.']],
    after: '“We can’t live without it” means critical. “They choose us because of it” means core.'
  },
  {
    kind: 'judge', title: 'Two good developers',
    task: 'A small insurance company for bicycles has six developers. Two of them are very experienced. The core is estimating the risk of theft. But the program for payments is old and breaks every month. Where do the two work in the next half year?',
    options: [
      ['On the estimate of theft', 'That is why the company exists. If its best people always repair something else, competitors will be better in a year.', 'Each month, payments break again, and four less experienced people have to deal with it.'],
      ['On the payments', 'A company that pays late loses its customers, no matter how clever its estimates are. First the fire, then the future.', 'Half a year easily becomes two. The important never wins against the urgent by itself.']],
    look: ['You separated “core” from “critical”.', 'You asked if payments could be bought.', 'You put a date or a limit on your decision.'],
    twist: ['A provider offers payments as a service, for less than the salary of one developer.', 'Payments are generic, so buying is a natural answer. The question changes: who is responsible for the move, and how do our own words stay protected? For a few weeks, that is worth one of the two.'],
    after: 'The words core, supporting and generic are useful only if somebody works somewhere else on Monday.'
  }
];
