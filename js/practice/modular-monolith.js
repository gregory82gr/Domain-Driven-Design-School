/* Practice steps: The modular monolith. The format is described in js/practice.js. */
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
  }
];
