/* Lesson: Testing the domain model. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, choice, story } = DDD.lessonKit;

  W.teBreak = () => W.cases({
    label: 'You rename a private method and use a dictionary instead of a list. Nothing else changes.',
    cases: {
      how: ['Test about the how', [['c-rose', 'The test', null, 'repository.Verify(r => r.GetEvidenceList(), Times.Once())'], ['c-rose', 'After your change', null, 'red']], 'The behavior is the same, and the test complains anyway. After the third time, somebody deletes such tests, and with them the good ones.'],
      what: ['Test about the what', [['c-green', 'The test', null, 'Assert.Throws<DomainRuleViolation>(() => c.CloseWithVerdict(…))'], ['c-green', 'After your change', null, 'green']], 'A case without evidence still can’t be closed. The test knows only the promise and not the way.'],
      none: ['No test', [['c-amber', 'The test', null, '—'], ['c-amber', 'After your change', null, 'who knows']], 'You can’t tell if you have broken something. So nobody changes anything, and the model gets old.']
    }
  });

  W.teName = () => W.sides({
    start: 'Six names of tests. Would Ioanna understand them?',
    all: 'Read only the green ones one after the other: they are the rules of the domain.',
    sides: [['yes', 'She understands it', 'a rule'], ['no', 'Only developers do', 'only developers']],
    items: [
      ['A_case_without_evidence_cannot_be_closed', '', 'yes', 'She could have said it.'],
      ['TestClose2', '', 'no', 'What is the second one about?'],
      ['The_verdict_carries_a_persons_name', '', 'yes', 'A rule with a reason.'],
      ['AddEvidence_NullTag_ThrowsArgumentNull', '', 'no', 'Correct, but about programming. With a SignalTag type, it is hardly needed.'],
      ['Rejected_hypotheses_stay_on_record', '', 'yes', 'The auditor will like it.'],
      ['Should_Return_True_When_Flag_Is_Set', '', 'no', 'Which flag, and what for?']]
  });

  W.teWhere = () => W.sides({
    start: 'Where do you test it?',
    all: 'Many fast tests for the rules, and a few slow ones where the outside begins.',
    sides: [['model', 'Model alone', 'no database, milliseconds'], ['db', 'With a real database', 'storage'], ['arch', 'Shape of the program', 'architecture test']],
    items: [
      ['A flood needs ten alarms in ten minutes', '', 'model', 'Pure calculation.'],
      ['A case comes back with its evidence', '', 'db', 'Only a real database can show it.'],
      ['The model doesn’t refer to EF Core', '', 'arch', 'It is about references and not about behavior.'],
      ['A closed case takes no more evidence', '', 'model', 'A rule of the aggregate.'],
      ['The second one to save gets a conflict', '', 'db', 'The interaction with the database is the point.'],
      ['Alarms and Diagnostics don’t know each other', '', 'arch', 'The context map as a test.']]
  });

  DDD.registerPattern({
    id: 'testing', section: 'technical', kind: 'lesson', category: 'Testing', minutes: 15,
    name: 'Testing the domain model',
    tagline: 'A good test reads like a rule. When it is red, you know which promise was broken.',
    lesson: {
      why: `<p>The team has 900 tests, and nobody loves them. Whoever renames a method has 60 red tests. Whoever forgets a rule has none. The tests repeat how the code works, instead of saying what it promises.</p>
<p>With a rich model, testing becomes easier than you may be used to: no server, no database, no mocks. Create a case, ask it to do something, look at what happened.</p>`,
      before: ['root-cause-case', 'solution-structure'],
      concepts: [
        {
          title: 'Test the promise, not the way',
          picture: '<p>You test a taxi driver by asking whether you arrived safely and on time. You don’t count how often they changed gears.</p>',
          guide: {
            see: 'The same change in the code, and three kinds of tests.',
            play: ['Switch between them. Which test helps you to change code without fear?'],
            keep: 'A good test turns red when a rule is broken, and only then.'
          },
          see: { widget: 'teBreak' },
          name: `<p>A test <dfn>double</dfn> stands in for something else. A <dfn>mock</dfn> checks <b>how</b> it was called. A <dfn>fake</dfn> is a simple version that really works, such as <code>CasesInMemory</code>. For a model, you need neither: it has no outside. For application services, a fake is usually better than a mock.</p>`
        },
        {
          title: 'The name is the rule',
          picture: '<p>In a good museum, you can walk through and read only the signs, and you have already learned something.</p>',
          guide: {
            see: 'Six names of tests.',
            play: ['Which ones could you read aloud to an engineer?'],
            keep: 'If you find no good name, you probably don’t know yet which rule you are testing.'
          },
          see: { widget: 'teName' },
          name: `<p>The usual form has three parts: <b>given</b> a situation, <b>when</b> something happens, <b>then</b> this must be true. It works especially well with <b>examples</b> that the experts have given you: “Ten alarms in ten minutes are a flood, nine are not.”</p>`
        },
        {
          title: 'Which test where?',
          picture: '<p>You check the ingredients in the kitchen, the dish at the table and the fire exits with a plan of the building.</p>',
          guide: {
            see: 'Six promises of NEXUS-1.',
            play: ['Choose the cheapest place that can really show a mistake.'],
            keep: 'If a rule can only be tested with a database, it is in the wrong place.'
          },
          see: { widget: 'teWhere' },
          name: `<p>Tests of the model need milliseconds, so they can run after each change. A test against the database is slower, but no fake can replace it: it is the only one that knows what really happens when saving.</p>`
        },
        {
          title: 'Edges and surprises',
          picture: '<p>A bridge isn’t tested with a bicycle. You put on it what it should just be able to carry, and then you calculate what happens beyond.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>Example in NEXUS-1</th></tr></thead><tbody>
<tr><td data-label="Question">What happens exactly at the limit?</td><td data-label="Example">9 alarms, and 10 alarms</td></tr>
<tr><td data-label="Question">And with nothing?</td><td data-label="Example">a case without evidence</td></tr>
<tr><td data-label="Question">Twice in a row?</td><td data-label="Example">close a closed case</td></tr>
<tr><td data-label="Question">In another order?</td><td data-label="Example">evidence arrives earlier than the alarm that belongs to it</td></tr>
<tr><td data-label="Question">Is it still true for a thousand random values?</td><td data-label="Example">each valid tag that is written as text can be read again</td></tr>
</tbody></table></div>` },
          name: `<p>The last line is a <dfn>property-based test</dfn>. You don’t give examples but a statement that must always be true, and a loop or a library looks for a counterexample. Value objects are ideal for this.</p>`
        }
      ],
      critical: `<p>In critical fields, each requirement has to be traceable to a test, and each test to a requirement. Tests whose names are rules in the language of the domain are a good beginning: an engineer can read them and say which one is missing. That is a real advantage over 900 tests that only developers understand.</p>
<p><b>The limit:</b> tests show the presence of errors and never their absence. This sentence is from Dijkstra, and it still holds. For the highest levels of criticality, standards such as DO-178C in aviation demand much more: measured coverage, independence and often formal methods. And no test finds a rule that everybody has forgotten.</p>`,
      dev: [
        'Pass in the time and never read it from the system. Then you can test the thirtieth day today.',
        'Write small helpers in the language of the domain: <code>AnOpenCase()</code>, <code>WithEvidence()</code>. Leave out everything that doesn’t matter for the test.',
        'Break the rule on purpose once and see if the test turns red. A test that you have never seen red proves nothing.',
        'Static, shared state makes tests depend on each other. In NEXUS-1, two test classes share a static console, so they must not run in parallel.',
        'Found an error? First write the test that shows it, and then repair the code.'
      ],
      code: `public sealed class FloodRule(int atLeast, TimeSpan within)
{
    public bool IsFlood(IReadOnlyList<DateTimeOffset> alarms)
    {
        var sorted = alarms.Order().ToList();
        for (var i = 0; i + atLeast <= sorted.Count; i++)
            if (sorted[i + atLeast - 1] - sorted[i] <= within) return true;
        return false;
    }
}

/// <summary>The rule in examples. With xunit, each method gets a [Fact].</summary>
public sealed class An_alarm_flood
{
    private static readonly DateTimeOffset Start = new(2026, 4, 18, 9, 0, 0, TimeSpan.Zero);
    private readonly FloodRule _rule = new(atLeast: 10, within: TimeSpan.FromMinutes(10));

    private static List<DateTimeOffset> Alarms(int count, double secondsApart) =>
        [.. Enumerable.Range(0, count).Select(i => Start.AddSeconds(i * secondsApart))];

    public void is_ten_alarms_in_ten_minutes() => Expect(_rule.IsFlood(Alarms(10, secondsApart: 5)));
    public void is_not_nine_alarms() => Expect(!_rule.IsFlood(Alarms(9, secondsApart: 5)));
    public void is_not_ten_alarms_in_an_hour() => Expect(!_rule.IsFlood(Alarms(10, secondsApart: 360)));

    /// <summary>A property: the order of arrival must not matter.</summary>
    public void does_not_depend_on_the_order()
    {
        var random = new Random(2026);                                  // a fixed seed, so that a failure can be repeated
        for (var i = 0; i < 1000; i++)
        {
            var alarms = Alarms(random.Next(0, 20), random.Next(1, 120));
            var mixed = alarms.OrderBy(_ => random.Next()).ToList();
            Expect(_rule.IsFlood(alarms) == _rule.IsFlood(mixed));
        }
    }

    private static void Expect(bool promise) { if (!promise) throw new Exception("The promise was broken."); }
}`,
      codeNote: 'Read the names of the methods together with the name of the class: “An alarm flood is not nine alarms.”',
      myths: [
        ['“100% coverage means that everything is right.”', 'It means that each line was executed. Whether somebody checked the result is another question.'],
        ['“Each class needs its own test class.”', 'Each <b>promise</b> needs a test. <code>Hypothesis</code> is tested through the case, like everybody else uses it.'],
        ['“Tests slow us down.”', 'Bad ones do. Good ones are the reason why you can still change the model in the third year.'],
        ['“The spec is in the document, the tests are for developers.”', 'The document gets old in silence. A test that contradicts the code turns red.']
      ],
      keep: [
        'Test the promise and not the way.',
        'The name of the test is the rule.',
        'Many tests for the model, a few with a real database, a few for the shape.',
        'See each test red once.'
      ],
      next: 'integration-events',
      sprint: 'nexus-6'
    },
    quiz: [
      { q: 'You reorganize the inside of a class, and the behavior stays the same. 40 tests turn red. What is the reason?', options: ['The tests check how instead of what', 'There are too few tests', 'The class has too many rules', 'The tests are too fast'], answer: 0, explain: 'They repeat the structure of the code. Tests about promises would have stayed green.' },
      { q: 'What does a test of an aggregate need?', options: ['A database that runs in a container', 'A mock for each value object', 'Only the aggregate itself', 'A web server that is already running'], answer: 2, explain: 'Create, ask, check. This is one of the rewards for a model without dependencies.' },
      { q: 'Which name is best?', options: ['Test_Close_3', 'CloseWithVerdict_ValidInput_ReturnsVoid', 'ShouldWork', 'A_closed_case_takes_no_evidence'], answer: 3, explain: 'When it is red, you immediately know which promise was broken.' },
      { q: 'What is the advantage of a fake such as CasesInMemory over a mock?', options: ['It checks every call', 'It behaves like the real one, only simpler', 'It is faster than the model', 'It replaces all the tests with a real database'], answer: 1, explain: 'The test can look at the result instead of the calls. Tests with the database are still necessary.' },
      { q: 'All tests are green. What do you know?', options: ['The program has no errors', 'The experts are satisfied', 'The checked examples hold', 'The model is right'], answer: 2, explain: 'This is a lot and still not everything. Forgotten rules have no tests.' }
    ]
  });
})();
