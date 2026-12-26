/* Lesson: A sheet for your own system. Nine questions in order; the answers stay on the device of the reader. */
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets;
  const { btn, says, widget } = DDD.lessonKit;

  /* [key, short name, the question, a help for the answer, the answer for Boreas Ferries] */
  const QUESTIONS = [
    ['purpose', 'Purpose', 'What would people have to do by hand tomorrow, if this system were gone?', 'One sentence, without a word from IT.', 'Somebody would have to find the crew for six ships and calculate the pay of about 900 people.'],
    ['pain', 'Pain', 'What can’t we do today? When did it last hurt?', 'One event with a date. Not “the code is old”.', 'On 4 March, 23 people disappeared from the crew list, because payroll had changed a flag.'],
    ['words', 'Words', 'Which word means different things to two people here?', 'The word, both people, and what each of them decides with it.', '“Active”. Markos: to be paid this month. Despina: can sail.'],
    ['core', 'Core', 'What do we want to do better than others? What may be ordinary?', 'One thing on the first side. Everything else on the second one.', 'Better: a legal crew, also at five in the morning. Ordinary: the payslip. We could buy that.'],
    ['borders', 'Borders', 'Which fact is written by more than one part? Who should own it?', 'Describe what is there, and not what you wish for.', 'The real hours. Planning and payroll both write them. The captain should own them.'],
    ['relations', 'People', 'Who has to ask whom before a change? Do the teams fit the borders?', 'Names of teams, and an arrow.', 'Team Land asks Team Sea about each column of Employees. The union asks nobody and changes its list.'],
    ['rules', 'Rules', 'Which sentence must always be true? Who refuses today, if somebody breaks it?', '“… must …”, “… never …”, “… only if …”. Then the name of a class, or “nobody”.', '“A closed month never changes.” Today, nobody refuses. Two people know it.'],
    ['time', 'Time', 'What may be late, how late, and who notices?', 'A number, and a person.', 'Signed hours may be two days late. Before the pay run, nobody notices if a ship is missing.'],
    ['step', 'First step', 'What is the smallest change that helps, and that we can take back? When do we look again?', 'Something that you can finish in two weeks, and a date.', 'A type SignedDuty and a page on which captains sign. Payroll compares it with the spreadsheet for one month. We look again on 1 May.']
  ];
  const KEY = 'ddd.sheet.v1';
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch { return {}; } };

  W.osSheet = () => {
    let s = load();
    const out = says(), fields = h('div', { class: 'wb-form' });
    const answered = () => QUESTIONS.filter(([k]) => String(s[k] || '').trim()).length;
    const status = () => { const n = answered(); out.textContent = n === QUESTIONS.length ? 'All nine have an answer. Now mark the two that you are least sure of.' : `${n} of ${QUESTIONS.length} answered. An empty line is a result, too: it tells you whom to ask next.`; };
    const text = () => ['A sheet for our system', '', ...QUESTIONS.flatMap(([k, name, q], i) => [`${i + 1}. ${name}: ${q}`, String(s[k] || '').trim() || '(open)', ''])].join('\n');
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } };
    function build() {
      fields.replaceChildren(...QUESTIONS.map(([k, name, q, help], i) => {
        const id = 'sheet-' + k;
        const area = h('textarea', { id, class: 'wb-input', rows: '2', 'aria-describedby': id + '-help', oninput: e => { s[k] = e.target.value; if (store()) status(); else out.textContent = 'This browser doesn’t let the app save here. Copy your text before you leave the page.'; } });
        area.value = String(s[k] || '');
        return h('div', { class: 'wb-q' }, h('label', { for: id }, h('b', null, `${i + 1}. ${name}. `), q), h('p', { class: 'muted small', id: id + '-help' }, help), area);
      }));
      status();
    }
    build();
    return widget(fields, out, h('div', { class: 'btn-row' },
      btn('Copy as text', async () => { try { await navigator.clipboard.writeText(text()); out.textContent = 'Copied. You can paste it into a document or a mail.'; } catch { out.textContent = 'Copying isn’t allowed here. Use “Save as a file”.'; } }, 'btn-primary'),
      btn('Save as a file', () => { const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain' })); const a = h('a', { href: url, download: 'our-system.txt' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }),
      btn('Empty the sheet', () => { const old = s; s = {}; store(); build(); DDD.toast('The sheet is empty.', { label: 'Undo', fn: () => { s = old; store(); build(); } }); })));
  };

  W.osWeak = () => W.sides({
    start: 'Six answers from six sheets. Can somebody begin to work with this one, or is it too vague?',
    all: 'The usable ones have a person, a number, a date or a sentence that can be wrong.',
    sides: [['good', 'usable', 'usable'], ['weak', 'too vague', 'too vague']],
    items: [
      ['Pain', '“The architecture is outdated.”', 'weak', 'Nobody can say when it is better. What couldn’t you do last month?'],
      ['Pain', '“A new tariff takes seven weeks. The last one was in October.”', 'good', 'It has a number and a date. In a year, you can compare.'],
      ['Words', '“Customer: for sales, whoever has an offer. For accounting, whoever has an invoice.”', 'good', 'Two people, two decisions.'],
      ['Rules', '“The data must be correct.”', 'weak', 'Which data, and correct for whom? Ask for one example of incorrect data.'],
      ['Core', '“Everything is important to us.”', 'weak', 'Then the login gets as much care as what makes you special. Ask what customers would miss first.'],
      ['Borders', '“Three programs write the address. We don’t know which one is right.”', 'good', '“We don’t know” is an excellent answer if it is this precise.']]
  });

  DDD.registerPattern({
    id: 'own-system', section: 'whole', kind: 'lesson', category: 'Your turn', minutes: 20,
    name: 'A sheet for your own system',
    tagline: 'Nine questions on one page, in the order in which an architect asks them. This time, the example is yours.',
    lesson: {
      why: `<p>This is the last lesson, and its most important part is empty. You will fill it in.</p>
<p>Understanding other people’s examples is one skill. Looking at your own system, with its history and its people, is another one. You learn it only by doing it. The sheet helps you to begin, because an empty page is difficult and a good question isn’t.</p>
<p>You need about an hour for a first version. You will not be able to answer everything. That is what it is for.</p>`,
      before: ['whole-on-one-page', 'messy-system'],
      concepts: [
        {
          title: 'Why this order?',
          picture: '<p>Before a journey, you ask where you want to go, then who is coming along, then which way to take. If you begin with the suitcase, you pack for the wrong weather.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Questions</th><th>They tell you</th><th>If you skip them</th></tr></thead><tbody>
<tr><th>1 Purpose, 2 Pain</th><td data-label="They tell you">if there is something to do at all</td><td data-label="If you skip them">you improve something that hurts nobody</td></tr>
<tr><th>3 Words, 4 Core, 5 Borders, 6 People</th><td data-label="They tell you">where to begin, and with whom</td><td data-label="If you skip them">you write good code in the wrong place</td></tr>
<tr><th>7 Rules, 8 Time</th><td data-label="They tell you">what the model has to guard</td><td data-label="If you skip them">you get classes without behavior</td></tr>
<tr><th>9 First step</th><td data-label="They tell you">what happens on Monday</td><td data-label="If you skip them">you have a nice document</td></tr>
</tbody></table></div>` },
          name: `<p>You know this order from <a href="#/whole/whole-on-one-page">The whole on one page</a>. One thing has been added: the <b>pain</b> stands near the top. An existing system needs a reason to be changed.</p>
<p>The number of questions and their order are <b>ours</b>. The ideas behind them are from DDD, but you won’t find this sheet in any book. Change it if another question fits you better.</p>`
        },
        {
          title: 'The sheet',
          picture: '<p>A carpenter doesn’t say “I know my workshop”. The carpenter makes a list and finds out which screws are missing.</p>',
          guide: {
            see: 'Nine questions with room for short answers. What you write stays in this browser, on this device. The app sends it nowhere.',
            play: ['Write quickly, one or two sentences each. Leave out what you don’t know.', 'Stop after an hour, also if it isn’t finished.', 'Mark the two answers of which you are least sure.'],
            keep: 'The empty lines and the uncertain ones are the best part. They tell you whom to talk to.'
          },
          see: { widget: 'osSheet' },
          name: `<p>Don’t write anything here that must stay secret, because others may use the same browser. If you clear its data, the sheet is gone. So copy the text if you want to keep it.</p>
<p>If you don’t have a system of your own, take one that you use as a customer: a library, a doctor’s office, a club. Ask somebody who works there.</p>`
        },
        {
          title: 'A sheet that is filled in',
          picture: '<p>A recipe helps more if you have seen the cake once.</p>',
          see: { html: `<p class="small muted">Boreas Ferries, from <a href="#/whole/messy-system">Draw the map yourself</a>. The answers are short, and two of them are uncomfortable.</p><div class="table-scroll"><table class="notation vs-table"><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody>${QUESTIONS.map(([, name, , , a], i) => `<tr><th>${i + 1} ${name}</th><td>${a}</td></tr>`).join('')}</tbody></table></div>` },
          name: `<p>Compare the answers to 2 and 9. The first step doesn’t cure the pain of 4 March directly. It cures what the team found out on the way: the hours without an owner. Whoever wrote this sheet should notice that and ask: “Is this really the right first step, or do we begin with the flag <code>IsActive</code>?”</p>
<p>Both can be defended. The flag has done harm already, and it is quicker to repair. The hours cost two days every month. <b>A sheet doesn’t decide.</b> It puts the things side by side, so that you can.</p>`
        },
        {
          title: 'Usable or too vague?',
          picture: '<p>“Somewhere in the north” is true and doesn’t help anybody. “Second street on the left” may be wrong, and then you notice it.</p>',
          guide: {
            see: 'Six answers that people could write on such a sheet.',
            play: ['Decide for each answer if somebody could begin to work with it.', 'Then go back to your own sheet, and check your answers in the same way.'],
            keep: 'A good answer is one that can turn out to be wrong.'
          },
          see: { widget: 'osWeak' },
          name: `<p>Vague answers feel safe, because nobody can contradict them. For the same reason, they don’t help. If you see one on your sheet, ask for the <b>last example</b>: “When did that happen? Who was there? What did they do then?”</p>`
        },
        {
          title: 'What to do with it',
          picture: '<p>A map lying in a drawer has never brought anybody home.</p>',
          see: { html: `<div class="table-scroll"><table class="notation vs-table"><thead><tr><th>What you see</th><th>What you do</th></tr></thead><tbody>
<tr><th>An empty line</th><td data-label="What you do">Find the person who has to repair it when it goes wrong. Ask them.</td></tr>
<tr><th>An answer that somebody contradicts</th><td data-label="What you do">Good. Write both down. Perhaps you have found a border.</td></tr>
<tr><th>“Nobody refuses”</th><td data-label="What you do">You have a rule without a guard. That is a candidate for your first aggregate.</td></tr>
<tr><th>No pain at all</th><td data-label="What you do">Leave the system in peace. This is a result, and a cheap one.</td></tr>
</tbody></table></div>` },
          name: `<p>Then show the sheet to <b>one</b> person who does the daily work, and to one who writes the code. Ask each of them: “What is wrong here?” This conversation is worth more than the sheet.</p>
<p>Look at it again after three months. Which answers have changed? That shows you what you have learned, and it is the best sign that the model is alive.</p>
<p>And with that, the lessons are over. If you want to practice on code that fights back, <a href="#/labs">the projects</a> are waiting. If you have a real system, begin with that one.</p>`
        }
      ],
      critical: `<p>For a critical system, add three questions to the sheet: What is the worst thing that can happen if this answer is wrong? Who has the right to approve a change? And which evidence will they want to see? They belong near the top, directly after the purpose.</p>
<p><b>The limit:</b> the sheet helps you to begin a conversation. It is no requirements document, no safety case and no hazard analysis, and nobody should sign it as one. In such systems, the first step isn’t “try it and take it back” either. It goes through the change process that is prescribed.</p>`,
      dev: [
        'Fill in the sheet in pairs: one person from the business, one from development. Where you disagree, take a new line.',
        'Put a date on it. A sheet without a date is believed for too long.',
        'Take the first rule from line 7 and write a test for it, with the words of the expert in its name.',
        'If you change teams, leave the sheet behind. It is the letter that you would have liked to get when you began.'
      ],
      myths: [
        ['“First I have to understand the whole system.”', 'Nobody understands it completely. Nine rough answers are enough to choose the first step.'],
        ['“I’m not an architect, so this isn’t my job.”', 'You can ask these questions in any role. Often it is the newest person who notices that a word has two meanings.'],
        ['“When the sheet is complete, we can start.”', 'Start with one line. The others will change anyway as soon as you have learned something.']
      ],
      keep: [
        'Nine questions: purpose, pain, words, core, borders, people, rules, time, first step.',
        'An empty line is a result. It tells you whom to ask.',
        'A good answer can turn out to be wrong.',
        '“Nothing hurts, so we leave it” is a good decision.',
        'Show it to one person who does the work, and ask what is wrong with it.'
      ]
    },
    quiz: [
      { q: 'Why does the pain stand near the top of the sheet?', options: ['Because people like to complain first', 'Because an existing system needs a reason to be changed', 'Because it is easy to measure', 'Because it always shows you the cause'], answer: 1, explain: 'Without a pain, leaving the system alone is often the best decision. The pain doesn’t show the cause. You look for that afterwards.' },
      { q: 'You can’t answer the question about the rules. What does that mean?', options: ['The system has no rules', 'The sheet doesn’t fit your system', 'You should skip DDD here', 'You know whom you have to talk to next'], answer: 3, explain: 'An empty line is a result. Look for the person who has to repair it when it goes wrong.' },
      { q: 'Which answer to “pain” is the most useful one?', options: ['“A new tariff took seven weeks in October.”', '“The code has grown over many years, and nobody likes it any more.”', '“We should modernize.”', '“Other companies use microservices.”'], answer: 0, explain: 'It has a date and a number. You can ask what happened, and you can check later if it is better.' },
      { q: 'Your sheet shows no pain, and the business is satisfied. What do you do?', options: ['Introduce aggregates as a precaution', 'Look for a pain until you find one', 'Leave the system as it is', 'Rewrite it while there is time'], answer: 2, explain: 'It is a good and cheap result. Spend your effort where something hurts.' },
      { q: 'What makes a good first step?', options: ['It solves as many lines of the sheet as possible', 'It is small, can be taken back, and has a date to look again', 'It begins with a new database', 'It doesn’t need anybody from the business'], answer: 1, explain: 'You will learn something with the first step. It should be small enough that being wrong is cheap.' }
    ]
  });
})();
