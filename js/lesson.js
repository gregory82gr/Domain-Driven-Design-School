/* The lesson page (kind 'lesson') and small building blocks for its interactive tools.
   Every idea is taught three times: picture it, see it, name it. A tool is a function in DDD.widgets that returns an element. */
window.DDD = window.DDD || {};
(function () {
  const h = (...a) => DDD.h(...a);
  const W = DDD.widgets = DDD.widgets || {};
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'btn btn-sm' + (cls ? ' ' + cls : ''), onclick }, label);
  const card = (cls, title, sub, ...kids) => h('div', { class: 'mq-card ' + cls }, h('b', null, title), sub ? h('span', { class: 'muted small' }, sub) : null, ...kids);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const says = () => h('p', { class: 'emb-out', 'aria-live': 'polite' });
  const widget = (...kids) => h('div', { class: 'ai-widget' }, ...kids);

  /* A row of choices; options are [key, label]. mark(key) shows which one is chosen. */
  function choice(label, options, onpick) {
    const el = h('div', { class: 'seg', role: 'group', 'aria-label': label }, ...options.map(([k, text]) => h('button', { type: 'button', class: 'seg-btn', 'data-k': k, onclick: () => onpick(k) }, text)));
    const mark = key => el.querySelectorAll('button').forEach(b => { const on = b.dataset.k === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    return { el, mark };
  }

  /* A short story told one step at a time, in several versions.
     runs: { key: [label, steps] }, each step [text, kind, ...facts] with kind null, 'ok', 'warn' or 'bad'.
     cards(facts, key) draws the boxes above the steps; facts is null before the first step. */
  function story({ label, start, runs, cards }) {
    let run = Object.keys(runs)[0], at = 0;
    const pick = choice(label, Object.entries(runs).map(([k, [text]]) => [k, text]), k => { run = k; at = 0; show(); });
    const facts = h('div', { class: 'mq-cards' }), steps = h('ol', { class: 'mq-steps', 'aria-live': 'polite' });
    const next = btn('', () => { at = at < runs[run][1].length ? at + 1 : 0; show(); }, 'btn-primary');
    function show() {
      const all = runs[run][1];
      pick.mark(run);
      facts.replaceChildren(...cards(at ? all[at - 1].slice(2) : null, run));
      steps.replaceChildren(...all.slice(0, at).map(([text, kind]) => h('li', { class: kind }, text)));
      next.textContent = at === 0 ? start : at < all.length ? 'Next step' : 'Watch again';
    }
    show();
    return widget(pick.el, facts, steps, h('div', { class: 'btn-row' }, next));
  }


  /* Put every item on the right side: items are [name, detail, key, why]; sides are [key, label, 'what it says once chosen']. */
  W.sides = ({ items, sides, start, all }) => {
    let picks;
    const view = h('div', { class: 'mq-cards' }), out = says();
    const pick = (i, k) => { picks[i] = k; show(`${items[i][0]}: ${k === items[i][2] ? 'yes' : 'not quite'}. ${items[i][3]}`); };
    function show(text) {
      const good = picks.every((p, i) => p === items[i][2]);
      out.textContent = text + (good ? ' ' + all : '');
      view.replaceChildren(...items.map(([name, sub, right], i) => {
        const p = picks[i];
        return card(p == null ? 'c-blue' : p === right ? 'c-green' : 'c-rose', name, sub,
          h('span', null, p == null ? 'Your choice?' : `${p === right ? '\u2713' : '\u2717'} ${sides.find(s => s[0] === p)[2]}`),
          h('div', { class: 'btn-row' }, ...sides.map(([k, label]) => { const b = btn(label, () => pick(i, k)); b.setAttribute('aria-pressed', p === k); b.setAttribute('aria-label', `${name}: ${label}`); return b; })));
      }));
    }
    const reset = () => { picks = items.map(() => null); show(start); };
    reset();
    return widget(view, out, h('div', { class: 'btn-row' }, btn('Start over', reset)));
  };

  /* Choose a case and see its cards: cases are { key: [label, [[cls, title, detail, text]...], what it says] }. */
  W.cases = ({ label, start, cases }) => {
    const pick = choice(label, Object.entries(cases).map(([k, [text]]) => [k, text]), k => show(k));
    const view = h('div', { class: 'mq-cards' }), out = says();
    function show(k) {
      pick.mark(k);
      view.replaceChildren(...cases[k][1].map(([cls, title, sub, text]) => card(cls, title, sub, text ? h('span', null, text) : null)));
      out.textContent = cases[k][2];
    }
    show(Object.keys(cases)[0]);
    if (start) out.textContent = start + ' ' + out.textContent;
    return widget(pick.el, view, out);
  };

  DDD.renderLesson = function (root, p, ctx) {
    const L = p.lesson;
    const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const link = id => { const c = DDD.findCatalogEntry(id); return c ? (ctx.available(id) ? h('a', { href: `#/${c.section.id}/${id}` }, c.name) : h('span', null, c.name)) : null; };
    root.append(h('div', { class: 'learn lesson' },
      h('section', { class: 'panel prose intro' },
        h('div', { class: 'chips lesson-meta' }, h('span', { class: 'chip' }, `About ${p.minutes} minutes`), h('span', { class: 'chip' }, `${L.concepts.length} ideas`)),
        h('h2', null, 'Why this matters'),
        h('div', { html: L.why }),
        DDD.pictures[p.id] ? h('div', { class: 'lesson-picture' }, DDD.figureEl(DDD.pictures[p.id])) : null,
        h('h3', null, 'In this lesson'),
        h('ol', { class: 'lesson-toc' }, ...L.concepts.map((c, i) => h('li', null, h('a', { href: '#', onclick: jump(`${p.id}-c${i + 1}`) }, c.title)))),
        L.before && L.before.length ? h('p', { class: 'muted small' }, 'Read first: ', ...L.before.flatMap((id, i) => [i ? ', ' : '', link(id)])) : null),
      h('aside', { class: 'lesson-legend', 'aria-label': 'How each idea is taught' },
        h('span', { class: 'stage-tag t-picture' }, '1 Picture it'), h('span', null, 'an everyday comparison'),
        h('span', { class: 'stage-tag t-see' }, '2 See it'), h('span', null, 'something to look at or play with'),
        h('span', { class: 'stage-tag t-name' }, '3 Name it'), h('span', null, 'the real term')),
      ...L.concepts.map((c, i) => concept(c, i, p)),
      ctx.distinctPanel(p.id),
      (L.dev && L.dev.length) || L.codes ? h('section', { class: 'panel prose' }, h('h2', null, 'What it means for your code'),
        h('ul', null, ...L.dev.map(x => h('li', { html: x }))),
        L.code ? h('pre', { class: 'code', html: L.code.split('\n').map(DDD.highlightLine).join('\n') }) : null,
        ...(L.codes || []).flatMap(c => [h('h3', { class: 'code-title' }, c.title), c.note ? h('p', { class: 'muted small', html: c.note }) : null,
          c.fig ? h('div', { class: 'code-fig', html: c.fig }) : null,
          h('pre', { class: 'code', html: c.code.split('\n').map(DDD.highlightLine).join('\n') })]),
        L.codeNote ? h('p', { class: 'muted small', html: L.codeNote }) : null) : null,
      L.critical ? h('section', { class: 'panel prose critical' }, h('h2', null, 'In critical systems'), h('div', { html: L.critical })) : null,
      L.myths && L.myths.length ? h('section', { class: 'panel prose avoid' }, h('h2', null, 'Common misunderstandings'),
        h('dl', { class: 'smells' }, ...L.myths.flatMap(([m, t]) => [h('dt', { html: m }), h('dd', { html: t })]))) : null,
      h('section', { class: 'panel keep' }, h('h2', null, 'What to keep'), h('ul', { class: 'checks' }, ...L.keep.map(x => h('li', { html: x })))),
      DDD.deadEndFor(p.id),
      DDD.debateCard(p.id, 'Open question'),
      ctx.keyTermsPanel(p.id),
      DDD.sourcesPanel(p.id),
      h('div', { class: 'btn-row' },
        p.quiz ? h('a', { class: 'btn btn-primary', href: `#/${p.section}/${p.id}/quiz` }, 'Check your understanding: take the quiz \u2192') : null,
        L.sprint ? h('a', { class: 'btn', href: `#/labs/${L.sprint}` }, `Use it in the project: ${DDD.findCatalogEntry(L.sprint).name} \u2192`) : null,
        L.next ? h('a', { class: 'btn', href: `#/${DDD.findCatalogEntry(L.next).section.id}/${L.next}` }, `Next lesson: ${DDD.findCatalogEntry(L.next).name} \u2192`) : null)));
  };

  function concept(c, i, p) {
    return h('section', { class: 'panel concept', id: `${p.id}-c${i + 1}` },
      h('header', { class: 'concept-head' }, h('span', { class: 'concept-n', 'aria-hidden': 'true' }, String(i + 1)), h('h2', null, c.title)),
      h('div', { class: 'stage s-picture' }, h('div', { class: 'stage-tag t-picture' }, 'Picture it'), h('div', { class: 'prose', html: c.picture })),
      h('div', { class: 'stage s-see' }, h('div', { class: 'stage-tag t-see' }, 'See it'),
        c.seeText ? h('div', { class: 'prose', html: c.seeText }) : null,
        c.guide ? guideEl(c.guide) : null,
        visual(c.see),
        c.seeAfter ? h('div', { class: 'prose', html: c.seeAfter }) : null),
      h('div', { class: 'stage s-name' }, h('div', { class: 'stage-tag t-name' }, 'Name it'), h('div', { class: 'prose', html: c.name })));
  }

  /* "How to read this" box above an interactive tool: what you see, how to play, what to understand. */
  function guideEl(g) {
    return h('details', { class: 'reveal emb-guide', open: true },
      h('summary', null, g.title || 'How to use this (start here)'),
      h('div', { class: 'prose small' },
        h('p', { html: '<b>What you see.</b> ' + g.see }),
        h('p', null, h('b', null, 'How to play.')),
        h('ol', null, ...g.play.map(x => h('li', { html: x }))),
        h('p', { html: '<b>What to understand.</b> ' + g.keep })));
  }


  function visual(s) {
    return s.widget ? W[s.widget](s.opts || {}) : s.figure ? DDD.figureEl(s.figure) : h('div', { class: 'ai-html', html: s.html });
  }

  DDD.lessonKit = { btn, card, plural, says, widget, choice, story };
})();
