/* Practice steps: The aggregate RootCauseCase. The format is described in js/practice.js. */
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
  }
];
