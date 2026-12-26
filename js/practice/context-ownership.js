/* Practice steps: Source of truth. The format is described in js/practice.js. */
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
  },
  {
    kind: 'spot', title: 'Two owners',
    task: 'The context <code>Fleet</code> owns the mileage of a van. <code>Routing</code> has a copy for planning. In <b>one</b> line, the copy begins to live its own life. Tap it.',
    code: `
namespace Fleet
{
    public sealed record MileageReported(string VanId, int Kilometers, DateTimeOffset At);
}

namespace Routing
{
    public sealed class VanCopy(string vanId)
    {
        public string VanId { get; } = vanId;
        public int Kilometers { get; private set; }
        public DateTimeOffset? AsOf { get; private set; }

        public void Apply(Fleet.MileageReported news)
        {
            if (AsOf is { } known && news.At <= known) return;
            Kilometers = news.Kilometers;
            AsOf = news.At;
        }

        public void TripFinished(int tripKilometers) => Kilometers += tripKilometers;
    }
}`,
    flaws: [['void TripFinished', 'Routing calculates its own mileage. From now on, two contexts decide the same fact, and they will disagree after the first detour.']],
    fine: [['news.At <= known', 'Old news is ignored. This is careful, because messages can arrive in the wrong order.'], ['Kilometers = news.Kilometers', 'The value comes from the owner. This is how a copy should change.'], ['DateTimeOffset? AsOf', 'A copy should say how old it is.']],
    after: 'If planning needs an estimate during the day, call it <code>EstimatedKilometers</code>. Then it is a conclusion of Routing and not a second truth.'
  },
  {
    kind: 'judge', title: 'Who owns the delivery address?',
    task: 'A shop has the contexts Customers and Shipping. A customer calls: “The parcel must go to my office.” The order is already packed. Shipping wants to change the address itself. Who owns this fact?',
    options: [
      ['Customers owns all addresses', 'There is one place to look and one place to correct. Shipping sends the wish there and gets the new address back.', 'The address of the customer hasn’t changed. Only this parcel goes somewhere else, and now next month’s parcel goes to the office as well.'],
      ['Shipping owns the address of the parcel', '“Where does this parcel go?” is a different fact from “Where does the customer live?”. Shipping knows the rules: when can it still be changed?', 'There are now two addresses. Support needs to know which one to ask for.']],
    look: ['You asked which rules decide the fact.', 'You noticed that there may be two facts and not one.', 'You said what happens to the other address.'],
    twist: ['The customer moves house, and three open parcels should go to the new home.', 'Now Customers has news, and Shipping has to decide for each parcel if it is still possible. Two owners with two facts, and an event between them: this works better than one shared address.'],
    after: 'Before you ask who owns a fact, check that you are talking about one fact.'
  }
];
