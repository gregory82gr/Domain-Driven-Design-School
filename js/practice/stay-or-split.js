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
  }
];
