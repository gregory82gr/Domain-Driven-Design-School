/* Practice steps: Aggregates. The format is described in js/practice.js. */
DDD.practice['root-cause-case'] = [
  {
    kind: 'sort', title: 'Asking or setting?',
    task: 'In which lines does the <b>case</b> decide, and in which does the <b>caller</b> decide?',
    groups: [['ask', 'the case decides'], ['set', 'the caller decides']],
    items: [
      ['<code>rootCauseCase.Reject("FT-7", "sensor is healthy")</code>', 'ask', 'The case may refuse, for example without a reason.'],
      ['<code>rootCauseCase.Status = CaseStatus.Closed;</code>', 'set', 'Nobody asks whether that is possible.'],
      ['<code>rootCauseCase.Hypotheses.Clear();</code>', 'set', 'The list is an open window. All the rules are inside, and the furniture is gone.'],
      ['<code>rootCauseCase.AddEvidence(evidence);</code>', 'ask', 'A closed case will say no.'],
      ['<code>rootCauseCase.SetStatus("Closed");</code>', 'set', 'It is a method, but it is still a setter.']],
    after: 'The name of a method tells you a lot. Whether it can say no tells you more.'
  },
  {
    kind: 'gaps',
    task: 'A small aggregate: a shift log. Once it is signed, nothing can be added, and an empty log can\u2019t be signed. Complete it.',
    code: `
public class ShiftLog
{
    private readonly List<string> _entries = [];

    public IReadOnlyList<string> Entries => _entries.[[AsReadOnly]]();
    public string? SignedBy { get; [[private]] set; }
    public bool IsSigned => SignedBy is [[not]] null;

    public void Add(string entry)
    {
        if ([[IsSigned]]) throw new InvalidOperationException("The log is signed.");
        _entries.Add(entry);
    }

    public void Sign(string name)
    {
        if (IsSigned) throw new InvalidOperationException("The log is signed.");
        if (_entries.Count == [[0]]) throw new InvalidOperationException("An empty log can't be signed.");
        SignedBy = name;
    }
}`,
    hints: ['which method gives a view that nobody can cast back to a <code>List</code>?', 'everybody may read who signed, only the log may set it.', 'it is signed when there <em>is</em> a name.', 'which property tells you that the log is finished?', 'how many entries does an empty log have?'],
    after: 'IsSigned is calculated, so it can never disagree with SignedBy.'
  },
  {
    kind: 'write',
    task: 'Write <code>AlarmFlood</code>. It collects alarm codes with <code>Add</code>. <code>Settle</code> ends the flood, but only when there are at least 3 alarms. After that, nothing can be added. Others can read <code>Alarms</code> and <code>IsSettled</code>.',
    start: `public class AlarmFlood
{
    private readonly List<string> _alarms = [];

}
`,
    checks: [
      ['others can read the alarms but not change them', /public IReadOnly(List|Collection)<string>Alarms=>_alarms\.AsReadOnly\(\)/, 'write <code>public IReadOnlyList&lt;string&gt; Alarms =&gt; _alarms.AsReadOnly();</code>'],
      ['only the flood itself can change <code>IsSettled</code>', /public bool IsSettled\{get;private set;\}/, 'write <code>public bool IsSettled { get; private set; }</code>.'],
      ['<code>Add</code> refuses when the flood is settled', /void Add\(string \w+\)[\s\S]*?IsSettled[\s\S]*?throw [\s\S]*?_alarms\.Add\(/, 'in <code>Add</code>: first <code>if (IsSettled) throw \u2026</code>, then add to the list.'],
      ['<code>Settle</code> needs at least 3 alarms', /void Settle\(\)[\s\S]*?_alarms\.Count(<3|<=2)[\s\S]*?throw /, 'in <code>Settle</code>: <code>if (_alarms.Count &lt; 3) throw \u2026</code>'],
      ['<code>Settle</code> ends the flood', /void Settle\(\)[\s\S]*?IsSettled=true/, 'at the end of <code>Settle</code>, set <code>IsSettled = true</code>.']],
    solution: `
public class AlarmFlood
{
    private readonly List<string> _alarms = [];

    public IReadOnlyList<string> Alarms => _alarms.AsReadOnly();
    public bool IsSettled { get; private set; }

    public void Add(string code)
    {
        if (IsSettled) throw new InvalidOperationException("This flood is settled.");
        _alarms.Add(code);
    }

    public void Settle()
    {
        if (_alarms.Count < 3) throw new InvalidOperationException("Fewer than 3 alarms are not a flood.");
        IsSettled = true;
    }
}`,
    after: 'Think about it: what should happen if somebody calls Settle twice? There is no right answer in C#. You have to ask an operator.'
  },
  {
    kind: 'spot', title: 'A way around the rule',
    task: 'The aggregate <code>Exam</code> has a rule: after handing it in, no answer may change. The code compiles, and the test for <code>Answer</code> is green. <b>One</b> line lets the rule be broken from outside. Tap it.',
    code: `
public sealed class Exam
{
    private readonly Dictionary<int, string> _answers = [];
    public bool IsHandedIn { get; private set; }
    public IDictionary<int, string> Answers => _answers;
    public int Count => _answers.Count;

    public void Answer(int question, string text)
    {
        if (IsHandedIn) throw new InvalidOperationException("The exam has been handed in.");
        _answers[question] = text;
    }

    public void HandIn()
    {
        if (_answers.Count == 0) throw new InvalidOperationException("An empty exam can’t be handed in.");
        IsHandedIn = true;
    }
}`,
    flaws: [['IDictionary<int, string> Answers', 'Whoever holds this dictionary can write <code>exam.Answers[3] = "new"</code>, even after the end. Return an <code>IReadOnlyDictionary</code>, better still a copy or a read-only wrapper.']],
    fine: [['IsHandedIn { get; private set; }', 'Others may read it, and only the exam changes it.'], ['_answers[question] = text', 'The check stands above it. This is the only way that was intended.'], ['Dictionary<int, string> _answers', 'It is private. The question is who gives it away.']],
    after: 'The rule was tested, and the test was right. It only tested the front door.'
  },
  {
    kind: 'judge', title: 'Who may refuse?',
    task: 'A volunteer fire brigade plans its shifts. Rules: at least four people in each shift, one of them a driver. People sign up and sign off by app. The aggregate is <code>Shift</code>. Somebody signs off, and only three are left. What does the shift do?',
    options: [
      ['It refuses to let them go', 'The rule says at least four. An aggregate that allows a broken state isn’t one.', 'The person is ill and won’t come. The software shows four names, and three people stand in front of the fire engine.'],
      ['It accepts and says “not enough people”', 'The shift tells the truth. Somebody gets a warning and can look for a replacement.', 'Then “at least four” was no invariant. You need a state with a name and somebody who reacts to it.']],
    look: ['You asked if the program can really prevent it.', 'You named the state in between.', 'You said which rule remains strict, for example at the start of a shift.'],
    twist: ['The chief says: “With three, we don’t drive out. Then the neighbors take over.”', 'So there <em>is</em> a strict rule, at another place: a shift with three people can’t be <em>ready to drive</em>. Signing off stays possible, and <code>IsReady</code> becomes false. The model now says what the chief says.'],
    after: 'Software can’t forbid reality. It can only say honestly what follows from it.'
  }
];
