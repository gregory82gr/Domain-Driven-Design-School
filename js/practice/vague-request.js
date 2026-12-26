/* Practice steps: From a vague wish to a proposal. The format is described in js/practice.js. */
DDD.practice['vague-request'] = [
  {
    kind: 'sort', title: 'Said, assumed or solution?',
    task: 'Another client, another call: “My bakery needs an app with AI. The orders are a disaster.” Your team has taken notes. What are they?',
    groups: [['said', 'she said it'], ['guess', 'her guess at a solution'], ['ours', 'we added it']],
    items: [
      ['Something goes wrong with the orders', 'said', 'The most valuable half of her call. Ask for the last disaster.'],
      ['The app uses AI', 'guess', 'A word from the news. What does she hope for?'],
      ['Customers order bread on their phones', 'ours', 'Perhaps the orders are those that she sends to the mill.'],
      ['It has to be an app', 'guess', 'Perhaps a sheet of paper on the oven would do.'],
      ['There is one shop', 'ours', 'She hasn’t said how many there are.']],
    after: 'We don’t even know who orders what from whom. That is the first question for tomorrow.'
  },
  {
    kind: 'order', title: 'The bakery, step by step',
    task: 'Put the thoughts in the order of the lesson. In real life, you will go back a few times.',
    items: [
      ['On Saturday, 60 rolls for a wedding were missing. That is why she called.', 'Why is there a project at all?'],
      ['We stand in the bakery at four in the morning and watch.', 'We have a reason. What really happens?'],
      ['“Order” means the wedding for the shop, and the dough for the baker.', 'We have seen it happen. Which word means two things?'],
      ['What matters is that a promise from the shop reaches the oven.', 'The words are clear. Which part makes the difference?'],
      ['The cash register stays, and the bookkeeping is bought.', 'We know the core. What do we not have to build?'],
      ['“Nothing is promised after the dough has been made.”', 'We know what we build ourselves. What must never happen?'],
      ['One small program and a screen next to the oven.', 'The rules are clear. How does it run?'],
      ['One page: Saturdays first, and we talk again after four weeks.', 'And what do we tell her?']],
    after: 'AI doesn’t appear in it. If she asks: “It could help you one day to estimate how much you will sell. Your disaster was a different one.”'
  },
  {
    kind: 'sort', title: 'May you assume it?',
    task: 'Leonidas doesn’t answer. For each question, decide if you go on with an assumption that you tell him, or if you wait for his word.',
    groups: [['assume', 'assume it, in writing'], ['wait', 'wait for his answer']],
    items: [
      ['Is the reminder sent one day before the flight, or two?', 'assume', 'One number in one place. It is changed in a minute.'],
      ['May strangers buy places, too?', 'wait', 'This makes it another business, and perhaps a product that you buy.'],
      ['Is the first island the one with the largest hotel?', 'assume', 'A sensible guess, and he will correct it at once if it is wrong.'],
      ['May we store the health data of guests who need help?', 'wait', 'There are laws about that. A wrong guess can’t be taken back.'],
      ['Is the list sorted by name?', 'assume', 'Show it to Rania. She will tell you.']],
    after: 'The measure is always the same: what does it cost if we are wrong?'
  },
  {
    kind: 'gaps', title: 'A command or a fact?',
    task: 'The ferry is a way to the island as well. The harbor can cancel it at any time. Complete the class, so that it refuses what it may refuse, and accepts what it has to accept.',
    code: `
public sealed class FerryCrossing(int reservedPlaces)
{
    private readonly List<string> _guests = [];
    public bool IsCanceled { get; private set; }

    /// <summary>These guests need another way now.</summary>
    public IReadOnlyList<string> Stranded => [[IsCanceled]] ? _guests : [];

    // Our own command: it may say no.
    public [[bool]] TryAdd(string guest)
    {
        if (IsCanceled || _guests.Count [[>=]] reservedPlaces) return [[false]];
        _guests.Add(guest);
        return true;
    }

    // A fact from the harbor: nothing to refuse.
    public [[void]] CanceledByHarbor() => IsCanceled = true;
}`,
    hints: ['nobody is stranded while the ferry sails.', 'the caller needs a yes or a no.', 'if all places are taken, there is no room for one more.', 'this is the refusal.', 'the harbor doesn’t wait for our answer.'],
    after: 'The guests stay in the list after the cancellation. If the class deleted them, nobody would know any more who has to be helped.'
  }
];
