/* Lesson: Contract versioning. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.cvBreaks = () => W.sides({
    start: 'You change the message “cause established”. Does an old receiver notice?',
    all: 'Adding is mostly harmless. Removing, renaming and giving another meaning break something.',
    sides: [['ok', 'Harmless', 'old receivers keep working'], ['bad', 'Breaks something', 'old receivers get into trouble']],
    items: [
      ['Add a field “unitId”', '', 'ok', 'Whoever doesn’t know it ignores it, if the receiver is tolerant.'],
      ['Rename “component” to “part”', '', 'bad', 'The old receiver finds nothing where it looks.'],
      ['Send “establishedAt” in local time instead of UTC', '', 'bad', 'The worst kind: nothing crashes, and each deadline is two hours wrong.'],
      ['Remove a field that “nobody uses”', '', 'bad', 'Do you know that, or do you think so?'],
      ['Change the order of the fields in the JSON', '', 'ok', 'JSON fields have no order.'],
      ['Allow a new value in a list: severity “catastrophic”', '', 'bad', 'The old switch doesn’t know it. New values are a break for whoever has to understand them.']]
  });

  W.cvMove = () => story({
    label: 'How do you get to version 2?', start: 'Everybody uses V1',
    runs: {
      bang: ['All at once', [
        ['Saturday, 22:00: all systems are switched off.', 'warn', '—', 'off', 'off'],
        ['The new versions start. Compliance has a problem and goes back to the old one.', 'bad', 'V2', 'can’t read V2', 'reads V2'],
        ['And in the outbox there are still 40 old messages.', 'bad', 'V1 · V2', 'can’t read V2', 'can’t read V1']]],
      both: ['Expand, move, contract', [
        ['Diagnostics sends both: V1 and V2.', null, 'V1 + V2', 'reads V1', 'reads V1'],
        ['Follow-up changes to V2 in March, when it has time.', null, 'V1 + V2', 'reads V1', 'reads V2'],
        ['Compliance follows in May.', null, 'V1 + V2', 'reads V2', 'reads V2'],
        ['Nobody has read V1 for a month. Now it can go.', 'ok', 'V2', 'reads V2', 'reads V2']]]
    },
    cards: now => [card('c-green', 'Diagnostics sends', null, h('span', null, now ? now[0] : 'V1')), card('c-violet', 'Compliance', null, h('span', null, now ? now[1] : 'reads V1')), card('c-blue', 'Follow-up', null, h('span', null, now ? now[2] : 'reads V1'))]
  });

  W.cvUp = () => W.cases({
    label: 'A message from the archive',
    cases: {
      v1: ['Version 1 arrives', [['c-amber', 'V1', '2026', '{ "component": "FV-104", … }'], ['c-blue', 'Upcaster', null, 'V1 → V2: unitId = "unknown"'], ['c-green', 'Handler', 'knows only V2', 'component, unitId']], 'The old message is translated once, at the door. The handler knows only the newest version.'],
      v2: ['Version 2 arrives', [['c-green', 'V2', '2027', '{ "component": "FV-104", "unitId": "U1", … }'], ['c-green', 'Handler', 'knows only V2', 'component, unitId']], 'Nothing to translate.'],
      no: ['Without an upcaster', [['c-rose', 'Handler', 'knows all versions', 'if (v == 1) … else if (v == 2) … else …'], ['c-rose', 'After five years', null, 'seven versions, in each handler']], 'The history of the contract has moved into the middle of your logic.']
    }
  });

  DDD.registerPattern({
    id: 'contract-versions', section: 'technical', kind: 'lesson', category: 'Messages between contexts', minutes: 15,
    name: 'Contract versioning',
    tagline: 'A message is still being read when its sender has long moved on. Change it so that nobody falls over.',
    lesson: {
      why: `<p>“We just quickly rename a field.” All tests in Diagnostics are green. On Monday, the reports to the authority contain empty components, 40 old messages from the weekend are stuck, and the auditor can’t open the archive of last year any more.</p>
<p>Inside, renaming is a matter of seconds. In a contract, you change something that others are reading at the same moment, with programs that you have never seen.</p>`,
      before: ['integration-events', 'inbox'],
      concepts: [
        {
          title: 'What breaks?',
          picture: '<p>If a restaurant adds a dish to the menu, nobody complains. If the soup is suddenly called “number 14” and contains nuts, somebody ends up in hospital.</p>',
          guide: {
            see: 'Six changes to a message.',
            play: ['Decide whether an old receiver gets into trouble.', 'Which of the six is the most dangerous? Why?'],
            keep: 'The worst change is the one that doesn’t crash: same name, other meaning.'
          },
          see: { widget: 'cvBreaks' },
          name: `<p>A change is <dfn>backward compatible</dfn> if new receivers can read old messages, and <dfn>forward compatible</dfn> if old receivers can read new ones. With messages you need both, because old and new are on their way at the same time.</p>
<p>A <dfn>tolerant reader</dfn> takes only the fields that it needs and ignores the others. In .NET, <code>System.Text.Json</code> does that by default.</p>`
        },
        {
          title: 'Expand, move, contract',
          picture: '<p>When a bridge is replaced, the new one is built next to the old one. Then the traffic moves over. Only at the end is the old one taken down.</p>',
          guide: {
            see: 'Two ways to version 2.',
            play: ['Play both ways. How many teams have to work on the same weekend?'],
            keep: 'Each team moves when it has time. The price: for some months you send both.'
          },
          see: { widget: 'cvMove' },
          name: `<p>This way is called <dfn>expand and contract</dfn>, or parallel change. It only works if you know who still reads V1. So measure it, or let the receivers register.</p>`
        },
        {
          title: 'The archive speaks old',
          picture: '<p>In your grandmother’s letters, some words are spelled differently. You don’t correct the letters. You learn to read them.</p>',
          guide: {
            see: 'Messages of two versions at one door.',
            play: ['Look at all three. Where is the knowledge about the old version?'],
            keep: 'Translate old into new at the door, in one place.'
          },
          see: { widget: 'cvUp' },
          name: `<p>An <dfn>upcaster</dfn> turns an old message into the newest form. What the old one didn’t know has to be named honestly: “unknown”, and not an invented unit. If you store events for years, as in event sourcing, you can’t do without upcasters.</p>`
        }
      ],
      critical: `<p>Data from plants, flights and accounts has to be readable for decades. The report of an accident may be opened when none of the programs exists any more. Contracts with a version number, a fixed text as a test and a described meaning for each field are a good investment here. “Units in the name” costs nothing: <code>pressureBar</code> can’t be confused as easily as <code>pressure</code>.</p>
<p><b>The limit:</b> version numbers protect the <b>form</b>. If somebody keeps the field and changes its meaning, all tests stay green. Only people who talk to each other help against that, and a described contract that somebody owns.</p>`,
      dev: [
        'Never change a sent version. Add a new one: <code>CauseEstablishedV2</code>, with its own type name.',
        'Keep real old messages as test files. Each version of the receiver must be able to read all of them.',
        'New optional field: no new version necessary. New meaning: always a new version, better with a new name.',
        'For values from a list, always plan an answer to “unknown”.',
        'Write down when V1 ends, and tell everybody. A version without an end lives forever.'
      ],
      code: `using System.Text.Json;

public sealed record CauseEstablishedV1(string IncidentNumber, string Component, DateTimeOffset EstablishedAt);

/// <summary>New: a component can exist in several units.</summary>
public sealed record CauseEstablishedV2(string IncidentNumber, string UnitId, string Component, DateTimeOffset EstablishedAt);

public static class CauseEstablishedReader
{
    public const string UnknownUnit = "unknown";
    private static readonly JsonSerializerOptions Json = JsonSerializerOptions.Web;    // reads "component" as Component

    /// <summary>The door. Behind it, everybody knows only the newest version.</summary>
    public static CauseEstablishedV2? Read(string type, string body) => type switch
    {
        "diagnostics.cause-established.v2" => JsonSerializer.Deserialize<CauseEstablishedV2>(body, Json),
        "diagnostics.cause-established.v1" => Upcast(JsonSerializer.Deserialize<CauseEstablishedV1>(body, Json)!),
        _ => null
    };

    // V1 didn't say which unit. We don't know it either, so we say that.
    private static CauseEstablishedV2 Upcast(CauseEstablishedV1 old) =>
        new(old.IncidentNumber, UnknownUnit, old.Component, old.EstablishedAt);
}`,
      codeNote: 'When V1 is really gone, you delete one line and one method. Nothing else in the program notices.',
      myths: [
        ['“We only add fields, so we never need a version.”', 'That works for a long time. Then a meaning changes, and you need it.'],
        ['“We control all receivers, so we update them all at once.”', 'There are still messages on their way and in the archive.'],
        ['“The version number belongs to the program.”', 'Program and contract live at different speeds. Diagnostics can be at release 58 and still send V1.'],
        ['“A schema registry solves it.”', 'It checks the form, and that is useful. It doesn’t notice that “time” is suddenly local.']
      ],
      keep: [
        'A version that was sent never changes.',
        'Adding is mostly harmless. Other changes need a new version.',
        'Expand, move, contract.',
        'Old messages are translated at the door.'
      ],
      next: 'eventual-consistency',
    },
    quiz: [
      { q: 'Which change is the most dangerous?', options: ['A new optional field', 'Another order of the fields', 'The same field with a new meaning', 'A longer name for the program'], answer: 2, explain: 'Nothing crashes, and nobody notices. The deadlines are simply wrong.' },
      { q: 'In which order do you introduce a new version?', options: ['Remove the old one, send the new one, inform the others', 'Send both, let the others move, remove the old one', 'Let the others move, then send the new one', 'Switch all of them at the same moment'], answer: 1, explain: 'Expand, move, contract. Each team can move in its own time.' },
      { q: 'What does a tolerant reader do with a field that it doesn’t know?', options: ['It ignores it', 'It throws an exception', 'It asks the sender', 'It stores it as text'], answer: 0, explain: 'So the sender can add something without breaking it.' },
      { q: 'V1 has no unit. What does the upcaster to V2 write there?', options: ['The unit that occurs most often', 'An empty text', 'The unit of the last message', 'An honest “unknown”'], answer: 3, explain: 'A guess would look like a fact. Later nobody could tell the difference.' },
      { q: 'Where does the code that knows old versions belong?', options: ['In each handler', 'In the aggregate', 'At the door', 'In the database'], answer: 2, explain: 'One place translates, and everything behind it knows only the newest version.' }
    ]
  });
})();
