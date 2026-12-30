/* The catalog: every section, group and page of the school, in teaching order. A page that is listed here
   but has no file yet is shown as "Coming soon". Pages: [id, name, what you will learn, story, terms].
   The name is the established DDD term, so that a reader finds it in the menu. The story is the example that the lesson tells.
   Terms are other standard words that the lesson explains: { word: glossary id }. A group is a chapter of the menu. */
window.DDD = window.DDD || {};

DDD.appInfo = { version: '1.13.0', author: 'Agathangelidis Grigorios', authorPage: 'https://leanpub.com/u/grigorios-kyriakos-agathangelidis', updated: 'December 2026', repo: 'https://github.com/gregory82gr/Domain-Driven-Design-School' };

DDD.sections = [
  {
    id: 'why', title: 'Why DDD', nav: 'Why', subtitle: 'The problem before the solution', color: 'indigo',
    blurb: 'What Domain-Driven Design is for, how it differs from object-oriented design, and when you are better off without it.',
    groups: [
      { name: 'Foundations', patterns: [
        ['how-we-got-here', 'How we got here', 'Five questions about programs, from the first list of steps to Domain-Driven Design. A slow beginning.', 'Anna pays by card'],
        ['not-a-luxury', 'Why DDD is not a luxury', 'What a project can\u2019t skip, what it may leave out, and what is really known about it.', '\u201CWhen we have time\u201D', { 'Domain-Driven Design': 'ddd' }],
        ['two-truths', 'DDD in one example', 'Why two correct programs can contradict each other, and what a bounded context is.', 'One incident, two truths', { 'Domain': 'domain' }],
        ['scattered-rules', 'Domain model', 'How business rules end up in screens, jobs and queries, and what a domain model is.', 'Rules with no home', { 'Rich model': 'rich-model', 'Business rule': 'business-rule', 'Transaction script': 'transaction-script' }],
        ['ood-and-ddd', 'Object-oriented design and DDD', 'What good object-oriented design gives you, what it can\u2019t tell you, and what DDD adds.', '\u201CBut I do this already\u201D', { 'Object-oriented design (OOD)': 'ood' }],
        ['three-designs', 'Strategic, tactical and technical design', 'How the three kinds of design differ, who answers which question, and what happens when one is missing.', 'Three questions about one wish', { 'Strategic design': 'strategic-design', 'Tactical design': 'tactical-design', 'Technical design': 'technical-design' }],
        ['model-driven-design', 'Model-driven design', 'Why the model you talk about and the code that runs should be one thing.', 'The diagram that lied', { 'Hands-on modelers': 'hands-on-modelers', 'Refactoring toward deeper insight': 'deeper-insight', 'Continuous integration': 'continuous-integration' }],
        ['when-ddd', 'When to use DDD', 'How to recognize software that is better served by something simpler.', 'When not to use DDD', { 'Essential complexity': 'essential-complexity', 'CRUD': 'crud' }]
      ] }
    ]
  },
  {
    id: 'strategic', title: 'Strategic design', nav: 'Strategic', subtitle: 'Words, meanings and boundaries', color: 'violet',
    blurb: 'Before any class: which words the business uses, where each meaning holds, and how the parts work together.',
    groups: [
      { name: 'Language and domain', patterns: [
        ['ubiquitous-language', 'Ubiquitous language', 'How to find the words of the domain and use them in the code.', 'One language with the experts', { 'Domain expert': 'domain-expert', 'Homonym': 'homonym' }],
        ['subdomains', 'Subdomains and core domain', 'How to decide which part of the system deserves the best work.', 'Core, supporting, generic', { 'Core domain': 'core-domain', 'Supporting subdomain': 'supporting-subdomain', 'Generic subdomain': 'generic-subdomain' }],
        ['distillation', 'Distillation', 'How to bring out the core domain, so that everybody can see it.', 'Where is our core?', { 'Domain vision statement': 'domain-vision-statement', 'Highlighted core': 'highlighted-core', 'Segregated core': 'segregated-core', 'Cohesive mechanism': 'cohesive-mechanism', 'Abstract core': 'abstract-core' }]
      ] },
      { name: 'Bounded contexts', patterns: [
        ['bounded-contexts', 'Bounded contexts', 'How to choose a boundary, and three meanings of the word Unit.', 'Three meanings of Unit'],
        ['context-ownership', 'Source of truth', 'How to give every fact one owner and let the others refer to it.', 'Who owns the truth?'],
        ['schema-or-context', 'Schema or bounded context?', 'For people who know databases: why a group of tables is not a border of meaning.', '', { 'Database schema': 'db-schema' }]
      ] },
      { name: 'Context mapping', patterns: [
        ['context-map', 'Context maps', 'How to draw who depends on whom, and who decides.', 'Drawing a context map', { 'Upstream and downstream': 'upstream-downstream', 'Contract': 'contract' }],
        ['context-relationships', 'Context relationships', 'How the relationship of two teams changes what you can promise.', 'Relationships between teams', { 'Partnership': 'partnership', 'Shared kernel': 'shared-kernel', 'Customer/supplier': 'customer-supplier', 'Conformist': 'conformist', 'Open host service': 'open-host-service', 'Published language': 'published-language', 'Separate ways': 'separate-ways' }],
        ['anti-corruption-layer', 'Anti-corruption layer', 'How to use another model without letting its words in.', 'A guard for your words']
      ] },
      { name: 'Discovery', patterns: [
        ['event-storming', 'Event storming', 'How to discover a domain together with the people who know it.', '', { 'Hot spot': 'hot-spot', 'Policy': 'policy' }]
      ] },
      { name: 'The system as a whole', patterns: [
        ['large-scale-structure', 'Large-scale structure', 'How a few simple rules can give a very large system a shape, and why you should wait with them.', 'Forty modules and no overview', { 'Responsibility layers': 'responsibility-layers', 'Knowledge level': 'knowledge-level', 'System metaphor': 'system-metaphor', 'Pluggable component framework': 'pluggable-component-framework', 'Evolving order': 'evolving-order' }]
      ] }
    ]
  },
  {
    id: 'tactical', title: 'Tactical design', nav: 'Tactical', subtitle: 'A model that keeps its own rules', color: 'green',
    blurb: 'Value objects, entities, aggregates, events and repositories: the building blocks of a model inside one boundary, in modern C#.',
    groups: [
      { name: 'Building blocks', patterns: [
        ['value-objects', 'Value objects', 'How to give a string or a decimal a meaning, a rule and a name.', '', { 'Immutable': 'immutable', 'Equality by value': 'value-equality', 'Primitive obsession': 'primitive-obsession' }],
        ['entities', 'Entities', 'How something can change completely and still be the same thing.', 'What stays the same?', { 'Identity': 'identity', 'Life cycle': 'life-cycle' }]
      ] },
      { name: 'Aggregates', patterns: [
        ['root-cause-case', 'Aggregates', 'How one object keeps the rules of a whole group, and how to test it.', 'A case that guards itself', { 'Command': 'command' }],
        ['invariants', 'Invariants', 'How to find the rules that are always true, and keep them so.', 'The house with four doors', { 'Invariant': 'invariant', 'Precondition': 'precondition', 'Postcondition': 'postcondition', 'Design by Contract': 'design-by-contract' }],
        ['aggregate-roots', 'Aggregate roots', 'Why a group of objects has one door, how to choose it, and how to keep the windows closed.', 'One door for the whole house', { 'Aggregate root': 'aggregate-root', 'Local identity': 'local-identity', 'Encapsulation': 'encapsulation' }],
        ['aggregate-size', 'Aggregate boundaries', 'How to find the smallest boundary that still keeps the rules.', 'How big is an aggregate?', { 'Consistency boundary': 'consistency-boundary', 'Reference by identity': 'reference-by-id' }]
      ] },
      { name: 'Behavior', patterns: [
        ['domain-events', 'Domain events', 'How a model announces what happened, without knowing who listens.', '', { 'Event handler': 'event-handler' }],
        ['domain-services', 'Domain services', 'Where a rule goes when it belongs to no single object.', '', { 'Anemic model': 'anemic-model' }]
      ] },
      { name: 'Creating and finding', patterns: [
        ['factories', 'Factories', 'How to create something that is valid from its first moment.', '', { 'Reconstitution': 'reconstitution' }],
        ['repositories', 'Repositories', 'How to get whole aggregates and give them back, without a word about the database.', 'A shelf of whole cases', { 'Generic repository': 'generic-repository' }],
        ['specifications', 'Specifications', 'How to name a condition and use it in more than one place.']
      ] },
      { name: 'Shaping the model', patterns: [
        ['modules', 'Modules', 'How to divide a model into chapters that tell the story of the domain.', 'Folders that tell a story', { 'Module': 'module', 'High cohesion, low coupling': 'cohesion-coupling' }],
        ['supple-design', 'Supple design', 'How to make a model easy to use correctly and pleasant to change.', 'Ask without fear', { 'Intention-revealing interface': 'intention-revealing-interface', 'Side-effect-free function': 'side-effect-free-function', 'Assertion': 'assertion', 'Closure of operations': 'closure-of-operations', 'Standalone class': 'standalone-class', 'Conceptual contours': 'conceptual-contours', 'Declarative design': 'declarative-design' }]
      ] }
    ]
  },
  {
    id: 'technical', title: 'Technical design', nav: 'Technical', subtitle: 'The software around the model', color: 'sky',
    blurb: 'A model needs a program around it: architecture, storage, tests, reliable messages, and a way to grow without breaking.',
    groups: [
      { name: 'Architecture', patterns: [
        ['solution-structure', 'Layers, ports and adapters', 'How to keep the model free of frameworks, and let a test guard it.', 'Projects and dependencies', { 'Layered architecture': 'layered-architecture', 'Hexagonal architecture': 'hexagonal-architecture', 'Dependency inversion': 'dependency-inversion' }],
        ['architecture-styles', 'Hexagonal, onion, clean, vertical slices', 'Where the famous drawings come from, what each one makes cheap, and how they fit DDD.', 'Which drawing is right?', { 'Onion architecture': 'onion-architecture', 'Clean architecture': 'clean-architecture', 'Vertical slice architecture': 'vertical-slice' }],
        ['application-services', 'Application services', 'How to run a use case without deciding business rules in it.', '', { 'Use case': 'use-case' }]
      ] },
      { name: 'Persistence', patterns: [
        ['ef-core', 'Persistence with EF Core', 'How to store aggregates and value objects as they are.', 'EF Core without bending the model', { 'Unit of work': 'unit-of-work' }],
        ['concurrency', 'Optimistic concurrency', 'How to notice that somebody else changed the same aggregate.', 'Two people, one case', { 'Transaction': 'transaction', 'Lost update': 'lost-update' }],
        ['read-models', 'CQRS and read models', 'How to answer the questions of a screen without the domain model.', '', { 'Projection': 'projection' }]
      ] },
      { name: 'Testing', patterns: [
        ['testing', 'Testing the domain model', 'How to write tests that an expert can read.', 'Tests that speak the language', { 'Specification test': 'specification-test', 'Test double': 'test-double' }]
      ] },
      { name: 'Messages between contexts', patterns: [
        ['integration-events', 'Integration events', 'How to tell another context what happened, in a contract that can last.'],
        ['outbox', 'Outbox', 'How to save a change and its message, or neither.', '', { 'Dual write': 'dual-write', 'At least once': 'at-least-once' }],
        ['inbox', 'Inbox', 'How to survive a message that arrives twice.', '', { 'Idempotent': 'idempotent' }],
        ['contract-versions', 'Contract versioning', 'How to change a message while others still read the old one.', 'Contracts that change', { 'Tolerant reader': 'tolerant-reader', 'Upcaster': 'upcaster' }]
      ] },
      { name: 'Time and history', patterns: [
        ['eventual-consistency', 'Eventual consistency', 'How to decide what may be late, and for how long.', 'A moment of disagreement', { 'Compensation': 'compensation' }],
        ['process-manager', 'Process managers and sagas', 'How to follow a process that takes hours and may go wrong.', '', { 'Saga': 'saga', 'Choreography': 'choreography' }],
        ['event-sourcing', 'Event sourcing', 'How to store what happened instead of how things are.', '', { 'Event stream': 'event-stream', 'Replay': 'replay' }]
      ] },
      { name: 'Evolving a system', patterns: [
        ['legacy', 'DDD in legacy systems', 'How to grow a model inside a system that has to keep running.', 'DDD in old code', { 'Bubble context': 'bubble-context', 'Strangler fig': 'strangler-fig' }],
        ['modular-monolith', 'Modular monolith', 'How to have boundaries without a network between them.', 'Two switches', { 'Big ball of mud': 'big-ball-of-mud' }],
        ['context-to-service', 'Microservices', 'How to decide with reasons, not with fashion.', 'When a context becomes a service', { 'Deployment unit': 'deployment-unit' }],
        ['stay-or-split', 'Monolith or microservices?', 'One program or services: how to name the pain, try the cheapest answer and know the price.', 'Stay or split?', { 'Monolith first': 'monolith-first' }]
      ] }
    ]
  },
  {
    // Not part of the list of DDD concepts (#/concepts): these lessons bring the concepts together, and their names are our own.
    id: 'whole', title: 'Seeing the whole', nav: 'Whole', subtitle: 'From the pieces to your own system', color: 'amber', synthesis: true,
    blurb: 'You know the concepts. Now practice what architects do with them: see how one decision runs through all the levels, read the smells of a design, recognize the same question in another trade, find borders alone, turn a vague wish into a proposal, and look at your own system.',
    groups: [
      { name: 'From the pieces to the picture', patterns: [
        ['whole-on-one-page', 'The whole on one page', 'How one decision runs down to the code, and how to follow a pain back up to its cause.', 'What does \u201Cclosed\u201D mean?', { 'Conway\u2019s law': 'conways-law' }],
        ['design-smells', 'Design smells', 'Seven symptoms of a sick design, how to tell a technical cause from one in the model, and why they come in groups.', 'Three complaints, one illness', { 'Design smell': 'design-smell', 'Rigidity': 'rigidity', 'Fragility': 'fragility', 'Immobility': 'immobility', 'Viscosity': 'viscosity', 'Needless complexity': 'needless-complexity', 'Needless repetition': 'needless-repetition', 'Opacity': 'opacity' }],
        ['agreements', 'Agreements between parties', 'How to recognize a class of applications: somebody says yes to something that can still change. And why you take the questions along, and not the classes.', '“I said yes to 500, not to 50”']
      ] },
      { name: 'Your turn', patterns: [
        ['messy-system', 'Draw the map yourself', 'How to find the borders alone, from interviews, tables and teams, and to compare two maps that both hold.', 'Payroll on a ferry', { 'Implicit concept': 'implicit-concept' }],
        ['vague-request', 'From a vague wish to a proposal', 'What to think about, and in which order, when a client brings two sentences and a fashionable word.', '\u201CSeats on an airplane, with microservices\u201D'],
        ['own-system', 'A sheet for your own system', 'Nine questions about your own system, in the order in which an architect asks them.', 'One page, nine questions']
      ] }
    ]
  },
  {
    id: 'labs', title: 'The C# projects', nav: 'Project', subtitle: 'NEXUS-1 and a bank, sprint by sprint', color: 'teal',
    blurb: 'You inherit C# code that works and hurts, with tests that fail. Every solution is the start of the next sprint.',
    groups: [{ name: 'NEXUS-1 diagnostics', patterns: [
      ['lab-nexus', 'NEXUS-1: the project', 'Turn a static class that anybody can change into a model that guards itself.'],
      ['nexus-1', 'Sprint 1: A net before the trapeze', 'Pin down today\u2019s behavior, then make the code testable.'],
      ['nexus-2', 'Sprint 2: Values that mean something', 'SignalTag, ConfidenceScore and TimeWindow replace strings, decimals and dates.'],
      ['nexus-3', 'Sprint 3: A case that guards itself', 'The rules of an investigation move into the aggregate RootCauseCase.'],
      ['nexus-4', 'Sprint 4: Alarm floods and domain events', 'AlarmFlood becomes an aggregate and announces what happened.'],
      ['nexus-5', 'Sprint 5: A database that doesn\u2019t bend the model', 'EF Core, and two engineers who save the same case.'],
      ['nexus-6', 'Sprint 6: Separate contexts', 'Projects with boundaries that a test guards.'],
      ['nexus-7', 'Sprint 7: Messages that don\u2019t get lost', 'Integration events with an outbox and an inbox.'],
      ['nexus-8', 'Sprint 8: From alarm to compliance', 'A process manager with deadlines.']
    ] }, { name: 'Alcyone Bank', patterns: [
      ['lab-bank', 'Alcyone Bank: the project', 'Build the core of a small bank in which money can\u2019t appear or disappear.'],
      ['bank-1', 'Bank 1: Money that adds up', 'Money, Currency and Iban replace decimals and strings.'],
      ['bank-2', 'Bank 2: Balance or available?', 'An Account that knows what is promised and what can be spent.'],
      ['bank-3', 'Bank 3: The books that always balance', 'Double-entry bookkeeping as a context of its own.'],
      ['bank-4', 'Bank 4: The answer that doesn\u2019t come', 'Payments to other banks: yes, no, and not known yet.'],
      ['bank-5', 'Bank 5: Two taps, one payment', 'Databases, repeated requests and a power cut at any moment.'],
      ['bank-6', 'Bank 6: One program or five services?', 'Put a wire between two contexts, see the price, and decide.']
    ] }]
  }
];

/* Registry: js/pages.js fills it with a stub for every page; the page's own file replaces the stub. */
DDD.patterns = {};
DDD.registerPattern = function (def) { DDD.patterns[def.id] = def; };

/* Sections that the technical part replaced: links to them were shared, so they keep working (see parse() in app.js). */
DDD.movedSections = { application: 'technical', contexts: 'technical', evolving: 'technical' };

/* Lessons about patterns that DDD systems often use but that are not part of DDD as Eric Evans described it: where they come from. */
DDD.companions = {
  'event-storming': 'A workshop by Alberto Brandolini. It grew up in the DDD community, after the book of Eric Evans.',
  'architecture-styles': 'Alistair Cockburn drew the hexagon in 1994 and published it in 2005. Onion comes from Jeffrey Palermo (2008), clean from Robert C. Martin (2012), vertical slices from Jimmy Bogard (2018). None of them was derived from DDD.',
  concurrency: 'A pattern for databases in general. Martin Fowler\u2019s book on enterprise applications (2002) calls it Optimistic Offline Lock.',
  'read-models': 'CQRS became known through Greg Young. It builds on Bertrand Meyer\u2019s separation of commands and queries.',
  'integration-events': 'A pattern for messages between systems. What DDD adds is the question which words may cross the border.',
  outbox: 'A pattern for reliable messages between systems. It is useful with or without DDD.',
  inbox: 'A way to build the Idempotent Receiver of Hohpe and Woolf (Enterprise Integration Patterns, 2003).',
  'contract-versions': 'A subject of every system that sends messages. DDD gives you a reason to keep the contract apart from the model.',
  'eventual-consistency': 'An idea from distributed databases. DDD uses it between aggregates and between contexts.',
  'process-manager': 'Sagas come from a database paper by Garcia-Molina and Salem (1987), the process manager from Hohpe and Woolf (2003). DDD systems use them to coordinate work between aggregates and contexts.',
  'event-sourcing': 'Described by Martin Fowler in 2005 and spread in the DDD community by Greg Young. You can do DDD without it.',
  'design-smells': 'Robert C. Martin named these seven symptoms in his book of 2003, for object-oriented design in general. The link to language and borders is the reading of this school.',
  'context-to-service': 'A style for running software, described by James Lewis and Martin Fowler in 2014. A bounded context can become a service, and it doesn\u2019t have to.'
};

/* Where the concepts of DDD itself have their roots: [kind, text]. 'new' is an idea of DDD, 'older' was there before and was taken up by DDD.
   Shown under the title of the lesson; the page #/origins (js/origins.js) shows all of them with their routes. Years are checked against sources. */
DDD.origins = {
  'model-driven-design': ['new', 'Eric Evans, 2003. The idea that a program is a model of a part of the world is as old as Simula (1967).'],
  'scattered-rules': ['older', 'Martin Fowler described Domain Model and Transaction Script as patterns in 2002. Evans built his whole approach on the first one in 2003.'],
  'ubiquitous-language': ['new', 'Eric Evans, 2003. DDD puts the common language in the center.'],
  subdomains: ['new', 'Eric Evans, 2003: core domain and generic subdomains.'],
  distillation: ['new', 'Eric Evans, 2003.'],
  'bounded-contexts': ['new', 'Eric Evans, 2003. This is one of the ideas that DDD really added.'],
  'context-map': ['new', 'Eric Evans, 2003.'],
  'context-relationships': ['new', 'Eric Evans, 2003. He added Partnership later.'],
  'anti-corruption-layer': ['new', 'Eric Evans, 2003. It often uses older patterns inside, such as adapters.'],
  'large-scale-structure': ['new', 'Eric Evans, 2003.'],
  'value-objects': ['older', 'Fowler listed Value Object as a pattern in 2002. Evans made it a building block of the model in 2003.'],
  entities: ['older', 'Data models have followed things by a key for a long time. DDD asks first what exactly stays the same.'],
  'root-cause-case': ['new', 'Eric Evans, 2003. The rules inside, the invariants, are an older idea.'],
  invariants: ['older', 'Hoare\u2019s rules for data (1972) and Meyer\u2019s Design by Contract (from 1986). Evans uses them to draw the border of an aggregate.'],
  'aggregate-roots': ['new', 'Eric Evans, 2003.'],
  'aggregate-size': ['new', 'Evans, 2003, and the advice to keep them small from Vaughn Vernon (2011).'],
  'domain-events': ['new', 'Not in Evans\u2019s book of 2003 as a pattern. He added it to his DDD Reference later.'],
  factories: ['older', 'Factories are among the design patterns of Gamma, Helm, Johnson and Vlissides (1994). DDD uses them to create whole aggregates.'],
  repositories: ['older', 'In Fowler\u2019s book of 2002 and in Evans\u2019s book of 2003. For Evans, there is one for each aggregate that needs it.'],
  specifications: ['older', 'From a common paper of Evans and Fowler, before the DDD book.'],
  modules: ['older', 'David Parnas asked in 1972 how to divide a program into modules. DDD adds that their names belong to the language of the domain.'],
  'supple-design': ['new', 'Evans, 2003, with older parts: assertions come from Design by Contract, and questions without side effects from Meyer\u2019s separation of commands and queries.'],
  'solution-structure': ['older', 'Layers are older than DDD, and Evans uses them to isolate the model. Ports and adapters come from Alistair Cockburn (2005) and stand beside DDD.']
};
DDD.originNames = { new: 'From DDD', older: 'Older, taken up by DDD', beside: 'Companion' };

DDD.findCatalogEntry = function (id) {
  for (const s of DDD.sections)
    for (const g of s.groups)
      for (const p of g.patterns)
        if (p[0] === id) return { section: s, group: g, id: p[0], name: p[1], intent: p[2], story: p[3] || '', terms: p[4] || {} };
  return null;
};

/* How long the school takes, in one sentence. DDD.time is calculated by tools/build-pages.mjs from the estimates of the pages. */
DDD.timeText = () => `Reading all the lessons takes about ${DDD.time.lessons} hours, plus practice and quizzes. All the sprints together take about ${DDD.time.sprints.join(' to ')} hours.`;
