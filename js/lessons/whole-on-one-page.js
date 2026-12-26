/* Lesson: The whole on one page. One decision followed down to the code, and pains followed back up to their cause. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;
  const { T, box, arrow } = DDD.fig;

  /* The levels, from top to bottom: [key, name, its question, color]. */
  const LEVELS = [
    ['purpose', 'Purpose', 'Why does this system exist?', 'c-amber'],
    ['meaning', 'Meaning', 'What does this word mean, and for whom?', 'c-violet'],
    ['border', 'Border', 'Where does this meaning end?', 'c-violet'],
    ['relation', 'Relationship', 'Who depends on whom, and who decides?', 'c-violet'],
    ['rule', 'Rule', 'What must always be true?', 'c-green'],
    ['object', 'Object', 'Who refuses, if somebody breaks the rule?', 'c-green'],
    ['program', 'Program', 'How is it saved, sent and shown?', 'c-blue'],
    ['operation', 'Operation', 'What do people notice every day?', 'c-blue']
  ];
  const WHOLE = {
    w: 480, h: 452, title: 'Eight questions, from the purpose to the daily work',
    svg: LEVELS.map(([k, name, q, c], i) => box(k, 62, 26 + i * 53, 356, 43, c, name, q)).join('') +
      arrow(32, 30, 32, 440) + arrow(448, 440, 448, 30) + T(32, 18, 'decide', { cls: 'fsm' }) + T(448, 18, 'search', { cls: 'fsm' }),
    parts: {
      purpose: ['Purpose', 'Here you find the <b>core domain</b>. Without a purpose, every part looks equally important, and the best people work on the login.'],
      meaning: ['Meaning', 'The <b>ubiquitous language</b>. You find the answers by asking about concrete cases, not by reading a table.'],
      border: ['Border', 'The <b>bounded context</b>. Where the same word begins to mean something else, one model ends and another one begins.'],
      relation: ['Relationship', 'The <b>context map</b>. It is about models and also about the people behind them.'],
      rule: ['Rule', 'The <b>invariants</b>. An expert can tell them without any computer word.'],
      object: ['Object', '<b>Aggregates, entities, value objects</b>. The rule draws the border of the aggregate, and not the other way round.'],
      program: ['Program', '<b>Technical design</b>: storage, messages, screens, tests. Most of it isn’t DDD, and you need it anyway.'],
      operation: ['Operation', 'What people notice: a slow list, a refused save, a release that has to wait. Most conversations begin here, at the bottom.']
    },
    caption: 'Violet is strategic, green is tactical, blue is technical. You decide from top to bottom. When something hurts, you search from bottom to top.'
  };

  const levels = (first, second) => (now) => [
    card('c-blue', first, null, h('span', null, now ? now[0] : '—')),
    card('c-violet', second, null, h('span', null, now ? now[1] : '—'))];

  W.whDown = () => story({
    label: 'What does “closed” mean?', start: 'Begin with the meaning',
    runs: {
      asked: ['Somebody asked', [
        ['Ioanna says: “Closed means that I have signed the cause.” Compliance says: “For us, the work begins at that moment.”', 'ok', 'Meaning', 'one word, two meanings'],
        ['Two meanings, so two contexts. Diagnostics owns the case, and Compliance owns the report.', 'ok', 'Border', 'Diagnostics | Compliance'],
        ['Compliance needs to know two things: which case, and when. Diagnostics tells it, and doesn’t ask what happens next.', 'ok', 'Relationship', 'Diagnostics is upstream'],
        ['“No case closes without evidence, and somebody must sign.” An expert reads this sentence and nods.', 'ok', 'Rule', 'evidence and a signature'],
        ['The case has one door: CloseWithVerdict. It refuses when something is missing.', 'ok', 'Object', 'RootCauseCase'],
        ['The case and the message are saved together. Compliance reads the message, even if it comes an hour later.', 'ok', 'Program', 'one transaction, one outbox'],
        ['A year later, the report is due after 20 days and no longer after 30. One number changes, in Compliance.', 'ok', 'Operation', 'done before lunch']]],
      guess: ['Nobody asked', [
        ['“Closed” is an ordinary word. Everybody nods, and nobody asks.', 'warn', 'Meaning', '“clear to everybody”'],
        ['There is one table for cases, with a column Status. It is for everybody.', 'warn', 'Border', 'none'],
        ['Two programs write into this column. Nobody has decided who may.', 'warn', 'Relationship', 'both, somehow'],
        ['The rule about evidence is in the screen. The nightly import doesn’t know it.', 'bad', 'Rule', 'in one of two places'],
        ['Status can be set from everywhere, because it is only a number.', 'bad', 'Object', 'a row with setters'],
        ['Every night, a job looks for rows with status 4 and creates reports.', 'warn', 'Program', 'a job with three exceptions'],
        ['Diagnostics wants a new state: “closed, but under review”. It gets number 5. The reports stop, and two teams search for a week.', 'bad', 'Operation', 'a week, twice']]]
    },
    cards: levels('Where you are', 'What was decided here')
  });

  W.whUp = () => story({
    label: 'What hurts?', start: 'Begin with the pain',
    runs: {
      release: ['Three teams for one field', [
        ['Alarms needs a new field. Three teams have to release on the same evening.', 'bad', 'Operation', 'that is only where it hurts'],
        ['All three use the same class from a shared library. A better release tool would make the evening shorter, but there would still be such evenings.', 'warn', 'Program', 'not the cause yet, go up'],
        ['Who may change the class? Everybody. So everybody has to agree.', 'warn', 'Relationship', 'nobody is upstream, go up'],
        ['The class is called Unit. For one team it is a part of the plant, for another one it is °C.', 'bad', 'Border', 'one class for two meanings'],
        ['Stop. Nobody had asked where the meaning ends. Two types and a small translation at the edge, and the three teams no longer have to meet.', 'ok', 'Meaning', 'here is the cause']]],
      saves: ['Saves are refused', [
        ['Every morning, engineers read: “Somebody else was faster. Please enter it again.”', 'bad', 'Operation', 'that is only where it hurts'],
        ['The version check does what it should. Switching it off would only hide the collisions, and somebody’s work would be lost.', 'warn', 'Program', 'the messenger, go up'],
        ['All cases of a reactor unit are inside one aggregate. Two people with two different cases change the same object.', 'warn', 'Object', 'very large. Why? Go up'],
        ['Which rule needs all these cases together? The team asks the experts, and there is none.', 'bad', 'Rule', 'no rule behind this size'],
        ['Stop. One aggregate for each case. The meaning of the words was right all the time, so there is no reason to go higher.', 'ok', 'Rule', 'here is the cause']]],
      twice: ['A report was sent twice', [
        ['The authority has received the same report twice.', 'bad', 'Operation', 'that is only where it hurts'],
        ['The message arrived twice. After a network failure, that is normal.', 'warn', 'Program', 'nobody remembers what has arrived'],
        ['Stop. Compliance needs an inbox. You don’t need a workshop about the meaning of “report”.', 'ok', 'Program', 'here is the cause']]],
      slow: ['A list is slow', [
        ['The list of alarms needs nine seconds.', 'bad', 'Operation', 'that is only where it hurts'],
        ['Stop. An index is missing. Add it, measure again, and go home.', 'ok', 'Program', 'here is the cause']]]
    },
    cards: levels('Where you are', 'What you find here')
  });

  W.whTeams = () => W.cases({
    label: 'How are the teams divided?', start: 'The wish is always the same: “Show how long an alarm was active.”',
    cases: {
      tech: ['By technology', [['c-rose', 'Team Screens', 'waits for the interface', 'its plan: in two weeks'], ['c-rose', 'Team Logic', 'waits for the column', 'its plan: next month'], ['c-rose', 'Team Database', 'has eleven other wishes', 'its plan: perhaps in spring']],
        'One small wish crosses three teams. The program will have three thick layers, because each team builds its own part, and the meaning of “active” is explained three times.'],
      meaning: ['By meaning', [['c-green', 'Team Alarms', 'screen, logic and tables of its context', 'done this week'], ['c-neutral', 'Team Diagnostics', 'has other work', 'doesn’t notice'], ['c-neutral', 'Team Compliance', 'has other work', 'doesn’t notice']],
        'The wish stays in one team, because it stays in one meaning. A wish that changes the contract between two contexts will still need two teams.'],
      one: ['One team for everything', [['c-green', 'Five people', 'all contexts', 'done this week'], ['c-amber', 'The borders', 'inside the program', 'only a test and good habits protect them']],
        'Nobody has to wait. But nobody notices either when a border disappears, because everybody talks to everybody. The borders need a guard in the code.']
    }
  });

  DDD.registerPattern({
    id: 'whole-on-one-page', section: 'whole', kind: 'lesson', category: 'From the pieces to the picture', minutes: 25,
    name: 'The whole on one page',
    tagline: 'You know the pieces. Follow one word down to the last line of code, and one pain back up to its cause.',
    lesson: {
      why: `<p>You have learned many terms, one after the other. In a real project nobody asks for a term. Somebody says: “Every release takes three teams”, or: “What does <em>closed</em> mean here?” Then you have to know <b>where in the whole</b> you are standing.</p>
<p>Experienced architects often do two things at the same time. They see what a decision will do to everything below it. And when something hurts, they don’t repair the place where it hurts before they have looked for the place it comes from. This lesson practices both directions with things you already know.</p>`,
      before: ['three-designs', 'context-map', 'invariants'],
      concepts: [
        {
          title: 'Eight questions on one page',
          picture: '<p>A doctor sees a patient with a sore knee. The doctor thinks of the knee, but also of the back, the shoes and the work. There is one body, and the knee is only where the patient points.</p>',
          see: { figure: WHOLE },
          name: `<p>These are not steps that you take once. They are <b>levels</b>, and they exist all the time, in every system, also in one that nobody has designed. If nobody answers a question on purpose, the code answers it by accident.</p>
<p>Two things make this picture useful:</p>
<ul><li>A decision on one level <b>limits</b> all the levels below it. If two meanings share one border, no clever class can separate them.</li>
<li>The lower levels are <b>visible</b>, and the upper ones are not. So people talk about tables and releases, even when the question is about a meaning.</li></ul>
<p>The picture is our own summary. Down to the green boxes, the ideas come from DDD. The blue ones are the work that every program needs.</p>`
        },
        {
          title: 'One decision, followed down',
          picture: '<p>You button a coat. If the first button is in the wrong hole, all the others go in easily, one after the other. You only notice it at the top button.</p>',
          guide: {
            see: 'One word, “closed”, on its way through seven levels. There are two versions of the same project.',
            play: ['Follow <b>Somebody asked</b> to the end.', 'Then <b>Nobody asked</b>. At which step does it first look wrong to you? At which step did it go wrong?', 'How much later is that?'],
            keep: 'The mistake was made at the first level and became visible at the last one. In between, everybody did reasonable work.'
          },
          see: { widget: 'whDown' },
          name: `<p>Nobody in the second version is a bad developer. A status column is reasonable if there is one meaning. A nightly job is reasonable if there is a status column. Each step <b>follows</b> from the one before it.</p>
<p>That is why one hour at the top is worth so much. It is also why you can’t repair such a system with better code alone.</p>
<p><b>You don’t have to be right at once.</b> You will find out many meanings only while you are writing the code. Then you go back up and change the decision, as in <a href="#/why/model-driven-design">Model-driven design</a>. The picture shows what depends on what. It isn’t a plan with eight phases.</p>`
        },
        {
          title: 'One pain, followed back up',
          picture: '<p>Water drips from the ceiling of your kitchen. You put a bucket under it, which is right. But you don’t paint the ceiling before you have been upstairs.</p>',
          guide: {
            see: 'Four complaints. Each one begins at the bottom, where it hurts.',
            play: ['Follow <b>Three teams for one field</b>. How far up do you have to go?', 'Then the other three. Where does each of them stop?', 'What would have happened with “A list is slow” if somebody had called a workshop about bounded contexts?'],
            keep: 'Some pains come from the very top, and some don’t. Both mistakes are expensive: stopping too early, and climbing too high.'
          },
          see: { widget: 'whUp' },
          name: `<p>How do you know when to stop? Ask one question on every level:</p>
<p><b>“If we repair it here, will the same kind of pain come back somewhere else?”</b></p>
<p>If yes, go up one level. If no, stop and repair it. A missing index won’t come back as another complaint. A class with two meanings will come back again and again, each time in a different dress.</p>
<p>The bucket is still allowed. If the system is down today, you repair it where it hurts. But write down that it was a bucket.</p>
<p>The next lesson, <a href="#/whole/design-smells">Design smells</a>, looks closely at seven typical pains and their possible causes.</p>`
        },
        {
          title: 'The people are part of the picture',
          picture: '<p>Four friends write a cookbook. They meet once and then work alone. You can already guess that it will have four parts, and that two of them explain how to boil rice.</p>',
          guide: {
            see: 'The same small wish in three organizations.',
            play: ['Look at <b>By technology</b>. How many people have to say yes?', 'Compare it with <b>By meaning</b>. What has changed, the program or the people?'],
            keep: 'Borders in the software and borders between people pull at each other. An architect looks at both.'
          },
          see: { widget: 'whTeams' },
          name: `<p>Melvin Conway wrote in 1968 that organizations which design systems produce designs that are <b>copies of their own communication structures</b>. Today this is called <a href="https://www.melconway.com/Home/Committees_Paper.html" target="_blank" rel="noopener"><dfn>Conway’s law</dfn></a>.</p>
<p>It is 35 years older than DDD and not a part of it. But the two fit together. A bounded context has its own language, and a language needs people who speak it with each other every day. Martin Fowler describes <a href="https://www.martinfowler.com/bliki/ConwaysLaw.html" target="_blank" rel="noopener">bounded contexts as a way to group people</a>.</p>
<p>For you it means two questions. If a border is drawn on the map and one team works on both sides, who will protect it? And if two teams share one context, how do they keep one language?</p>
<p><b>Take the word “law” with care.</b> It is an observation that many people confirm from experience, and no law of nature. And a new organization chart doesn’t change old code. If you choose the teams so that they fit the software that you want, this is known as the <dfn>inverse Conway maneuver</dfn>. It helps with what is built from now on.</p>`
        }
      ],
      critical: `<p>In critical systems, the way back up is a duty: after an incident, you look for the cause and not only for the last thing that failed. The levels of this lesson can help with one part of it, the question if a word or a rule was understood differently by two groups. In the study of the Voyager and Galileo spacecraft, misunderstandings between teams were a frequent source of safety-related interface faults.</p>
<p><b>The limit:</b> this is a way of thinking about design, and no method for investigating accidents. Accidents often have several causes at the same time, in people, machines and organizations. Our straight ladder with one cause at the end is too simple for that. There are established methods for it, and experts who use them.</p>`,
      dev: [
        'When you review code, name the level of your remark. “This name is unclear” and “these are two meanings” need different people to answer.',
        'If a discussion about a class goes round in circles, it is probably about a meaning. Stop, and ask an expert.',
        'Write above a quick repair on which level you think the cause is. The next person begins there.',
        'Follow one rule of your system from the sentence of the expert to the column in the database. You will find a level that nobody has decided.'
      ],
      code: `namespace Diagnostics                                     // border: here, "closed" means that somebody has signed a cause
{
    public sealed record CaseClosed(string CaseId, DateTimeOffset At);      // relationship: this is all that others may know

    public sealed class RootCauseCase(string id)                            // object: it can refuse
    {
        private int _evidence;
        public string? Cause { get; private set; }

        public void AddEvidence() => _evidence++;

        public CaseClosed Close(string cause, string signedBy, DateTimeOffset at)
        {
            if (Cause is not null) throw new InvalidOperationException("The case is already closed.");
            if (_evidence == 0) throw new InvalidOperationException("A case can't close without evidence.");      // rule
            if (string.IsNullOrWhiteSpace(signedBy)) throw new InvalidOperationException("Somebody must sign.");   // rule
            Cause = cause;
            return new CaseClosed(id, at);
        }
    }
}

namespace Compliance                                      // border: here, the same moment is the beginning of a deadline
{
    public sealed record ReportDeadline(string CaseId, DateOnly Due)
    {
        private const int DaysForTheReport = 30;           // meaning: only this context knows the number

        public static ReportDeadline For(string caseId, DateTimeOffset closedAt) =>
            new(caseId, DateOnly.FromDateTime(closedAt.UtcDateTime).AddDays(DaysForTheReport));
    }
}`,
      codeNote: 'A shortened version, so that all the levels fit on one screen. The first word of a comment names the level. Saving and sending are missing here, because they don’t change any of these decisions. The 30 days are invented.',
      myths: [
        ['“First we finish the strategic design, then the tactical one, then the technical one.”', 'You begin at the top, and you come back many times. What you learn in the code often changes a meaning.'],
        ['“Every problem is really a problem of the domain.”', 'No. A missing index is a missing index. If you look for a deep cause behind everything, you will lose the trust of your team.'],
        ['“Architects don’t have to read code.”', 'The lower levels show which decisions were really made. The diagram only shows which ones were planned.'],
        ['“If we change the teams, the software will follow.”', 'New code will be influenced by it. Old code stays as it is until somebody changes it.']
      ],
      keep: [
        'Eight questions: purpose, meaning, border, relationship, rule, object, program, operation.',
        'A decision limits everything below it. If nobody makes it, it is made by accident.',
        'It hurts at the bottom. Go up while the same kind of pain would come back, and stop when it wouldn’t.',
        'The borders between people belong to the picture. Conway saw it in 1968.'
      ],
      next: 'design-smells'
    },
    quiz: [
      { q: 'Which question belongs to the level “border”?', options: ['Which table is this saved in?', 'Who refuses if the rule is broken?', 'Where does this meaning end?', 'Why does this system exist at all?'], answer: 2, explain: 'A border ends a meaning. The others are about the program, the object and the purpose.' },
      { q: 'A nightly job for status 4 has three exceptions. Everybody who worked on it was careful. What does that tell you?', options: ['The cause may be higher up, before the job was written', 'One of them must have made a mistake in the code', 'Nightly jobs should be avoided', 'The job needs a fourth exception'], answer: 0, explain: 'Each step can follow reasonably from a decision that nobody made on purpose.' },
      { q: 'You know a repair for a pain. When do you still look one level higher?', options: ['Always, up to the purpose', 'When the repair takes longer than a day', 'Only when a manager asks for it', 'When the same kind of pain would come back somewhere else'], answer: 3, explain: 'That is the test for each level. If the pain would not return, you have found the cause.' },
      { q: 'A list is slow, because an index is missing. What do you do?', options: ['Draw a context map of everything that uses the list', 'Add the index and measure', 'Ask the experts what a list is', 'Give the list its own bounded context'], answer: 1, explain: 'The cause is on the level where you are standing. Climbing higher only costs time.' },
      { q: 'What did Conway observe?', options: ['Large teams write more code than small ones', 'Designs copy the way in which an organization communicates', 'Every bounded context needs its own team', 'Good software changes the organization behind it'], answer: 1, explain: 'He wrote it in 1968, long before DDD. The third answer goes further than he did, and further than DDD does.' },
      { q: 'Your company forms a new team for each bounded context. What happens to the existing program?', options: ['Nothing yet, until somebody changes the code', 'It splits along the new borders by itself', 'It has to be rewritten at once', 'It becomes a set of microservices'], answer: 0, explain: 'The new teams influence what they build from now on. The old code still has its old borders.' }
    ]
  });
})();
