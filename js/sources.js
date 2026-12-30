/* Sources of the lessons, and open questions of design.
   A source is [who, title, where exactly, link, what to read it for]. Every place here was looked up in the source itself;
   don't add a page or a chapter from memory. tools/check-static.mjs fails when a lesson has no source. */
window.DDD = window.DDD || {};
(function () {
  const REF = 'https://domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf';
  const evans = (where, use) => ['Eric Evans', 'Domain-Driven Design Reference (2015)', where, REF, use];
  const web = (who, title, year, url, use) => [who, title, String(year), url, use];
  const MS = 'https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/';
  const vernon = (n, where, use) => ['Vaughn Vernon', `Effective Aggregate Design, part ${n} (2011)`, where, n === 1 ? 'https://dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf' : 'https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_2.pdf', use];

  const domainModel = web('Martin Fowler', 'Domain Model', 'catalog of his book of 2002', 'https://martinfowler.com/eaaCatalog/domainModel.html', 'The short definition: data and behavior together.');
  const script = web('Martin Fowler', 'Transaction Script', 'catalog of his book of 2002', 'https://martinfowler.com/eaaCatalog/transactionScript.html', 'The simpler alternative, without contempt.');
  const anemic = web('Martin Fowler', 'Anemic Domain Model', 2003, 'https://martinfowler.com/bliki/AnemicDomainModel.html', 'Why he calls objects without behavior an anti-pattern.');
  const fowlerContext = web('Martin Fowler', 'Bounded Context', 2014, 'https://martinfowler.com/bliki/BoundedContext.html', 'Why one model for a large domain doesn’t work.');
  const microservices = web('James Lewis and Martin Fowler', 'Microservices', 2014, 'https://martinfowler.com/articles/microservices.html', 'How service borders and bounded contexts are related, and why each service keeps its own data.');
  const monolithFirst = web('Martin Fowler', 'Monolith First', 2015, 'https://martinfowler.com/bliki/MonolithFirst.html', 'The argument for beginning with one program, and how little evidence there is.');
  const notMonolith = web('Stefan Tilkov', 'Don’t start with a monolith', 2015, 'https://martinfowler.com/articles/dont-start-monolith.html', 'The opposite opinion, on the same website.');
  const lock = web('Martin Fowler', 'Optimistic Offline Lock', 'catalog of his book of 2002', 'https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html', 'The pattern behind the version number.');
  const outbox = web('Chris Richardson', 'Pattern: Transactional outbox', 'microservices.io', 'https://microservices.io/patterns/data/transactional-outbox.html', 'The problem, the solution, and why a message may be sent twice.');
  const saga = web('Chris Richardson', 'Pattern: Saga', 'microservices.io', 'https://microservices.io/patterns/data/saga.html', 'Choreography and orchestration, and what a saga can’t do.');
  const receiver = web('Gregor Hohpe and Bobby Woolf', 'Idempotent Receiver', 'Enterprise Integration Patterns', 'https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html', 'Two ways to survive a message that arrives twice.');
  const vogels = web('Werner Vogels', 'Eventually Consistent', 2008, 'https://www.allthingsdistributed.com/2008/12/eventually_consistent.html', 'The definition for distributed databases, and the inconsistency window.');
  const sourcing = web('Martin Fowler', 'Event Sourcing', 2005, 'https://martinfowler.com/eaaDev/EventSourcing.html', 'The section “When to Use It”.');
  const cqrs = web('Martin Fowler', 'CQRS', 2011, 'https://martinfowler.com/bliki/CQRS.html', 'His warning: for most systems, it adds risky complexity.');
  const mocks = web('Martin Fowler', 'Mocks Aren’t Stubs', 2007, 'https://martinfowler.com/articles/mocksArentStubs.html', 'Checking the result or checking the calls, and what each one costs.');
  const msEvents = web('Microsoft', 'Domain events: design and implementation', '.NET documentation', MS + 'domain-events-design-implementation', 'Before or after the save: both opinions, with names.');
  const msRepo = web('Microsoft', 'Design the infrastructure persistence layer', '.NET documentation', MS + 'infrastructure-persistence-layer-design', 'One repository for each root, and the section “Repositories shouldn’t be mandatory”.');
  const msRules = web('Microsoft', 'Design validations in the domain model layer', '.NET documentation', MS + 'domain-model-layer-validations', 'An entity should always be valid: exceptions, or a list of problems.');
  const conway = web('Melvin E. Conway', 'How Do Committees Invent?', 'Datamation, April 1968', 'https://www.melconway.com/Home/Committees_Paper.html', 'The original paper. The sentence that became the “law” is in its conclusion.');
  const martin = (where, use) => ['Robert C. Martin', 'Agile Software Development: Principles, Patterns, and Practices (2003)', where, 'https://www.pearson.com/us/higher-education/program/Martin-Agile-Software-Development-Principles-Patterns-and-Practices/PGM272869.html', use];
  const implicit = ['Eric Evans', 'Domain-Driven Design (2003)', 'chapter 9, “Making Implicit Concepts Explicit”', 'https://www.oreilly.com/library/view/domain-driven-design-tackling/0321125215/ch09.html', 'How to notice an idea that nobody has named yet.'];
  const parnas = web('David Parnas', 'On the Criteria To Be Used in Decomposing Systems into Modules', 'Communications of the ACM 15(12), 1972, pp. 1053–1058', 'https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html', 'The section “The Criteria”: hide a decision, don’t follow the flowchart.');
  const meyer = web('Bertrand Meyer', 'Applying “Design by Contract”', 'Computer, October 1992; class invariants from p. 45', 'https://www.kth.se/social/files/59526bfb56be5b4f17000807/meyer-92-contracts.pdf', 'What a class invariant promises, and an argument against checking everything twice.');
  const curtis = web('Curtis, Krasner and Iscoe', 'A field study of the software design process for large systems', 'Communications of the ACM 31(11), 1988', 'https://doi.org/10.1145/50087.50089', 'What went wrong in 17 large projects.');
  const review = web('Özkan, Babur and van den Brand', 'Domain-Driven Design in Software Development: A Systematic Literature Review', 'arXiv 2310.01905, version 4 of 2025', 'https://arxiv.org/abs/2310.01905v4', 'What has been studied about DDD, and how little was measured.');
  const brooks = web('Frederick Brooks', 'No Silver Bullet', 'Computer 20(4), 1987, pp. 10–19', 'https://www.rbvi.ucsf.edu/Outreach/pc204/NoSilverBullet.html', 'Essential and accidental difficulties, from the original.');

  const cockburn = web('Alistair Cockburn', 'Hexagonal Architecture', 2005, 'https://alistaircockburn.com/Articles/Hexagonal-Architecture', 'The page of the author about his original article.');

  DDD.sources = {
    'how-we-got-here': [parnas, meyer, evans('p. 2 and 3, Bounded Context and Ubiquitous Language', 'The fifth question, answered in two pages.')],
    'not-a-luxury': [curtis, review],
    'two-truths': [evans('p. 2, Bounded Context', 'The definition, in half a page.'), fowlerContext],
    'scattered-rules': [domainModel, script, anemic],
    'ood-and-ddd': [
      web('Kent Beck and Ward Cunningham', 'A Laboratory For Teaching Object-Oriented Thinking', 'OOPSLA 1989', 'https://c2.com/doc/oopsla89/paper.html', 'Class names as a vocabulary for discussing a design, 14 years before DDD.'),
      web('Rebecca Wirfs-Brock and Brian Wilkerson', 'Object-Oriented Design: A Responsibility-Driven Approach', 'OOPSLA 1989', 'https://wirfs-brock.com/rebecca/papers/oodesign-a-responsibility-driven-approach/', 'OOD at its best: first the responsibilities, and only later the data.'),
      martin('chapter on the Single-Responsibility Principle', 'A responsibility is a reason to change.'),
      evans('p. 2 and 3, Bounded Context and Ubiquitous Language, and p. 16, Aggregates', 'What DDD adds: borders of meaning, and rules that draw the border of a group.')],
    'three-designs': [evans('p. 1, p. 9 and p. 28', 'The introductions to the building blocks and to context mapping. The name “technical design” isn’t in there: it is ours.')],
    'model-driven-design': [evans('p. 5 to 8', 'Continuous Integration, Model-Driven Design, Hands-on Modelers, Refactoring Toward Deeper Insight.')],
    'when-ddd': [brooks, script],
    'ubiquitous-language': [evans('p. 3, Ubiquitous Language', 'A change in the language is a change to the model.')],
    subdomains: [evans('p. 40, Core Domain, and p. 41, Generic Subdomains', 'Where the best people should work, and what to keep out of the core.')],
    distillation: [evans('p. 39 to 46, Distillation for Strategic Design', 'All the steps, from a one-page statement to an abstract core.')],
    'bounded-contexts': [evans('p. 2, Bounded Context', 'The original pattern.'), fowlerContext],
    'context-ownership': [evans('p. 29, Context Map', 'First name the contexts and their points of contact.'), microservices],
    'schema-or-context': [web('Microsoft', 'Ownership and user-schema separation in SQL Server', 'SQL Server documentation', 'https://learn.microsoft.com/en-us/sql/relational-databases/security/authentication-access/ownership-and-user-schema-separation', 'What a schema is for: names and permissions. Nothing about meanings.'), evans('p. 2, Bounded Context', 'Compare it with the page above.')],
    'context-map': [evans('p. 28 and 29, Context Map', 'Describe what is there, before you change it.')],
    'context-relationships': [evans('p. 30 to 37', 'Each relationship has a page of its own, from Partnership to Separate Ways.')],
    'anti-corruption-layer': [evans('p. 34, Anticorruption Layer, and p. 33, Conformist', 'Read them together: they are two answers to the same situation.')],
    'event-storming': [web('Alberto Brandolini', 'Introducing Event Storming', 2013, 'https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html', 'The first description. He has changed the format since.')],
    'large-scale-structure': [evans('p. 47 to 52, Large-scale Structure', 'Begin with Evolving Order: less is more.')],
    'value-objects': [evans('p. 12, Value Objects', 'The original pattern.'), web('Microsoft', 'Implement value objects', '.NET documentation', MS + 'implement-value-objects', 'The same idea with a base class instead of a record, and how EF Core stores it.')],
    entities: [evans('p. 11, Entities', 'Identity instead of attributes.')],
    'root-cause-case': [evans('p. 16, Aggregates', 'The original pattern, with its rule for consistency.'), vernon(1, 'p. 3, “Model True Invariants In Consistency Boundaries”', 'How a real team found its aggregates, after two attempts.')],
    invariants: [meyer, vernon(1, 'p. 3', 'True invariants, and the false ones that developers invent.')],
    'aggregate-roots': [evans('p. 16, Aggregates', 'What the root controls, and what others may refer to.')],
    'aggregate-size': [vernon(1, 'p. 4, “Design Small Aggregates”', 'Why small ones usually do better.'), vernon(2, 'p. 8 to 11', 'Reference by identity, eventual consistency, and four reasons to break the rules.')],
    'domain-events': [evans('p. 13, Domain Events', 'The pattern that wasn’t in the book of 2003.'), msEvents],
    'domain-services': [evans('p. 14, Services', 'When an operation belongs to no entity and no value object.'), anemic],
    factories: [evans('p. 18, Factories', 'Who is responsible for creating a whole aggregate.')],
    repositories: [evans('p. 17, Repositories', 'Only for roots that need direct access.'), msRepo],
    specifications: [web('Eric Evans and Martin Fowler', 'Specifications', 'paper', 'https://martinfowler.com/apsupp/spec.pdf', 'Three uses: selecting, validating, and building to order.')],
    modules: [evans('p. 15, Modules', 'Modules that tell the story of the system.'), parnas],
    'supple-design': [evans('p. 19 to 27, Supple Design', 'One page for each of the habits.')],
    'solution-structure': [evans('p. 10, Layered Architecture', 'The version of Evans.'), cockburn],
    'architecture-styles': [
      web('Juan Manuel Garrido de Paz', 'Interview with Alistair Cockburn', 'on the origin of the hexagon', 'https://jmgarridopaz.github.io/content/interviewalistair.html', 'Drawn in 1994, published in 2005, in his own words.'), cockburn,
      web('Jeffrey Palermo', 'The Onion Architecture, part 1', 2008, 'https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/', 'The database is not the center.'),
      web('Jeffrey Palermo', 'Onion Architecture, part 4: After Four Years', 2013, 'https://jeffreypalermo.com/2013/08/onion-architecture-part-4-after-four-years/', 'How it relates to DDD, in one sentence.'),
      web('Robert C. Martin', 'The Clean Architecture', 2012, 'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html', 'His five sources and the dependency rule.'),
      web('Jimmy Bogard', 'Vertical Slice Architecture', 2018, 'https://jimmybogard.com/vertical-slice-architecture/', 'Why his team left the onion, and when slices are not for you.'),
      evans('p. 10, Layered Architecture', 'Isolate the model. He names hexagonal architecture as a good alternative.')],
    'application-services': [web('Martin Fowler', 'Service Layer', 'catalog of his book of 2002', 'https://martinfowler.com/eaaCatalog/serviceLayer.html', 'A related pattern. Careful: his version may also contain business logic.'), evans('p. 10, Layered Architecture', 'Where the application layer has its place.')],
    'ef-core': [web('Microsoft', 'Owned entity types', 'EF Core documentation', 'https://learn.microsoft.com/en-us/ef/core/modeling/owned-entities', 'Why owned types are close to an aggregate, and when a complex type fits a value object better.')],
    concurrency: [lock, web('Microsoft', 'Handling concurrency conflicts', 'EF Core documentation', 'https://learn.microsoft.com/en-us/ef/core/saving/concurrency', 'The token, the exception, and three ways to go on.')],
    'read-models': [cqrs],
    testing: [mocks],
    'integration-events': [msEvents, evans('p. 36, Published Language', 'A common, well-documented language between contexts.')],
    outbox: [outbox],
    inbox: [receiver, outbox],
    'contract-versions': [web('Martin Fowler', 'Tolerant Reader', 2011, 'https://martinfowler.com/bliki/TolerantReader.html', 'Read only what you need, so that others can change the rest.')],
    'eventual-consistency': [vogels, vernon(2, 'p. 8 and 9, “Ask Whose Job It Is”', 'A question that helps to decide between now and later.')],
    'process-manager': [web('Gregor Hohpe and Bobby Woolf', 'Process Manager', 'Enterprise Integration Patterns', 'https://www.enterpriseintegrationpatterns.com/patterns/messaging/ProcessManager.html', 'The original pattern, with its risk of a bottleneck.'), saga],
    'event-sourcing': [sourcing],
    legacy: [web('Martin Fowler', 'Strangler Fig', 'rewritten in 2024', 'https://martinfowler.com/bliki/StranglerFigApplication.html', 'Why replacing an old system in small steps is less risky.')],
    'modular-monolith': [monolithFirst, evans('p. 38, Big Ball of Mud', 'What a program without borders turns into.')],
    'context-to-service': [microservices],
    'stay-or-split': [monolithFirst, notMonolith],
    'whole-on-one-page': [conway, web('Martin Fowler', 'Conway’s Law', 'bliki', 'https://www.martinfowler.com/bliki/ConwaysLaw.html', 'What it has to do with bounded contexts, and what the inverse maneuver can’t do.'), evans('p. 28 and 29, Context Map', 'The map of the models and of the people behind them.')],
    'design-smells': [martin('chapter 7, “What Is Agile Design?”', 'The seven smells, and the steps detect, diagnose, solve.'),
      web('Robert C. Martin', 'Design Principles and Design Patterns', 'paper of 2000', 'https://eli.sdsu.edu/courses/fall19/cs635/Principles_and_Patterns.pdf', 'An earlier and free text with the first four: rigidity, fragility, immobility, viscosity.'),
      web('Fabio Palomba and others', 'A large-scale empirical study on the lifecycle of code smell co-occurrences', 'Information and Software Technology 99, 2018', 'https://www.iris.unisa.it/handle/11386/4708098', 'How often code smells appear together. The authors also say what the numbers don’t show.'),
      web('Aiko Yamashita and Leon Moonen', 'Exploring the Impact of Inter-smell Relations on Software Maintainability', 'ICSE 2013', 'https://2013.icse-conferences.org/content/exploring-impact-inter-smell-relations-software-maintainability-empirical-study.html', 'Professional developers changed four systems for four weeks. Smells in the same place influenced each other.')],
    agreements: [
      web('Jagex', 'Trade scam warning', 'news of 30 December 2003', 'https://rs.runescape.com/news/161-trade-scam-warning', 'The makers of RuneScape warn about offers that change at the last moment.'),
      web('RuneScape Wiki', 'Trading with other players', 'written by players', 'https://runescape.wiki/w/Trading_with_other_players', 'The two windows, and the red marks on changed offers.'),
      web('CCP Games', 'Patch Notes for December 2019 Release', 'EVE Online, 2019', 'https://www.eveonline.com/news/view/patch-notes-for-december-2019-release', 'Direct trade: an amount of money in an offer can be raised and no longer reduced.'),
      web('Microsoft', 'Approve and confirm purchase orders', 'Dynamics 365 documentation', 'https://learn.microsoft.com/en-us/dynamics365/supply-chain/procurement/purchase-order-approval-confirmation', 'Changing an approved order, and rules for which changes need a new approval.'),
      web('United Nations', 'Convention on Contracts for the International Sale of Goods, Article 19', '1980, text at cisg-online.org', 'https://cisg-online.org/cisg-article-by-article/part-2/art.-19-cisg', 'An answer with changes is a counter-offer, and which changes are essential.'),
      web('United Kingdom', 'Law of Property (Miscellaneous Provisions) Act 1989, section 2', 'legislation.gov.uk', 'https://www.legislation.gov.uk/ukpga/1989/34/section/2', 'The sale of land in England and Wales: in writing, with all the agreed terms, and signed.'),
      web('United Kingdom', 'Insurance Act 2015, section 3', 'legislation.gov.uk', 'https://www.legislation.gov.uk/ukpga/2015/4/section/3', 'The duty of fair presentation, for insurance that isn’t for consumers.'),
      ['Martin Fowler', 'Analysis Patterns: Reusable Object Models (1997)', 'p. 13', 'https://martinfowler.com/books/ap.html', 'Models that return in many businesses, and the principle that patterns are a starting point.'],
      ['Eric Evans', 'Domain-Driven Design (2003)', 'chapter 11, “Applying Analysis Patterns”', 'https://www.oreilly.com/library/view/domain-driven-design-tackling/0321125215/ch11.html', 'How the experience of others can help your model.'],
      web('Unity', 'Entity component system concepts', 'documentation of Entities 1.4', 'https://docs.unity3d.com/Packages/com.unity.entities@1.4/manual/concepts-ecs.html', 'What “entity” means there.')],
    'messy-system': [implicit, martin('the payroll case study, chapters 18 and 22', 'Another payroll, designed from the point of view of objects. Its first model fails, too.'), evans('p. 28 to 37, Context Mapping', 'The names for the relationships on your map.')],
    'vague-request': [
      ['Eric Evans', 'Domain-Driven Design (2003)', 'chapter 1, “Crunching Knowledge”, p. 13 to 19', 'https://ptgmedia.pearsoncmg.com/images/0321125215/samplechapter/evansch01.pdf', 'Free sample chapter of the publisher. On p. 17 to 19, “Extracting a Hidden Concept”: a ship that is overbooked on purpose.'],
      evans('p. 40 to 42, Core Domain, Generic Subdomains, Domain Vision Statement', 'Where to work yourself, when to look at finished products, and one page about the value.'),
      web('U.S. Department of Transportation', 'Bumping & Oversales', 'information for passengers', 'https://www.transportation.gov/individuals/aviation-consumer-protection/bumping-oversales', 'Why airlines oversell, why they must ask for volunteers first, and that weight can limit the passengers of small planes.'),
      web('European Union', 'Regulation (EC) No 261/2004, Article 4', '2004, text at legislation.gov.uk', 'https://www.legislation.gov.uk/eur/2004/261/article/4/adopted', 'The European rule: first volunteers, then compensation.'),
      monolithFirst],
    'own-system': [evans('p. 28 and 29, Context Map', 'Describe what is there, before you change it.'), evans('p. 39 to 46, Distillation for Strategic Design', 'How to find and show the core.')]
  };

  /* Open questions: { q, story, a: [position, argument], b: [position, argument], turn: [what would change your mind], src: [sources] }.
     Both sides must be ones that a good developer could defend. If one side is simply wrong, it belongs in the quiz. */
  DDD.debates = {
    'scattered-rules': {
      q: 'Are objects without behavior always a mistake?',
      story: 'Compliance has a form for contact persons: 14 fields, three small checks. A colleague wants a rich domain model, “because everything else is an anti-pattern”.',
      a: ['Yes, put the rules into the objects', 'Fowler calls the anemic model an anti-pattern: you pay for the mapping of a domain model and don’t get its advantage. Three checks today are twelve next year, and by then five callers have their own copies.'],
      b: ['No, a script is honest here', 'Fowler also describes the transaction script as a pattern of its own. With three checks and one caller, there is nothing to protect. A rich model would only make simple code longer.'],
      turn: ['How many callers write this data?', 'Did the rules change in the last year?', 'What does it cost to move to a model later?'],
      src: [anemic, script]
    },
    'ubiquitous-language': {
      q: 'The experts speak Greek. In which language are the class names?',
      story: 'Ioanna and her colleagues say «πόρισμα» for the signed result of an investigation. The team writes its code in English, and two developers don’t speak Greek.',
      a: ['Translate, and keep one list', 'The code calls it <code>Verdict</code>, and a glossary connects the two words. C# and all libraries are in English, and the whole team can read it.'],
      b: ['Keep the word of the experts', 'Each translation is a place where the meaning can move. Is a «πόρισμα» a verdict, a finding or a conclusion? With <code>Porisma</code> in the code, an expert recognizes it in a test, and nobody has to guess.'],
      turn: ['Do the experts ever read the tests?', 'Is there an official English term, for example in a standard?', 'Who joins the team next year?'],
      note: 'We have no source for this one. Both sides are our own arguments.',
      src: [evans('p. 3, Ubiquitous Language', 'It asks for one language in speech, diagrams and code. It doesn’t say what to do when there are two.')]
    },
    'bounded-contexts': {
      q: 'Two meanings that are almost the same: one context or two?',
      story: 'Alarms and Diagnostics both have a “signal”. Nine of ten attributes are equal. Diagnostics also needs the causal weight, and Alarms the priority.',
      a: ['One context', 'Each border costs translation, contracts and delay. Nine of ten attributes are shared, and one team looks after both. You can still divide it when the meanings really move apart.'],
      b: ['Two contexts', 'The tenth attribute is where the rules are. If both live in one class, each change for one side must be checked by the other. And it is easier to join two small models than to divide one large one.'],
      turn: ['Do the two sides change for the same reasons?', 'Do experts of both sides give the same definition?', 'Is it one team, and will it stay one?'],
      src: [evans('p. 2, Bounded Context', 'The border keeps a model consistent.'), fowlerContext]
    },
    'context-relationships': {
      q: 'Share a small piece of code, or write it twice?',
      story: 'Three contexts need <code>SignalTag</code> with the same rule for its form. It is 30 lines long.',
      a: ['A shared kernel', 'A rule that exists three times will exist in three versions. Evans allows a shared part if it stays small and nobody changes it without asking the others.'],
      b: ['Three copies', 'Shared code connects the releases of three teams. Evans also says that integration is always expensive. Thirty lines that rarely change are cheaper to copy than to coordinate.'],
      turn: ['How often did the rule change in the last two years?', 'What happens if two contexts have different versions for a month?', 'Do the teams really talk before a change?'],
      src: [evans('p. 31, Shared Kernel, and p. 37, Separate Ways', 'The two patterns next to each other.')]
    },
    'anti-corruption-layer': {
      q: 'Translate the foreign model, or simply take it over?',
      story: 'A component register from a large vendor delivers clear data in its own words. Your context uses 6 of its 40 fields.',
      a: ['Build an anti-corruption layer', 'Today the vendor’s words are clear. With the next version they change, and then you repair one translator and not your whole model.'],
      b: ['Be a conformist', 'Evans says that conformity simplifies integration enormously. If the foreign model is good, a translation gives you a second name for the same thing, and two names have to be explained to every new colleague.'],
      turn: ['Is the register part of your core domain?', 'How often did the vendor break something?', 'Do your experts use the words of the vendor anyway?'],
      src: [evans('p. 33, Conformist, and p. 34, Anticorruption Layer', 'He presents both as legitimate.')]
    },
    invariants: {
      q: 'A rule is broken: throw an exception, or return a list of problems?',
      story: 'An engineer closes a case. There is no evidence, the cause isn’t one of the hypotheses, and the signature is missing.',
      a: ['Throw at the first broken rule', 'The aggregate stays small, and nobody can ignore the refusal. No code after it runs with a wrong object.'],
      b: ['Collect the problems and return them', 'The engineer wants to see all three at once. And a missing signature isn’t an exception, it happens every day. An answer that callers must handle says this in the method’s type.'],
      turn: ['Who reads the answer: a person or a program?', 'Can the caller go on by mistake and ignore the result?', 'Are the checks independent of each other?'],
      src: [msRules, meyer]
    },
    'aggregate-size': {
      q: 'May one transaction change two aggregates?',
      story: 'Closing a case also has to free its two reserved measuring devices. Everything is in one database, and there are no messages yet.',
      a: ['No: one aggregate for each transaction', 'Vernon calls it a rule of thumb that should be the goal in most cases. If you need both at once, your border may be wrong. And if one of them moves to another database, you don’t have to change anything.'],
      b: ['Yes, here it is fine', 'Vernon himself lists reasons to break the rule, and missing technology for messages is one of them. An outbox for two rows in the same database is more code, and more can go wrong.'],
      turn: ['What happens if the devices are free one minute later?', 'How often do two people change the same device?', 'Will the two parts ever live in different databases?'],
      src: [vernon(1, 'p. 3', 'The rule of thumb.'), vernon(2, 'p. 10 and 11, “Reasons To Break the Rules”', 'Four reasons, from the author of the rule.')]
    },
    'domain-events': {
      q: 'Run the handlers before the save, or after it?',
      story: '<code>CaseClosed</code> has two handlers: one writes the audit line, and one updates the statistics.',
      a: ['Before: one transaction', 'Either everything is saved or nothing. Nobody has to repair a closed case without an audit line. Jimmy Bogard usually wants the side effects in the same logical transaction.'],
      b: ['After: each on its own', 'If the statistics fail, the engineer still has to be able to close the case. Evans and Vernon expect rules across aggregates to be fulfilled later, and not at once.'],
      turn: ['Which of the two handlers may be missing for a minute?', 'Does a handler do something that can’t be taken back, such as sending a mail?', 'Must both handlers get the same answer?'],
      src: [msEvents]
    },
    repositories: {
      q: 'EF Core is there. Do you still write a repository?',
      story: 'A context with three aggregates. The team uses EF Core and has no plans to change this.',
      a: ['Yes, a small interface in the model', 'The model says what it needs in its own words: <code>OpenCasesFor(unit)</code>. Nobody loads half an aggregate, and tests run with a list in memory.'],
      b: ['No, use the DbContext', 'A DbContext already is a repository and a unit of work. Microsoft’s own guide says that repositories shouldn’t be mandatory. An additional layer hides good features and must be maintained.'],
      turn: ['How many places load an aggregate, and do they all load it completely?', 'Do you test the use cases without a database?', 'May the model’s project know EF Core?'],
      src: [msRepo, evans('p. 17, Repositories', 'What a repository should give its callers.')]
    },
    testing: {
      q: 'A fake that works, or a mock that checks the calls?',
      story: 'The use case <code>CloseCase</code> loads a case, closes it, saves it and sends a mail.',
      a: ['A fake, and look at the result', 'The test says: afterwards, the case is closed. You may reorganize the inside, and it stays green. Fowler points out that tests with mocks are more tightly coupled to the way a method is written.'],
      b: ['A mock, at least for the mail', 'A mail leaves no state behind. What matters is that it was sent, once, and to the right person. This is a call, so the test should check a call.'],
      turn: ['Is the call a detail, or the purpose?', 'Who keeps the fake correct when the real one changes?', 'How many tests break when you rename a method?'],
      src: [mocks]
    },
    'read-models': {
      q: 'Separate models for reading and writing: from the start?',
      story: 'A new start page shows 12 columns from four aggregates. The next pages will be similar.',
      a: ['Yes, separate queries at once', 'A query with its own small result is less code than an aggregate with 12 public properties. The model stays closed, and each page loads only what it shows.'],
      b: ['Wait', 'Fowler is very cautious: for most systems, CQRS adds risky complexity. Begin with one model, and separate them where a page is really slow or bends the aggregate.'],
      turn: ['Do you mean separate classes, or also separate tables? The price is very different.', 'Has the aggregate already got properties that only a page needs?', 'May the page be a few seconds behind?'],
      src: [cqrs]
    },
    'event-sourcing': {
      q: 'Danai needs the complete history. Events, or an audit trail?',
      story: 'For each investigation, the auditors ask who knew what, and when. There are 300 cases in a year.',
      a: ['Event sourcing for this aggregate', 'An audit trail next to the state can contradict it. If the events are the only source, the history is complete by construction, and you can calculate each earlier state.'],
      b: ['State and an audit trail', 'Every developer understands a table. Old events must be readable forever, and lists need projections. For 300 cases, a well-tested audit trail in the same transaction answers the same questions.'],
      turn: ['Do the auditors ask for lines, or for the state at a moment?', 'What would it cost if state and history disagreed once?', 'Who maintains it in ten years?'],
      src: [sourcing]
    },
    'stay-or-split': {
      q: 'A new system, and one day it should be services. How do you begin?',
      story: 'A bank replaces its old payment system. Four teams are planned, and the domain is well known.',
      a: ['With one program', 'Fowler: most successful microservice systems he heard of began as a monolith, and borders are hard to get right at the start. In one program, you can move them cheaply.'],
      b: ['With separate parts from the first day', 'Tilkov: in one program, the parts grow together through shared code and shared tables, and then nobody can separate them. Who knows the domain well can draw the borders at the beginning. Fowler admits that this is more reasonable when you replace a system.'],
      turn: ['How sure are you of the borders, and why?', 'What keeps the parts of one program apart: a test, or good will?', 'Do all four teams exist already?'],
      note: 'Fowler himself says that there is little evidence, and that every advice about this is tentative.',
      src: [monolithFirst, notMonolith]
    }
  };

  const h = (...a) => DDD.h(...a);
  const sourceList = list => h('ul', { class: 'source-list' }, ...list.map(([who, title, where, url, use]) => h('li', null,
    h('b', null, who), ': ', h('a', { href: url, target: '_blank', rel: 'noopener' }, title), `, ${where}. `, h('span', { class: 'muted' }, use))));

  DDD.sourcesPanel = id => DDD.sources[id] ? h('section', { class: 'panel prose', id: 'sources' }, h('h2', null, 'Sources and further reading'),
    h('p', { class: 'muted small' }, 'For your own work, cite these and not this school. The examples from NEXUS-1 are invented.'), sourceList(DDD.sources[id])) : null;

  DDD.debateCard = (id, heading) => {
    const d = DDD.debates[id];
    if (!d) return null;
    const side = ([name, text]) => h('div', { class: 'pair-side' }, h('h4', null, name), h('p', { html: text }));
    return h('section', { class: 'panel prose debate', id: 'debate-' + id },
      h('h2', null, heading ? `${heading}: ${d.q}` : d.q),
      h('p', { html: d.story }),
      h('p', null, h('b', null, 'First decide for yourself, '), 'and write down two reasons. Then open the arguments.'),
      h('details', { class: 'reveal' }, h('summary', null, 'Two positions that can both be defended'), h('div', { class: 'reveal-body' },
        h('div', { class: 'two-col' }, side(d.a), side(d.b)),
        h('p', null, h('b', null, 'What would change your mind?')),
        h('ul', null, ...d.turn.map(x => h('li', null, x))),
        d.note ? h('p', { class: 'muted small' }, d.note) : null,
        h('p', null, h('b', null, 'Now defend it. '), 'Write half a page: your decision, the strongest argument against it, and the fact that would make you change it. There is no model answer.'),
        sourceList(d.src))));
  };
})();
