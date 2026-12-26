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
  },
  {
    kind: 'spot', title: 'A page that wants too much',
    task: 'A page shows a list of overdue invoices. <b>Two</b> lines take the way over the model although nothing is being changed, or change something although only a list is wanted. Tap them.',
    code: `
public sealed class Invoice(string number, decimal amount, DateOnly dueOn)
{
    public string Number { get; } = number;
    public decimal Amount { get; } = amount;
    public DateOnly DueOn { get; } = dueOn;
    public bool ReminderSent { get; private set; }
    public void MarkReminded() => ReminderSent = true;
}

public sealed record OverdueRow(string Number, decimal Amount);
public interface IInvoices { Invoice LoadComplete(string number); }

public sealed class OverduePage(IQueryable<OverdueRow> rows, IInvoices invoices)
{
    public List<OverdueRow> Show()
    {
        var page = rows.OrderBy(r => r.Number).Take(50).ToList();
        var complete = page.Select(r => invoices.LoadComplete(r.Number)).ToList();
        complete.ForEach(i => i.MarkReminded());
        return page;
    }
}`,
    flaws: [['invoices.LoadComplete(r.Number)', 'Fifty whole aggregates are loaded one by one, although the rows already have everything that the page shows.'], ['i.MarkReminded()', 'Somebody looks at a list, and 50 invoices count as reminded. Reading should change nothing.']],
    fine: [['Take(50).ToList()', 'A query that goes around the model and returns exactly what the page needs. Good.'], ['record OverdueRow', 'A read model: small and in the shape of the page.'], ['void MarkReminded', 'The method is fine. It is only called in the wrong place.']],
    after: 'Without the two lines, the page needs no <code>IInvoices</code> at all. Reminding is a use case of its own.'
  },
  {
    kind: 'judge', title: 'The number is a little old',
    task: 'A dashboard of a call center shows how many calls are waiting. The query takes 2 seconds and runs for 80 people every 5 seconds. Somebody proposes a table that a job fills every 30 seconds. Do you agree?',
    options: [
      ['Yes, a table of its own', 'The query runs twice a minute instead of a thousand times. All 80 see the same number, and the rest of the system can breathe.', 'The number is up to 30 seconds old. If the job stops, it stays wrong and looks right.'],
      ['First make the query faster', 'Perhaps one index is missing. Then the number stays exact, and there is no job that somebody has to watch.', 'Perhaps you search for three days and gain half a second.']],
    look: ['You asked what people do with the number.', 'You wanted to show how old it is.', 'You tried or named the cheapest step first.'],
    twist: ['You learn: when more than 20 calls are waiting, the program automatically calls in extra staff. It reads the same table.', 'For people, 30 seconds were fine. For a decision that costs money, the program should check the number again at the source. The same read model has two readers with different needs.'],
    after: 'Read models are for looking. When something is decided, ask the owner of the fact.'
  }
];
