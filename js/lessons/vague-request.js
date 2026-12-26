/* Lesson: From a vague wish to a proposal. A client says two sentences and the word "microservices". The invented client is Leonidas,
   with three hotels and two rented airplanes. The lesson follows the order of thought, and the loops back when he changes his mind. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget, story } = DDD.lessonKit;
  const { box, arrow, path, T } = DDD.fig;

  W.vrSentence = () => W.sides({
    start: 'Seven things that a team wrote down after the call. Which ones has Leonidas really said?',
    all: 'He gave us two facts and two guesses. The other three came from us.',
    sides: [['fact', 'He said it', 'a fact'], ['guess', 'His guess at a solution', 'his guess'], ['ours', 'We added it', 'added by us']],
    items: [
      ['Somebody wants to fly with an airplane', '', 'fact', 'It is in the sentence.'],
      ['Passengers choose a seat, such as 4C', '', 'ours', 'We know this from our own flights. He hasn’t said it.'],
      ['The system consists of microservices', '', 'guess', 'He names a solution. We don’t know yet which worry is behind it.'],
      ['The airplanes are his', '', 'ours', 'We haven’t asked. The answer will change everything.'],
      ['It should be like the big airlines', '', 'guess', 'A comparison. Does he mean the look, the size, or the trust?'],
      ['Passengers pay online by card', '', 'ours', 'Very likely, and still invented by us.'],
      ['He wants to spend money on this', '', 'fact', 'He called us. So something must be worth it to him. What?']]
  });

  const STEPS = [
    ['reason', '1 Reason', 'Why do they want it? What hurts?', 'c-neutral'],
    ['reality', '2 Reality', 'What happens today, from beginning to end?', 'c-neutral'],
    ['words', '3 Words', 'What does each word mean, and for whom?', 'c-violet'],
    ['value', '4 Value', 'Which part makes the difference?', 'c-violet'],
    ['build', '5 Build or buy', 'What do we have to build at all?', 'c-neutral'],
    ['rules', '6 Rules', 'What must never happen?', 'c-green'],
    ['shape', '7 Shape', 'One program or several?', 'c-blue'],
    ['proposal', '8 Proposal', 'What do we do first, and what is still open?', 'c-neutral']
  ];
  const ORDER = {
    w: 480, h: 446, title: 'Eight questions, and many ways back',
    svg: STEPS.map(([k, name, q, c], i) => box(k, 20, 12 + i * 53, 350, 43, c, name, q)).join('') +
      path('M370,192 C420,192 420,87 374,87') + path('M370,298 C440,298 440,145 374,145') + path('M370,404 C476,404 476,34 374,34') +
      T(424, 432, 'ways back', { cls: 'fsm' }),
    parts: {
      reason: ['1 Reason', '<b>Not DDD.</b> Every good consultant asks this. It comes first, because the answer can be: “You don’t need a program.” That answer is cheapest on the first day.'],
      reality: ['2 Reality', '<b>Shared.</b> People analyzed work long before DDD. Evans calls his way of doing it <em>knowledge crunching</em>: talk, model, try out, correct. It comes before the words, because people explain a word best while they tell what happened.'],
      words: ['3 Words', '<b>DDD:</b> ubiquitous language and bounded contexts. You need the story first. If you ask for definitions without one, you get “a booking is a booking”.'],
      value: ['4 Value', '<b>DDD:</b> core, supporting and generic subdomains. You can only see the core after you have heard what goes wrong and what each word stands for.'],
      build: ['5 Build or buy', '<b>An old question, not from DDD.</b> But DDD gives you a measure for it: Evans recommends considering finished products for generic subdomains. Ask it twice: quickly after step 1, and properly here.'],
      rules: ['6 Rules', '<b>DDD:</b> invariants and aggregates. Only for the parts that you build yourself. That is why it comes after step 5.'],
      shape: ['7 Shape', '<b>Not DDD.</b> DDD gives you candidates with clear borders. Teams, load and requirements decide if any of them runs alone.'],
      proposal: ['8 Proposal', '<b>Not DDD.</b> But it is written in the language that you have learned on the way, and it doesn’t contain one word from this school.']
    },
    caption: 'Violet is strategic design, green is tactical design. Gray and blue are not from DDD. The curved lines are examples: any answer can send you back.'
  };

  /* ---------- one hour, five questions ---------- */
  const HOUR = [
    ['“Which features do you need?”', false, '“I have made a list.” It has 31 lines, copied from the website of an airline. Line 12 is a bonus program.', 'He tries to do your work for you. Nothing on the list is about him.'],
    ['“When did it last go wrong? What happened?”', true, '“In August! Strong wind, two flights canceled. 31 guests with suitcases at the airport, and Rania was on the phone for two days.”', 'An event with a date, a number and a person. This is why he called.'],
    ['“Do you really need microservices?”', false, '“Of course. My nephew says that everything serious is built like that now.”', 'A question with yes or no about something he can’t judge. Now he has to defend it.'],
    ['“Whose airplanes are they?”', true, '“I rent two for the summer, with pilots. 19 seats each. The company has the license, I have the guests.”', 'So somebody else decides if and how they fly. That is a border, and we have found it in the first hour.'],
    ['“What is a booking for you?”', false, '“Well, a booking is a booking.”', 'Nobody can define their daily words on demand. Ask for a story, and listen for the word.'],
    ['“Who does this today, and with what?”', true, '“Rania, at the front desk. With a notebook. Don’t laugh, it works.”', 'Now you know whom to visit next. The notebook is the best specification you will ever get.'],
    ['“Must it always be available?”', false, '“Always! One hundred percent!”', 'Everybody says yes to that. Ask instead what Rania does during an hour without it.'],
    ['“How will you notice in a year that it was worth the money?”', true, '“Forty rooms were canceled last summer because people were afraid of not getting to the island. I want them back.”', 'He sells rooms. The airplanes are only the way there. It takes one question to turn the project around.'],
    ['“SQL Server or something else?”', false, '“Whatever is best. And in the cloud, please.”', 'This is your decision. If you ask him, you only show him that you are unsure.'],
    ['“Who should use it first?”', true, '“Only the guests of my three hotels.” He pauses. “For now.”', 'Two answers in one. Write down the pause, too.']
  ];
  W.vrHour = () => {
    let asked;
    const list = h('ul', { class: 'wb-compare' }), out = says();
    function show() {
      const n = asked.length, good = asked.filter(i => HOUR[i][1]).length;
      list.replaceChildren(...HOUR.map(([q, ok, answer, why], i) => asked.includes(i)
        ? h('li', { class: ok ? 'same' : 'other' }, h('b', null, `${ok ? '\u2713' : '\u2717'} ${q}`), h('span', null, answer), h('span', { class: 'small' }, why))
        : h('li', null, h('span', null, q), n < 5 ? h('div', { class: 'btn-row' }, (() => { const b = btn('Ask', () => { asked.push(i); show(); }); b.setAttribute('aria-label', 'Ask: ' + q); return b; })()) : null)));
      out.textContent = n === 0 ? 'You have time for five questions.' : n < 5 ? `${5 - n} left. ${good} of ${n} told you something about him.`
        : `The hour is over. ${good} of 5 told you something about him. ${good === 5 ? 'All five ask about an event, a person or a decision.' : 'Start over, and ask about events, people and decisions.'}`;
    }
    const reset = () => { asked = []; show(); };
    reset();
    return widget(out, list, h('div', { class: 'btn-row' }, btn('Start over', reset)));
  };

  W.vrClients = () => W.cases({
    label: 'Who is asking?', start: 'Three people say the same two sentences.',
    cases: {
      hotel: ['Leonidas, three hotels', [
        ['c-amber', 'Who decides about a seat?', 'he does, within the limits of the pilots', 'He rents two airplanes for his guests.'],
        ['c-violet', 'What makes the difference?', 'that guests arrive, also when the wind blows'],
        ['c-green', 'What do we build?', 'a small booking part, and very good help for bad days', 'Payments and text messages are bought.']],
        'A small project with a real core. DDD pays off in one place, and not everywhere.'],
      agent: ['Marina, a website for trips', [
        ['c-amber', 'Who decides about a seat?', 'the airlines, never Marina', 'She asks them, and they say yes or no.'],
        ['c-violet', 'What makes the difference?', 'finding the best connection'],
        ['c-green', 'What do we build?', 'a search, and a translator for each airline', 'An anti-corruption layer. The rule “each seat only once” isn’t hers to keep.']],
        'The same sentence, and no seats in the model. She owns offers and requests.'],
      airline: ['Orestis, an airline with 30 aircraft', [
        ['c-amber', 'Who decides about a seat?', 'his airline', 'Fares, connections and partner airlines are added to it.'],
        ['c-violet', 'What makes the difference?', 'probably not the booking', 'Others have solved it already.'],
        ['c-green', 'What do we build?', 'perhaps nothing', 'Reservation systems for airlines can be bought. First ask what his present one can’t do.']],
        'The honest proposal may be: buy it. You lose a project and win a client who trusts you.']
    }
  });

  W.vrChaos = () => story({
    label: 'Which week?', start: 'Begin the week',
    runs: {
      one: ['Week 1: no answer', [
        ['“Why do you want it?” Leonidas: “Because everybody books online today.”', 'warn', 'we have no reason yet', 'stay at 1, Reason'],
        ['We ask for the last bad day. He tells us about August, the wind and 31 guests.', 'ok', 'the guests must arrive', 'on to 2, Reality'],
        ['We visit Rania. In her notebook, some names have a star. Leonidas has never heard of the star.', null, 'the star means: must reach a connecting flight', 'on to 3, Words'],
        ['We ask how long a guest may hold a place without paying. Leonidas doesn’t answer, and he doesn’t answer the second mail either.', 'warn', 'we assume 24 hours, and tell him so in writing', 'go on, with a note']]],
      two: ['Week 2: contradictions', [
        ['Iason, the pilot, says: “19 places? In this heat, with suitcases, I take 14.”', 'bad', '19 was the number of seats, not of guests', 'back to 3, Words'],
        ['Leonidas says: “Guests choose their seat. By the window!” Iason says: “I decide who sits where, because of the weight.”', 'bad', 'two people, two rules', 'back to 2, Reality'],
        ['We put one case in front of both: “Last Tuesday, a heavy guest in row 1. What did you do?” Both say: Iason moved him.', 'ok', 'guests can wish for a seat, and Iason decides', 'on to 6, Rules']]],
      three: ['Week 3: a new idea', [
        ['Leonidas calls: “We’ll sell to everybody! A friend with a travel agency told me to.”', 'bad', 'is it still about his hotel guests?', 'back to 1, Reason'],
        ['We don’t say no. We ask: “What should happen to your own guests when the airplane is full?” Silence.', null, 'his guests come first', 'stay at 1, Reason'],
        ['Selling to everybody would be another business, and then finished products are worth a look. We tell him both prices.', null, 'two possible projects', 'back to 5, Build or buy'],
        ['The next day: “First my guests. But by Easter!”', 'warn', 'the first one, and smaller', 'on to 8, Proposal'],
        ['We write “sell to others” on the page under “We look again if …”. The idea isn’t lost, and it isn’t in the way.', 'ok', 'his guests, one island, by Easter', '8, Proposal']]]
    },
    cards: now => [
      card('c-blue', 'What we believe now', null, h('span', null, now ? now[0] : '—')),
      card('c-amber', 'Where it sends us', null, h('span', null, now ? now[1] : '—'))]
  });

  const MAP = {
    w: 480, h: 344, title: 'A first map for Leonidas',
    svg: box('ops', 14, 20, 200, 66, 'c-neutral', 'Flight operations', 'the company with the license', { dash: 1 }) + box('book', 266, 20, 200, 66, 'c-violet', 'Booking', 'places on a departure') +
      arrow(214, 53, 262, 53) + box('arrive', 140, 150, 200, 66, 'c-green', 'Arriving', 'the way to the island') + arrow(114, 86, 190, 146) + arrow(366, 86, 290, 146) +
      box('hotel', 14, 268, 200, 60, 'c-neutral', 'Hotel system', 'rooms, exists already', { dash: 1 }) + box('pay', 266, 268, 200, 60, 'c-neutral', 'Payments, messages', 'bought', { dash: 1 }) +
      arrow(150, 268, 206, 220) + arrow(274, 216, 330, 264),
    parts: {
      ops: ['Flight operations', 'A <b>seat</b> is a position with a weight. This company decides if an airplane flies, and with how many people. It is upstream: we take its answer as it is, and we don’t calculate it again.'],
      book: ['Booking', 'Rania says seat and means a <b>place</b> on a departure. It has no number and no window. That is why the class is called <code>Departure</code>, with places, and there is no class <code>Seat</code>.'],
      arrive: ['Arriving', 'The <b>core</b>. Here nobody thinks in flights. A guest has a room from today on, and must get to it: by airplane, by ferry, or tomorrow with a paid night on the way. The star in Rania’s notebook lives here.'],
      hotel: ['Hotel system', 'It knows the guest, the room and the day of arrival. It exists, and it stays.'],
      pay: ['Payments and messages', 'Generic. Others do it better, and Leonidas gains nothing from a payment system of his own.']
    },
    caption: 'Dashed boxes belong to others. We build two contexts, and only one of them is the core.'
  };

  W.vrBuild = () => W.sides({
    start: 'Six parts of the wish. Where does the money of Leonidas belong?',
    all: 'He asked for a seat booking. Its most valuable part is the one that he hadn’t mentioned.',
    sides: [['core', 'Our best work', 'our best work'], ['small', 'Small and simple', 'small and simple'], ['no', 'Don’t build it', 'don’t build it']],
    items: [
      ['Taking a payment by card', '', 'no', 'Buy it. It is generic, and there are strict rules for card data.'],
      ['Finding a new way for 31 guests when the wind blows', '', 'core', 'This is why guests come back or stay away. No product knows his hotels, the ferries and Rania’s star.'],
      ['Keeping the list of places for each departure', '', 'small', 'Two airplanes and only his own guests: a small part is enough. If he sells to everybody one day, look at products first.'],
      ['Calculating how many people may fly', '', 'no', 'It is the responsibility of the company with the license. We only need the result.'],
      ['Sending text messages', '', 'no', 'Buy it. What the message says is part of the core, and how it is sent isn’t.'],
      ['A page on which Rania enters a booking', '', 'small', 'A form with few rules. Make it pleasant and simple.']]
  });

  W.vrDeparture = () => story({
    label: 'Which case?', start: 'Tell the story',
    runs: {
      last: ['Two want the last place', [
        ['19 places are released, 18 are taken. Rania and her colleague on the other island both see one free place.', null, '18 of 19', 'one place is free'],
        ['Rania confirms her guest.', 'ok', '19 of 19', 'yes'],
        ['A second later, the colleague confirms, too. The departure has changed since it was loaded, so the save is refused.', 'warn', '19 of 19', 'no, it has changed'],
        ['The colleague sees the new state, and offers the departure at 17:00.', 'ok', '19 of 19', 'full, the next one is free']]],
      family: ['A family of four', [
        ['16 of 19 places are taken. A family of four wants to fly.', null, '16 of 19', '—'],
        ['Three places are free. The departure refuses all four, and it doesn’t confirm three.', 'warn', '16 of 19', 'no, not all of them fit'],
        ['Rania asks: fly together at 17:00, or separately? This isn’t a decision for a program.', 'ok', '16 of 19', 'a person decides']]],
      wind: ['The pilot says 14', [
        ['For tomorrow, 17 guests are confirmed, and 19 places were released.', null, '17 of 19', 'everything is fine'],
        ['Iason calls: “Tomorrow 14.” Can our program refuse that? No. The heat doesn’t ask us.', 'bad', '17 of 14', 'three too many'],
        ['The departure takes the new number and says: short by 3. It accepts nobody else, and it throws nobody out by itself.', 'warn', '17 of 14', 'short by 3'],
        ['Now the core begins: who has a star? Who likes the ferry? Three guests move, and the numbers fit again.', 'ok', '14 of 14', 'nobody is stranded']]],
      big: ['A large airline', [
        ['The airplane has 180 seats, and 180 tickets are sold. Somebody wants number 181.', null, '180 of 180', '—'],
        ['The airline sells it, and five more. On purpose, because some people never come.', 'warn', '186 of 180', 'yes'],
        ['On this day, eight don’t come. 178 fly.', 'ok', '178 on board', 'nobody notices'],
        ['On another day, all of them come. The airline first has to look for volunteers who give up their place.', 'bad', '186 at the gate', 'six too many']]]
    },
    cards: now => [
      card('c-blue', 'The departure', 'confirmed, and how many may fly', h('span', null, now ? now[0] : '—')),
      card('c-violet', 'The answer', null, h('span', null, now ? now[1] : '—'))]
  });

  W.vrWord = () => W.cases({
    label: 'What is behind the word?', start: 'Ask “What would you like about it?”, and listen.',
    cases: {
      serious: ['“The big ones have it”', [
        ['c-amber', 'The worry', 'Am I getting something serious?'],
        ['c-green', 'What helps', 'show him the parts and their borders', 'And two references that he can call.'],
        ['c-violet', 'What you can say', '“The big ones have hundreds of developers. You will have three. What we take from them is the clear division, and you get it from the first day.”']],
        'It was about trust and not about technology.'],
      down: ['“It mustn’t fail in August”', [
        ['c-amber', 'The worry', 'What if it stands still on the worst day?'],
        ['c-green', 'What helps', 'a second copy, a tested backup, and a printed list each evening'],
        ['c-violet', 'What you can say', '“If it fails for an hour, Rania has today’s list on paper. We will practice that once in May.”']],
        'A real requirement. Several services wouldn’t fulfill it by themselves: they add calls that can fail.'],
      grow: ['“It must be able to grow”', [
        ['c-amber', 'The worry', 'Will I pay for it twice?'],
        ['c-green', 'What helps', 'calculate', 'Two airplanes, three departures each, 19 seats: at most 114 places a day.'],
        ['c-violet', 'What you can say', '“One small program can do a hundred times that. What will grow is the number of islands, and we have prepared for that.”']],
        'A number calms people better than an architecture.'],
      depend: ['“I don’t want to depend on you”', [
        ['c-amber', 'The worry', 'What if you go away?'],
        ['c-green', 'What helps', 'his own repository, common technology, a page that explains it'],
        ['c-violet', 'What you can say', '“The code belongs to you. Another team can take over one program more easily than nine.”']],
        'The best question of all four, and he would never have asked it in this form.']
    }
  });

  DDD.registerPattern({
    id: 'vague-request', section: 'whole', kind: 'lesson', category: 'Your turn', minutes: 50,
    name: 'From a vague wish to a proposal',
    tagline: 'A client, two sentences and a fashionable word. What do you think about first, what next, and what do you propose?',
    lesson: {
      why: `<p>The telephone rings. It is Leonidas. He has money, he is in a hurry, and he says:</p>
<blockquote><p>“I want an application for booking seats on an airplane. Like the big airlines. With microservices.”</p></blockquote>
<p>That is all. There is no specification, no expert waiting for you, and no old system that you could read. Books on design usually begin much later, when somebody has already written down what is needed. In real life, <b>this</b> is the beginning, and it is chaotic: clients contradict themselves, change their minds and don’t answer.</p>
<p>It is tempting to laugh about the client or to start drawing at once. Both are mistakes. Leonidas knows his business very well. He only doesn’t know ours, so he borrows a word from it. This lesson shows what to think about, in which order, and what to do when the order falls apart.</p>
<p class="small muted">Leonidas, his hotels and his airplanes are invented. The order of the steps is ours. Many of the ideas in it are from DDD and some aren’t, and we say which.</p>`,
      before: ['subdomains', 'bounded-contexts', 'invariants', 'stay-or-split'],
      concepts: [
        {
          title: 'Take the sentence apart',
          picture: '<p>Somebody comes to the doctor and says: “I need antibiotics.” A good doctor neither writes the prescription nor laughs. The doctor asks: “Where does it hurt?”</p>',
          guide: {
            see: 'Notes that a team made after the call.',
            play: ['For each note, decide where it comes from.', 'Count how many the team has invented without noticing it.'],
            keep: 'The dangerous gaps aren’t the ones that you see. They are the ones that you have already filled.'
          },
          see: { widget: 'vrSentence' },
          name: `<p>A vague request contains three things: a few <b>facts</b>, a <b>guess at a solution</b>, and a lot of empty space. We have all booked flights before, so our heads fill that space at once with seat maps, bonus points and boarding passes. And then we build the airline that <b>we</b> know.</p>
<p>Write “microservices” down as a question: <em>What is he worried about?</em> Don’t argue about it in the first conversation. You don’t know enough yet to be right.</p>`
        },
        {
          title: 'Eight questions, and why in this order',
          picture: '<p>You don’t choose the tiles before you know if you are building a house or renting one.</p>',
          seeText: '<p>Select each step. The text says why it stands there, and whether it comes from DDD.</p>',
          see: { figure: ORDER },
          name: `<p>One principle is behind the order: <b>each question can make the later ones unnecessary</b>. Without a reason, there is no project. What you buy needs no aggregates. So the cheap questions that can save the most work come first. Architecture comes late, because it depends on all the others.</p>
<p>It isn’t a law. Another order can be better:</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Situation</th><th>A better order</th></tr></thead><tbody>
<tr><td data-label="Situation">Nobody knows if guests want this at all</td><td data-label="A better order">After step 1, <b>try it out</b>: a page with a telephone number, for two weeks. Think about words and rules afterwards.</td></tr>
<tr><td data-label="Situation">Date and money are fixed</td><td data-label="A better order">Begin with these limits, and ask at each step what still fits.</td></tr>
<tr><td data-label="Situation">The law prescribes most of it</td><td data-label="A better order"><b>Rules before words.</b> The text of the law is your first expert.</td></tr>
<tr><td data-label="Situation">A company with forty departments</td><td data-label="A better order"><b>Value before words.</b> You can’t study every word, so first choose where it pays off.</td></tr>
<tr><td data-label="Situation">The client already has a platform that you must use</td><td data-label="A better order">Then a part of the <b>shape</b> is a fact and belongs in step 1. This is the only good reason to talk about it early.</td></tr>
</tbody></table></div>`
        },
        {
          title: 'The first hour',
          picture: '<p>If you ask a fisherman what a good boat is, he shrugs. If you ask about the worst night at sea, you learn everything about boats.</p>',
          guide: {
            see: 'Ten questions. You have time for five.',
            play: ['Choose the five that you would really ask.', 'Read the answers. What do the useful questions have in common?', 'Start over, and try for five out of five.'],
            keep: 'Ask about an event, a person or a decision. Don’t ask about features, definitions or technology.'
          },
          see: { widget: 'vrHour' },
          name: `<p>Look at what one hour has changed. The call was about <b>seats</b>. The reason is <b>empty hotel rooms</b>: guests are afraid of being stranded by the wind. If you had built the seat booking of a big airline, everything would work, and the rooms would still be empty.</p>
<p>Write down three lists: what he said, what we assume, and what nobody knows. Then read the first list back to him: “Have I understood you correctly?” People correct a wrong sentence much more gladly than they answer an open question.</p>
<p>Leonidas isn’t the only one you need. He pays, but <b>Rania</b> does the work, and <b>Iason</b> flies. Ask to visit them.</p>`
        },
        {
          title: 'One sentence, three different systems',
          picture: '<p>“I need a car” can come from a family, a taxi driver or a museum.</p>',
          guide: {
            see: 'Three clients who made exactly the same call.',
            play: ['Begin with Leonidas, and look at the first card.', 'Compare it with <b>Marina</b>. What is missing in her system?', 'What would you honestly tell <b>Orestis</b>?'],
            keep: 'The question “who decides about a seat?” separates the three. It is a question about ownership and not about software.'
          },
          see: { widget: 'vrClients' },
          name: `<p>That is why you can’t answer the first call with an architecture, however good it is. There are at least three right ones, and you don’t know yet for whom.</p>
<p>Notice the third client. “Don’t build it” is a full result of this work. Look for finished products <b>early</b>, for an hour, before you fall in love with your own model.</p>`
        },
        {
          title: 'It never runs in a straight line',
          picture: '<p>You put up a tent in the wind. You fasten one corner, and another one comes loose. You don’t start from zero each time, but you do go around several times.</p>',
          guide: {
            see: 'Three weeks with Leonidas. The right card shows where each surprise sends you.',
            play: ['Follow the three weeks.', 'In week 2, two people contradict each other. What solves it?', 'In week 3, watch what we <b>don’t</b> say.'],
            keep: 'The order isn’t a staircase. It tells you which question to open again when an answer falls.'
          },
          see: { widget: 'vrChaos' },
          name: `<p>You can’t prevent the chaos. But each kind of it has its own answer:</p>
<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>What happens</th><th>What you do</th><th>What it may mean</th></tr></thead><tbody>
<tr><td data-label="What happens">Two people contradict each other</td><td data-label="What you do">Put one real case in front of both of them.</td><td data-label="It may mean">two meanings, so perhaps a border</td></tr>
<tr><td data-label="What happens">The client contradicts himself</td><td data-label="What you do">Read both sentences to him, and ask which one wins when they collide.</td><td data-label="It may mean">two goals, and nobody has put them in order</td></tr>
<tr><td data-label="What happens">He changes his mind</td><td data-label="What you do">Ask: “What has happened since Tuesday?” Go back to the step that it touches, and only there.</td><td data-label="It may mean">new knowledge, or just a new conversation</td></tr>
<tr><td data-label="What happens">He doesn’t answer</td><td data-label="What you do">Assume something, write it to him with a date, and go on: “Unless you tell us otherwise, …”</td><td data-label="It may mean">it isn’t important to him, or he doesn’t know and is embarrassed</td></tr>
<tr><td data-label="What happens">He doesn’t answer, and the wrong guess would be expensive</td><td data-label="What you do">Don’t assume. Say what is waiting, and what a day of waiting costs.</td><td data-label="It may mean">the wrong person is being asked</td></tr>
</tbody></table></div>
<p>How do you know if you may assume something? Ask what it costs to be wrong. “24 hours” is one number in one place. “Only guests of the hotels” shapes the whole project, so you need his word for it.</p>
<p>Evans expects these loops, too. He describes modeling as continuous learning, and not as a phase that is over one day.</p>`
        },
        {
          title: 'What is a seat? The words draw the borders',
          picture: '<p>For the cook, the tomato is a vegetable. For the botanist, it is a fruit. Nobody needs to win.</p>',
          seeText: '<p>Select the boxes. In each one, look for what a seat is there.</p>',
          see: { figure: MAP },
          name: `<p>Leonidas said “seat”. Rania means a <b>place</b> on a departure. Iason means a <b>position with a weight</b>. The guest means <b>the window</b>. And at a large airline, it is <b>14C</b>. If you had started with a class <code>Seat</code>, it would have been wrong for three out of four.</p>
<p>So these are different <a href="#/strategic/bounded-contexts">bounded contexts</a>, and one of them isn’t ours. The map is small on purpose. If you want to practice drawing one alone, do it with <a href="#/whole/messy-system">Draw the map yourself</a>.</p>
<p>The box <b>Arriving</b> didn’t exist in any conversation. Nobody asked for it. It is the idea behind August, behind Rania’s star and behind the forty rooms. “Arriving” is our suggestion for a name. Ask Rania what <b>she</b> calls it.</p>`
        },
        {
          title: 'Where is the value, and what do we build at all?',
          picture: '<p>A restaurant is loved for its kitchen. It still buys its chairs.</p>',
          guide: {
            see: 'Six parts of the system.',
            play: ['Decide where the best work belongs.', 'Which part had Leonidas never mentioned?'],
            keep: 'First find the core, then decide about buying. The other way round, you buy a product and find out later that it doesn’t do the one thing that matters.'
          },
          see: { widget: 'vrBuild' },
          name: `<p>What makes the difference is the <a href="#/strategic/subdomains">core domain</a>. Payments are <b>generic</b>. The list of places is <b>supporting</b>: necessary, but nobody books a hotel because of it.</p>
<p>Build or buy is an old question of business, and DDD didn’t invent it. What DDD adds is the measure: spend your effort where you are different.</p>
<p><b>Could you decide differently?</b> Yes. You could buy a small reservation system for the places and build only “Arriving”. That is better if the product lets you move guests from outside, and if he wants to sell to everybody soon. Spend one day on finding out, before you write the proposal.</p>`
        },
        {
          title: 'What must never happen, and what happens anyway',
          picture: '<p>A lifeguard can forbid you to swim. Nobody can forbid the storm.</p>',
          guide: {
            see: 'Four stories about one departure.',
            play: ['Begin with <b>Two want the last place</b>. This is the rule that everybody thinks of first.', 'Then <b>The pilot says 14</b>. Why doesn’t the program refuse?', 'At the end <b>A large airline</b>. What has become of our rule?'],
            keep: 'Even the most obvious rule has to be asked for. In another company, it is wrong.'
          },
          see: { widget: 'vrDeparture' },
          name: `<p>“A seat is never sold twice” seems so natural that nobody asks about it. But large airlines <b>oversell on purpose</b>, to compensate for people who don’t come. In the USA this is legal, and in the USA as in the EU, the rules say that the airline must look for volunteers before it leaves anybody behind. Evans uses the same discovery in the first chapter of his book: a ship accepts more cargo than it can carry, and the rule was hidden in one line of code.</p>
<p>So ask Leonidas. He says: “Overbook my own guests? Never!” Now it is <b>his</b> rule, and it becomes an <a href="#/tactical/invariants">invariant</a>: <em>we never confirm more guests than the pilots have released</em>.</p>
<p>And look at how carefully this is worded. The rule is about what <b>we</b> do. It isn’t “there are never more guests than places”, because the pilot can lower the number at any time. An aggregate can refuse a <b>command</b>. It can’t refuse a <b>fact</b>. If it tries, the program shows 19 while the airplane leaves with 14.</p>
<p>The rule needs all the guests of one departure, so the departure is the <a href="#/tactical/aggregate-size">aggregate</a>. With 19 places, that is small enough. For 20,000 seats in a stadium, it would be the wrong border. If two people save at the same moment, <a href="#/technical/concurrency">optimistic concurrency</a> helps.</p>`
        },
        {
          title: 'And the microservices?',
          picture: '<p>A child asks for a sword. Perhaps it wants to fight. Perhaps it is afraid of the dark.</p>',
          guide: {
            see: 'Four worries that can stand behind the same word.',
            play: ['Read what helps in each case.', 'In which of the four are several services the answer?'],
            keep: 'Answer the worry, and the word often disappears by itself.'
          },
          see: { widget: 'vrWord' },
          name: `<p>Several services aren’t the answer to any of the four worries. Now you can say so, because you know the business. For Leonidas: <b>one program with clear borders inside</b>, a <a href="#/technical/modular-monolith">modular monolith</a>. One small team, 114 places a day, and borders that are three weeks old and will still move. The full reasoning is in <a href="#/technical/stay-or-split">Monolith or microservices?</a>.</p>
<p>Don’t say “that is nonsense”, and don’t say “yes, of course” and then build something else secretly. You can say: “You get the clear parts from the first day. Whether one of them runs on its own is a second decision. We will write down what would make us do it.”</p>
<p><b>And if he insists?</b> Then show the price in his currency: more money each month, a later start, and somebody who looks after it at night. If he still wants it, it is his money and his decision. Write it down, and begin with <b>one</b> service at the clearest border. But if you believe that it will ruin the project, say so, and be ready to leave.</p>`
        },
        {
          title: 'The proposal: one page in his language',
          picture: '<p>A good guide doesn’t give you the map of the whole mountain. You hear: “Today to the hut. If the weather turns, we go back.”</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Part</th><th>For Leonidas</th></tr></thead><tbody>
<tr><th>What we have understood</th><td data-label="For Leonidas">Last summer, guests canceled forty rooms because they were afraid of not reaching the island. In August, 31 guests were stranded for two days.</td></tr>
<tr><th>What will be different</th><td data-label="For Leonidas">When a flight can’t go, every guest knows within an hour how they will arrive.</td></tr>
<tr><th>What you get first, by Easter</th><td data-label="For Leonidas">One island, and only guests of your hotels, as you decided. Rania enters the bookings. The program knows how many guests may fly, and on a windy day it suggests a new way for each of them. Rania decides, and the guests get a message.</td></tr>
<tr><th>What comes later</th><td data-label="For Leonidas">Guests book their flight together with the room, online. The other two islands.</td></tr>
<tr><th>What we buy</th><td data-label="For Leonidas">Payments and text messages.</td></tr>
<tr><th>What we leave out</th><td data-label="For Leonidas">Choosing a seat (the pilot decides). Calculating the weight (the flight company does it). A bonus program.</td></tr>
<tr><th>What we assume</th><td data-label="For Leonidas">A place is held for 24 hours without payment. The flight company tells us the number of places the evening before. <b>Please correct us.</b></td></tr>
<tr><th>What is still open</th><td data-label="For Leonidas">Who may decide which guests take the ferry: Rania or you? <b>We need your answer by 1 February.</b></td></tr>
<tr><th>How it is built</th><td data-label="For Leonidas">One program with clearly separated parts. We would separate it further if you sell to other customers, or if a second team joins.</td></tr>
<tr><th>When we stop and talk</th><td data-label="For Leonidas">Four weeks after the start. If Rania still uses her notebook, we have built the wrong thing.</td></tr>
</tbody></table></div>` },
          name: `<p>A price belongs on the page as well. We leave it out here, because any number would be invented.</p>
<p>Three things make this proposal honest. It says what is <b>assumed</b>. It says what is <b>left out</b>, so that nobody finds out in summer. And it names the moment at which you would admit that you were wrong.</p>
<p>And look for the DDD in it. There is no aggregate, no context and no core domain on the page. But “What we have understood” is the core, “What we buy” is the generic part, and “the pilot decides” is a border. <b>The client doesn’t have to learn our language. We have learned his.</b></p>
<p>Evans suggests a similar page for the team, the <a href="#/strategic/distillation">domain vision statement</a>: about one page on the core domain and the value it will bring. You can write it on the same afternoon.</p>`
        }
      ],
      critical: `<p>Airplanes are the best-known example of a critical system, and this case shows where the border is. Whether a flight may leave, and with how much weight, is decided by the company with the license, by its rules and its trained people. Our program receives the number. It must never calculate it, “improve” it or keep showing an old one. If the connection is lost, it should say “not known since 18:00” and not “19”.</p>
<p><b>The limit:</b> the order of this lesson is meant for ordinary business software. For a system whose failure can hurt people, a vague wish is no basis for a first version that you try out. Hazard analysis, standards and the authorities come in at the beginning, and assumptions need somebody who approves them. If a client calls you with such a wish and you have no experience in this field, the right proposal is the name of somebody who has.</p>`,
      dev: [
        'After the first call, write down what was said, word for word, before you talk to your colleagues about it.',
        'Mark every sentence in your notes: said, assumed or unknown. Put a date and a name next to the last two.',
        'Before you draw anything, ask for the last bad day and for the person who had to repair it.',
        'Spend an hour on looking for finished products, and tell the client what you have found, even if it costs you the project.',
        'Give the assumptions a place in the code: a name, and one single spot where they can be changed.',
        'Let somebody who doesn’t know software read the proposal. Remove every word that they ask about.'
      ],
      code: `/// <summary>People who travel together. They all fly, or none of them does.</summary>
public sealed record Party(string BookingId, int Guests)
{
    public int Guests { get; } = Guests > 0 ? Guests : throw new ArgumentException("A party has at least one guest.");
}

/// <summary>One flight on one day. It has places, and no numbered seats: the pilot decides who sits where.</summary>
public sealed class Departure(int releasedPlaces)
{
    // Our assumption, not confirmed by Leonidas yet.
    public static readonly TimeSpan HoldWithoutPayment = TimeSpan.FromHours(24);

    private readonly Dictionary<string, Party> _parties = [];

    public int Released { get; private set; } = Checked(releasedPlaces);
    public int Confirmed => _parties.Values.Sum(p => p.Guests);
    public int ShortBy => Math.Max(0, Confirmed - Released);

    /// <summary>A command: we may refuse it.</summary>
    public bool TryConfirm(Party party)
    {
        if (_parties.TryGetValue(party.BookingId, out var known)) return known == party;   // the same request again
        if (Confirmed + party.Guests > Released) return false;
        _parties.Add(party.BookingId, party);
        return true;
    }

    /// <summary>A fact from the flight company: we can't refuse it. ShortBy says how many guests need another way.</summary>
    public void PlacesReleased(int places) => Released = Checked(places);

    /// <summary>Somebody has decided that this party travels in another way.</summary>
    public bool MovedElsewhere(string bookingId) => _parties.Remove(bookingId);

    private static int Checked(int places) =>
        places >= 0 ? places : throw new ArgumentOutOfRangeException(nameof(places));
}`,
      codeNote: 'Compare the two methods in the middle. <code>TryConfirm</code> can say no. <code>PlacesReleased</code> can’t, because it reports something that is already true. And look at what is <b>not</b> there: no <code>Seat</code>, no <code>Flight</code> with 40 properties, and no message bus.',
      myths: [
        ['“First we need complete requirements.”', 'You won’t get them. The client learns what they want while they see what they get. You need a reason, a few stories and a short list of assumptions.'],
        ['“The client is clueless.”', 'About software, perhaps. But you know nothing about wind, guests and empty rooms. Two people who each know one half are meeting here.'],
        ['“The client is king, so we build what they say.”', 'They pay you for thinking, too. If you see that the wish doesn’t solve the problem and say nothing, you have not been polite.'],
        ['“A good architect knows the answer after the first call.”', 'A good architect knows the next question. For the same sentence, we found three different systems.'],
        ['“When the client changes their mind, the process has failed.”', 'Then it has worked. It would have failed if they had changed it after the start.']
      ],
      keep: [
        'A vague wish contains a few facts, a guess at a solution, and gaps that you fill without noticing.',
        'Reason, reality, words, value, build or buy, rules, shape, proposal. Each answer can make the later ones unnecessary.',
        'Ask about events, people and decisions. Don’t ask about features or technology.',
        'It will be chaotic. Go back to the step that the surprise touches, and write down what you assume.',
        'A model can refuse a command, but not a fact.',
        'The proposal is one page in the language of the client, with what is assumed, what is open and when you would stop.'
      ],
      next: 'own-system'
    },
    quiz: [
      { q: 'A client says: “I need a booking app with microservices.” What do you do with the word “microservices”?', options: ['Explain at once why it is the wrong choice here', 'Write it down as a question, and find out later which worry is behind it', 'Plan one service for each bounded context', 'Ignore it, and mention it only if the client asks again after the start'], answer: 1, explain: 'It is a guess at a solution. You can only answer it well when you know the business and the worry.' },
      { q: 'Why does “build or buy” come before the rules and the aggregates?', options: ['Because products are always cheaper than your own code', 'Because the client has to sign the licenses first', 'Because DDD forbids building generic parts', 'Because you need no model of your own for what you buy'], answer: 3, explain: 'Each question can make later ones unnecessary. For the payments that Leonidas buys, nobody has to find an aggregate.' },
      { q: 'Which question will probably tell you the most in the first conversation?', options: ['“When did it last go wrong, and who had to repair it?”', '“Which features should the first version have, and which ones the second?”', '“How would you define a booking?”', '“Does it have to be available all the time?”'], answer: 0, explain: 'It asks for an event and a person. The others get you a copied list, a shrug and a quick yes.' },
      { q: 'The pilot lowers the number of places from 19 to 14. 17 guests are confirmed. What should the aggregate do?', options: ['Refuse the new number, because it would break the rule', 'Remove the last three guests from the list', 'Take the new number, and report that three guests need another way', 'Keep showing 19 until somebody has solved it'], answer: 2, explain: 'The number is a fact and not a request. The rule covers what we confirm. Who stays behind is for people to decide.' },
      { q: '“A seat is never sold twice.” When may you put this rule into the model?', options: ['Always, since it is true for every airline', 'When somebody who is responsible has said that it holds in this business', 'As soon as the table has a unique index', 'Never, because rules like this belong in the screens'], answer: 1, explain: 'Large airlines oversell on purpose, so it isn’t natural at all. Leonidas doesn’t want that. Now it is a rule.' },
      { q: 'You have asked twice how long a place is held without payment, and there is no answer. What do you do?', options: ['Stop all the work until he answers', 'Choose 24 hours, and hope that nobody notices it', 'Leave the function out of the project completely', 'Assume 24 hours, tell him in writing, and keep the number in one place'], answer: 3, explain: 'A wrong guess would be cheap here. The assumption must be visible for him and easy to change for you.' },
      { q: 'In week 3, the client suddenly wants to sell to everybody. What is the best first reaction?', options: ['Ask what should happen to his own guests on a full airplane', 'Refuse politely, because the scope was agreed two weeks ago', 'Add it to the plan and move the date', 'Start again with all eight steps'], answer: 0, explain: 'The question leads back to the reason. He sees by himself that these are two different businesses, and you go back only as far as necessary.' },
      { q: 'Which step in this order does <b>not</b> come from DDD?', options: ['Finding out what a seat means for each person', 'Finding the part that makes the difference', 'Deciding if the parts run as separate programs', 'Finding the rules that one object has to keep'], answer: 2, explain: 'Language, core domain and aggregates are DDD. How many programs run is a question of teams, load and operation. DDD only offers the candidates.' }
    ]
  });
})();
