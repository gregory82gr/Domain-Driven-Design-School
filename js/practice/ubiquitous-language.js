/* Practice steps: One language with the experts. The format is described in js/practice.js. */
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
  }
];
