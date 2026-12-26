/* Lesson: Design smells. The seven smells of Robert C. Martin, and what may stand behind each one in a domain model.
   The names and the definitions are his (Agile Software Development, chapter 7). The links to language, borders and rules are ours: keep saying so. */
(function () {
  const W = DDD.widgets;
  const { box, arrow, T } = DDD.fig;

  /* One smell as a table: always the same six lines, so that the smells can be compared. */
  const smell = rows => ({ html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Look at</th><th>What you find</th></tr></thead><tbody>${
    ['In the code', 'In daily work', 'It may be technical', 'It may be the model', 'How to tell', 'The way out'].map((name, i) => `<tr><th>${name}</th><td>${rows[i]}</td></tr>`).join('')}</tbody></table></div>` });

  const PATHS = {
    w: 480, h: 262, title: 'From a smell to a cure',
    svg: box('smell', 170, 14, 140, 48, 'c-amber', 'A smell', 'something is hard') + arrow(200, 62, 128, 98) + arrow(280, 62, 352, 98) +
      box('tech', 28, 102, 196, 56, 'c-blue', 'Technical cause', 'how the code is built') + box('model', 256, 102, 196, 56, 'c-violet', 'Cause in the model', 'what the code means') +
      arrow(126, 158, 126, 196) + arrow(354, 158, 354, 196) + box('c1', 28, 200, 196, 48, 'c-green', 'Change the code') + box('c2', 256, 200, 196, 48, 'c-green', 'Ask an expert first') + T(240, 134, 'or', { cls: 'fsm' }),
    parts: {
      smell: ['A smell', 'It tells you that something is wrong, and roughly where it hurts. It doesn’t tell you why.'],
      tech: ['Technical cause', 'The meaning is clear, but the code is built badly: fixed dependencies, copied lines, a slow build.'],
      model: ['Cause in the model', 'The code may be clean, but it says the wrong thing: two meanings in one class, a rule without a home, an idea without a name.'],
      c1: ['Change the code', 'Developers can do this alone, with tests.'],
      c2: ['Ask an expert first', 'No refactoring tool knows what “active” means. First comes a conversation, then the change.']
    },
    caption: 'The same smell can come from both sides, and sometimes from both at once.'
  };

  /* Which smells may gather around one cause. The groups are our own reasoning. */
  W.dsGroups = () => W.cases({
    label: 'The cause', start: 'Choose a cause, and see which smells may come with it.',
    cases: {
      meanings: ['Two meanings in one class', [['c-rose', 'Rigidity', 'every change needs two departments'], ['c-rose', 'Fragility', 'one side changes a field, the other side is surprised'], ['c-rose', 'Immobility', 'neither side can leave'], ['c-rose', 'Opacity', 'some fields are only there “sometimes”'], ['c-green', 'The cure', 'two types, and a translation between them']],
        'Four smells and one cause. If you cure only the opacity with better names, the other three remain.'],
      home: ['A rule without a home', [['c-rose', 'Needless repetition', 'the rule is written five times'], ['c-rose', 'Rigidity', 'one new exception means five changes'], ['c-rose', 'Fragility', 'the fifth place was forgotten'], ['c-green', 'The cure', 'one object that guards the rule']],
        'Here the repetition comes first, and the other two follow from it.'],
      name: ['An idea without a name', [['c-rose', 'Opacity', 'a condition with three parts'], ['c-rose', 'Needless repetition', 'everybody writes the condition again'], ['c-rose', 'Viscosity', 'there is no right way, so people go around'], ['c-green', 'The cure', 'ask the experts, and give the idea a name and a method']],
        'The repetition looks like the problem. But what would you call the one common method? As long as nobody can say it, the idea is missing.'],
      future: ['Built for a day that never came', [['c-rose', 'Needless complexity', 'parts that nobody uses'], ['c-rose', 'Opacity', 'you can’t see what is really needed'], ['c-rose', 'Viscosity', 'a small change needs six files, so people take shortcuts'], ['c-green', 'The cure', 'remove it']],
        'Two smells of the last group are here again, and the cure is the opposite. There you add something, and here you take something away.'],
      tech: ['Everything hangs on the database class', [['c-rose', 'Rigidity', 'a new version of the library changes sixty files'], ['c-rose', 'Immobility', 'no rule can be used without a database'], ['c-rose', 'Viscosity', 'the tests are slow, so people skip them'], ['c-green', 'The cure', 'an interface of your own between the model and the library']],
        'A technical cause makes a group as well. No expert is needed here.']
    }
  });

  W.dsTell = () => W.sides({
    start: 'Eight findings from eight systems. Read what the team has found out, and decide where the cause is.',
    all: 'Look at your reasons once more. You never decided by the name of the smell. You decided by the evidence.',
    sides: [['tech', 'technical', 'the way the code is built'], ['model', 'model', 'the meaning in the code']],
    items: [
      ['Rigidity', 'A new version of the mail library changes 60 files. No department has to agree.', 'tech', 'Nobody’s meaning changes. The program depends on the library in 60 places, and one interface of its own is enough.'],
      ['Rigidity', 'Payroll wants a second address. Sales and Support have to test and to agree.', 'model', 'Three departments share one class Customer. Their wishes meet in it, although they have nothing to do with each other.'],
      ['Fragility', 'Two requests use the same static list, and sometimes one sees the data of the other.', 'tech', 'A shared state in memory. No expert would have an opinion about it.'],
      ['Fragility', 'Marketing marks old customers as “inactive”. The next day, their open invoices are missing from the reminders.', 'model', '“Inactive” meant “send no advertising” for one side, and “no business any more” for the other.'],
      ['Repetition', 'The rule “a refund needs two signatures” is in a screen, an import and a job.', 'model', 'One rule of the business in three places. It has no home in the model.'],
      ['Repetition', 'Seven classes contain the same twelve lines that open a file and try again after an error.', 'tech', 'The same technical knowledge seven times. One helper is enough.'],
      ['Viscosity', 'There is a good way to add a rule, but the tests need 50 minutes. So people skip them.', 'tech', 'The right way exists. It is too slow. Martin calls this viscosity of the environment.'],
      ['Viscosity', 'Support corrects signed verdicts directly in the database, because the program has no function for it.', 'model', 'The right way doesn’t exist. The business has an activity, “to correct a verdict”, and the model doesn’t know it.']]
  });

  DDD.registerPattern({
    id: 'design-smells', section: 'whole', kind: 'lesson', category: 'From the pieces to the picture', minutes: 50,
    name: 'Design smells',
    tagline: 'Seven ways in which a design tells you that something is wrong, and how to find out what it is.',
    lesson: {
      why: `<p><b>A true story.</b> An experienced developer went to job interviews and talked about design smells. The people on the other side of the table looked puzzled. They weren’t bad developers. Many good ones have simply never met the word. But two people can’t examine something together for which only one of them has a name.</p>
<p>A system doesn’t say: “You have mixed two bounded contexts.” It says: “This small change took three weeks.” Between the two sentences lies the most difficult part of the work, and hardly anybody teaches it.</p>
<p>Robert C. Martin gave names to seven such messages. He calls them <b>design smells</b>, in his book <em>Agile Software Development</em> (2003). A name helps, because “everything is so stiff here” becomes something that a team can examine.</p>
<p><b>Who says what in this lesson:</b> the seven names and what they mean are Martin’s. His cures are the principles of object-oriented design. The line “It may be the model”, the way to tell the two causes apart and all the links to DDD are <b>ours</b>. They are reasoned, and nobody has measured them.</p>`,
      before: ['whole-on-one-page', 'scattered-rules', 'bounded-contexts'],
      concepts: [
        {
          title: 'A smell is a hint, not a verdict',
          picture: '<p>It smells of gas in the kitchen. You don’t know yet if it is the pipe, the stove or the neighbor. But you know that you won’t go to bed now.</p>',
          see: { figure: PATHS },
          name: `<p>For Martin, a <dfn>design smell</dfn> is a <b>symptom</b>: something that you can notice and, at least roughly, measure. He often finds the violation of a design principle behind it. He also warns: principles are applied <b>because</b> something smells, and not everywhere as a precaution. Whoever overdoes it produces another smell, needless complexity.</p>
<p>We add one question. Many smells have two possible homes. The code can be <b>built</b> badly, or it can <b>mean</b> the wrong thing. From the outside, the two look alike. The cures are completely different: for the first one you need an editor, for the second one you need a conversation.</p>
<p>So every smell below has the same six lines. The most important one is the fifth: <b>how to tell</b>.</p>`
        },
        {
          title: 'Rigidity: one change pulls many others with it',
          picture: '<p>You want to move one chair. But it is tied to the table, the table to the lamp, and the lamp to the curtain.</p>',
          see: smell([
            'You change one property, and twenty files no longer compile. You repair them, and then it is ten others.',
            '“It was a lot more complicated than I thought.” Estimates are wrong by a factor of five. People stop asking for small improvements.',
            'Everything depends directly on something concrete: a library, a database class, a screen.',
            'One class serves several meanings. In NEXUS-1, a shared <code>Unit</code> forces the people who measure temperatures to follow every change in the maintenance of the plant.',
            '<b>Ask who has to agree.</b> If only developers are affected, it is probably technical. If another <b>department</b> has to agree to a change that isn’t about its work, a border of meaning is missing.',
            'Technical: put an interface of your own between the model and the concrete thing. Model: one type for each meaning, and a translation where they meet.']),
          name: `<p><dfn>Rigidity</dfn> means that a simple change forces many other changes. Martin connects it above all with the open-closed principle.</p>
<p>Notice the trap. An interface between two <b>meanings</b> doesn’t separate them. If <code>IUnit</code> has the fields of three departments, all three still have to agree, and now there is one more file.</p>
<p>And one piece of good news: inside an aggregate, a change that touches several classes is normal. They belong together. Rigidity is about things that should have nothing to do with each other.</p>`
        },
        {
          title: 'Fragility: it breaks where nobody was working',
          picture: '<p>You repair the bell at the front door, and the light in the cellar goes out.</p>',
          see: smell([
            'A field is read in places that you wouldn’t expect. There are comments such as <code>// don’t touch, the export needs this</code>.',
            'After each release, something breaks in another corner. The same three modules are always on the list of bugs. People are afraid on Fridays.',
            'Shared state: a static variable, a cache, a clock. Or there are no tests, so nobody sees the connection in time.',
            'Two parts read the <b>same word</b> and understand different things. Somebody sets <code>IsActive</code> to false in order to stop the advertising, and the reminders for open invoices stop as well.',
            '<b>Take the last surprise, and find the one thing that both places read.</b> Is it a technical object, or is it a word of the business? If it is a word, ask both sides what they do when it changes.',
            'Technical: remove the shared state, and add a test for the connection. Model: two words instead of one, for example <code>WantsAdvertising</code> and <code>HasOpenInvoices</code>, each with one owner.']),
          name: `<p><dfn>Fragility</dfn> means that a change breaks the program in places that have <b>no conceptual relationship</b> with it. These two words are Martin’s, and for us they are the key. The code is connected although the ideas aren’t. So either the code is wrong, or there is a relationship between the ideas that nobody has told you about.</p>
<p>The second case is a present. An expert who says “but of course the two belong together!” has just told you a rule. It should be visible in the model, for example as a <a href="#/tactical/domain-events">domain event</a>.</p>
<p><b>Rigidity or fragility?</b> With rigidity, you see the work before you begin. With fragility, you find out afterwards.</p>`
        },
        {
          title: 'Immobility: you can’t take a part out',
          picture: '<p>You want to give a friend one plant from your garden. You pull, and the roots of the whole hedge come with it.</p>',
          see: smell([
            'A calculation of ten lines needs a database, a user who is logged in, and the class <code>Customer</code> with everything that hangs on it.',
            '“We’d better write it again.” A test needs forty lines of preparation. A context can’t move out, although everybody has agreed on it.',
            'The rule stands in the middle of technical code: <code>DbContext</code>, <code>HttpContext</code>, a file path.',
            'The part speaks the language of its surroundings and has no words of its own. In order to say what a price is, it needs the whole customer.',
            '<b>Write down what would have to come along.</b> Do you see names of technology? Then it is technical. Do you see words of the business that this rule doesn’t need? Then the border is in the wrong place.',
            'Technical: move the rule into the model, and give it a <a href="#/technical/solution-structure">port</a> for what it needs. Model: ask which three facts the rule really needs, and hand over exactly these.']),
          name: `<p><dfn>Immobility</dfn> means that useful parts can’t be separated from the rest without great effort and risk. Martin thinks of reuse in other systems.</p>
<p><b>Here DDD adds a warning.</b> Reuse isn’t always a goal. Two contexts that share a class because it was already there are tied together from now on. A second, small <code>Customer</code> in another context is often cheaper than one that everybody shares. So a part should be <b>movable</b>, for tests and for a later <a href="#/technical/context-to-service">separation</a>, but not everything that can be shared should be.</p>`
        },
        {
          title: 'Viscosity: the wrong way is easier',
          picture: '<p>There is a paved path around the lawn, and a brown line straight across it. The brown line shows where people really need to go.</p>',
          see: smell([
            'The right way takes six files. The wrong way is one <code>UPDATE</code>, or one more <code>if</code> in the screen.',
            '“Just this once.” The good solution is described in a document, and nobody follows it. New colleagues learn the shortcuts first.',
            'The build is slow, the tests take an hour, a release needs four signatures. Or the structure asks for a lot of code for very little.',
            'The model has <b>no way at all</b> for something that people have to do every week. So they go around it. A verdict has to be corrected now and then, and the program says that this doesn’t happen.',
            '<b>Ask the last person who took the shortcut</b>, and don’t blame them: “What would have been the right way?” If they can describe it, it is too slow or too long. If there is none, a concept is missing.',
            'Technical: make the right way faster than the wrong one. Model: ask the experts what they do in this case and what they call it. Then give it a name and a method: <code>CorrectVerdict</code>, with a reason and a signature.']),
          name: `<p><dfn>Viscosity</dfn> means that doing things right is harder than doing them wrong. Martin knows two forms: of the <b>software</b>, and of the <b>environment</b>, such as a slow build.</p>
<p>Shortcuts are worth reading. If ten people independently take the same one, they aren’t careless. They are showing you a hole in the model. In a private spreadsheet next to the system, there is often a concept waiting for its name.</p>`
        },
        {
          title: 'Needless complexity: built for a day that never came',
          picture: '<p>Somebody buys a bus, because one day the family might be larger. Now they look for a parking place for it, every evening.</p>',
          see: smell([
            'Interfaces with exactly one implementation, and no test or border that needs them. Settings that nobody has ever changed. A framework for rules, with one rule.',
            'It takes days before a new colleague can change a text. Every question is answered with “that is because later we want to …”.',
            'Somebody prepared the program for changes that didn’t come.',
            '<b>DDD itself can be the cause.</b> Aggregates and events for a list of telephone numbers. Seven contexts for three people. A border between two parts that mean the same thing.',
            '<b>Ask every element: who needs you today?</b> It should be a sentence of an expert, a change of the last year, or a test. “It is good practice” doesn’t count.',
            'Technical: remove it. The version history keeps it. Model: go back to the <a href="#/strategic/subdomains">core domain</a>. Put the careful model there, and let the rest be simple.']),
          name: `<p><dfn>Needless complexity</dfn> means that the design contains parts that bring no benefit now. Martin’s advice for change is modest: write it simply, and make it flexible <b>when the first change of that kind arrives</b>, not before.</p>
<p>This is the smell of good students. After a school like this one, you see aggregates everywhere. Not everything complicated is needless, though: if the business itself is complicated, the model may be, too. The difference between the two is explained in <a href="#/distinctions/essential-accidental">Fine distinctions</a>.</p>`
        },
        {
          title: 'Needless repetition: the same thing, again and again',
          picture: '<p>Two people have the same birthday. You could write it down once for both. But if one of them turns out to be born a day later, you had better not have merged them.</p>',
          see: smell([
            'The same lines in five places, each one slightly different.',
            'A mistake is repaired and comes back, because it was repaired in only four of the five places. “Which version is right?”',
            'Somebody copied technical code: opening a file, trying again, formatting a date.',
            'A <b>rule</b> of the business has no home, so everybody who needs it writes it again. This is the story of <a href="#/why/scattered-rules">Rules with no home</a>.',
            '<b>Ask: if one copy changes, must the others change as well, for the same reason and because of the same people?</b> Yes: it is one piece of knowledge. No: these are two things that happen to look alike today.',
            'One piece of knowledge: give it one home, in a value object or in an aggregate. Two things that look alike: <b>leave them</b>. This repetition isn’t needless.']),
          name: `<p><dfn>Needless repetition</dfn> means that structures repeat that could be united in one abstraction. According to Martin, the developers are missing an abstraction.</p>
<p><b>This is the most dangerous smell for a domain model</b>, because its usual cure can cause the four smells above. Three departments have a class with <code>Name</code> and <code>Code</code>. Somebody makes one class out of them, and it looks cleaner on that day. From then on, every change needs three departments (rigidity), breaks something elsewhere (fragility), and no part can be separated any more (immobility).</p>
<p>So the word that matters is <b>needless</b>. Inside one context, a rule should exist once. Between two contexts, similar classes are often a sign of health.</p>
<p>Martin has a sentence that helps here as well. It belongs to his single-responsibility principle: look at the <b>reason to change</b>. Two copies with two reasons to change are two different things.</p>`
        },
        {
          title: 'Opacity: nobody understands it',
          picture: '<p>A note on the fridge says: “Blue one, not before 5, except J.” The person who wrote it knows exactly what it means.</p>',
          see: smell([
            '<code>if (s == 3 && f2 && !x.Old)</code>. Methods that are called <code>Process</code> or <code>Handle</code>. A comment that explains what the next line does.',
            'Only one person can change this part. Others ask that person, or they write something new next to it.',
            'The code is written in a complicated way: long methods, abbreviations, clever tricks.',
            'The condition stands for an <b>idea that has no name</b>. The experts have a word for it, or they notice in the conversation that they need one.',
            '<b>Tidy up first, and then read it aloud to an expert.</b> If they understand it now, it was the style. If they still ask “what is that supposed to be?”, it is the model.',
            'Technical: short methods and clear names. Model: ask what the condition is <b>for</b>, and use the answer as a name: <code>IsReadyForVerdict</code>.']),
          name: `<p><dfn>Opacity</dfn> means that code is hard to understand and doesn’t show its intention. It grows with time, if nobody works against it, because the authors forget what they knew while they were writing.</p>
<p>In DDD, understanding has a second reader. It isn’t enough that a good developer can follow the steps. An expert should recognize the <b>business</b> in it. Evans has a chapter about this work: <em>Making Implicit Concepts Explicit</em>. A condition with three parts that everybody has to explain is such an implicit concept.</p>`
        },
        {
          title: 'Smells seldom come alone',
          picture: '<p>A patient has three complaints. A tired doctor writes three prescriptions. A good one asks first whether one illness is behind all three.</p>',
          guide: {
            see: 'Five causes, each with the smells that may gather around it.',
            play: ['Begin with <b>Two meanings in one class</b>. Which smell would your team notice first?', 'Compare <b>An idea without a name</b> with <b>Built for a day that never came</b>. Which smells do they share? What is different?', 'Find a smell that appears in three groups. What does it tell you when you see it alone?'],
            keep: 'One smell alone says little. The group says more, and the place where the smells meet says the most.'
          },
          see: { widget: 'dsGroups' },
          name: `<p>In medicine, <dfn>comorbidity</dfn> means that one patient has several conditions at the same time. It is a good comparison, also because it warns us. When two things appear together, there are three explanations:</p>
<ul><li><b>One cause for both.</b> Two meanings in one class make it rigid and fragile.</li>
<li><b>One leads to the other.</b> A slow and rigid design tempts people to copy. Now you have needless repetition as well.</li>
<li><b>Chance.</b> A class that is ten years old may simply have two problems.</li></ul>
<p><b>What has been measured?</b> Researchers looked at 395 releases of 30 open-source Java systems (<a href="https://www.iris.unisa.it/handle/11386/4708098" target="_blank" rel="noopener">Palomba and others, 2018</a>). Of all classes with a code smell, <b>59% had more than one</b>. In <a href="https://2013.icse-conferences.org/content/exploring-impact-inter-smell-relations-software-maintainability-empirical-study.html" target="_blank" rel="noopener">another study</a>, professional developers changed four systems for four weeks. Smells in the same place influenced each other and made the work harder.</p>
<p><b>Read this with care.</b> These studies are about <b>code smells</b>, such as a method that is too long. They are smaller than Martin’s seven, and tools can find them. That the seven also gather in groups is experience and reasoning. The five groups above are ours, and nobody has counted them.</p>
<p>So don’t work through a list of smells. Mark them all on one drawing of the system, and begin where the marks lie on top of each other.</p>`
        },
        {
          title: 'From the smell to the cause',
          picture: '<p>The car doesn’t start. You can change the battery, the starter and the cable, one after the other. Or you measure first, for one minute.</p>',
          guide: {
            see: 'Eight findings. Four smells appear twice, each time with another cause.',
            play: ['Cover the title of the card with your finger. Can you decide without it?', 'Decide for each finding: is it built badly, or does it mean the wrong thing?', 'Which findings can your team repair without asking anybody?'],
            keep: 'The name of the smell never decides. The evidence decides.'
          },
          see: { widget: 'dsTell' },
          name: `<p>Martin describes the work in three steps: <b>detect</b> the problem, <b>diagnose</b> it, <b>solve</b> it. Most teams are good at the first one and quick with the third one. The second one is skipped.</p>
<p>A diagnosis can be this small:</p>
<ol><li><b>Smell:</b> what exactly happened, with a date? “On 3 March, a new field took nine days.”</li>
<li><b>Two guesses:</b> one technical, and one in the model.</li>
<li><b>One question</b> that separates them: the line “How to tell”.</li>
<li><b>The smallest cure</b> for the cause that is left. And a date to check if the smell is gone.</li></ol>
<p>If there is a group of smells, make <b>one</b> diagnosis for the group. A good guess explains all of them. If you have cured the cause, the others should become weaker as well. If they don’t, your guess was wrong, and that is worth knowing.</p>
<p>Sometimes you leave a smell alone. If a part is ugly, works, and hasn’t changed for two years, it costs nothing. Spend your time where the changes are.</p>`
        }
      ],
      critical: `<p>In critical systems, smells have a price that you can name. Every changed part has to be checked and tested again. So a rigid design makes every correction more expensive, and a fragile one makes it hard to argue which parts a change can’t have affected. Viscosity is the most serious one: if the safe procedure is much slower than the shortcut, people under pressure will take the shortcut.</p>
<p><b>The limit:</b> a design without smells isn’t a safe design. Smells speak about how easy it is to change the software. They say nothing about whether it does the right thing in an emergency, and they replace no review, no test and no hazard analysis. Repetition can even be intended there: some systems calculate the same value twice, in two independent ways, so that one can check the other.</p>`,
      dev: [
        'Collect smells for two weeks, with a date and one sentence each. Mark them on a drawing of the system, and look for the place where they gather.',
        'Look at the version history: which files change together again and again? Do they also belong together for an expert?',
        'Before you merge two similar classes, ask who would ask for a change of each one. Two people, two classes.',
        'When you find a shortcut in the database, write down what the person wanted to achieve. That is a requirement.',
        'Remove one thing in each sprint that nobody needs today.'
      ],
      code: `namespace OneFlagForEverybody                              // fragility: two meanings in one word
{
    public sealed class Customer
    {
        public bool IsActive { get; set; } = true;          // marketing sets it, accounting reads it
        public decimal OpenAmount { get; set; }
    }

    public static class Reminders
    {
        public static bool IsNeededFor(Customer c) => c.IsActive && c.OpenAmount > 0m;
    }
}

namespace Marketing                                       // here, the question is: may we write to this person?
{
    public sealed class Contact(string customerId)
    {
        public string CustomerId { get; } = customerId;
        public bool WantsAdvertising { get; private set; } = true;
        public void StopAdvertising() => WantsAdvertising = false;
    }
}

namespace Accounting                                      // here, the question is: does this customer owe us money?
{
    public sealed class Account(string customerId, decimal openAmount)
    {
        public string CustomerId { get; } = customerId;
        public decimal OpenAmount { get; private set; } = openAmount;
        public bool NeedsReminder => OpenAmount > 0m;

        public void Pay(decimal amount)
        {
            if (amount <= 0m || amount > OpenAmount) throw new ArgumentOutOfRangeException(nameof(amount));
            OpenAmount -= amount;
        }
    }
}`,
      codeNote: 'Above: marketing sets <code>IsActive</code> to false, and a customer with an open invoice gets no reminder. Nobody made a mistake in the code. Below: two questions, two types, one shared id. There are more lines, and the surprise is gone.',
      myths: [
        ['“A smell is a bug.”', 'The program may be completely correct. A smell tells you that the <b>next</b> change will be expensive.'],
        ['“Duplicate code is always bad.”', 'One piece of knowledge in two places is bad. Two pieces of knowledge that look alike are fine.'],
        ['“We have smells, so we need a new system.”', 'Martin himself notes that such redesigns rarely succeed, because the old system keeps moving. Find one cause and cure it.'],
        ['“With DDD, the smells disappear.”', 'DDD helps with causes in the model. It does nothing for a slow build, and too much of it is a smell of its own.'],
        ['“Three smells, three problems.”', 'Often it is one. Look for a cause that explains all three before you cure the first one.'],
        ['“These seven are all there is.”', 'They are one useful list by one author. Others have longer ones, about smaller parts of the code.']
      ],
      keep: [
        'Rigidity, fragility, immobility, viscosity, needless complexity, needless repetition, opacity: seven symptoms, named by Martin.',
        'The same smell can come from the way the code is built or from what it means.',
        'Who has to agree? What do both places read? What must come along? Was there a right way? Who needs it today? Same reason to change? Does an expert understand it?',
        'Never merge two meanings in order to remove a repetition.',
        'Smells seldom come alone. Look for the illness behind the group, and not for a cure for each symptom.'
      ],
      next: 'messy-system'
    },
    quiz: [
      { q: 'You change the text of an invoice, and the export of the time sheets breaks. Which smell is it?', options: ['Rigidity', 'Fragility', 'Viscosity', 'Opacity'], answer: 1, explain: 'It broke in a place that has nothing to do with the change. With rigidity you would have seen the work before.' },
      { q: 'Two contexts each have a small class Product with a name and a number. They change for different reasons. What do you do?', options: ['Move both into a shared library', 'Let one inherit from the other', 'Leave them as they are', 'Replace both by one interface'], answer: 2, explain: 'Different reasons to change mean different things. This repetition isn’t needless.' },
      { q: 'Ten people correct the same field directly in the database, because the program offers no other way. What is the most useful reading?', options: ['The database needs stricter permissions', 'The ten people need training', 'The tests are too slow for them', 'The model doesn’t know an activity that the business has'], answer: 3, explain: 'There is no right way that they avoided. The shortcut shows a missing concept. Permissions may come later, once a right way exists.' },
      { q: 'A new field for payroll needs the agreement of sales and support. What do you suspect first?', options: ['One class carries several meanings', 'The compiler is too strict', 'The teams don’t like each other', 'There are too few interfaces in the code'], answer: 0, explain: 'If a department has to agree to a change that isn’t about its work, a border of meaning is missing. An interface doesn’t add that border.' },
      { q: 'What does a smell tell you about its cause?', options: ['Exactly which principle was violated', 'That a bounded context is missing', 'That there is one, but not which one', 'Nothing useful, because it is only a feeling'], answer: 2, explain: 'A smell is a symptom. The same one can come from the code or from the model, so a diagnosis comes next.' },
      { q: 'A small tool for telephone numbers has aggregates, domain events and an outbox. Which smell is this?', options: ['Immobility, since it can’t be reused', 'Opacity, since the names are technical', 'Needless repetition', 'Needless complexity'], answer: 3, explain: 'No rule of the business needs these parts. DDD in the wrong place is a cause of this smell.' },
      { q: 'You have cleaned up a condition, and the names are good. The expert still asks what it is supposed to be. What next?', options: ['Ask what the condition is for, and name that idea', 'Write a longer comment above it', 'Split the method into smaller ones', 'Accept it, since experts can’t read code'], answer: 0, explain: 'The style is fine now. What is missing is a concept, and the expert can help you to name it.' },
      { q: 'One class shows rigidity, fragility and opacity. What do you do first?', options: ['Cure the three smells one after the other', 'Look for one cause behind all three', 'Rewrite the class from the beginning', 'Move it to its own service'], answer: 1, explain: 'Smells that gather in one place often share a cause, for example two meanings in one class.' },
      { q: 'A study found that 59% of the Java classes with a code smell had more than one. What may you conclude?', options: ['In these systems, code smells often appeared together', 'One cause is behind 59% of all problems', 'Martin’s seven smells appear together in 59% of cases', 'Each smell produces the next one'], answer: 0, explain: 'That is what was counted. It doesn’t show the causes, and it was about code smells and not about Martin’s seven design smells.' }
    ]
  });
})();
