/* Practice steps: Object-oriented design and DDD. The format is described in js/practice.js. */
DDD.practice['ood-and-ddd'] = [
  {
    kind: 'sort', title: 'Built well, or the right thing?',
    task: 'Six remarks from a review in a library. Which ones are about <b>how</b> the code is built, and which ones about <b>what</b> it says?',
    groups: [['how', 'built well?'], ['what', 'the right thing?']],
    items: [
      ['“<code>LoanService</code> creates its own database connection.”', 'how', 'A dependency that should come from outside. It would be the same remark in a game.'],
      ['“For us, a book is lost after 60 days. You wrote 30.”', 'what', 'Only somebody from the library can know it.'],
      ['“This list can be changed from outside.”', 'how', 'Hidden data. You see it without knowing what a library is.'],
      ['“You call it a copy, and we have copies and titles.”', 'what', 'A word of the experts with a difference that the code has lost.'],
      ['“The same formula stands in two methods.”', 'how', 'You see the repetition in the code. Whether the two mean the same is the next question, and that one is for the library.'],
      ['“May one person really borrow a book that another one has reserved?”', 'what', 'A rule is missing, and no principle of design would have found it.']],
    after: 'A review needs both kinds of remarks. If you only hear the first kind, invite somebody from the library.'
  },
  {
    kind: 'order', title: 'From a complaint to a class',
    task: 'A theater complains: “Schools book more seats than they may have.” Put the steps in order.',
    items: [
      ['Ask for the last evening when it went wrong.', 'Begin with what really happened.'],
      ['Ask how the rule reads in their own words.', 'You know the case. Now you need the sentence behind it.'],
      ['“At most 80 seats for schools in one performance”: write it as a test.', 'You have the sentence. How do you hold on to it?'],
      ['Find the object that knows all the seats for schools in this performance.', 'The test needs somebody who can say no.'],
      ['Hide the list inside it, and keep the methods small.', 'The object is found. Now build it well.']],
    after: 'The first four steps are DDD, and the last one is OOD. They follow each other in minutes, and not in months.'
  },
  {
    kind: 'gaps', title: 'Who knows enough?',
    task: 'The theater again: at most 80 seats for schools in one performance. Every <code>SchoolBooking</code> is correct by itself. Complete the object that knows enough to keep the rule.',
    code: `
public sealed record SchoolBooking(string School, int Seats);

public sealed class Performance
{
    private const int MaxSchoolSeats = 80;
    private readonly List<SchoolBooking> _schools = [];

    public int SchoolSeats => _schools.[[Sum]](b => b.Seats);

    public void Book(SchoolBooking booking)
    {
        if (booking.Seats <= 0) throw new ArgumentException("A booking needs seats.");
        if ([[SchoolSeats]] + booking.Seats [[>]] MaxSchoolSeats)
            throw new InvalidOperationException("Too many seats for schools in this performance.");
        [[_schools]].Add(booking);
    }
}`,
    hints: ['add up the seats of all bookings.', 'how many seats do the schools have already?', '80 are allowed, 81 are not.', 'where does the performance remember its bookings?'],
    after: 'Nothing in this class is new to a good object-oriented developer. New is the reason for its border: a sentence of the theater.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'A clinic: a doctor sees at most 12 patients a day. Write the class <code>DoctorsDay</code>. <code>Add(string patient)</code> refuses the thirteenth patient. Others can read <code>Count</code>, and nobody can reach the list from outside.',
    start: `public class DoctorsDay
{

}
`,
    checks: [
      ['the list is hidden', /private readonly List<string> ?(\w+)=/, 'write <code>private readonly List&lt;string&gt; _patients = [];</code>'],
      ['others can read <code>Count</code>', /public int Count/, 'write <code>public int Count => _patients.Count;</code>'],
      ['<code>Add</code> refuses when 12 are there, and then adds', /void Add\(string (\w+)\)[\s\S]*?throw [\s\S]*?\.Add\(\1\)/, 'in <code>Add(string patient)</code>: if there are 12 already, throw. After that, add the patient.'],
      ['the number 12 is in the class', /12/, 'where does the class know its limit from?']],
    solution: `
public class DoctorsDay
{
    private const int MaxPatients = 12;
    private readonly List<string> _patients = [];

    public int Count => _patients.Count;

    public void Add(string patient)
    {
        if (_patients.Count >= MaxPatients)
            throw new InvalidOperationException("This day is full.");
        _patients.Add(patient);
    }
}`,
    after: 'And an emergency at five in the evening? You can’t answer that with better code. Ask the clinic. Perhaps “patients a day” means “appointments a day”.'
  },
  {
    kind: 'spot', title: 'A clean class with two meanings',
    task: 'A shop for furniture. The class is small, its data is hidden, and all tests are green. In <b>one</b> line, a word has to serve two departments. Tap it.',
    code: `
public sealed class Order
{
    private readonly List<decimal> _prices = [];

    public int Items => _prices.Count;
    public DateOnly? HandedToCarrier { get; private set; }

    // the warehouse plans with it, and customer service reads it to customers on the phone
    public bool IsDelivered => HandedToCarrier is not null;

    public void Add(decimal price)
    {
        if (HandedToCarrier is not null) throw new InvalidOperationException("The order has left the warehouse.");
        _prices.Add(price);
    }

    public void HandOver(DateOnly day) => HandedToCarrier ??= day;
}`,
    flaws: [['bool IsDelivered', 'For the warehouse, delivered means: it has left the building. For the customer, it means: the table stands in my kitchen. The class can only answer the first one.']],
    fine: [['DateOnly? HandedToCarrier', 'An honest name for a fact. Everybody understands the same.'], ['private readonly List<decimal> _prices', 'Hidden, as it should be. It is good object-oriented design, and it doesn’t help against the flaw.'], ['HandedToCarrier ??= day', 'The first day counts. A second call changes nothing.'], ['public int Items', 'The number of items means the same for both departments.']],
    after: 'No tool would mark this line. You find it when you ask both departments what they do with the answer.'
  },
  {
    kind: 'judge', title: 'Do we need DDD for this?',
    task: 'A team of good object-oriented developers has looked after a program for insurance claims for four years. The code is clean, and changes are quick. A new colleague proposes DDD. The others say: “It works.” What do you do?',
    options: [
      ['Leave it as it is', 'Clean code and quick changes are what everybody wants to reach. New words and new folders would cost weeks, and no user would notice.', 'You don’t know if the meanings are clear, or if nobody has complained loudly enough so far.'],
      ['Begin with the words only', 'Two hours with the people who handle the claims cost little. Ask for the words, and compare them with the class names. No line of code has to change.', 'If you find differences, they will bother you, and somebody has to decide what to do with them.']],
    look: ['You asked for a pain, and not for a style.', 'You kept language and borders apart from the building blocks.', 'You named something that you would see if the meanings were a problem.'],
    twist: ['Two departments report different numbers of “open claims”, and each is sure that the program is wrong.', 'Now there is a pain, and clean code doesn’t cure it. Ask both what they do with an open claim. Perhaps the program needs two words.'],
    after: 'Good OOD is no reason against DDD, and it is no proof that you need it. Look for the quarrel about a word.'
  }
];
