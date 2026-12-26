/* Practice steps: Entities. The format is described in js/practice.js. */
DDD.practice.entities = [
  {
    kind: 'sort', title: 'Do we follow it?',
    task: 'You model the software of a <b>library</b>. Entity or value object?',
    groups: [['e', 'entity'], ['v', 'value object']],
    items: [
      ['A copy of a book with a barcode', 'e', 'The library follows this copy: who has it, and when does it come back?'],
      ['The ISBN on the back cover', 'v', 'A number with a rule. Two equal ISBNs are the same.'],
      ['The period of a loan, from Monday to Friday', 'v', 'If it changes, it is another period.'],
      ['A reader', 'e', 'Can move, marry and change the name, and still owes three books.'],
      ['The address of a reader', 'v', 'Nobody follows an address. It is replaced as a whole.']],
    after: 'At the post office, an address might be an entity, because they follow it for decades. It depends on the question, as always.'
  },
  {
    kind: 'gaps', title: 'The same one, after all',
    task: 'Complete the entity. The id is set once, and the change of name has a method with a name.',
    code: `
public readonly record [[struct]] ReaderId(Guid Value)
{
    public static ReaderId New() => new(Guid.CreateVersion7());
}

public sealed [[class]] Reader(ReaderId id, string name)
{
    public ReaderId Id { get; } = id;
    public string Name { get; [[private set]]; } = name;

    public void Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("A reader has a name.");
        Name = name;
    }

    public bool IsSameAs(Reader other) => [[Id]] == other.Id;
}`,
    hints: ['a small value type: two equal ids are the same.', 'not a record, because an entity isn’t compared by its values.', 'only <code>Rename</code> may change it.', 'what makes two objects the same reader?'],
    after: '<code>Id</code> has only a <code>get</code>. Changing it would mean: this is somebody else.'
  },
  {
    kind: 'write', title: 'Write it yourself',
    task: 'A bicycle that can be rented. Write <code>public sealed class Bicycle(string frameNumber)</code> with a read-only <code>FrameNumber</code>, a <code>Kilometers</code> that others can only read, and <code>Ride(int km)</code>. <code>Ride</code> throws an <code>ArgumentOutOfRangeException</code> for zero or less, and otherwise adds the kilometers.',
    start: `public sealed class Bicycle(string frameNumber)
{

}
`,
    checks: [
      ['<code>FrameNumber</code> is set once', /public string FrameNumber\{get;\}=frameNumber;/, 'write <code>public string FrameNumber { get; } = frameNumber;</code>'],
      ['others can only read <code>Kilometers</code>', /public int Kilometers\{get;private set;\}/, 'write <code>public int Kilometers { get; private set; }</code>'],
      ['<code>Ride</code> refuses zero or less', /void Ride\(int km\)[\s\S]*?(km<=0|km<1|ThrowIfNegativeOrZero\(km\))/, 'check <code>km &lt;= 0</code>, or use <code>ArgumentOutOfRangeException.ThrowIfNegativeOrZero(km);</code>'],
      ['<code>Ride</code> adds the kilometers', /Kilometers(\+=km|=Kilometers\+km)/, '<code>Kilometers += km;</code>']],
    solution: `
public sealed class Bicycle(string frameNumber)
{
    public string FrameNumber { get; } = frameNumber;
    public int Kilometers { get; private set; }

    public void Ride(int km)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(km);
        Kilometers += km;
    }
}`,
    after: 'New tires, new color, new saddle: the frame number decides that it is the same bicycle. And if the frame is replaced? Ask the rental company.'
  },
  {
    kind: 'spot', title: 'The same car?',
    task: 'A rental company follows its cars for years. In <b>two</b> lines, the class makes a mistake about identity. Tap them.',
    code: `
public sealed class Car(string plate, string color) : IEquatable<Car>
{
    public Guid Id { get; } = Guid.NewGuid();
    public string Plate { get; private set; } = plate;
    public string Color { get; private set; } = color;

    public void Repaint(string color) => Color = color;
    public void Register(string plate) { Plate = plate; }

    public bool Equals(Car? other) => other is not null && Plate == other.Plate && Color == other.Color;
    public override bool Equals(object? obj) => Equals(obj as Car);
    public override int GetHashCode() => Plate.GetHashCode();
}`,
    flaws: [['Plate == other.Plate', 'After a new coat of paint, it would be another car. An entity is compared by its id.'], ['GetHashCode() =>', 'The hash changes with the number plate. A car in a <code>HashSet</code> can’t be found any more after <code>Register</code>.']],
    fine: [['Guid Id { get; }', 'Set once and never changed. This is a good identity.'], ['void Repaint', 'An entity may change. That is the point.'], ['void Register', 'A new plate is normal in the life of a car. Therefore the plate is a bad identity.'], ['Equals(obj as Car)', 'It only passes the question on. The mistake is in the method that it calls.']],
    after: 'For an entity, <code>Equals</code> and <code>GetHashCode</code> use only the id, or you leave both alone and compare ids where you need it.'
  },
  {
    kind: 'judge', title: 'What is “the same” flight?',
    task: 'An airline has flight “OA 201” each day at 9:00. Today it leaves at 11:30 with another plane. The software needs an entity for the flight. What decides that it is the same one?',
    options: [
      ['Number and planned day', 'People talk like this: “the 201 of Tuesday”. Delay and plane may change, and everybody still knows which one is meant.', 'If the planned day moves over midnight, or the number is used twice on a day, the identity breaks.'],
      ['An id without a meaning', 'Nothing that people say can break it. Number, day and plane become properties that may change.', 'Nobody at the airport knows the id. You still need a way to find the flight by number and day, and a rule for duplicates.']],
    look: ['You asked who follows the flight, and for how long.', 'You separated the flight in the timetable from the flight of today.', 'You looked for something that could change against expectations.'],
    twist: ['Because of a storm, the 201 of Tuesday leaves on Wednesday, one hour before the 201 of Wednesday.', 'In their speech, people manage with “yesterday’s 201”. In the program, the planned day still works if it never changes, and an id without a meaning works in any case. If you chose number and day, you should say clearly: the <em>planned</em> day, set once.'],
    after: 'An identity that people use and an identity inside the program may live side by side.'
  }
];
