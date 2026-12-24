/* Practice steps: Entities and identity. The format is described in js/practice.js. */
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
  }
];
