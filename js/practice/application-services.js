/* Practice steps: Application services. The format is described in js/practice.js. */
DDD.practice['application-services'] = [
  {
    kind: 'sort', title: 'Access or domain?',
    task: 'Two kinds of permission. Does the rule protect the <b>software</b>, or does it belong to the <b>business</b>?',
    groups: [['acc', 'access to the software'], ['dom', 'rule of the domain']],
    items: [
      ['Visitors can’t open the page for cases', 'acc', 'It is about who may use the program.'],
      ['The person who wrote a report doesn’t approve it', 'dom', 'The four-eyes principle is older than computers.'],
      ['After 15 minutes without activity, you are logged out', 'acc', 'It protects an open screen.'],
      ['Transfers above 10,000 need a second signature', 'dom', 'Every bank clerk can explain it.'],
      ['Only administrators see the button for the import', 'acc', 'It is about a button.']],
    after: 'The first kind is solved in front of the use case, the second kind inside the model.'
  },
  {
    kind: 'gaps', title: 'Load, ask, save, tell',
    task: 'Complete the use case for borrowing a book. The rules are in <code>Book</code>.',
    code: `
public sealed class Book
{
    public string? BorrowedBy { get; private set; }

    public void Borrow(string reader)
    {
        if (BorrowedBy is not null) throw new InvalidOperationException("Somebody else has it.");
        BorrowedBy = reader;
    }
}

public interface IBooks { Book? Find(string isbn); void Save(); }

public sealed record BorrowBook(string Isbn, string Reader);

public sealed class BorrowBookHandler(IBooks books, Action<string> tell)
{
    public void Handle(BorrowBook command)
    {
        var book = books.[[Find]](command.Isbn) ?? throw new KeyNotFoundException(command.Isbn);
        book.[[Borrow]](command.Reader);
        books.[[Save]]();
        [[tell]]($"{command.Reader} has borrowed {command.Isbn}");
    }
}`,
    hints: ['first get the book.', 'ask the model, in the words of the library.', 'the change is only in memory so far.', 'now it is a fact.'],
    after: 'There is no <code>if (book.BorrowedBy == null)</code>. The book refuses by itself.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'Write the use case for giving a book back: <code>public sealed class ReturnBookHandler(IBooks books)</code> with <code>public void Handle(ReturnBook command)</code>. Load the book, throw a <code>KeyNotFoundException</code> if it doesn’t exist, call <code>GiveBack()</code> and save.',
    start: `public sealed class Book { public void GiveBack() { } }
public interface IBooks { Book? Find(string isbn); void Save(); }
public sealed record ReturnBook(string Isbn);

`,
    checks: [
      ['the handler gets the books in its constructor', /public sealed class ReturnBookHandler\(IBooks books\)/, '<code>public sealed class ReturnBookHandler(IBooks books)</code>'],
      ['it loads the book', /books\.Find\(command\.Isbn\)/, '<code>books.Find(command.Isbn)</code>'],
      ['it refuses an unknown book', /throw new KeyNotFoundException\(/, '<code>?? throw new KeyNotFoundException(command.Isbn)</code>'],
      ['first <code>GiveBack</code>, then <code>Save</code>', /\.GiveBack\(\);[\s\S]*books\.Save\(\);/, 'call <code>book.GiveBack();</code> and after it <code>books.Save();</code>']],
    solution: `
public sealed class Book { public void GiveBack() { } }
public interface IBooks { Book? Find(string isbn); void Save(); }
public sealed record ReturnBook(string Isbn);

public sealed class ReturnBookHandler(IBooks books)
{
    public void Handle(ReturnBook command)
    {
        var book = books.Find(command.Isbn) ?? throw new KeyNotFoundException(command.Isbn);
        book.GiveBack();
        books.Save();
    }
}`,
    after: 'If the book is late, a fee is due. Where does this rule go? Not here.'
  },
  {
    kind: 'spot', title: 'A decision in the wrong place',
    task: 'A use case: somebody registers for a marathon. <b>One</b> line decides a business rule that the model should decide. Tap it.',
    code: `
public sealed class Race(int maxRunners, DateOnly day)
{
    private readonly List<Guid> _runners = [];
    public int Count => _runners.Count;
    public int MaxRunners { get; } = maxRunners;
    public DateOnly Day { get; } = day;
    public void Register(Guid runner) => _runners.Add(runner);
}

public interface IRaces { Race? Find(Guid id); void Save(); }

public sealed class RegisterHandler(IRaces races)
{
    public void Handle(Guid raceId, Guid runner)
    {
        var race = races.Find(raceId) ?? throw new KeyNotFoundException("No such race.");
        if (race.Count >= race.MaxRunners) throw new InvalidOperationException("The race is full.");
        race.Register(runner);
        races.Save();
    }
}`,
    flaws: [['race.Count >= race.MaxRunners', 'The race knows both numbers and could refuse by itself. When a second use case, such as an import, calls <code>Register</code>, the check will be missing.']],
    fine: [['KeyNotFoundException', 'If the race doesn’t exist, there is no model that could answer. This check belongs here.'], ['races.Save()', 'Saving is the work of the use case.'], ['void Register(Guid runner)', 'This is where the check is missing. Now tap the line where it stands instead.']],
    after: 'After the move, the handler has three lines: load, ask, save. That it looks boring is a good sign.'
  },
  {
    kind: 'judge', title: 'A service for a service?',
    task: 'Closing an account needs: load the account, check open transfers, close it, send a letter. A second use case, “move to another bank”, needs the same steps and two more. How do you avoid writing the steps twice?',
    options: [
      ['The second use case calls the first', 'No line is written twice. If closing changes, moving follows automatically.', 'One use case now runs inside another. Who saves, who sends the letter, and what happens if the second half fails?'],
      ['Both are written out, the rules are in the model', 'Each use case can be read from top to bottom. What must not exist twice, the rules, is in <code>Account</code> anyway.', 'Four lines look the same. If the letter changes, somebody has to think of both.']],
    look: ['You distinguished between repeated steps and repeated rules.', 'You thought about one transaction for each use case.', 'You looked at the letter separately.'],
    twist: ['When moving, the customer should get a different letter.', 'The two use cases begin to separate. If one called the other, it would need a switch now: “but without the letter”. The four similar lines were a coincidence, and not a rule.'],
    after: 'Two pieces of code that look alike aren’t yet the same. Ask if they change for the same reason.'
  }
];
