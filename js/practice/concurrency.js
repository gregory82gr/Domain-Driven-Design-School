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
  }
];
