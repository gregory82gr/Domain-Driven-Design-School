/* Practice steps: Agreements between parties. The format is described in js/practice.js. */
DDD.practice['agreements'] = [
  {
    kind: 'sort', title: 'Does the yes still count?',
    task: 'A band and a concert hall have agreed on <b>fee, date and equipment</b>. The manager of the hall says: “If one of these three changes, we talk again.” Then six messages arrive. What happens to the agreement?',
    groups: [['falls', 'talk again'], ['holds', 'it still counts']],
    items: [
      ['The fee is 1,800 € and not 2,000 €.', 'falls', 'The fee is one of the three.'],
      ['The hall has a new telephone number.', 'holds', 'Useful to know, but nobody has agreed on it.'],
      ['Friday instead of Saturday, for the same fee.', 'falls', 'The date is one of the three, even if the money stays the same.'],
      ['The band has corrected a typing mistake in its own name.', 'holds', 'It is the same band.'],
      ['The hall has no piano that evening.', 'falls', 'Equipment. For this band, it may be the most important point.'],
      ['The posters will be blue.', 'holds', 'If the band had cared about it, it would be the fourth point.']],
    after: 'You didn’t need any feeling for music. You needed the sentence of the manager. Without it, you would have had to guess about the posters.'
  },
  {
    kind: 'order', title: 'The life of a quote',
    task: 'A translator gets a request for a manual. Put the events in order, so that at the end everybody knows what was agreed.',
    items: [
      ['The customer asks for a price for 40 pages.', 'Somebody has to want something first.'],
      ['The translator sends revision 1: 40 pages, 1,200 €.', 'Now there is something that one could say yes to.'],
      ['The customer adds a chapter: it is 55 pages now.', 'Something changes before anybody has said yes.'],
      ['The translator sends revision 2: 55 pages, 1,650 €.', 'New pages, new price, new number.'],
      ['The customer accepts revision 2.', 'The yes names its number.'],
      ['The work begins.', 'Agreed comes before carried out.']],
    after: 'If the customer had only written “OK, please start”, you could argue for a long time: OK to which price?'
  },
  {
    kind: 'gaps', title: 'A menu for a wedding',
    task: 'A caterer proposes a menu, and the couple may accept it. The caterer can still change it before that. Complete the class.',
    code: `
public sealed class MenuProposal(string menu)
{
    public string Menu { get; private set; } = menu;
    public int Revision { get; private set; } = 1;
    public int? AcceptedRevision { get; private set; }

    public bool IsAccepted => AcceptedRevision == [[Revision]];

    public void Change(string menu)
    {
        if (menu == Menu) [[return]];
        Menu = menu;
        [[Revision++|Revision += 1|++Revision]];
    }

    public void Accept(int seenRevision)
    {
        if (seenRevision [[!=]] Revision)
            throw new InvalidOperationException("The menu has changed, please look again.");
        AcceptedRevision = [[seenRevision|Revision]];
    }
}`,
    hints: ['the yes counts only for the menu as it is now.', 'the same menu again: there is nothing to do.', 'the menu is a different one, so it needs the next number.', 'refuse if the couple has seen another menu.', 'keep which menu the yes belongs to.'],
    after: 'Nobody deletes the yes here. It stays, and it belongs to an old menu. So you can still see later that the couple had accepted the fish.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'An architect draws a plan for a kitchen, and the owner approves it. Write the class <code>KitchenPlan</code>. <code>Change(string drawing)</code> stores the new drawing, raises <code>Revision</code> and takes the approval away. <code>Approve(int seenRevision)</code> refuses an old revision. Others can read <code>IsApproved</code>.',
    start: `public class KitchenPlan
{
    public string Drawing { get; private set; } = "";
    public int Revision { get; private set; } = 1;

}
`,
    checks: [
      ['others can only read <code>IsApproved</code>', /public bool IsApproved ?\{ ?get; ?private set; ?\}/, 'write <code>public bool IsApproved { get; private set; }</code>'],
      ['<code>Change</code> raises the revision', /void Change\(string \w+\)[\s\S]*?(Revision ?\+\+|\+\+ ?Revision|Revision ?\+= ?1|Revision ?= ?Revision ?\+ ?1)/, 'in <code>Change</code>: write <code>Revision++;</code>'],
      ['<code>Change</code> takes the approval away', /void Change\(string \w+\)[\s\S]*?IsApproved ?= ?false/, 'the approval belonged to the old drawing: <code>IsApproved = false;</code>'],
      ['<code>Approve</code> refuses an old revision', /void Approve\(int (\w+)\)[\s\S]*?if ?\( ?(\1 ?(!=|<) ?Revision|Revision ?(!=|>) ?\1) ?\)[\s\S]*?throw /, 'in <code>Approve(int seenRevision)</code>: if <code>seenRevision</code> isn’t <code>Revision</code>, throw.'],
      ['and otherwise it approves', /IsApproved ?= ?true/, 'at the end of <code>Approve</code>: <code>IsApproved = true;</code>']],
    solution: `
public class KitchenPlan
{
    public string Drawing { get; private set; } = "";
    public int Revision { get; private set; } = 1;
    public bool IsApproved { get; private set; }

    public void Change(string drawing)
    {
        Drawing = drawing;
        Revision++;
        IsApproved = false;
    }

    public void Approve(int seenRevision)
    {
        if (seenRevision != Revision)
            throw new InvalidOperationException("The plan has changed, please look again.");
        IsApproved = true;
    }
}`,
    after: 'You could write the same class for a wedding menu. Then ask the architect: “May you move a socket by ten centimeters without asking?” With the answer, the two classes begin to differ.'
  },
  {
    kind: 'spot', title: 'The repair that became more expensive',
    task: 'A garage writes an estimate, and the customer accepts it. All tests are green, and still a customer was surprised by the bill. Tap the <b>two</b> lines through which it could happen.',
    code: `
public sealed class RepairEstimate
{
    private readonly List<(string Work, decimal Price)> _lines = [];

    public decimal Total => _lines.Sum(l => l.Price);
    public bool IsAccepted { get; private set; }

    public void Add(string work, decimal price)
    {
        if (price <= 0) throw new ArgumentOutOfRangeException(nameof(price));
        _lines.Add((work, price));
    }

    public void Remove(string work) => _lines.RemoveAll(l => l.Work == work);

    public void Accept() => IsAccepted = true;

    // the garage's rule: work begins only after the customer has accepted
    public bool MayStart => IsAccepted;
}`,
    flaws: [
      ['_lines.Add((work, price));', 'The estimate grows, and the yes stays. It was a yes to the old total.'],
      ['public void Accept()', 'Accept what? If the garage adds a line while the customer reads, nobody notices. The total or a revision has to come along.']],
    fine: [
      ['public void Remove(string work)', 'This makes the estimate cheaper. The garage says: “Nobody has ever complained about that.” Still, ask: perhaps the customer wanted exactly this work.'],
      ['if (price <= 0)', 'An honest check of the input. It doesn’t help against the flaw, and it does no harm.'],
      ['public bool MayStart', 'It says what the garage says. The rule is right, and it relies on a yes that is worth too little.'],
      ['public decimal Total', 'Calculated from the lines, so it is always right.']],
    after: 'Each method is correct if you read it alone. Search for the yes, and then for everything that can change after it.'
  },
  {
    kind: 'judge', title: 'One program for all approvals?',
    task: 'A company approves four things in four programs: vacations, invoices, contracts and orders. An architect proposes one service, “Approvals”, for all of them. What do you say?',
    options: [
      ['One service for all', 'Everybody finds their open approvals in one place. Reminders, deputies during vacations and the history are built once, and these parts really are the same.', 'The service doesn’t know what a contract is. If it also decides which changes end an approval, it has to learn all four domains.'],
      ['Each program keeps its own', 'What an approval means, and when it ends, stays with the people who know it. A new rule for contracts can’t break vacations.', 'Reminders and deputies are built four times. A manager has to look into four programs every morning.']],
    look: ['You separated what is the same (reminders, deputies, lists) from what only looks the same (what a yes means).', 'You said who decides if an approval still counts after a change.', 'You named the person who suffers from your choice.'],
    twist: ['The auditors want one list: who approved what, and when.', 'A list for reading doesn’t need a common model. Each program can report its approvals, and one <a href="#/technical/read-models">read model</a> collects them. The decision whether a yes counts stays where it is.'],
    after: 'The question is seldom “common or separate?”. It is: which part is common?'
  }
];
