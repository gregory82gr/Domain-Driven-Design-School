/* Lesson: Entities. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.enPump = () => story({
    label: 'What do you follow?', start: 'April',
    runs: {
      place: ['The place in the plant', [
        ['April: at the place RCP-1B there is a pump with the serial number 7731. It vibrates.', null, 'RCP-1B', 'serial 7731', '1 alarm'],
        ['May: the bearing is replaced. Same place, same pump, new part.', null, 'RCP-1B', 'serial 7731', '1 alarm'],
        ['June: the whole pump is replaced by number 8054. For the operator it is still RCP-1B, and the trend on the screen goes on.', 'ok', 'RCP-1B', 'serial 8054', '1 alarm']]],
      device: ['The device', [
        ['April: the device 7731 works at the place RCP-1B. It vibrates.', null, 'serial 7731', 'at RCP-1B', '9,100 hours'],
        ['May: it gets a new bearing. Its history grows by one line.', null, 'serial 7731', 'at RCP-1B', '9,800 hours'],
        ['June: it goes to the workshop, and later to unit 3. For the mechanic it is still 7731, with all its hours.', 'ok', 'serial 7731', 'at unit 3', '10,400 hours']]]
    },
    cards: (now, run) => run === 'place'
      ? [card('c-violet', 'Identity', 'stays the same', h('span', { class: 'mq-val' }, now ? now[0] : 'RCP-1B')), card('c-blue', 'Installed now', null, h('span', null, now ? now[1] : '?')), card('c-blue', 'Alarms this year', null, h('span', null, now ? now[2] : '?'))]
      : [card('c-violet', 'Identity', 'stays the same', h('span', { class: 'mq-val' }, now ? now[0] : 'serial 7731')), card('c-blue', 'Where', null, h('span', null, now ? now[1] : '?')), card('c-blue', 'Hours', null, h('span', null, now ? now[2] : '?'))]
  });

  W.enSource = () => W.sides({
    start: 'Five things need an id. Where does it come from?',
    all: 'If the world has a good number already, use it. If not, make your own, and keep numbers of the world as ordinary data.',
    sides: [['world', 'From the world', 'use the number that exists'], ['own', 'Our own', 'create an id']],
    items: [
      ['A place in the plant', 'every place has a tag such as RCP-1B', 'world', 'Engineers have used it for 30 years. They will never say “4d1f-…”.'],
      ['A hypothesis', 'the valve FV-104 in case RCA-1', 'world', 'Inside one case, the cause is the identity: the same cause appears only once. It doesn’t have to be unique outside.'],
      ['A new case', 'opened by the software itself', 'own', 'Nobody has numbered it before us. We are the source.'],
      ['An engineer', 'has a name, and an e-mail address', 'own', 'Names and addresses change, and two people can share a name. If the plant gives out personnel numbers, those would be fine.'],
      ['An alarm from the control system', 'arrives without a number', 'own', 'Tag and time could work, until the same signal is reported twice in one second. Ask before you rely on it.']]
  });

  W.enEqual = () => W.cases({
    label: 'Compare two objects',
    cases: {
      rec: ['Entity as a record', [['c-rose', 'record Hypothesis', 'Equals compares all values', 'FV-104, 66%  ≠  FV-104, 71%'], ['c-rose', 'In a HashSet', null, 'After the score changes, the set can’t find the object any more: its hash code is different.']], 'The new score made “another” hypothesis. That is right for a value and wrong for an entity.'],
      ref: ['Class without Equals', [['c-amber', 'class Hypothesis', 'Equals compares the reference', 'Loaded twice from the database: two objects, so “not equal”'], ['c-green', 'In one use case', null, 'EF Core returns the same object for the same key inside one DbContext.']], 'The default of C#. It is good enough as long as you compare objects of one use case, or compare the ids yourself.'],
      id: ['Compare the ids', [['c-green', 'a.Id == b.Id', 'the question is visible', 'FV-104, 66%  is the same as  FV-104, 71%'], ['c-green', 'In a Dictionary', null, 'The id is the key, and it never changes.']], 'The clearest solution. Some teams put it into Equals of a base class. That works too, but then == and Contains hide what is compared.']
    }
  });

  DDD.registerPattern({
    id: 'entities', section: 'tactical', kind: 'lesson', category: 'Building blocks', minutes: 20,
    name: 'Entities',
    tagline: 'A pump gets new parts, a new place and a new name, and is still the same pump. Or is it? Learn to ask what stays the same.',
    lesson: {
      why: `<p>In June, RCP-1B is replaced. The operators see a trend that continues as if nothing had happened. The mechanics see a new pump with zero hours. The database has one row called “pump”, and both teams overwrite each other’s data.</p>
<p>Both are right. They follow <b>different things</b> through time, and the model has only one of them. Before you write a class with an <code>Id</code>, you must know what it is that stays the same.</p>`,
      before: ['value-objects'],
      concepts: [
        {
          title: 'What stays the same?',
          picture: '<p>An old question: a ship gets new planks, one after the other, until none of the old ones is left. Is it the same ship? The harbor office says yes: it has the same name in the register. The museum says no.</p>',
          guide: {
            see: 'The same three months at the plant, told twice.',
            play: ['Follow the <b>place</b>. What changes, and what doesn’t?', 'Follow the <b>device</b> through the same months.'],
            keep: 'Identity isn’t in the thing. It is in the question. The operator and the mechanic ask different questions, so they need two entities.'
          },
          see: { widget: 'enPump' },
          name: `<p>An <dfn>entity</dfn> is something that we follow through time. Everything about it may change except its <dfn>identity</dfn>.</p>
<p>So ask the expert: “If I change this, and this, and this: is it still the same one for you?” The answer decides about your model, and sometimes it shows that one word hides two entities.</p>`
        },
        {
          title: 'Where does the id come from?',
          picture: '<p>A newborn has no number yet, and the hospital writes one on a bracelet. A car arrives with a number that the factory has stamped into the metal.</p>',
          guide: {
            see: 'Five things from NEXUS-1.',
            play: ['Decide for each: does the world already have a good id, or do we create one?'],
            keep: 'A good id never changes, is never used twice, and exists from the first moment.'
          },
          see: { widget: 'enSource' },
          name: `<p>An id from the domain is a <dfn>natural key</dfn>. An id that the software makes is a <dfn>surrogate key</dfn>. In C# a <code>Guid</code> is practical, because the object has its id <b>before</b> it is saved. <code>Guid.CreateVersion7()</code> creates ids that sort by time, which databases like.</p>
<p>Give ids their own type: <code>CaseId</code> and <code>UnitId</code> instead of two strings. An id is a <b>value object</b>. The entity <em>has</em> one.</p>`
        },
        {
          title: 'When are two objects the same?',
          picture: '<p>Two photos of your sister, ten years apart. Every pixel is different, and you say without hesitation: that’s her, both times.</p>',
          guide: {
            see: 'Three ways to compare a hypothesis in C#.',
            play: ['Look at all three. What happens to a <code>HashSet</code> in the first case?'],
            keep: 'Value objects are equal when their values are equal. Entities are the same when their ids are equal.'
          },
          see: { widget: 'enEqual' },
          name: `<p>So a <code>record</code> is a wonderful type for value objects and the wrong one for entities. Its <code>Equals</code> compares all values, and <code>with</code> creates copies: suddenly there are two objects with the same id and different data.</p>
<p>Write entities as a normal <code>class</code>.</p>`
        },
        {
          title: 'An entity has a life',
          picture: '<p>You are a child, a student, an employee, a pensioner. Not everything is allowed in every phase, and there is no way back from the last one to the first.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Moment in the life of a case</th><th>What is possible</th><th>In the code</th></tr></thead><tbody>
<tr><td data-label="Moment">opened</td><td data-label="What is possible">add evidence, score, reject</td><td data-label="In the code"><code>RootCauseCase.Open(…)</code></td></tr>
<tr><td data-label="Moment">has evidence and a leading hypothesis</td><td data-label="What is possible">also: close it</td><td data-label="In the code"><code>CloseWithVerdict(…)</code></td></tr>
<tr><td data-label="Moment">closed</td><td data-label="What is possible">read it</td><td data-label="In the code">everything else is refused</td></tr>
<tr><td data-label="Moment">deleted?</td><td data-label="What is possible">ask an expert first</td><td data-label="In the code">probably there is no such method</td></tr>
</tbody></table></div>` },
          name: `<p>Value objects are created and thrown away. Entities have a <dfn>life cycle</dfn>: they begin, change and end, and each step has a name. A method <code>SetStatus</code> hides that story. <code>Open</code>, <code>Reject</code> and <code>CloseWithVerdict</code> tell it.</p>
<p>Always ask how it ends. “Delete” is rarely the word of the experts. Pumps are scrapped, cases are closed, employees leave.</p>`
        }
      ],
      critical: `<p>In a plant or an aircraft, “the same part” is a serious question. Maintenance records follow each safety-relevant component by its serial number, through all the places where it was installed. If software confuses the place with the device, the new pump inherits the hours of the old one, or an old one looks new.</p>
<p>An explicit entity for each forces you to decide which history belongs where. <b>The limit:</b> the model only follows the identity that somebody enters. If the wrong serial number is typed in, the software follows the wrong pump with great care. You still need checks at the source, such as scanning the plate.</p>`,
      dev: [
        'Ask “is it still the same one?” with concrete examples: new parts, new place, new name.',
        'Set the id in the constructor and never again: <code>public CaseId Id { get; }</code>.',
        'Give ids their own types. The compiler then finds swapped arguments for you.',
        'Do not use an e-mail address, a name or a phone number as an identity.',
        'You need fewer entities than you think. If nobody follows it through time, it is a value object.'
      ],
      code: `public readonly record struct DeviceId(string SerialNumber);
public readonly record struct PlaceTag(string Tag);

// what the mechanic follows
public sealed class Device(DeviceId id)
{
    public DeviceId Id { get; } = id;
    public int HoursInOperation { get; private set; }

    public void Ran(int hours)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(hours);
        HoursInOperation += hours;
    }
}

// what the operator follows
public sealed class Place(PlaceTag tag)
{
    public PlaceTag Tag { get; } = tag;
    public DeviceId? Installed { get; private set; }

    // The place stays the same place. Only the device in it changes.
    public void Install(DeviceId device)
    {
        if (Installed is { } current)
            throw new InvalidOperationException($"{Tag.Tag} still holds device {current.SerialNumber}.");
        Installed = device;
    }

    public void Remove() => Installed = null;
}`,
      codeNote: 'Two entities where the old model had one. The place refers to the device by its id.',
      myths: [
        ['“Everything with an Id column is an entity.”', 'EF Core sometimes needs a key for technical reasons. The question for the model is if somebody follows the thing through time.'],
        ['“An entity is more important than a value object.”', 'Most of your model should be value objects. They are simpler and can’t surprise you.'],
        ['“A Guid is always the best id.”', 'If the experts have a stable number, a Guid only hides it. Use what they say on the phone.'],
        ['“The database assigns the id, that is what it is for.”', 'Then the object has no identity until it is saved, and every method has to live with that.']
      ],
      keep: [
        'An entity is something we follow through time.',
        'Identity comes from the question that somebody asks. Two questions can mean two entities.',
        'Compare entities by id, and value objects by value.',
        'A good id never changes, is never reused, and exists from the start.'
      ],
      next: 'root-cause-case'
    },
    quiz: [
      { q: 'Operators follow the place RCP-1B, and mechanics follow the pump with serial number 7731. How many entities?', options: ['One, because it is always the same pump', 'None, because both of them are values', 'Two, one for each question', 'One, with two ids'], answer: 2, explain: 'When the pump is replaced, one of them stays and the other one leaves. So they are two things.' },
      { q: 'Why is a C# record a poor choice for an entity?', options: ['Records can’t have methods that change them', 'Records compare all their values', 'Records are always structs', 'Records can’t be stored in a database'], answer: 1, explain: 'After a change, the same entity would be unequal to itself. Entities are compared by their id.' },
      { q: 'Which id is the best for an engineer in the system?', options: ['The e-mail address', 'The name together with the date of birth', 'The number of the phone on the person’s desk', 'A personnel number that is never reused'], answer: 3, explain: 'It doesn’t change and is given out only once. The others can change or be shared.' },
      { q: 'What is the advantage of creating the id in C# and not in the database?', options: ['The object has its identity before it is saved', 'The id becomes shorter', 'The database no longer needs a primary key for the table', 'Two objects can share one id'], answer: 0, explain: 'It is a complete entity from the first moment, and others can already refer to it.' },
      { q: 'An id type such as CaseId is itself…', options: ['an entity', 'a value object', 'an aggregate', 'a service'], answer: 1, explain: 'Two CaseIds with the same text are the same thing, and an id never changes. The entity has an id.' }
    ]
  });
})();
