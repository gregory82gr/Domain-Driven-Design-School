/* Lesson: Context relationships. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.crChoose = () => {
    const ASK = [
      ['Do you need them at all?', 'no', 'Separate ways', 'No connection, no meetings, no surprises. A small amount of duplicate work is often cheaper than a connection.'],
      ['Do both succeed or fail together, and do they talk every week?', 'yes', 'Partnership', 'Plan changes together, and release them together. It works only as long as both really want it.'],
      ['Do they listen when you need something?', 'yes', 'Customer/supplier', 'You are downstream, but your needs are part of their planning. Agree on tests that check the contract.'],
      ['Does their model fit your work well enough?', 'yes', 'Conformist', 'Take it as it is and save yourself the translation. It is a decision and not a defeat.'],
      [null, null, 'Anti-corruption layer', 'They don’t listen, and their model would hurt yours. So translate at the border.']];
    let i = 0, end = null; const box = h('div', { class: 'mq-cards' }), out = says(), row = h('div', { class: 'btn-row' });
    const go = yes => { if ((ASK[i][1] === 'yes') === yes) end = i; else { i++; if (!ASK[i][0]) end = i; } show(); };
    function show() {
      box.replaceChildren(card(end === null ? 'c-blue' : 'c-green', end === null ? `Question ${i + 1}` : ASK[end][2], null, h('span', null, end === null ? ASK[i][0] : ASK[end][3])));
      row.replaceChildren(...(end === null ? [btn('Yes', () => go(true)), btn('No', () => go(false))] : [btn('Start over', () => { i = 0; end = null; show(); })]));
      out.textContent = end === null ? 'Think of a team that yours depends on, and answer for it.' : 'Does it match what you do today? If not, which answer would have to change?';
    }
    show();
    return widget(box, row, out);
  };

  W.crName = () => W.sides({
    start: 'Listen to six people. Which relationship are they describing?',
    all: 'You recognize a relationship by the way people talk about each other.',
    sides: [['cs', 'Customer/supplier', 'customer and supplier'], ['conf', 'Conformist', 'conformist'], ['part', 'Partnership', 'partnership'], ['sep', 'Separate ways', 'separate ways']],
    items: [
      ['“The authority has a new form. We will adapt our export.”', '', 'conf', 'Nobody asks us, and that is fine.'],
      ['“We need the date of the signature. Ioanna’s team has planned it for March.”', '', 'cs', 'The request is heard and gets a place in the plan of the other team.'],
      ['“If the new protocol fails, both of us fail. So we test together every Thursday.”', '', 'part', 'Shared success, shared risk.'],
      ['“The cafeteria has a list of employees too. We have our own.”', '', 'sep', 'The list is small. A connection would cost more.'],
      ['“The map service returns street names in capitals. So we show capitals.”', '', 'conf', 'They take what comes.'],
      ['“Before each release, their build runs our tests.”', '', 'cs', 'The customer says with tests what they rely on.']]
  });

  W.crMany = () => W.cases({
    label: 'Seven others want the verdict',
    cases: {
      each: ['A special solution for each', [['c-rose', 'Work for Diagnostics', null, '7 interfaces, 7 people to ask before each change'], ['c-amber', 'Work for the others', null, 'none']], 'It begins as a favor. After the third one, nobody dares to change anything.'],
      open: ['One service, one language', [['c-green', 'Work for Diagnostics', null, '1 interface, well described'], ['c-green', 'Work for the others', null, 'each one translates into its own words']], 'An open host service with a published language. Diagnostics may change everything behind it.'],
      raw: ['Read access to our tables', [['c-rose', 'Work for Diagnostics', null, 'none today. From tomorrow on, no table may change'], ['c-amber', 'Work for the others', null, 'they guess what the columns mean']], 'The cheapest solution for one week. The tables have become a contract that nobody has signed.']
    }
  });

  DDD.registerPattern({
    id: 'context-relationships', section: 'strategic', kind: 'lesson', category: 'Context mapping', minutes: 15,
    name: 'Context relationships',
    tagline: 'Before you decide on a technology between two contexts, find out how the two teams stand to each other.',
    lesson: {
      why: `<p>Two teams have agreed on a beautiful interface. One year later it has 14 fields that nobody can explain, and each side says that the other one never answers. The technology was fine. What was missing was an honest answer to the question: “Who has to follow whom, and does the other side care?”</p>
<p>On the context map you have already seen the names of the relationships. Now you learn how to choose one.</p>`,
      before: ['context-map'],
      concepts: [
        {
          title: 'Which relationship do we have?',
          picture: '<p>With your sister you share a car. With the baker you agree on a cake. With the tax office you simply fill in the form.</p>',
          guide: {
            see: 'Up to four questions about a team that yours depends on.',
            play: ['Answer them for a real team that you know.', 'Start again, and answer as you <b>would like</b> it to be. Where is the difference?'],
            keep: 'A relationship isn’t chosen by one side alone. Customer/supplier exists only if the supplier takes part.'
          },
          see: { widget: 'crChoose' },
          name: `<p>In a <dfn>partnership</dfn>, both succeed or fail together. As <dfn>customer and supplier</dfn>, the upstream team plans for the needs of the downstream team. A <dfn>conformist</dfn> takes the foreign model as it is. An <dfn>anti-corruption layer</dfn> translates it. With <dfn>separate ways</dfn>, there is no connection at all.</p>`
        },
        {
          title: 'You can hear it',
          picture: '<p>A doctor listens before they take an X-ray. You too can find out a lot in the coffee kitchen.</p>',
          guide: {
            see: 'Six sentences that you might hear at NEXUS-1.',
            play: ['Name the relationship behind each one.'],
            keep: 'The relationship on the map must be the real one, and not the one on the organization chart.'
          },
          see: { widget: 'crName' },
          name: `<p>Tests that the customer writes and the supplier runs are called <dfn>consumer-driven contract tests</dfn>. They turn “please tell us before you change something” into a red build.</p>`
        },
        {
          title: 'If many want the same thing',
          picture: '<p>If one guest asks for the recipe, you write it on a napkin. If everybody asks, you print a card.</p>',
          guide: {
            see: 'Diagnostics has a verdict, and seven others need it.',
            play: ['Compare the three solutions. Who has the work, today and in a year?'],
            keep: 'A published language belongs to nobody’s model. It is made for the border.'
          },
          see: { widget: 'crMany' },
          name: `<p>An <dfn>open host service</dfn> is one interface for everybody instead of one for each. The <dfn>published language</dfn> is the well-described form of what it says: an XML standard, a JSON schema, or in NEXUS-1 the small project <code>Nexus.Contracts</code>.</p>`
        },
        {
          title: 'Which one fits?',
          picture: '<p>There is no best shoe. There is the shoe for the mountain and the one for the dance floor.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Relationship</th><th>You win</th><th>You pay</th><th>Warning sign</th></tr></thead><tbody>
<tr><td data-label="Relationship"><b>Partnership</b></td><td data-label="You win">fast joint progress</td><td data-label="You pay">many meetings</td><td data-label="Warning sign">one of the two has lost interest</td></tr>
<tr><td data-label="Relationship"><b>Shared kernel</b></td><td data-label="You win">no translation</td><td data-label="You pay">each change needs both</td><td data-label="Warning sign">it grows every month</td></tr>
<tr><td data-label="Relationship"><b>Customer/supplier</b></td><td data-label="You win">your needs are heard</td><td data-label="You pay">you wait for their plan</td><td data-label="Warning sign">“maybe in the next quarter”, for the third time</td></tr>
<tr><td data-label="Relationship"><b>Conformist</b></td><td data-label="You win">no translation, no discussion</td><td data-label="You pay">their words live in your model</td><td data-label="Warning sign">you explain their words to your own experts</td></tr>
<tr><td data-label="Relationship"><b>Anti-corruption layer</b></td><td data-label="You win">your model stays yours</td><td data-label="You pay">code for the translation</td><td data-label="Warning sign">nobody remembers why it is there</td></tr>
<tr><td data-label="Relationship"><b>Separate ways</b></td><td data-label="You win">freedom</td><td data-label="You pay">some things exist twice</td><td data-label="Warning sign">people copy data by hand every day</td></tr>
</tbody></table></div>` },
          name: `<p>Relationships change. A partnership becomes customer/supplier when one team moves to another department. Look at the map when the organization changes, and not only when the code does.</p>`
        }
      ],
      critical: `<p>Plants, aircraft and satellites are built by many companies. The dangerous places are between them. In the Mars Climate Orbiter report, the investigators name not only the wrong unit but also <a href="https://www.dcs.gla.ac.uk/~johnson/Mars/MCO_report.pdf" target="_blank" rel="noopener">communication between the teams</a> among the contributing causes. The names in this lesson help you to speak about it before something happens: “We treat them as a partner, but they treat us as one customer of many.”</p>
<p><b>The limit:</b> a word on a map doesn’t repair a relationship. And for safety-relevant interfaces, a friendly agreement isn’t enough: they need a written specification, a responsible person on each side, and tests at the border.</p>`,
      dev: [
        'Ask both teams separately which relationship they have. If the answers differ, you have found your next problem.',
        'Decide on the relationship first and on REST, messages or files afterwards.',
        'As a customer: give your supplier automated tests, not just wishes.',
        'As a supplier: write down who uses what. An unknown customer is a change that you can’t make.',
        'Conformist is a good answer for payment providers, laws and standards. Translate only where it hurts.'
      ],
      code: `// The customer (Compliance) writes down what it relies on. The supplier (Diagnostics) runs it in every build.
public interface IVerdictFeed
{
    string LatestVerdictAsJson(string incidentNumber);
}

public static class WhatComplianceReliesOn
{
    public static IReadOnlyList<string> Check(IVerdictFeed feed)
    {
        using var json = System.Text.Json.JsonDocument.Parse(feed.LatestVerdictAsJson("TEST-1"));
        var problems = new List<string>();

        if (!json.RootElement.TryGetProperty("Component", out var component) || string.IsNullOrEmpty(component.GetString()))
            problems.Add("We print the component in every report.");
        if (!json.RootElement.TryGetProperty("EstablishedAt", out var at) || !at.TryGetDateTimeOffset(out _))
            problems.Add("Our 30 days are counted from this moment.");

        return problems;                // other fields may come and go; we don't look at them
    }
}`,
      codeNote: 'The messages say why the customer needs something. That helps more than “expected true, was false”.',
      myths: [
        ['“Conformist means that we have lost.”', 'It is often the cheapest honest answer. Nobody builds an anti-corruption layer against the calendar.'],
        ['“A partnership is the best relationship.”', 'It is the most expensive one. You can afford it with one or two teams.'],
        ['“The relationship follows from the technology.”', 'You can be a conformist with messages and a partner with a shared file. The names speak about people.'],
        ['“Duplicate work is always bad.”', 'A connection costs too: agreements, versions, failures. For a small list, separate ways can be cheaper.']
      ],
      keep: [
        'First the relationship, then the technology.',
        'Customer/supplier needs a supplier who listens.',
        'For many customers: one open service with a published language.',
        'The map shows the real relationship and not the desired one.'
      ],
      next: 'anti-corruption-layer'
    },
    quiz: [
      { q: 'The upstream team doesn’t react to requests, and its model would hurt yours. What fits?', options: ['Partnership', 'Anti-corruption layer', 'Shared kernel', 'Customer/supplier'], answer: 1, explain: 'You can’t change them, so you translate at the border.' },
      { q: 'What distinguishes customer/supplier from conformist?', options: ['The technology that connects the two teams', 'The number of messages that they exchange', 'If upstream plans for your needs', 'Whether money flows'], answer: 2, explain: 'Both are downstream. The customer is heard, and the conformist takes what is there.' },
      { q: 'Seven teams need your verdict. What do you offer?', options: ['One described interface for all', 'Read access to the tables that they need', 'A special export for each of the seven teams', 'Your aggregate as a library'], answer: 0, explain: 'An open host service with a published language. Behind it you stay free.' },
      { q: 'When are separate ways a good decision?', options: ['Never, because all contexts should be connected', 'When the teams dislike each other', 'Only for old systems', 'When a connection costs more than it brings'], answer: 3, explain: 'Some duplicate work is cheaper than a contract that has to be cared for over years.' },
      { q: 'One team says “partnership”, and the other says “we have many customers”. What does this show?', options: ['The map is finished', 'The real relationship isn’t clear', 'The technology between the two teams is wrong', 'They need a shared kernel for the customers'], answer: 1, explain: 'A partnership needs both sides. Talk about it before you plan a joint release.' }
    ]
  });
})();
