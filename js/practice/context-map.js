/* Practice steps: Context maps. The format is described in js/practice.js. */
DDD.practice['context-map'] = [
  {
    kind: 'sort', title: 'Which relationship is it?',
    task: 'Read how the two teams work together, and choose the name.',
    groups: [['cs', 'customer/supplier'], ['conf', 'conformist'], ['acl', 'anti-corruption layer'], ['sep', 'separate ways']],
    items: [
      ['“We asked for the signature date, and it will be in their next version.”', 'cs', 'Downstream has wishes, and upstream plans them.'],
      ['“The old system sends code 7. We turn it into <code>PumpTrip</code> at the edge.”', 'acl', 'A translation protects our own words.'],
      ['“The authority publishes the format. We use exactly their terms.”', 'conf', 'Nobody can negotiate, and translating would only create confusion.'],
      ['“We looked at it, and connecting the two saves five minutes a month.”', 'sep', 'No connection is also a decision.'],
      ['“Their model is good enough for us, so we just use it.”', 'conf', 'Conforming by choice, because it is cheap.']],
    after: 'The third and the fifth are both conformist, once because we have to and once because we want to.'
  },
  {
    kind: 'order', title: 'Draw the first map',
    task: 'You have two hours and people from three teams. Put the steps in order.',
    items: [
      ['Write the name of each context on the board', 'First the places.'],
      ['Draw a line where something crosses', 'The places are there. Who talks to whom?'],
      ['Write on each line what crosses', 'There are lines. What do they carry?'],
      ['Mark on each line who is upstream', 'You know what crosses. Whose decision is it?'],
      ['Circle the line that hurts most', 'The map is complete. Where do you begin?']],
    after: 'Two hours are enough for a first map. It will be wrong in one or two places, and you will notice, because it is visible.'
  },
  {
    kind: 'gaps', title: 'Follow the river',
    task: 'A change can also be felt further down the river. Complete the method that finds everybody downstream, directly or through others.',
    code: `
public record Relation(string Upstream, string Downstream);

public class ContextMap(params Relation[] relations)
{
    public HashSet<string> EverybodyBelow(string context)
    {
        var found = new HashSet<string>();
        var toVisit = new Queue<string>([context]);
        while (toVisit.TryDequeue(out var current))
            foreach (var r in relations.Where(r => r.[[Upstream]] == current))
                if (found.[[Add]](r.[[Downstream]]))          // true only the first time
                    toVisit.[[Enqueue]](r.Downstream);
        return found;
    }
}`,
    hints: ['we look for relations that begin at the current context.', 'a <code>HashSet</code> returns true when the value is new.', 'who is at the other end?', 'its own downstream contexts must be visited too.'],
    after: '<code>Add</code> also protects us if two contexts depend on each other. Such a circle on the map is worth a conversation.'
  },
  {
    kind: 'spot', title: 'What is wrong with this map?',
    task: 'Notes that belong to a context map of an airport. <b>Two</b> of them describe something else than the relationship that is really there. Tap them.',
    lines: [
      'Flight plan is upstream: when it changes a time, the gates must follow.',
      'Gates and Baggage talk to each other each morning and change their interface together.',
      'Baggage is upstream of Flight plan, because it sends data to it.',
      'Weather comes from an authority. We take it as it is.',
      'Security should be a customer/supplier relationship. At the moment they don’t answer our mails.'],
    flaws: [['because it sends data', 'The direction of data doesn’t decide. Ask who has to follow when the other one changes something.'], ['should be a customer/supplier', 'The map shows what is, and not what you wish for. Today they decide alone, so you conform or protect yourself.']],
    fine: [['We take it as it is', 'A conformist relationship, honestly described.'], ['change their interface together', 'This is a partnership, and the note says why.']],
    after: 'You can add the wish in another color. But first draw the map on which you could find your way today.'
  },
  {
    kind: 'judge', title: 'The ugly place on the map',
    task: 'You draw the first context map of a publishing house. The system for authors’ contracts reads directly from the database of accounting. Everybody knows it, and nobody likes to talk about it. The map will hang in the corridor. Do you draw it?',
    options: [
      ['Yes, exactly as it is', 'The map is worth something only if you can rely on it. The hidden connection is the one that will hurt with the next change.', 'Somebody feels exposed. The conversation may be about guilt instead of the system.'],
      ['Talk to both teams first', 'The map should help people to work together. If they hear it first from you, they may come up with the solution themselves.', '“Not yet” easily becomes “never”, and the map in the corridor lies.']],
    look: ['In both cases, the connection is on the map in the end.', 'You described the connection and not the people.', 'You said what crosses the border there.'],
    twist: ['Accounting will replace its database in spring.', 'Now the line on the map is a warning with a date. The team for contracts has to know it this week. A friendly conversation is still a good idea, and it can’t wait for a good moment.'],
    after: 'A map without its ugly places is a picture.'
  }
];
