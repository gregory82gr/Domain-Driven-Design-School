/* Lesson: Event storming. */
(function () {
  const { T, box, arrow } = DDD.fig;
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.esIsEvent = () => W.sides({
    start: 'Eight notes from the wall. Which of them is a domain event: something that happened, and that the experts care about?',
    all: 'The past tense is a good hint. The question “would an expert care?” is a better one.',
    sides: [['yes', 'Event', 'a domain event'], ['no', 'Something else', 'not an event']],
    items: [
      ['Alarm raised', '', 'yes', 'It happened, and everybody in the control room cares.'],
      ['Close the case', '', 'no', 'It is a wish, so it is a command. The event is “Case closed”.'],
      ['Case closed', '', 'yes', 'It is in the past, and nobody can undo that it happened.'],
      ['Investigation', '', 'no', 'A topic. What happened in it?'],
      ['Row inserted into T_CASE', '', 'no', 'It happened, but only the database cares.'],
      ['Hypothesis rejected', '', 'yes', 'The auditor will ask about it.'],
      ['Reactor operator', '', 'no', 'A person. They cause events, and get a note in another color.'],
      ['Deadline for the report missed', '', 'yes', 'Even something that did <b>not</b> happen in time can be an event.'.replace(/<\/?b>/g, '')]]
  });

  const K = { e: ['c-amber', 'event'], c: ['c-blue', 'command'], a: ['c-violet', 'person'], p: ['c-green', 'policy'], q: ['c-rose', 'question'] };
  const note = ([k, text]) => [K[k][0], text, K[k][1]];
  W.esWall = () => W.cases({
    label: 'The state of the wall',
    cases: {
      s1: ['1. Collect', [['e', 'Case closed'], ['e', 'Alarm raised'], ['e', 'Report sent'], ['e', 'Hypothesis rejected'], ['e', 'Case opened'], ['e', 'Alarm raised'], ['e', 'Evidence added']].map(note), 'Everybody writes events at the same time, without order. It is chaos, and that is intended: nobody has to wait for anybody.'],
      s2: ['2. Order', [['e', 'Alarm raised'], ['e', 'Case opened'], ['e', 'Evidence added'], ['e', 'Hypothesis rejected'], ['e', 'Case closed'], ['e', 'Report sent']].map(note), 'From left to right in time. One note was there twice. Now somebody asks: “And what if nobody finds the cause?” Silence. You have found a gap.'],
      s3: ['3. Question', [['e', 'Alarm raised'], ['q', 'When is it a flood?'], ['e', 'Case opened'], ['e', 'Hypothesis rejected'], ['e', 'Case closed'], ['q', 'Can it be opened again?'], ['e', 'Report sent']].map(note), 'Everything that isn’t clear gets a pink note, and the walk goes on. You don’t have to solve it now. You only must not lose it.'],
      s4: ['4. Cause', [['e', 'Alarm raised'], ['p', 'A flood opens a case'], ['e', 'Case opened'], ['a', 'Engineer'], ['c', 'Close with a verdict'], ['e', 'Case closed'], ['p', 'Closed? Then report within 30 days'], ['e', 'Report sent']].map(note), 'Before each event: who or what caused it? A person with a command, or a rule that reacts to another event (a policy).'],
      s5: ['5. Borders', [['c-amber', 'Alarms', 'Alarm raised, Flood detected', 'operators speak here'], ['c-amber', 'Diagnostics', 'Case opened … Case closed', 'engineers speak here'], ['c-amber', 'Compliance', 'Deadline set, Report sent', 'the auditor speaks here']], 'The speaker changes twice, and with the speaker the words change. These are your first candidates for bounded contexts.']
    }
  });

  const chain = {
    w: 480, h: 250, title: 'The pattern on the wall',
    svg: box('a', 10, 30, 80, 60, 'c-violet', 'Person') + arrow(90, 60, 112, 60) + box('c', 114, 30, 100, 60, 'c-blue', 'Command', 'please do') + arrow(214, 60, 236, 60) +
      box('g', 238, 30, 110, 60, 'c-blue', 'Aggregate', 'yes or no') + arrow(348, 60, 370, 60) + box('e', 372, 30, 98, 60, 'c-amber', 'Event', 'it happened') +
      box('p', 238, 160, 232, 60, 'c-green', 'Policy', 'whenever this happens, do that') + arrow(421, 90, 421, 158) + `<path class="fa" d="M238 190 H164 V94" fill="none" marker-end="url(#@ah)"/>` + T(88, 186, 'the next command', { cls: 'fsm' }),
    parts: {
      a: ['Person', 'Somebody with a role: engineer, operator, auditor.'], c: ['Command', '“Close the case.” It can be refused.'],
      g: ['Aggregate', 'It decides if the command is allowed. On the wall it appears late: you group the commands that need the same rules.'],
      e: ['Event', '“Case closed.” It has happened. Nobody can refuse it.'], p: ['Policy', '“Whenever a case is closed, start the deadline for the report.” Listen for “whenever” and “then”.']
    },
    caption: 'Almost every story on the wall repeats this pattern. Tap a part.'
  };

  DDD.registerPattern({
    id: 'event-storming', section: 'strategic', kind: 'lesson', category: 'Discovery', minutes: 20,
    name: 'Event storming',
    tagline: 'A wall, sticky notes and the right people. Find the story, the gaps and the borders of a domain in one afternoon.',
    lesson: {
      why: `<p>The team wrote 60 pages of requirements for the investigations. All departments signed them. On the first day of use, an engineer asks: “And where do I click if nobody finds the cause?” It wasn’t in the document. Each department had checked its own chapter, and the question belonged to nobody.</p>
<p><b>Event storming</b>, invented by Alberto Brandolini, puts the whole story on one wall, with everybody in front of it. Gaps become visible, because there is an empty place.</p>`,
      before: ['context-map'],
      concepts: [
        {
          title: 'Start with what happened',
          picture: '<p>Ask your grandparents about “the family structure”, and you get a shrug. Ask “what happened that summer?”, and you will listen all evening.</p>',
          guide: {
            see: 'Eight notes that people have written.',
            play: ['Decide: is it a <b>domain event</b>?', 'Rewrite the wrong ones in your head, so that they become events.'],
            keep: 'Two tests: is it in the past tense? Would an expert care?'
          },
          see: { widget: 'esIsEvent' },
          name: `<p>A <dfn>domain event</dfn> is something that happened in the domain and that experts care about. It gets an orange note and a verb in the past tense: <b>Case closed</b>.</p>
<p>Why events and not things? If you ask about things, everybody describes their own table. If you ask what <b>happened</b>, people from different departments tell the same story, and correct each other.</p>`
        },
        {
          title: 'From chaos to borders',
          picture: '<p>When you do a jigsaw puzzle, you first turn all the pieces over. It looks worse than before, and it is progress.</p>',
          guide: {
            see: 'The same wall in five states, during one afternoon.',
            play: ['Go through the steps in order and read what people do.', 'Stop at <b>3. Question</b>. What would have happened to these questions in a normal meeting?', 'In step 5, look at who is speaking.'],
            keep: 'The most valuable results are the pink notes and the places where the speaker changes.'
          },
          see: { widget: 'esWall' },
          name: `<p>A pink note is a <dfn>hot spot</dfn>: a question, a conflict or a risk. Don’t let anybody explain it away. An event after which something new begins is called a <dfn>pivotal event</dfn>, for example “Case closed”. Borders are often near it.</p>
<p>The colors are a convention. What matters is that everybody in the room uses the same ones.</p>`
        },
        {
          title: 'What stands behind an event',
          picture: '<p>The window is broken: an event. Before it somebody threw a ball. After it comes a rule of the house: “whoever breaks it pays for it”.</p>',
          see: { figure: chain },
          name: `<p>Read the chain aloud: “The engineer closes the case. The case checks if that is allowed. Case closed. Whenever a case is closed, the deadline for the report starts.” An expert can follow this sentence, and it already contains the design.</p>
<p>A rule of the form “whenever … then …” is a <dfn>policy</dfn>. Don’t ask about it with “is it automated?”. Ask: “Does it <b>always</b> happen? Really always?”</p>`
        },
        {
          title: 'From the wall to the code',
          picture: '<p>A sketch on a napkin isn’t a house. But a builder who was at the table understands the plan better.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>On the wall</th><th>Often becomes</th><th>Be careful</th></tr></thead><tbody>
<tr><td data-label="On the wall">orange: Case closed</td><td data-label="Often becomes">a record <code>CaseClosed</code></td><td data-label="Be careful">Not every orange note is needed in code.</td></tr>
<tr><td data-label="On the wall">blue: Close with a verdict</td><td data-label="Often becomes">a method <code>CloseWithVerdict</code></td><td data-label="Be careful">Keep the words of the experts.</td></tr>
<tr><td data-label="On the wall">green: Whenever closed …</td><td data-label="Often becomes">a handler for the event</td><td data-label="Be careful">Some policies are people with a checklist, and that is fine.</td></tr>
<tr><td data-label="On the wall">a change of the speaker</td><td data-label="Often becomes">a border between contexts</td><td data-label="Be careful">It is a candidate. Check it with the signs you know.</td></tr>
<tr><td data-label="On the wall">pink: Can it be opened again?</td><td data-label="Often becomes">a question for tomorrow</td><td data-label="Be careful">Write a name next to it, or nobody will answer.</td></tr>
</tbody></table></div>` },
          name: `<p>The notes are not the result. The result is that ten people now have <b>the same picture</b> in their heads. Take a photo, write down the hot spots, and begin with the part that surprised everybody.</p>
<p>And don’t confuse it with <b>event sourcing</b>. That is a way to store data. You can do an event storming and then use simple tables.</p>`
        }
      ],
      critical: `<p>Industries with high risks have used structured workshops for a long time. In a <b>HAZOP</b> study, experts from several disciplines go through a plant step by step and ask at each point: “What if there is no flow? Too much? In the wrong direction?” Event storming shares the idea of bringing different people to one picture.</p>
<p>You can borrow the questions: go along the wall and ask at each event “what if it is late, missing, or comes twice?”. <b>The limit:</b> that doesn’t make the workshop a safety analysis. HAZOP has a defined method, a trained leader and records that others can check. Event storming has none of these, and must not replace it.</p>`,
      dev: [
        'Invite people who know the answers <b>and</b> people who have the questions. Six to ten are enough for one part of a system.',
        'You need a long wall and more paper than you think. Online boards work too, with smaller groups.',
        'Say at the start: “There are no wrong notes. We will throw many away.”',
        'If a discussion takes longer than a few minutes, write a pink note and go on.',
        'Try it alone first: write down the events of your last vacation. You will notice how the story creates its own order.'
      ],
      code: `// What the wall said, in C#. The names are the notes.
public sealed record CaseClosed(string CaseId, DateTimeOffset At);          // orange
public sealed record ReportDeadlineSet(string CaseId, DateTimeOffset Due);  // orange

// Green: "Whenever a case is closed, the report is due 30 days later."
public static class ReportPolicy
{
    private static readonly TimeSpan TimeForReport = TimeSpan.FromDays(30);

    public static ReportDeadlineSet When(CaseClosed closed) =>
        new(closed.CaseId, closed.At + TimeForReport);
}`,
      codeNote: 'A policy can be a pure function: one event in, one decision out. The 30 days are an example and not a real regulation.',
      myths: [
        ['“Event storming is a technique for developers.”', 'If only developers stand at the wall, you get a drawing of the old system.'],
        ['“It leads to event sourcing.”', 'It leads to understanding. How you store the data is a separate decision.'],
        ['“We need a perfect wall.”', 'You need a wall on which the gaps are visible.'],
        ['“Every note becomes a class.”', 'Many notes only help you to understand. That is a full success for a piece of paper.']
      ],
      keep: [
        'Ask “what happened?”, in the past tense, with everybody at one wall.',
        'Pink notes are the treasure. Don’t explain them away.',
        'Person, command, aggregate, event, policy: this pattern tells almost every story.',
        'Where the speaker and the words change, look for a border.'
      ],
      next: 'large-scale-structure'
    },
    quiz: [
      { q: 'Which note is a well-written domain event?', options: ['Close case', 'Hypothesis rejected', 'Investigation', 'Row saved'], answer: 1, explain: 'It is in the past tense, and an expert cares about it. The others are a command, a topic and a technical detail.' },
      { q: 'A heated discussion begins about one detail. What does the person who leads the workshop do?', options: ['Write a hot spot and go on', 'Stop until everybody agrees', 'Decide it alone, so that the group can go on', 'Remove the event until everybody agrees'], answer: 0, explain: 'The question must not be lost, and it must not stop the story either.' },
      { q: '“Whenever a case is closed, the deadline starts.” What is this on the wall?', options: ['A command', 'An aggregate', 'A policy', 'A person'], answer: 2, explain: 'A policy reacts to an event and causes the next step. Listen for “whenever … then”.' },
      { q: 'Where on the wall do you look for a border between contexts?', options: ['Where the most notes hang close together', 'Exactly in the middle', 'At every command', 'Where the speaker and the words change'], answer: 3, explain: 'Other people with other words suggest another model. It is a candidate that you check later.' },
      { q: 'How is event storming related to event sourcing?', options: ['They are two names for one thing', 'One is a workshop, the other a way to store data', 'You can only do the second after you have done the first', 'Event sourcing is the online version'], answer: 1, explain: 'They share the word “event”. You can do either one without the other.' }
    ]
  });
})();
