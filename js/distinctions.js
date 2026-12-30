/* Fine distinctions (#/distinctions, and "Don't mix these up" in the lessons): pairs that are easy to confuse.
   ask: the one question that tells them apart. cost: what goes wrong when they are mixed up.
   cases: [example, 'isA' | 'isB', why], where the key names the right side. pages: the lessons that show the pair. */
window.DDD = window.DDD || {};

DDD.distinctionGroups = [
  ['big', 'The big picture'],
  ['boundary', 'Boundaries and meaning'],
  ['model', 'Building blocks of a model'],
  ['rules', 'Rules and refusals'],
  ['happens', 'Things that happen'],
  ['nexus', 'The words of NEXUS-1'],
  ['bank', 'The words of a bank']
];

DDD.distinctions = [
  /* ---------- the big picture ---------- */
  {
    id: 'ood-ddd', cat: 'big', a: 'Object-oriented design', b: 'Domain-Driven Design', pages: ['ood-and-ddd', 'scattered-rules'],
    ask: 'Is the question about the shape of the code, or about what the business means?',
    isA: 'Decides how to divide code into objects: who does what, who knows whom, what is hidden.',
    isB: 'Decides what the software has to say about the business: which words, which rules, and where each meaning holds.',
    cost: 'Perfectly designed objects can describe the wrong thing. A perfect understanding of the business can end up in code nobody can change.',
    cases: [
      ['\u201CThis class has five reasons to change. Let\u2019s split it.\u201D', 'isA', 'It is about responsibilities in code. The answer would be the same in a game or a compiler.'],
      ['\u201CWhen the analyst says <em>cause</em>, do they mean the same as the operator?\u201D', 'isB', 'No class diagram can answer that. Only the people of the domain can.'],
      ['\u201CWhich facts must be right together at the moment we save?\u201D', 'isB', 'It is a question about the business. The answer becomes the boundary of an aggregate.']]
  },
  {
    id: 'domain-model', cat: 'big', a: 'Domain', b: 'Domain model', pages: ['two-truths', 'scattered-rules'],
    ask: 'Would it still exist if you switched off all the computers?',
    isA: 'The part of the world that the software is about: units, signals, alarms and the people who investigate them.',
    isB: 'A chosen simplification of the domain, good enough to solve one problem. It lives in heads, conversations and code.',
    cost: 'If you think the model is the domain, you try to put everything in it, and it fits no purpose well.',
    cases: [
      ['A valve that reacts more slowly every month', 'isA', 'The valve is real. It gets slower whether we model it or not.'],
      ['<code>RootCauseCase</code>, which leaves out the color of the valve', 'isB', 'Leaving things out on purpose is what makes a model useful.'],
      ['The habits of an experienced operator', 'isA', 'They belong to the world. We may choose to model some of them.']]
  },
  {
    id: 'strategic-tactical', cat: 'big', a: 'Strategic design', b: 'Tactical design', pages: ['three-designs', 'when-ddd'],
    ask: 'Does it draw a border, or does it build something inside one?',
    isA: 'Finds the parts of the business, where each meaning holds, and how the parts work together.',
    isB: 'Builds the model inside one boundary, with value objects, entities, aggregates and events.',
    cost: 'Teams that start with the tactical part get beautiful aggregates for a word that means three things.',
    cases: [
      ['\u201CIncident Analysis and Diagnostics should have separate models.\u201D', 'isA', 'It decides where a meaning ends.'],
      ['\u201CA confidence score should be a value object.\u201D', 'isB', 'It is a building block inside one model.'],
      ['\u201CWe buy the login system. We build the diagnosis ourselves.\u201D', 'isA', 'It decides where the effort goes.']]
  },
  {
    id: 'tactical-technical', cat: 'big', a: 'Tactical design', b: 'Technical design', pages: ['three-designs', 'solution-structure'],
    ask: 'Would an expert of the domain have an opinion about it?',
    isA: 'Gives form to the rules of the business: which objects exist, and what they refuse.',
    isB: 'Keeps the model running: storage, messages, tests, deployment. The rules stay the same if you change it.',
    cost: 'Technical patterns look like progress. A team can have an outbox and event sourcing, and still nobody knows where the rule about evidence is.',
    cases: [
      ['\u201CA case can\u2019t close without evidence.\u201D', 'isA', 'The expert will correct you if you get it wrong.'],
      ['\u201CWe save the message in the same transaction as the case.\u201D', 'isB', 'The expert only expects that nothing gets lost.'],
      ['\u201CThe case is the root, and nobody changes a hypothesis directly.\u201D', 'isA', 'It protects a rule about investigations.']]
  },
  {
    id: 'root-foreign-key', cat: 'model', a: 'Aggregate root', b: 'Parent table', pages: ['aggregate-roots'],
    ask: 'Does it check rules for the others, or do the others only point at it?',
    isA: 'The object through which every change of the group has to pass.',
    isB: 'A table whose key appears in other tables. It says how rows are connected.',
    cost: 'If every parent table becomes a root, <code>Unit</code> ends up as the root of the whole plant, and everybody waits for everybody.',
    cases: [
      ['<code>Cases.UnitId</code> refers to <code>Units</code>', 'isB', 'A unit has cases, but it checks nothing for them.'],
      ['Every new hypothesis goes through <code>RootCauseCase.Score</code>', 'isA', 'The case can refuse it.'],
      ['Deleting a unit deletes its rows in <code>Cases</code>', 'isB', 'A rule of the database about rows. Would an expert ever delete a unit?']]
  },
  {
    id: 'rigidity-fragility', cat: 'big', a: 'Rigidity', b: 'Fragility', pages: ['design-smells'],
    ask: 'Did you know about the other places before you changed something?',
    isA: 'One change forces many others. You see the work, and there is a lot of it.',
    isB: 'One change breaks something elsewhere. You find out afterwards, often from a user.',
    cost: 'Against rigidity, people estimate more time. This doesn’t help against fragility, because nobody knows where to look.',
    cases: [
      ['A new parameter, and the compiler reports 40 errors', 'isA', 'It is annoying, but nothing stays hidden.'],
      ['Payroll changes a flag, and people are missing in the crew planning', 'isB', 'Nobody expected a connection. Two meanings shared one word.'],
      ['A new mail library changes 60 files', 'isA', 'Everything depends on the library directly.']]
  },
  {
    id: 'repetition-needless', cat: 'big', a: 'Needless repetition', b: 'Two things that look alike', pages: ['design-smells', 'agreements'],
    ask: 'If one of them changes, must the other one change too, for the same reason?',
    isA: 'One piece of knowledge in several places. Give it one home.',
    isB: 'Two pieces of knowledge that have the same form today. Leave them apart.',
    cost: 'If you merge two things that only look alike, you tie two parts of the business together. If you leave one rule in five places, one of them will be forgotten.',
    cases: [
      ['The limit for a refund is in the screen and in the import', 'isA', 'One rule. If it changes, both have to change.'],
      ['Shop and warehouse both have a Product with a number and a name', 'isB', 'They change for different people and different reasons.'],
      ['Twelve lines for “try again after an error” in seven classes', 'isA', 'Technical knowledge can be repeated needlessly, too.']]
  },
  {
    id: 'wish-need', cat: 'big', a: 'What the client asks for', b: 'What the client needs', pages: ['vague-request'],
    ask: 'Is it a thing to build, or a situation that should change?',
    isA: 'A solution as the client imagines it. It deserves respect, and it is a guess.',
    isB: 'What should be different afterwards. You recognize it because it can be reached in several ways.',
    cost: 'If you build the wish without the need, everything works, everybody has signed, and the problem is still there.',
    cases: [
      ['“An app for booking seats”', 'isA', 'It names a thing. Ask what will be better when it exists.'],
      ['“Guests should reach the island, also when the wind blows”', 'isB', 'You could do it with airplanes, ferries or one more night.'],
      ['“We need a dashboard”', 'isA', 'Which decision will somebody make with it on Monday?']]
  },
  {
    id: 'command-fact', cat: 'rules', a: 'A command', b: 'A fact from outside', pages: ['vague-request'],
    ask: 'Would the world be different if our program said no?',
    isA: 'Somebody wants something from our model. It may refuse.',
    isB: 'Something has already happened, or somebody else has decided it. The model can only take note and deal with it.',
    cost: 'If your model refuses a fact, it is consistent and wrong. People then write the truth on a piece of paper.',
    cases: [
      ['“Confirm four guests for the flight at nine”', 'isA', 'If there is no room, the answer is no.'],
      ['“Tomorrow, only 14 may fly”', 'isB', 'The pilot has decided. The program finds out who needs another way.'],
      ['“The delivery has arrived, two boxes are missing”', 'isB', 'They are missing, even if the order says otherwise.']]
  },
  {
    id: 'essential-accidental', cat: 'big', a: 'Essential complexity', b: 'Accidental complexity', pages: ['when-ddd'],
    ask: 'Would it still be there with perfect tools?',
    isA: 'It is in the problem: rules, exceptions, contradictions between people.',
    isB: 'We added it: tools, layers, habits, detours.',
    cost: 'DDD puts the first kind in order. Used where there is none, it becomes the second kind.',
    cases: [
      ['Two regulations count an incident differently', 'isA', 'No tool can make it disappear.'],
      ['Four mapping classes for one form with three fields', 'isB', 'Nobody in the business asked for them.'],
      ['A verdict needs a signature, except in an exercise', 'isA', 'An exception that comes from the domain.']]
  },
  /* ---------- boundaries ---------- */
  {
    id: 'subdomain-context', cat: 'boundary', a: 'Subdomain', b: 'Bounded context', pages: ['subdomains', 'bounded-contexts', 'legacy'],
    ask: 'Do we find it in the business, or do we decide it in the software?',
    isA: 'A part of the business problem, such as diagnosing faults. It was there before the software.',
    isB: 'A boundary that we draw in the solution. Inside it, every word has one meaning.',
    cost: 'They often match one to one, so they look like the same thing. In old systems one context may cover three subdomains, and seeing that is the first step to repairing it.',
    cases: [
      ['Finding the origin of a fault, as an activity of the plant', 'isA', 'People did it with paper before there was software.'],
      ['The project <code>Nexus.Diagnostics</code>, where <em>verdict</em> means a signed conclusion', 'isB', 'It is a decision about software and language.'],
      ['An old program in which alarms, causes and reports share one model', 'isB', 'It is one (too large) context that covers several subdomains.']]
  },
  {
    id: 'context-service', cat: 'boundary', a: 'Bounded context', b: 'Microservice', pages: ['two-truths', 'bounded-contexts', 'nexus-6', 'context-to-service', 'modular-monolith'],
    ask: 'Is it a border of meaning, or a unit that you deploy?',
    isA: 'A border of meaning and ownership. It can be a project inside one program.',
    isB: 'A program that is deployed and runs on its own, and talks to others over a network.',
    cost: 'If every context becomes a service, you pay for a network before you know that the borders are right. Moving a border between two services is far more expensive.',
    cases: [
      ['Two C# projects in one process, each with its own class <code>Incident</code>', 'isA', 'There are two meanings and one deployment. That is fine.'],
      ['\u201CWe need ten copies of this part when traffic is high.\u201D', 'isB', 'Scaling is a reason to deploy something separately. It says nothing about meaning.'],
      ['\u201CHere <em>unit</em> means a reactor unit, there a unit of measurement.\u201D', 'isA', 'One word with two meanings is the clearest sign of a border.']]
  },
  {
    id: 'context-schema', cat: 'boundary', a: 'Bounded context', b: 'Database schema', pages: ['bounded-contexts', 'schema-or-context', 'ef-core'],
    ask: 'Does it say what a word means, or where a table is stored?',
    isA: 'A border of meaning, with its own words, rules and code. It would still be there if the data were in files.',
    isB: 'A named group of tables in a database, such as <code>dbo</code> or <code>sales</code> in SQL Server. It sorts names and permissions.',
    cost: 'They often match, so they look like the same thing, but the relation is not one to one. You move tables into tidy schemas and believe that the models are separate. The next query joins all of them, and one class still has three meanings.',
    cases: [
      ['<code>CREATE SCHEMA diagnostics</code>', 'isB', 'It makes a place for tables. It decides nothing about meaning.'],
      ['\u201CFor us, <em>unit</em> is a reactor unit. For the signal team it is \u00B0C.\u201D', 'isA', 'It is about the meaning of a word, and no table is mentioned.'],
      ['The user of the reports may only read <code>compliance</code>', 'isB', 'A permission for a group of tables. It can protect the border of a context, if there is one.'],
      ['Only the code of Diagnostics may decide how a case is closed', 'isA', 'It is about who owns a rule. The tables follow later.'],
      ['Alarms and Diagnostics both keep their tables in <code>dbo</code>, and each writes only to its own', 'isA', 'Two borders of meaning in one schema. The border is real, although the database doesn\u2019t show it.']]
  },
  {
    id: 'context-module', cat: 'boundary', a: 'Bounded context', b: 'Module', pages: ['modules', 'modular-monolith'],
    ask: 'Can the same word mean something else on the other side?',
    isA: 'The border of a model. Outside, the same word may mean something else.',
    isB: 'A chapter inside one model. All chapters use the words in the same sense.',
    cost: 'If you treat modules as contexts, you translate between things that mean the same. If you treat contexts as modules, one word gets three meanings.',
    cases: [
      ['Investigations and Floods, both with the same \u201Cunit\u201D', 'isB', 'Two chapters of the context Diagnostics.'],
      ['\u201CUnit\u201D is a reactor here and a unit of measurement there', 'isA', 'The meaning changes, so there is a border.'],
      ['The namespace <code>PowerBudget</code> next to <code>Contacts</code> in one model of a satellite', 'isB', 'It orders the model and doesn\u2019t divide its language.']]
  },
  {
    id: 'core-mechanism', cat: 'boundary', a: 'Core domain', b: 'Cohesive mechanism', pages: ['distillation'],
    ask: 'Is it a judgment of your business, or a known method that anybody could look up?',
    isA: 'The knowledge that makes the difference for you.',
    isB: 'A difficult \u201Chow\u201D: an algorithm, a calculation, a search.',
    cost: 'Your best people polish an algorithm that a library already has, and the real rules wait.',
    cases: [
      ['Which causes an engineer should check first', 'isA', 'This judgment is why NEXUS-1 exists.'],
      ['Finding all paths in a graph', 'isB', 'It is in every textbook.'],
      ['When the risk of a collision is worth the fuel', 'isA', 'A decision with rules of this mission.']]
  },
  {
    id: 'responsibility-technical-layers', cat: 'boundary', a: 'Responsibility layers', b: 'Layers of an architecture', pages: ['large-scale-structure'],
    ask: 'Is the domain divided, or the technology?',
    isA: 'Divide the domain of a large system: what we have, what happens, what we conclude, what we want.',
    isB: 'Divide a program: user interface, application, model, infrastructure.',
    cost: 'People put business policies into the user interface layer, because both are called \u201Cthe top layer\u201D.',
    cases: [
      ['Decision support refers to operations, and never the other way round', 'isA', 'Both are parts of the business.'],
      ['The model knows nothing about the database', 'isB', 'It separates rules from technology.'],
      ['Alarms of today are one layer, the pumps another one', 'isA', 'What happens, and what the plant has.']]
  },
  {
    id: 'clean-insight', cat: 'big', a: 'Cleaning up code', b: 'Deeper insight', pages: ['model-driven-design'],
    ask: 'Would an expert notice the change?',
    isA: 'The same model, expressed more clearly in code.',
    isB: 'A better model, because you have understood something.',
    cost: 'A team can clean up for years, and the complicated rule stays complicated, because an idea is missing.',
    cases: [
      ['A long method is divided into four', 'isA', 'An expert sees no difference.'],
      ['Four conditions become the concept \u201Calarm flood\u201D', 'isB', 'The operators say: yes, that is our word.'],
      ['A transfer gets a life of its own', 'isB', 'New questions can be asked.']]
  },
  {
    id: 'context-aggregate', cat: 'boundary', a: 'Bounded context', b: 'Aggregate', pages: ['aggregate-size', 'modular-monolith'],
    ask: 'Is it about what a word means, or about what must be right together when we save?',
    isA: 'A border of meaning. Inside it, every word has one meaning. It is large and usually holds several aggregates.',
    isB: 'A border of consistency. Everything inside is loaded, checked and saved together. It is small and lies inside one context.',
    cost: 'If you think a context is one aggregate, each save loads half the system. If you think each aggregate is a context, you translate between classes that speak the same language.',
    cases: [
      ['Diagnostics, where <em>verdict</em> always means a signed conclusion', 'isA', 'It is about the meaning of a word.'],
      ['A case with its evidence, its hypotheses and its verdict', 'isB', 'No verdict without evidence: that must be true in every save.'],
      ['Two cases that are saved separately and use the same words', 'isB', 'Two borders of consistency inside one border of meaning.'],
      ['The point where <em>verdict</em> becomes <em>reported origin</em>', 'isA', 'A word is translated only where its meaning ends.']]
  },
  {
    id: 'language-glossary', cat: 'boundary', a: 'Ubiquitous language', b: 'Company glossary', pages: ['two-truths', 'ubiquitous-language'],
    ask: 'Does the word hold inside one context, or is it supposed to hold everywhere?',
    isA: 'The words that experts and developers share inside one bounded context, in talk, tests and code.',
    isB: 'One list of definitions for the whole organization, usually in a document.',
    cost: '\u201CUbiquitous\u201D means everywhere in the work of one team, not everywhere in the company. A definition that must please everybody ends up saying nothing.',
    cases: [
      ['The method <code>CloseWithVerdict</code>, and an engineer who says \u201Cwe closed it with a verdict\u201D', 'isA', 'The same words are in the conversation and in the code.'],
      ['\u201CIncident: any event of interest to any department.\u201D', 'isB', 'It covers everybody and helps nobody to decide anything.'],
      ['A test named <code>A_case_cannot_close_without_evidence</code>', 'isA', 'An expert can read it and say if it is true.']]
  },
  {
    id: 'contradiction-context', cat: 'boundary', a: 'A contradiction', b: 'Two meanings', pages: ['two-truths', 'bounded-contexts'],
    ask: 'Are these two answers to one question, or answers to two questions?',
    isA: 'Two answers to the same question. At least one of them is wrong, and somebody has to find out which.',
    isB: 'Two questions that happen to use the same word. Both answers can be right, each in its own context.',
    cost: 'If you separate the models, a real mistake can hide behind the border. If you merge them, one of two correct answers is lost.',
    cases: [
      ['Two screens show a different start time for the same reactor trip', 'isA', 'A trip starts once. One of the clocks or one of the records is wrong.'],
      ['The most damaged part is the bearing. The part that started it is the valve.', 'isB', 'Damage and origin are two questions. Both answers can be true.'],
      ['Two reports about the <b>origin</b> of one fault: the valve, and the bearing', 'isA', 'It is the same question, so an engineer has to decide.']]
  },
  {
    id: 'core-critical', cat: 'boundary', a: 'Core', b: 'Critical', pages: ['subdomains'],
    ask: 'Are we asking where we want to be special, or what happens if it fails?',
    isA: 'Here the organization wants to be better than others.',
    isB: 'A failure here has serious consequences.',
    cost: '\u201CIt is critical, so it is core, so we build it ourselves\u201D is how homemade login systems are born.',
    cases: [
      ['The login of a hospital', 'isB', 'Nobody chooses a hospital for its login, but a hole in it opens everything.'],
      ['The new way to find the origin of an alarm flood', 'isA', 'It is the reason why NEXUS-1 exists. Engineers check every result.'],
      ['\u201CWho is hurt if this number is wrong?\u201D', 'isB', 'A question of the hazard analysis, not of the business strategy.']]
  },
  {
    id: 'synonym-homonym', cat: 'boundary', a: 'Two words, one thing', b: 'One word, two things', pages: ['ubiquitous-language', 'bounded-contexts'],
    ask: 'If you swap the words, does the meaning change?',
    isA: 'Synonyms. Choose one word together and use it everywhere.',
    isB: 'A homonym. Don\u2019t look for a compromise. Draw a border.',
    cost: 'The cures are opposite. A border between synonyms doubles the code, and one class for a homonym mixes two ideas.',
    cases: [
      ['\u201CRule out\u201D and \u201Creject\u201D, said about the same step', 'isA', 'Same step, same result.'],
      ['A \u201Cunit\u201D that can be shut down, and a \u201Cunit\u201D such as °C', 'isB', 'They share only the letters.'],
      ['\u201CClose\u201D for an alarm, and \u201Cclose\u201D for a case', 'isB', 'One means that the value is normal, the other that somebody signed.']]
  },
  {
    id: 'influence-dataflow', cat: 'boundary', a: 'Upstream', b: 'Sender of the data', pages: ['context-map'],
    ask: 'Who has to follow when the other one changes its model?',
    isA: 'Its decisions influence the other context.',
    isB: 'It hands over the data, and says nothing about who decides.',
    cost: 'If you follow the data, you ask the wrong team for permission.',
    cases: [
      ['The authority prescribes the form of a report that we send', 'isA', 'It receives the data and is upstream all the same.'],
      ['NEXUS-1 sends a text message through a provider', 'isB', 'We send. The provider decides about the interface.'],
      ['Instrumentation names the signals that Alarms uses', 'isA', 'A new name there means work here.']]
  },
  {
    id: 'owner-copy', cat: 'boundary', a: 'Source of truth', b: 'Copy', pages: ['context-ownership', 'integration-events'],
    ask: 'May this place change the fact?',
    isA: 'The one context whose rules decide the fact.',
    isB: 'A photo of the fact, with a source and a time. It is replaced and never edited.',
    cost: 'If somebody edits a copy, there are two truths, and later nobody can say which one was signed.',
    cases: [
      ['The verdict in the case, with a signature', 'isA', 'It came into being here.'],
      ['\u201CFV-104, as of 14:20\u201D in the report of Compliance', 'isB', 'The time says that it is a photo.'],
      ['\u201CThis must be reported within 30 days\u201D, decided by Compliance', 'isA', 'It is a conclusion of its own rules, so Compliance owns it.']]
  },
  {
    id: 'slice-context', cat: 'boundary', a: 'Vertical slice', b: 'Bounded context', pages: ['architecture-styles'],
    ask: 'Is it one request, or a border of meaning?',
    isA: 'All the code of one request, such as \u201Cclose a case\u201D.',
    isB: 'A border in which every word has one meaning. It contains many requests.',
    cost: 'If each slice counts as a context, one rule gets five homes, and they soon disagree.',
    cases: [
      ['The folder <code>CloseCase</code> with command, handler and query', 'isA', 'One request, from the input to the data.'],
      ['Everything in which \u201Cclosed\u201D means \u201Cwith a verdict\u201D', 'isB', 'One meaning holds here, for many requests.'],
      ['\u201CThe new field needed a change in one folder only\u201D', 'isA', 'That is the advantage of a slice: it holds what changes together.']]
  },
  {
    id: 'port-adapter', cat: 'boundary', a: 'Port', b: 'Adapter', pages: ['solution-structure'],
    ask: 'Does it say what is needed, or how it is done?',
    isA: 'An interface in the words of the model.',
    isB: 'A class that fulfills it with a certain technology.',
    cost: 'If the interface lies next to the database, the model has to refer to the database after all.',
    cases: [
      ['<code>ICaseRepository</code>', 'isA', '\u201CI need a place for cases.\u201D'],
      ['<code>CasesInDatabase</code>', 'isB', '\u201CI do it with EF Core.\u201D'],
      ['<code>CasesInMemory</code>', 'isB', 'A second adapter for the same port, for tests.']]
  },
  {
    id: 'acl-adapter', cat: 'boundary', a: 'Anti-corruption layer', b: 'Adapter pattern', pages: ['anti-corruption-layer', 'legacy'],
    ask: 'Does it protect a meaning, or fit a shape?',
    isA: 'Translates words, units and codes, so that no foreign meaning gets in.',
    isB: 'Makes one interface look like another one.',
    cost: 'Everything fits, and <code>if (prio == 7)</code> still spreads through your model.',
    cases: [
      ['<code>PRIO = 7</code> becomes <code>SensorState.UnderRepair</code>', 'isA', 'The code has disappeared.'],
      ['<code>int GetPriority() => row.PRIO</code>', 'isB', 'Another shape, the same foreign word.'],
      ['PSI is converted to bar at the door', 'isA', 'Behind it there is only one unit.']]
  },
  {
    id: 'conformist-customer', cat: 'boundary', a: 'Conformist', b: 'Customer/supplier', pages: ['context-relationships'],
    ask: 'Is your request heard?',
    isA: 'You take their model as it is.',
    isB: 'They plan for what you need.',
    cost: 'You wait a year for a field from a team that has never promised you anything.',
    cases: [
      ['The form of the authority', 'isA', 'Nobody asks us.'],
      ['Ioanna\u2019s team has planned our field for March', 'isB', 'It is in their plan.'],
      ['Their build runs our tests', 'isB', 'They want to know if they break something for us.']]
  },
  {
    id: 'new-field-new-meaning', cat: 'boundary', a: 'New field', b: 'New meaning', pages: ['contract-versions'],
    ask: 'Would an old reader still understand the rest correctly?',
    isA: 'Something is added. Tolerant readers ignore it.',
    isB: 'The same name now says something else. That needs a new version.',
    cost: 'Nothing crashes, and all deadlines are two hours wrong.',
    cases: [
      ['<code>unitId</code> is added', 'isA', 'Whoever doesn\u2019t need it doesn\u2019t see it.'],
      ['<code>establishedAt</code> is now in local time', 'isB', 'Same form, other fact.']]
  },
  {
    id: 'logical-physical', cat: 'boundary', a: 'Clear border', b: 'Network in between', pages: ['modular-monolith', 'context-to-service'],
    ask: 'Is it about who may know what, or about where something runs?',
    isA: 'A module with its own language and its own data.',
    isB: 'A separate program that is reached over a network.',
    cost: 'A mess is cut into services, and now it is a mess with timeouts.',
    cases: [
      ['Alarms and Diagnostics are projects that don\u2019t refer to each other', 'isA', 'They run in one program, and the border holds.'],
      ['Twelve services that can only be released together', 'isB', 'A network without a border.']]
  },
  {
    id: 'context-deployment', cat: 'boundary', a: 'Bounded context', b: 'Deployment unit', pages: ['context-to-service'],
    ask: 'Is it about meaning or about delivery?',
    isA: 'Within it, each word has one meaning.',
    isB: 'It is built, delivered and started as a whole.',
    cost: 'Somebody counts the contexts and orders the same number of servers.',
    cases: [
      ['In here, \u201Cunit\u201D means a reactor', 'isA', 'Language.'],
      ['Four contexts start with one <code>dotnet run</code>', 'isB', 'One unit with four contexts.']]
  },
  {
    id: 'scale-up-out', cat: 'boundary', a: 'Vertical scaling', b: 'Horizontal scaling', pages: ['stay-or-split'],
    ask: 'Does the machine get bigger, or do you get more of them?',
    isA: 'Scaling up: the same program gets a stronger machine.',
    isB: 'Scaling out: the same program runs in several copies that share the work.',
    cost: 'Somebody buys the biggest machine, and the shop is still closed during each restart. Or somebody starts ten copies, and all ten wait for the same small database.',
    cases: [
      ['The SQL Server gets 256 GB of memory instead of 64', 'isA', 'Still one server, only stronger.'],
      ['Four copies of the website behind a load balancer', 'isB', 'The same program, four times.'],
      ['One of the machines fails, and the customers notice nothing', 'isB', 'That is only possible if there is more than one.']]
  },
  {
    id: 'copies-split', cat: 'boundary', a: 'More copies', b: 'Splitting up', pages: ['stay-or-split'],
    ask: 'Does the same program run several times, or do different programs run?',
    isA: 'Scaling out: the whole program is started several times and shares the work.',
    isB: 'Parts of the system become programs of their own, each with its own release.',
    cost: 'A slow program is cut into services. Now it is slow and hard to run, and a second copy would have been enough.',
    cases: [
      ['Five instances of the shop behind a load balancer', 'isA', 'One program, five times.'],
      ['Payments get their own program and their own releases', 'isB', 'Another program, with another owner.'],
      ['On Monday morning, three more servers start with the same version', 'isA', 'Only the number has changed.']]
  },
  {
    id: 'strangler-rewrite', cat: 'boundary', a: 'Grow around', b: 'Rewrite', pages: ['legacy'],
    ask: 'If the project is stopped tomorrow, what is left?',
    isA: 'Small parts replace the old ones, and each one is in use immediately.',
    isB: 'Everything is new, and it is switched on at the end.',
    cost: 'After 20 months there are two unfinished systems.',
    cases: [
      ['Since March, verdicts have been handled by the new model', 'isA', 'It would stay useful, whatever comes.'],
      ['The new system will go live when everything is finished', 'isB', 'Until then nobody has anything from it.']]
  },
  /* ---------- building blocks ---------- */
  {
    id: 'entity-value', cat: 'model', a: 'Entity', b: 'Value object', pages: ['value-objects', 'entities'],
    ask: 'If two of them have exactly the same data, do you still care which is which?',
    isA: 'You care. It has an identity that stays the same while its data changes.',
    isB: 'You don\u2019t. It is only its values, so two equal ones can replace each other.',
    cost: 'A value object with an id needs tracking for no reason. An entity compared by its data turns two different things into one.',
    cases: [
      ['Two cases opened on the same day, for the same unit, with no evidence yet', 'isA', 'They look the same, but they are two investigations.'],
      ['66% confidence, computed twice', 'isB', 'There is no \u201Cfirst 66%\u201D and \u201Csecond 66%\u201D.'],
      ['A hypothesis whose confidence went from 7% to 40%', 'isA', 'It changed, and it is still the same hypothesis.']]
  },
  {
    id: 'value-record', cat: 'model', a: 'Value object', b: 'C# record', pages: ['value-objects', 'entities'],
    ask: 'Is it an idea of the domain, or a feature of the language?',
    isA: 'An idea: a value with a meaning, a rule and no identity.',
    isB: 'A tool of C#: a type that gets equality by value for free. It knows nothing about your rules.',
    cost: 'A <code>record</code> with a public <code>string</code> and no check is just a string with a longer name.',
    cases: [
      ['<code>record Tag(string Value);</code> that accepts an empty text', 'isB', 'Equality is there. The meaning and the rule are missing.'],
      ['<code>SignalTag.Parse</code>, which refuses \u201Cvalve\u201D', 'isA', 'If you have a <code>SignalTag</code>, it has the right form.'],
      ['A sealed class with its own <code>Equals</code> and a checked constructor', 'isA', 'It works without the keyword <code>record</code>. The idea is what counts.']]
  },
  {
    id: 'value-dto', cat: 'model', a: 'Value object', b: 'DTO', pages: ['value-objects'],
    ask: 'Does it protect a meaning, or does it carry data across a border?',
    isA: 'Lives inside the model and can\u2019t be invalid.',
    isB: 'A data transfer object: carries data to a screen or another program. It must be able to hold wrong input, or you couldn\u2019t report it.',
    cost: 'If a DTO enters the model, every method has to check it again. If a value object is your public contract, you can\u2019t change it without breaking others.',
    cases: [
      ['The body of a web request, with a <code>string?</code> for every field', 'isB', 'It says what somebody sent, which may be nonsense.'],
      ['<code>TimeWindow</code>, which can\u2019t end before it starts', 'isA', 'It protects a rule.'],
      ['A row of the nightly import with the text \u201C66,0\u201D', 'isB', 'It becomes a <code>ConfidenceScore</code> only after it has been read and checked.']]
  },
  {
    id: 'aggregate-root', cat: 'model', a: 'Aggregate', b: 'Aggregate root', pages: ['root-cause-case', 'aggregate-roots'],
    ask: 'Do you mean the whole house, or its front door?',
    isA: 'The whole group: the case with its evidence, its hypotheses and its verdict.',
    isB: 'The one entity of the group that others may talk to: <code>RootCauseCase</code>.',
    cost: 'If you hear \u201Caggregate\u201D and think of one class, you forget that the rules cover everything inside.',
    cases: [
      ['What is loaded and saved in one piece', 'isA', 'The whole group goes together.'],
      ['The object whose id other parts of the system may keep', 'isB', 'Others know only the root.'],
      ['The class with the method <code>CloseWithVerdict</code>', 'isB', 'Commands go to the root, which checks the rules of the group.']]
  },
  {
    id: 'aggregate-graph', cat: 'model', a: 'Aggregate', b: 'Connected objects', pages: ['root-cause-case', 'aggregate-size'],
    ask: 'Must they be right <em>together</em> at the moment you save, or do they only know each other?',
    isA: 'A group with common rules that must hold in every save.',
    isB: 'Things that have a relationship. Almost everything in a domain is connected to almost everything else.',
    cost: 'If a connection is enough to belong, one case pulls the unit, the unit pulls the plant, and every save locks everything.',
    cases: [
      ['A case and its evidence', 'isA', 'The rule \u201Cno verdict without evidence\u201D needs both.'],
      ['A case and the reactor unit it is about', 'isB', 'No rule of the case needs the unit itself. The id is enough.'],
      ['A case and the engineer who signed the verdict', 'isB', 'The case keeps who signed. The engineer has a life of their own.']]
  },
  {
    id: 'ef-ddd-entity', cat: 'model', a: 'DDD entity', b: 'EF Core entity', pages: ['entities', 'ef-core'],
    ask: 'Does it come from the rules of the business, or from the way the data is stored?',
    isA: 'Something with an identity in the domain, and with behavior.',
    isB: 'A class that EF Core maps to a table and tracks. It needs a key, not a meaning.',
    cost: 'One class can be both, and often is. The trouble starts when the tables decide what the model looks like.',
    cases: [
      ['A class made only because a many-to-many relationship needs a table', 'isB', 'No expert has ever talked about it.'],
      ['<code>Hypothesis</code>, which can be rejected with a reason', 'isA', 'It has an identity and a behavior in the domain. EF Core may store it too.'],
      ['\u201CIt has a primary key, so it is an entity.\u201D', 'isB', 'That is how a database sees it. A value object may also be stored in a table with a key.']]
  },
  {
    id: 'domain-app-service', cat: 'model', a: 'Domain service', b: 'Application service', pages: ['domain-services', 'application-services'],
    ask: 'Does it <em>decide</em> something about the business, or does it only arrange the work?',
    isA: 'A rule or calculation of the domain that belongs to no single object.',
    isB: 'Runs a use case: loads, asks the model, saves, writes the log. It decides nothing about the business.',
    cost: 'Rules that slip into application services are the usual way in which a good model becomes empty again.',
    cases: [
      ['Rank the possible causes, using the alarms <b>and</b> the causal graph', 'isA', 'It is knowledge of the domain, and it needs more than one object.'],
      ['Find the case, ask it to close, write the audit line', 'isB', 'This is what <code>DiagnosticsDesk</code> does after sprint 3.'],
      ['<code>if (evidence.Count == 0) return Error(...)</code> in a web controller', 'isA', 'This one is a rule of the domain in the wrong place. Here it doesn\u2019t even need a service: it belongs in the aggregate.']]
  },
  {
    id: 'rich-anemic', cat: 'model', a: 'Rich model', b: 'Anemic model', pages: ['scattered-rules', 'domain-services'],
    ask: 'Do you <em>ask</em> the object to do something, or do you <em>set</em> its data from outside?',
    isA: 'Objects with the data and the rules together. Methods have the names of business actions.',
    isB: 'Classes with only get and set. The rules live in services around them.',
    cost: 'An anemic model costs as much as a rich one, and protects as little as a dictionary. For plain data entry it can still be the right, simple choice.',
    cases: [
      ['<code>row.Status = "Closed"; row.Verdict = "FV-104";</code>', 'isB', 'Anybody can write the two lines, or only one of them.'],
      ['<code>rootCauseCase.CloseWithVerdict("FV-104", "engineer-2210", now)</code>', 'isA', 'The case decides if that is possible.'],
      ['Private setters everywhere, but a public method <code>SetStatus(string)</code>', 'isB', 'It only looks closed. The caller still decides everything.']]
  },
  {
    id: 'create-load', cat: 'model', a: 'Creating', b: 'Loading', pages: ['factories', 'ef-core'],
    ask: 'Does something new exist in the domain, or do we only remember it?',
    isA: 'A new thing is born. All rules of today apply, and it is announced.',
    isB: 'A known thing returns from storage. Nothing has happened.',
    cost: 'If both use the same path, old cases are announced again, or can\u2019t be opened any more because of a rule that is newer than they are.',
    cases: [
      ['An engineer opens a case', 'isA', 'It exists from this moment.'],
      ['EF Core builds a <code>RootCauseCase</code> from a row', 'isB', 'The case was opened long ago.'],
      ['After a restart, the open floods are read again', 'isB', 'They never stopped existing.']]
  },
  {
    id: 'factory-pattern', cat: 'model', a: 'Factory in DDD', b: 'Factory Method pattern', pages: ['factories'],
    ask: 'Is it about keeping rules, or about hiding a class?',
    isA: 'Creates something so that all its rules hold from the first moment.',
    isB: 'Creates something without the caller knowing the concrete class.',
    cost: 'You look for class hierarchies where a static method with a good name would do.',
    cases: [
      ['<code>RootCauseCase.Open(id, unit, now)</code>', 'isA', 'The class is no secret. The rules are the point.'],
      ['<code>IReport CreateReport(authority)</code> chooses one of four classes', 'isB', 'The caller only knows the interface.'],
      ['<code>ConfidenceScore.FromPercent(66)</code>', 'isA', 'The name says how the number is meant.']]
  },
  {
    id: 'repository-dao', cat: 'model', a: 'Repository', b: 'Table access', pages: ['repositories'],
    ask: 'Does a whole aggregate come out, or rows?',
    isA: 'A collection of whole aggregates: find one, add one.',
    isB: 'Methods for reading and writing a table (often called DAO).',
    cost: 'Somebody loads and changes a hypothesis without its case, and the rules of the case are never asked.',
    cases: [
      ['<code>ICaseRepository.Find(id)</code>', 'isA', 'The case comes with everything inside its border.'],
      ['<code>HypothesisTable.UpdateScore(id, score)</code>', 'isB', 'A part changes, and the root doesn\u2019t know.'],
      ['A search with 12 optional filters for a list', 'isB', 'Useful, but it is a query. It has no place in the repository.']]
  },
  {
    id: 'read-write-model', cat: 'model', a: 'Model for changing', b: 'Read model', pages: ['read-models'],
    ask: 'Is something being decided, or only shown?',
    isA: 'Guards rules, whole aggregates.',
    isB: 'Has the shape of a screen, no rules.',
    cost: 'If one class does both, the model fills up with colors and counters, and the lists are slow.',
    cases: [
      ['<code>RootCauseCase</code>', 'isA', 'It refuses what isn\u2019t allowed.'],
      ['<code>CaseLine(Id, UnitId, EvidenceCount)</code>', 'isB', 'It has exactly what one line on the screen shows.'],
      ['An auditor wants a table of all verdicts of last year', 'isB', 'Nothing changes.']]
  },
  {
    id: 'cqs-cqrs', cat: 'model', a: 'CQS', b: 'CQRS', pages: ['read-models'],
    ask: 'Is it about one method, or about the structure of the system?',
    isA: 'A method either changes something or answers something.',
    isB: 'Changing and reading take different ways through the system.',
    cost: 'People hear CQRS, think of two databases, and miss the simple idea behind it.',
    cases: [
      ['<code>Status</code> answers and changes nothing', 'isA', 'A rule for each single method.'],
      ['<code>CaseBoard</code> for lists, <code>DiagnosticsDesk</code> for commands', 'isB', 'Two ways, one database.']]
  },
  /* ---------- rules ---------- */
  {
    id: 'validation-invariant', cat: 'rules', a: 'Input validation', b: 'Invariant', pages: ['value-objects', 'invariants', 'specifications', 'application-services'],
    ask: 'Can you check it by looking at the input alone, or do you need to know the state of the object?',
    isA: 'Asks: does this input make sense at all? It runs at the border, and wrong input is normal there.',
    isB: 'A rule that must be true for the object, always. If it is ever broken, the program has a bug.',
    cost: 'If you have only validation, the next caller forgets it. If you have only invariants, users get one error at a time and in the words of the model.',
    cases: [
      ['The field \u201Csignal tag\u201D must not be empty', 'isA', 'The input alone tells you.'],
      ['A closed case has a verdict, and its evidence doesn\u2019t change any more', 'isB', 'You have to know the case.'],
      ['A case can\u2019t close without evidence', 'isB', 'The input \u201CFV-104\u201D may be perfect. The case still has to say no.']]
  },
  {
    id: 'form-existence', cat: 'rules', a: 'Well formed', b: 'Real', pages: ['value-objects'],
    ask: 'Can the text itself tell you, or does somebody have to look it up?',
    isA: 'It has the right form. A value object can guarantee that on its own.',
    isB: 'The thing it names exists. Only a register can confirm that, today.',
    cost: 'FV-140 is a perfect name for a valve that doesn\u2019t exist: two digits changed places. If you trust the form, nobody notices.',
    cases: [
      ['<code>U1.FW.FV140.POS</code> has at least two parts, separated by dots', 'isA', 'The form is right. That is all the type can promise.'],
      ['The component register contains FV-104', 'isB', 'It needs a lookup, so it can\u2019t be a rule of the value object.'],
      ['A tag that existed yesterday and was removed today', 'isB', 'Its form didn\u2019t change. The world did.']]
  },
  {
    id: 'argument-rule', cat: 'rules', a: 'Wrong call', b: 'Refused request', pages: ['root-cause-case'],
    ask: 'Is the request impossible, or only not allowed right now?',
    isA: 'The arguments make no sense, such as a score of 66 on a scale from 0 to 1. In the project: <code>ArgumentException</code>.',
    isB: 'The request makes sense, but a rule of the domain says no. In the project: <code>DomainRuleViolation</code>.',
    cost: 'The first is a mistake of a programmer or of an import. The second is a normal answer that a user should read in words they know.',
    cases: [
      ['A time window that ends before it starts', 'isA', 'There is no moment at which it would be right.'],
      ['Close a case that has no evidence yet', 'isB', 'Tomorrow, with evidence, the same request is fine.'],
      ['Reject a hypothesis without giving a reason', 'isB', 'It is a rule of the investigation: a refusal without a reason can\u2019t be audited.']]
  },
  {
    id: 'business-technical', cat: 'rules', a: 'Business rule', b: 'Technical rule', pages: ['scattered-rules'],
    ask: 'Would the rule exist in a plant that works with paper?',
    isA: 'An expert can explain it, and may change it.',
    isB: 'It comes from our tools, and developers may change it.',
    cost: 'If both stand in the same method, a change of the database can break a rule of the business, and nobody notices.',
    cases: [
      ['\u201CRetry three times when the network fails\u201D', 'isB', 'On paper there is no network.'],
      ['\u201CNo cause is ruled out without a reason\u201D', 'isA', 'The auditor wants the reason, with or without a computer.'],
      ['\u201CA text has at most 80 characters\u201D, because the column is that long', 'isB', 'Ask first. If an expert gave the limit, it would be a business rule.']]
  },
  {
    id: 'now-later', cat: 'rules', a: 'Right at once', b: 'Right a moment later', pages: ['aggregate-size', 'read-models', 'eventual-consistency'],
    ask: 'What happens if it is broken for one minute?',
    isA: 'Immediate consistency: true in every saved state, inside one aggregate.',
    isB: 'Eventual consistency: between aggregates, after a delay that somebody has accepted.',
    cost: 'If everything must be right at once, everything ends up in one giant aggregate and people block each other.',
    cases: [
      ['A closed case has evidence', 'isA', 'There is no second in which it may be otherwise.'],
      ['The dashboard shows how many cases are open', 'isB', 'The number may be ten seconds old.'],
      ['A deadline starts after a case is closed', 'isB', 'If it begins a moment later, nobody is hurt.']]
  },
  {
    id: 'spec-invariant', cat: 'rules', a: 'Specification', b: 'Invariant', pages: ['specifications', 'invariants'],
    ask: 'If the answer is no, is something wrong?',
    isA: 'A question about an object: does it meet the condition?',
    isB: 'A condition for existing at all. The change is refused.',
    cost: 'If an invariant becomes a specification, somebody will forget to ask.',
    cases: [
      ['A case is neglected after 30 days without activity', 'isA', 'A neglected case is still a valid case.'],
      ['A verdict has a signature', 'isB', 'Without it, there is no verdict.'],
      ['Show all incidents that must be reported', 'isA', 'We are looking for some of them, and the others are fine.']]
  },
  {
    id: 'access-domain-permission', cat: 'rules', a: 'Access right', b: 'Rule about who may', pages: ['application-services'],
    ask: 'Would the rule also exist with paper and pen?',
    isA: 'Protects the software: who may use this function?',
    isB: 'Belongs to the business: who may make this decision?',
    cost: 'The four-eyes principle hides in a login filter, and the import goes around it.',
    cases: [
      ['Only engineers see the page for cases', 'isA', 'It is about a page.'],
      ['Nobody approves their own report', 'isB', 'Older than any computer.'],
      ['After 15 minutes you are logged out', 'isA', 'It protects an open screen.']]
  },
  {
    id: 'same-moment-think-time', cat: 'rules', a: 'Collision when saving', b: 'Outdated decision', pages: ['concurrency', 'agreements'],
    ask: 'Milliseconds between two programs, or minutes in front of a screen?',
    isA: 'Two requests load and save at the same moment. The database notices.',
    isB: 'A person decides based on an old picture. Only the version on the screen shows it.',
    cost: 'You add a concurrency token, feel safe, and still get verdicts that contradict the evidence.',
    cases: [
      ['Two servers save the same case within 5 ms', 'isA', 'The second one finds another version.'],
      ['Petros signs after lunch what he read before lunch', 'isB', 'The program loads the new version and is happy.']]
  },
  {
    id: 'revision-version', cat: 'rules', a: 'Revision of the terms', b: 'Version for saving', pages: ['agreements'],
    ask: 'Would you say this number to the person who has to agree?',
    isA: 'A word of the domain. It grows when the content changes that somebody can say yes to.',
    isB: 'A technical number or token. It changes with every save, so that no save overwrites another one.',
    cost: 'If you use one for both, a saved yes makes the other yes invalid. Or a changed price passes without a new question.',
    cases: [
      ['“I accept offer number 3”', 'isA', 'A person says it, and means a certain content.'],
      ['The column <code>RowVersion</code> in SQL Server', 'isB', 'It also changes when only a note was saved.'],
      ['The director signs, and the number grows by one', 'isB', 'The terms are the same as before, so their revision would not have moved.']]
  },
  {
    id: 'agreed-done', cat: 'rules', a: 'Agreed', b: 'Carried out', pages: ['agreements'],
    ask: 'Has everybody said yes, or has everybody got what was promised?',
    isA: 'The parties want the same. From now on there is a promise.',
    isB: 'The thing, the money or the work has really changed hands.',
    cost: 'With one state for both, your program says “sold” while the thing is no longer there, and there is no word for what happens then.',
    cases: [
      ['Both players have tapped “Accept”', 'isA', 'The sword is still in the inventory of the first one.'],
      ['The supplier confirms the order', 'isA', 'Forty pumps are promised. The storeroom is still empty.'],
      ['The keys of the house are handed over', 'isB', 'The contract was signed weeks ago.']]
  },
  {
    id: 'ecs-ddd-entity', cat: 'model', a: 'DDD entity', b: 'Entity in a game engine', pages: ['agreements'],
    ask: 'Does it know its rules, or is it a number to which data is attached?',
    isA: 'Something with an identity in the business, together with the rules about it.',
    isB: 'In an Entity Component System such as Unity’s: only an id. The data is in components, and the behavior is in systems.',
    cost: 'You bring rules into the part that must be fast, or you build the swaps of the players out of loose data that nobody protects.',
    cases: [
      ['An arrow with position and speed, one of 3,000', 'isB', 'A system moves all of them. No arrow decides anything.'],
      ['A swap between two players, with offers and acceptances', 'isA', 'It refuses a yes to old offers.'],
      ['“Everything in our game is an entity.”', 'isB', 'A sentence from the engine. It says nothing about the rules of your game.']]
  },
  {
    id: 'fake-mock', cat: 'rules', a: 'Fake', b: 'Mock', pages: ['testing'],
    ask: 'Does the test look at the result or at the calls?',
    isA: 'A simple version that really works.',
    isB: 'A stand-in that records how it was called.',
    cost: 'Tests with many mocks repeat the code. Each change makes them red, although no promise was broken.',
    cases: [
      ['<code>CasesInMemory</code> with a dictionary', 'isA', 'You can put in a case and find it again.'],
      ['<code>Verify(r => r.Save(), Times.Once())</code>', 'isB', 'It checks a call.']]
  },
  {
    id: 'characterization-spec', cat: 'rules', a: 'Characterization test', b: 'Specification test', pages: ['legacy', 'testing'],
    ask: 'Does it say how it is, or how it should be?',
    isA: 'Holds on to today\u2019s behavior, including the errors.',
    isB: 'Says what the experts want.',
    cost: 'An old error gets a green test and is taken for a rule.',
    cases: [
      ['<code>Known_bug_percent_wins_over_score</code>', 'isA', 'Everybody knows that it is wrong.'],
      ['<code>A_case_without_evidence_cannot_be_closed</code>', 'isB', 'Ioanna has said so.']]
  },
  /* ---------- things that happen ---------- */
  {
    id: 'command-event', cat: 'happens', a: 'Command', b: 'Domain event', pages: ['event-storming', 'domain-events', 'integration-events'],
    ask: 'Can somebody still say no?',
    isA: 'A request, in the imperative: <code>CloseCase</code>. It can be refused.',
    isB: 'A fact, in the past tense: <code>CaseClosed</code>. It can\u2019t be refused, only reacted to.',
    cost: 'An \u201Cevent\u201D that expects somebody to obey is a hidden command, and nobody knows who is responsible for it.',
    cases: [
      ['\u201CPlease close the case with this verdict.\u201D', 'isA', 'The case may refuse.'],
      ['\u201CThe hypothesis FT-7 was rejected.\u201D', 'isB', 'It has happened.'],
      ['<code>SendReportEvent</code>', 'isA', 'The name says event, but it tells somebody what to do.']]
  },
  {
    id: 'domain-integration-event', cat: 'happens', a: 'Domain event', b: 'Integration event', pages: ['domain-events', 'integration-events'],
    ask: 'Who listens: your own context, or somebody else\u2019s?',
    isA: 'For the inside. It uses the types of the model and can change whenever the model changes.',
    isB: 'For others. It is a contract with simple types, versions and only what others need.',
    cost: 'If you publish your domain events, every other team depends on the inside of your model.',
    cases: [
      ['It contains a <code>ConfidenceScore</code> and a list of <code>Hypothesis</code>', 'isA', 'These are types of the model. Nobody outside should need them.'],
      ['JSON with a case id, a component code and <code>"version": 2</code>', 'isB', 'It is a promise to others.'],
      ['The Compliance team asks you not to rename a field', 'isB', 'Others already depend on it.']]
  },
  {
    id: 'event-audit', cat: 'happens', a: 'Domain event', b: 'Audit entry', pages: ['domain-events', 'event-sourcing'],
    ask: 'Is it there so that something else can happen, or so that somebody can check later?',
    isA: 'Tells the system that something happened, so that others can react.',
    isB: 'Tells a person who did what and when. Nothing depends on it, and nobody may change it.',
    cost: 'If other code reads the audit trail to decide what to do, you can\u2019t change a sentence in it any more.',
    cases: [
      ['\u201C17:20:14 engineer-2210 closed RCA-1: FV-104\u201D', 'isB', 'It is written for a person who checks.'],
      ['<code>CaseClosed</code>, after which a compliance review starts', 'isA', 'Something else happens because of it.'],
      ['A refused attempt that a security officer wants to see', 'isB', 'Nothing changed in the domain, but somebody wants a record.']]
  },
  {
    id: 'storming-sourcing', cat: 'happens', a: 'Event storming', b: 'Event sourcing', pages: ['event-storming', 'event-sourcing'],
    ask: 'Is it something that people do, or a way to store data?',
    isA: 'A workshop: people put events on a wall to understand a domain.',
    isB: 'A way to store data: the events are saved, and the state is calculated from them.',
    cost: 'Teams avoid a useful workshop because they fear a difficult database, or choose the database because the workshop went well.',
    cases: [
      ['Ten people, a long wall, orange notes', 'isA', 'Nothing is stored except a photo.'],
      ['The balance is calculated from all deposits and withdrawals', 'isB', 'The events are the data.'],
      ['\u201CWe found a gap: nobody knows what happens without a verdict.\u201D', 'isA', 'Finding gaps is what the wall is for.']]
  },
  {
    id: 'policy-invariant', cat: 'happens', a: 'Policy', b: 'Invariant', pages: ['invariants', 'event-storming', 'specifications', 'domain-events', 'process-manager'],
    ask: 'Is it a reaction after something happened, or a condition that always holds?',
    isA: '\u201CWhenever this happens, do that.\u201D The next step may come a little later.',
    isB: '\u201CThis is never otherwise.\u201D It is true in every saved state.',
    cost: 'If you treat a reaction as an invariant, you squeeze two aggregates into one transaction for no reason.',
    cases: [
      ['Whenever a case is closed, the deadline for the report starts', 'isA', 'The case is already closed and stays closed, even if the deadline comes a second later.'],
      ['A closed case has a verdict', 'isB', 'There is no moment in which it may be different.'],
      ['Whenever ten alarms come in ten minutes, a flood is declared', 'isA', 'A reaction to events.']]
  },
  {
    id: 'ddd-csharp-event', cat: 'happens', a: 'Domain event', b: 'C# event', pages: ['domain-events'],
    ask: 'Is it a fact in the domain, or a mechanism of the language?',
    isA: 'An object that says what happened. It is collected, and told after the save.',
    isB: 'A list of methods that are called immediately, while the change is still going on.',
    cost: 'With the keyword <code>event</code>, listeners hear of changes that are never saved.',
    cases: [
      ['<code>public event EventHandler? Closed;</code>', 'isB', 'It calls the subscribers at once.'],
      ['<code>record CaseClosed(string CaseId, Verdict Verdict)</code>', 'isA', 'A fact made of values.'],
      ['A button reports that it was clicked', 'isB', 'For user interfaces, the mechanism is exactly right.']]
  },
  {
    id: 'outbox-inbox', cat: 'happens', a: 'Outbox', b: 'Inbox', pages: ['outbox', 'inbox'],
    ask: 'Which side are you on?',
    isA: 'At the sender: nothing gets lost.',
    isB: 'At the receiver: nothing has an effect twice.',
    cost: 'With only one of them, messages are lost or work twice.',
    cases: [
      ['A row that is saved with the change and waits to be sent', 'isA', 'Sending can be repeated.'],
      ['A list of ids that were already handled', 'isB', 'Repetitions are recognized.']]
  },
  {
    id: 'delivered-effect', cat: 'happens', a: 'Delivered once', b: 'Effect once', pages: ['outbox', 'inbox', 'context-to-service'],
    ask: 'Do you count the messages, or what they cause?',
    isA: 'The message travels exactly one time. A network that can fail can\u2019t promise it.',
    isB: 'It may arrive several times, but only the first one changes something.',
    cost: 'You buy \u201Cexactly once\u201D, leave out the inbox, and get double bookings on the day of the outage.',
    cases: [
      ['The relay sends again after a power cut, and the inbox recognizes the id', 'isB', 'Two deliveries, one report.'],
      ['\u201COur network never loses an answer\u201D', 'isA', 'That would have to be true for this promise.']]
  },
  {
    id: 'rollback-compensation', cat: 'happens', a: 'Rollback', b: 'Compensation', pages: ['eventual-consistency', 'process-manager'],
    ask: 'Has anybody else seen it?',
    isA: 'As if it had never been there.',
    isB: 'Something new corrects what has happened, and both stay visible.',
    cost: 'Somebody deletes a row, and others go on working with what it once said.',
    cases: [
      ['Saving fails, and nothing is committed', 'isA', 'Nobody has seen it.'],
      ['A wrong booking is booked back', 'isB', 'Both lines are in the statement.']]
  },
  {
    id: 'policy-process', cat: 'happens', a: 'Policy', b: 'Process manager', pages: ['process-manager'],
    ask: 'Does it need a memory?',
    isA: 'Whenever this happens, do that.',
    isB: 'Follows one case over time and knows what has already happened.',
    cost: 'A deadline hides in an event handler and is forgotten at the next restart.',
    cases: [
      ['Whenever a flood is detected, open a case', 'isA', 'One sentence.'],
      ['Remind once if there is no cause after 72 hours', 'isB', 'It has to know the beginning, and whether it has already reminded.']]
  },
  {
    id: 'choreography-orchestration', cat: 'happens', a: 'Choreography', b: 'Orchestration', pages: ['process-manager'],
    ask: 'Can you point to the place that knows the whole way?',
    isA: 'Everybody reacts to their neighbor.',
    isB: 'One place knows the steps.',
    cost: 'With ten steps danced freely, nobody can say where an order is right now.',
    cases: [
      ['Compliance reacts to \u201Ccause established\u201D', 'isA', 'Nobody has told it to.'],
      ['A process books the flight, then the hotel, and cancels if necessary', 'isB', 'It leads the way.']]
  },
  {
    id: 'stale-wrong', cat: 'happens', a: 'Old', b: 'Wrong', pages: ['eventual-consistency'],
    ask: 'Was it ever true?',
    isA: 'It was true a moment ago.',
    isB: 'It was never true.',
    cost: 'If the age isn\u2019t shown, old looks exactly like current, and that is what makes it wrong.',
    cases: [
      ['\u201C12 open cases (as of 17:08)\u201D', 'isA', 'Honest, even at 17:09.'],
      ['0 bar, because the sensor gave no answer', 'isB', 'This pressure never existed.']]
  },
  {
    id: 'decide-apply', cat: 'happens', a: 'Decide', b: 'Apply', pages: ['event-sourcing'],
    ask: 'May it still be refused?',
    isA: 'Checks the rules and creates an event.',
    isB: 'Changes the state according to an event. It never refuses.',
    cost: 'A new rule in the wrong place, and old cases can\u2019t be loaded any more.',
    cases: [
      ['<code>Sign(cause, by, at)</code> refuses without evidence', 'isA', 'Nothing has happened yet.'],
      ['Loading a case from its events', 'isB', 'All of it happened long ago.']]
  },
  {
    id: 'event-sourcing-messaging', cat: 'happens', a: 'Event sourcing', b: 'Sending events', pages: ['event-sourcing', 'integration-events'],
    ask: 'Remember, or tell?',
    isA: 'The events are the storage of one aggregate.',
    isB: 'The events are messages for others.',
    cost: 'Others read your inner history, and you can never change it again.',
    cases: [
      ['The balance is calculated from all bookings', 'isA', 'For ourselves.'],
      ['<code>CauseEstablishedV1</code> goes to Compliance', 'isB', 'For others, in agreed words.']]
  },
  /* ---------- NEXUS-1 ---------- */
  {
    id: 'cause-symptom', cat: 'nexus', a: 'Root cause', b: 'Symptom', pages: ['two-truths', 'domain-services'],
    ask: 'If you repaired only this, would the rest still have happened?',
    isA: 'Where the chain started. In our incident: the valve FV-104.',
    isB: 'Something that went wrong because of it, even if it is louder, more damaged or first on the list.',
    cost: 'Alarms arrive when a value crosses a limit, not when the fault begins. If you repair the loudest alarm, you wait for the next incident.',
    cases: [
      ['The bearing of a pump that alarms twice and runs hot, because the valve before it is slow', 'isB', 'It is the most visible part, and it sits further down the chain.'],
      ['A valve that reacts too slowly, with one low-priority warning after three minutes', 'isA', 'Quiet and late, but everything else follows from it.'],
      ['The first alarm on the list', 'isB', 'In this incident it was an oscillation near the end of the chain. The order of the alarms is not the order of the causes.']]
  },
  {
    id: 'hypothesis-verdict', cat: 'nexus', a: 'Hypothesis', b: 'Verdict', pages: ['root-cause-case'],
    ask: 'Has a person taken responsibility for it?',
    isA: 'A possible cause with a score. There can be many, and they can change.',
    isB: 'The conclusion that somebody signed. There is one, and it doesn\u2019t change.',
    cost: 'If the best score counts as a verdict, a program has decided and nobody is responsible.',
    cases: [
      ['FV-104, 66%, best in the ranking', 'isA', 'It leads, but nobody has signed it.'],
      ['\u201CFV-104, signed by engineer-2210 at 17:20\u201D', 'isB', 'A person stands behind it.'],
      ['A score of 100%', 'isA', 'No score is high enough to sign itself.']]
  },
  {
    id: 'score-probability', cat: 'nexus', a: 'Confidence score', b: 'Probability', pages: ['value-objects'],
    ask: 'Has anybody checked how often 66% turns out to be right?',
    isA: 'A number that puts the candidates in order. In NEXUS-1 it is illustrative and only good for ranking.',
    isB: 'A promise about reality: of 100 cases with 66%, about 66 are like that.',
    cost: 'Both are numbers from 0 to 1, so they fit in the same variable. A reader who takes a ranking for a probability trusts it too much.',
    cases: [
      ['Weights that somebody chose for a graph', 'isA', 'They give an order. Nobody has measured them.'],
      ['A forecast that was compared with the results of 500 past cases and corrected', 'isB', 'This work is called calibration.'],
      ['\u201C0.66 is higher than 0.07, so look at the valve first.\u201D', 'isA', 'That is exactly what a ranking is good for.']]
  },
  {
    id: 'recommendation-command', cat: 'nexus', a: 'Recommendation', b: 'Command', pages: ['application-services'],
    ask: 'Does something happen if no person agrees?',
    isA: 'Advice. A person reads it and decides.',
    isB: 'A request to act that goes to the part that will act.',
    cost: 'If both have the same type, one forgotten check is enough for advice to be carried out.',
    cases: [
      ['\u201CLowering the power by 5% would help.\u201D', 'isA', 'Nothing happens until an operator decides.'],
      ['The operator presses <b>Approve</b>', 'isB', 'Now somebody has asked for the action.'],
      ['The output of a learning program', 'isA', 'It may be good advice. In NEXUS-1 it always stays advice.']]
  },
  {
    id: 'first-alarm-cause', cat: 'nexus', a: 'First alarm', b: 'Root cause', pages: ['domain-events', 'domain-services'],
    ask: 'Is it about the order of messages, or about what led to what?',
    isA: 'The signal that crossed its limit first.',
    isB: 'Where the chain begins. It may raise its alarm late, or never.',
    cost: 'Hours are lost on the wrong pump because it was at the top of the list.',
    cases: [
      ['The vibration of RCP-1B at 17:07:58', 'isA', 'It tells us only that this limit was reached first.'],
      ['The valve FV-104 reacted too slowly and gave only one quiet warning, three minutes later', 'isB', 'A cause can be quiet and late.'],
      ['The top line of the alarm list', 'isA', 'A sorted list knows times, not reasons.']]
  },

  /* ---------- the words of a bank ---------- */
  {
    id: 'balance-available', cat: 'bank', a: 'Balance', b: 'Available', pages: ['bank-2'],
    ask: 'Is it about the money in the account, or about what the customer may spend now?',
    isA: 'What has come in minus what has gone out. Reserved money is still part of it.',
    isB: 'The balance plus the overdraft minus everything that is reserved.',
    cost: 'A customer sees \u201C100 euros\u201D, spends them, and gets a letter because 80 were already promised to a hotel.',
    cases: [
      ['The number on last month\u2019s statement', 'isA', 'It shows what has been booked. Holds don\u2019t appear on it.'],
      ['The number that decides whether the card works in a shop', 'isB', 'The shop wants to know if this amount can be spent, and nothing else.'],
      ['It falls at once when a hotel reserves 80 euros', 'isB', 'No money has moved, so the balance stays the same.']]
  },
  {
    id: 'hold-withdrawal', cat: 'bank', a: 'Hold', b: 'Withdrawal', pages: ['bank-2', 'bank-3'],
    ask: 'Has money left the account, or has somebody only got a promise?',
    isA: 'A promise. The money stays in the account but can\u2019t be spent twice. It ends by being settled or released.',
    isB: 'A movement. The balance falls, and the books get an entry.',
    cost: 'If a hold is written as a withdrawal, the statement shows movements that never happened, and others that correct them.',
    cases: [
      ['A petrol station reserves 100 euros before you fill up', 'isA', 'Nobody knows the final amount yet.'],
      ['It has an entry in the books', 'isB', 'The ledger knows only movements.'],
      ['It is released, and the statement shows nothing', 'isA', 'Nothing was taken, so nothing has to come back.']]
  },
  {
    id: 'release-refund', cat: 'bank', a: 'Release', b: 'Refund', pages: ['bank-2', 'bank-4'],
    ask: 'Did the money ever leave?',
    isA: 'Ends a promise. The money was here all the time and is free again.',
    isB: 'A new movement in the other direction. Both stay visible.',
    cost: 'A refund for a payment that never left creates money. A release for one that has arrived hides a loss.',
    cases: [
      ['The other bank refuses the payment', 'isA', 'It was only reserved.'],
      ['The hotel charged a night too much last week and pays it back', 'isB', 'The money was gone. Now other money comes.'],
      ['A fee was wrong and has already been booked', 'isB', 'The mistake and its correction are two movements.']]
  },
  {
    id: 'customer-ledger-account', cat: 'bank', a: 'Customer account', b: 'Ledger account', pages: ['bank-3'],
    ask: 'Could you block it because somebody lost a card?',
    isA: 'An agreement with a customer. It has an owner, an overdraft and a life.',
    isB: 'A line in the books of the bank, such as \u201CCash\u201D or \u201CFees\u201D. It belongs to no customer.',
    cost: 'One class for both has forty fields, of which half are always empty, and allows an overdraft for \u201CFees\u201D.',
    cases: [
      ['It is opened by Anna in the app', 'isA', 'Customers don\u2019t open lines in the books.'],
      ['It answers the question how much we have earned in fees', 'isB', 'That is a question of the bank about itself.'],
      ['There are thousands of them, and each one can be closed', 'isA', 'The chart of accounts is short and rarely changes.']]
  },
  {
    id: 'no-answer-refusal', cat: 'bank', a: 'No answer', b: 'Refusal', pages: ['bank-4'],
    ask: 'Has somebody said no, or has nobody said anything?',
    isA: 'We don\u2019t know what happened. The payment may have arrived. The money stays reserved, and we ask again.',
    isB: 'A clear no. The payment has ended, and the money is free again.',
    cost: 'If silence counts as a no, the customer pays a second time, and both payments arrive.',
    cases: [
      ['Our call to the network runs into a timeout', 'isA', 'The answer is missing. The work may have been done.'],
      ['The network reports that the other bank was too slow and the payment was stopped', 'isB', 'There is the word timeout in it, but it is an answer, and it says no.'],
      ['A status arrives that our program doesn\u2019t know', 'isA', 'What we don\u2019t understand is neither yes nor no.']]
  },
  {
    id: 'same-request-same-content', cat: 'bank', a: 'The same request again', b: 'A new request that looks the same', pages: ['bank-5'],
    ask: 'Does it carry the same id?',
    isA: 'One wish that arrives twice, because the first answer got lost. It must have one effect.',
    isB: 'Two wishes with the same content. Both must have an effect.',
    cost: 'If you compare the content, the second coffee isn\u2019t paid. If you compare nothing, the rent is paid twice.',
    cases: [
      ['The app sends payment P-17 once more after a tunnel', 'isA', 'The id was chosen before the first attempt.'],
      ['Two coffees for 3.20 euros at the same bar within a minute', 'isB', 'Two purchases, two ids.'],
      ['The same receiver and the same amount every month', 'isB', 'That is what a rent looks like.']]
  }
];
