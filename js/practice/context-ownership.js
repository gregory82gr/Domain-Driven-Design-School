/* Practice steps: Who owns the truth? The format is described in js/practice.js. */
DDD.practice['context-ownership'] = [
  {
    kind: 'sort', title: 'Fact, copy or conclusion?',
    task: 'Look at everything from the point of view of <b>Compliance</b>.',
    groups: [['fact', 'fact of another context'], ['copy', 'copy'], ['own', 'own conclusion']],
    items: [
      ['“This incident has to be reported.”', 'own', 'It follows from the rules of Compliance.'],
      ['The verdict in the case, signed by an engineer', 'fact', 'Diagnostics owns it.'],
      ['“FV-104, as of 14:20” in the report', 'copy', 'A photo with a date.'],
      ['“The report is late.”', 'own', 'Compliance knows the deadline, so it can decide this.'],
      ['The list of units that Plant maintains', 'fact', 'Plant decides which units exist.']],
    after: 'Only the last group may be changed here. The first is asked for, and the second replaced.'
  },
  {
    kind: 'order', title: 'A wrong verdict',
    task: 'Compliance believes that a verdict names the wrong valve. Put the steps in order.',
    items: [
      ['Compliance sends a request with its reason', 'It noticed something. What may it do?'],
      ['An engineer checks the evidence again', 'The request is at Diagnostics. Who decides?'],
      ['The case gets a signed correction, and the old verdict stays readable', 'The mistake is confirmed. How is it corrected?'],
      ['Diagnostics announces the new verdict', 'The owner has a new fact. Who needs it?'],
      ['Compliance replaces its copy', 'The news has arrived.']],
    after: 'The report was wrong for a while. But at no time did it say something that nobody could explain.'
  },
  {
    kind: 'gaps', title: 'A photo with a date',
    task: 'The dashboard shows the state of each unit, which Plant owns. Complete the read-only copy.',
    code: `
public sealed [[record]] UnitPhoto(int UnitId, string State, DateTimeOffset AsOf);

public class Dashboard
{
    private readonly Dictionary<int, UnitPhoto> _photos = [];

    public void Take(UnitPhoto photo)
    {
        // an older photo that arrives late must not replace a newer one
        if (_photos.TryGetValue(photo.[[UnitId]], out var known) && known.AsOf [[>=]] photo.AsOf) return;
        _photos[photo.UnitId] = photo;
    }

    public string Show(int unitId) =>
        _photos.TryGetValue(unitId, out var p) ? $"{p.State} (as of {p.[[AsOf]]:HH:mm})" : "unknown";
}`,
    hints: ['which kind of type is made of values and doesn’t change?', 'which unit is on the photo?', 'the known photo is newer or equally old.', 'the reader wants to know how old the photo is.'],
    after: '“Unknown” is an honest answer. An empty field would look as if everything were fine.'
  }
];
