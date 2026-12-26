/* Practice steps: Ubiquitous language. The format is described in js/practice.js. */
DDD.practice['ubiquitous-language'] = [
  {
    kind: 'sort', title: 'Whose word is it?',
    task: 'Six names from an old code base. Which would an engineer of the plant understand without explanation?',
    groups: [['expert', 'an expert’s word'], ['dev', 'a developer’s word']],
    items: [
      ['<code>Acknowledge</code> (an alarm)', 'expert', 'Operators acknowledge alarms every day.'],
      ['<code>CaseDataManager</code>', 'dev', 'Nobody at the plant manages case data.'],
      ['<code>Shift</code>', 'expert', 'A shift begins, ends and is handed over.'],
      ['<code>ProcessItem</code>', 'dev', 'Which item, and what happens to it? The name hides that somebody didn’t ask.'],
      ['<code>IsDeleted</code>', 'dev', 'Ask what happened in the real world: rejected, withdrawn, or entered by mistake?'],
      ['<code>Hypothesis</code>', 'expert', 'They write it in their reports.']],
    after: 'Developer words are fine for technical things, such as a cache. They are a warning when they stand for something of the domain.'
  },
  {
    kind: 'gaps', title: 'From a sentence to a test',
    task: 'An operator says: “An alarm that I have acknowledged stays on the list until the value is normal again.” Complete the class in the operator’s words.',
    code: `
public class Alarm
{
    public bool IsAcknowledged { get; private set; }
    public bool ValueIsNormal { get; private set; }

    public bool IsOnTheList => [[!]]ValueIsNormal;

    public void [[Acknowledge]]() => IsAcknowledged = [[true]];
    public void ValueReturnedToNormal() => [[ValueIsNormal]] = true;
}

public static class AlarmExamples
{
    // reads like the sentence of the operator
    public static bool An_acknowledged_alarm_stays_on_the_list()
    {
        var alarm = new Alarm();
        alarm.Acknowledge();
        return alarm.IsOnTheList;
    }
}`,
    hints: ['it is on the list as long as the value is <em>not</em> normal.', 'what does the operator do with the alarm?', 'what is true after that?', 'which fact changes when the value returns to normal?'],
    after: 'There is no <code>Close()</code> and no <code>Status</code>. The operator didn’t use these words, and nothing is missing.'
  },
  {
    kind: 'order', title: 'Meet an expert',
    task: 'You have 30 minutes with an engineer. Put your plan in a good order.',
    items: [
      ['Ask them to tell the story of the last real incident', 'Begin with something that happened, not with screens.'],
      ['Write down their words, exactly as they say them', 'The story is running. What are you doing meanwhile?'],
      ['Ask about words that are new or used in two ways', 'You have a list of words. Which ones are unclear?'],
      ['Repeat a rule in your own sentence and let them correct it', 'You think you understood. How can you be sure?'],
      ['Show them a test with these words a day later', 'The meeting is over. What closes the circle?']],
    after: 'Notice what is missing: you never asked for a list of fields.'
  },
  {
    kind: 'spot', title: 'A word from another place',
    task: 'An expert of a zoo tells: “We <em>transfer</em> an animal to another zoo. Before that, it stays in <em>quarantine</em> for 30 days.” <b>Two</b> lines don’t speak this language. Tap them.',
    code: `
public sealed class Animal(string name)
{
    public string Name { get; } = name;
    public DateOnly? QuarantineSince { get; private set; }
    public string? CurrentZoo { get; private set; } = "Home";

    public void StartQuarantine(DateOnly today) => QuarantineSince = today;

    public void UpdateLocationRecord(string zoo, DateOnly today)
    {
        if (!FlagCheck(today)) throw new InvalidOperationException("The quarantine isn’t over.");
        CurrentZoo = zoo;
        QuarantineSince = null;
    }

    private bool FlagCheck(DateOnly today) => QuarantineSince is { } since && today >= since.AddDays(30);
}`,
    flaws: [['void UpdateLocationRecord', 'The expert says “transfer”. This name tells what happens to the data, and not what happens to the animal.'], ['private bool FlagCheck', 'It answers the question “Is the quarantine over?”. That would be a good name.']],
    fine: [['StartQuarantine', 'The word of the expert.'], ['The quarantine isn’t over', 'An expert could have written this message.'], ['if (!FlagCheck', 'Here the name is only used. Look for the place where it is given.']],
    after: 'With <code>TransferTo</code> and <code>QuarantineIsOver</code>, the method reads like the sentence of the expert.'
  },
  {
    kind: 'judge', title: 'The wrong word that everybody uses',
    task: 'In a logistics company, everybody says “container”, and half of the time they mean a pallet. The experts know this and never get confused. You write the code. Which word do you use for the pallet?',
    options: [
      ['<code>Container</code>, as they say it', 'The language of the experts is the language of the code. If you write another word, you translate in every conversation.', 'New colleagues and other companies will understand it wrongly. The code repeats a habit that works only for people who already know it.'],
      ['<code>Pallet</code>, and talk about it', 'The code can’t hear from the tone which one is meant. The conversation about the word often helps the experts as well.', 'If they go on saying “container”, you have a private language, and that was exactly what you wanted to avoid.']],
    look: ['You wanted to bring the decision to the experts and not to make it alone.', 'You gave an example in which the two meanings lead to different work.', 'You thought about people who are new.'],
    twist: ['Last month, a truck was sent for one “container”. It was a pallet, and the trip cost 900 €.', 'So they do get confused. The mistake is now an argument that the experts themselves will accept, and two words are worth the effort for them, too.'],
    after: 'The language isn’t only taken over from the experts. It is refined together with them.'
  }
];
