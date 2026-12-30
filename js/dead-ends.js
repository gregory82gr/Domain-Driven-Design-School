/* Hidden questions: what learners may think and rarely say aloud, and how a chain of reasonable thoughts ends in a dead end.
   They come from our own reasoning about where an explanation of DDD leaves a gap. They are not observations of real students: keep saying so.
   An entry is { id, page, group, q, steps, turn, end, missing, way, ask }. steps are the thoughts in order; steps[turn] is the first one that needs
   knowledge that is missing. The thoughts before it must be right, and the ones after it must follow from it. Shown on #/hidden-questions and in the lesson `page`. */
window.DDD = window.DDD || {};
(function () {
  DDD.deadEndGroups = [
    ['begin', 'About me, and how to begin'],
    ['meaning', 'About meanings and people'],
    ['rules', 'About rules and objects'],
    ['world', 'About databases, time and complexity']
  ];

  DDD.deadEnds = [
    { id: 'only-me', page: 'how-we-got-here', group: 'begin',
      q: 'Everybody seems to understand this. Is it only me?',
      steps: ['When I read an example, it is clear to me.', 'When I open my own code, nothing fits the example.', 'Whoever has understood an idea can use it at once.', 'So I haven’t understood it, and the others have.'], turn: 2,
      end: 'You read a third book instead of trying, or you say nothing when others use the words.',
      missing: 'To recognize a solution and to find one are two different skills. An example in a book is the last version: you don’t see the five bad ones before it. That is true for this school as well.',
      way: '<p>Take one rule from your work that you could explain to a friend. Write it down badly, in one class. Then improve only one thing. The second skill grows from this, and not from more reading.</p>',
      ask: 'Which rule of my work can I explain without using a computer word?' },
    { id: 'first-class', page: 'model-driven-design', group: 'begin',
      q: 'I know all the building blocks. Why can’t I write the first class?',
      steps: ['A model consists of entities, value objects and aggregates.', 'So the first step is to look for entities in my system.', 'I go through the nouns, or the tables.', 'Each of them becomes a class.'], turn: 1,
      end: 'You have twenty classes with properties and no behavior. They look like your tables, and you don’t know what DDD has added.',
      missing: 'Building blocks are answers. You need a question first, and the question is a <b>rule</b>, not a noun.',
      way: '<p>Look for a sentence with “must”, “may not” or “only if”. Write it as a test. Then ask: which object could refuse this? Now you know what you need the class for, and often also its name.</p>',
      ask: 'What should be impossible in my system, and is possible today?' },
    { id: 'is-it-right', page: 'supple-design', group: 'begin',
      q: 'How do I know that my model is right?',
      steps: ['There are better and worse models.', 'An experienced person sees the difference quickly.', 'So there is one right model for my case, and I have to find it.', 'As long as I am not sure, I’d better not begin.'], turn: 2,
      end: 'You compare your classes with examples from the internet, change them back and forth, and never feel finished.',
      missing: 'A model isn’t right in itself. It is good <b>for something</b>: for the rules that you have and the changes that really come.',
      way: '<p>Replace “Is it right?” with three questions that you can check:</p><ul><li>Can an expert read the names in a test and correct you?</li><li>Can code from outside break the rule?</li><li>How many places did the last change touch?</li></ul><p>If the answers are good enough, go on. The next change will teach you more than another week of thinking.</p>',
      ask: 'Which change would show me that this model is bad?' },
    { id: 'clean-already', page: 'ood-and-ddd', group: 'begin',
      q: 'My code is clean and well tested. What could DDD still give me?',
      steps: ['My classes are small, hide their data and have tests.', 'Good tests show that the code does what I meant.', 'So the code does what the business means.', 'DDD could only give me new names for it.'], turn: 2,
      end: 'You improve the form of classes that nobody has compared with the business. The next complaint sounds like a bug, and you can’t find one.',
      missing: 'Between “what I meant” and “what the business means” there is a conversation. Tests can’t replace it, because you write them with the same idea in your head as the code.',
      way: '<p>Take the test with the most important rule and read it aloud to somebody from the business, only the names and the numbers. If they nod, you have lost five minutes. If they say “it depends”, you have found the place where DDD begins.</p>',
      ask: 'Which of my class names has nobody from the business ever heard?' },
    { id: 'no-expert', page: 'not-a-luxury', group: 'begin',
      q: 'We have no domain expert. Can I do DDD at all?',
      steps: ['DDD needs people who know the domain.', 'A domain expert is somebody with this role or title.', 'Nobody in our company has it.', 'Then I decide myself what the words mean.'], turn: 1,
      end: 'Your guesses are in the code, and they look exactly like facts. Nobody can see the difference, and after a year neither can you.',
      missing: 'It isn’t a title. An expert is whoever <b>notices when it is wrong</b>: the colleague in accounting who corrects the numbers by hand, the one in support who knows all the exceptions.',
      way: '<p>Ask who gets the call when something goes wrong. Ask to see their private spreadsheet, because the missing rules are often in there. And when you do have to guess, write the guess down as a question, with a date.</p>',
      ask: 'Who repairs by hand what our program gets wrong?' },

    { id: 'real-customer', page: 'bounded-contexts', group: 'meaning',
      q: 'The customer exists in three contexts. Which one is the real one?',
      steps: ['Anna is one person.', 'Sales, support and accounting all speak of Anna.', 'One thing in the world should be one class in the program.', 'So the three must share one class Customer.'], turn: 2,
      end: 'The class has 60 fields. Each team needs eight of them and is afraid of the other 52.',
      missing: 'The real Anna isn’t in the program at all. Each class is a <b>description</b> for a purpose. A passport and a medical file describe the same person, and nobody wants to merge them.',
      way: '<p>Let each context describe only what it needs, and let all of them use the same id. Then decide for each fact who owns it: the address here, the credit limit there. What has to be one is the <b>owner of a fact</b>, not the class.</p>',
      ask: 'Which questions does this context ask about her?' },
    { id: 'who-is-right', page: 'ubiquitous-language', group: 'meaning',
      q: 'Two experts contradict each other. Who is right?',
      steps: ['We need one clear language.', 'Two experts explain “closed” in two ways.', 'If they contradict each other, one of them must be wrong.', 'So somebody has to decide which one wins.'], turn: 2,
      end: 'The boss decides. The loser keeps the old meaning, silently, and enters the data accordingly.',
      missing: 'A contradiction is often a discovery. Perhaps you are standing on the border between <b>two contexts</b>. Or the rule has a case that nobody has mentioned yet.',
      way: '<p>Don’t ask about the word. Put the same concrete case in front of both: “This one, from last Tuesday. Is it closed? What do you do next?” If they do different work with it, you have two meanings, and both may stay.</p>',
      ask: 'What does each of them do next, once it is “closed”?' },
    { id: 'who-am-i', page: 'vague-request', group: 'meaning',
      q: 'The client wants microservices and pays for them. Who am I to say no?',
      steps: ['The client pays, so the client decides.', 'The client has said “microservices”.', 'So microservices are what the client wants.', 'If I question that, I am disrespectful, or I lose the job.'], turn: 2,
      end: 'You build nine services for 114 bookings a day. In summer the client asks why everything takes so long and costs so much, and that question is for you.',
      missing: 'People often ask for a <b>solution</b> when they have a <b>worry</b>. The client decides about goals, money and risks. For the way there, they have come to you.',
      way: '<p>You don’t have to say no. Ask: “What would you like about it?” Then answer the worry, and show the price of both ways in euros and weeks. If the client still wants it, it is an informed decision, and you write it down.</p>',
      ask: 'What is the client afraid of when they use this word?' },
    { id: 'alone', page: 'context-relationships', group: 'meaning',
      q: 'I work alone. Aren’t contexts something for large teams?',
      steps: ['Relationships between contexts are often relationships between teams.', 'I am the only developer.', 'So I don’t have to negotiate with another team.', 'Without teams, there are no borders of meaning either.', 'So one model is enough for everything.'], turn: 3,
      end: 'After a year you no longer know which of the three meanings of “order” a method expects. You have become your own foreign team.',
      missing: 'A border follows the <b>meaning</b>. Teams are a frequent reason to notice it, and not the reason why it exists.',
      way: '<p>Keep it light: one program, a folder or a project for each meaning, and no shared classes except ids. You don’t need negotiations with yourself. You need the names to stay apart.</p>',
      ask: 'Is there a word for which I need an adjective to know which one I mean?' },
    { id: 'whole-map', page: 'context-map', group: 'meaning',
      q: 'Must the whole map be finished before I write the first line?',
      steps: ['Wrong borders are expensive.', 'So the borders deserve careful thought.', 'If I think long enough, I can know them in advance.', 'So we continue with workshops until the map is complete.'], turn: 2,
      end: 'After four months there is a beautiful map and no program. The first week of real work shows that two borders are wrong.',
      missing: 'You learn a part of the domain only by building. And a border is expensive to move only when a <b>network</b> or another team already stands on it. Inside one program, it is a matter of days.',
      way: '<p>Draw a rough map in a few days. Build one use case that crosses a border, in one program. Set a date on which you look at the map again.</p>',
      ask: 'Which border am I least sure about, and what is the cheapest way to test it?' },

    { id: 'unique-name', page: 'domain-services', group: 'rules',
      q: 'The model mustn’t know the database. How can it know that a name is already taken?',
      steps: ['Rules belong in the model.', '“Each name only once” is a rule.', 'An object can refuse what breaks its own rules.', 'So a single object can keep this rule as well.', 'For that, it needs access to all the others, and with it to the database.'], turn: 3,
      end: 'Either the entity calls a repository and can’t be tested alone, or you give up and believe that DDD doesn’t work in practice.',
      missing: 'An aggregate can only guard what is <b>inside</b> it. This rule is about the <b>whole set</b>, and no single member can see the set.',
      way: '<p>Let somebody ask who can see the set. The model describes the question as an interface, such as <code>INames.IsTaken(name)</code>. The use case, or a domain service, asks it and says no in a friendly way. And a <b>unique index</b> in the database catches the rare case of two people at the same moment. You need both: the first explains, the second guarantees.</p>',
      ask: 'Is this rule about one thing, or about all of them together?' },
    { id: 'foreign-data', page: 'aggregate-roots', group: 'rules',
      q: 'My rule needs data from another aggregate. Do I load it inside?',
      steps: ['The aggregate keeps its rules.', 'This rule needs the limit of the customer.', 'What a rule needs must belong to the aggregate.', 'So the order holds the customer, and the customer holds the account.'], turn: 2,
      end: 'To load one order you load half of the database, and two people who work on different things block each other.',
      missing: 'To <b>use</b> a value and to <b>own</b> it are different things. A judge needs the statement of a witness, but the witness doesn’t move into the court.',
      way: '<p>Pass the value to the method: <code>order.Confirm(creditLimit)</code>. The rule stays in the order, and the use case fetches the value. Then ask the real question: may this value be a minute old? If it really may not, you have found a border that is worth discussing.</p>',
      ask: 'Does this object have to know the value for its whole life, or only at this moment?' },
    { id: 'one-for-all', page: 'agreements', group: 'rules',
      q: 'Four of our programs do nearly the same. Why not one model for all?',
      steps: ['Four programs have an offer, a change and a yes.', 'What looks the same is the same.', 'So one common model saves work.', 'Where they differ, I add a setting.'], turn: 1,
      end: 'After two years, the common model has thirty settings. A change for one program has to be tested with all four, and no expert understands it any more.',
      missing: 'Programs can have the same <b>shape</b> and different <b>reasons to change</b>. The shape is visible in the code. The reasons are only known to the people who use it.',
      way: '<p>Write the next two programs separately, and lay them side by side. Share what has no meaning in the domain, such as sending a reminder. For everything else ask: “If purchasing changes this rule, should it change in the game as well?” If the answer is no, let them be two.</p>',
      ask: 'Who would have to agree if this common part changed?' },
    { id: 'no-rules', page: 'when-ddd', group: 'rules',
      q: 'My classes have hardly any rules. Am I doing it wrong?',
      steps: ['My classes only have data.', 'A class without behavior is always a mistake.', 'So something is missing in my classes.', 'I invent methods for them.'], turn: 1,
      end: 'You write <code>ChangeName()</code> instead of a setter, and an event that nobody needs. There is more code, and it says no more than before.',
      missing: 'There are two very different reasons. Perhaps there <b>are</b> no rules, and then simple code is right. Or the rules exist <b>somewhere else</b>: in the screen, in a procedure, in somebody’s head.',
      way: '<p>Ask a user: “What do you check before you press this button?” If the answer is “nothing”, keep it simple and be glad. If they begin to tell you a story, you have found your model.</p>',
      ask: 'Where do the rules of this part live today?' },

    { id: 'database-has-it', page: 'ef-core', group: 'world',
      q: 'The database already describes everything. Why say it again in code?',
      steps: ['Our database is well designed.', 'It has keys, types and constraints.', 'So it refuses a part of the wrong data by itself.', 'Whoever knows the tables knows the business.', 'So the classes should simply mirror the tables.'], turn: 3,
      end: 'The question “why was this refused?” has no place where it could be answered. The rules gather in procedures, triggers and screens.',
      missing: 'Tables show <b>states</b>: what is there. They hardly show <b>decisions</b>: who may do what, when, and why not. The business lives in the decisions.',
      way: '<p>Keep the good database. Choose one status column and ask: which changes of this column are allowed, and who may make them? Write exactly this into a class. You haven’t repeated the table. You have written down what it can’t say.</p>',
      ask: 'Which sentence about our business can’t I find in any table?' },
    { id: 'immediately', page: 'eventual-consistency', group: 'world',
      q: 'They said “immediately”. Doesn’t it have to be one transaction?',
      steps: ['The business says: when the case is closed, the report must be there immediately.', '“Immediately” means in the same transaction.', 'So both have to be saved together.', 'The simplest way is to put both into one aggregate.'], turn: 1,
      end: 'Closing a case now fails when the report has a problem. Nobody in the business wanted that.',
      missing: 'People say “immediately” and mean “before I need it”. For a person that may be a minute. A transaction promises something else: <b>both or neither</b>.',
      way: '<p>Ask two questions. “What happens if it comes ten seconds later?” And: “If the report fails, should the case stay open?” Only if the second answer is yes, the two belong together. Otherwise, an event is the more honest translation.</p>',
      ask: 'If the second thing fails, should the first one be undone?' },
    { id: 'still-complicated', page: 'distillation', group: 'world',
      q: 'We did everything by the book, and it is still complicated. Has DDD failed?',
      steps: ['DDD is made for complex software.', 'We have used its patterns for a year.', 'Many rules now have a name and a place.', 'After all this work, the software should be simple.', 'It isn’t, so we need more patterns, or a different method.'], turn: 3,
      end: 'You add one more layer, or you throw everything away. In both cases, the thirty rules of the business are still thirty.',
      missing: 'DDD doesn’t remove the complexity of the business. It gives each part of it <b>one place and one name</b>. What you can remove is the complexity that you have added yourself.',
      way: '<p>Go through your patterns and ask for each one: if I delete this, which rule is no longer protected? If there is no answer, delete it. If there is one, the complexity belongs to the business, and you have found where it lives.</p>',
      ask: 'Is this difficult because the business is difficult, or because of us?' }
  ];

  const h = (...a) => DDD.h(...a);
  DDD.deadEndFigure = () => {
    const { T, box, arrow, path } = DDD.fig;
    return {
      w: 480, h: 250, title: 'How a good thought gets lost',
      svg: box('', 14, 24, 100, 48, 'c-amber', 'a question') + arrow(114, 48, 142, 48) + box('', 146, 24, 100, 48, 'c-green', 'a thought', 'right') + arrow(246, 48, 274, 48) + box('', 278, 24, 100, 48, 'c-amber', 'a thought', 'sounds right') +
        path('M378,48 C440,50 440,84 440,108') + box('', 372, 112, 98, 48, 'c-rose', 'dead end') +
        arrow(328, 72, 328, 172, { dash: 1 }) + T(318, 128, 'the missing piece', { a: 'end', cls: 'fsm' }) + box('', 238, 176, 180, 50, 'c-green', 'the way out'),
      caption: 'The turn is rarely the last thought. It is an earlier one that sounded so natural that nobody checked it.'
    };
  };

  /* One hidden question: the reader looks for the thought at which the path leaves the road. The answer opens after a choice or on request. */
  DDD.deadEndCard = (d, inLesson) => {
    const out = h('p', { class: 'emb-out', 'aria-live': 'polite' }), answer = h('div', { class: 'dead-answer', hidden: true });
    const steps = d.steps.map((text, i) => h('button', { type: 'button', class: 'dead-step', onclick: () => pick(i) }, h('span', { class: 'dead-n', 'aria-hidden': 'true' }, String(i + 1)), h('span', null, text)));
    answer.innerHTML = `<p><b>Where it ends:</b> ${d.end}</p><p><b>The missing piece:</b> ${d.missing}</p><h4>The way out</h4>${d.way}<p class="dead-ask"><b>A question to take with you:</b> ${d.ask}</p>`;
    const show = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => open('This is the turn: thought ' + (d.turn + 1) + '.') }, 'Show me');
    function open(text) {
      steps.forEach((b, i) => { b.classList.remove('miss'); b.classList.add(i < d.turn ? 'right' : i === d.turn ? 'turn' : 'after'); });
      out.textContent = text; answer.hidden = false; show.hidden = true;
    }
    function pick(i) {
      if (!answer.hidden) return;
      if (i === d.turn) return open('Yes. Until here everything was right. This thought sounds natural, and it isn’t true.');
      steps[i].classList.add('miss');
      out.textContent = i < d.turn ? 'No, this one is right. The path is still on the road here.' : 'This only follows from an earlier thought. Look further up.';
    }
    return h('section', { class: 'panel prose dead-end', id: 'hidden-' + d.id },
      h('h2', null, inLesson ? 'A hidden question: ' + d.q : d.q),
      h('p', { class: 'muted small' }, 'Each thought leads to the next one. At which one does the path leave the road?'),
      h('div', { class: 'dead-steps', role: 'group', 'aria-label': 'The thoughts, in order' }, ...steps), out, h('div', { class: 'btn-row' }, show), answer);
  };
  DDD.deadEndFor = page => { const d = DDD.deadEnds.find(x => x.page === page); return d ? DDD.deadEndCard(d, true) : null; };
})();
