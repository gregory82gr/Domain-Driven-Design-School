/* Practice steps: Optimistic concurrency. The format is described in js/practice.js. */
DDD.practice.concurrency = [
  {
    kind: 'sort', title: 'Who notices it?',
    task: 'The database compares the version when saving. The page does <b>not</b> send the version back. Which collisions are noticed?',
    groups: [['yes', 'noticed'], ['no', 'not noticed']],
    items: [
      ['Two requests load version 4 at the same moment. Both want to save.', 'yes', 'The second one finds no row with version 4 any more.'],
      ['Petros reads the page for ten minutes. In between, Ioanna saves.', 'no', 'His request loads the new version and saves without a problem.'],
      ['Somebody else adds a row to the table of evidence, and the version isn’t raised.', 'no', 'The version looks the same as before.'],
      ['A nightly job loads the case, calculates for two minutes and saves. In between, somebody changes it.', 'yes', 'The job still holds the old version.'],
      ['Two people sign two different cases', 'no', 'There is nothing to notice. This isn’t a collision.']],
    after: 'The second line is the most frequent one in real life.'
  },
  {
    kind: 'gaps', title: 'Order something that has a price',
    task: 'A customer accepts an offer. The price must be the one that they saw. Complete it.',
    code: `
public sealed class Offer(string id, decimal price)
{
    public string Id { get; } = id;
    public decimal Price { get; private set; } = price;
    public int [[Version]] { get; private set; } = 1;
    public bool Accepted { get; private set; }

    public void ChangePrice(decimal newPrice)
    {
        Price = newPrice;
        Version[[++]];
    }

    public void Accept(int seenVersion)
    {
        if (seenVersion [[!=]] Version)
            throw new InvalidOperationException("The offer has changed. Please look [[again]].");
        Accepted = true;
        Version++;
    }
}`,
    hints: ['the small number that notices it.', 'each change counts.', 'when do we stop?', 'what should the customer do?'],
    after: 'You could also send the price itself: “I accept 95 euros”. For a single value this is even clearer. For a whole case, the version is more practical.'
  },
  {
    kind: 'order', title: 'Repeat correctly',
    task: 'Adding evidence failed because of a collision. Put the steps in order.',
    items: [
      ['Catch the exception about the conflict', 'Something went wrong while saving.'],
      ['Throw away the old <code>DbContext</code>', 'You know what happened. What does the old one still remember?'],
      ['Load the case again', 'You begin fresh.'],
      ['Ask the case again to take the evidence', 'You see the current state. Is it still allowed?'],
      ['Save', 'The case has accepted it.'],
      ['Give up after three attempts, and tell the user', 'And if it fails again and again?']],
    after: 'The fourth step is important. Perhaps the case was closed in the meantime, and then it refuses, as it should.'
  },
  {
    kind: 'spot', title: 'The version that doesn’t help',
    task: 'Two people edit the same menu of a canteen. There is a version number, and still changes get lost. <b>One</b> line is the reason. Tap it.',
    code: `
public sealed class Menu
{
    public string Text { get; private set; } = "";
    public int Version { get; private set; } = 1;
    public void Change(string text) { Text = text; Version++; }
}

public sealed record ChangeMenu(string Text, int SeenVersion);

public sealed class ChangeMenuHandler(Menu stored)
{
    public void Handle(ChangeMenu command)
    {
        var expected = stored.Version;
        if (stored.Version != expected) throw new InvalidOperationException("Somebody else was faster.");
        stored.Change(command.Text);
    }
}`,
    flaws: [['var expected = stored.Version', 'The version is compared with itself, so it always fits. It should be compared with <code>command.SeenVersion</code>, the one that the person had on the screen.']],
    fine: [['int SeenVersion', 'The page sends back what the person saw. This is right, only nobody looks at it.'], ['stored.Version != expected', 'The comparison itself is good. The question is where <code>expected</code> comes from.'], ['Version++', 'Each change raises the version. Good.']],
    after: 'A test with one user never finds this. You need two who both begin with version 1.'
  },
  {
    kind: 'judge', title: 'What does the second person see?',
    task: 'Two planners change the same timetable of a school. The second one gets a collision after 20 minutes of work. What should the program do?',
    options: [
      ['Show both and let them decide', 'The person sees what has changed in the meantime, and nothing gets lost. Only people know if both changes make sense together.', 'It is the most expensive page of the whole program, and it is needed twice a month.'],
      ['Prevent it with a note', '“Eleni has been editing this since 10:15.” People talk with each other, and the collision hardly ever happens.', 'Eleni goes to lunch. Somebody must be able to ignore the note, and then you need an answer for the collision again.']],
    look: ['The 20 minutes of work aren’t simply thrown away.', 'You asked how often it happens.', 'You kept the check of the version in both cases.'],
    twist: ['You see that in most cases, one of them changes Monday and the other one Thursday.', 'Then it isn’t a real conflict. Perhaps a day is the better border for the aggregate, and most collisions disappear without any page. What remains is rare enough for a simple message.'],
    after: 'Many collisions are sometimes a sign that the aggregate is too large.'
  }
];
