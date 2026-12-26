/* Lesson: Model-driven design. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.mdTwo = () => story({
    label: 'How many models are there?', start: 'January',
    runs: {
      two: ['One on paper, one in the code', [
        ['Analysts draw a model with the experts: 40 pages, very careful.', 'ok', 'investigation, hypothesis, verdict', 'empty'],
        ['Developers find it unpractical and build something else.', 'warn', 'investigation, hypothesis, verdict', 'tblEvent, StatusFlag, ResultText'],
        ['In June the experts change a rule. The paper is corrected. In the code nobody knows where the rule is.', 'bad', 'new rule', 'old rule, in 3 places']]],
      one: ['One model', [
        ['Experts and developers draw on a whiteboard. In the evening, the first class exists with the same words.', 'ok', 'investigation, hypothesis, verdict', 'RootCauseCase, Hypothesis, Verdict'],
        ['A class turns out to be awkward. The developer goes back to the expert, and both find a better idea.', 'ok', 'corrected', 'corrected'],
        ['In June a rule changes. There is one method with its name, and one test.', 'ok', 'new rule', 'new rule']]]
    },
    cards: now => [card('c-violet', 'In conversations', null, h('span', null, now ? now[0] : '?')), card('c-blue', 'In the code', null, h('span', null, now ? now[1] : '?'))]
  });

  W.mdInsight = () => story({
    label: 'A hidden idea', start: 'Look at the code',
    runs: {
      flood: ['Alarms in NEXUS-1', [
        ['In four places it says: if there are ten or more alarms in ten minutes, don’t show each one.', 'warn', 'a condition, four times', 'nobody mentions it'],
        ['The operator Petros reads over a shoulder and says: “Ah, a flood.”', null, 'a condition, four times', '“flood”'],
        ['The team asks: when does a flood begin? When is it over? Petros can answer at once.', 'ok', 'AlarmFlood', 'begins, grows, is over'],
        ['The four conditions disappear. New questions become easy: how many floods were there this year?', 'ok', 'AlarmFlood, in one place', 'experts and code use one word']]],
      money: ['Transfers in a bank', [
        ['The code subtracts from one account and adds to the other. In between there are flags: sent, returned, retry.', 'warn', '5 flags', '“it is on its way”'],
        ['Somebody listens to the words of the expert: “It is on its way.” What is “it”?', null, '5 flags', 'the transfer'],
        ['A transfer becomes an object with a life: requested, taken, arrived, returned.', 'ok', 'Transfer', 'the transfer'],
        ['Now you can also ask: which transfers have been on their way for more than a day?', 'ok', 'Transfer', 'new questions']]]
    },
    cards: now => [card('c-blue', 'In the code', null, h('span', null, now ? now[0] : '?')), card('c-violet', 'The words of the expert', null, h('span', null, now ? now[1] : '?'))]
  });

  W.mdHands = () => W.sides({
    start: 'Six habits in a team. Do they keep model and code together, or do they pull them apart?',
    all: 'Whoever shapes the model touches the code, and whoever writes the code talks to the experts.',
    sides: [['keep', 'Together', 'keeps them together'], ['apart', 'Apart', 'pulls them apart']],
    items: [
      ['The architect only draws', 'and hasn’t opened the code for three years', 'apart', 'They don’t feel where the model is awkward.'],
      ['Developers sit in the talks with the experts', '', 'keep', 'They hear the exceptions first hand.'],
      ['Renaming a class when the word changes', '', 'keep', 'Small, and the most effective habit of all.'],
      ['“The diagram is right, the code is just a detail.”', '', 'apart', 'The code is what runs. If it says something else, the diagram is wrong.'],
      ['Merging every day, with tests in the language of the domain', '', 'keep', 'Two people notice after one day that they mean different things, and not after two months.'],
      ['All questions go through a ticket', 'and come back after a week', 'apart', 'After a week, the developer has already guessed.']]
  });

  DDD.registerPattern({
    id: 'model-driven-design', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 20,
    name: 'Model-driven design',
    tagline: 'The model that you talk about and the code that runs are the same thing. If they drift apart, one of them is a fairy tale.',
    lesson: {
      why: `<p>In the wiki of NEXUS-1 there is a beautiful diagram. Experts were there, and every arrow was discussed. Danai, the auditor, asks how the program decides that an incident is closed. She gets the diagram. Then she gets the code. They describe two different systems, and only one of them runs in the plant.</p>
<p>A domain model on paper is a wish. DDD wants more: the <b>code itself</b> is an expression of the model. Then one change is enough, and the diagram can’t lie.</p>`,
      before: ['scattered-rules'],
      concepts: [
        {
          title: 'One model, not two',
          picture: '<p>An architect draws a house, and the builders find the drawing impossible and build another one. The drawing still hangs in the entrance. When a pipe breaks, somebody looks at the drawing.</p>',
          guide: {
            see: 'Half a year with two models, and half a year with one.',
            play: ['Follow the first version until June. Who made a mistake?', 'Follow the second one. What happens when a class is awkward?'],
            keep: 'If the model can’t be built, it is the wrong model. If the code says something else than the model, it is the wrong code.'
          },
          see: { widget: 'mdTwo' },
          name: `<p>In <dfn>model-driven design</dfn>, one model serves both the understanding and the code. If a part of it is awkward to build, you look for another model that explains the domain just as well. If the experts don’t recognize a part, you change the code.</p>
<p>Something else has a similar name: in “model-driven development” tools, code is <b>generated</b> from diagrams. DDD doesn’t need that.</p>`
        },
        {
          title: 'Hands on the code',
          picture: '<p>A cook who hasn’t tasted anything for years still writes very good menus.</p>',
          guide: {
            see: 'Six habits that you find in many teams.',
            play: ['Decide for each one. Which one could you change tomorrow?'],
            keep: 'Knowledge that has to pass through three people arrives as something else.'
          },
          see: { widget: 'mdHands' },
          name: `<p>Evans calls the people who do both <dfn>hands-on modelers</dfn>. Not everybody has to be good at everything. But everybody who shapes the model should know what it is like to work with it.</p>
<p>He also uses the word <dfn>continuous integration</dfn>, and means more than a build server: inside one context, code <b>and ideas</b> are brought together so often that small differences in meaning are found early.</p>`
        },
        {
          title: 'Deeper insight',
          picture: '<p>For a long time you see only dots. Then somebody says “it’s a dog”, and from then on you can’t see the dots any more without the dog.</p>',
          guide: {
            see: 'Two programs that work and are strangely complicated.',
            play: ['Follow both stories. At which moment did it become easier?', 'Listen for the word that the expert used and the code didn’t know.'],
            keep: 'A condition that occurs in many places is often an idea without a name.'
          },
          see: { widget: 'mdInsight' },
          name: `<p>Usual refactoring makes the code cleaner, and the model stays the same. <dfn>Refactoring toward deeper insight</dfn> changes the model, because you have understood something. Many small steps prepare it. Now and then comes a <dfn>breakthrough</dfn>: one new idea, and a whole group of exceptions disappears.</p>`
        }
      ],
      critical: `<p>In critical projects, there are always several descriptions: requirements, design, code, tests. People have to show that they belong together, and that is called traceability. If the requirement, the test and the method use the same words, a person can follow the chain by reading. “A verdict must be signed” leads to a test with this name and to a method that asks for a signature.</p>
<p><b>The limit:</b> the code doesn’t replace the documents that a standard asks for, and a common word is no proof that the code is right. In some projects, the design is deliberately written and examined separately from the code. Then the task is to keep the two together, with reviews and a trace from one to the other. And in safety-critical code, a breakthrough also means a new examination, so make it early.</p>`,
      dev: [
        'After a talk with an expert, write one test in their words on the same day.',
        'Draw diagrams on a whiteboard, take a photo, and don’t maintain them. Maintain the code.',
        'If you have to explain a class with “well, actually it means …”, rename it.',
        'Collect conditions that occur several times, and ask an expert if there is a word for them.',
        'Plan some time for deeper insight. It doesn’t come on demand, but it needs room.'
      ],
      code: `// Before: the idea is there, and has no name. This condition is in four places.
public static class Before
{
    public static bool HideSingleAlarms(IReadOnlyList<DateTimeOffset> alarms, DateTimeOffset now) =>
        alarms.Count(a => a > now.AddMinutes(-10)) >= 10;
}

// After: the word of the operators, with its rule. New questions have a place to live.
public sealed class AlarmFlood
{
    private const int Alarms = 10;
    private static readonly TimeSpan Within = TimeSpan.FromMinutes(10);

    public DateTimeOffset Began { get; }
    private AlarmFlood(DateTimeOffset began) => Began = began;

    public static AlarmFlood? TryDetect(IEnumerable<DateTimeOffset> alarms, DateTimeOffset now)
    {
        var recent = alarms.Where(a => a > now - Within).Order().ToList();
        return recent.Count >= Alarms ? new AlarmFlood(recent[0]) : null;
    }
}`,
      codeNote: 'A shortened example. In <a href="#/labs/nexus-4">sprint 4</a> of the project, the flood gets its whole life, with a beginning, an end and events.',
      myths: [
        ['“First the analysts model, then the developers build.”', 'The most important discoveries happen while building. If they can’t flow back, the model ends as a drawing.'],
        ['“Model-driven means that we need UML.”', 'A drawing is one way to talk about a model. The model itself can live in words and in code.'],
        ['“The experts have to read C#.”', 'They have to recognize the names and the tests when you read them aloud.'],
        ['“Refactoring is only for ugly code.”', 'Very clean code can express an old idea. When you understand more, change it, although it is clean.']
      ],
      keep: [
        'One model for the conversation and for the code.',
        'Whoever shapes the model touches the code.',
        'Bring code and ideas together often.',
        'When you find the missing word, let the code change with it.'
      ],
      next: 'when-ddd'
    },
    quiz: [
      { q: 'The diagram and the code say different things. What does model-driven design ask for?', options: ['Better documentation of the differences', 'One model, expressed in the code', 'A tool that generates diagrams from code', 'That the diagram always wins'], answer: 1, explain: 'If the code expresses the model, there is nothing that can drift apart.' },
      { q: 'What is refactoring toward deeper insight?', options: ['Making methods and classes shorter', 'Moving the whole model to a more modern framework', 'Changing the model after you learned something', 'Removing comments that are out of date'], answer: 2, explain: 'The code follows a better understanding of the domain. Cleaner code is a welcome effect.' },
      { q: 'The same condition is in four places, and an operator has a word for it. What do you do?', options: ['Make the word a concept in the model', 'Move the condition into a helper class', 'Write a comment with the word at each place', 'Leave it, because it works in all four places'], answer: 0, explain: 'The word is a hint that an idea is missing. With the idea, the rule gets one home and new questions become easy.' },
      { q: 'Why should people who shape the model also touch the code?', options: ['Because there are never enough developers', 'So that they write fewer documents', 'Because the experts then trust them more than before', 'Because there they feel where it is awkward'], answer: 3, explain: 'Otherwise the model develops without feedback, and the developers begin to work around it.' },
      { q: 'What does continuous integration mean for Evans, besides the build?', options: ['Bringing ideas together often, too', 'One common database for all the contexts', 'Releasing a new version every hour', 'Integrating all systems of the company'], answer: 0, explain: 'Inside a context, two people can slowly begin to mean different things by one word. Frequent merging and talking shows it early.' }
    ]
  });
})();
