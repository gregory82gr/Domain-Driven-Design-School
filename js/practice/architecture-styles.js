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
  }
];
