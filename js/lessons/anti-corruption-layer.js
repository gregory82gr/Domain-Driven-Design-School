/* Lesson: Anti-corruption layer. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.acSpread = () => story({
    label: 'Year', start: 'The old alarm system is connected',
    runs: {
      no: ['Without a layer', [
        ['Year 1: PRIO = 7 means “ignore, the sensor is being repaired”. One class checks it.', null, '1 place', 'if (row.PRIO == 7)'],
        ['Year 2: four more classes read the rows directly.', 'warn', '5 places', 'if (alarm.Prio is 7 or 0)'],
        ['Year 3: an engineer asks what a “prio seven” is. It is now a word of the team.', 'bad', '23 places', 'enum Prio { …, Seven }'],
        ['Year 4: the old system is replaced. The new one has no PRIO. 23 places invent one.', 'bad', '23 places, for nothing', 'FakePrio.From(newAlarm)']]],
      yes: ['With a layer', [
        ['Year 1: the translator turns PRIO = 7 into “under repair”.', 'ok', '1 place', 'SensorState.UnderRepair'],
        ['Year 2: four more classes use the words of the engineers.', 'ok', '1 place', 'if (alarm.Sensor.IsUnderRepair)'],
        ['Year 4: the old system is replaced. You write a second translator and throw away the first one.', 'ok', '1 place', 'unchanged']]]
    },
    cards: now => [card('c-amber', 'Who knows PRIO?', null, h('span', null, now ? now[0] : 'nobody')), card('c-green', 'Code of our model', null, h('code', null, now ? now[1] : '—'))]
  });

  const RAW = [
    ['TAGNAME', '"pt_104.val"', 'SignalTag', 'U1.FW.PT104.VAL', 'The words differ, so there is a table with names.'],
    ['VAL', '"74,0"', 'decimal', '74.0', 'A comma from another country. The layer knows it, and nobody else has to.'],
    ['UNIT', '"PSI"', 'Pressure', '5.10 bar', 'Units are converted exactly once, at the border.'],
    ['PRIO', '7', 'SensorState', 'UnderRepair', 'A trick of the old system gets an honest name.'],
    ['TS', '"18.04.26 19:07"', 'DateTimeOffset', '17:07 UTC', 'Local time of the plant. If you don’t know it, you must not guess it.'],
    ['XREF2', '"?"', '—', 'left out', 'Nobody can say what it means. So it doesn’t get in.']];
  W.acTranslate = () => {
    let at = 0; const cards = h('div', { class: 'mq-cards' }), out = says(), row = h('div', { class: 'btn-row' });
    function show() {
      const [f, v, t, w, why] = RAW[at];
      cards.replaceChildren(card('c-rose', 'Outside', f, h('code', null, v)), card('c-amber', 'Layer', null, h('span', null, 'translates and checks')), card('c-green', 'Inside', t, h('code', null, w)));
      row.replaceChildren(...RAW.map(([name], i) => { const b = btn(name, () => { at = i; show(); }); b.setAttribute('aria-pressed', i === at); return b; }));
      out.textContent = why;
    }
    show();
    return widget(row, cards, out);
  };

  W.acBad = () => W.sides({
    start: 'Six values arrive that make no sense. What should the layer do?',
    all: 'Never invent something. Refuse it, or name the gap.',
    sides: [['ref', 'Refuse and report', 'put it aside, and tell somebody'], ['gap', 'Let it in, with the gap named', 'inside, honestly marked'], ['drop', 'Leave it out', 'not our business']],
    items: [
      ['An unknown tag: “XY-9”', '', 'ref', 'Perhaps a new pump. Somebody has to extend the table.'],
      ['The field XREF2, which nobody understands', '', 'drop', 'We don’t use it, so we don’t carry it along.'],
      ['No value, because the sensor is being repaired', '', 'gap', '“No reading, under repair” is useful information. 0 would be a lie.'],
      ['A pressure without a unit', '', 'ref', 'Don’t guess. This is how spacecraft get lost.'],
      ['A time that doesn’t exist, because the clocks were changed that night', '', 'ref', 'A person has to look at it.'],
      ['An additional column since the last update', '', 'drop', 'Until we need it.']]
  });

  const fig = {
    w: 480, h: 250, title: 'The layer belongs to the one that is protected',
    svg: box('old', 20, 90, 120, 70, 'c-rose', 'Old system', 'PRIO, TAGNAME') + box('acl', 185, 40, 130, 170, 'c-amber', '', null) + box('model', 360, 90, 110, 70, 'c-green', 'Our model', 'Alarm') +
      T(250, 68, 'Layer') + T(250, 100, 'fetch', { cls: 'fsm' }) + T(250, 135, 'translate', { cls: 'fsm' }) + T(250, 170, 'check', { cls: 'fsm' }) + arrow(140, 125, 183, 125) + arrow(315, 125, 358, 125),
    parts: {
      old: ['Old system', 'It doesn’t know that there is a layer. Nothing has to change here.'],
      acl: ['Layer', 'Three tasks: <b>fetch</b> (file, network, table), <b>translate</b> (words, units, times), <b>check</b> (does it make sense?). Keep fetching separate from translating. Then you can test the translation without a network.'],
      model: ['Our model', 'It receives only finished types of its own. In this project, the word PRIO doesn’t occur.']
    },
    caption: 'Our team writes and owns the layer. Tap a part.'
  };

  DDD.registerPattern({
    id: 'anti-corruption-layer', section: 'strategic', kind: 'lesson', category: 'Context mapping', minutes: 20,
    name: 'Anti-corruption layer',
    tagline: 'Use the old system, but don’t let its words, codes and tricks move in with you.',
    lesson: {
      why: `<p>The alarm system in the plant is from 1997. It works, and nobody will replace it soon. In its export, <code>PRIO = 7</code> means that a sensor is being repaired, because at that time no other field was free. Within two years, <code>if (prio == 7)</code> is written in 23 places of <b>your</b> new system. A new engineer asks: “What is priority seven?” And somebody explains it to them as if it were physics.</p>
<p>Foreign words are polite guests. They come alone, and they stay forever.</p>`,
      before: ['context-relationships'],
      concepts: [
        {
          title: 'How words move in',
          picture: '<p>You lend a neighbor your cellar for one box. Three years later, you walk around their furniture when you want to get to your bicycle.</p>',
          guide: {
            see: 'Four years with an old system. The first version without a layer, the second one with it.',
            play: ['Go to the end in both versions. What happens in year 4?'],
            keep: 'The number of places that know a foreign word should be one.'
          },
          see: { widget: 'acSpread' },
          name: `<p>An <dfn>anti-corruption layer</dfn> stands between a foreign model and yours. It translates in both directions if necessary. “Corruption” here doesn’t mean bribery or broken data, but a model that slowly loses its shape.</p>`
        },
        {
          title: 'Translating is more than renaming',
          picture: '<p>A good interpreter doesn’t translate “break a leg” word for word.</p>',
          guide: {
            see: 'Six fields from the old export, each with an example value.',
            play: ['Tap all six fields. Which one would hurt most if the translation were wrong?'],
            keep: 'Words, units, times, codes and gaps: each of them carries a meaning that you have to know.'
          },
          see: { widget: 'acTranslate' },
          name: `<p>In GoF terms, the layer is often made of an <b>Adapter</b> and a <b>Facade</b>. But those patterns are about the shape of interfaces. The anti-corruption layer is about <b>meaning</b>. An adapter that returns <code>Prio</code> as <code>int</code> fits perfectly and protects nothing.</p>`
        },
        {
          title: 'What if it makes no sense?',
          picture: '<p>At the border, an officer doesn’t correct your passport with a pen. If something is wrong, you wait in the room next door.</p>',
          guide: {
            see: 'Six strange values from the old system.',
            play: ['Decide for each one. What would be the most dangerous answer?'],
            keep: '“Unknown” is a valid answer. An invented 0 isn’t.'
          },
          see: { widget: 'acBad' },
          name: `<p>Rows that can’t be translated go into a <dfn>quarantine</dfn>: a list with the original, the reason and the time. Somebody has to look at it regularly. Otherwise it is only a slower way of throwing things away.</p>`
        },
        {
          title: 'Where does it live?',
          picture: '<p>You put up the mosquito net on your own window, and not on the mosquito.</p>',
          see: { figure: fig },
          name: `<p>The layer belongs to the <b>downstream</b> team, in its infrastructure. The model defines what it wants to get (an interface, also called a port), and the layer fulfills it. In sprint 7 of the project, <code>ComplianceInbox</code> is a very small layer: “cause established” becomes a “reported cause”.</p>`
        }
      ],
      critical: `<p>In September 1999, NASA lost the Mars Climate Orbiter. A file contained impulse in pound-force seconds, and the reading software <a href="https://www.dcs.gla.ac.uk/~johnson/Mars/MCO_report.pdf" target="_blank" rel="noopener">assumed newton-seconds</a>. A layer whose types carry units and whose door asks for the unit makes such an assumption <b>visible</b>. It becomes one line that somebody can read and test.</p>
<p><b>The limit:</b> nobody can say that a layer would have saved the mission. The interface specification did demand the right unit, and it wasn’t followed, and there were further causes. If the file contains only numbers, no translation can guess the unit. A check for plausibility and a real specification are necessary as well.</p>`,
      dev: [
        'Split it into two classes: one that fetches and one that translates. The second one is a pure function with many small tests.',
        'Collect real rows from the old system, especially the strange ones. They are your best tests.',
        'Give a code a name in exactly one place, with a comment on who explained it, and when.',
        'Don’t put business rules into the layer. It says what something <b>means</b>, and not what should be done about it.',
        'Measure how much ends up in quarantine. A sudden jump means that the other side has changed something.'
      ],
      code: `using System.Globalization;

// Outside: exactly what the old system exports. Ugly names stay ugly, so that you can recognize them.
public sealed record AlarmRow(string TAGNAME, string VAL, string UNIT, int PRIO);

// Inside: our words
public enum SensorState { Working, UnderRepair }
public readonly record struct Pressure(decimal Bar);
public sealed record PressureAlarm(string Tag, Pressure? Reading, SensorState Sensor);

public sealed record Quarantined(AlarmRow Original, string Why);

/// <summary>The only class that knows the old system. It knows no database and no network.</summary>
public sealed class OldAlarmTranslator(IReadOnlyDictionary<string, string> tagNames)
{
    private const int UnderRepair = 7;          // P. Damianos, 2026: "in 1997 no other field was free"

    public (PressureAlarm? Alarm, Quarantined? Problem) Translate(AlarmRow row)
    {
        if (!tagNames.TryGetValue(row.TAGNAME, out var tag)) return (null, new(row, $"Unknown tag {row.TAGNAME}"));
        if (row.PRIO == UnderRepair) return (new(tag, null, SensorState.UnderRepair), null);       // no reading, and we say so

        if (!decimal.TryParse(row.VAL.Replace(',', '.'), NumberStyles.Float, CultureInfo.InvariantCulture, out var value))
            return (null, new(row, $"Not a number: {row.VAL}"));

        return row.UNIT switch
        {
            "BAR" => (new(tag, new Pressure(value), SensorState.Working), null),
            "PSI" => (new(tag, new Pressure(value * 0.0689476m), SensorState.Working), null),
            _ => (null, new(row, $"Unknown unit '{row.UNIT}'"))                                    // never guess
        };
    }
}`,
      codeNote: 'Search for <code>PRIO</code> in the rest of the program. If you find it, a guest has moved in.',
      myths: [
        ['“It is just an adapter.”', 'It is built with adapters, but its purpose is another one: no foreign <b>meaning</b> gets in.'],
        ['“We need one at each border.”', 'It costs work. If the foreign model fits well, conform to it.'],
        ['“It’s only until the old system is gone.”', 'Old systems live longer than projects. And if it really goes, only the layer has to change.'],
        ['“AutoMapper does that for us.”', 'It copies fields with equal names. Equal names are exactly the place where meanings differ unnoticed.']
      ],
      keep: [
        'One place knows the foreign words.',
        'Translate words, units, times, codes and gaps.',
        'Never invent a value. Refuse it or name the gap.',
        'The layer belongs to the team that it protects.'
      ],
      next: 'event-storming'
    },
    quiz: [
      { q: 'What does an anti-corruption layer protect?', options: ['The network against attacks', 'Your model against foreign meanings', 'The old system against changes', 'The database against wrong SQL'], answer: 1, explain: 'It translates, so that your model keeps its own words.' },
      { q: 'A row has a pressure without a unit. What does the layer do?', options: ['Puts it aside and reports it', 'Assumes bar, as in all the other rows', 'Stores 0 and goes on with the next row', 'Passes on the plain number without a comment'], answer: 0, explain: 'A guess can’t be recognized later. Quarantine keeps the original and tells somebody.' },
      { q: 'Who writes and owns the layer?', options: ['The upstream team', 'A central team for all the integrations', 'The vendor who delivered the old system', 'The team whose model is protected'], answer: 3, explain: 'Only this team knows which words it needs inside. The other side doesn’t even have to know about it.' },
      { q: 'An adapter returns the old field PRIO as an int. Is this an anti-corruption layer?', options: ['Yes, it adapts the interface', 'Yes, if it has tests', 'No, the foreign meaning still gets in', 'No, because it isn’t a separate service'], answer: 2, explain: 'The shape fits, but everybody behind it must know what 7 means.' },
      { q: 'How do you keep the translation easy to test?', options: ['With a complete copy of the old system', 'By separating it from fetching', 'By testing only in production, with real rows', 'With a mock for each field of the old system'], answer: 1, explain: 'Then it is a function: a row in, our type or a problem out. No network is needed.' }
    ]
  });
})();
