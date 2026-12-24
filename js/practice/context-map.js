/* Practice steps: Drawing a context map. The format is described in js/practice.js. */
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
  }
];
