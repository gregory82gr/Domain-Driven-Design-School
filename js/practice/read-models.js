/* Practice steps: CQRS and read models. The format is described in js/practice.js. */
DDD.practice['read-models'] = [
  {
    kind: 'sort', title: 'CQS or CQRS?',
    task: 'Two names that are easily mixed up. Which one is the sentence about?',
    groups: [['cqs', 'CQS (one method)'], ['cqrs', 'CQRS (two ways)']],
    items: [
      ['A method that returns a value shouldn’t change anything', 'cqs', 'A rule for the design of methods.'],
      ['The start page uses <code>CaseBoard</code>, and commands use <code>RootCauseCase</code>', 'cqrs', 'Two ways through the system.'],
      ['<code>GetNextNumber()</code> raises the counter. Ugly!', 'cqs', 'A question that changes the answer.'],
      ['The reports get their own tables', 'cqrs', 'The third step.'],
      ['<code>Close()</code> returns nothing, and <code>Status</code> only answers', 'cqs', 'One method for each task.']],
    after: 'CQS came first, from Bertrand Meyer. CQRS takes the same thought from methods to whole parts of a system.'
  },
  {
    kind: 'gaps', title: 'A list for the library',
    task: 'The librarian wants to see who has borrowed the most books. Complete the query.',
    code: `
public sealed record Loan(string Reader, string Isbn, DateOnly? ReturnedOn);

public sealed [[record]] ReaderLine(string Reader, int BooksOut);

public sealed class LoanBoard(IQueryable<Loan> loans)
{
    public List<ReaderLine> BusiestReaders() =>
        loans
            .Where(l => l.ReturnedOn == [[null]])
            .GroupBy(l => l.Reader)
            .[[Select]](g => new ReaderLine(g.Key, g.[[Count]]()))
            .OrderByDescending(r => r.BooksOut)
            .ToList();
}`,
    hints: ['only data, compared by value.', 'not returned yet.', 'the projection: choose the shape.', 'let the database count.'],
    after: 'No <code>Loan</code> object is built. If <code>loans</code> comes from EF Core, the whole thing becomes one SQL statement.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'Write the read model for overdue reports: a <code>public sealed record OverdueReport</code> with <code>string CaseId</code> and <code>int DaysLate</code>. Then write the method <code>Overdue(IEnumerable&lt;Report&gt; reports, DateOnly today)</code> as a <code>public static</code> method in the class <code>ReportBoard</code>. It takes the reports with <code>DueOn &lt; today</code> and returns a <code>List&lt;OverdueReport&gt;</code>.',
    start: `public sealed record Report(string CaseId, DateOnly DueOn);

`,
    checks: [
      ['the read model with two values', /public sealed record OverdueReport\(string CaseId,int DaysLate\);/, '<code>public sealed record OverdueReport(string CaseId, int DaysLate);</code>'],
      ['the method returns a list of it', /public static List<OverdueReport>Overdue\(IEnumerable<Report>reports,DateOnly today\)/, '<code>public static List&lt;OverdueReport&gt; Overdue(IEnumerable&lt;Report&gt; reports, DateOnly today)</code>'],
      ['only late reports', /\.Where\((\w+)=>\1\.DueOn<today\)/, '<code>.Where(r => r.DueOn &lt; today)</code>'],
      ['the projection', /\.Select\((\w+)=>new(?: OverdueReport)?\(\1\.CaseId,today\.DayNumber-\1\.DueOn\.DayNumber\)\)/, '<code>.Select(r => new OverdueReport(r.CaseId, today.DayNumber - r.DueOn.DayNumber))</code>']],
    solution: `
public sealed record Report(string CaseId, DateOnly DueOn);

public sealed record OverdueReport(string CaseId, int DaysLate);

public static class ReportBoard
{
    public static List<OverdueReport> Overdue(IEnumerable<Report> reports, DateOnly today) =>
        reports
            .Where(r => r.DueOn < today)
            .Select(r => new OverdueReport(r.CaseId, today.DayNumber - r.DueOn.DayNumber))
            .ToList();
}`,
    after: 'The number of days is calculated for the view. Nobody has to store it, and tomorrow it is still right.'
  }
];
