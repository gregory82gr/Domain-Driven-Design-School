/* The C# project: NEXUS-1 diagnostics. Sprints 1 to 3: a safety net, value objects, an aggregate. */
(function () {
  const { cls, line, note, G } = DDD.uk;
  const base = { section: 'labs', category: 'Project' };
  const S = (n, slug, extra) => Object.assign({ proj: 'nexus', n, prefix: 'Nexus', folder: `labs/01-nexus/sprint-${n}-${slug}` }, extra);

  /* ================= Project page ================= */
  const before =
    G('callers', cls('callers', 20, 20, 200, 'Three callers', ['Root Cause screen', 'Incident Analysis screen', 'nightly import'], null, { c: 'c-amber' })) + line(220, 60, 290, 60) +
    G('old', cls('old', 290, 20, 200, 'NexusConsole', ['Cases: public, static', 'Audit: public, static'], null, { stereo: 'static class', c: 'c-rose' })) +
    G('note', note('note', 20, 128, 470, 'Start: every caller can change everything, and each one\nhas to remember the rules.')) +
    G('desk', cls('desk', 20, 210, 200, 'DiagnosticsDesk', null, ['CloseCase()', 'finds, asks, writes the log'], { c: 'c-blue' })) + line(220, 245, 290, 245) +
    G('case', cls('case', 290, 210, 200, 'RootCauseCase', null, ['AddEvidence()', 'Score() Reject()', 'CloseWithVerdict()'], { stereo: 'aggregate root', c: 'c-green' })) +
    G('values', cls('values', 290, 340, 200, 'Value objects', ['SignalTag, TimeWindow', 'ConfidenceScore, Verdict'], null, { c: 'c-violet' })) + line(390, 306, 390, 340) +
    G('note2', note('note2', 20, 320, 240, 'After sprint 3: callers ask,\nand the case decides.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'lab-nexus', kind: 'labproject', name: 'NEXUS-1: the project',
    tagline: 'Eight sprints: from a static class that anybody can change to separate contexts that work together and lose nothing.',
    project: {
      story: `<p>NEXUS-1 is a demonstrator of a power plant console. When alarms arrive in a flood, engineers open an investigation: they collect evidence, score possible causes, rule some of them out and sign a verdict.</p>
<p>The part that supports them is one static class, <code>NexusConsole</code>, with about 70 lines. Two screens and a nightly import use it. It has never crashed. It has also closed cases without evidence, ranked a 7% cause above a 66% one, and lost the reasons why causes were ruled out.</p>
<p>It is a teaching system. It monitors and explains, it protects nothing, and all its data is invented.</p>`,
      cast: [
        ['Ioanna, diagnosis engineer', 'Knows how an investigation works. Her words become your class names.'],
        ['Petros, runs the nightly import', 'His program must keep working after every sprint.'],
        ['Danai, audits the investigations', 'Asks who decided what, when, and on what evidence.'],
        ['You', 'A C# developer who has read the lessons and doesn\u2019t trust static state.']
      ],
      start: `<p>One file, one static class, public dictionaries. Nine tests describe what it does today. Four of them have names that begin with <code>Known_bug</code>: they pin down behavior that everybody knows is wrong. You will turn them around one by one, on purpose and at the right moment.</p>`,
      figure: { title: 'The first three sprints', w: 510, h: 420, svg: before, parts: {
        callers: ['Three callers', 'They keep calling NexusConsole during the whole project. You change what is behind it.'],
        old: ['NexusConsole', 'Where you start. After sprint 1 it is only a thin front that passes calls on.'],
        desk: ['DiagnosticsDesk', 'Born in sprint 1. After sprint 3 it decides nothing. It finds the case, asks it, and writes the audit line.'],
        case: ['RootCauseCase', 'Born in sprint 3. All the rules of an investigation are here.'],
        values: ['Value objects', 'Born in sprint 2, except for Verdict, which comes with the case in sprint 3.']
      } },
      howto: `<ol>
<li>Read the ticket in <b>Brief</b> and get the code.</li>
<li>Run both test projects before you change anything. One is green, the other is red.</li>
<li>Work in small steps and run <code>Nexus.Tests</code> after each one.</li>
<li>You are done when both are green and you can explain every decision on the Reflect tab.</li>
</ol>
<p>The first three sprints build the heart of the model. Sprints 4 to 6 add events, a database and borders. The last two connect the contexts. You can stop after each sprint and have something complete.</p>`,
      shock: `<ul>
<li><b>Sprint 1:</b> you write tests for behavior that is wrong, and you must not repair it yet.</li>
<li><b>Sprint 2:</b> four lines of validation, and suddenly you have to decide what a number <em>means</em>.</li>
<li><b>Sprint 3:</b> some tests fail because they were right about the old world. You have to decide which ones to change.</li>
<li><b>Sprint 4:</b> 47 alarms arrive, and the most difficult part is <em>not</em> to name a cause.</li>
<li><b>Sprint 5:</b> two people do everything right, and the result is still wrong.</li>
<li><b>Sprint 6:</b> no rule changes, and yet it is the largest change of all.</li>
<li><b>Sprint 7:</b> you pull the plug in the worst millisecond, on purpose.</li>
<li><b>Sprint 8:</b> the most important event is the one that nobody sends.</li>
</ul>`
    }
  }));

  /* ================= Sprint 1 ================= */
  const s1 =
    G('screens', cls('screens', 20, 20, 180, 'Screens and import', null, null, { c: 'c-amber' })) + line(200, 34, 260, 34) +
    G('facade', cls('facade', 260, 20, 230, 'NexusConsole', null, ['the old methods, unchanged'], { stereo: 'static, thin', c: 'c-neutral' })) + line(375, 84, 375, 130) +
    G('desk', cls('desk', 230, 130, 260, 'DiagnosticsDesk', ['-_cases, -_audit', '+Audit : IReadOnlyList'], ['+OpenCase() +CloseCase() ...'], { c: 'c-green' })) +
    G('clock', cls('clock', 20, 130, 160, 'IClock', ['+UtcNow'], null, { stereo: 'interface', c: 'c-violet' })) + line(230, 170, 180, 170, { dash: true }) +
    G('real', cls('real', 20, 250, 160, 'SystemClock', null, null)) + line(100, 250, 100, 194, { end: 'tri', dash: true }) +
    G('note', note('note', 230, 250, 260, 'In a test, a clock that stands still:\nnew DiagnosticsDesk(fixedClock)'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'nexus-1', kind: 'sprint', name: 'Sprint 1: A net before the trapeze',
    tagline: 'Make the code testable without changing what it does, not even its bugs.',
    sprint: S(1, 'safety-net', {
      difficulty: 3, hours: '1\u20132 hours', practices: ['two-truths'],
      brief: {
        id: 'NX-101', from: 'Petros, nightly import',
        subject: 'Please change nothing (that I can see)',
        body: `<p>I heard that you want to clean up <code>NexusConsole</code>. My import calls it every night at two. The last time somebody \u201Conly tidied up a little\u201D, I spent a morning looking for 200 lost cases.</p>
<p>So before you improve anything, make sure you would notice if you broke it. And please find a way to test it without waiting for the clock. A test that writes the time into the audit trail fails every second time.</p>`,
        acceptance: [
          'There is a class DiagnosticsDesk that works without static data. Two desks share nothing.',
          'The desk gets its time from an IClock, so a test can decide what time it is.',
          'The audit trail can be read, but not changed from outside.',
          'NexusConsole still has all its methods, and gives the same answers as before.',
          'Behavior is unchanged, including the known bugs.'
        ],
        constraints: ['Don\u2019t repair any bug in this sprint. If structure and behavior change together, nobody can tell which change caused what.', 'No new packages.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/NexusConsole.cs',
        intro: '<p>Read the class once from top to bottom. For each method ask: \u201CWhat would I have to do to test this?\u201D</p>',
        smells: [
          { t: 'Static data that everybody shares', find: ['public static Dictionary<string, CaseRow> Cases', 'public static List<string> Audit'], html: '<p>All tests, screens and jobs use the same dictionary. A test has to call <code>Reset()</code> first, and two tests can\u2019t run at the same time.</p>' },
          { t: 'A clock that you can\u2019t stop', find: ['DateTimeOffset.UtcNow'], html: '<p>The time comes from the computer. A test can\u2019t say what the audit line should be, so it can only check how the line ends.</p>' },
          { t: 'A number with two meanings', find: ['// score: 0.66', 'decimal score)'], html: '<p>A comment explains that there are two scales. A comment stops nobody. Leave it for now; it is the subject of sprint 2.</p>' },
          { t: 'A rule in a comment', find: ['// The Root Cause screen checks'], html: '<p>The rule exists, but in another program. This class would close any case for anybody. That is sprint 3.</p>' }
        ],
        questions: [
          ['Why write a test for something that is wrong?', '<p>Because the test doesn\u2019t say \u201Cthis is right\u201D. It says \u201Cthis is how it is\u201D. If the behavior changes by accident, you want to know. When you change it on purpose, you change the test in the same step, and everybody can see the decision.</p>'],
          ['Is a characterization test the same as a specification?', '<p>No, and they are easy to confuse because both are green tests. A specification says what an expert <b>wants</b>. A characterization test records what the code <b>does</b>. The names in the project keep them apart: <code>Known_bug_\u2026</code> never pretends to be a wish.</p>']
        ]
      },
      design: {
        intro: '<p>Move the data into an object, and pass the clock in. The old static class stays as a thin front, so that no caller has to change.</p>',
        figures: [{ title: 'The old front, a new inside', w: 510, h: 320, svg: s1, parts: {
          screens: ['Screens and import', 'They don\u2019t notice anything.'],
          facade: ['NexusConsole', 'Every method is one line that calls the desk. It is still static, but it contains no logic.'],
          desk: ['DiagnosticsDesk', 'The same code as before, bugs included, with private data. You can create as many as you like.'],
          clock: ['IClock', 'One property. It is the smallest interface that solves the problem.'],
          real: ['SystemClock', 'The real time, for the real program.'],
          note: ['In a test', 'The test decides what time it is, so it can check the complete audit line.'] } }],
        decisions: [
          ['Keep NexusConsole or replace all calls?', '<p>We keep it. Changing the callers at the same time would make the step bigger and riskier, and Petros would have to install something. The front can go when nobody calls it any more.</p>'],
          ['Our own IClock or TimeProvider?', '<p>.NET has <code>TimeProvider</code> since version 8, and in a real project it is a good choice. Here a small interface shows the idea better: the model asks for the time, and somebody else decides where it comes from.</p>'],
          ['Is this DDD?', '<p>No. It is plain object-oriented design: hide the data, pass in what you depend on. DDD begins in the next sprint, when we ask what the values mean. But without this step, there would be no safe place to begin. <a href="#/why">OOD and DDD, side by side</a>.</p>']
        ],
        hints: [
          '<p>Copy the class, call it <code>DiagnosticsDesk</code>, and remove the word <code>static</code> everywhere. Then repair what the compiler complains about.</p>',
          '<p>With a primary constructor you write <code>public sealed class DiagnosticsDesk(IClock clock)</code> and use <code>clock.UtcNow</code> in the methods.</p>',
          '<p>For the audit trail: <code>public IReadOnlyList&lt;string&gt; Audit =&gt; _audit.AsReadOnly();</code>. If you return <code>_audit</code> itself, one test will show you why that is not enough.</p>'
        ]
      },
      refactor: {
        intro: '<p>Six small steps. After each one the program works.</p>',
        steps: [
          'Add <code>IClock</code> and <code>SystemClock</code>.',
          'Copy <code>NexusConsole</code> to <code>DiagnosticsDesk</code> and make it an ordinary class with a clock.',
          'Make its data private and give the audit trail a read-only view.',
          'Put the repeated line for the audit trail into one private method, <code>Log</code>.',
          'Let every method of <code>NexusConsole</code> call a desk. Its data disappears.',
          'Run both test projects.'
        ],
        mistakes: [
          'Repairing the percentage bug \u201Cwhile I\u2019m here\u201D. A test called <code>Known_bug_\u2026</code> turns red, and now you don\u2019t know if your move was safe.',
          'Returning <code>_audit</code> as <code>IReadOnlyList</code>. It looks closed, but the caller can cast it back to a <code>List</code>.',
          'Reading the clock once in the constructor. Then all audit lines have the same time.'
        ],
        first: ['DiagnosticsDesk.cs', 'Clock.cs', 'NexusConsole.cs'].map(f => 'Nexus.Diagnostics/' + f)
      },
      tests: {
        intro: '<p>The spec asks five things. Only the first two are about the clock.</p>',
        run: '<p>At first <code>Nexus.Spec</code> doesn\u2019t even compile, because <code>IClock</code> and <code>DiagnosticsDesk</code> don\u2019t exist yet. That is a red test too.</p>',
        challenge: '<p>Write a test for something that no test covers yet: what happens today when you open a case whose id already exists? First guess, then run it. Give the test a name that says whether you like the answer.</p>'
      },
      reflect: {
        questions: [
          ['The desk has the same bugs as before. What did you gain?', '<p>You can create one in a single line, stop its clock and look at everything it does. From now on every change is cheap to check. This is what makes the next two sprints safe.</p>'],
          ['Which words in this class would Ioanna, the engineer, recognize?', '<p>Evidence, hypothesis, verdict. She wouldn\u2019t recognize <code>CaseRow</code>. A row is something in a table, and she has never investigated a row.</p>']
        ],
        review: [
          { code: 'public DateTimeOffset Now = DateTimeOffset.UtcNow;', comment: '<p>A public field that a test can set? It works, but it is the time at which the object was created, and any caller can change it. Pass a clock in instead.</p>' },
          { code: 'public IReadOnlyList<string> Audit => _audit;', comment: '<p><code>((List&lt;string&gt;)desk.Audit).Clear()</code> compiles and empties the audit trail. Add <code>AsReadOnly()</code>.</p>' }
        ],
        rubric: [
          '<code>Nexus.Tests</code> and <code>Nexus.Spec</code> are green.',
          'No known bug was repaired.',
          'There is no static data except the one desk behind <code>NexusConsole</code>.',
          'I can explain the difference between a characterization test and a specification.'
        ],
        next: '<p>The net is there. In <a href="#/labs/nexus-2">sprint 2</a> the values get a meaning, and two known bugs disappear.</p>'
      }
    })
  }));

  /* ================= Sprint 2 ================= */
  const s2 =
    G('desk', cls('desk', 20, 20, 210, 'DiagnosticsDesk', null, ['+AddEvidence(id, tag, ...)', '+ScoreHypothesis(..., 0.66)', '+ImportScore(..., 66)'], { c: 'c-blue' })) +
    G('evidence', cls('evidence', 290, 20, 200, 'Evidence', ['+Tag', '+Window', '+Note'], null, { stereo: 'value object', c: 'c-violet' })) + line(230, 60, 290, 60) +
    G('tag', cls('tag', 290, 150, 200, 'SignalTag', ['+Value'], ['_Parse(text)'], { stereo: 'value object', c: 'c-green' })) + line(360, 116, 360, 150) +
    G('window', cls('window', 290, 260, 200, 'TimeWindow', ['+Start, +End'], ['+Contains(moment)'], { stereo: 'value object', c: 'c-green' })) + line(470, 116, 500, 116, { end: 'none' }) + line(500, 116, 500, 295, { end: 'none' }) + line(500, 295, 490, 295) +
    G('score', cls('score', 20, 150, 210, 'ConfidenceScore', ['+Value: 0 to 1'], ['_FromPercent(66)'], { stereo: 'value object', c: 'c-green' })) + line(125, 104, 125, 150) +
    G('note', note('note', 20, 265, 240, 'Strings and decimals come in at\nthe desk and go no further.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'nexus-2', kind: 'sprint', name: 'Sprint 2: Values that mean something',
    tagline: 'Replace strings, decimals and pairs of dates with types that can\u2019t be wrong.',
    sprint: S(2, 'value-objects', {
      difficulty: 4, hours: '2\u20133 hours', practices: ['value-objects'],
      brief: {
        id: 'NX-114', from: 'Ioanna, diagnosis engineer',
        subject: 'Why is a 7% cause at the top?',
        body: `<p>This morning the screen said that the top cause was RCP-1B. I know that it has 7%. The valve has 66%. Somebody told me that \u201Cthe numbers come from two places\u201D. I don\u2019t care where they come from. I want to trust the first line.</p>
<p>And one more thing: the same signal is listed twice as evidence, once in capitals and once in small letters with a space in front. That looks like two pieces of evidence, and it is one.</p>`,
        acceptance: [
          'A confidence score is always between 0 and 1. Percentages come in through a method that says so.',
          'A signal tag is trimmed, in capitals, and has at least two parts separated by dots. Anything else is refused.',
          'A time window ends after it starts.',
          'The same evidence counts once.',
          'Bad input changes nothing, and leaves no line in the audit trail.'
        ],
        constraints: ['The nightly import may call one new method, ImportScore, for percentages. All other methods keep their shape.', 'Don\u2019t add rules about cases yet. A case can still be closed without evidence.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/DiagnosticsDesk.cs',
        intro: '<p>Look for every value whose <b>meaning</b> is only in a comment, in a name, or in somebody\u2019s head.</p>',
        smells: [
          { t: 'One decimal, two scales', find: ['// score: 0.66 from', 'decimal score) =>'], html: '<p>7 is bigger than 0.66. The dictionary sorts them correctly, and the result is wrong. The code can\u2019t notice, because for it both are just numbers.</p>' },
          { t: 'A tag that can be any text', find: ['string tag, DateTimeOffset from'], html: '<p>An empty text, a sentence, or the same tag in two spellings: everything is accepted.</p>' },
          { t: 'Two dates that belong together', find: ['DateTimeOffset From, DateTimeOffset To'], html: '<p>Nobody checks that the end comes after the start. If you ever need the length, every caller will calculate it again.</p>' },
          { t: 'A tuple instead of a name', find: ['public List<(string Tag'], html: '<p>Engineers call this <b>evidence</b>. In the code it is a group of four values without a name.</p>' }
        ],
        questions: [
          ['Is 0.66 a probability?', '<p>No. It is a score that puts candidates in order, and nobody has checked how often 66% is right. If you call the type <code>Probability</code>, you promise something that nobody has measured. The name <code>ConfidenceScore</code> is honest.</p>'],
          ['Should SignalTag check that the signal exists?', '<p>No. The tag checks its <b>form</b>, which never changes. Whether the signal exists is a question for the component register, and tomorrow the answer can be different. Well formed is not the same as real.</p>'],
          ['Why not write a method IsValidTag(string)?', '<p>Then every caller has to remember to call it, and after the call you still have a string. A type remembers for you that the check was done.</p>']
        ]
      },
      design: {
        intro: '<p>The desk still accepts strings and decimals, because its callers send them. In the first line it turns them into values with a meaning, and from there on only these exist.</p>',
        figures: [{ title: 'Simple types stop at the desk', w: 510, h: 350, svg: s2, parts: {
          desk: ['DiagnosticsDesk', 'The border. <code>ScoreHypothesis</code> takes 0 to 1, <code>ImportScore</code> takes percent. Two scales, two names.'],
          evidence: ['Evidence', 'A tag, a window and a note. It is a value: the same content is the same evidence.'],
          tag: ['SignalTag', 'A class record with a private constructor. The only way to get one is <code>Parse</code>.'],
          window: ['TimeWindow', 'Start and end as one thing that knows its length and what lies inside.'],
          score: ['ConfidenceScore', 'A small struct. Its default is 0, and 0 is a valid score.'],
          note: ['The border', 'After this line nobody has to check anything again.'] } }],
        decisions: [
          ['Class or struct?', '<p>Ask what the <b>default</b> means. <code>default(ConfidenceScore)</code> is 0, a valid score, so a struct is fine. <code>default(SignalTag)</code> would be a tag without text, and a struct can\u2019t prevent it. So the tag is a class.</p>'],
          ['Why get and not init?', '<p>With <code>init</code>, the line <code>window with { End = earlier }</code> compiles and skips the constructor. With <code>get</code> it doesn\u2019t compile.</p>'],
          ['Accept 66 and convert it silently?', '<p>Tempting, and wrong. What is 1? One percent, or certainty? A program that guesses the meaning is wrong in silence. We ask the caller to say it: <code>FromPercent</code>.</p>'],
          ['Throw, or return a result?', '<p>Here we throw <code>ArgumentException</code>, because a wrong tag from a program is a mistake in that program. If people type tags into a form, you would add a <code>TryParse</code> to show a friendly message.</p>']
        ],
        hints: [
          '<p>Start with <code>ConfidenceScore</code>. It is the smallest, and it repairs the bug that Ioanna sees.</p>',
          '<p>For the tag, first clean the text, then check it. A pattern for the form: <code>\\A[A-Z0-9-]+(\\.[A-Z0-9-]+)+\\z</code>.</p>',
          '<p>When <code>Evidence</code> is a record made of value objects, <code>list.Contains(evidence)</code> does what you want without another line of code.</p>'
        ]
      },
      refactor: {
        intro: '<p>One type at a time. Write it, use it, run the tests.</p>',
        steps: [
          'Write <code>ConfidenceScore</code> and use it in <code>Scores</code>. Add <code>ImportScore</code> to the desk and to <code>NexusConsole</code>.',
          'The test <code>Known_bug_a_percentage_\u2026</code> is red now. Rewrite it so that it says what is right. This is a decision, not an accident.',
          'Write <code>SignalTag</code> and <code>TimeWindow</code>.',
          'Write <code>Evidence</code> and replace the tuple.',
          'Ignore evidence that the case already has, and rewrite the second <code>Known_bug</code> test.',
          'Check that a wrong call leaves the case and the audit trail as they were.'
        ],
        mistakes: [
          'Checking after changing: the evidence is already in the list when the window throws.',
          'A public constructor next to <code>Parse</code>. Now there are two doors, and only one has a guard.',
          'An implicit conversion from <code>decimal</code> to <code>ConfidenceScore</code>. It saves a few letters and brings the old bug back.',
          '<code>$</code> at the end of a pattern in .NET also accepts a line break. Use <code>\\z</code>.'
        ],
        first: ['ConfidenceScore.cs', 'SignalTag.cs', 'TimeWindow.cs', 'Evidence.cs', 'DiagnosticsDesk.cs'].map(f => 'Nexus.Diagnostics/' + f)
      },
      tests: {
        intro: '<p>Most of these tests need no case, no desk and no clock. That is a good sign: a value object can be tested on its own.</p>',
        run: '<p>Two tests in <code>Nexus.Tests</code> describe bugs that you repair in this sprint. They <b>have to</b> turn red. Rewrite them, and give them a name that says what is right now. All the others stay as they are.</p>',
        challenge: '<p>Add <code>bool Overlaps(TimeWindow other)</code> to <code>TimeWindow</code>, and write the test first. Before you begin, ask Ioanna\u2019s question: if one window ends at 17:12:14 and the next one starts at exactly 17:12:14, do they overlap?</p>'
      },
      reflect: {
        questions: [
          ['Which lines of the desk disappeared?', '<p>Hardly any. The desk got a little longer. What disappeared is a worry: nobody has to ask again if a score is on the right scale.</p>'],
          ['Is Evidence really a value object? It sounds important.', '<p>Importance is not the question. If two pieces of evidence have the same tag, the same window and the same note, does anybody care which is which? In our case no. If the lab gave every sample a number, and the number mattered, it would be an entity.</p>'],
          ['Where does object-oriented design end and DDD begin in this sprint?', '<p>A private constructor and a method <code>Parse</code> are OOD. Deciding that there are two scales, that a score is not a probability, and that evidence is counted by its content: that is DDD. You learned it from Ioanna, not from the compiler.</p>']
        ],
        review: [
          { code: 'public record struct SignalTag(string Value);', comment: '<p>Three problems in one line. Anybody can create an empty tag, <code>default</code> has no text at all, and without <code>readonly</code> the value can even be changed.</p>' },
          { code: 'if (score > 1) score = score / 100;', comment: '<p>It repairs 66, and it turns 1 percent into certainty. If the meaning is unclear, ask the caller. Don\u2019t guess.</p>' }
        ],
        rubric: [
          'Both test projects are green, and I rewrote exactly two old tests.',
          'After the first lines of the desk, there is no string that is a tag and no decimal that is a score.',
          'No value object can be changed, not even with <code>with</code>.',
          'I can explain why <code>SignalTag</code> is a class and <code>ConfidenceScore</code> is a struct.',
          'I can explain the difference between well formed and real.'
        ],
        next: '<p>Every value is right now. The <b>story</b> can still be wrong: a case can close without evidence. That is <a href="#/labs/nexus-3">sprint 3</a>.</p>'
      }
    })
  }));

  /* ================= Sprint 3 ================= */
  const s3 =
    G('desk', cls('desk', 20, 20, 180, 'DiagnosticsDesk', null, ['find the case', 'ask the case', 'write the log'], { stereo: 'application', c: 'c-blue' })) + line(200, 60, 260, 60) +
    G('case', cls('case', 260, 20, 230, 'RootCauseCase', ['+UnitId  +Status  +Verdict'], ['+AddEvidence()', '+Score()', '+Reject(cause, reason)', '+CloseWithVerdict()'], { stereo: 'aggregate root', c: 'c-green' })) +
    G('hyp', cls('hyp', 260, 222, 230, 'Hypothesis', ['+Cause +Confidence', '+RejectedBecause'], ['~Rescore()', '~Reject()'], { stereo: 'entity', c: 'c-violet' })) + line(375, 156, 375, 222, { start: 'fdia' }) +
    G('verdict', cls('verdict', 20, 150, 180, 'Verdict', ['+Cause', '+Confidence', '+IssuedBy, +IssuedAt'], null, { stereo: 'value object', c: 'c-green' })) + line(260, 145, 230, 145, { end: 'none' }) + line(230, 145, 230, 200, { end: 'none' }) + line(230, 200, 200, 200) +
    G('evidence', cls('evidence', 20, 280, 180, 'Evidence', null, null, { stereo: 'value object', c: 'c-green' })) + line(260, 150, 240, 150, { end: 'none' }) + line(240, 150, 240, 300, { end: 'none' }) + line(240, 300, 200, 300) +
    G('note', note('note', 20, 362, 470, 'Members in italics are internal: only the case calls them.\nOther projects can read a hypothesis but not change it.'));

  DDD.registerPattern(Object.assign({}, base, {
    id: 'nexus-3', kind: 'sprint', name: 'Sprint 3: A case that guards itself',
    tagline: 'Move the rules of an investigation from the callers into the aggregate RootCauseCase.',
    sprint: S(3, 'aggregate', {
      difficulty: 6, hours: '3\u20134 hours', practices: ['root-cause-case', 'value-objects'],
      brief: {
        id: 'NX-127', from: 'Danai, audit',
        subject: 'Forty verdicts without evidence',
        body: `<p>In my last review I found 40 closed cases without a single piece of evidence. The screen doesn\u2019t allow that, I tried. It turns out that the nightly import closes old cases directly.</p>
<p>I also found a case with two verdicts, one after the other. And when a cause was ruled out, there is no trace of it, although the engineer typed in a reason. For me the reason is the most interesting part.</p>
<p>Please make this impossible. Not forbidden. Impossible.</p>`,
        acceptance: [
          'A case closes only with evidence, with a signature, and with a verdict that is one of its hypotheses and was not rejected.',
          'A closed case doesn\u2019t change: no evidence, no scores, no second verdict.',
          'A rejected hypothesis stays in the case with its reason, and doesn\u2019t come back with a new score.',
          'The verdict remembers the score at the moment of closing, who signed it and when.',
          'No code outside the model can go around these rules.',
          'The same case id can\u2019t be opened twice, and a refused request leaves no line in the audit trail.'
        ],
        constraints: ['The methods of NexusConsole keep their shape. Petros\u2019s import still compiles, and gets a clear error when it breaks a rule.', 'The model knows nothing about the clock, the audit trail or the screens.']
      },
      diagnose: {
        file: 'Nexus.Diagnostics/DiagnosticsDesk.cs',
        intro: '<p>The values are right now. Look for <b>decisions</b>: who decides if something is allowed?</p>',
        smells: [
          { t: 'The rule is still a comment', find: ['// The Root Cause screen checks'], html: '<p>One caller knows the rule. The import never heard of it. This comment explains exactly how 40 cases were closed.</p>' },
          { t: 'Two fields that must agree', find: ['_cases[id].Verdict = verdict;', '_cases[id].Status = "Closed";'], html: '<p>Verdict and status are set one after the other. Forget one line, and a case is closed without a verdict or open with one.</p>' },
          { t: 'Rejecting means deleting', find: ['Scores.Remove(cause)', 'string reason)'], html: '<p>The method asks for a reason and throws it away. The history is lost, and the cause can come back tomorrow with a new score.</p>' },
          { t: 'A row, not a case', find: ['public class CaseRow'], html: '<p>Public fields, no behavior, and a name from a table. This is an <b>anemic model</b>: the data is here, and the rules are somewhere else.</p>' }
        ],
        questions: [
          ['Which rules need more than one object to be checked?', '<p>\u201CNo verdict without evidence\u201D needs the verdict and the evidence. \u201CThe verdict is one of the hypotheses\u201D needs the verdict and the hypotheses. That is why these three belong inside one border.</p>'],
          ['\u201CThe same id can\u2019t be opened twice.\u201D Is this a rule of the case?', '<p>No. A case would have to know all other cases. It is a rule of the collection, so the desk checks it. With a database, a unique key makes it certain, because two desks could ask at the same moment.</p>'],
          ['Is the leading hypothesis the verdict?', '<p>No. The leading hypothesis is calculated and can change every minute. The verdict is a decision that a person has signed. A program must never turn one into the other by itself.</p>']
        ]
      },
      design: {
        intro: '<p>One class owns the evidence, the hypotheses and the verdict. Everybody else asks it. The desk becomes short and a little boring, which is what an application service should be.</p>',
        figures: [{ title: 'The case decides, the desk arranges', w: 510, h: 420, svg: s3, parts: {
          desk: ['DiagnosticsDesk', 'An application service. It has no <code>if</code> about investigations any more, only one about ids.'],
          case: ['RootCauseCase', 'The aggregate root. Every change begins with <code>MustBeOpen()</code>.'],
          hyp: ['Hypothesis', 'An entity inside the aggregate. The methods that change it are <code>internal</code>.'],
          verdict: ['Verdict', 'A value object. Created once, never changed.'],
          evidence: ['Evidence', 'From sprint 2, unchanged.'],
          note: ['internal', 'It protects against other <b>projects</b>. A class in the same project could still call these methods. For that you have code reviews, or nested private classes if you want to be strict.'] } }],
        decisions: [
          ['Store the status or calculate it?', '<p>Calculate it: a case with a verdict is closed. If you store both, you need a rule that keeps them equal. The best rule is the one that you don\u2019t need.</p>'],
          ['ArgumentException or an exception of our own?', '<p>Both, for different things. A score of 66 is a wrong <b>call</b>. Closing a case without evidence is a reasonable request that is refused <b>now</b>. <code>DomainRuleViolation</code> lets a screen show the message to the user, without showing them programming errors.</p>'],
          ['Should the case write the audit line?', '<p>No. The audit trail is about who used the system. The case knows about investigations. In sprint 4 the case announces what happened with a domain event, and others can write it down.</p>'],
          ['Why does the time come in as a parameter?', '<p>So that the model doesn\u2019t need a clock. The desk asks the clock and passes on the answer. The tests of the case need no fake objects at all.</p>']
        ],
        hints: [
          '<p>Write <code>RootCauseCase</code> next to the old code, with its own tests, before the desk uses it.</p>',
          '<p>Two private helpers save a lot of repetition: <code>Find(cause)</code>, which may return null, and <code>MustBeOpen()</code>.</p>'
        ]
      },
      refactor: {
        intro: '<p>Build the new model beside the old one, and switch when it is ready.</p>',
        steps: [
          'Add <code>DomainRuleViolation</code>.',
          'Write <code>Hypothesis</code> and <code>RootCauseCase</code> with <code>Open</code>, <code>AddEvidence</code> and <code>Score</code>.',
          'Add <code>Reject</code>. The hypothesis stays, with its reason.',
          'Add <code>Verdict</code> and <code>CloseWithVerdict</code>. First all the checks, then the one change.',
          'Let the desk use <code>RootCauseCase</code> and delete <code>CaseRow</code>. The two remaining <code>Known_bug</code> tests turn red.',
          'Rewrite these two tests. One test from sprint 1 also closes a case without evidence: give it some.'
        ],
        mistakes: [
          'Changing something before the last check. The command is refused, and half of it has happened.',
          'A public method <code>SetStatus</code>, \u201Conly for the import\u201D. In a month everybody uses it.',
          'Writing the audit line first and closing the case afterwards. Then the trail reports something that never happened.',
          'Catching <code>DomainRuleViolation</code> in <code>NexusConsole</code> to keep the import quiet. Then Danai finds 40 more cases next year.'
        ],
        first: ['RootCauseCase.cs', 'Hypothesis.cs', 'DiagnosticsDesk.cs', 'DomainRuleViolation.cs'].map(f => 'Nexus.Diagnostics/' + f)
      },
      tests: {
        intro: '<p>Read only the names of the tests, from top to bottom. It is the ticket from Danai, in the same words. An expert could check this list without reading C#.</p>',
        run: '<p>Three old tests have to change in this sprint: the two last <code>Known_bug</code> tests, and the one from sprint 1 that closed a case without evidence. If you have to change more, stop and find out why.</p>',
        challenge: '<p>Ioanna says: \u201CWhen all hypotheses are rejected, I want to close the case as <em>inconclusive</em>.\u201D Write the test first. Then decide: is this a verdict with a special cause, or something else that ends a case? Which name would she use?</p>'
      },
      reflect: {
        questions: [
          ['What does the desk still decide?', '<p>Only that an id is not used twice, and that an unknown id is an error. Both are about finding cases and not about investigating.</p>'],
          ['Could you have written this with good OOD and without DDD?', '<p>The code, yes: it is encapsulation. But OOD alone wouldn\u2019t have told you that evidence, hypotheses and verdict belong in <b>one</b> object and the reactor unit doesn\u2019t. That came from the question which rules must hold together, and Danai and Ioanna answered it.</p>'],
          ['Petros\u2019s import fails tonight. Is that a problem?', '<p>It is a conversation. The import did something that the business doesn\u2019t want, and now you can see it. Talk to Petros <b>before</b> tonight. Perhaps old cases need their own way to end, and nobody has given it a name yet.</p>']
        ],
        review: [
          { code: 'public List<Hypothesis> Hypotheses { get; } = [];', comment: '<p>The property has no setter, but everybody can call <code>Hypotheses.Clear()</code>. Keep the list private and show <code>AsReadOnly()</code>.</p>' },
          { code: 'if (c.Evidence.Count > 0) c.CloseWithVerdict(cause, user, now);', comment: '<p>The caller checks first, \u201Cto be safe\u201D. Now the rule is in two places again, and when it is broken nothing happens and nobody knows why. Just ask the case and let it refuse.</p>' }
        ],
        rubric: [
          'Both test projects are green, and I changed exactly three old tests.',
          'The model uses no clock, no audit trail and no static data.',
          'A refused command changes nothing.',
          'I can name the aggregate and its root, and say what the difference is.',
          'I can say for each rule why it is in a value object, in the case or in the desk.'
        ],
        next: '<p>The case is safe, but it is silent: when it closes, nobody hears about it. <a href="#/labs/nexus-4">Sprint 4</a> gives it a voice, with domain events.</p>'
      }
    })
  }));
})();
