/* The Overview of each section (#/<section>). Blocks: { title, html?, widget?, reading?, after?, figure? }. The Overview of the Labs is in js/labs/overview.js. */
window.DDD = window.DDD || {};
(function () {
  const code = src => `<pre class="code">${src.trim().split('\n').map(DDD.highlightLine).join('\n')}</pre>`;
  const { T, box, arrow } = DDD.fig;

  /* One change request at a time: which way of thinking answers it? */
  DDD.widgets.oodOrDdd = () => DDD.widgets.sides({
    start: 'Six things that people said in one week. Whose question is each one?',
    all: 'Notice that none of them could be answered with the other way of thinking.',
    sides: [['ood', 'OOD', 'a question for OOD'], ['ddd', 'DDD', 'a question for DDD']],
    items: [
      ['Another ranking method', '\u201CWe want to switch between two algorithms without touching the rest.\u201D', 'ood', 'It is about flexible code. An interface with two implementations solves it in any kind of program.'],
      ['Two causes for one incident', '\u201CWhich of the two screens is right?\u201D', 'ddd', 'No interface can tell you. Somebody has to say what each screen means by cause.'],
      ['A class of 2,000 lines', '\u201CEvery change breaks something else in it.\u201D', 'ood', 'Too many responsibilities in one class. You see it without knowing anything about power plants.'],
      ['Case and evidence', '\u201CMay they be saved separately?\u201D', 'ddd', 'It depends on a rule of the business: no verdict without evidence.'],
      ['Tests that need a clock', '\u201CThe test fails after midnight.\u201D', 'ood', 'Pass the clock in from outside. It is a dependency, not a business rule.'],
      ['The word \u201Cunit\u201D', '\u201CA reactor unit, or a unit of measurement?\u201D', 'ddd', 'One word with two meanings is a border between two models.']]
  });

  DDD.theory = {
    why: [
      {
        title: 'What DDD is for',
        html: `<p>Some software is hard because of the machine: it must be fast, or small, or run on ten thousand computers. Other software is hard because of the <b>business</b>: the rules are many, they have exceptions, and people use the same word for different things.</p>
<p><b>Domain-Driven Design</b> (DDD) is for the second kind. Eric Evans described it in 2003. It says three things:</p>
<ol>
  <li><b>Speak one language.</b> The people who know the business and the people who write the code use the same words, and the words are in the code.</li>
  <li><b>Draw borders around meanings.</b> A word may mean something else in another part of the business. Each meaning gets its own model.</li>
  <li><b>Let the model keep the rules.</b> A rule lives in one place, in the object it protects, so that nobody can forget it.</li>
</ol>
<p>None of the three needs a framework. In this school you do them in plain C#.</p>
<p>Is this a luxury for teams with much time? No, where rules are many or mistakes are expensive. The lesson <a href="#/why/not-a-luxury">Why DDD is not a luxury</a> separates what a project can\u2019t skip from what it may leave out.</p>
<p>New to all of this? Begin with <a href="#/why/how-we-got-here">How we got here</a>. It is short, it uses one small example, and you can read this overview afterwards.</p>`
      },
      {
        title: 'The three parts of this school',
        html: `<p>The chapters of the menu carry the established names of DDD, so you can look up a concept directly. They are ordered by the question they answer:</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Part</th><th>The question</th><th>You work with</th><th>Its main concepts</th></tr></thead><tbody>
<tr><th><a href="#/strategic">Strategic design</a></th><td data-label="The question">What does it mean, and where does this meaning end?</td><td data-label="You work with">experts and other teams</td><td data-label="Its main concepts">ubiquitous language, subdomains, bounded contexts, context maps</td></tr>
<tr><th><a href="#/tactical">Tactical design</a></th><td data-label="The question">Which rules must hold, and who guards them?</td><td data-label="You work with">the model inside one border</td><td data-label="Its main concepts">value objects, entities, aggregates and their roots, domain events, repositories</td></tr>
<tr><th><a href="#/technical">Technical design</a></th><td data-label="The question">How does the model run, get stored and talk to others?</td><td data-label="You work with">the program around the model</td><td data-label="Its main concepts">layers, application services, EF Core, messages, evolution</td></tr>
</tbody></table></div>
<p>The lesson <a href="#/why/three-designs">Strategic, tactical and technical design</a> follows one wish through all three and shows how to tell them apart.</p>
<p>The first two are the usual halves of DDD. The name \u201Ctechnical design\u201D is our own, and some of its patterns come from elsewhere. They carry the mark <span class="pill companion">Companion</span>. Every standard term, from abstract core to value object, is on one page: <a href="#/concepts">All DDD concepts</a>.</p>
<p>At the end, <a href="#/whole">Seeing the whole</a> brings the three together. There you draw a map on your own, and look at your own system.</p>`
      },
      {
        title: 'Object-oriented design and DDD',
        html: `<p>If you know C#, you already know <b>object-oriented design</b> (OOD): encapsulation, interfaces, the SOLID principles, design patterns. So what is new? People often answer \u201Cnothing\u201D or \u201Ceverything\u201D. Both are wrong, because the two answer <b>different questions</b>.</p>
<div class="table-scroll"><table class="notation vs-table">
<thead><tr><th></th><th>Object-oriented design</th><th>Domain-Driven Design</th></tr></thead>
<tbody>
<tr><th>The question</th><td data-label="Object-oriented design">How do I divide this code into objects, so that it is easy to change?</td><td data-label="Domain-Driven Design">What does the business mean, which rules must hold, and where does each meaning end?</td></tr>
<tr><th>You start from</th><td data-label="Object-oriented design">Responsibilities and dependencies in the code</td><td data-label="Domain-Driven Design">A conversation with the people who know the domain</td></tr>
<tr><th>The names</th><td data-label="Object-oriented design">Any clear name, also technical ones: <code>Handler</code>, <code>Strategy</code></td><td data-label="Domain-Driven Design">The words of the experts: <code>RootCauseCase</code>, <code>Verdict</code></td></tr>
<tr><th>The size</th><td data-label="Object-oriented design">A class, or a few classes that work together</td><td data-label="Domain-Driven Design">From one word up to a map of the whole system and its teams</td></tr>
<tr><th>Protection</th><td data-label="Object-oriented design">An object protects <b>its own</b> state</td><td data-label="Domain-Driven Design">An aggregate protects rules that cover <b>several</b> objects, in every save</td></tr>
<tr><th>Typical tools</th><td data-label="Object-oriented design">Encapsulation, polymorphism, SOLID, design patterns</td><td data-label="Domain-Driven Design">Shared language, bounded contexts, value objects, entities, aggregates, domain events</td></tr>
<tr><th>A good result</th><td data-label="Object-oriented design">You change one part, and the rest doesn\u2019t notice</td><td data-label="Domain-Driven Design">An expert reads the names and the tests and says: yes, this is how it works</td></tr>
<tr><th>Useful for</th><td data-label="Object-oriented design">All object-oriented software: a game, a compiler, a driver, a DDD model</td><td data-label="Domain-Driven Design">Software with many business rules, words that people argue about, and a long life</td></tr>
</tbody></table></div>
<p class="muted small">The table shows the center of each one. The border isn\u2019t sharp: good object-oriented designers have looked for the right words since the 1980s.</p>`
      },
      {
        title: 'The same rule, two ways of thinking',
        html: `<p>The rule: <em>an investigation can\u2019t be closed without evidence.</em> Here is a class with <b>good</b> object-oriented design. Its data is hidden, and nobody can go around the rule:</p>
${code(`
public void Close(string cause)
{
    if (IsClosed) throw new InvalidOperationException("Already closed.");
    if (_evidence.Count == 0) throw new InvalidOperationException("Evidence is missing.");
    Cause = cause;
    IsClosed = true;
}`)}
<p>There is nothing to repair here. What could DDD add? A question to Ioanna, the diagnosis engineer: \u201CWhat happens when you close a case?\u201D She says: \u201CWe don\u2019t just close it. An engineer signs a <b>verdict</b>. And the cause must be one of the <b>hypotheses</b> that we have examined.\u201D</p>
${code(`
public void CloseWithVerdict(string cause, string issuedBy, DateTimeOffset issuedAt)
{
    MustBeOpen();
    if (_evidence.Count == 0) throw new DomainRuleViolation("A case can't close without evidence.");
    // ... the cause must be one of the hypotheses, and somebody must sign
    Verdict = new Verdict(cause, hypothesis.Confidence, issuedBy, issuedAt);
}`)}
<p>Both classes are built equally well, and both are object-oriented. The second one <b>knows more</b>: two rules and two words that were missing, and nobody could have seen in the code that they were missing. DDD didn\u2019t bring a new technique. It brought the conversation that told us <b>what</b> to build.</p>
<p>The lesson <a href="#/why/ood-and-ddd">Object-oriented design and DDD</a> goes on from here: a perfect class with the wrong meaning, correct objects that are wrong together, a job for which OOD is enough, and DDD without objects.</p>`
      },
      {
        title: 'They work together',
        figure: () => ({
          w: 480, h: 330, title: 'From the conversation to the code',
          svg: box('talk', 20, 20, 440, 56, 'c-amber', 'Conversation with experts', 'words, rules, exceptions') +
            arrow(240, 76, 240, 104) +
            box('strategic', 20, 106, 440, 56, 'c-violet', 'DDD, strategic', 'where does each meaning hold?') +
            arrow(240, 162, 240, 190) +
            box('tactical', 20, 192, 440, 56, 'c-green', 'DDD, tactical', 'which rules hold together, and who guards them?') +
            arrow(240, 248, 240, 276) +
            box('ood', 20, 278, 440, 46, 'c-blue', 'OOD: clean classes that do it'),
          parts: {
            talk: ['Conversation', 'Good object-oriented designers talk with experts, too. DDD makes it the center: here the work begins, and you return to it all the time.'],
            strategic: ['Strategic design', 'Which models do we need? OOD helps you inside one model. It has no name for the border between two meanings.'],
            tactical: ['Tactical design', 'Value objects, entities and aggregates. Here DDD and OOD overlap: an aggregate is encapsulation for a group of objects.'],
            ood: ['OOD', 'Small classes, clear dependencies, replaceable parts. Without it, a good model becomes code that nobody dares to touch.']
          },
          caption: 'Tap a step. In C# we build the model with objects, so DDD needs good OOD. The ideas also work in functional languages, for example in F#.'
        }),
        html: `<h3>Which one do you need?</h3>
<ul>
  <li><b>OOD alone is enough</b> when the difficulty is technical: a parser, a drawing library, a small tool. There is no expert whose words you have to understand.</li>
  <li><b>Neither is needed in depth</b> when the program only stores and shows data. A simple page over a table is a good solution, not a lazy one.</li>
  <li><b>Add strategic DDD</b> when several teams or departments use the same words, even if the code inside each part is simple.</li>
  <li><b>Add tactical DDD</b> in the part where the rules are many and mistakes are expensive. Usually that is a small part of the system.</li>
</ul>`
      },
      {
        title: 'Whose question is it?',
        html: '<p>Try it with six remarks from the team that looks after NEXUS-1.</p>',
        widget: 'oodOrDdd'
      },
      {
        title: 'Why DDD matters in critical systems',
        html: `<p>In critical systems, such as spacecraft, aircraft, power plants or banks, many serious software errors start before any code is written. Robyn Lutz studied <a href="https://www.academia.edu/845001/Analyzing_software_requirements_errors_in_safety_critical_embedded_systems" target="_blank" rel="noopener">387 software errors of the Voyager and Galileo spacecraft</a> (1993). Among the safety-related functional faults, errors in recognizing the requirements were the main cause: 62% on Voyager and 79% on Galileo.</p>
<p>DDD works on exactly that problem. It gives experts and developers one language, makes the borders between models visible, and puts the rules where they can be read and tested.</p>
<h3>How strong is this argument?</h3>
<p>It is a <b>reasoned argument, not a measured result</b>. We think you should know the difference:</p>
<ul>
  <li><b>Well documented:</b> misunderstood requirements and interfaces are a frequent source of serious faults. The study is older than DDD and doesn\u2019t test it.</li>
  <li><b>Some evidence:</b> a <a href="https://arxiv.org/abs/2310.01905v4" target="_blank" rel="noopener">review of 36 studies about DDD</a> gives a positive picture, mostly about code that is easier to maintain. 17 of the 36 had no concrete measurements.</li>
  <li><b>Not shown:</b> we found no study that measures whether DDD makes a system safer or prevents accidents.</li>
</ul>
<h3>Where it fits</h3>
<p>The link is most direct in <b>banking</b>. One published example is the <a href="https://arxiv.org/pdf/1704.04173" target="_blank" rel="noopener">currency exchange system of Danske Bank</a>, which was moved from one large program to services. Its authors name the bounded context as a key idea behind such services. They don\u2019t measure what DDD added. In <b>nuclear, aviation and space</b>, it fits best in the software <b>around</b> the safety function: monitoring, planning, analysis and digital twins.</p>
<p>DDD doesn\u2019t replace hazard analysis, safety standards such as DO-178C for aircraft, or formal verification. It can give them a clearer model to start from. NEXUS-1, our example, is a teaching system for monitoring. It is not a reactor protection system.</p>
<p>Every lesson has a box about this subject, with its limit. All of them together are on the page <a href="#/critical">DDD in critical systems</a>.</p>`
      },
      {
        title: 'Where the ideas come from',
        html: `<p>DDD didn\u2019t begin with an empty page. Many of its building blocks are older, and some of its neighbors came later. Whoever knows the history understands better what is really new in it.</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Year</th><th>Who and what</th><th>What DDD uses today</th></tr></thead><tbody>
<tr><th>1967</th><td data-label="Who and what"><b>Simula</b>, by Ole-Johan Dahl and Kristen Nygaard, brings classes and objects, in order to simulate parts of the world</td><td data-label="What DDD uses today">a program can be a model</td></tr>
<tr><th>1968</th><td data-label="Who and what"><b>Melvin Conway</b> asks <a href="https://www.melconway.com/Home/Committees_Paper.html" target="_blank" rel="noopener">how committees invent</a>, and sees that designs copy the communication of their organization</td><td data-label="What DDD uses today">nothing directly, but it helps to read a <a href="#/whole/whole-on-one-page">context map</a> (it stands beside DDD)</td></tr>
<tr><th>1969, 1972</th><td data-label="Who and what"><b>Tony Hoare</b> describes how to reason about programs, and rules that data always keep</td><td data-label="What DDD uses today"><a href="#/tactical/invariants">invariants</a></td></tr>
<tr><th>1972</th><td data-label="Who and what"><b>David Parnas</b> asks by which <a href="https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html" target="_blank" rel="noopener">criteria</a> a system should be divided into modules, and recommends hiding decisions</td><td data-label="What DDD uses today"><a href="#/tactical/modules">modules</a>, encapsulation</td></tr>
<tr><th>from 1986</th><td data-label="Who and what"><b>Bertrand Meyer</b>: <a href="https://www.kth.se/social/files/59526bfb56be5b4f17000807/meyer-92-contracts.pdf" target="_blank" rel="noopener">Design by Contract</a>, with his language Eiffel and a well-known book in 1988</td><td data-label="What DDD uses today">invariants of a class, assertions</td></tr>
<tr><th>1987</th><td data-label="Who and what"><b>Hector Garcia-Molina and Kenneth Salem</b> describe sagas for long transactions in databases</td><td data-label="What DDD uses today"><a href="#/technical/process-manager">sagas</a> (companion)</td></tr>
<tr><th>2002</th><td data-label="Who and what"><b>Martin Fowler</b>, <a href="https://martinfowler.com/eaaCatalog/" target="_blank" rel="noopener"><em>Patterns of Enterprise Application Architecture</em></a></td><td data-label="What DDD uses today">names for domain model, repository, value object, unit of work</td></tr>
<tr><th><b>2003</b></th><td data-label="Who and what"><b>Eric Evans</b>, <em>Domain-Driven Design</em></td><td data-label="What DDD uses today">ubiquitous language, bounded context, aggregate, core domain, and one approach that connects everything</td></tr>
<tr><th>2003</th><td data-label="Who and what"><b>Robert C. Martin</b>, <em>Agile Software Development</em>, names seven smells of a design</td><td data-label="What DDD uses today"><a href="#/whole/design-smells">design smells</a> (companion)</td></tr>
<tr><th>2003</th><td data-label="Who and what"><b>Gregor Hohpe and Bobby Woolf</b>, <em>Enterprise Integration Patterns</em></td><td data-label="What DDD uses today">process manager and idempotent receiver (companions)</td></tr>
<tr><th>2005</th><td data-label="Who and what"><b>Alistair Cockburn</b>: ports and adapters. <b>Martin Fowler</b>: event sourcing</td><td data-label="What DDD uses today"><a href="#/technical/solution-structure">architecture</a>, <a href="#/technical/event-sourcing">event sourcing</a> (companion)</td></tr>
<tr><th>2008</th><td data-label="Who and what"><b>Jeffrey Palermo</b> describes the <a href="https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/" target="_blank" rel="noopener">onion architecture</a></td><td data-label="What DDD uses today"><a href="#/technical/architecture-styles">architecture</a> (companion)</td></tr>
<tr><th>2011, 2013</th><td data-label="Who and what"><b>Vaughn Vernon</b>: <a href="https://www.dddcommunity.org/library/vernon_2011/" target="_blank" rel="noopener"><em>Effective Aggregate Design</em></a>, then <em>Implementing Domain-Driven Design</em></td><td data-label="What DDD uses today"><a href="#/tactical/aggregate-size">small aggregates</a></td></tr>
<tr><th>2012</th><td data-label="Who and what"><b>Robert C. Martin</b> brings several styles together as <a href="https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html" target="_blank" rel="noopener">clean architecture</a></td><td data-label="What DDD uses today"><a href="#/technical/architecture-styles">architecture</a> (companion)</td></tr>
<tr><th>2013</th><td data-label="Who and what"><b>Alberto Brandolini</b> <a href="https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html" target="_blank" rel="noopener">introduces event storming</a></td><td data-label="What DDD uses today"><a href="#/strategic/event-storming">event storming</a> (companion)</td></tr>
<tr><th>2014</th><td data-label="Who and what"><b>James Lewis and Martin Fowler</b> describe microservices</td><td data-label="What DDD uses today">many new readers for bounded contexts</td></tr>
<tr><th>2015</th><td data-label="Who and what"><b>Eric Evans</b>, <a href="https://domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf" target="_blank" rel="noopener"><em>DDD Reference</em></a></td><td data-label="What DDD uses today">a short list of all patterns, now with domain events</td></tr>
<tr><th>2018</th><td data-label="Who and what"><b>Jimmy Bogard</b> describes <a href="https://jimmybogard.com/vertical-slice-architecture/" target="_blank" rel="noopener">vertical slices</a></td><td data-label="What DDD uses today"><a href="#/technical/architecture-styles">architecture</a> (companion)</td></tr>
</tbody></table></div>
<p><b>So what did Evans add?</b> The older ideas mostly ask how to build a program <b>correctly</b>. He put another question in front: <b>what does the business mean?</b> An invariant is the best example. The word comes from the theory of programs. In DDD, the experts tell you the rule, and the rule tells you where the border of an aggregate lies.</p>
<p>Which idea belongs to DDD, and which one only stands beside it? <a href="#/origins">From DDD or not?</a> answers it for each idea.</p>
<p class="muted small">This is a selection, not a complete history. Under the titles of many lessons, you find a line about the origin of the concept.</p>`
      },
      {
        title: 'What we build on',
        reading: [
          ['Eric Evans, <em>Domain-Driven Design</em> (2003).', 'The original. Its second half, about boundaries, is what most teams discover too late.'],
          ['Vaughn Vernon, <em>Implementing Domain-Driven Design</em> (2013).', 'Tactical design in detail, with many wrong turns explained.'],
          ['Scott Wlaschin, <em>Domain Modeling Made Functional</em> (2018).', 'DDD without object orientation, in F#. The best proof that the two are different things.'],
          ['Grigorios Agathangelidis, <em>From Domain to Twin</em> and <em>From Context to Flow</em> (2026).', 'DDD explained with NEXUS-1, the system of this school.']
        ]
      }
    ],
    strategic: [{
      title: 'What this part is about',
      html: `<p>Strategic design comes before classes. It asks where a word changes its meaning, which part of the business deserves the best work, and who owns each fact. You met the idea in <a href="#/why/two-truths">DDD in one example</a>.</p>
<p><b>Don\u2019t confuse it with architecture.</b> Architecture decides how programs run and communicate. Strategic design decides what each part <em>means</em>. One can change without the other. More pairs like this are in <a href="#/distinctions">Fine distinctions</a>.</p>
<p><b>Don\u2019t confuse it with the layout of a database either.</b> If you know SQL Server, a bounded context may look like a schema. They are related, but not one to one. <a href="#/strategic/schema-or-context">Schema or bounded context?</a> explains it from the point of view of a database developer.</p>`
    }],
    tactical: [{
      title: 'What this part is about',
      html: `<p>Tactical design builds the model <b>inside</b> one border. Most of its tools answer a single question:</p>
<div class="table-scroll"><table class="notation vs-table">
<thead><tr><th>Building block</th><th>The question it answers</th><th>In NEXUS-1</th></tr></thead>
<tbody>
<tr><th>Value object</th><td data-label="The question it answers">What does this value mean, and which values are possible?</td><td data-label="In NEXUS-1"><code>SignalTag</code>, <code>ConfidenceScore</code></td></tr>
<tr><th>Entity</th><td data-label="The question it answers">What stays the same thing while its data changes?</td><td data-label="In NEXUS-1"><code>Hypothesis</code></td></tr>
<tr><th>Aggregate</th><td data-label="The question it answers">What must be right together, in every save?</td><td data-label="In NEXUS-1"><code>RootCauseCase</code> with its evidence</td></tr>
<tr><th>Repository</th><td data-label="The question it answers">Where do I get a whole aggregate, and where do I give it back?</td><td data-label="In NEXUS-1"><code>ICaseRepository</code></td></tr>
<tr><th>Module</th><td data-label="The question it answers">Which ideas belong to one chapter?</td><td data-label="In NEXUS-1"><code>Nexus.Diagnostics</code></td></tr>
<tr><th>Domain event</th><td data-label="The question it answers">What happened that others may want to know?</td><td data-label="In NEXUS-1"><code>CaseClosed</code></td></tr>
<tr><th>Domain service</th><td data-label="The question it answers">Where does a rule go that belongs to no single object?</td><td data-label="In NEXUS-1">Ranking the causes with the causal graph</td></tr>
</tbody></table></div>`
    }, {
      title: 'Where to begin',
      html: `<p>Read <a href="#/tactical/value-objects">Value objects</a> first, then <a href="#/tactical/entities">Entities</a> and <a href="#/tactical/root-cause-case">Aggregates</a>. Value objects are the cheapest step in the whole of DDD: you can introduce one today, in any codebase, and nobody has to agree with a new architecture.</p>`
    }],
    technical: [{
      title: 'What this part is about',
      html: `<p>A model does nothing on its own. Something has to load it, ask it and save it. Models in different contexts have to talk to each other. And all of it has to run and change for years. This part builds the software <b>around</b> the model, so that the rules stay inside.</p>
<p><b>A word about the name.</b> Strategic and tactical design are the usual two halves of DDD. \u201CTechnical design\u201D is the name of this school for everything that connects the model with the rest of the program. You won\u2019t find it as a third half in other books.</p>`
    }, {
      title: 'What is DDD here, and what comes from elsewhere',
      html: `<p>Sagas, outbox or CQRS are often mentioned together with DDD, so people think that they are parts of it. They aren\u2019t. They are good neighbors: they solve problems that appear when you take aggregates and bounded contexts seriously. In this school they carry the mark <span class="pill companion">Companion</span>.</p>
<p>The page <a href="#/origins">From DDD or not?</a> shows the route of each one: who described it, when, and why it stands beside DDD.</p>
<p><b>Evans himself describes</b> a layered architecture that isolates the model (layers are older than DDD), the application service as a thin layer, and domain events. Repositories are DDD too: their interface belongs to <a href="#/tactical/repositories">tactical design</a>, and their code with EF Core is shown here.</p>
<p>You can do very good DDD without a single companion.</p>`
    }, {
      title: 'Who decides what?',
      html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Part</th><th>Decides</th><th>Never decides</th></tr></thead><tbody><tr><th>Page, import</th><td data-label="Decides">how something is shown or read</td><td data-label="Never decides">whether it is allowed</td></tr><tr><th>Application service</th><td data-label="Decides">the order of the steps, and the transaction</td><td data-label="Never decides">rules of the business</td></tr><tr><th>Model</th><td data-label="Decides">what is right and what is refused</td><td data-label="Never decides">where it is stored</td></tr><tr><th>Storage</th><td data-label="Decides">tables, keys, conversions</td><td data-label="Never decides">what the values mean</td></tr></tbody></table></div><p>If a decision is in the wrong row, it will sooner or later exist twice. Continue with <a href="#/technical/solution-structure">Layers, ports and adapters</a>.</p>`
    }, {
      title: 'What can go wrong between contexts, and what helps',
      html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Problem</th><th>Helps</th></tr></thead><tbody><tr><th>Foreign words move into the model</th><td data-label="Helps"><a href="#/strategic/anti-corruption-layer">anti-corruption layer</a></td></tr><tr><th>A message gets lost</th><td data-label="Helps"><a href="#/technical/outbox">outbox</a></td></tr><tr><th>A message arrives twice</th><td data-label="Helps"><a href="#/technical/inbox">inbox</a></td></tr><tr><th>Two parts disagree for a moment</th><td data-label="Helps">an agreed <a href="#/technical/eventual-consistency">limit for the delay</a></td></tr><tr><th>Nothing happens, and nobody notices</th><td data-label="Helps"><a href="#/technical/process-manager">process manager</a> with a clock</td></tr><tr><th>The message changes</th><td data-label="Helps"><a href="#/technical/contract-versions">versions of the contract</a></td></tr></tbody></table></div><p>You need none of these inside a single context. That is a good reason not to draw more borders than necessary.</p>`
    }, {
      title: 'A sensible order for an existing system',
      html: `<p>Very few people start with an empty folder.</p><ol><li>Hold on to what the old code does, with tests.</li><li>Find the core that hurts and changes often, and model it behind a border.</li><li>Divide the program into modules. No network yet.</li><li>Separate a module only when you can name what you will be able to do afterwards.</li></ol><p>You may stop after each step. Many good systems stop after the third one.</p><p>If your question is \u201COne program or microservices?\u201D, read <a href="#/technical/modular-monolith">Modular monolith</a>, <a href="#/technical/context-to-service">Microservices</a> and <a href="#/technical/stay-or-split">Monolith or microservices?</a> in this order.</p>`
    }],
    whole: [{
      title: 'What this part is about',
      html: `<p>The other parts explain one concept after the other. Real work doesn’t come sorted like that. Here you practice what is needed when nobody tells you which concept fits:</p>
<ul><li><a href="#/whole/whole-on-one-page">The whole on one page</a> follows one decision down to the code, and a pain back up to its cause.</li>
<li><a href="#/whole/design-smells">Design smells</a> teaches you to read symptoms, and to look for the illness behind a group of them.</li>
<li><a href="#/whole/agreements">Agreements between parties</a> takes one question from a game to an office, and shows what may travel with it.</li>
<li><a href="#/whole/messy-system">Draw the map yourself</a> gives you five voices, a table with 84 columns and no map.</li>
<li><a href="#/whole/vague-request">From a vague wish to a proposal</a> begins even earlier: a client, two sentences, and the word “microservices”.</li>
<li><a href="#/whole/own-system">A sheet for your own system</a> has nine questions, and the answers are yours.</li></ul>
<p><b>A word about the names.</b> “Seeing the whole” isn’t a term of DDD, and neither are the titles of these lessons. The ideas inside are from DDD, with two visitors: the seven design smells of Robert C. Martin, and the observation of Melvin Conway about teams. How we connect them is our own reasoning. We have not tested it with architects.</p>`
    }, {
      title: 'What you should bring along',
      html: `<p>Read the other parts first, at least <a href="#/strategic/bounded-contexts">Bounded contexts</a>, <a href="#/strategic/context-map">Context maps</a>, <a href="#/tactical/invariants">Invariants</a> and <a href="#/tactical/aggregate-size">Aggregate boundaries</a>. You will also need paper and a pencil.</p>`
    }]
  };
})();
