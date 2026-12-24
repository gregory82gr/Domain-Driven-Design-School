/* Practice steps: Aggregate roots. The format is described in js/practice.js. */
DDD.practice['aggregate-roots'] = [
  {
    kind: 'sort', title: 'Door or window?',
    task: 'The aggregate <code>CommandPlan</code> of a satellite has steps and an approval. Which lines go through the root?',
    groups: [['door', 'through the root'], ['window', 'around the root']],
    items: [
      ['<code>plan.AddStep(heaterOff, at)</code>', 'door', 'The plan can refuse, for example after the approval.'],
      ['<code>plan.Steps.Add(heaterOff)</code>', 'window', 'The list is changed. The plan doesn’t notice.'],
      ['<code>plan.Steps[6].At = later</code>', 'window', 'The part changes, and perhaps two steps now overlap.'],
      ['<code>plan.MoveStep(7, later)</code>', 'door', 'The plan can check the order of all steps.'],
      ['<code>UPDATE PlanSteps SET At = …</code>', 'window', 'The fastest way around every rule.'],
      ['<code>plan.ApproveBy(engineer, now)</code>', 'door', 'It says what people do.']],
    after: 'Look for assignments and for methods of a list. They are usually the windows.'
  },
  {
    kind: 'gaps', title: 'Close the windows',
    task: 'After the approval, nobody may add a step. Complete the root.',
    code: `
public sealed record Step(string Command, DateTimeOffset At);

public sealed class CommandPlan(string id)
{
    private readonly List<Step> [[_steps]] = [];

    public string Id { get; } = id;
    public string? ApprovedBy { get; [[private]] set; }
    public IReadOnlyList<Step> Steps => _steps.[[AsReadOnly]]();

    public void AddStep(Step step)
    {
        if (ApprovedBy [[is not|!=]] null) throw new InvalidOperationException("An approved plan doesn't change.");
        _steps.Add(step);
    }

    public void Approve(string engineer)
    {
        if (_steps.Count == [[0]]) throw new InvalidOperationException("There is nothing to approve.");
        ApprovedBy = engineer;
    }
}`,
    hints: ['the private field that the methods use.', 'who may set the approval?', 'a view that can’t be cast back to the list.', 'when is the plan approved?', 'how many steps does an empty plan have?'],
    after: '<code>Step</code> is a record that can’t change, so the list and its content are both safe.'
  },
  {
    kind: 'order', title: 'Find the root',
    task: 'You get a group of connected classes from a bank. Put the steps in order.',
    items: [
      ['Write down the rules that need more than one of the objects', 'Begin with the rules, not with the classes.'],
      ['Draw a circle around the objects that one such rule needs', 'You have a rule. Which objects does it touch?'],
      ['Ask which object in the circle people call by its own number', 'You have a group. Who speaks for it?'],
      ['Move every change into methods of this object', 'You have the root. How do the others reach it?'],
      ['Take away the public setters of the parts', 'The door exists. What about the windows?']],
    after: 'If the third step gives you two answers, go back to the second one: perhaps there are two circles.'
  }
];
