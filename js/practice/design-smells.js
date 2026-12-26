/* Practice steps: Design smells. The format is described in js/practice.js. */
DDD.practice['design-smells'] = [
  {
    kind: 'sort', title: 'Name the smell',
    task: 'Seven sentences from a coffee break. Which smell does each one describe?',
    groups: [['rig', 'rigidity'], ['fra', 'fragility'], ['imm', 'immobility'], ['vis', 'viscosity'], ['com', 'needless complexity'], ['rep', 'needless repetition'], ['opa', 'opacity']],
    items: [
      ['“For a second phone number, I had to touch 31 files.”', 'rig', 'One small change pulls many others with it.'],
      ['“I changed the logo, and the invoices were empty.”', 'fra', 'It broke in a place that has nothing to do with it.'],
      ['“I only wanted the price calculation. I got the login, the mail server and the printer as well.”', 'imm', 'The part can’t be separated from its surroundings.'],
      ['“The proper way takes a day. I wrote it into the database by hand.”', 'vis', 'The wrong way is easier than the right one.'],
      ['“This is our plug-in system. There has been one plug-in since 2016.”', 'com', 'Built for a day that never came.'],
      ['“I repaired the rounding error. Then I found it in four other places.”', 'rep', 'One piece of knowledge, written five times.'],
      ['“Don’t ask me what flag 7 is. Ask Giorgos. He is back in August.”', 'opa', 'Nobody can read it, and only one person knows.']],
    after: 'You have the names now. But you don’t know a single cause yet, because each sentence is only a symptom.'
  },
  {
    kind: 'sort', title: 'Ask the question that separates them',
    task: 'The teams went on asking. Now you have evidence. Is the cause technical, or is it in the model?',
    groups: [['tech', 'technical'], ['model', 'in the model']],
    items: [
      ['The 31 files: all of them create the class <code>PhoneFormatter</code> directly.', 'tech', 'One place that creates it is enough. No expert has to be asked.'],
      ['The empty invoices: the logo and the address of the invoice are both in <code>Settings</code>, in a text that is replaced as a whole.', 'tech', 'A shared piece of storage. The ideas have nothing to do with each other, and nobody claims that they do.'],
      ['The price calculation: it needs the login, because “employees pay less”.', 'model', 'The price needs a fact, <b>which price group</b>, and it asks for a whole user. Hand over only the fact.'],
      ['By hand into the database: a customer has died, and there is no way to say this in the program.', 'model', 'The business has a case that the model doesn’t know.'],
      ['The rounding error: “An amount is always rounded in favor of the customer.”', 'model', 'It is a rule of the business without a home. Give it one, for example in <code>Money</code>.'],
      ['Flag 7: the code is short and clean. Giorgos says: “That is when they may pay later, but only once.”', 'model', 'An idea without a name. What do the experts call it?']],
    after: 'Notice the repetition: it looked technical, and there was a rule behind it. And notice the rigidity: it looked serious, and one afternoon is enough.'
  },
  {
    kind: 'sort', title: 'One illness or two?',
    task: 'In the class <code>Order</code> of an online shop, six smells were reported. The team suspects <b>one</b> cause: “Order” means a wish for sales and a parcel for the warehouse. Which findings does this cause explain?',
    groups: [['yes', 'explained by it'], ['no', 'has another cause']],
    items: [
      ['Rigidity: a new field for the parcel has to be agreed with sales.', 'yes', 'Two parts of the business meet in one class.'],
      ['Fragility: sales sets “done” when it is paid, and the warehouse no longer packs it.', 'yes', 'One word, two meanings.'],
      ['Viscosity: the tests need 40 minutes, because each of them starts a real mail server.', 'no', 'A technical cause. Two classes instead of one wouldn’t make them faster.'],
      ['Opacity: half of the fields are empty “until it is packed”.', 'yes', 'The fields of the parcel make no sense yet while it is only a wish.'],
      ['Immobility: the warehouse can’t get its own program, because everything hangs on <code>Order</code>.', 'yes', 'Without a border, there is nothing that you could take out.'],
      ['Needless complexity: there is a setting for twelve languages, and the shop is in one country.', 'no', 'Somebody prepared for something that hasn’t come. It would stay after the split.']],
    after: 'Four of six findings have one cause. The other two remain, and that is normal. A good guess doesn’t explain everything, but it explains the group.'
  },
  {
    kind: 'gaps', title: 'Two words instead of one flag',
    task: 'The shop separates the two meanings of “done”. Complete the code, so that the warehouse packs what is paid and not yet sent.',
    code: `
namespace Sales
{
    public sealed class Order(string id)
    {
        public string Id { get; } = id;
        public bool IsPaid { get; private set; }
        public void Pay() => [[IsPaid]] = true;
    }
}

namespace Warehouse
{
    public sealed class Parcel(string orderId)
    {
        public string OrderId { get; } = [[orderId]];
        public bool IsSent { get; private set; }

        public void Send()
        {
            if ([[IsSent]]) throw new InvalidOperationException("It is already on its way.");
            IsSent = true;
        }
    }

    public sealed class PackingList
    {
        private readonly List<Parcel> _parcels = [];
        public void OrderWasPaid(string orderId) => _parcels.Add(new [[Parcel]](orderId));
        public IEnumerable<Parcel> ToPack => _parcels.Where(p => ![[p.IsSent]]);
    }
}`,
    hints: ['sales knows only one thing here: the money has arrived.', 'the two share a number, and nothing else.', 'when is it too late to send it?', 'in the warehouse, a paid order has another name.', 'pack only what hasn’t left yet.'],
    after: 'Nobody can say “done” any more, and nobody misses it. The question was always: paid, or sent?'
  }
];
