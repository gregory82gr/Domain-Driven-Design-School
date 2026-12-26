/* Lesson: Modular monolith. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.mmFour = () => {
    let borders = false, network = false;
    const cards = h('div', { class: 'mq-cards' }), out = says();
    const a = btn('', () => { borders = !borders; show(); }), b = btn('', () => { network = !network; show(); });
    const TEXT = {
      '00': ['Big ball of mud', 'c-rose', 'One program, everything knows everything. Easy to start, and harder to change every year.'],
      '10': ['Modular monolith', 'c-green', 'One program with clear borders. A call is a call, a transaction is a transaction, and still each module can change on its own.'],
      '01': ['Distributed monolith', 'c-rose', 'The worst of both: twelve services that can only be released together. Each arrow has become a network call that can fail.'],
      '11': ['Microservices', 'c-amber', 'Clear borders and separate operation. Powerful, if you need it and can afford the operation.']
    };
    function show() {
      const [name, c, text] = TEXT[`${+borders}${+network}`];
      a.textContent = `Clear borders: ${borders ? 'yes' : 'no'}`; b.textContent = `Network in between: ${network ? 'yes' : 'no'}`;
      a.setAttribute('aria-pressed', borders); b.setAttribute('aria-pressed', network);
      cards.replaceChildren(card(c, name, null, h('span', null, text)));
      out.textContent = 'Two switches that have nothing to do with each other. Try all four combinations.';
    }
    show();
    return widget(h('div', { class: 'btn-row' }, a, b), cards, out);
  };

  W.mmRules = () => W.sides({
    start: 'Alarms and Diagnostics live in the same program. What may they do?',
    all: 'The compiler would allow all six. The rules come from you.',
    sides: [['ok', 'Fine', 'respects the border'], ['no', 'Breaks the border', 'breaks the border']],
    items: [
      ['Diagnostics joins its tables with those of Alarms', '', 'no', 'Now Alarms can’t rename a column any more.'],
      ['Alarms publishes an event, and Diagnostics reacts', '', 'ok', 'In the same process, that is one method call.'],
      ['Both use the same database server, each with its own schema', '', 'ok', 'Sharing a server isn’t the problem. Sharing tables is.'],
      ['Diagnostics creates an AlarmFlood with new', '', 'no', 'The inside of the other module. In C#, internal helps against it.'],
      ['Diagnostics calls IAlarmHistory, a public interface of Alarms', '', 'ok', 'That is what it was made for.'],
      ['Both change their data in one transaction, “because it is so easy”', '', 'no', 'It works today. But it ties them together, and you will notice that when you want to separate them.']]
  });

  W.mmCost = () => W.cases({
    label: 'Two modules talk to each other',
    cases: {
      mono: ['In one process', [['c-green', 'Takes', null, 'far less than a microsecond'], ['c-green', 'Can fail', null, 'only together with everything'], ['c-green', 'Rename something', null, 'the compiler finds all places'], ['c-amber', 'Release', null, 'all together']], 'Boring in the best sense.'],
      net: ['Over the network', [['c-amber', 'Takes', null, 'a millisecond or more, and sometimes 30 seconds'], ['c-rose', 'Can fail', null, 'halfway, unnoticed, or twice'], ['c-rose', 'Rename something', null, 'a new version of the contract'], ['c-green', 'Release', null, 'each one alone']], 'You buy the last line with the three above it.']
    }
  });

  DDD.registerPattern({
    id: 'modular-monolith', section: 'technical', kind: 'lesson', category: 'Evolving a system', minutes: 15,
    name: 'Modular monolith',
    tagline: 'Clear borders and a network are two different decisions. Most systems need the first one, and few need the second one on the first day.',
    lesson: {
      why: `<p>“The monolith is a mess, so we need microservices.” Two years later there are 14 services. For each new feature, five of them have to be changed, tested and released on the same evening. The mess is still there, only now with network errors in between.</p>
<p>The mess never came from the fact that everything ran in <b>one</b> program. It came from missing borders.</p>`,
      before: ['solution-structure', 'integration-events'],
      concepts: [
        {
          title: 'Two switches',
          picture: '<p>A shared apartment works if each person has their own room and there are rules for the kitchen. Moving to 14 different cities is another idea, and it doesn’t clean the kitchen.</p>',
          guide: {
            see: 'Two switches: clear borders, and a network in between.',
            play: ['Try all four combinations.', 'Begin at the big ball of mud. Which switch would you press first?'],
            keep: 'First the borders, then the network, if there is a reason for it. The other order is the most expensive way.'
          },
          see: { widget: 'mmFour' },
          name: `<p>A <dfn>monolith</dfn> is a program that is delivered as <b>one</b> unit. The word says nothing about its quality. A <dfn>modular monolith</dfn> is divided on the inside into modules with clear borders, usually one for each bounded context. NEXUS-1 has been one since sprint 6.</p>`
        },
        {
          title: 'Rules of the house',
          picture: '<p>The wall between two rooms is thin. That is why you knock, although you could simply walk in.</p>',
          guide: {
            see: 'Six things that Alarms and Diagnostics could do in the same program.',
            play: ['Which ones respect the border?'],
            keep: 'Talk through the door: public interfaces and events. Never through the wall: tables and inner classes.'
          },
          see: { widget: 'mmRules' },
          name: `<p>Four tools help you in .NET: a project for each module, <code>internal</code> for everything that the others shouldn’t see, a separate schema or <code>DbContext</code>, and an architecture test. Without them, a border is only a wish.</p>`
        },
        {
          title: 'What a network costs',
          picture: '<p>If your colleague sits next to you, you just ask. If they work on another continent, you write emails, wait and sometimes ask twice.</p>',
          guide: {
            see: 'The same conversation, in one process and over the network.',
            play: ['Compare the four lines. What do you win, and what do you pay for it?'],
            keep: 'You pay for separate releases with everything that can go wrong in a network.'
          },
          see: { widget: 'mmCost' },
          name: `<p>In the first weeks you draw borders in the wrong place. That is normal. In one program, you move a class and run the tests. Between two services, you move data, versions and responsibilities. So a monolith is also the best place to <b>learn</b> the borders.</p>`
        }
      ],
      critical: `<p>Fewer moving parts are easier to understand, to test and to examine. One process with clear modules has one startup, one log and one version that you can write into a protocol. For many systems with high demands on traceability, that is a real advantage over 14 parts with 14 versions.</p>
<p><b>The limit:</b> the modules share memory, processor and fate. If one of them uses up the memory, all of them stop. If one part must <b>demonstrably</b> not be able to disturb another one, a project reference isn’t enough. Then you need separation at run time: another process, another computer, sometimes another cable.</p>`,
      dev: [
        'One project for the public side of a module (contracts, interfaces) and one for the inside. Others may refer only to the first one.',
        'Let modules talk in the process with the same messages that they would use over a network. Then a later move is a question of transport.',
        'One database is fine. One <code>DbContext</code> for everything isn’t.',
        'Each module registers itself: <code>services.AddAlarms()</code>. The host calls it and knows no details.',
        'If all modules always change together, the borders are in the wrong place. Move them. It has never been so cheap.'
      ],
      code: `// ---- Alarms: what the others may see ----
public interface IAlarmHistory
{
    int AlarmsBetween(string unitId, DateTimeOffset from, DateTimeOffset to);
}

// ---- Alarms: the inside. "internal" means that no other project can use it ----
internal sealed class AlarmTable
{
    private readonly List<(string UnitId, DateTimeOffset At)> _rows = [];
    public void Add(string unitId, DateTimeOffset at) => _rows.Add((unitId, at));
    public int Count(string unitId, DateTimeOffset from, DateTimeOffset to) =>
        _rows.Count(r => r.UnitId == unitId && r.At >= from && r.At <= to);
}

internal sealed class AlarmHistory(AlarmTable table) : IAlarmHistory
{
    public int AlarmsBetween(string unitId, DateTimeOffset from, DateTimeOffset to) => table.Count(unitId, from, to);
}

// ---- Alarms: the door for the host ----
public static class AlarmsModule
{
    public static IAlarmHistory Start(out Action<string, DateTimeOffset> raise)
    {
        var table = new AlarmTable();
        raise = table.Add;
        return new AlarmHistory(table);
    }
}`,
      codeNote: 'In its own project, only <code>IAlarmHistory</code> and <code>AlarmsModule</code> can be seen from outside. If somebody wants the table, the compiler says no.',
      myths: [
        ['“Monolith means bad code.”', 'It means one delivery. Good and bad code exist in both worlds.'],
        ['“Services force us to have clean borders.”', 'They force you to have a network. A wrong border with a network is still wrong, only harder to move.'],
        ['“A monolith can’t grow.”', 'You can start it several times behind a load balancer. For many systems that is enough for a long time.'],
        ['“One database means one model.”', 'One server can hold ten schemas for ten contexts that know nothing about each other.']
      ],
      keep: [
        'Borders and network are two decisions.',
        'A modular monolith has the borders without the network.',
        'Modules talk through interfaces and events, never through tables.',
        'Learn the borders where moving them is cheap.'
      ],
      next: 'context-to-service'
    },
    quiz: [
      { q: 'What is a distributed monolith?', options: ['A monolith that runs on several servers at once', 'Services that can only be released together', 'A monolith with several modules', 'A service that has a database only for itself'], answer: 1, explain: 'It has the costs of the network and none of the freedom. The borders are in the wrong place.' },
      { q: 'What does the word “monolith” say?', options: ['The code is bad', 'There is only one table', 'It is delivered as one unit', 'It is old'], answer: 2, explain: 'It is about delivery. On the inside it can be a mess, or well divided.' },
      { q: 'Diagnostics joins its tables with those of Alarms. What is the problem?', options: ['Alarms can’t change its tables freely any more', 'Joins are slow', 'EF Core can’t do that', 'There is none, since both are in the same program'], answer: 0, explain: 'The inner form of Alarms has become a contract that nobody has agreed on.' },
      { q: 'Why is a monolith a good place to begin?', options: ['It never has to be tested', 'It needs no borders between its modules', 'It is always faster than a group of services', 'Wrong borders can be moved cheaply'], answer: 3, explain: 'In the beginning you know the least. In one program, a correction is a refactoring.' },
      { q: 'What protects a border inside one program best?', options: ['A page in the wiki that everybody can read', 'Projects and internal', 'A naming convention for the classes', 'An experienced developer'], answer: 1, explain: 'Then the compiler says no, immediately and to everybody. An architecture test helps as well.' }
    ]
  });
})();
