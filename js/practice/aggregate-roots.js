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
  },
  {
    kind: 'spot', title: 'The window is open',
    task: 'The root <code>Recipe</code> of a pharmacy guards its ingredients: after the approval, nothing may change. The list is closed, and still <b>one</b> line leaves a window open. Tap it.',
    code: `
public sealed class Ingredient(string name, decimal milligrams)
{
    public string Name { get; } = name;
    public decimal Milligrams { get; set; } = milligrams;
}

public sealed class Recipe
{
    private readonly List<Ingredient> _ingredients = [];
    public IReadOnlyList<Ingredient> Ingredients => _ingredients.AsReadOnly();
    public bool IsApproved { get; private set; }

    public void Add(string name, decimal milligrams)
    {
        if (IsApproved) throw new InvalidOperationException("The recipe has been approved.");
        _ingredients.Add(new Ingredient(name, milligrams));
    }

    public void Approve() => IsApproved = true;
}`,
    flaws: [['Milligrams { get; set; }', 'The list can’t be changed, but what is in it can: <code>recipe.Ingredients[0].Milligrams = 500</code> works after the approval. Close it, for example by making <code>Ingredient</code> a record.']],
    fine: [['_ingredients.AsReadOnly()', 'Nobody can add or remove anything here. But reading gives you the real objects.'], ['Approve() => IsApproved', 'An empty recipe can be approved. Perhaps this deserves a question to the expert, but it is no way around the root.'], ['new Ingredient(name', 'The root creates its parts itself. Good.']],
    after: 'A closed list is half of the work. The other half is what is in it.'
  },
  {
    kind: 'write', title: 'Only through the door',
    task: 'A <code>Tour</code> of a museum has stops. Write <code>public sealed class Tour</code> as a root. <code>AddStop(string room)</code> adds a stop, at most 5. <code>Publish()</code> needs at least one stop. After publishing, no stop can be added. Others read <code>Stops</code> as an <code>IReadOnlyList&lt;string&gt;</code> that they can’t change, and <code>IsPublished</code>. Every refusal is an <code>InvalidOperationException</code>.',
    start: `public sealed class Tour
{
    private readonly List<string> _stops = [];

}
`,
    checks: [
      ['<code>Stops</code> is a list that nobody can change', /public IReadOnlyList<string>Stops(=>|\{get=>|\{get\{return )(_stops\.AsReadOnly\(\)|_stops\.ToList\(\)|_stops\.ToArray\(\)|\[\.\._stops\])/, 'write <code>public IReadOnlyList&lt;string&gt; Stops =&gt; _stops.AsReadOnly();</code> If you return <code>_stops</code> itself, a caller can turn it back into a <code>List</code>.'],
      ['others can only read <code>IsPublished</code>', /public bool IsPublished\{get;private set;\}/, 'write <code>public bool IsPublished { get; private set; }</code>'],
      ['<code>AddStop</code> refuses after publishing', /void AddStop\(string room\)[\s\S]*?IsPublished[\s\S]*?_stops\.Add\(room\)/, 'before adding, ask <code>if (IsPublished) throw …</code>'],
      ['at most 5 stops', /_stops\.Count(>=5|==5|>4|>=MaxStops|==MaxStops)/, 'before adding: <code>if (_stops.Count &gt;= 5) throw …</code>'],
      ['<code>Publish</code> needs a stop', /void Publish\(\)[\s\S]*?(_stops\.Count(==0|<1)|!_stops\.Any\(\)|_stops is\[\])[\s\S]*?IsPublished=true;/, 'in <code>Publish</code>: <code>if (_stops.Count == 0) throw …</code>, then <code>IsPublished = true;</code>'],
      ['refusals are <code>InvalidOperationException</code>', /throw new InvalidOperationException\(/, '<code>throw new InvalidOperationException("…");</code>']],
    solution: `
public sealed class Tour
{
    private readonly List<string> _stops = [];
    public IReadOnlyList<string> Stops => _stops.AsReadOnly();
    public bool IsPublished { get; private set; }

    public void AddStop(string room)
    {
        if (IsPublished) throw new InvalidOperationException("The tour has been published.");
        if (_stops.Count >= 5) throw new InvalidOperationException("A tour has at most 5 stops.");
        _stops.Add(room);
    }

    public void Publish()
    {
        if (_stops.Count == 0) throw new InvalidOperationException("A tour needs a stop.");
        IsPublished = true;
    }
}`,
    after: 'A stop is a <code>string</code> here, so nobody can change what is in the list. If it were a class, you would have to close that window as well.'
  },
  {
    kind: 'judge', title: 'May somebody talk to a part?',
    task: 'A <code>Competition</code> has 200 participants with results. A judge enters only the time of one runner. A colleague says: “Loading 200 participants for one time is absurd. Let’s give the judge the participant directly.” What do you say?',
    options: [
      ['Stay with the root', 'Rules concern the whole: no two runners with one start number, no times after the end. If parts can be changed directly, somebody else has to keep these rules.', 'Twenty judges enter times at the same minute, and all of them change the same root. They will get in each other’s way.'],
      ['Make the participant a root of its own', 'The time of one runner doesn’t depend on the others. A small aggregate can be saved by twenty judges at once.', 'The rule “no times after the end” now concerns two aggregates. You have to say how late it may be noticed.']],
    look: ['You asked which rule needs all 200 at once.', 'You didn’t propose to keep the root <em>and</em> open a side door.', 'You thought about people working at the same time.'],
    twist: ['The organizer says: “The start numbers are fixed the evening before. On the day, we only collect times, and the ranking is made at the end.”', 'So there are two phases with different rules. On the day, nothing needs all of them at once. That speaks for a separate small root for each result, and for a ranking that is calculated at the end.'],
    after: 'If a side door seems necessary, the border is probably at the wrong place. Move the border, and don’t open the door.'
  }
];
