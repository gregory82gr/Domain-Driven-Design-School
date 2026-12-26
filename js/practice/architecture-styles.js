/* Practice steps: Hexagonal, onion, clean, vertical slices. The format is described in js/practice.js. */
DDD.practice['architecture-styles'] = [
  {
    kind: 'sort', title: 'Which arrangement fits?',
    task: 'Six parts of a system. Would you begin with a model in the middle, or with simple slices?',
    groups: [['model', 'model in the middle'], ['slice', 'simple slices']],
    items: [
      ['Limits and approvals for payments, with 30 rules', 'model', 'Many rules that belong together need a common home.'],
      ['A list of branches with their opening hours', 'slice', 'It stores and shows. A few steps are enough.'],
      ['The investigation of an incident, with evidence and a verdict', 'model', 'The rules cover several objects, and mistakes are expensive.'],
      ['Twelve reports that only read', 'slice', 'Each report is a slice of its own. None of them changes anything.'],
      ['The interest calculation, which is checked by auditors', 'model', 'It should be small, protected and easy to test.'],
      ['Settings of the user, such as language and colors', 'slice', 'There is hardly a rule here that you could protect.']],
    after: 'This is a beginning and not a law. If a simple slice collects rules, it is time to move them into a model.'
  },
  {
    kind: 'gaps', title: 'A slice that asks the aggregate',
    task: 'The slice may load the case and ask it. The rule must stay in the case. Complete it.',
    code: `
public sealed class Case
{
    private readonly List<string> _evidence = [];
    public bool IsClosed { get; private set; }
    public void Add(string evidence) => _evidence.Add(evidence);

    public void Close()
    {
        if (_evidence.Count == [[0]]) throw new InvalidOperationException("No evidence.");
        IsClosed = true;
    }
}

public static class CloseCase
{
    public sealed record [[Command]](string CaseId);

    public sealed class Handler(Func<string, Case> load, Action<Case> [[save]])
    {
        public void Handle(Command command)
        {
            var item = load(command.CaseId);
            item.[[Close]]();
            save(item);
        }
    }
}`,
    hints: ['when is there no evidence?', 'the handler gets it as its input.', 'the last step of the handler uses it.', 'the method of the case that knows the rule.'],
    after: 'Look for the word “evidence” in the slice. It isn’t there, and that is right: the rule has one home.'
  },
  {
    kind: 'spot', title: 'Where do these come from?',
    task: 'A colleague prepares a talk about architecture. <b>Two</b> sentences on the slides are wrong. Tap them.',
    lines: [
      'In the hexagonal, onion and clean architecture, references point to the model in the middle.',
      'The clean architecture was developed as a part of DDD.',
      'Vertical slices put together what changes together.',
      'Ports are interfaces, and adapters connect them to the world.',
      'If you use slices, each slice is a bounded context.',
      'A system may use an onion in one context and slices in another.'],
    flaws: [['as a part of DDD', 'Robert C. Martin described it in 2012 and named several earlier architectures. It doesn’t come from DDD, but it leaves room for a model.'], ['each slice is a bounded context', 'A slice is one use case. A bounded context has one language and usually many use cases.']],
    fine: [['onion in one context', 'Right. The arrangement is a decision inside a context.'], ['Ports are interfaces', 'Good enough for a slide. More exactly, a port is a conversation with the outside, and in C# we usually write it as an interface.']],
    after: 'Those drawings answer: “What may depend on what?” DDD asks: “What does it mean?”'
  },
  {
    kind: 'judge', title: 'Slices or an onion?',
    task: 'A new context for a car park: 18 use cases, almost all of them simple. Only one is difficult: the fee, with special days, subscriptions and lost tickets. The team wants <b>one</b> style for the whole context. Which?',
    options: [
      ['Vertical slices', 'Seventeen simple cases stay short, each in one place. The difficult one calls a small model for the fee.', 'You have to make sure that the rules of the fee stay in the model and are not copied into three slices.'],
      ['An onion', 'The model is in the middle and protected. Everybody knows where the rules live, even in two years.', 'Seventeen simple cases pass through layers that do nothing for them.']],
    look: ['You found a home for the rules of the fee in both answers.', 'You looked at the use cases and not at fashion.', 'You asked if it really has to be one style.'],
    twist: ['The city wants three new kinds of fees, and the 17 simple cases won’t change this year.', 'All the change is in the model of the fee. It must be protected and quick to test, whatever is around it. With slices, this means: take the model out into its own small project.'],
    after: 'Both answers work if the rules have one home. Both fail if they don’t.'
  }
];
