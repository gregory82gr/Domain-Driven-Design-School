/* Practice steps: Monolith or microservices. The format is described in js/practice.js. */
DDD.practice['stay-or-split'] = [
  {
    kind: 'sort', title: 'More copies, second process, service?',
    task: 'Five wishes. What is the cheapest answer that is enough?',
    groups: [['copy', 'more copies'], ['proc', 'a second process'], ['svc', 'a service']],
    items: [
      ['“On Mondays at eight, everybody logs in at once.”', 'copy', 'The whole program has more to do, for an hour.'],
      ['“Creating 5,000 PDF files blocks the website.”', 'proc', 'The same code, started once more as a worker.'],
      ['“The payment team in Oslo wants to release every day. We release once a month.”', 'svc', 'Another team with another rhythm.'],
      ['“If the server restarts, the site is gone for a minute.”', 'copy', 'With two copies, one of them is always there.'],
      ['“The nightly import has a memory leak in a foreign library.”', 'proc', 'It may crash alone until the library is repaired.']],
    after: 'Only one of the five wishes needs a service. All five could have ended in the sentence “we need microservices”.'
  },
  {
    kind: 'sort', title: 'Bigger, more, or another border?',
    task: 'The system is slow in five places. Which answer fits?',
    groups: [['up', 'a bigger machine (vertical)'], ['out', 'more copies (horizontal)'], ['model', 'another aggregate border']],
    items: [
      ['One SQL Server serves everything. It reads from the disk all day, because its memory is too small.', 'up', 'More memory for the same server, and no code changes. Check first that no index is missing.'],
      ['The website keeps nothing in memory, and its processor is at 100% every morning.', 'out', 'All copies are the same, so any of them can answer.'],
      ['Every new alarm changes the aggregate <code>Unit</code>, and so does every new case. Half of the saves are refused.', 'model', 'Alarms and cases get in each other’s way, although no rule connects them.'],
      ['The shop must stay open while one server gets its updates.', 'out', 'However big a single machine is, it is gone while it restarts.'],
      ['All likes for an article are a list inside the aggregate <code>Article</code>. A popular article can’t be edited any more.', 'model', 'A like and a new headline need no common rule. The likes can live outside.']],
    after: 'The first two answers are about machines, and the people who run the system can give them. The third one is about rules, and it needs your model.'
  },
  {
    kind: 'order', title: 'A calm decision',
    task: 'Somebody proposes to turn Compliance into a service. Put the steps in order.',
    items: [
      ['Finish the sentence “Today we can’t …”', 'Before you talk about solutions.'],
      ['Look for the cheapest answer to it, and try it', 'You know the pain. Does it need a network?'],
      ['Give Compliance its own tables, and messages instead of calls', 'The cheap answer wasn’t enough. Is the context ready?'],
      ['Write down the decision, the price and the number that should improve', 'It is ready. What will you want to know in six months?'],
      ['Move Compliance, and only Compliance', 'Everybody knows why.'],
      ['Look at the number, and keep it or go back', 'Six months later.']],
    after: 'You may stop after each of the first three steps. In most cases you will, and your program is better than before.'
  },
  {
    kind: 'gaps', title: 'One context at a time',
    task: 'A context may move out only if there is a reason and if it is ready. Complete the check.',
    code: `
public sealed record Candidate(string Name, string? TodayWeCannot, bool OwnTables, int DirectCallsLeft);

public static class MoveOut
{
    public static bool HasReason(Candidate c) => ![[string]].IsNullOrWhiteSpace(c.TodayWeCannot);

    public static bool IsReady(Candidate c) => c.OwnTables && c.DirectCallsLeft == [[0]];

    /// <summary>At most one: the ready candidate with a reason, or nobody.</summary>
    public static Candidate? Next(IEnumerable<Candidate> all) =>
        all.[[FirstOrDefault]](c => HasReason(c) [[&&]] IsReady(c));
}`,
    hints: ['which type has this method?', 'how many calls into the inside of others may remain?', 'one, or null.', 'is one of the two enough?'],
    after: 'If <code>Next</code> returns <code>null</code>, you stay with one program. That is a normal answer, and for most systems it is the right one.'
  },
  {
    kind: 'spot', title: 'A decision with gaps',
    task: 'From a decision document: “We take the context Search out of the monolith.” <b>Two</b> sentences would worry you. Tap them.',
    lines: [
      'The pain: search needs 60% of the memory, and we pay for it in all eight copies.',
      'We tried an index first. It helped, but not enough.',
      'We expect no disadvantages.',
      'Results may be up to one minute old. The shop has agreed.',
      'We’ll look at it again when there is time.'],
    flaws: [['no disadvantages', 'There is always a price: another deployment, a network, data in two places. If it isn’t in the document, nobody has thought about it.'], ['when there is time', 'This means never. A date or a number is needed, for example “in six months, or above 200 ms”.']],
    fine: [['We tried an index first', 'They tried the cheapest answer first. This is exactly right.'], ['The shop has agreed', 'A business decision about the delay, made by the business.'], ['60% of the memory', 'A pain with a number. A good start.']],
    after: 'A good decision document contains the pain, the cheaper answers, the price and the date of the next look.'
  },
  {
    kind: 'judge', title: 'Together again?',
    task: 'Three years ago, a company with 12 developers divided its system into 14 services. Today, almost every change touches three of them, and releases must be coordinated. A new colleague proposes to join some of them again. The others say: “We can’t go back now.” What do you think?',
    options: [
      ['Join what always changes together', 'If three services always change together, they are one. A network between them only costs time. Going back isn’t a defeat, it is learning.', 'It costs weeks, and the old reasons may come back. First somebody has to find out which ones there were.'],
      ['Keep the services, move the borders', 'Perhaps the number isn’t the problem, but the place where they were cut. With better borders, each change touches only one again.', 'Moving a border over a network is the most expensive kind. And 14 services for 12 people stay 14.']],
    look: ['You wanted to look at the history: what changes together?', 'You asked for the original reasons.', 'You began with one pair and not with all 14.'],
    twist: ['The history shows: Cart, Discounts and Checkout were changed together in 9 of 10 cases. The other eleven are fairly independent.', 'The problem is smaller than the discussion. Three become one, and eleven stay. Neither “back to the monolith” nor “we can’t go back” was right.'],
    after: 'The number of services is a result. What counts is how many of them a typical change touches.'
  }
];
