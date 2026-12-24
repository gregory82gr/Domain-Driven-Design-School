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
  }
];
