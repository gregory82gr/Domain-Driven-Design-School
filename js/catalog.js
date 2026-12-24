/* The catalog: every section, group and page of the school, in teaching order. A page that is listed here
   but has no file yet is shown as "Coming soon". Pages: [id, name, what you will learn]. */
window.DDD = window.DDD || {};

DDD.appInfo = { version: '0.1', author: 'Agathangelidis Grigorios', authorPage: 'https://leanpub.com/u/grigorios-kyriakos-agathangelidis', updated: 'December 2026', repo: 'https://github.com/gregory82gr/Domain-Driven-Design-School' };

DDD.sections = [
  {
    id: 'why', title: 'Why DDD', nav: 'Why', subtitle: 'Level 0 \u00B7 The problem before the solution', color: 'indigo',
    blurb: 'What Domain-Driven Design is for, how it differs from object-oriented design, and when you are better off without it.',
    groups: [{ name: 'Lessons', patterns: [
      ['two-truths', 'One incident, two truths', 'Why two correct programs can contradict each other, and what a bounded context is.'],
      ['scattered-rules', 'Rules with no home', 'How business rules end up in screens, jobs and queries, and what a domain model is.'],
      ['when-ddd', 'When not to use DDD', 'How to recognize software that is better served by something simpler.']
    ] }]
  },
  {
    id: 'strategic', title: 'Strategic design', nav: 'Strategy', subtitle: 'Level 1 \u00B7 Words, meanings and boundaries', color: 'violet',
    blurb: 'Before any class: which words the business uses, where each meaning holds, and where to put the effort.',
    groups: [{ name: 'Lessons', patterns: [
      ['ubiquitous-language', 'One language with the experts', 'How to find the words of the domain and use them in the code.'],
      ['subdomains', 'Core, supporting, generic', 'How to decide which part of the system deserves the best work.'],
      ['bounded-contexts', 'Three meanings of Unit', 'How to choose a boundary, and three meanings of the word Unit.'],
      ['context-map', 'Drawing a context map', 'How to draw who depends on whom, and who decides.'],
      ['event-storming', 'Event storming', 'How to discover a domain together with the people who know it.'],
      ['context-ownership', 'Who owns the truth?', 'How to give every fact one owner and let the others refer to it.'],
      ['schema-or-context', 'Schema or bounded context?', 'For people who know databases: why a group of tables is not a border of meaning.']
    ] }]
  },
  {
    id: 'tactical', title: 'Tactical design in C#', nav: 'Tactics', subtitle: 'Level 2 \u00B7 A model that keeps its own rules', color: 'green',
    blurb: 'Value objects, entities, aggregates and events: the building blocks of a model inside one boundary, in modern C#.',
    groups: [{ name: 'Lessons', patterns: [
      ['value-objects', 'Value objects', 'How to give a string or a decimal a meaning, a rule and a name.'],
      ['entities', 'Entities and identity', 'How something can change completely and still be the same thing.'],
      ['root-cause-case', 'The aggregate: a case that guards itself', 'How one object keeps the rules of a whole group, and how to test it.'],
      ['aggregate-size', 'How big is an aggregate?', 'How to find the smallest boundary that still keeps the rules.'],
      ['domain-events', 'Domain events', 'How a model announces what happened, without knowing who listens.'],
      ['domain-services', 'Domain services', 'Where a rule goes when it belongs to no single object.'],
      ['factories', 'Factories', 'How to create something that is valid from its first moment.'],
      ['specifications', 'Specifications', 'How to name a condition and use it in more than one place.']
    ] }]
  },
  {
    id: 'application', title: 'From model to application', nav: 'App', subtitle: 'Level 3 \u00B7 Use cases, storage and tests', color: 'sky',
    blurb: 'A model needs an application around it: use cases, a database that doesn\u2019t bend it, and tests that speak its language.',
    groups: [{ name: 'Lessons', patterns: [
      ['solution-structure', 'Projects and dependencies', 'How to keep the model free of frameworks, and let a test guard it.'],
      ['application-services', 'Application services', 'How to run a use case without deciding business rules in it.'],
      ['ef-core', 'EF Core without bending the model', 'How to store aggregates and value objects as they are.'],
      ['concurrency', 'Two people, one case', 'How to notice that somebody else changed the same aggregate.'],
      ['read-models', 'Read models', 'How to answer the questions of a screen without the domain model.'],
      ['testing', 'Tests that speak the language', 'How to write tests that an expert can read.']
    ] }]
  },
  {
    id: 'contexts', title: 'Between contexts', nav: 'Bridge', subtitle: 'Level 4 \u00B7 Translation, messages and time', color: 'amber',
    blurb: 'Models with different meanings still have to work together: contracts, reliable messages and long processes.',
    groups: [{ name: 'Lessons', patterns: [
      ['context-relationships', 'Relationships between teams', 'How upstream, downstream and partnership change what you can promise.'],
      ['anti-corruption-layer', 'The anti-corruption layer', 'How to use another model without letting its words in.'],
      ['integration-events', 'Integration events', 'How to tell another context what happened, in a contract that can last.'],
      ['outbox', 'Outbox', 'How to save a change and its message, or neither.'],
      ['inbox', 'Inbox', 'How to survive a message that arrives twice.'],
      ['eventual-consistency', 'A moment of disagreement', 'How to decide what may be late, and for how long.'],
      ['process-manager', 'Process managers', 'How to follow a process that takes hours and may go wrong.'],
      ['contract-versions', 'Contracts that change', 'How to change a message while others still read the old one.']
    ] }]
  },
  {
    id: 'evolving', title: 'Evolving systems', nav: 'Evolve', subtitle: 'Level 5 \u00B7 From the system you have', color: 'rose',
    blurb: 'Nobody starts from zero: how to bring a model into old code, and when to split a system.',
    groups: [{ name: 'Lessons', patterns: [
      ['legacy', 'DDD in old code', 'How to grow a model inside a system that has to keep running.'],
      ['modular-monolith', 'The modular monolith', 'How to have boundaries without a network between them.'],
      ['context-to-service', 'When a context becomes a service', 'How to decide with reasons, not with fashion.'],
      ['stay-or-split', 'Stay or split?', 'One program or services: how to name the pain, try the cheapest answer and know the price.'],
      ['event-sourcing', 'Event sourcing', 'How to store what happened instead of how things are.']
    ] }]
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

DDD.findCatalogEntry = function (id) {
  for (const s of DDD.sections)
    for (const g of s.groups)
      for (const p of g.patterns)
        if (p[0] === id) return { section: s, group: g, id: p[0], name: p[1], intent: p[2] };
  return null;
};
