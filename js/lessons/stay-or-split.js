/* Lesson: Monolith or microservices? The decision between one program and services. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.spPain = () => W.cases({
    label: 'What hurts?', start: 'Choose a pain, and read the cards from left to right.',
    cases: {
      mess: ['Every change breaks something', [['c-green', '1. Clear borders inside', 'enough', 'modules, internal, an owner for each table'], ['c-amber', '2. Services', 'no help', 'the same tangle, now with a network']],
        'The pain comes from missing borders. This is the most frequent complaint, and services don’t cure it.'],
      load: ['Too many requests', [['c-green', '1. A faster query, an index, a cache', 'often enough', 'measure first'], ['c-green', '2. More copies of the whole program', 'usually enough', 'behind a load balancer'], ['c-amber', '3. Take out one part', 'sometimes', 'if this part needs far more than all the others']],
        'A second copy of the same program costs an afternoon. Check first that the program keeps nothing important only in its memory.'],
      long: ['A long job slows everybody down', [['c-green', '1. Run it at night', 'often enough', 'costs nothing'], ['c-green', '2. A second process from the same code', 'usually enough', 'one solution, two programs: website and worker'], ['c-amber', '3. A service', 'rarely', 'if another team looks after it']],
        'The second answer is often forgotten. It separates the load, and the model stays in one place.'],
      crash: ['One part takes the others down', [['c-green', '1. Repair the bug, and limit memory and time', 'often enough', 'it has to be done anyway'], ['c-green', '2. A second process from the same code', 'usually enough', 'it may crash alone'], ['c-amber', '3. A service', 'sometimes', 'if the two really can live without each other']],
        'Separate processes help only if one side can go on without the other. If each request needs both, they still fail together.'],
      teams: ['Teams wait for each other to release', [['c-green', '1. Smaller releases, more often, automatic', 'often enough', 'nobody waits long'], ['c-green', '2. Unfinished work behind a switch', 'usually enough', 'it is delivered, but not visible'], ['c-amber', '3. A service for each team', 'a good reason', 'if there are many teams with stable borders']],
        'This is the strongest reason for services. But it needs several teams, and not several developers.']
    }
  });

  W.spClose = () => story({
    label: 'Ioanna closes a case, and Compliance starts its deadline', start: 'Sign the verdict',
    runs: {
      one: ['One program', [
        ['The case is closed, and the report gets its deadline. One transaction covers both.', null, 'closed, not final yet', 'due in 30 days, not final yet'],
        ['The power fails before the end.', 'bad', 'closed, not final yet', 'due in 30 days, not final yet'],
        ['After the restart the database undoes both. Ioanna signs again.', 'ok', 'open', 'no deadline']]],
      call: ['Two services, a call', [
        ['Diagnostics saves the case in its own database.', null, 'closed', 'no deadline'],
        ['Diagnostics calls Compliance over the network. No answer comes.', 'warn', 'closed', 'unknown'],
        ['Was the deadline set, or not? Diagnostics can’t know. Nobody made a mistake, and the two may disagree for good.', 'bad', 'closed', 'unknown']]],
      box: ['Two services, with outbox and inbox', [
        ['Diagnostics saves the case and a message in one transaction, in its own database.', null, 'closed, message saved', 'no deadline'],
        ['The network is down. The message waits.', 'warn', 'closed, message waiting', 'no deadline'],
        ['The network is back. The message arrives, perhaps twice, and Compliance handles it once.', 'ok', 'closed', 'due in 30 days'],
        ['The result is right. It took an outbox, an inbox, a relay, monitoring, and a few seconds in which the two disagreed.', 'ok', 'closed', 'due in 30 days']]]
    },
    cards: (now, run) => [
      card('c-green', 'The case', run === 'one' ? 'the shared database' : 'the database of Diagnostics', h('span', null, now ? now[0] : 'open')),
      card('c-violet', 'The report', run === 'one' ? 'the shared database' : 'the database of Compliance', h('span', null, now ? now[1] : 'no deadline'))]
  });

  W.spSystems = () => W.sides({
    start: 'Six systems. What would you advise?',
    all: 'Look at the reasons once more. None of them was “it is modern” or “it is a bounded context”.',
    sides: [['stay', 'One program', 'stay with one program'], ['one', 'Take out one', 'take out one part'], ['many', 'Services', 'services for several parts']],
    items: [
      ['A new product', 'five developers, first customers in spring', 'stay', 'They are still learning what the product is. The borders will move many times.'],
      ['An online shop', 'one team, 20 times the visitors in November', 'stay', 'More copies in November. The code can stay in one piece.'],
      ['A clinic', 'one team; the evaluation of X-ray images needs graphics cards', 'one', 'One part needs other hardware than all the rest. Take out that one, and leave the others.'],
      ['A bank', '40 teams, stable contexts, automatic delivery', 'many', 'Many teams, borders that have proved themselves, and people who can run it.'],
      ['NEXUS-1 with its four contexts', 'one team, a few hundred users', 'stay', 'Four clean contexts in one program. No sentence begins with “we can’t …”.'],
      ['An insurance company', 'three teams; the regulator demands that claims are kept on separate servers', 'one', 'A clear requirement for one part. It says nothing about the others.']]
  });

  DDD.registerPattern({
    id: 'stay-or-split', section: 'technical', kind: 'lesson', category: 'Evolving a system', minutes: 25,
    name: 'Monolith or microservices?',
    tagline: 'One program or services: a decision that you can explain in one sentence, with a reason, a price and a number.',
    lesson: {
      why: `<p>You know how to draw borders inside one program, and how a context could move out. The difficult question remains: <b>should</b> it?</p>
<p>Many teams never decide it. They split because others do, or they stay because nobody dares to ask. Both can go well by accident. This lesson turns it into a decision: name the pain, try the cheapest answer, know the price, and write down why. “We stay with one program” is then a result and not a failure.</p>`,
      before: ['modular-monolith', 'context-to-service'],
      concepts: [
        {
          title: 'Staying needs no excuse',
          picture: '<p>A family lives in a house that suits it. Nobody asks them to explain why they aren’t moving. If somebody wants to move, they explain why.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>One program</th><th>Services</th></tr></thead><tbody>
<tr><td data-label="Question">Can a call get lost?</td><td data-label="One program"><b>no</b>, it returns or it throws</td><td data-label="Services">yes, and you may not find out</td></tr>
<tr><td data-label="Question">Do two changes succeed together?</td><td data-label="One program"><b>yes</b>, in one transaction</td><td data-label="Services">no, only one after the other</td></tr>
<tr><td data-label="Question">Can you move a wrong border?</td><td data-label="One program"><b>yes</b>, in an afternoon</td><td data-label="Services">with new versions and a move of data</td></tr>
<tr><td data-label="Question">Where do you look for an error?</td><td data-label="One program"><b>in one log</b></td><td data-label="Services">in several, and you need a common number to connect them</td></tr>
<tr><td data-label="Question">Can one part be released alone?</td><td data-label="One program">no</td><td data-label="Services"><b>yes</b></td></tr>
<tr><td data-label="Question">Can one part grow alone?</td><td data-label="One program">no, you copy everything</td><td data-label="Services"><b>yes</b></td></tr>
<tr><td data-label="Question">Can one part fail alone?</td><td data-label="One program">rarely</td><td data-label="Services"><b>yes</b>, if the others can live without it</td></tr>
</tbody></table></div>` },
          name: `<p>Look at the bold answers. One program wins the first four lines, and services win the last three. So the question is never “which one is better?”, but “do we need the last three so much that we give up the first four?”.</p>
<p>Martin Fowler noticed that almost all the successful stories he had heard about microservices began with a monolith that became too big. His advice is called <a href="https://martinfowler.com/bliki/MonolithFirst.html" target="_blank" rel="noopener"><dfn>monolith first</dfn></a>. One of his reasons fits DDD exactly: services need stable borders, and even experienced architects rarely get them right at the beginning.</p>
<p>He also states the limits himself: there were still few examples to learn from, and not everybody he asked agreed. So take it as good advice, and not as a proven law.</p>`
        },
        {
          title: 'Name the pain, then try the cheapest answer',
          picture: '<p>Your shoe hurts. First you look for a stone in it. Then you change the socks. You don’t begin with an operation on your foot.</p>',
          guide: {
            see: 'Five complaints that lead to the sentence “we need microservices”.',
            play: ['Choose the one that you have heard most often.', 'Read the cards in order. Where would you have stopped?', 'In which of the five does a service really help?'],
            keep: 'Each pain has cheaper answers. Services are the last step on the ladder and not the first one.'
          },
          see: { widget: 'spPain' },
          name: `<p>Notice the step in the middle that many people skip: <b>a second process from the same code</b>. NEXUS-1 could run as a website and as a worker for the nightly import. There are two deployment units, but one solution, one model and one team. It is no microservice, and it solves two of the five pains.</p>
<p>Be exact about the words, too. <dfn>Scaling out</dfn> means more copies of the same program. <b>Splitting</b> means different programs. A slow system usually needs the first one.</p>`
        },
        {
          title: 'What you pay: one signature, two databases',
          picture: '<p>At one table you shake hands, and the deal is done. By post you send a letter, wait, and wonder if it arrived.</p>',
          guide: {
            see: 'One small event: a case is closed, and the deadline for its report begins.',
            play: ['Follow <b>One program</b>. The power fails, and nothing bad happens. Why?', 'Then <b>Two services, a call</b>. What exactly does Diagnostics know at the end?', 'Then the last one. Count the parts that had to be built.'],
            keep: 'After a split, “both or neither” no longer exists. You can build something reliable again, but you have to build it.'
          },
          see: { widget: 'spClose' },
          name: `<p>This state has a name: <dfn>partial failure</dfn>. One part has failed, the rest goes on, and nobody has the whole picture. Inside one program you hardly know it.</p>
<p>The tools for it are the outbox, the inbox and process managers. You can also use them inside one program, as NEXUS-1 has done since sprint 7. The difference is the freedom to choose: in one program you <b>may</b> work with messages. Between services you <b>must</b>.</p>`
        },
        {
          title: 'Six systems, six answers',
          picture: '<p>A good doctor doesn’t prescribe the same medicine to everybody in the waiting room.</p>',
          guide: {
            see: 'Six systems with one line about their situation.',
            play: ['Decide for each one. There are three answers and not two.', 'Which word in the description decided it?'],
            keep: 'Between “one program” and “many services” there is a third answer, and it is often the best one: take out exactly one part.'
          },
          see: { widget: 'spSystems' },
          name: `<p>You don’t decide for the whole system. You decide <b>for each context</b>. That is what DDD gives you here: a list of candidates with clear borders. It doesn’t give you the decision.</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Context of NEXUS-1</th><th>Is there a pain today?</th><th>Decision</th></tr></thead><tbody>
<tr><td data-label="Context">Alarms</td><td data-label="Pain?">no; it might get much more load than the rest one day</td><td data-label="Decision">stay, and measure</td></tr>
<tr><td data-label="Context">Diagnostics</td><td data-label="Pain?">no; it is the core and changes every week</td><td data-label="Decision">stay, its border is still moving</td></tr>
<tr><td data-label="Context">Compliance</td><td data-label="Pain?">not yet; the regulator may demand separate servers</td><td data-label="Decision">stay, but ready to move: its own tables, only messages</td></tr>
<tr><td data-label="Context">Follow-up</td><td data-label="Pain?">no; it listens to all the others</td><td data-label="Decision">stay</td></tr>
</tbody></table></div>`
        },
        {
          title: 'Others have gone both ways',
          picture: '<p>Some people move from the village to the city, and others move back. Both can be right.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Who</th><th>What hurt</th><th>What they did</th></tr></thead><tbody>
<tr><td data-label="Who"><a href="https://www.allthingsdistributed.com/2022/11/amazon-1998-distributed-computing-manifesto.html" target="_blank" rel="noopener">Amazon, 1998</a></td><td data-label="What hurt">shared databases had become the bottleneck for new work</td><td data-label="What they did">an internal paper proposed services between the applications and their data</td></tr>
<tr><td data-label="Who"><a href="https://about.netflix.com/en/news/completing-the-netflix-cloud-migration" target="_blank" rel="noopener">Netflix, 2008 to 2016</a></td><td data-label="What hurt">a corrupted database stopped the DVD deliveries for three days, and single databases could bring everything down</td><td data-label="What they did">a move to the cloud in seven years. Along with it, one monolith became hundreds of services</td></tr>
<tr><td data-label="Who"><a href="https://www.infoq.com/news/2023/05/prime-ec2-ecs-saves-costs" target="_blank" rel="noopener">Prime Video, 2023</a></td><td data-label="What hurt">one tool for checking video quality was expensive and hard to scale</td><td data-label="What they did">put its parts back into one process, and reported 90% lower running costs for this tool (from a report by InfoQ)</td></tr>
</tbody></table></div>` },
          name: `<p>In all three stories there is a <b>pain with a name</b>, and it isn’t the size of the code. Look at the details, because these stories are often told too simply. Netflix moved to the cloud in order to survive failures, and the services came with that move. The third story is about one tool and not the whole of Prime Video, so it doesn’t prove that monoliths win. It shows that going back is possible.</p>
<p>Be careful with examples from very large companies. These are three stories told by the companies themselves, and no comparison under equal conditions. If you have one team and moderate traffic, you may buy their solution without having their problem.</p>`
        },
        {
          title: 'Write it down, and look again',
          picture: '<p>On a mountain tour you agree in the morning: “If we aren’t at the hut by two, we turn back.” At two o’clock nobody has to argue.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Line</th><th>NEXUS-1, Compliance</th></tr></thead><tbody>
<tr><th>Decision</th><td data-label="NEXUS-1">Compliance stays in the program.</td></tr>
<tr><th>Why</th><td data-label="NEXUS-1">One team, one release a week, nobody waits.</td></tr>
<tr><th>Tried or cheaper</th><td data-label="NEXUS-1">Its own tables, and messages instead of calls. Done since sprint 7.</td></tr>
<tr><th>What we give up</th><td data-label="NEXUS-1">Compliance can’t release alone.</td></tr>
<tr><th>We look again if</th><td data-label="NEXUS-1">the regulator demands separate servers, <b>or</b> a second team takes over Compliance, <b>or</b> releases wait more than a week.</td></tr>
</tbody></table></div>` },
          name: `<p>Such a short note is called an <dfn>architecture decision record</dfn>. The last line is the most valuable one. It turns “we will see” into something that you can notice.</p>
<p>And it works in both directions. If you do split, write down the number that should get better, and look at it after six months. If it hasn’t moved, putting the two parts together again is allowed.</p>`
        }
      ],
      critical: `<p>In critical systems, the question often has a binding answer: safety and security rules demand that certain functions are separated from others, down to the hardware. Then you don’t weigh the reasons. You follow the requirement. What you can still decide is everything around it, and there one program with clear modules has fewer states to examine than ten services.</p>
<p><b>The limit:</b> the reasoning of this lesson is about effort, teams and operation. It is no safety analysis. Splitting removes some failures that parts share and adds others: lost messages, versions that don’t match, clocks that differ. Which of them matter is for the people who analyze the hazards.</p>`,
      dev: [
        'Begin each discussion with the sentence: “Today we can’t …”. If nobody can finish it, you are done.',
        'Prepare every context as if it might move out: its own tables, no calls into the inside of others. That is useful, whatever you decide.',
        'Before you split because of load, keep the program free of state in memory and start a second copy.',
        'Count your teams and not your contexts. More services than people who look after them is a warning.',
        'Never split what must be right together. An aggregate always stays in one place, and usually a context does, too.',
        'Take out one part, run it for a few months, and only then talk about the next one.'
      ],
      code: `public enum Pain { None, MissingBorders, TooMuchLoad, LongJobs, SharedCrashes, TeamsWait, RequiredByLaw }

/// <summary>What we know about one context. Not about the whole system.</summary>
public sealed record Situation(string Context, Pain Pain, bool CheaperAnswerTried, bool OwnData, bool OnlyMessages, bool HasOwnTeam);

public static class StayOrSplit
{
    public static string Advise(Situation s) => s switch
    {
        { Pain: Pain.None } => "Stay. Nothing hurts.",
        { Pain: Pain.MissingBorders } => "Stay. Draw the borders inside, a network won't do it for you.",
        { CheaperAnswerTried: false } and not { Pain: Pain.RequiredByLaw } => $"Stay for now, and first: {CheapestAnswerTo(s.Pain)}.",
        { OwnData: false } => "Not yet. Two programs with one set of tables are not separate.",
        { OnlyMessages: false } => "Not yet. Replace the direct calls first.",
        { HasOwnTeam: false } => "Not yet. Who looks after it at night?",
        _ => $"Take out {s.Context}, and only {s.Context}."
    };

    private static string CheapestAnswerTo(Pain pain) => pain switch
    {
        Pain.TooMuchLoad => "measure, then start more copies of the whole program",
        Pain.LongJobs or Pain.SharedCrashes => "start a second process from the same code",
        Pain.TeamsWait => "release in smaller steps, automatically",
        _ => "talk about it again"
    };
}`,
      codeNote: 'No program should make this decision for you. But read the order of the lines: the pain comes first, then the cheaper answer, then the preparation. “It is a bounded context” doesn’t appear anywhere.',
      myths: [
        ['“DDD leads to microservices.”', 'DDD leads to clear borders. What you do with them is a second decision, and one program is a good answer.'],
        ['“We will have to split one day, so let’s do it now.”', 'Perhaps you will. Then you will know the borders better. With clear modules, waiting costs little.'],
        ['“Services are faster.”', 'A call over the network is slower than a method call. Services let one part <b>grow</b> alone, which is something else.'],
        ['“A monolith means that all of us work in one big heap.”', 'It means one delivery. Inside there can be ten modules with ten owners.'],
        ['“All or nothing.”', 'One program and one service next to it is a perfectly good system.']
      ],
      keep: [
        'Staying with one program is the default. The split has to be explained.',
        'Name the pain, and try the cheapest answer first.',
        'The price is the lost transaction and the partial failure.',
        'Decide for each context, take out one at a time, and write down when you will look again.'
      ],
    },
    quiz: [
      { q: 'A shop with one team is too slow in November. What do you try first?', options: ['A service for each context', 'More copies of the same program', 'A separate database for each table', 'A new team for each module'], answer: 1, explain: 'It is about load, and copies answer it without dividing anything. Measure first, because sometimes an index is enough.' },
      { q: 'Your system has six clean bounded contexts. What follows for the number of services?', options: ['There should be six', 'There should be at most six', 'Nothing yet', 'There should be more than six'], answer: 2, explain: 'The contexts are candidates. Reasons from operation decide: teams, load, failures, requirements.' },
      { q: 'What do you lose first when two contexts become two services with two databases?', options: ['One transaction for both changes', 'The bounded contexts', 'The unit tests of the model', 'The possibility to use C#'], answer: 0, explain: 'Each side saves on its own. If the second step fails, nobody undoes the first one automatically.' },
      { q: 'The nightly import uses all the memory, and the website stops. The same team looks after both. What is the cheapest answer that separates them?', options: ['A service with its own repository', 'A second database server', 'A new bounded context', 'A second process from the same code'], answer: 3, explain: 'Then the import can fail alone. The model, the team and the solution stay in one piece.' },
      { q: 'Which sentence is a good reason to take out a context?', options: ['“Its code is hard to understand.”', '“It is our newest module.”', '“Another team waits two weeks for each release.”', '“It has the most tables.”'], answer: 2, explain: 'It names something that you can’t do today, and even a number that should get better.' },
      { q: 'Your team decides to stay with one program. What makes this a good decision?', options: ['You write down the reason, and when you will look again', 'You never discuss it again', 'You remove the borders, since they aren’t needed', 'You let every module read all the tables'], answer: 0, explain: 'Then the next discussion begins with facts. And with the borders in place, a later move stays possible.' }
    ]
  });
})();
