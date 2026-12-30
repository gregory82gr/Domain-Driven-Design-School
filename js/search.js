/* Search dialog (Ctrl+K, "/" or the magnifying glass) and the Index page (#/index).
   Both are built in the browser from the catalog, the pages, the glossary and the help, so they
   work offline and need no upkeep when a page is added. Extra words people look for go in ALIASES. */
window.DDD = window.DDD || {};

(function () {
  const h = DDD.h;

  /* Abbreviations and everyday words that don't appear in a page's title. */
  const ALIASES = {
    invariants: 'rule always true contract precondition postcondition consistency hoare meyer eiffel',
    'three-designs': 'difference strategic tactical technical compare versus overview halves',
    'not-a-luxury': 'worth it benefits cost time manager convince importance why bother', 'model-driven-design': 'mdd refactoring breakthrough analysis model', distillation: 'highlighted segregated abstract core vision',
    'large-scale-structure': 'layers metaphor framework knowledge level', modules: 'namespace package folder cohesion coupling', 'supple-design': 'clean code pure function side effects naming',
    'two-truths': 'bounded context incident contradiction two meanings strategic design', 'value-objects': 'primitive obsession record struct immutable equality',
    'root-cause-case': 'aggregate root invariant consistency boundary encapsulation rich model anemic', 'lab-nexus': 'project exercise download code', 'lab-bank': 'project fintech banking finance money', 'bank-1': 'money rounding cents currency iban decimal double', 'bank-2': 'overdraft hold reservation card funds', 'bank-3': 'double entry bookkeeping accounting journal debit credit', 'bank-4': 'timeout sepa iso 20022 transfer unknown', 'bank-5': 'idempotency idempotent duplicate crash double spending', 'bank-6': 'microservices monolith split services adr',
    'ef-core': 'database persistence orm dbcontext mapping owned conversion sqlite repository', concurrency: 'rowversion optimistic lock lost update etag', 'architecture-styles': 'clean architecture onion hexagon vertical slice slices feature folders ports adapters palermo martin uncle bob bogard cockburn', 'how-we-got-here': 'history introduction beginner start simula parnas hoare meyer evans story', 'solution-structure': 'clean architecture hexagonal onion layers ports adapters dependency inversion', 'application-services': 'use case command handler mediatr transaction controller', 'read-models': 'cqrs query projection list dto', testing: 'unit test mock fake xunit property based given when then', 'nexus-5': 'ef core sqlite database', 'nexus-6': 'modular monolith architecture test shared kernel compliance', outbox: 'reliable messaging dual write relay at least once transactional', inbox: 'idempotent idempotency duplicate deduplication exactly once', 'context-relationships': 'partnership customer supplier conformist open host published language', 'anti-corruption-layer': 'acl adapter facade translate legacy units', 'integration-events': 'message broker rabbitmq kafka contract published language', 'eventual-consistency': 'delay stale reconciliation compensation', 'process-manager': 'saga workflow orchestration choreography deadline timer', 'contract-versions': 'versioning schema upcaster backward forward compatible', legacy: 'brownfield old system strangler fig refactoring rewrite migration bubble shadow', 'modular-monolith': 'microservices module internal big ball of mud distributed', 'context-to-service': 'microservice split deployment availability size', 'event-sourcing': 'event store stream replay snapshot projection marten history', 'nexus-7': 'outbox inbox', 'nexus-8': 'process manager saga deadline', 'event-storming': 'workshop sticky notes brandolini hot spot policy',
    agreements: 'agreement contract offer acceptance accept approval approve revision terms trade swap barter game gaming games ecs entity component system unity procurement purchase quote negotiation insurance real estate signature analysis pattern',
    'ood-and-ddd': 'ood oop oo object oriented solid design patterns strategy srp single responsibility difference versus vs clean code functional',
    'scattered-rules': 'transaction script duplicate business logic service layer anemic', 'when-ddd': 'crud overkill cost complexity ddd-lite', 'ubiquitous-language': 'glossary naming words synonym homonym interview',
    subdomains: 'core domain supporting generic priorities buy build', 'bounded-contexts': 'border boundary unit namespace project', 'context-map': 'upstream downstream conformist shared kernel customer supplier', entities: 'identity guid id equality lifecycle record', 'aggregate-roots': 'aggregate root entry point child entities global local identity', repositories: 'repository collection persistence ignorance generic repository iqueryable dao find add', 'aggregate-size': 'consistency boundary concurrency eventual reference by id', 'domain-events': 'observer handler dispatcher mediatr publish', 'domain-services': 'anemic service layer stateless', factories: 'factory method constructor create reconstitution', specifications: 'expression predicate query filter',
    'stay-or-split': 'microservices monolith decision scaling scale horizontal vertical up out load balancer stateless sharding split services adr', 'context-ownership': 'source of truth copy owner data', 'schema-or-context': 'sql server database schema dbo tables foreign key join permissions normalization'
  };
  const STOP = new Set('a an and are do does for how i in is it of on or the to what when which why with'.split(' '));
  const TYPES = [['page', 'Lessons'], ['idea', 'Ideas inside lessons'], ['term', 'Glossary'], ['lab', 'Labs'], ['guide', 'Overviews and help']];
  const TYPE_NAME = Object.fromEntries(TYPES);

  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2018\u2019']/g, '').replace(/[^\p{L}\p{N}#+.]+/gu, ' ').replace(/\.(?=\s|$)/g, '').trim();
  const strip = s => { const t = document.createElement('template'); t.innerHTML = s.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/(p|li|td|th|dt|dd|h\d)>/g, ' $&'); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
  const glossPlain = def => strip(def.replace(/(?:\[\[|\{\{)([^\]|}]+)(?:\|([^\]}]+))?(?:\]\]|\}\})/g, (_, id, text) => {
    if (text) return text;
    const t = DDD.glossary.find(x => x.id === id), c = !t && DDD.findCatalogEntry(id);
    return t ? t.term : c ? c.name : id;
  }));

  /* Every readable string of a page's content, without code and drawings. */
  const SKIP = new Set(['code', 'codes', 'uml', 'fig', 'figure', 'svg', 'see', 'id', 'href', 'related', 'relatedPatterns', 'also', 'seenIn', 'before', 'next', 'widget', 'files', 'practices']);
  function prose(x, out) {
    if (typeof x === 'string') out.push(x);
    else if (Array.isArray(x)) x.forEach(v => prose(v, out));
    else if (x && typeof x === 'object') for (const k in x) if (!SKIP.has(k)) prose(x[k], out);
    return out;
  }
  const slug = t => 'th-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  /* Where a page sits: "Gang of Four · Behavioral", "Labs · Lab 1 · Brew & Byte café". */
  const place = c => c.section.title + ' \u00B7 ' + c.group.name.replace(/ \((?:start here|junior|intermediate|advanced)\)$/, '');
  const pages = () => DDD.sections.flatMap(s => s.groups.flatMap(g => g.patterns.map(p => p[0]))).filter(id => DDD.patterns[id]).map(id => ({ id, p: DDD.patterns[id], c: DDD.findCatalogEntry(id) }));

  /* Titles can be searched at once. The glossary, the help and the text of the pages join when all files
     have been loaded, which the first search asks for. */
  let index = null, state = 'titles'; // then 'loading', 'full' or 'failed'
  function loadAll() {
    if (state === 'loading' || state === 'full') return;
    state = 'loading';
    DDD.loader.load(DDD.loader.everything()).then(() => { state = 'full'; }, () => { state = 'failed'; }).then(() => { index = null; if (dlg && dlg.open) render(); });
  }
  function build() {
    if (index) return index;
    index = [];
    const add = e => { e.t = norm(e.title); e.tw = e.t.split(' '); e.a = norm(e.alias || ''); e.d = norm(e.desc || ''); e.w = norm(e.where || ''); index.push(e); };
    for (const { id, p, c } of pages()) {
      const lab = p.section === 'labs';
      add({ type: lab ? 'lab' : 'page', title: c.name, alias: `${p.name !== c.name ? p.name : ''} ${c.story || ''} ${Object.keys(c.terms || {}).join(' ')} ${p.short || ''} ${(p.lesson && p.lesson.pattern && p.lesson.pattern.aka) || ''} ${ALIASES[id] || ''}`, desc: p.tagline, extra: c.intent, where: place(c), color: c.section.color, href: `#/${p.section}/${id}`, src: p });
      if (p.lesson) p.lesson.concepts.forEach((k, i) => add({ type: 'idea', title: k.title, desc: strip(k.name || ''), where: 'In: ' + c.name, color: c.section.color, href: `#/${p.section}/${id}/learn`, anchor: `${id}-c${i + 1}` }));
    }
    const cats = Object.fromEntries(DDD.glossaryCategories || []);
    for (const g of DDD.glossary || []) add({ type: 'term', title: g.term, alias: g.id.replace(/-/g, ' '), desc: glossPlain(g.def), where: 'Glossary \u00B7 ' + cats[g.cat], href: '#/glossary/' + g.id });
    for (const s of DDD.sections) {
      add({ type: 'guide', title: s.title + ' overview', desc: s.subtitle, where: 'Section', color: s.color, href: '#/' + s.id });
      for (const b of (DDD.theory && DDD.theory[s.id]) || []) add({ type: 'guide', title: b.title, desc: b.html ? strip(b.html).slice(0, 400) : b.scope ? strip([b.scope.intro, ...b.scope.learn, ...b.scope.later].join(' ')) : '', where: s.title + ' overview', color: s.color, href: '#/' + s.id, anchor: slug(b.title) });
    }
    for (const d of DDD.distinctions || []) add({ type: 'guide', title: `${d.a} or ${d.b}?`, desc: strip(d.ask), alias: 'difference between versus vs compare', where: 'Fine distinctions', href: '#/distinctions/' + d.id });
    add({ type: 'guide', title: 'Fine distinctions', desc: 'Pairs of concepts that are easy to confuse, with the question that tells them apart.', where: 'Menu', alias: 'difference compare versus confuse', href: '#/distinctions' });
    for (const s of DDD.sections) if (s.id === 'tactical') add({ type: 'guide', title: s.title + ' mixed test', desc: 'Ten random questions from all the quizzes of the section.', alias: 'exam quiz exercise random questions', where: s.title, color: s.color, href: `#/${s.id}/test` });
    for (const x of DDD.help || []) add({ type: 'guide', title: x.title, alias: x.id === 'transfer' ? 'export import sync backup phone' : '', desc: strip(x.html).slice(0, 400), where: 'Help', href: '#/help/' + x.id });
    add({ type: 'guide', title: 'Hidden questions', desc: 'Questions that are hard to say aloud, and the reasonable thoughts that lead to a dead end.', where: 'Menu', alias: 'stuck dead end doubt confused misconception begin start unique name customer expert', href: '#/hidden-questions' });
    add({ type: 'guide', title: 'From DDD or not?', desc: 'What comes from DDD, what is older, and what only stands beside it.', where: 'Menu', alias: 'origin history companion route part of ddd', href: '#/origins' });
    add({ type: 'guide', title: 'Open questions', desc: 'Design questions with two positions that can both be defended.', where: 'Menu', alias: 'debate discussion essay argument trade-off', href: '#/questions' });
    add({ type: 'guide', title: 'Practice by level', desc: 'Every exercise, from recognizing a concept to judging a case without one right answer.', where: 'Menu', alias: 'exercises difficulty easy hard ladder code review find the bug flaw mistake case judge', href: '#/practice' });
    add({ type: 'guide', title: 'DDD in critical systems', desc: 'What each concept offers in nuclear plants, aircraft, satellites and banks, and where its limit is.', where: 'Menu', alias: 'safety nuclear aerospace satellite banking finance space aviation', href: '#/critical' });
    add({ type: 'guide', title: 'All DDD concepts', desc: 'The standard terms of strategic, tactical and technical design, with the lesson for each one.', where: 'Menu', alias: 'terminology patterns map chapters', href: '#/concepts' });
    add({ type: 'guide', title: 'Index', desc: 'Every page, by section or from A to Z.', where: 'Menu', alias: 'contents list all pages', href: '#/index' });
    add({ type: 'guide', title: 'About', desc: 'Who made the app, its sources and its license.', where: 'Menu', alias: 'author creator books license version', href: '#/about' });
    return index;
  }
  /* The full text of a page is prepared on the first search only. */
  const bodyOf = e => {
    if (e.b == null) {
      e.raw = e.src ? strip(prose([e.extra, e.src.learn, e.src.lesson, e.src.sprint, e.src.project], []).join(' ')) : '';
      e.b = ' ' + norm(e.raw);
    }
    return e.b;
  };

  const startsWord = (text, w) => text.startsWith(w) || text.includes(' ' + w);
  function scoreWord(e, w) {
    if (e.tw.includes(w)) return 12;
    if (startsWord(e.t, w)) return 9;
    if (startsWord(e.a, w)) return 8;
    if (w.length > 2 && e.t.includes(w)) return 5;
    if (startsWord(e.d, w)) return 3;
    if (startsWord(e.w, w)) return 2;
    if (w.length > 2 && bodyOf(e).includes(' ' + w)) return 1;
    return 0;
  }
  /* Edit distance, with a swap of two neighbors counting as one mistake. */
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function nearWord(e, w) {
    const max = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0;
    if (!max) return 0;
    let best = 0;
    for (const x of e.tw.concat(e.a.split(' '))) if (Math.abs(x.length - w.length) <= max) { const k = distance(x, w); if (k <= max) best = Math.max(best, 7 - 2 * k); }
    return best;
  }

  /* Returns { list, fuzzy, words }: entries that match every word of the query, best first. */
  function search(q) {
    const n = norm(q), all = n.split(' ').filter(Boolean);
    if (!all.length) return { list: [], words: [] };
    const words = all.some(w => !STOP.has(w)) ? all.filter(w => !STOP.has(w)) : all;
    const phrase = words.join(' ');
    const run = score => build().map(e => {
      let s = 0;
      for (const w of words) { const x = score(e, w); if (!x) return null; s += x; }
      s /= words.length;
      if (e.t === n || e.t === phrase || e.t === n + 's') s += 40;
      else if (e.t.startsWith(phrase + ' ')) s += 5;
      else if (words.length > 1 && e.t.includes(phrase)) s += 8;
      else if (words.length > 1 && e.a.includes(phrase)) s += 6;
      if (e.type !== 'term' && (' ' + e.a + ' ').includes(' ' + phrase + ' ')) s += 10;
      return { e, s: s < 3 ? s : s + (e.type === 'page' ? 2.5 : e.type === 'term' ? 1 : 0) };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    let list = run(scoreWord), fuzzy = false;
    if (!list.length) { list = run((e, w) => scoreWord(e, w) || nearWord(e, w)); fuzzy = list.length > 0; }
    return { list, fuzzy, words };
  }

  /* Text with the matching word starts marked. Works on the original text, so accents stay. */
  function marked(text, words) {
    const out = [];
    text.split(/([^\p{L}\p{N}#+.]+)/u).forEach(part => {
      const n = norm(part), w = n && words.find(x => n.startsWith(x));
      if (w) out.push(h('mark', null, part.slice(0, w.length)), part.slice(w.length)); else out.push(part);
    });
    return out;
  }
  function snippet(e, words) {
    const cut = (t, at) => { const from = Math.max(0, at - 50); const a = from ? t.indexOf(' ', from) + 1 : 0; return (a ? '\u2026' : '') + t.slice(a, a + 150) + (a + 150 < t.length ? '\u2026' : ''); };
    const desc = e.desc || '';
    const hits = t => words.map(w => { const m = [...t.matchAll(/[\p{L}\p{N}#+.]+/gu)].find(x => norm(x[0]).startsWith(w)); return m ? m.index : -1; }).filter(i => i >= 0);
    const inDesc = hits(desc);
    const elsewhere = words.some(w => startsWord(e.t, w) || startsWord(e.a, w) || startsWord(e.w, w));
    if (!inDesc.length && !elsewhere && e.raw) { const b = hits(e.raw); if (b.length) return cut(e.raw, b[0]); }
    return cut(desc, inDesc.length ? Math.min(...inDesc) : 0);
  }

  /* ---------- navigation to a page and, optionally, a part of it ---------- */
  function go(e) {
    const jump = () => {
      const el = e.anchor && document.getElementById(e.anchor);
      if (!el) return;
      window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76));
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    };
    if (location.hash === e.href) { if (e.anchor) jump(); else window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    if (e.anchor) document.addEventListener('ddd:shown', () => setTimeout(jump, 60), { once: true });
    location.hash = e.href;
  }

  /* ---------- dialog ---------- */
  let dlg, input, listEl, countEl, chips, type = 'all', active = -1, shown = [];
  function create() {
    input = h('input', { type: 'text', class: 'search-input', placeholder: 'Search patterns, lessons, terms\u2026', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'searchList', 'aria-autocomplete': 'list', 'aria-label': 'Search the whole app', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    listEl = h('div', { class: 'search-list', id: 'searchList', role: 'listbox', 'aria-label': 'Search results' });
    countEl = h('p', { class: 'search-count muted small', 'aria-live': 'polite' });
    chips = h('div', { class: 'chips search-types' });
    dlg = h('dialog', { class: 'search-dlg', 'aria-label': 'Search' },
      h('div', { class: 'search-box' },
        h('div', { class: 'search-row' }, input, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => dlg.close() }, 'Close')),
        chips, countEl, listEl,
        h('p', { class: 'search-foot muted small' }, h('span', { class: 'search-keys' }, h('kbd', null, '\u2191'), ' ', h('kbd', null, '\u2193'), ' to move, ', h('kbd', null, 'Enter'), ' to open, ', h('kbd', null, 'Esc'), ' to close'),
          h('a', { href: '#/index', onclick: () => dlg.close() }, 'Browse the index \u2192'))));
    document.body.append(dlg);
    input.addEventListener('input', () => { active = 0; render(); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      e.stopPropagation(); // the page behind also listens to the arrow keys
      if (e.target !== input || e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) setActive((active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length, true); }
      else if (e.key === 'Enter' && shown[active]) { e.preventDefault(); openResult(shown[active].e); }
    });
    window.addEventListener('hashchange', () => { if (dlg.open) dlg.close(); });
  }
  const openResult = e => { dlg.close(); go(e); };
  function setActive(i, scroll) {
    active = i;
    shown.forEach((r, k) => { r.el.classList.toggle('on', k === i); r.el.setAttribute('aria-selected', k === i); });
    if (shown[i]) { input.setAttribute('aria-activedescendant', shown[i].el.id); if (scroll) shown[i].el.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  }
  function render() {
    const q = input.value, { list, fuzzy, words } = search(q);
    listEl.innerHTML = ''; chips.innerHTML = ''; shown = [];
    listEl.scrollTop = 0;
    if (!norm(q)) {
      type = 'all'; countEl.textContent = '';
      listEl.append(h('div', { class: 'search-empty' }, h('p', { class: 'muted' }, 'Try one of these:'),
        h('div', { class: 'chips' }, ...['aggregate', 'value object', 'bounded context', 'invariant', 'object-oriented', 'EF Core'].map(x => h('button', { type: 'button', class: 'chip', onclick: () => { input.value = x; active = 0; render(); input.focus(); } }, x)))));
      setActive(-1); return;
    }
    const by = Object.fromEntries(TYPES.map(([t]) => [t, list.filter(r => r.e.type === t)]));
    if (type !== 'all' && !by[type].length) type = 'all';
    if (list.length) [['all', 'All', list.length], ...TYPES.filter(([t]) => by[t].length).map(([t, n]) => [t, n, by[t].length])].forEach(([t, n, c]) =>
      chips.append(h('button', { type: 'button', class: 'chip' + (t === type ? ' on' : ''), 'aria-pressed': String(t === type), onclick: () => { type = t; active = 0; render(); input.focus(); } }, `${n} (${c})`)));
    const partial = state === 'loading' ? 'Loading the text of all pages: more results in a moment.' : state === 'failed' ? 'No connection: only titles are searched.' : '';
    countEl.textContent = !list.length ? partial : [fuzzy ? `No exact match for \u201C${q.trim()}\u201D. Closest results:` : '', partial].filter(Boolean).join(' ');
    if (!list.length && state === 'loading') { setActive(-1); return; }
    if (!list.length) {
      listEl.append(h('p', { class: 'search-empty muted' }, `Nothing found for \u201C${q.trim()}\u201D. Try fewer or simpler words, or browse the index.`));
      setActive(-1); return;
    }
    const groups = type === 'all' ? TYPES.map(([t]) => t).filter(t => by[t].length).sort((a, b) => by[b][0].s - by[a][0].s) : [type];
    for (const t of groups) {
      const max = type === 'all' ? 5 : 50, rows = by[t].slice(0, max);
      const g = h('div', { role: 'group', 'aria-label': TYPE_NAME[t] }, h('div', { class: 'search-group', 'aria-hidden': 'true' }, TYPE_NAME[t]));
      for (const { e } of rows) {
        const r = { e }, k = shown.length;
        r.el = h('a', { class: 'search-hit' + (e.color ? ' c-' + e.color : ''), id: 'sr-' + k, role: 'option', tabindex: '-1', href: e.href, onclick: ev => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); openResult(e); }, onmousemove: () => { if (active !== k) setActive(k); } },
          h('span', { class: 'search-top' }, h('b', null, ...marked(e.title, words)), h('small', null, e.where)),
          h('span', { class: 'search-desc' }, ...marked(snippet(e, words), words)));
        shown.push(r); g.append(r.el);
      }
      if (type === 'all' && by[t].length > max) g.append(h('button', { type: 'button', class: 'search-more', onclick: () => { type = t; active = 0; render(); input.focus(); } }, `Show all ${by[t].length}`));
      listEl.append(g);
    }
    setActive(Math.min(Math.max(active, 0), shown.length - 1));
  }
  function open() {
    if (!dlg) create();
    if (dlg.open) return;
    loadAll();
    active = 0; dlg.showModal(); render(); input.focus(); input.select();
  }

  const btn = document.getElementById('searchBtn');
  if (btn) {
    btn.addEventListener('click', open);
    if (/Mac|iPhone|iPad/.test(navigator.platform)) { btn.querySelector('kbd').textContent = '\u2318K'; btn.title = 'Search (\u2318K)'; }
  }
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === 'k') { e.preventDefault(); if (dlg && dlg.open) dlg.close(); else open(); return; }
    if (k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(dlg && dlg.open) && !e.target.closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); open(); }
  }, true);

  /* ---------- Index page ---------- */
  /* A sprint is filed under its subject, not under "S" for Sprint. */
  const indexName = (p, c) => p.kind === 'sprint' ? c.name.replace(/^(Sprint \d+): (.+)$/, '$2') : c.name;
  const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base', ignorePunctuation: true });
  const VIEW_KEY = 'ddd.index';
  function viewIndex(main, { isDone }) {
    let view = 'section', terms = false;
    try { view = localStorage.getItem(VIEW_KEY) === 'az' ? 'az' : 'section'; } catch { /* private mode */ }
    const items = pages().map(({ id, p, c }) => ({ name: indexName(p, c), href: `#/${p.section}/${id}`, sec: c.section, group: c.group, done: isDone(id), note: p.kind === 'sprint' ? `${c.group.name.split(' \u00B7 ')[0]}, ${c.name.split(':')[0].toLowerCase()}` : c.group.optional ? 'Optional' : '' }));
    const glossary = DDD.glossary.map(g => ({ name: g.term, href: '#/glossary/' + g.id, term: true }));
    const body = h('div');
    const row = (x, withSec) => h('li', null, h('a', { href: x.href }, x.name), x.done ? h('span', { class: 'tick', 'aria-label': 'completed' }, '\u2713') : null,
      h('small', { class: 'muted' }, x.term ? 'Glossary' : [withSec ? x.sec.title : '', x.note].filter(Boolean).join(' \u00B7 ')));
    const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 76 }); };
    const views = [['section', 'By section'], ['az', 'A to Z']].map(([v, label]) => h('button', { type: 'button', class: 'chip', 'data-v': v, onclick: () => { view = v; try { localStorage.setItem(VIEW_KEY, v); } catch { /* private mode */ } draw(); } }, label));
    const box = h('input', { type: 'checkbox', onchange: e => { terms = e.target.checked; draw(); } });
    const boxLabel = h('label', { class: 'index-terms small' }, box, ' Include the glossary terms');
    const nav = h('nav', { class: 'gloss-az', 'aria-label': 'Jump to' });
    const count = h('span', { class: 'muted small', 'aria-live': 'polite' });
    function draw() {
      views.forEach(b => { const on = b.dataset.v === view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      boxLabel.hidden = view !== 'az';
      body.innerHTML = ''; nav.innerHTML = '';
      nav.classList.toggle('index-secs', view === 'section');
      if (view === 'section') {
        for (const s of DDD.sections) {
          const mine = items.filter(x => x.sec === s);
          nav.append(h('a', { href: '#/index', onclick: jump('ix-' + s.id) }, s.title));
          // Labs keep their order: sprints only make sense one after the other.
          const lists = s.id === 'labs' ? s.groups.map(g => [g.name, mine.filter(x => x.group === g)]) : [['', mine.slice().sort(byName)]];
          body.append(h('section', { class: 'panel index-sec c-' + s.color, id: 'ix-' + s.id },
            h('h2', null, h('a', { href: '#/' + s.id }, s.title), h('small', { class: 'muted' }, ` ${mine.length} pages`)),
            ...lists.flatMap(([n, xs]) => [n ? h('h3', null, n) : null, h('ul', { class: 'index-list' }, ...xs.map(x => row(x, false)))])));
        }
        count.textContent = `${items.length} pages`;
      } else {
        const all = items.concat(terms ? glossary : []).sort(byName);
        const letter = x => { const c = (norm(x.name)[0] || '#').toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
        const letters = [...new Set(all.map(letter))].sort();
        for (const L of letters) {
          const id = 'ix-' + (L === '#' ? 'num' : L);
          nav.append(h('a', { href: '#/index', onclick: jump(id) }, L));
          body.append(h('section', { class: 'index-letter', id }, h('h2', { class: 'gloss-L' }, L), h('ul', { class: 'index-list' }, ...all.filter(x => letter(x) === L).map(x => row(x, true)))));
        }
        count.textContent = terms ? `${items.length} pages and ${glossary.length} terms` : `${items.length} pages`;
      }
    }
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Index')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Index'),
        h('p', { class: 'lead' }, 'Every page of the school in one place. Looking for something specific? ', h('button', { type: 'button', class: 'link-btn', onclick: open }, 'Search'), ' is faster.')),
      h('div', { class: 'panel gloss-tools' }, h('div', { class: 'gloss-search-row' }, h('div', { class: 'chips' }, ...views), boxLabel, count), nav),
      body);
    draw();
  }

  DDD.search = { open, query: search, viewIndex };
})();
