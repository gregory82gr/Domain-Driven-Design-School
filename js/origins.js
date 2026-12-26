/* The page "From DDD or not?" (#/origins): every important idea with its route. One place decides where an idea belongs:
   the same three kinds stand under the title of the lessons (DDD.origins and DDD.companions in js/catalog.js), and tools/check-static.mjs compares them.
   An entry is { name, page, say, route: [[when, who and what], ...] }; the last step says what DDD did with it, or why it stands beside DDD.
   Every year here is also in the sources of the lesson or in the history table of js/theory.js. */
window.DDD = window.DDD || {};
(function () {
  const { T, box, arrow } = DDD.fig;
  const line = (x1, y1, x2, y2) => `<line class="fa fdash" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const EVANS = '2003', HERE = 'In DDD', BESIDE = 'Beside DDD';

  DDD.originGroups = [
    { kind: 'new', title: 'From DDD', color: 'green',
      lead: 'Eric Evans gave these ideas their form and their name, in his book of 2003 or later. The language and the borders are the heart of it.',
      entries: [
        { name: 'Ubiquitous language', page: 'ubiquitous-language', say: 'The advice to use the words of the customer isn’t new. DDD makes the language the center: a change in the words is a change of the model.', route: [[EVANS, 'Evans: one language, also in the code']] },
        { name: 'Bounded context', page: 'bounded-contexts', say: 'A model is only valid inside a border. This is one of the ideas that DDD really added.', route: [[EVANS, 'Evans: a border for each meaning'], ['2014', 'Many readers find it through microservices']] },
        { name: 'Context map and its relationships', page: 'context-relationships', say: 'Shared kernel, customer/supplier, conformist, anti-corruption layer and the others are names for relationships between teams.', route: [[EVANS, 'Evans: a map of the models and the teams'], ['later', 'Evans adds Partnership']] },
        { name: 'Core domain and distillation', page: 'subdomains', say: 'The best work belongs where the business is different from others.', route: [[EVANS, 'Evans: find the core and make it visible']] },
        { name: 'Aggregate and its root', page: 'root-cause-case', say: 'Objects in groups are old. New is the border: what has to be right together is changed together, through one door.', route: [['1972, 1986', 'Hoare and Meyer: invariants'], [EVANS, 'Evans: an invariant draws a border around several objects'], ['2011', 'Vernon: keep them small']] },
        { name: 'Domain event', page: 'domain-events', say: 'Events in programs are old. The pattern “something happened that the experts care about” is DDD, and it is younger than the book.', route: [[EVANS, 'Not yet a pattern in the book'], ['later', 'Evans adds it to his DDD Reference']] },
        { name: 'Supple design', page: 'supple-design', say: 'The name and the collection of habits are from Evans. Some of the habits are older.', route: [['from 1986', 'Meyer: contracts, and questions apart from commands'], [EVANS, 'Evans: together they make a model that invites change']] },
        { name: 'Large-scale structure', page: 'large-scale-structure', say: 'A few rules that give a very large system a shape.', route: [[EVANS, 'Evans: the last part of the book']] }
      ] },
    { kind: 'older', title: 'Older, and taken up by DDD', color: 'amber',
      lead: 'These ideas existed before 2003. DDD uses them and gives them a new job: they now serve the meaning of the business. They belong to DDD, but DDD didn’t invent them.',
      entries: [
        { name: 'Domain model', page: 'scattered-rules', say: 'The idea to build software on a model of its subject is much older than the book. Evans put a whole approach around it.', route: [['1967', 'Simula: a program can be a model'], ['2002', 'Fowler: Domain Model as a pattern'], [HERE, 'the model leads, and the code follows it']] },
        { name: 'Invariant', page: 'invariants', say: 'The word comes from the theory of programs.', route: [['1972', 'Hoare: rules that data always keep'], ['from 1986', 'Meyer: Design by Contract, invariants of a class'], [HERE, 'the experts tell the rule, and the rule draws the border of an aggregate']] },
        { name: 'Value object', page: 'value-objects', say: 'Small objects that are equal when their values are equal.', route: [['2002', 'Fowler: Value Object as a pattern'], [HERE, 'a word of the experts becomes a type']] },
        { name: 'Entity', page: 'entities', say: 'Databases have followed things by a key for a long time.', route: [['before', 'data models: a row with a key'], [HERE, 'first ask what exactly stays the same']] },
        { name: 'Repository', page: 'repositories', say: 'A collection that hides the storage.', route: [['2002', 'Fowler’s book: Repository'], [HERE, 'one for each aggregate root, in the words of the model']] },
        { name: 'Factory', page: 'factories', say: 'Hide how something is created.', route: [['1994', 'Gamma, Helm, Johnson, Vlissides: Factory Method, Abstract Factory'], [HERE, 'create a whole aggregate, valid from the first moment']] },
        { name: 'Module', page: 'modules', say: 'Divide a program so that each part hides a decision.', route: [['1972', 'Parnas: how to divide a program'], [HERE, 'the names of the modules belong to the language']] },
        { name: 'Specification', page: 'specifications', say: 'Evans himself was there from the start, but before his book.', route: [['before', 'Evans and Fowler: a common paper'], [HERE, 'a condition with a name from the business']] },
        { name: 'Layered architecture', page: 'solution-structure', say: 'Layers are older than DDD, and they are the version that Evans describes himself.', route: [['before', 'layers in business software'], [HERE, 'one layer only for the domain, isolated from the rest']] }
      ] },
    { kind: 'beside', title: 'Beside DDD', color: 'sky',
      lead: 'They come from somewhere else and solve other problems. They go well with DDD, and you can do very good DDD without any of them.',
      entries: [
        { name: 'Hexagonal, onion, clean architecture', page: 'architecture-styles', say: 'They answer the question what may depend on what. DDD wants the same protection for its model, so they fit.', route: [['1994, 2005', 'Cockburn draws the hexagon, then publishes it'], ['2008', 'Palermo: onion'], ['2012', 'Martin: clean'], [BESIDE, 'one good way to isolate the model']] },
        { name: 'Vertical slices', page: 'architecture-styles', say: 'They answer the question what changes together.', route: [['before', 'an onion with cracks, then CQRS'], ['2018', 'Bogard: one request, one slice'], [BESIDE, 'a way to arrange the use cases of a context']] },
        { name: 'CQRS', page: 'read-models', near: true, say: 'Grew up among people who do DDD. Evans thanks Greg Young and Udi Dahan for it, and calls it an option for the architecture of a DDD system. An option, not a part.', route: [['1980s', 'Meyer: commands and queries are different'], ['after 2003', 'Greg Young: two models, one for each'], [BESIDE, 'lists don’t have to pass through aggregates']] },
        { name: 'Event sourcing', page: 'event-sourcing', near: true, say: 'Often confused with domain events. A domain event says what happened. Event sourcing is a decision about storage.', route: [['very old', 'bookkeeping works like this'], ['2005', 'Fowler describes it for software'], ['after 2003', 'Greg Young spreads it in the DDD community'], [BESIDE, 'one way to store an aggregate']] },
        { name: 'Event storming', page: 'event-storming', near: true, say: 'A workshop and not a pattern. It was made by and for people who do DDD.', route: [['2013', 'Alberto Brandolini'], [BESIDE, 'one way to find language and borders']] },
        { name: 'Saga and process manager', page: 'process-manager', say: 'About work that takes long and can fail in the middle.', route: [['1987', 'Garcia-Molina and Salem: sagas in databases'], ['2003', 'Hohpe and Woolf: Process Manager'], [BESIDE, 'coordinates several aggregates or contexts']] },
        { name: 'Outbox', page: 'outbox', say: 'About not losing a message. It works the same without any domain model.', route: [['practice', 'systems with messages'], [BESIDE, 'so that events really leave the context']] },
        { name: 'Inbox', page: 'inbox', say: 'About messages that arrive twice.', route: [['2003', 'Hohpe and Woolf: Idempotent Receiver'], [BESIDE, 'the other end of the outbox']] },
        { name: 'Integration events and their versions', page: 'integration-events', also: ['contract-versions'], say: 'Every system that sends messages needs contracts. DDD adds the question which words may cross the border.', route: [['practice', 'messages between systems'], [BESIDE, 'protects the language on both sides']] },
        { name: 'Eventual consistency', page: 'eventual-consistency', say: 'A property of distributed data.', route: [['before', 'distributed databases'], [BESIDE, 'an answer to: must it be true at once?']] },
        { name: 'Optimistic concurrency', page: 'concurrency', say: 'A version number that notices that somebody else was faster.', route: [['before', 'databases'], ['2002', 'Fowler: Optimistic Offline Lock'], [BESIDE, 'one version for the whole aggregate']] },
        { name: 'Design smells', page: 'design-smells', say: 'Seven symptoms of a design that is hard to change. They say that something is wrong, and DDD can help to find out if the cause lies in a meaning.', route: [['1999', 'Fowler’s book on refactoring makes smells in code well known'], ['2003', 'Martin: seven smells of a design'], [BESIDE, 'a way to notice a missing border or a rule without a home']] },
        { name: 'Microservices', page: 'context-to-service', say: 'A way to run and deliver software. A bounded context can become a service, and it doesn’t have to.', route: [['2014', 'Lewis and Fowler describe the style'], [BESIDE, 'bounded contexts help to find the borders']] }
      ] }
  ];

  DDD.originFigure = () => ({
    w: 480, h: 452, title: 'Three kinds of ideas', sel: 'ddd',
    svg: `<g data-k="older">${box('', 10, 10, 460, 126, 'c-amber', '', null, { dash: 1 })}${T(240, 32, 'Older ideas', { cls: 'fbold' })}</g>` +
      box('', 24, 44, 134, 36, 'c-neutral', 'Objects, 1967') + box('', 173, 44, 134, 36, 'c-neutral', 'Modules, 1972') + box('', 322, 44, 134, 36, 'c-neutral', 'Invariants, 1972') +
      box('', 24, 90, 134, 36, 'c-neutral', 'Factories, 1994') + box('', 173, 90, 134, 36, 'c-neutral', 'Repository, 2002') + box('', 322, 90, 134, 36, 'c-neutral', 'Layers') +
      arrow(240, 136, 240, 172) + T(250, 158, 'taken up, with a new job', { cls: 'fsm', a: 'start' }) +
      `<g data-k="ddd">${box('', 60, 174, 360, 112, 'c-green', '')}${T(240, 196, 'Domain-Driven Design, 2003', { cls: 'fbold' })}</g>` +
      box('', 76, 208, 156, 30, 'c-neutral', 'one language') + box('', 248, 208, 156, 30, 'c-neutral', 'bounded contexts') + box('', 76, 246, 156, 30, 'c-neutral', 'aggregates') + box('', 248, 246, 156, 30, 'c-neutral', 'core domain') +
      line(240, 286, 240, 324) + T(250, 310, 'used together, not part of it', { cls: 'fsm', a: 'start' }) +
      `<g data-k="beside">${box('', 10, 324, 460, 120, 'c-blue', '', null, { dash: 1 })}${T(240, 346, 'Companions', { cls: 'fbold' })}</g>` +
      box('', 24, 356, 134, 34, 'c-neutral', 'Hexagonal, onion') + box('', 173, 356, 134, 34, 'c-neutral', 'Clean, slices') + box('', 322, 356, 134, 34, 'c-neutral', 'CQRS') +
      box('', 24, 400, 134, 34, 'c-neutral', 'Event sourcing') + box('', 173, 400, 134, 34, 'c-neutral', 'Saga, outbox') + box('', 322, 400, 134, 34, 'c-neutral', 'Microservices'),
    parts: {
      older: ['Older ideas', 'They were there before 2003 and are used far beyond DDD. DDD took them up and gave them a new job.'],
      ddd: ['DDD', 'What Evans added: the question what the business means, the borders of meaning, and one approach that connects everything.'],
      beside: ['Companions', 'Some are older than DDD, some are younger, and three grew up in its community. None of them is needed for DDD.']
    },
    caption: 'The solid arrow means “became part of it”. The dashed line means “goes well with it”.'
  });

  DDD.widgets.orSort = () => DDD.widgets.sides({
    start: 'Nine names that you hear in every discussion about DDD. Where does each one belong?',
    all: 'Now you can say what DDD is, and what only goes well with it.',
    sides: [['new', 'From DDD', 'an idea of DDD'], ['older', 'Older', 'older, and taken up by DDD'], ['beside', 'Beside', 'a companion']],
    items: [
      ['Bounded context', '', 'new', 'Evans, 2003: a border for each meaning.'],
      ['Clean architecture', '', 'beside', 'Martin, 2012. He names five sources, and DDD isn’t among them.'],
      ['Invariant', '', 'older', 'Hoare and Meyer. DDD uses it to draw the border of an aggregate.'],
      ['Event sourcing', '', 'beside', 'A decision about storage. You can have domain events without it.'],
      ['Aggregate', '', 'new', 'Evans, 2003. It uses the older invariants for something new.'],
      ['Repository', '', 'older', 'Also in Fowler’s book of 2002. DDD adds: one for each root.'],
      ['Domain event', '', 'new', 'Evans added it after his book.'],
      ['Saga', '', 'beside', 'From research on databases, 1987.'],
      ['Value object', '', 'older', 'Fowler lists it in 2002. DDD made it a building block of the model.']]
  });
})();
