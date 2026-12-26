/* Practice steps: Domain model. The format is described in js/practice.js. */
DDD.practice['scattered-rules'] = [
  {
    kind: 'sort', title: 'Helpful or responsible?',
    task: 'Both kinds of checks are useful. Which one <b>must</b> be right, because nothing comes after it?',
    groups: [['help', 'helpful'], ['resp', 'responsible']],
    items: [
      ['The screen marks an empty field in red', 'help', 'It saves the user a trip to the server.'],
      ['<code>Close</code> refuses a case without evidence', 'resp', 'After this method the case is closed. Nobody checks again.'],
      ['The web request answers “reason is missing”', 'help', 'A clear answer early. The model would refuse it too.'],
      ['A unique key in the database for the number of a case', 'resp', 'Two programs may ask at the same moment, and only the database sees both.'],
      ['A dialog asks “Are you sure?”', 'help', 'It protects against a slip of the finger, not against a broken rule.']],
    after: 'If you delete a helpful check, people complain. If you delete a responsible one, the data is wrong.'
  },
  {
    kind: 'order', title: 'Bring a rule home',
    task: 'The rule about evidence has several copies. Put the steps in a safe order.',
    items: [
      ['Write tests that record what each place does today', 'First you need a net.'],
      ['Ask an expert which version is right', 'The tests show that the copies disagree. Who decides?'],
      ['Write the rule in the model, with its own test', 'Now you know what is right. Where should it live?'],
      ['Let one caller after the other use the model', 'The rule has a home. Who still uses a copy?'],
      ['Delete the old copies', 'Nobody uses them any more.']],
    after: 'The second step is the one that developers like to skip. The copies differ because nobody asked.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'A pump may be started only when it is not locked for maintenance. Write the class <code>Pump</code> with <code>Lock(string reason)</code>, <code>Unlock()</code> and <code>Start()</code>. <code>Start</code> refuses while the pump is locked. Others can read <code>IsRunning</code>, but only the pump changes it.',
    start: `public class Pump
{
    private string? _lockedBecause;

}
`,
    checks: [
      ['others can read <code>IsRunning</code>, only the pump sets it', /public bool IsRunning\{get;private set;\}/, 'write <code>public bool IsRunning { get; private set; }</code>.'],
      ['<code>Lock</code> remembers the reason', /void Lock\(string (\w+)\)[\s\S]*?_lockedBecause=\1/, 'in <code>Lock(string reason)</code>: <code>_lockedBecause = reason;</code>'],
      ['<code>Unlock</code> forgets it', /void Unlock\(\)[\s\S]*?_lockedBecause=null/, 'in <code>Unlock()</code>: <code>_lockedBecause = null;</code>'],
      ['<code>Start</code> refuses while it is locked, and then starts', /void Start\(\)[\s\S]*?_lockedBecause[\s\S]*?throw [\s\S]*?IsRunning=true/, 'in <code>Start()</code>: if <code>_lockedBecause is not null</code>, throw. After that, <code>IsRunning = true;</code>']],
    solution: `
public class Pump
{
    private string? _lockedBecause;

    public bool IsRunning { get; private set; }

    public void Lock(string reason) => _lockedBecause = reason;

    public void Unlock() => _lockedBecause = null;

    public void Start()
    {
        if (_lockedBecause is not null)
            throw new InvalidOperationException($"The pump is locked: {_lockedBecause}");
        IsRunning = true;
    }
}`,
    after: 'What should happen if somebody locks a pump that is running? The code allows it. That is a question for an expert, and now you know where the answer will go.'
  },
  {
    kind: 'spot', title: 'Who else knows the rule?',
    task: 'The rule of a car rental: a driver must be at least 21. The class <code>Rental</code> keeps it. In <b>two</b> lines, the rule has escaped again. Tap them.',
    code: `
public sealed class Rental
{
    private const int MinimumAge = 21;
    public int DriverAge { get; }

    public Rental(int driverAge)
    {
        if (driverAge < MinimumAge) throw new ArgumentException("The driver is too young.");
        DriverAge = driverAge;
    }
}

public static class Screens
{
    public static string AgeHint() => "Please enter the age of the driver.";
    public static bool ShowInsurance(int age) => age >= 21;
}

public static class NightlyJob
{
    public static int CountInvalid(IEnumerable<int> ages) => ages.Count(a => a < 21);
}`,
    flaws: [['ShowInsurance', 'The screen has its own copy of 21. When the rule becomes 23, the screen will offer something that the model refuses.'], ['CountInvalid', 'The nightly job has a third copy. It also shows that nobody trusted the first one.']],
    fine: [['MinimumAge = 21', 'This is the home of the rule. The number has to stand somewhere, and here it has a name.'], ['driverAge < MinimumAge', 'This is where the rule is kept.'], ['AgeHint', 'A hint for the user contains no rule.']],
    after: 'A screen may help the user early. Then it should ask the model, for example <code>Rental.IsOldEnough(age)</code>, and not calculate by itself.'
  },
  {
    kind: 'judge', title: 'Where does this rule live?',
    task: 'An online shop has this rule: “Orders over 1,000 € are checked by a person.” It is in the web page, in the import and in a stored procedure of the database. All three agree today. What do you do?',
    options: [
      ['Give it one home now', 'Three copies agree only until the next change. As long as they agree, moving the rule is easy, because you don’t have to ask which copy is right.', 'You change three places that work. The import and the procedure may have users whom nobody remembers.'],
      ['Wait until the rule changes', 'Nothing is broken. On the day of a change you must touch all three places anyway, and then you know what the new home needs.', 'On that day you are in a hurry. The usual result is a change in two of three places.']],
    look: ['You asked how often the rule changes.', 'You thought about who calls the stored procedure.', 'You wrote a test for the rule before moving it, or at least a note of all three places.'],
    twist: ['The law changes: from March the limit depends on the country.', 'The change is here, so waiting has lost its best argument. The rule is also growing: a number becomes a table with countries. Three copies of a table will not agree for long.'],
    after: 'Not every rule must move today. But write down where the copies are.'
  }
];
