/* Lesson: Strategic, tactical and technical design. "Technical design" as a third part is this school's own name; the lesson says so. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { card, story } = DDD.lessonKit;

  W.tdOneWish = () => story({
    label: '“No command to the satellite when the battery is low”', start: 'Begin with the wish',
    runs: {
      all: ['All three, one after the other', [
        ['Strategic. The team asks who says “low”. For the power engineers, it is a value that harms the battery. For the operators, it is a value at which they get nervous. Two meanings, two models.', null, 'two meanings of “low”', '', ''],
        ['Strategic. The operators’ meaning counts for commands. They agree on the word “reserve”: 40 percent, decided by the head of operations.', 'ok', 'Commanding uses “reserve”', '', ''],
        ['Tactical. Who guards the rule? The plan of commands: it takes no command that would go below the reserve.', 'ok', 'Commanding uses “reserve”', 'CommandPlan.Add refuses', ''],
        ['Technical. The charge arrives by radio and can be old. The program stores it with its time, and saves the plan in one transaction.', 'ok', 'Commanding uses “reserve”', 'CommandPlan.Add refuses', 'stored with its time'],
        ['Back to the experts. The technical part has raised a new question: may we decide with a value that is two hours old? Only they can say.', 'warn', 'how old may a value be?', 'CommandPlan.Add refuses', 'stored with its time']]],
      code: ['Straight into the code', [
        ['Technical. A service reads the charge, a queue sends the commands, everything runs in a container.', 'ok', '', '', 'works'],
        ['The developer needs a number and takes 20 percent from an old document. It is the value that harms the battery.', 'warn', 'nobody asked', 'an if in the sender', 'works'],
        ['A second program also sends commands. It doesn’t know the if.', 'bad', 'nobody asked', 'holds in one of two places', 'works']]]
    },
    cards: now => [card('c-violet', 'Strategic', 'what does it mean?', h('span', null, (now && now[0]) || 'open')), card('c-green', 'Tactical', 'who guards the rule?', h('span', null, (now && now[1]) || 'open')), card('c-blue', 'Technical', 'how does it run?', h('span', null, (now && now[2]) || 'open'))]
  });

  W.tdSort = () => W.sides({
    start: 'Nine sentences from a bank, a power plant and a satellite. Which kind of design does each one belong to?',
    all: 'Listen to the question behind a sentence: meaning, rule or running?',
    sides: [['str', 'Strategic', 'strategic'], ['tac', 'Tactical', 'tactical'], ['tec', 'Technical', 'technical']],
    items: [
      ['“A customer is something else for sales than for risk.”', 'bank', 'str', 'A word changes its meaning. There is a border.'],
      ['“A transfer has an amount and a currency, never only one of them.”', 'bank', 'tac', 'A rule about a value inside the model.'],
      ['“If the server stops, no transfer may get lost.”', 'bank', 'tec', 'It is about running reliably. What a transfer is stays the same.'],
      ['“We buy the login. We build the analysis of incidents ourselves.”', 'power plant', 'str', 'It decides where the best work goes.'],
      ['“A case can’t be closed without evidence.”', 'power plant', 'tac', 'A rule that an object has to guard.'],
      ['“We store the cases in SQL Server.”', 'power plant', 'tec', 'The rules would be the same with another database.'],
      ['“The team for payload has its own words. We translate at the border.”', 'satellite', 'str', 'A relationship between two models.'],
      ['“Two windows for contact may not overlap in a plan.”', 'satellite', 'tac', 'The plan has to refuse it.'],
      ['“The same telemetry can arrive twice.”', 'satellite', 'tec', 'A property of the transport. The model shouldn’t have to notice it.']]
  });

  W.tdMissing = () => W.cases({
    label: 'What if one is missing?',
    cases: {
      str: ['Without strategic design', [['c-rose', 'You see', null, 'beautiful classes, and one called Customer with 90 fields for five departments'], ['c-amber', 'People say', null, '“which customer do you mean?”'], ['c-green', 'First help', null, 'write down who means what by the word']], 'The most expensive gap, because it is in everything. Good classes don’t repair a wrong meaning.'],
      tac: ['Without tactical design', [['c-rose', 'You see', null, 'clear borders, and inside them tables with public setters'], ['c-amber', 'People say', null, '“the rule is somewhere in the screens”'], ['c-green', 'First help', null, 'one object that guards the most important rule']], 'In a simple part, this is no gap at all. Where the rules are many, they get lost one by one.'],
      tec: ['Without technical design', [['c-rose', 'You see', null, 'a model that experts like, and database code in the middle of it'], ['c-amber', 'People say', null, '“the message was sent, but the case wasn’t saved”'], ['c-green', 'First help', null, 'turn the dependencies around, and save the message together with the change']], 'The model is right, and users still see wrong numbers. For them, there is no difference.']
    }
  });

  DDD.registerPattern({
    id: 'three-designs', section: 'why', kind: 'lesson', category: 'Foundations', minutes: 20,
    name: 'Strategic, tactical and technical design',
    tagline: 'What does it mean? Which rule must hold? How does it run? Three questions, three kinds of work, and trouble when they are mixed up.',
    lesson: {
      why: `<p>In a meeting, somebody says: “We do DDD now. We have aggregates, a message queue and event sourcing.” Somebody else says: “We do DDD now. We talked with the experts for a month and drew a map.” Both are sure that they have understood it.</p>
<p>They speak about different kinds of design. If you can keep the three apart, you know which question is open at the moment, who can answer it, and which chapter of this school helps you.</p>`,
      before: ['two-truths', 'scattered-rules'],
      concepts: [
        {
          title: 'Three questions about one wish',
          picture: '<p>A hospital is planned. First: which departments are there, and what is each one responsible for? Then: what are the rules in the operating room? And then: where do electricity and water come from? Nobody would let the electrician decide what an emergency is.</p>',
          guide: {
            see: 'One wish from the operators of a satellite, and three open questions.',
            play: ['Follow the first version. Which question comes first, and which one comes back at the end?', 'Follow <b>Straight into the code</b>. Which question was never asked?'],
            keep: 'Meaning, rule, running. An answer to the third one never answers the first.'
          },
          see: { widget: 'tdOneWish' },
          name: `<p><dfn>Strategic design</dfn> asks what something means and where this meaning ends. <dfn>Tactical design</dfn> asks which rules must hold inside this border, and which object guards them. <dfn>Technical design</dfn> asks how the model is stored, called, connected and kept running.</p>
<p><b>About the names:</b> strategic and tactical design are the established halves of DDD. “Technical design” as a third part is the name of this school. Other books call these subjects architecture or infrastructure, or treat them together with the tactical part.</p>
<p class="muted small">The numbers in the story are invented.</p>`
        },
        {
          title: 'The three side by side',
          picture: '<p>A map, a machine and a power supply are all needed for a trip by train. You wouldn’t repair one of them with the tools for another.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th></th><th>Strategic</th><th>Tactical</th><th>Technical</th></tr></thead><tbody>
<tr><th>The question</th><td data-label="Strategic">What does it mean, and where does the meaning end?</td><td data-label="Tactical">Which rules must hold, and who guards them?</td><td data-label="Technical">How does it run, get stored and talk to others?</td></tr>
<tr><th>Size</th><td data-label="Strategic">the whole business and its teams</td><td data-label="Tactical">the inside of one model</td><td data-label="Technical">the program around the model</td></tr>
<tr><th>Who must be there</th><td data-label="Strategic">experts, managers, other teams</td><td data-label="Tactical">developers with an expert</td><td data-label="Technical">developers and operations</td></tr>
<tr><th>You get</th><td data-label="Strategic">words, borders, a map, priorities</td><td data-label="Tactical">values, entities, aggregates, events</td><td data-label="Technical">layers, storage, messages, deployment</td></tr>
<tr><th>Why it changes</th><td data-label="Strategic">the business or its organization changes</td><td data-label="Tactical">a rule changes, or you understand it better</td><td data-label="Technical">load, technology or operation changes</td></tr>
<tr><th>If it is wrong</th><td data-label="Strategic">you solve the wrong problem, or mix two</td><td data-label="Tactical">a rule can be avoided</td><td data-label="Technical">data gets lost, arrives late or twice</td></tr>
<tr><th>To correct it later</th><td data-label="Strategic">usually hard: teams, data and contracts depend on it</td><td data-label="Tactical">possible inside one border, with tests</td><td data-label="Technical">from easy (a library) to hard (a database with much data)</td></tr>
</tbody></table></div>` },
          name: `<p>A quick test: imagine that you change the database. The <b>technical</b> part changes, and the other two stay. Now imagine that the law changes a rule: that is <b>tactical</b> work. And if a department is divided in two, the <b>strategic</b> map may change.</p>`
        },
        {
          title: 'Which one is it?',
          picture: '<p>A doctor first asks where it hurts, and only then which medicine to give. The two questions are close together, and the order matters.</p>',
          guide: {
            see: 'Nine sentences from three domains.',
            play: ['Decide for each one. If you hesitate, ask: “Would an expert care?” and then: “Is it about a border, or about a rule inside it?”'],
            keep: 'Experts have opinions about the first two kinds. About the third, they only expect that it works.'
          },
          see: { widget: 'tdSort' },
          name: `<p>The importance of a sentence says nothing about its kind. “No transfer may get lost” is very important, and it is still technical.</p>`
        },
        {
          title: 'Close neighbors',
          picture: '<p>The river between two countries belongs to both. You can still say on which bank you are standing.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Often mixed up</th><th>One side</th><th>Other side</th></tr></thead><tbody>
<tr><th>Bounded context and microservice</th><td data-label="One side"><b>Strategic:</b> where a meaning ends</td><td data-label="Other side"><b>Technical:</b> what is deployed on its own</td></tr>
<tr><th>Bounded context and database schema</th><td data-label="One side"><b>Strategic:</b> a border of meaning</td><td data-label="Other side"><b>Technical:</b> a group of tables with permissions</td></tr>
<tr><th>Repository</th><td data-label="One side"><b>Tactical:</b> the interface, in words of the model</td><td data-label="Other side"><b>Technical:</b> the class that talks to the database</td></tr>
<tr><th>Domain event and integration event</th><td data-label="One side"><b>Tactical:</b> what happened, inside the model</td><td data-label="Other side"><b>Technical:</b> the message for others. What it promises is agreed strategically</td></tr>
<tr><th>Aggregate and transaction</th><td data-label="One side"><b>Tactical:</b> what must be right together</td><td data-label="Other side"><b>Technical:</b> how the database saves all of it or nothing</td></tr>
</tbody></table></div>` },
          name: `<p>In each row, the two things are related, and sometimes they have the same size. They are still <b>two decisions</b>. If you make only one, the other is made by accident. You don’t need to know all these words yet. Each has its own lesson.</p>`
        },
        {
          title: 'What if one is missing?',
          picture: '<p>A chair with two legs isn’t two thirds of a chair.</p>',
          guide: {
            see: 'Three teams, and each has left out something.',
            play: ['Look at all three. Which sentence have you heard at work?'],
            keep: 'Begin with the meaning. But don’t wait until the map is perfect: code finds questions that no meeting finds.'
          },
          see: { widget: 'tdMissing' },
          name: `<p>The order strategic, tactical, technical is an order of <b>thinking</b>, not three phases of a project. You go through it in small rounds, and each round teaches you something for the one before.</p>
<p>They also differ in <b>where</b> you need them. Strategic thinking is worth it for the whole system. Rich tactical models only for the parts with many rules. And technical patterns only where the problem that they solve really exists.</p>`
        }
      ],
      critical: `<p>The three kinds of design can fail in three ways, and each needs another kind of examination. Whether “reserve” means the right thing, only experts can check. Whether the plan really refuses the command, a test can show. Whether the message arrives when the radio fails, you have to try out with failures. If a review mixes the three, it is easy to believe that a passed load test says something about the meaning.</p>
<p><b>The limit:</b> this division helps you think. It isn’t a method of safety engineering, and standards divide the work in other ways. Some hazards also arise exactly <b>between</b> the parts: an old value is a technical fact with a meaning for safety. So look at the whole as well, and let the analysis of hazards lead.</p>`,
      dev: [
        'When a discussion goes round in circles, ask which of the three questions you are discussing. Often two people answer different ones.',
        'Write down decisions with their kind. “We need a queue” isn’t an answer to “what is a closed case?”.',
        'Invite the right people: no meeting about meanings without an expert.',
        'Keep technical words such as table, queue and JSON out of the model, and words such as evidence and verdict out of the infrastructure.',
        'If a technical fact raises a question of meaning, take it back to the experts, as in the first story.'
      ],
      code: `// STRATEGIC: the namespace is a border of meaning. In here, "reserve" is the word of the operators.
namespace Satellite.Commanding
{
    // TACTICAL: a value with a meaning, and an object that guards the rule.
    public readonly record struct BatteryCharge(int Percent);
    public sealed record Command(string Name, int UsesPercent);

    public sealed class CommandPlan(BatteryCharge charge)
    {
        private const int Reserve = 40;                 // decided by the head of operations
        private readonly List<Command> _commands = [];

        public void Add(Command command)
        {
            var left = charge.Percent - _commands.Sum(c => c.UsesPercent) - command.UsesPercent;
            if (left < Reserve) throw new InvalidOperationException($"{command.Name} would use the reserve.");
            _commands.Add(command);
        }
    }

    public interface ICommandPlans { void Save(CommandPlan plan); }
}

// TECHNICAL: replaceable. The rule above doesn't know if this is a file, a database or a list.
namespace Satellite.Infrastructure
{
    public sealed class CommandPlansInMemory : Commanding.ICommandPlans
    {
        private readonly List<Commanding.CommandPlan> _plans = [];
        public void Save(Commanding.CommandPlan plan) => _plans.Add(plan);
    }
}`,
      codeNote: 'Most of the strategic design isn’t visible in the code. You only see its result: a name and a border.',
      myths: [
        ['“Strategic is for managers, tactical is for developers.”', 'Developers belong in the talks about meanings. That is one of the main ideas of DDD.'],
        ['“Strategic means important, technical means less important.”', 'They are different questions. If transfers get lost, the best model doesn’t help.'],
        ['“First finish the strategic design, then begin with the code.”', 'You think in this order and work in small rounds. The code brings new questions.'],
        ['“We use a message queue, so we do DDD.”', 'That is a technical decision. It can be good, and it says nothing about meanings or rules.']
      ],
      keep: [
        'Strategic: what does it mean, and where does the meaning end?',
        'Tactical: which rule must hold, and who guards it?',
        'Technical: how does it run? This name for a third part is our own.',
        'Think in this order, work in small rounds, and don’t answer one question with another.'
      ],
      next: 'model-driven-design'
    },
    quiz: [
      { q: '“For the auditors, a closed case is one with a sent report.” Which kind of design is it about?', options: ['Strategic: a word has another meaning there', 'Tactical: a case needs a new field for the report', 'Technical: a report must be sent', 'None, it is only a detail'], answer: 0, explain: 'Closed means something else for the auditors. You have found a possible border.' },
      { q: 'You replace the database. What should change?', options: ['The meaning of the words', 'The rules of the aggregates', 'All three kinds of design', 'Only the technical part'], answer: 3, explain: 'If rules or meanings change with the database, they are in the wrong place.' },
      { q: '“An account may not go below its agreed limit.” What is it?', options: ['Strategic', 'Tactical', 'Technical', 'All three in the same way'], answer: 1, explain: 'A rule inside one model. An object has to guard it.' },
      { q: 'What is true about the name “technical design”?', options: ['Evans uses it for the second half of his book', 'It is an international standard', 'This school uses it for the program around the model', 'It is another word for tactical design'], answer: 2, explain: 'Strategic and tactical are the established halves. The third name is ours, so explain it when you use it elsewhere.' },
      { q: 'A team has aggregates and a queue, and argues every week about what “customer” means. What is missing?', options: ['A larger aggregate', 'Strategic design', 'A faster queue between the teams', 'Event sourcing for the customers'], answer: 1, explain: 'The question is about meaning. Neither tactical nor technical patterns can answer it.' }
    ]
  });
})();
