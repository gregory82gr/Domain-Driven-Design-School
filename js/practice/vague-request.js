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
  },
  {
    kind: 'spot', title: 'A proposal that will hurt',
    task: 'A colleague has written a proposal for the owner of four car parks, who called because drivers circle for ten minutes without finding a place. In <b>two</b> lines, a problem for later is hidden. Tap them.',
    lines: [
      'What we have understood: on Saturdays, drivers look for a place for ten minutes and then leave.',
      'First version: signs at one car park that show how many places are free.',
      'We assume that the barriers count cars correctly. We will check this for one week.',
      'All other wishes can be added at any time without additional effort.',
      'We leave out: payment by phone. The present machines stay.',
      'The solution consists of four bounded contexts and an event bus.'],
    flaws: [['without additional effort', 'Nobody can promise that. Say what is left out, and what would make you talk about the price again.'], ['an event bus', 'The owner can’t agree to it or refuse it, because they don’t know what it means. Say what they will notice.']],
    fine: [['for ten minutes', 'An event with a day and a number. The owner can correct it.'], ['at one car park', 'Small, and quickly visible.'], ['check this for one week', 'An assumption with a way to find out if it is wrong.'], ['The present machines stay', 'Now nobody can be surprised by it in summer.']],
    after: 'Read a proposal twice: once as the client, and once as the person who will be reminded of each sentence in a year.'
  },
  {
    kind: 'judge', title: 'Two weeks of questions, or a first version?',
    task: 'The owner of a chain of gyms calls: “Members should be able to book courses. Quickly, please.” She answers one question out of three. You have two developers and four weeks. How do you begin?',
    options: [
      ['Two weeks of asking and watching', 'You stand at the front desk and see what really happens. Whoever finds out in week one that half of the members don’t come to their courses builds something else.', 'For two weeks, she sees nothing. She may lose patience, and you may still have the wrong picture.'],
      ['A very small version after one week', 'One gym, one course, a simple list. People who don’t answer questions often react at once when they see something wrong.', 'A first version tends to stay. Your guesses are in it, and soon they look like decisions.']],
    look: ['You said what you want to find out, and not only what you want to do.', 'You named a guess that would be expensive if it is wrong.', 'You thought about how she reacts, and not only about the developers.'],
    twist: ['You hear by chance that members pay a fee if they don’t come to a course that they have booked.', 'Now a mistake costs somebody money, and there will be complaints. For the fee, you need clear words and rules first: what counts as “not coming”? The list for one course can still be tried out next week, without any fee.'],
    after: 'You don’t have to choose one way for everything. Try out what is cheap to change, and ask first where a mistake hurts somebody.'
  }
];
