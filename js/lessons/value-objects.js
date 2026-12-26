/* Lesson: Value objects. SignalTag, ConfidenceScore and TimeWindow are the types of sprint 2 (labs/01-nexus). */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  /* ---------- widgets ---------- */
  /* The graph writes 0.66, the nightly import writes 7 and means 7%. */
  W.voScore = () => {
    let typed = false, rows, log;
    const view = h('div', { class: 'mq-cards' }), out = says();
    const pick = choice('How is the score stored?', [['no', 'decimal'], ['yes', 'ConfidenceScore']], k => { typed = k === 'yes'; reset(); });
    const best = () => rows.slice().sort((a, b) => b[1] - a[1])[0];
    function add(cause, raw, percent) {
      let text;
      if (rows.some(r => r[0] === cause)) text = `${cause} already has a score.`;
      else if (!typed) { rows.push([cause, raw]); text = `scores["${cause}"] = ${raw}; The program accepted it without a word.`; }
      else if (percent === 'wrong') text = `new ConfidenceScore(${raw}) \u2192 refused: a confidence score is between 0 and 1.`;
      else { rows.push([cause, percent ? raw / 100 : raw]); text = percent ? `ConfidenceScore.FromPercent(${raw}) \u2192 0.07. The name of the method says what the number means.` : `new ConfidenceScore(${raw}) \u2192 fine.`; }
      show(text);
    }
    function show(text) {
      const top = rows.length ? best() : null;
      out.textContent = text;
      view.replaceChildren(
        card(top && top[0] === 'RCP-1B' ? 'c-rose' : 'c-green', 'Top cause', 'the highest score', h('span', { class: 'mq-val' }, top ? top[0] : 'none')),
        card('c-blue', 'Scores', typed ? 'Dictionary<string, ConfidenceScore>' : 'Dictionary<string, decimal>', ...(rows.length ? rows.map(([c, v]) => h('code', null, `${c}: ${v}`)) : [h('span', null, 'empty')])));
      tools.replaceChildren(btn('The graph writes FV-104: 0.66', () => add('FV-104', 0.66), 'btn-primary'),
        btn('The import writes RCP-1B: 7', () => add('RCP-1B', 7, typed ? 'wrong' : false), 'btn-primary'),
        ...(typed ? [btn('The import says: 7 percent', () => add('RCP-1B', 7, true), 'btn-primary')] : []), btn('Start over', reset));
    }
    const tools = h('div', { class: 'btn-row' });
    const reset = () => { rows = []; pick.mark(typed ? 'yes' : 'no'); show(typed ? 'Now the number has a type that knows its scale.' : 'Two programs write scores. The graph uses 0 to 1. The nightly import uses percent.'); };
    reset();
    return widget(pick.el, view, out, tools);
  };

  /* Is it the same? Three pairs, compared as text or class, and by value. */
  const PAIRS = {
    tag: ['Two spellings', '"U1.FW.FV104.POS"', '" u1.fw.fv104.pos"', 'As strings they are different, so the same evidence is counted twice.', 'SignalTag.Parse cleans both. They are the same tag.'],
    window: ['Two time windows', '17:08 to 17:12', '17:08 to 17:12', 'As ordinary classes they are two objects, so == says false.', 'As a value object, the same start and end mean the same window.'],
    case: ['Two cases', 'opened today, unit U1', 'opened today, unit U1', 'As ordinary classes they are two objects. For a case, that is right!', 'Compared by value, two investigations would become one. A case is not a value.']
  };
  W.voEqual = () => {
    let k = 'tag', by = 'ref';
    const what = choice('What do you compare?', Object.entries(PAIRS).map(([id, [label]]) => [id, label]), x => { k = x; show(); });
    const how = choice('How?', [['ref', 'string or class'], ['val', 'value object']], x => { by = x; show(); });
    const view = h('div', { class: 'mq-cards' }), out = says();
    function show() {
      const [, a, b, asRef, asVal] = PAIRS[k], same = by === 'val', good = same === (k !== 'case');
      what.mark(k); how.mark(by);
      view.replaceChildren(card('c-blue', 'First', null, h('code', null, a)), card(good ? 'c-green' : 'c-rose', 'Same?', null, h('span', { class: 'mq-val' }, same ? 'yes' : 'no'), h('span', null, good ? '\u2713 what we want' : '\u2717 not what we want')), card('c-blue', 'Second', null, h('code', null, b)));
      out.textContent = same ? asVal : asRef;
    }
    show();
    return widget(what.el, how.el, view, out);
  };

  W.voReplace = () => story({
    label: 'What happens to the time window', start: 'Attach the evidence',
    runs: {
      change: ['A window that can change', [
        ['The evidence and the report use the same window: 17:08 to 17:12.', null, '17:08 to 17:12', '17:08 to 17:12'],
        ['For the report somebody writes window.End = 18:00, to include the repair.', 'warn', '17:08 to 18:00', '17:08 to 18:00'],
        ['The evidence says 18:00 too. Nobody touched it, and nobody will find out why.', 'bad', '17:08 to 18:00', '17:08 to 18:00']]],
      keep: ['A window that never changes', [
        ['The evidence and the report use the same window: 17:08 to 17:12.', null, '17:08 to 17:12', '17:08 to 17:12'],
        ['window.End = 18:00 doesn\u2019t compile. The report has to make a new window.', null, '17:08 to 17:12', '17:08 to 18:00'],
        ['The report has its own window. The evidence is still what it was.', 'ok', '17:08 to 17:12', '17:08 to 18:00']]]
    },
    cards: now => [card('c-violet', 'Evidence', 'when the valve was slow', h('span', null, now ? now[0] : 'waiting')), card('c-amber', 'Report', 'for the manager', h('span', null, now ? now[1] : 'waiting'))]
  });

  W.voSort = () => W.sides({
    start: 'Six things from an investigation. Which are only their values?',
    all: 'Notice the last two: \u201Cimportant\u201D doesn\u2019t mean \u201Centity\u201D.',
    sides: [['v', 'Value object', 'only its values'], ['e', 'Entity', 'has an identity']],
    items: [
      ['Signal tag', 'U1.FW.FV104.POS', 'v', 'Any two tags with this text are the same tag.'],
      ['Investigation', 'case RCA-1', 'e', 'Its evidence and its status change, and it is still RCA-1.'],
      ['Confidence', '66%', 'v', 'If the score changes, you replace 66% with another value. You don\u2019t repair the old one.'],
      ['Hypothesis', '\u201CThe valve did it\u201D', 'e', 'Its score rises and falls while we follow the same hypothesis.'],
      ['Verdict', 'FV-104, 66%, engineer-2210, 17:20', 'v', 'It never changes, and all that counts is what it says. The case keeps track of whose verdict it is.'],
      ['Component', 'the valve FV-104 itself', 'e', 'After ten years and three repairs it is still the same valve in the register.']]
  });

  DDD.registerPattern({
    id: 'value-objects', section: 'tactical', kind: 'lesson', category: 'Building blocks', minutes: 20,
    name: 'Value objects',
    tagline: 'Give a string or a decimal a meaning, a rule and a name, and a whole family of bugs disappears.',
    lesson: {
      why: `<p>In the diagnostics code of NEXUS-1, a signal is a <code>string</code>, a score is a <code>decimal</code>, and a period is two dates. The code works. It also puts the wrong cause at the top once a week, counts some evidence twice, and has periods that end before they begin.</p>
<p>All three bugs have one origin: the types say how a value is <b>stored</b>, not what it <b>means</b>. Small types with a meaning are the cheapest step in DDD, and you can take it today.</p>`,
      before: ['two-truths'],
      concepts: [
        {
          title: 'A decimal doesn\u2019t know what it means',
          picture: '<p>A note on the fridge says \u201C30\u201D. Minutes? Degrees? Euros? The number is perfectly clear, and you still can\u2019t use it.</p>',
          guide: {
            see: 'Two programs write scores for possible causes. The graph writes 0.66. The nightly import writes 7 and means 7 percent. The highest score becomes the top cause.',
            play: ['With <b>decimal</b>, let both programs write. Which cause is on top?', 'Switch to <b>ConfidenceScore</b> and do the same.', 'Now use the button on which the import says what its number means.'],
            keep: 'With decimal, 7 beats 0.66 and nobody notices. With a type of its own, the wrong number can\u2019t get in, and the error appears where the mistake was made.'
          },
          see: { widget: 'voScore' },
          name: `<p>Using plain strings and numbers for ideas of the business is called <dfn>primitive obsession</dfn>. The cure is a <dfn>value object</dfn>: a small type with the name of the idea, which can\u2019t hold a value that makes no sense.</p>
<p>One thing the type does <b>not</b> say: that 0.66 is a probability. It only puts the candidates in order. The name <code>ConfidenceScore</code>, and not <code>Probability</code>, is part of the design.</p>`
        },
        {
          title: 'Equal values are the same thing',
          picture: '<p>You lend a friend a 10-euro note and get another one back. You don\u2019t mind, because only the value counts. If you lend your cat, you do want <b>that</b> cat back.</p>',
          guide: {
            see: 'Three pairs of things, compared in two ways: as an ordinary string or class, and as a value object.',
            play: ['Compare <b>Two spellings</b> both ways.', 'Do the same with <b>Two time windows</b>.', 'Now try <b>Two cases</b>. This time the value object gives the wrong answer. Why?'],
            keep: 'For some things equal values are enough. For others you need to know which one it is. The business decides, not C#.'
          },
          see: { widget: 'voEqual' },
          name: `<p>This is <dfn>equality by value</dfn>. In C#, a <code>record</code> gives it to you for free. A <code>class</code> compares references: is it the same object in memory?</p>
<p>But a record is not a value object yet. <code>record Tag(string Value)</code> has the equality, and it accepts \u201C\u201D as a tag. The idea is <b>meaning, rule and equality</b> together. The keyword gives you only one of the three.</p>`
        },
        {
          title: 'Replace it, don\u2019t change it',
          picture: '<p>If your age changes from 40 to 41, the number 40 doesn\u2019t become 41. You simply have another number now.</p>',
          guide: {
            see: 'The evidence and a report use the same time window. Then the report needs a longer one.',
            play: ['Follow <b>A window that can change</b> to the end.', 'Choose <b>A window that never changes</b> and look at the evidence.'],
            keep: 'When a value can\u2019t change, you can share it without fear. Whoever needs another value makes a new one.'
          },
          see: { widget: 'voReplace' },
          name: `<p>Something that never changes after it was created is <dfn>immutable</dfn>. In C#: properties with only <code>get</code>, set in the constructor.</p>
<p>Careful with <code>init</code>. On a record it allows <code>window with { End = \u2026 }</code>, which copies the object and then sets the property <b>without calling your constructor</b>. The check would be skipped. With <code>get</code> alone, that line doesn\u2019t compile.</p>`
        },
        {
          title: 'Value object or entity?',
          picture: '<p>At the airport, your seat number is a value: any ticket that says 14C means the same seat. You are not a value. If another passenger has the same name and birthday, you still want your own suitcase.</p>',
          guide: {
            see: 'Six things from an investigation.',
            play: ['For each one ask: \u201CIf two of them have exactly the same data, do I still care which is which?\u201D', 'If you care, it is an entity. If you don\u2019t, it is a value object.'],
            keep: 'The question is about the business, so the answer can be different in another context. In a factory that prints money, every note has a number, and a 10-euro note is an entity.'
          },
          see: { widget: 'voSort' },
          name: `<p>An <dfn>entity</dfn> has an identity that stays while its data changes. You recognize it by its id. A value object has no identity, so it needs no id.</p>
<p>When in doubt, begin with a value object. It is simpler: no id, no history, no surprise from another part of the program.</p>`
        },
        {
          title: 'What the type can\u2019t promise',
          picture: '<p>A phone number with the right number of digits is a well-formed phone number. Whether anybody answers is another question.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Input</th><th>Well formed?</th><th>Real?</th><th>Who finds out</th></tr></thead><tbody>
<tr><td data-label="Input"><code>valve</code></td><td data-label="Well formed?">no</td><td data-label="Real?">no</td><td data-label="Who finds out"><code>SignalTag.Parse</code> refuses it at once.</td></tr>
<tr><td data-label="Input"><code>U1.FW.FV104.POS</code></td><td data-label="Well formed?">yes</td><td data-label="Real?">yes</td><td data-label="Who finds out">Both checks pass.</td></tr>
<tr><td data-label="Input"><code>U1.FW.FV140.POS</code></td><td data-label="Well formed?">yes</td><td data-label="Real?"><b>no</b></td><td data-label="Who finds out">Only the component register knows that there is no FV-140. Two digits changed places.</td></tr>
</tbody></table></div>` },
          name: `<p>A value object checks everything that the value itself can tell you: length, form, range. It must <b>not</b> ask a database, because its answer would be true today and wrong tomorrow, while the object never changes.</p>
<p>Checking that the thing <b>exists</b> is the work of the use case that receives the tag. Keep the two apart, and you will always know what a <code>SignalTag</code> in your hands promises: the right form, and nothing more.</p>`
        }
      ],
      critical: `<p>The Mars Climate Orbiter was lost in 1999. A file from the ground software gave impulse in pound-force seconds, and the reader expected newton seconds: a factor of 4.45 (<a href="https://www.dcs.gla.ac.uk/~johnson/Mars/MCO_report.pdf" target="_blank" rel="noopener">investigation report</a>). A type <code>Impulse</code> that can only be created with <code>FromNewtonSeconds</code> or <code>FromPoundForceSeconds</code> prevents this mix-up <b>inside</b> a program.</p>
<p><b>The limit:</b> it would be wrong to say that a value object would have saved the mission. The two programs exchanged a <b>file</b>, and a C# type doesn\u2019t travel in a file. The specification already asked for metric units, and the report lists eight contributing causes, among them communication between teams and testing. Units have to be checked where data enters the system.</p>`,
      dev: [
        'Check in the constructor or in <code>Parse</code>. If an object exists, it is valid, and the rest of the code never checks again.',
        'Let strings and decimals in only at the border: a web request, a file, a database row. Convert there, once.',
        'Use a <code>class</code> record when an empty value makes no sense. A <code>struct</code> always has a <code>default</code> that skips your constructor.',
        'A <code>readonly record struct</code> is good for small numbers whose zero is valid, such as <code>ConfidenceScore</code>.',
        'In EF Core, store value objects with <code>ComplexProperty</code> or a value converter. <code>OwnsOne</code> doesn\u2019t accept structs.'
      ],
      code: `using System.Text.RegularExpressions;

// A class: "no tag" makes no sense, so there must be no way to get an empty one.
public sealed partial record SignalTag
{
    public string Value { get; }

    private SignalTag(string value) => Value = value;

    public static SignalTag Parse(string text)
    {
        var value = (text ?? "").Trim().ToUpperInvariant();
        if (value.Length > 80 || !Shape().IsMatch(value))
            throw new ArgumentException($"'{text}' is not a signal tag. Expected something like U1.FW.FV104.POS.", nameof(text));
        return new SignalTag(value);
    }

    public override string ToString() => Value;

    [GeneratedRegex(@"\\A[A-Z0-9-]+(\\.[A-Z0-9-]+)+\\z")]
    private static partial Regex Shape();
}

// A struct: default(ConfidenceScore) is 0, and 0 is a valid score.
public readonly record struct ConfidenceScore : IComparable<ConfidenceScore>
{
    public decimal Value { get; }

    public ConfidenceScore(decimal value)
    {
        if (value is < 0m or > 1m)
            throw new ArgumentOutOfRangeException(nameof(value), value, "A confidence score is between 0 and 1.");
        Value = value;
    }

    public static ConfidenceScore FromPercent(decimal percent) => new(percent / 100m);

    public int CompareTo(ConfidenceScore other) => Value.CompareTo(other.Value);
}`,
      codeNote: 'These are the types of <a href="#/labs/nexus-2">sprint 2</a>, where you write them yourself.',
      myths: [
        ['\u201CA value object is any small class.\u201D', 'Size has nothing to do with it. An address with seven fields is a value object. A class with one id can be an entity.'],
        ['\u201CEvery string needs a type.\u201D', 'A free note is just text. Make a type when the value has a rule, a scale or a special comparison, or when you can mix it up with another one.'],
        ['\u201CIt makes the program slow.\u201D', 'For most business code you will never measure it. If you do, a <code>readonly record struct</code> around one number costs about as much as the number.'],
        ['\u201CAn important thing must be an entity.\u201D', 'The verdict is the most important thing in a case, and it is a value. Importance and identity are different questions.']
      ],
      keep: [
        'A value object is a value with a meaning, a rule and equality by value.',
        'If it exists, it is valid. Check once, when it is created.',
        'It never changes. If you need another value, make a new one.',
        'Entity or value? Ask if you still care which is which when the data is equal.',
        'Well formed is not the same as real, and a score is not a probability.'
      ],
      next: 'entities',
      sprint: 'nexus-2'
    },
    quiz: [
      { q: 'What makes something a value object?', options: ['It is small and has only a few fields', 'It is always stored without a table of its own', 'Only its values count: equal means the same', 'It is written with the keyword record'], answer: 2, explain: 'The idea counts. The keyword record helps with the equality, but it doesn\u2019t bring the meaning or the rule.' },
      { q: 'The import writes 7 and means 7%. The graph writes 0.66. How does ConfidenceScore help?', options: ['It guesses which scale was meant', 'It refuses the 7', 'It sorts numbers in another order', 'It turns every score into a probability'], answer: 1, explain: 'A wrong number can\u2019t get in, and the method with a clear name shows the right way.' },
      { q: 'Why does TimeWindow have get without init?', options: ['Because records don\u2019t allow init', 'Because init is slower than get when there are many windows', 'Because a time window has no name', 'Because with { End = ... } would skip the check'], answer: 3, explain: 'with copies the object and sets the property directly. The constructor, and the rule in it, would not run.' },
      { q: 'U1.FW.FV140.POS has the right form, but there is no valve FV-140. Who should notice?', options: ['The use case, by asking the component register', 'SignalTag.Parse, by reading the database', 'Nobody, because the form is right', 'The compiler, because of the type'], answer: 0, explain: 'A value object can check the form. Whether the thing exists can change every day, so it is checked when it is needed.' },
      { q: 'Which of these is an entity?', options: ['A confidence of 66%', 'A signal tag', 'A hypothesis whose score changes over time', 'The verdict of a case that was closed yesterday'], answer: 2, explain: 'It is still the same hypothesis after its score has changed. The other three are only their values.' },
      { q: 'Why is SignalTag a class and not a struct?', options: ['A struct can\u2019t contain a string or other references', 'A struct\u2019s default value skips the constructor', 'Classes are always compared much faster than structs', 'A struct can\u2019t have static methods like Parse'], answer: 1, explain: 'default(SignalTag) as a struct would be a tag without text, and nobody could prevent it.' }
    ]
  });
})();
