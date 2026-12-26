/* Practice steps: Modular monolith. The format is described in js/practice.js. */
DDD.practice['modular-monolith'] = [
  {
    kind: 'sort', title: 'What helps?',
    task: 'A team complains. Do they need better <b>borders</b>, or separate <b>operation</b>?',
    groups: [['bord', 'better borders'], ['net', 'separate operation']],
    items: [
      ['“Each small change touches five folders.”', 'bord', 'With services, it would touch five services.'],
      ['“The evaluation of images needs graphics cards, and nothing else does.”', 'net', 'Two parts with different needs for hardware.'],
      ['“Nobody understands who changes this table.”', 'bord', 'Give it an owner.'],
      ['“The public page gets 1,000 times as many requests as the administration.”', 'net', 'They should be able to grow separately.'],
      ['“If we rename something, reports break.”', 'bord', 'Somebody is using the inside of somebody else.']],
    after: 'The first kind of complaint is much more frequent. A network doesn’t cure it.'
  },
  {
    kind: 'gaps', title: 'Close the door',
    task: 'The module <code>Billing</code> shows only one interface. Complete it.',
    code: `
public [[interface]] IBilling
{
    decimal OpenAmount(string customerId);
}

[[internal]] sealed class Ledger
{
    private readonly Dictionary<string, decimal> _open = [];
    public void Book(string customerId, decimal amount) => _open[customerId] = AmountFor(customerId) + amount;
    public decimal AmountFor(string customerId) => _open.GetValueOrDefault(customerId);
}

internal sealed class BillingService(Ledger ledger) : [[IBilling]]
{
    public decimal OpenAmount(string customerId) => ledger.AmountFor(customerId);
}

[[public]] static class BillingModule
{
    public static IBilling Start() => new BillingService(new Ledger());
}`,
    hints: ['what others see, without knowing how it works.', 'only visible in this project.', 'which promise does the service keep?', 'the host has to be able to call it.'],
    after: 'If <code>Ledger</code> becomes a table or a foreign service tomorrow, no other module notices.'
  },
  {
    kind: 'spot', title: 'Through the wall',
    task: 'One program, two modules. <code>Library.Loans</code> may use only the public interface of <code>Library.Members</code>. <b>Two</b> lines go through the wall. Tap them.',
    code: `
namespace Library.Members
{
    public interface IMembers { bool MayBorrow(Guid memberId); }

    public static class MembersTables
    {
        public static readonly Dictionary<Guid, int> OpenFees = [];
    }
}

namespace Library.Loans
{
    public sealed class LendBook(Members.IMembers members)
    {
        public bool Handle(Guid memberId)
        {
            if (!members.MayBorrow(memberId)) return false;
            if (Members.MembersTables.OpenFees.GetValueOrDefault(memberId) > 10) return false;
            Members.MembersTables.OpenFees[memberId] = 0;
            return true;
        }
    }
}`,
    flaws: [['GetValueOrDefault', 'Loans reads the table of the other module and knows its rule about fees. The question should be part of <code>MayBorrow</code>.'], ['[memberId] = 0', 'It even writes into the foreign table: the fees are gone, and Members doesn’t know why.']],
    fine: [['members.MayBorrow(memberId)', 'The front door. Loans asks, and Members decides.'], ['interface IMembers', 'This is what the module shows to others.'], ['class MembersTables', 'If it were <code>internal</code> in a project of its own, the compiler would have refused the other two lines.']],
    after: 'In one program, such a line is written in a minute. Therefore a module needs a guard: <code>internal</code>, projects, or a test.'
  },
  {
    kind: 'judge', title: 'A join over two modules',
    task: 'In your modular monolith, the monthly report needs data from Sales and Warehouse. With one SQL join over both schemas, it is done in an hour. Over the interfaces, it takes two days and runs more slowly. What do you do?',
    options: [
      ['The join, marked and only for reading', 'A report changes nothing. If it stands in a visible place with the name of its owner, everybody knows what breaks when a table changes.', 'The tables of two modules now have a reader who isn’t in the contract. The second report will follow soon.'],
      ['Data for reports that the modules deliver', 'Each module offers a view or sends events. Inside, it can change what it wants.', 'Two days for one report, and again for the next one. The business doesn’t see the reason.']],
    look: ['You treated reading differently from writing.', 'You made sure that somebody notices when a table changes.', 'You asked how many reports will follow.'],
    twist: ['Warehouse will change its tables completely next month.', 'With the join, the report breaks on that day. A view that belongs to Warehouse would be a middle way: the report reads it, and Warehouse promises to keep it stable. This costs half a day and not two.'],
    after: 'A rule of the house may have exceptions. They need a name, an owner and a place where everybody can see them.'
  }
];
