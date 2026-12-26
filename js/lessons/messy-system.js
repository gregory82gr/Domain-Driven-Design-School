/* Lesson: Draw the map yourself. A messy payroll system of an invented ferry company: voices, tables and teams.
   The reader places twelve facts in contexts of their own, gets a map, and compares it with two maps that can both be defended. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, card, says, widget } = DDD.lessonKit;
  const { box, arrow, T } = DDD.fig;

  W.msVoices = () => W.cases({
    label: 'Who is speaking?', start: 'Read each voice twice. The first time for the story, the second time for the words.',
    cases: {
      eleni: ['Eleni, personnel', [['c-violet', 'An employee is …', '“… somebody with a contract. From the first day of the contract to the last.”'], ['c-amber', 'And on leave?', '“Of course they are employees. Vasso is on unpaid leave for a year. She has a contract.”'], ['c-blue', 'What annoys you?', '“People from other programs change our data.”']],
        'Eleni’s question is: what have we agreed with this person?'],
      markos: ['Markos, payroll', [['c-violet', 'An employee is …', '“… somebody I have to pay this month. In June I paid eleven people who had left in April. Their overtime came late.”'], ['c-amber', 'And if a month was wrong?', '“A closed month stays closed. The correction goes into the next one.”'], ['c-blue', 'What annoys you?', '“The hours. Every month I sit for two days with my spreadsheet and call the captains.”']],
        'Markos’s question is: how much do we owe this person now, and why?'],
      despina: ['Despina, crew planning', [['c-violet', 'An employee is …', '“I don’t say employee. I say crew. I need 14 people on board at six, with valid certificates.”'], ['c-amber', 'All of them yours?', '“No. When somebody is ill, I call the agency. Ilias, the cook, comes from there. For me he is crew like everybody else.”'], ['c-blue', 'What annoys you?', '“On unpaid leave, people suddenly disappear from my list, with their certificates.”']],
        'Despina’s question is: who can sail tomorrow?'],
      stavros: ['Stavros, the union', [['c-violet', 'An employee is …', '“I have members. Some are retired. Some work for another company.”'], ['c-amber', 'What do you send?', '“Every month a list with our member numbers and the dues that you should deduct from the pay.”'], ['c-blue', 'What annoys you?', '“You deducted twice from some people. They called me, not you.”']],
        'Stavros isn’t part of the company. His list comes as it is, and he won’t change it for us.'],
      captain: ['Katerina, captain', [['c-violet', 'An employee is …', '“I have people on board. I write down in the log who worked, and from when to when. Then I sign it.”'], ['c-amber', 'Isn’t that in the plan?', '“The plan is what should happen. Last week we had a storm and stayed out for a day longer.”'], ['c-blue', 'What annoys you?', '“That Markos calls me every month and asks for what is written in the log.”']],
        'Katerina’s question is: who really worked, and for how long?']
    }
  });

  /* ---------- the workbench: twelve facts, up to five contexts with names of the reader ---------- */
  const FACTS = [
    ['contract', 'When a contract begins and ends'],
    ['pay', 'The pay that was agreed for a month'],
    ['cert', 'Certificates, and until when they are valid'],
    ['plan', 'Who should be on board tomorrow'],
    ['agency', 'Which people the agency sends'],
    ['ill', 'Who is ill today and can’t sail'],
    ['worked', 'Who really worked, signed by the captain'],
    ['slip', 'The payslips of a closed month'],
    ['fix', 'A correction for an earlier month'],
    ['iban', 'The bank account for the pay'],
    ['dues', 'How much we deduct for the union'],
    ['member', 'Which member number belongs to whom']
  ];
  /* What one fact needs from another: [from, to, what crosses]. */
  const NEEDS = [
    ['contract', 'slip', 'who has a contract'], ['pay', 'slip', 'the agreed pay'], ['worked', 'slip', 'the signed hours'], ['dues', 'slip', 'the deductions'],
    ['cert', 'plan', 'who has a valid certificate'], ['agency', 'plan', 'who can be hired'], ['ill', 'plan', 'who is ill'], ['plan', 'worked', 'who was expected on board'], ['worked', 'fix', 'hours that came late'], ['member', 'dues', 'whose dues they are']
  ];
  /* Pairs that are worth a thought: [a, b, what the two maps do, why]. */
  const PAIRS = [
    ['contract', 'slip', 'apart', 'Vasso has a contract and gets no pay. Eleven others had no contract any more and were paid. So these are two questions.'],
    ['slip', 'fix', 'together', 'A correction is only understood with the month that it corrects. The rule “a closed month stays closed” needs both.'],
    ['plan', 'agency', 'together', 'Despina needs to know who can sail. She doesn’t care who pays them.'],
    ['contract', 'agency', 'apart', 'Ilias has no contract with this company. If he is in the same list, he gets a payslip of zero.'],
    ['contract', 'dues', 'apart', 'The dues come from outside, with other numbers and for other people. They only matter when somebody is paid.'],
    ['plan', 'slip', 'apart', 'The plan changes until the ship leaves. A payslip never changes. They have different rules and different people.'],
    ['cert', 'contract', 'differ', 'Map A keeps the certificates with personnel, because they are papers of a person. Map B keeps them with the crew, because only Despina needs them.'],
    ['plan', 'worked', 'differ', 'Map A gives the signed hours a context of their own. Map B keeps them with the crew. This is the most interesting decision in the whole case.']
  ];
  const KEY = 'ddd.map.v1';
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && Array.isArray(s.names) && s.at ? s : null; } catch { return null; } };
  const keep = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: the map lives until the page is closed */ } };

  W.msMap = () => {
    let s = load() || { names: ['', '', '', '', ''], at: {} };
    const label = i => s.names[i].trim() || `Context ${i + 1}`;
    const out = says(), view = h('div', { class: 'mq-cards' }), lines = h('div'), verdict = h('div');
    let names, selects;
    const form = h('div', { class: 'wb-form' });
    function build() {
      names = s.names.map((n, i) => h('input', { type: 'text', class: 'wb-input', value: n, maxlength: '40', autocomplete: 'off', placeholder: `Context ${i + 1}`, 'aria-label': `Name of context ${i + 1}`, oninput: e => {
        s.names[i] = e.target.value;
        selects.forEach(x => { x.options[i + 1].textContent = label(i); });
        show();
      } }));
      selects = FACTS.map(([k, text]) => {
        const el = h('select', { class: 'wb-input', 'aria-label': text, onchange: e => { if (e.target.value === '') delete s.at[k]; else s.at[k] = +e.target.value; show(); } },
          h('option', { value: '' }, 'Where does it belong?'), ...s.names.map((_, i) => h('option', { value: String(i) }, label(i))));
        el.value = s.at[k] == null ? '' : String(s.at[k]);
        return el;
      });
      form.replaceChildren(
        h('h4', null, '1. Name your contexts'), h('p', { class: 'muted small' }, 'Two are allowed, and five are allowed. Leave the others empty.'), h('div', { class: 'wb-names' }, ...names),
        h('h4', null, '2. Give every fact a home'), h('ul', { class: 'wb-facts' }, ...FACTS.map(([, text], i) => h('li', null, h('span', null, text), selects[i]))),
        h('h4', null, '3. Look at your map'));
    }
    function show() {
      keep(s);
      const used = s.names.map((_, i) => i).filter(i => FACTS.some(([k]) => s.at[k] === i));
      view.replaceChildren(...used.map(i => card('c-violet', label(i), null, h('ul', { class: 'wb-list' }, ...FACTS.filter(([k]) => s.at[k] === i).map(([, t]) => h('li', null, t))))));
      const cross = NEEDS.filter(([a, b]) => s.at[a] != null && s.at[b] != null && s.at[a] !== s.at[b]);
      lines.replaceChildren(...(cross.length ? [h('p', { class: 'small' }, h('b', null, 'What crosses a border: ')), h('ul', { class: 'small' }, ...cross.map(([a, b, what]) => h('li', null, `${label(s.at[a])} \u2192 ${label(s.at[b])}: ${what}`)))] : []));
      const open = FACTS.filter(([k]) => s.at[k] == null).length;
      out.textContent = open ? `${open} of ${FACTS.length} facts have no home yet.` : `All facts have a home, in ${used.length} context${used.length === 1 ? '' : 's'}. ${cross.length} thing${cross.length === 1 ? '' : 's'} must cross a border.`;
      check.disabled = open > 0;
      verdict.replaceChildren();
    }
    const check = btn('Compare with the two maps', () => {
      verdict.replaceChildren(h('ul', { class: 'wb-compare' }, ...PAIRS.map(([a, b, both, why]) => {
        const mine = s.at[a] === s.at[b] ? 'together' : 'apart', name = k => FACTS.find(f => f[0] === k)[1];
        const head = both === 'differ' ? `You: ${mine}. Here the two maps differ.` : mine === both ? `You: ${mine}. Both maps do the same.` : `You: ${mine}. Both maps: ${both}.`;
        return h('li', { class: both === 'differ' ? 'differ' : mine === both ? 'same' : 'other' }, h('b', null, `${name(a)} / ${name(b)}`), h('span', null, head), h('span', { class: 'small' }, why));
      })), h('p', { class: 'small' }, 'Another answer isn’t automatically wrong. If you can defend yours against the reason given here, keep it, and write your reason down.'));
    }, 'btn-primary');
    build(); show();
    return widget(form, view, lines, out, h('div', { class: 'btn-row' }, check, btn('Start over', () => { s = { names: ['', '', '', '', ''], at: {} }; build(); show(); })), verdict);
  };

  const STORIES = [
    ['Vasso is on unpaid leave', 'Payroll must not pay her, and planning must keep her certificates.'],
    ['Ilias, the cook from the agency', 'He sails tonight, and he must not get a payslip from us.'],
    ['Overtime for somebody who left in April', 'It comes in June, and it has to be paid.'],
    ['A storm: a day longer at sea', 'The plan says 8 hours, and the log says 19.']
  ];
  W.msFirst = () => {
    const say = (ok, text) => [ok ? 'c-green' : 'c-rose', (ok ? '\u2713 ' : '\u2717 ') + text];
    const maps = {
      one: ['One Employee for everybody', [say(false, 'IsActive is one switch. Off: her certificates are gone. On: she is paid.'), say(false, 'He needs a row, so somebody creates an employee with a pay of 0. In the evening he gets a payslip.'), say(false, 'IsActive is off, so payroll doesn’t find the person.'), say(false, 'Planning changes the row of the shift, then payroll changes it back. The last one wins.')],
        'Four stories, four breaks. This is how the system looks today.'],
      dept: ['A box for each department', [say(true, 'Personnel, planning and payroll each have their own answer.'), say(true, 'He is crew. Payroll has never heard of him.'), say(true, 'Payroll has its own list of people to pay. A contract isn’t needed.'), say(false, 'Planning knows what should have happened. Payroll knows what was paid. Who knows what happened?')],
        'Much better. Three stories work. The fourth one finds a hole: nobody owns the hours that people really worked.'],
      duty: ['The same, and an owner for the hours', [say(true, 'As before.'), say(true, 'As before. His signed hours can also be used to check the bill of the agency.'), say(true, 'As before. The hours come late, and they are signed.'), say(true, 'The plan stays as it was. The signed hours say 19, and payroll uses only these.')],
        'All four work. The new part didn’t come from the organization chart. A story has demanded it.']
    };
    return W.cases({
      label: 'Which map?', start: 'Choose a map, and tell it the four stories.',
      cases: Object.fromEntries(Object.entries(maps).map(([k, [name, results, end]]) => [k, [name, results.map(([cls, text], i) => [cls, STORIES[i][0], STORIES[i][1], text]), end]]))
    });
  };

  const ctx = (k, x, y, w, hh, t, s) => box(k, x, y, w, hh, 'c-violet', t, s);
  const MAP_A = {
    w: 480, h: 330, title: 'Map A: the hours have a home of their own',
    svg: ctx('per', 14, 20, 200, 66, 'Personnel', 'contract, pay, certificates') + ctx('crew', 266, 20, 200, 66, 'Crew planning', 'plan, illness, agency') +
      arrow(214, 53, 262, 53) + ctx('duty', 266, 134, 200, 66, 'Duty records', 'signed hours') + arrow(366, 86, 366, 130) +
      ctx('payroll', 14, 134, 200, 66, 'Payroll', 'payslips, corrections, bank') + arrow(114, 86, 114, 130) + arrow(266, 167, 218, 167) +
      box('union', 14, 254, 200, 56, 'c-neutral', 'The union', 'its own list', { dash: 1 }) + arrow(114, 254, 114, 204, { label: 'translated at the border', lx: 124, ly: 234, la: 'start' }),
    parts: {
      per: ['Personnel', 'What have we agreed with this person? Certificates are papers of a person, so they are here. Planning gets a copy with the date on which they end.'],
      crew: ['Crew planning', 'Who can sail tomorrow? Everything here may change until the ship leaves.'],
      duty: ['Duty records', 'Who really worked? A captain signs, and after that nothing is changed silently. Payroll reads it, and so does whoever checks the bills of the agency.'],
      payroll: ['Payroll', 'What do we owe, and why? A closed month stays closed.'],
      union: ['The union', 'Another organization with its own numbers. We can’t change its list, so payroll translates it at the border: an <b>anti-corruption layer</b>. A number that nobody knows becomes a question and not a deduction.']
    }
  };
  const MAP_B = {
    w: 480, h: 330, title: 'Map B: the hours stay with the crew',
    svg: ctx('per', 14, 20, 200, 66, 'Personnel', 'contract, pay') + `<g data-k="crew">${box('', 266, 20, 200, 180, 'c-violet', '')}${T(366, 52, 'Crew', { cls: 'fbold' })}</g>` +
      box('', 282, 78, 168, 44, 'c-neutral', 'Planning', 'plan, certificates') + box('', 282, 136, 168, 44, 'c-neutral', 'Duty', 'signed hours') +
      ctx('payroll', 14, 134, 200, 66, 'Payroll', 'payslips, corrections, bank') + arrow(114, 86, 114, 130) + arrow(266, 158, 218, 158) +
      box('union', 14, 254, 200, 56, 'c-neutral', 'The union', 'its own list', { dash: 1 }) + arrow(114, 254, 114, 204, { label: 'translated at the border', lx: 124, ly: 234, la: 'start' }),
    parts: {
      per: ['Personnel', 'The same question as in map A. But the certificates aren’t here, because nobody in personnel makes a decision with them.'],
      crew: ['Crew', 'Before and after the voyage, in one context with two modules. The words are the same: ship, voyage, role on board. A plan and a signed duty are still two different types.'],
      payroll: ['Payroll', 'The same as in map A. It learns the signed hours from Crew and never sees the plan.'],
      union: ['The union', 'The same as in map A.']
    }
  };

  W.msMaps = () => widget(DDD.figureEl(MAP_A), DDD.figureEl(MAP_B));

  DDD.registerPattern({
    id: 'messy-system', section: 'whole', kind: 'lesson', category: 'Your turn', minutes: 45,
    name: 'Draw the map yourself',
    tagline: 'Five people, one table with 84 columns and no map. Find the borders on your own, then compare.',
    lesson: {
      why: `<p>In the lessons and in both projects, somebody had already drawn the borders for you. That was useful for learning. It also hid the hardest part: in a real company, nobody hands you the contexts. You get people who contradict each other, a database that has grown for years, and a complaint.</p>
<p>So now you get exactly that, in a third world: a ferry company and its payroll. It has nothing to do with NEXUS-1 or the bank. <b>Please draw your own map before you look at ours.</b> A map that you have only read looks obvious. One that you have tried to draw teaches you where it was difficult.</p>
<p>The company and its people are invented. The idea of using payroll comes from a well-known example in Robert C. Martin’s book, where the first model also turns out to be wrong.</p>`,
      before: ['bounded-contexts', 'context-map', 'design-smells'],
      concepts: [
        {
          title: 'Listen: five voices',
          picture: '<p>Five people describe the same elephant in the dark. You don’t have to decide who is right. You have to notice that each of them is holding something else.</p>',
          guide: {
            see: 'Boreas Ferries: six ships, about 900 people. Five of them answer the same three questions.',
            play: ['Take a sheet of paper. For each voice, write down what they call the people, and what they <b>decide</b> with it.', 'Mark the contradictions. Don’t resolve them.', 'Who speaks about the past, who about the future, who about an agreement?'],
            keep: 'The same people have five descriptions: somebody with a contract, somebody to be paid, crew, a member, somebody on board.'
          },
          see: { widget: 'msVoices' },
          name: `<p>A word with several meanings is a <a href="#/glossary/homonym">homonym</a>, and “employee” is one here. It is a strong sign of a border, but no proof. The proof is in the second question: <b>do they decide different things with it, by different rules?</b></p>
<p>Notice that nobody is wrong. If you called a meeting in order to agree on “the” definition of employee, you would get a sentence that is of no use to anybody.</p>`
        },
        {
          title: 'Look: what the program and the teams tell you',
          picture: '<p>In an old house, the doors that were walled up tell you how people used to live there.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>What you find</th><th>What happened there</th></tr></thead><tbody>
<tr><th>Table <code>Employees</code>, 84 columns</th><td data-label="What happened there">Everybody reads it, and seven programs write to it. Among the columns: <code>ContractTo</code>, <code>IsActive</code>, <code>Iban</code>, <code>UnionNo</code>, <code>CertificateUntil</code>, <code>IsAgency</code>.</td></tr>
<tr><th>Column <code>IsActive</code></th><td data-label="What happened there">In March, payroll set it to false for people on unpaid leave, so that they wouldn’t be paid. The next morning, they were missing in the crew planning.</td></tr>
<tr><th>Table <code>Shifts</code></th><td data-label="What happened there">Planning writes the plan into it. After the voyage, somebody writes the real hours over it, or forgets to.</td></tr>
<tr><th>Nightly job <code>UnionImport</code></th><td data-label="What happened there">It ran twice in May. The dues were deducted twice.</td></tr>
<tr><th>A spreadsheet on Markos’s computer</th><td data-label="What happened there">“Real hours, final, version 7.” Nobody in IT knew about it.</td></tr>
<tr><th>Team Land, five people</th><td data-label="What happened there">looks after personnel and payroll.</td></tr>
<tr><th>Team Sea, four people</th><td data-label="What happened there">looks after planning and the programs on board.</td></tr>
</tbody></table></div>` },
          name: `<p>You already know what to look for:</p>
<ul><li><code>IsActive</code> is <b>fragility</b>: one word, two meanings, a surprise the next morning.</li>
<li>84 columns and seven writers are <b>rigidity</b>, and a fact without an <a href="#/strategic/context-ownership">owner</a>.</li>
<li>The spreadsheet is <b>viscosity</b>. People go around the system when it has no word for what they do.</li>
<li>The job that ran twice is <b>something else</b>. An inbox helps, and no border has to move for it.</li></ul>
<p>And look at the teams. There are two of them, with nine people. A map that needs six teams would be a beautiful picture for another company.</p>`
        },
        {
          title: 'Draw: your own map',
          picture: '<p>You learn a city by getting lost in it once, and not by sitting in the bus behind the driver.</p>',
          guide: {
            see: 'Twelve facts without a home. The tool draws your map from your answers. It gives no points.',
            play: ['Give your contexts names that the five people would understand.', 'Place all twelve facts. If one is difficult, that is the interesting one. Write down why.', 'Look at what crosses your borders. Is it little and clear?', 'Then compare. And only then read on.'],
            keep: 'The difficult facts show you where the real decisions are.'
          },
          see: { widget: 'msMap' },
          name: `<p>What you have done has a name: you have drawn a <a href="#/strategic/context-map">context map</a>, a first one. The list of what crosses a border is worth as much as the boxes. Good borders have little traffic, and each thing that crosses can be said in a few words.</p>
<p>Your map stays on this device, so you can come back to it.</p>`
        },
        {
          title: 'Test: the first map is usually wrong',
          picture: '<p>You try on a shoe by walking in it, and not by looking at it for a long time.</p>',
          guide: {
            see: 'Three maps in the order in which a team might find them. Four real stories test each one.',
            play: ['Begin with <b>One Employee for everybody</b>.', 'Then <b>A box for each department</b>. It is much better. What does the storm show?', 'Tell the four stories to your own map.'],
            keep: 'You can’t see by looking at a map if it is right. You have to tell it stories.'
          },
          see: { widget: 'msFirst' },
          name: `<p>A model can’t be judged on its own. Martin makes this point in the same book: you can only judge a model by those who <b>use</b> it. His own payroll example begins with a model that looks natural, and then a use case shows that it doesn’t hold.</p>
<p>The second map is the most frequent one in practice: one box for each department. It is a good <b>first</b> guess, because departments often have their own language. But an organization chart shows who reports to whom. It doesn’t show what is <b>missing</b>.</p>
<p>So collect the difficult stories, and not the usual ones. On an ordinary day, every map works.</p>`
        },
        {
          title: 'Discover: the idea that nobody has named',
          picture: '<p>In every meeting, somebody says “you know, the thing with the hours”. Everybody nods. That thing has no name, and it costs two days every month.</p>',
          see: { figure: {
            w: 480, h: 216, title: 'The plan, the log, the pay',
            svg: box('plan', 14, 24, 132, 58, 'c-amber', 'Planned', 'should happen') + box('duty', 174, 24, 132, 58, 'c-green', 'Signed duty', 'did happen') + box('pay', 334, 24, 132, 58, 'c-blue', 'Paid', 'what we owe') +
              arrow(146, 53, 170, 53) + arrow(306, 53, 330, 53) + arrow(240, 128, 240, 86) + box('sheet', 120, 132, 240, 58, 'c-rose', 'Markos’s spreadsheet', 'two days every month'),
            parts: {
              plan: ['Planned', 'Despina’s plan. It may change until the ship leaves, and then it is history.'],
              duty: ['Signed duty', 'What a captain has signed: this person, this day, so many hours. Until now it existed only on paper and in a spreadsheet.'],
              pay: ['Paid', 'Payroll calculates from the signed duty. It never has to know the plan.'],
              sheet: ['The spreadsheet', 'It was no bad habit. It was the missing concept, kept alive by one careful person.']
            },
            caption: 'The middle box was always there. It only had no name and no place in the program.'
          } },
          name: `<p>All the clues were visible: the captain signs something. Markos calls captains. A table is written over after each voyage. A spreadsheet is called “real hours”. But none of the five said: “We need a signed duty.” You have to put it together yourself, and then ask: “Is there something like this for you? What do you call it?”</p>
<p>Evans has a chapter about this, <em>Making Implicit Concepts Explicit</em>. Such a discovery changes more than a week of tidying up. The rule “payroll pays only signed hours” can now be written in one line, and Markos’s two days are no longer needed.</p>
<p>Where can you find such ideas? Look for private lists, for phone calls that repeat every month, for a column that is written over, and for sentences that contain “really” or “actually”.</p>`
        },
        {
          title: 'Decide: two maps that both hold',
          picture: '<p>Two architects build a house on the same piece of land. In one of them the kitchen looks to the east. Both houses are good, but only one of them suits people who get up late.</p>',
          seeText: '<p>Select the boxes. Both maps pass all four stories.</p>',
          see: { widget: 'msMaps' },
          name: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>Map A</th><th>Map B</th></tr></thead><tbody>
<tr><td data-label="Question">Where are the signed hours?</td><td data-label="Map A">in a context of their own</td><td data-label="Map B">with the crew, in a module</td></tr>
<tr><td data-label="Question">What is the reason?</td><td data-label="Map A">they have their own rule (signed, never written over) and more than one reader</td><td data-label="Map B">the words are the same before and after the voyage, and the same team works on both</td></tr>
<tr><td data-label="Question">What is the price?</td><td data-label="Map A">one more border for nine people</td><td data-label="Map B">the plan and the hours are close together, and somebody may mix them again</td></tr>
<tr><td data-label="Question">Where are the certificates?</td><td data-label="Map A">with personnel, who files them</td><td data-label="Map B">with the crew, who decides with them</td></tr>
<tr><td data-label="Question">When is it the better choice?</td><td data-label="Map A">if others need the hours too, such as an inspector or the agency</td><td data-label="Map B">if only payroll needs them, and Team Sea stays small</td></tr>
</tbody></table></div>
<p>With what we know, <b>we would begin with map B</b>. There are two teams, and a module can become a context later. We would look again when a second reader asks for the hours. If you chose A and can say why, that is just as good.</p>
<p>Notice what both have in common: nobody shares an <code>Employee</code>, payroll never sees the plan, a closed month stays closed, and the list of the union is translated at the border. These are the decisions that matter most. The rest can still be moved.</p>
<p><b>Is that all there is?</b> No. We have left out taxes, holidays and the law on working hours. And you may have found a third map. Tell it the four stories.</p>`
        }
      ],
      critical: `<p>Payroll isn’t safety-critical, but its neighbor in this case is. Whether enough rested people with valid certificates are on a ship is a question of safety. The case shows how such a question can suffer from a harmless one: payroll switched off a flag, and people with certificates disappeared from the crew list. The same pattern can appear wherever an office system and an operational system share a table.</p>
<p><b>The limit:</b> a good map makes such a connection visible, and it doesn’t make a crew safe. How many people a ship needs, and how long they may work, is decided by law and by experts. We have invented this company in order to practice borders. Don’t use its rules for a real one.</p>`,
      dev: [
        'Talk to at least one person who does the work every day, and not only to those who manage it.',
        'Ask everybody the same three questions. The differences show you the borders.',
        'Ask to see private spreadsheets. Say first that you don’t want to forbid them.',
        'Collect four difficult stories, and test every map with them. Keep them, because they become your first tests.',
        'Draw a second map that you could also defend. If you can’t find one, you haven’t understood the decision yet.',
        'Count the teams before you count the contexts.'
      ],
      code: `public readonly record struct Month(int Year, int Number) : IComparable<Month>
{
    public static Month Of(DateOnly day) => new(day.Year, day.Month);
    public Month Next() => Number == 12 ? new(Year + 1, 1) : new(Year, Number + 1);
    public int CompareTo(Month other) => (Year, Number).CompareTo((other.Year, other.Number));
}

/// <summary>What a captain has signed. The plan isn't enough.</summary>
public sealed record SignedDuty(string PersonId, DateOnly Day, decimal Hours, string SignedBy);

public sealed record PayLine(string PersonId, Month WorkedIn, decimal Hours);

public sealed class PayPeriod(Month month)
{
    private readonly List<PayLine> _lines = [];

    public Month Month { get; } = month;
    public bool IsClosed { get; private set; }
    public IReadOnlyList<PayLine> Lines => _lines;
    public IEnumerable<PayLine> Corrections => _lines.Where(l => l.WorkedIn != Month);

    public void Add(SignedDuty duty)
    {
        if (IsClosed) throw new InvalidOperationException("This month is closed. Late hours go into the next one.");
        var workedIn = Month.Of(duty.Day);
        if (workedIn.CompareTo(Month) > 0) throw new InvalidOperationException("These hours belong to a later month.");
        _lines.Add(new PayLine(duty.PersonId, workedIn, duty.Hours));
    }

    public PayPeriod Close()
    {
        if (IsClosed) throw new InvalidOperationException("This month is already closed.");
        IsClosed = true;
        return new PayPeriod(Month.Next());
    }
}`,
      codeNote: 'A small part of payroll. Look at what is <b>not</b> there: no <code>Employee</code>, no <code>IsActive</code>, no plan. Overtime from April that arrives in June becomes a correction, and nobody asks if the person still has a contract.',
      myths: [
        ['“There is one right map, and experts see it at once.”', 'There are wrong ones, which fail when you tell them a story. And there are usually several that hold.'],
        ['“Bounded contexts are the departments.”', 'Departments are a good first guess. In this case, they would have hidden the most important idea.'],
        ['“We need a common definition of employee first.”', 'You need several definitions, each one with a place where it holds.'],
        ['“The spreadsheet has to go.”', 'First find out what it knows. When the program knows it too, the spreadsheet will disappear by itself.'],
        ['“More contexts mean a better design.”', 'Each border has a price. Nine people can look after three or four of them, but hardly after ten.']
      ],
      keep: [
        'Listen for what people <b>decide</b>, and not only for what they call it.',
        'Draw a map early, and test it with difficult stories.',
        'What is missing is often in a private spreadsheet, or in a phone call that repeats every month.',
        'Several maps can hold. Say what would make you choose the other one.',
        'Teams, traffic across the borders and the price belong to the decision.'
      ],
      next: 'vague-request'
    },
    quiz: [
      { q: 'Personnel and payroll contradict each other about who is an employee. What do you do first?', options: ['Ask the director for a decision', 'Take the older of the two definitions', 'Ask what each of them decides with the word', 'Add a second flag to the table'], answer: 2, explain: 'Different decisions with different rules point to two meanings. Then both definitions may stay, each in its own context.' },
      { q: 'What does the storm story show about the map with one box for each department?', options: ['Nobody owns the hours that people really worked', 'The planning needs a faster computer', 'Payroll and personnel should be merged', 'Captains should write their hours into the plan'], answer: 0, explain: 'The plan and the pay have an owner. What lies between them was only in the log and in a spreadsheet.' },
      { q: 'Why do both maps translate the list of the union at the border?', options: ['Because the union is the most important partner of this company', 'Because every import needs a message queue', 'Because translation is faster than reading', 'Because it is a foreign model with its own numbers and people'], answer: 3, explain: 'We can’t change the list, and its members aren’t our employees. An anti-corruption layer keeps this out of payroll.' },
      { q: 'The import of the union ran twice, and the dues were deducted twice. Which map solves this?', options: ['Map A, since it has more borders', 'Neither, this needs an inbox', 'Map B, since it has fewer borders', 'Both, if personnel owns the dues'], answer: 1, explain: 'It is a technical cause: nobody remembered that the list had already arrived. Not every pain moves a border.' },
      { q: 'How do you find out if a map holds?', options: ['Compare it with the organization chart', 'Tell it difficult stories, and see where it breaks', 'Count the contexts and the tables', 'Show it to the most experienced developer'], answer: 1, explain: 'A map proves itself in use. The usual cases work with every map, so choose the unusual ones.' },
      { q: 'Overtime from April arrives in June. April is closed. What does the model do?', options: ['It opens April again for a moment', 'It refuses, because the person has left', 'It adds a correction to the open month', 'It asks personnel for permission'], answer: 2, explain: 'A closed month stays closed. Payroll pays what is signed, and a contract isn’t needed for that.' },
      { q: 'Which fact would speak most clearly for map A, with a context of its own for the signed hours?', options: ['An inspector wants to read them as well', 'The table with the hours is large', 'The team likes small contexts', 'Two developers have joined the company'], answer: 0, explain: 'A second reader with another question gives the hours a life outside of planning and payroll. Size and taste are weak reasons.' }
    ]
  });

})();
