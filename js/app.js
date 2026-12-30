/* App shell: routing, navigation, views, quizzes, progress, theme, PWA. */
(function () {
  const h = DDD.h;
  const $ = s => document.querySelector(s);
  const main = $('#main');
  const sidebar = $('#sidebar');

  /* ---------- progress (localStorage) ---------- */
  const KEY = 'ddd.progress.v1';
  const progress = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  progress.visited = progress.visited || {};
  progress.quiz = progress.quiz || {};
  progress.tests = progress.tests || {};
  progress.pairs = progress.pairs || {}; // Fine distinctions: pair id -> true once every example was sorted right
  progress.practice = progress.practice || {}; // Practice tab: page id -> { step number: true }
  const save = () => localStorage.setItem(KEY, JSON.stringify(progress));
  const isDone = id => (progress.quiz[id] && progress.quiz[id].best >= 0.8);
  const available = id => !!DDD.patterns[id];
  const testPassed = secId => !!progress.tests[secId] && progress.tests[secId].best >= 0.8;
  function sectionStats(sec) {
    const ids = sec.groups.filter(g => !g.optional).flatMap(g => g.patterns.map(p => p[0])).filter(id => !(DDD.patterns[id] && DDD.patterns[id].kind === 'labproject'));
    const av = ids.filter(available);
    // The mixed test of a section is one more step of its progress.
    const test = hasTest(sec) ? 1 : 0, pages = av.filter(isDone).length;
    return { total: ids.length + test, available: av.length, steps: av.length + test, pages, done: pages + (test && testPassed(sec.id) ? 1 : 0) };
  }

  /* ---------- toast ---------- */
  let toastTimer;
  DDD.toast = (msg, action) => {
    const t = $('#toast');
    t.innerHTML = '';
    t.append(h('span', null, msg));
    if (action) t.append(h('button', { class: 'btn btn-sm btn-primary', onclick: () => { action.fn(); t.hidden = true; } }, action.label));
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, action ? 12000 : 2600);
  };

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.setItem('ddd.theme', t);
  });

  /* ---------- mobile nav ---------- */
  const menuBtn = $('#menuBtn'), scrim = $('#scrim');
  const setNav = open => {
    document.body.classList.toggle('nav-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    scrim.hidden = !open;
  };
  menuBtn.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  scrim.addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

  /* ---------- sidebar ---------- */
  // Every section starts collapsed on load; what the reader opens stays open while they navigate. Inside a section of lessons
  // the chapters are plain headings, so that opening it shows all its concepts by name. Each project of the Labs opens on its own.
  const openSecs = new Set(), openGroups = new Set();
  const keepOpen = (details, set, key) => details.addEventListener('toggle', () => { if (details.open) set.add(key); else set.delete(key); });
  function renderSidebar(route) {
    sidebar.innerHTML = '';
    sidebar.append(h('a', { class: 'side-link home' + (route.view === 'home' ? ' active' : ''), href: '#/' }, 'Home'),
      h('a', { class: 'side-link home' + (route.view === 'concepts' ? ' active' : ''), href: '#/concepts' }, 'All DDD concepts'),
      h('a', { class: 'side-link home' + (route.view === 'origins' ? ' active' : ''), href: '#/origins' }, 'From DDD or not?'),
      h('a', { class: 'side-link home' + (route.view === 'critical' ? ' active' : ''), href: '#/critical' }, 'DDD in critical systems'),
      h('a', { class: 'side-link home' + (route.view === 'distinctions' ? ' active' : ''), href: '#/distinctions' }, 'Fine distinctions'),
      h('a', { class: 'side-link home' + (route.view === 'hidden' ? ' active' : ''), href: '#/hidden-questions' }, 'Hidden questions'),
      h('a', { class: 'side-link home' + (route.view === 'questions' ? ' active' : ''), href: '#/questions' }, 'Open questions'),
      h('a', { class: 'side-link home' + (route.view === 'exercises' ? ' active' : ''), href: '#/practice' }, 'Practice by level'));
    for (const sec of DDD.sections) {
      const st = sectionStats(sec);
      const d = h('details', { class: 'side-sec c-' + sec.color, open: openSecs.has(sec.id) });
      keepOpen(d, openSecs, sec.id);
      d.append(h('summary', null, h('span', null, sec.title), h('span', { class: 'side-count' }, st.available ? `${st.done}/${st.steps}` : 'soon')));
      d.append(h('a', { class: 'side-link overview' + (route.view === 'section' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}` }, 'Overview'));
      if (hasTest(sec)) d.append(h('a', { class: 'side-link overview' + (route.view === 'test' && route.section === sec.id ? ' active' : ''), href: `#/${sec.id}/test` }, 'Mixed test', testPassed(sec.id) ? h('span', { class: 'tick', 'aria-label': 'passed' }, '\u2713') : null));
      for (const g of sec.groups) {
        const key = sec.id + '/' + g.name, current = g.patterns.some(([id]) => id === route.pattern) ? ' current' : '';
        let box;
        if (sec.id === 'labs') {
          box = h('details', { class: 'side-group', open: openGroups.has(key) });
          keepOpen(box, openGroups, key);
          box.append(h('summary', { class: current.trim() }, h('span', null, g.name)));
        } else box = h('div', { class: 'side-chapter', role: 'group', 'aria-label': g.name }, sec.groups.length > 1 ? h('div', { class: 'side-chapter-name' + current, 'aria-hidden': 'true' }, g.name) : null);
        for (const [id, name] of g.patterns) {
          if (available(id)) box.append(h('a', { class: 'side-link' + (route.pattern === id ? ' active' : ''), href: `#/${sec.id}/${id}` }, name, isDone(id) ? h('span', { class: 'tick', 'aria-label': 'completed' }, '\u2713') : null));
          else box.append(h('span', { class: 'side-link soon', title: 'Coming soon' }, name));
        }
        d.append(box);
      }
      sidebar.append(d);
    }
    sidebar.append(h('div', { class: 'side-guide' },
      ...[['index', 'Index'], ['glossary', 'Glossary'], ['help', 'Help'], ['about', 'About']].map(([v, label]) =>
        h('a', { class: 'side-link' + (route.view === v ? ' active' : ''), href: '#/' + v }, label))));
  }

  /* ---------- phones: fit wide diagrams on demand, show that tab bars scroll ---------- */
  const FIT_KEY = 'ddd.fit';
  let fitAll = (() => { try { return localStorage.getItem(FIT_KEY) === '1'; } catch { return false; } })();
  function applyFit(wrap) {
    wrap.classList.toggle('fit', fitAll);
    const b = wrap.previousElementSibling;
    if (b && b.classList.contains('fit-toggle')) {
      b.textContent = fitAll ? '\u2194 Actual size' : '\u2922 Fit to screen';
      b.setAttribute('aria-pressed', fitAll);
    }
  }
  function enhance(root) {
    root.querySelectorAll('.diagram-scroll:not([data-fit])').forEach(wrap => {
      wrap.dataset.fit = '1';
      const btn = h('button', { type: 'button', class: 'fit-toggle', onclick: () => {
        fitAll = !fitAll;
        try { localStorage.setItem(FIT_KEY, fitAll ? '1' : '0'); } catch { /* private mode */ }
        document.querySelectorAll('.diagram-scroll[data-fit]').forEach(applyFit);
      } });
      wrap.before(btn);
      applyFit(wrap);
    });
    root.querySelectorAll('svg:not([role]):not([aria-hidden])').forEach(svg => {
      const box = svg.getBoundingClientRect();
      if (svg.closest('button, a')) { svg.setAttribute('aria-hidden', 'true'); return; } // icons inside labelled controls
      if ((box.width && box.width < 60) || +svg.getAttribute('width') < 60) { svg.setAttribute('aria-hidden', 'true'); return; } // legend samples next to their text
      const head = svg.closest('section, .panel, figure');
      const title = head && head.querySelector('h2, h3, figcaption');
      const names = [...new Set([...svg.querySelectorAll('g[data-id] text')].map(t => t.textContent.trim()).filter(Boolean))].slice(0, 8);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', (title ? title.textContent.trim() : 'Diagram') + (names.length ? ': ' + names.join(', ') : ''));
    });
    root.querySelectorAll('.tabs:not([data-more])').forEach(tabs => {
      tabs.dataset.more = '1';
      const upd = () => tabs.classList.toggle('more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
      tabs.addEventListener('scroll', upd, { passive: true });
      new ResizeObserver(upd).observe(tabs);
      upd();
    });
  }
  new MutationObserver(() => enhance(main)).observe(main, { childList: true, subtree: true });

  /* ---------- routing ---------- */
  function parse() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length) return { view: 'home' };
    if (parts[0] === 'help') return { view: 'help', anchor: parts[1] || null };
    if (parts[0] === 'about') return { view: 'about' };
    if (parts[0] === 'index') return { view: 'index' };
    if (parts[0] === 'concepts') return { view: 'concepts' };
    if (parts[0] === 'history') return { view: 'section', section: 'why', anchor: 'th-where-the-ideas-come-from' };
    if (parts[0] === 'origins') return { view: 'origins' };
    if (parts[0] === 'critical') return { view: 'critical' };
    if (parts[0] === 'hidden-questions') return { view: 'hidden' };
    if (parts[0] === 'questions') return { view: 'questions' };
    if (parts[0] === 'practice') return { view: 'exercises' };
    if (parts[0] === 'distinctions') return { view: 'distinctions', anchor: parts[1] || null };
    if (parts[0] === 'glossary') return { view: 'glossary', anchor: parts[1] ? decodeURIComponent(parts[1]) : null };
    // A page may have moved to another section since a link to it was shared: its id decides, not the section in the link.
    const secId = Object.hasOwn(DDD.movedSections, parts[0]) ? DDD.movedSections[parts[0]] : parts[0];
    let sec = DDD.sections.find(s => s.id === secId);
    if (!sec) return { view: 'home' };
    if (parts[1] && available(parts[1])) sec = DDD.findCatalogEntry(parts[1]).section;
    if (parts[1] === 'test' && hasTest(sec)) return { view: 'test', section: sec.id };
    if (!parts[1]) return { view: 'section', section: sec.id };
    if (!available(parts[1])) return { view: 'section', section: sec.id };
    if (DDD.patterns[parts[1]].stub) return { view: 'pattern', section: sec.id, pattern: parts[1], tab: null }; // its tabs are known once it is loaded
    const tl = tabsFor(DDD.patterns[parts[1]]);
    return { view: 'pattern', section: sec.id, pattern: parts[1], tab: tl.some(t => t[0] === parts[2]) ? parts[2] : tl[0][0] };
  }

  /* The name of the page in the browser tab, the history and bookmarks. */
  function pageTitle(r) {
    const sec = DDD.sections.find(s => s.id === r.section);
    const name = r.view === 'pattern' ? `${DDD.patterns[r.pattern].name} \u00B7 ${sec.title}` : r.view === 'section' ? sec.title : r.view === 'test' ? `${sec.title} mixed test`
      : { index: 'Index', concepts: 'All DDD concepts', origins: 'From DDD or not?', critical: 'DDD in critical systems', hidden: 'Hidden questions', questions: 'Open questions', exercises: 'Practice by level', distinctions: 'Fine distinctions', glossary: 'Glossary', help: 'Help', about: 'About' }[r.view];
    return (name ? name + ' \u00B7 ' : '') + 'DDD School';
  }

  let lastKey = '', lastRoute = { view: 'home' };
  function clearMain() {
    main.innerHTML = '';
    main._pattern = null;
    lastKey = '';
  }

  /* Loads the files a page needs and then shows it, unless the reader has moved on. The previous page
     stays until then; a message appears only when it takes long enough to notice. */
  let visit = 0, failed = false;
  function loadThenRoute(files, mine) {
    const slow = setTimeout(() => {
      clearMain();
      main.append(h('p', { class: 'page-loading muted', role: 'status' }, 'Loading\u2026'));
    }, 200);
    const done = then => () => { clearTimeout(slow); if (mine === visit) then(); };
    DDD.loader.load(files).then(done(route), done(() => {
      failed = true;
      clearMain();
      main.append(h('section', { class: 'panel', role: 'alert' },
        h('h1', null, 'This page could not be loaded'),
        h('p', null, 'It is not saved on this device yet, and there is no connection. After one complete visit online, every page opens offline.'),
        h('button', { type: 'button', class: 'btn btn-primary', onclick: route }, 'Try again')));
    }));
  }
  addEventListener('online', () => { if (failed) route(); });

  function route() {
    const r = parse();
    // An old link gets its new address, so that bookmarks and copied links are right from now on.
    const [, first, rest] = location.hash.match(/^#\/([^/]+)(.*)$/) || [];
    if (r.section && first !== r.section && first !== 'history') history.replaceState(null, '', `#/${r.section}${rest}`);
    const key = [r.view, r.section, r.pattern].join('/');
    const mine = ++visit;
    failed = false;
    renderSidebar(r);
    setNav(false);
    document.title = pageTitle(r);
    const navKey = r.view === 'home' ? 'home' : r.section;
    document.querySelectorAll('#bottomNav a').forEach(a => { const on = a.dataset.nav === navKey; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    lastRoute = r;
    const files = DDD.loader.missing(DDD.loader.filesFor(r));
    if (files.length) { loadThenRoute(files, mine); return; }
    if (key === lastKey && ['help', 'glossary', 'distinctions'].includes(r.view)) { jumpTo(r.anchor); return; }
    if (key === lastKey && r.view === 'pattern') { showTab(r.tab); return; }
    clearMain();
    lastKey = key;
    if (r.view === 'home') viewHome();
    else if (r.view === 'section') viewSection(DDD.sections.find(s => s.id === r.section));
    else if (r.view === 'test') viewTest(DDD.sections.find(s => s.id === r.section));
    else if (r.view === 'help') viewHelp();
    else if (r.view === 'distinctions') viewDistinctions();
    else if (r.view === 'about') viewAbout();
    else if (r.view === 'index') DDD.search.viewIndex(main, { isDone });
    else if (r.view === 'concepts') viewConcepts();
    else if (r.view === 'critical') viewCritical();
    else if (r.view === 'origins') viewOrigins();
    else if (r.view === 'hidden') viewHidden();
    else if (r.view === 'questions') viewQuestions();
    else if (r.view === 'exercises') viewExercises();
    else if (r.view === 'glossary') viewGlossary();
    else viewPattern(DDD.patterns[r.pattern], r.tab);
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    // After a reload, a slow browser restores the old scroll position late, and would undo the jump.
    history.scrollRestoration = r.anchor ? 'manual' : 'auto';
    if (r.anchor) jumpTo(r.anchor);
    document.dispatchEvent(new Event('ddd:shown'));
  }
  window.addEventListener('hashchange', route);

  /* ---------- views ---------- */
  /* Ids of the pages in some groups of a section (lab project landing pages are not counted). */
  function groupIds(secId, pick) {
    const sec = DDD.sections.find(x => x.id === secId);
    if (!sec) return [];
    return sec.groups.filter(g => !pick || pick(g.name)).flatMap(g => g.patterns.map(p => p[0]))
      .filter(id => available(id) && DDD.patterns[id].kind !== 'labproject');
  }
  /* A learning path: each step links to its first page not yet completed. */
  function pathStep(n, title, sub, secId, ids) {
    if (!ids.length) return h('li', { class: 'path-step soon' },
      h('div', { class: 'path-link' },
        h('span', { class: 'path-num', 'aria-hidden': 'true' }, String(n)),
        h('span', { class: 'path-text' }, h('b', null, title), h('small', null, sub)),
        h('span', { class: 'path-count soon-pill' }, 'Soon')));
    const done = ids.filter(isDone).length, next = ids.find(id => !isDone(id));
    const href = next ? `#/${DDD.patterns[next].section}/${next}` : `#/${secId}`;
    const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    return h('li', { class: 'path-step' + (done && done === ids.length ? ' done' : '') },
      h('a', { href },
        h('span', { class: 'path-num', 'aria-hidden': 'true' }, done && done === ids.length ? '\u2713' : String(n)),
        h('span', { class: 'path-text' }, h('b', null, title), h('small', null, sub)),
        h('span', { class: 'path-count', title: `${done} of ${ids.length} completed` }, `${done}/${ids.length}`),
        h('span', { class: 'path-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${pct}%` }))));
  }
  function viewHome() {
    const lastId = progress.last && DDD.patterns[progress.last] ? progress.last : null;
    const lessons = DDD.sections.filter(s => s.id !== 'labs').flatMap(s => groupIds(s.id)), labs = groupIds('labs');
    const parts = DDD.sections.filter(x => x.id !== 'labs');
    const allReady = DDD.sections.every(x => { const st = sectionStats(x); return st.steps === st.total; });
    main.append(
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow' }, 'Domain-Driven Design \u00B7 C# and .NET 10 \u00B7 Works offline'),
        h('h1', null, 'Learn DDD by ', h('span', { class: 'grad' }, 'repairing a system that contradicts itself')),
        h('p', { class: 'lead' }, 'NEXUS-1 is a demonstrator of a power plant console. Two of its screens name two different causes for the same incident. You will find out why, give every word one meaning, and move the rules into C# code that can\u2019t be talked out of them.'),
        h('div', { class: 'hero-actions' },
          h('a', { class: 'btn btn-primary btn-lg', href: lastId ? `#/${DDD.patterns[lastId].section}/${lastId}` : '#/why/how-we-got-here' }, lastId ? `Continue: ${DDD.patterns[lastId].name}` : 'Start with lesson 1'),
          h('a', { class: 'btn btn-lg', href: '#/why/ood-and-ddd' }, 'OOD and DDD: what each is for'),
          h('a', { class: 'btn btn-lg', href: '#/distinctions' }, 'Fine distinctions'),
          h('a', { class: 'btn btn-lg', href: '#/labs' }, 'C# projects'),
          h('button', { type: 'button', class: 'btn btn-lg', 'data-install': '', 'aria-haspopup': 'dialog' }, '\u21E9 Install for offline use')),
        h('p', { class: 'muted small hero-help' }, 'You need to read C#. You don\u2019t need to know DDD or anything about power plants. For technical design it helps if you have used EF Core once. New here? Read ', h('a', { href: '#/help' }, 'how to use the app'), '.')),
      h('section', { class: 'panel prose why-school', id: 'why-this-school' },
        h('h2', null, 'Why this school exists'),
        h('p', null, 'DDD is not a catalog of patterns. It is a way of thinking. This school wants to help you with four things that a list of patterns can\u2019t give you:'),
        h('ul', null,
          h('li', null, h('a', { href: '#/distinctions' }, 'tell apart ideas'), ' that look alike,'),
          h('li', null, 'know ', h('a', { href: '#/origins' }, 'where each idea comes from'), ', and what is not DDD at all,'),
          h('li', null, 'notice ', h('a', { href: '#/hidden-questions' }, 'where a reasonable thought goes wrong'), ','),
          h('li', null, 'look for ', h('a', { href: '#/whole/design-smells' }, 'the cause behind a symptom'), ', as a good doctor does.')),
        h('p', null, 'Together they are a kind of judgment, and even experienced people sometimes lack it.'),
        h('p', null, h('b', null, 'This is the aim, and not a result.'), ' Whether the school achieves it is not known yet.')),
      h('div', { class: 'card news-card c-cyan' },
        h('span', { class: 'pill news-pill' }, 'What is ready'),
        h('span', null, `${lessons.length} lessons and ${labs.length} project sprints. ${DDD.timeText()}${allReady ? '' : ' The pages marked \u201CComing soon\u201D show the road ahead.'}`)),
      h('section', { class: 'paths', 'aria-label': 'Start here' },
        h('div', { class: 'panel path c-indigo' },
          h('h2', null, 'Start here'), h('p', { class: 'muted' }, 'Follow the parts in order. Some lessons end with a button that takes you to the project, to use what you have learned. Each step opens the next page you haven\u2019t completed.'),
          h('ol', { class: 'path-steps' },
            ...parts.map((s, i) => pathStep(i + 1, s.title, s.subtitle, s.id, groupIds(s.id))),
            pathStep(parts.length + 1, 'The projects', 'Real .NET code with failing tests. NEXUS-1 goes with the lessons. The bank is for afterwards.', 'labs', labs)))),
      h('h2', { class: 'group-title' }, 'The concepts of DDD'),
      h('p', { class: 'muted' }, 'Go straight to the one you need. More terms, such as shared kernel or knowledge level, are on ', h('a', { href: '#/concepts' }, 'All DDD concepts'), '.'),
      h('section', { class: 'cards sections' }, ...DDD.sections.map(sec => {
        const st = sectionStats(sec);
        const shown = sec.groups.map(g => [g.name, sec.id === 'labs' ? g.patterns.filter(([id]) => available(id) && DDD.patterns[id].kind === 'labproject') : g.patterns]).filter(([, ps]) => ps.length);
        return h('div', { class: 'card sec-card c-' + sec.color },
          h('div', { class: 'sec-card-top' }, h('h2', null, h('a', { href: `#/${sec.id}` }, sec.title)), h('span', { class: 'pill' }, st.available ? `${st.available} ready` : 'Coming soon')),
          h('p', null, sec.subtitle),
          h('ul', { class: 'sec-card-list' }, ...shown.flatMap(([, ps]) => ps.map(([id, name]) => h('li', null, available(id) ? h('a', { href: `#/${sec.id}/${id}` }, name, isDone(id) ? h('span', { class: 'tick', 'aria-label': 'completed' }, ' \u2713') : null) : name)))),
          h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': st.total, 'aria-valuenow': st.done, 'aria-label': `${sec.title} progress` }, h('span', { style: `width:${(st.done / st.total) * 100}%` })),
          h('small', null, `${st.pages} completed`));
      })),
      h('section', { class: 'features' },
        feature('\u2260', 'Fine distinctions', 'An entity or a value object? Validation or an invariant? Pairs that are easy to confuse, each with one question that tells them apart.'),
        feature('\u2694', 'Things you can break', 'Send commands to an aggregate and see which rule says no. Then try the same on code without one.'),
        feature('{ }', 'C# that compiles', 'Every class in the exercises and the project is built automatically with .NET 10.'),
        feature('\u2697', 'A project that grows', 'Each solution is the start of the next sprint, as at work.'),
        feature('\u2713', 'Quizzes and progress', h('span', null, 'Score 80% or more to complete a lesson. Progress stays on this device; you can ', h('a', { href: '#/help/transfer' }, 'move it to another one'), '.')),
        feature('\u21E9', 'Install and go offline', 'Press Install in the top bar and study without a connection.')));
  }

  const feature = (icon, title, text) => h('div', { class: 'feature' }, h('div', { class: 'feature-icon', 'aria-hidden': 'true' }, icon), h('h3', null, title), h('p', null, text));

  /* Every established term of DDD, by part and chapter, with the lesson that explains it. */
  /* From DDD, older, or a companion: the same three marks everywhere. They lead to the page that explains them. */
  const originPill = kind => h('a', { class: 'pill origin-' + kind, href: '#/origins', title: 'From DDD or not?' }, DDD.originNames[kind]);

  /* What comes from DDD, what is older and what only stands beside it (js/origins.js). */
  function viewOrigins() {
    const lesson = id => { const c = DDD.findCatalogEntry(id); return h('a', { href: `#/${c.section.id}/${id}` }, c.name); };
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'From DDD or not?')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'From DDD or not?'),
        h('p', { class: 'lead' }, 'Clean architecture, event sourcing, repositories, sagas: which of them are DDD? Many people aren\u2019t sure. Here is a clear answer for each one, with the route that the idea has taken.')),
      h('section', { class: 'panel prose' }, h('h2', null, 'The short answer'),
        h('ul', null, ...DDD.originGroups.map(g => h('li', null, originPill(g.kind), ' ', g.lead))),
        DDD.figureEl(DDD.originFigure()),
        h('p', null, h('b', null, 'A quick test. '), 'Ask two questions. Was it there before 2003? Then DDD didn\u2019t invent it. Can you leave it out and still work on language, borders and rules with the experts? Then it stands beside DDD.')),
      ...DDD.originGroups.map(g => h('section', { class: 'panel prose routes', id: 'origins-' + g.kind }, h('h2', null, g.title), h('p', { class: 'muted' }, g.lead),
        ...g.entries.map(e => h('article', { class: 'route-item' }, h('h3', null, e.name, e.near ? h('span', { class: 'pill companion' }, 'from the DDD community') : null),
          h('ol', { class: 'route' }, ...e.route.map(([when, what]) => h('li', null, h('b', null, when), h('span', null, what)))),
          h('p', null, e.say), h('p', { class: 'small muted' }, 'Lesson: ', ...[e.page, ...(e.also || [])].flatMap((id, i) => [i ? ', ' : '', lesson(id)])))))),
      h('section', { class: 'panel prose' }, h('h2', null, 'Try it yourself'), DDD.widgets.orSort()),
      h('section', { class: 'panel prose' }, h('h2', null, 'Why it matters'),
        h('ul', null,
          h('li', null, h('b', null, 'You don\u2019t buy more than you need. '), 'A team that believes that event sourcing is DDD will either build too much, or reject DDD because event sourcing is too expensive.'),
          h('li', null, h('b', null, 'You notice what is missing. '), 'Folders with the names of an onion and an outbox can stand around a model that no expert would recognize.'),
          h('li', null, h('b', null, 'You find the right source. '), 'For a saga, read about messages and databases. For a bounded context, read Evans.')),
        h('p', { class: 'muted small' }, 'The borders between the three groups are our judgment. The years and names are not: they are in the ', h('a', { href: '#/history' }, 'history'), ' and in the sources at the end of each lesson. The three terms that Evans himself marks as new since his book are Domain Events, Partnership and Big Ball of Mud, and the last one comes from an article by Brian Foote and Joseph Yoder.')));
  }

  function viewConcepts() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'All DDD concepts')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'All DDD concepts'),
        h('p', { class: 'lead' }, 'The standard terms, by the part of design they belong to. A name in bold is a lesson. The words under it are explained in the glossary.'),
        h('p', { class: 'muted' }, h('span', { class: 'pill companion' }, 'Companion'), ' marks a pattern that DDD systems often use but that comes from somewhere else. ', h('a', { href: '#/origins' }, 'From DDD or not?'), ' shows the route of every idea.')),
      ...DDD.sections.filter(s => s.id !== 'labs' && !s.synthesis).map(sec => h('section', { class: 'panel concepts c-' + sec.color },
        h('h2', null, h('a', { href: '#/' + sec.id }, sec.title)), h('p', { class: 'muted' }, sec.subtitle),
        h('div', { class: 'concept-grid' }, ...sec.groups.map(g => h('div', null, h('h3', null, g.name),
          h('ul', null, ...g.patterns.map(([id, name]) => {
            const terms = Object.entries(DDD.findCatalogEntry(id).terms);
            return h('li', null, available(id) ? h('a', { class: 'concept-link', href: `#/${sec.id}/${id}` }, name) : h('span', { class: 'muted' }, name), DDD.companions[id] ? h('span', { class: 'pill companion' }, 'Companion') : null,
              terms.length ? h('div', { class: 'concept-terms' }, ...terms.flatMap(([word, term], i) => [i ? ' \u00B7 ' : '', h('a', { href: '#/glossary/' + term }, word)])) : null);
          }))))))));
  }

  /* The "In critical systems" boxes of all lessons on one page. */
  function viewCritical() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'DDD in critical systems')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'DDD in critical systems'),
        h('p', { class: 'lead' }, 'Nuclear plants, aircraft, satellites, banks: what each concept offers there, and where its limit is. Every lesson has such a box. Here they are together.')),
      h('section', { class: 'panel prose critical' }, h('h2', null, 'Read this first'),
        h('p', null, 'What you find here are reasoned arguments, not measured results. It is well documented that misunderstood requirements cause serious faults, and DDD works on exactly that. We found no study that measures if DDD makes a system safer.'),
        h('p', null, 'DDD doesn\u2019t replace hazard analysis, standards such as DO-178C, or formal methods. It fits best in the software around a safety function. The studies are in the ', h('a', { href: '#/why' }, 'overview of Why DDD'), '.')),
      ...DDD.sections.filter(s => s.id !== 'labs').map(sec => h('section', { class: 'panel concepts c-' + sec.color },
        h('h2', null, h('a', { href: '#/' + sec.id }, sec.title)),
        ...sec.groups.flatMap(g => g.patterns).filter(([id]) => (DDD.patterns[id].lesson || {}).critical).map(([id, name]) => h('details', { class: 'crit-item' },
          h('summary', null, name),
          h('div', { class: 'prose', html: DDD.patterns[id].lesson.critical }),
          h('p', null, h('a', { href: `#/${sec.id}/${id}` }, 'Open the lesson \u2192')))))));
  }

  /* The hidden questions of all lessons on one page (js/dead-ends.js). */
  function viewHidden() {
    const lesson = id => { const c = DDD.findCatalogEntry(id); return h('a', { href: `#/${c.section.id}/${id}` }, c.name); };
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Hidden questions')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Hidden questions'),
        h('p', { class: 'lead' }, 'Some questions are hard to say aloud, because everybody else seems to know the answer. If they stay unsaid, a small gap in knowledge and a few reasonable thoughts are enough to end up in a dead end.')),
      h('section', { class: 'panel prose' }, h('h2', null, 'Why clever people get stuck'),
        h('p', null, 'A wrong path rarely begins with a stupid thought. It begins with right ones. Then comes a thought that sounds just as natural and needs something that nobody has told you. Everything after it is logical, and that is why it is so hard to find the mistake.'),
        DDD.figureEl(DDD.deadEndFigure()),
        h('p', null, h('b', null, 'How to use this page. '), 'Read the thoughts and press the first one that you don\u2019t believe. If you find it hard, good: then this question was worth asking.'),
        h('p', { class: 'muted small' }, 'We wrote these paths by thinking about where explanations of DDD leave a gap. They are not the result of a study, and nobody is quoted here.')),
      ...DDD.deadEndGroups.flatMap(([g, title]) => [h('h2', { class: 'dead-group' }, title),
        ...DDD.deadEnds.filter(d => d.group === g).flatMap(d => [DDD.deadEndCard(d), h('p', { class: 'small debate-from' }, 'Read more in the lesson ', lesson(d.page))])]),
      h('section', { class: 'panel prose' }, h('h2', null, 'When you are stuck with a question of your own'),
        h('ol', null, h('li', null, 'Write down your thoughts as short sentences, one below the other.'), h('li', null, 'Ask at each one: how do I know this? Mark the ones where the answer is \u201Ceverybody does it\u201D or \u201Cit is logical\u201D.'),
          h('li', null, 'Take the first mark, not the last one, and try to find a counterexample.'), h('li', null, 'Say the question aloud to one person. If they are silent for a moment, they have it too.'))));
  }

  /* The open questions of all lessons on one page (js/sources.js). */
  function viewQuestions() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Open questions')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Open questions'),
        h('p', { class: 'lead' }, 'Quizzes have one right answer. Design often doesn\u2019t. Here, two positions can be defended, and you have to choose one and give reasons.')),
      h('section', { class: 'panel prose' }, h('h2', null, 'What a good answer contains'),
        h('ul', null, h('li', null, 'A clear decision, in one sentence.'), h('li', null, 'Two reasons that belong to this case, and not to DDD in general.'),
          h('li', null, 'The strongest argument against it, told fairly.'), h('li', null, 'The fact that would make you change your mind.')),
        h('p', { class: 'muted small' }, 'You can use the questions alone or in a group: one half defends the first position, the other half the second one, and then you change sides.')),
      ...DDD.sections.flatMap(s => s.groups.flatMap(g => g.patterns.map(([id, name]) => [s, id, name]))).filter(([, id]) => DDD.debates[id]).flatMap(([s, id, name]) => [
        DDD.debateCard(id), h('p', { class: 'small debate-from' }, 'From the lesson ', h('a', { href: `#/${s.id}/${id}` }, name))]));
  }

  /* Every exercise of every lesson, by level. The levels of a lesson's steps are in js/pages.js, so that no lesson has to be loaded. */
  function viewExercises() {
    const lessons = DDD.sections.map(s => [s, s.groups.flatMap(g => g.patterns).filter(([id]) => (DDD.pageFiles[id] || {}).practice)]).filter(([, list]) => list.length);
    const isStepDone = (id, i) => !!(progress.practice[id] || {})[i];
    const all = lessons.flatMap(([, list]) => list.flatMap(([id]) => DDD.pageFiles[id].practice.map((level, i) => ({ level, done: isStepDone(id, i) }))));
    const body = h('div'), names = DDD.practiceLevels.map(l => l[0]);
    const picks = ['All levels', ...names.map((n, i) => `${i + 1} ${n}`)].map((label, k) => h('button', { type: 'button', class: 'seg-btn', onclick: () => show(k) }, label));
    function show(k) {
      picks.forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); });
      body.replaceChildren(...lessons.flatMap(([s, list]) => {
        const rows = list.map(([id, name]) => {
          const steps = DDD.pageFiles[id].practice.map((level, i) => ({ level, i })).filter(x => !k || x.level === k).sort((a, b) => a.level - b.level || a.i - b.i);
          return steps.length ? h('li', { class: 'ex-row' }, h('a', { href: `#/${s.id}/${id}/practice` }, name), h('span', { class: 'ex-steps' }, ...steps.map(({ level, i }) => {
            const done = isStepDone(id, i);
            return h('a', { class: 'ex-step' + (done ? ' done' : ''), href: `#/${s.id}/${id}/practice`, 'aria-label': `${name}, level ${level}: ${names[level - 1]}${done ? ' (done)' : ''}`, onclick: () => { DDD.practiceStep = { id, step: i }; } }, done ? '\u2713' : String(level));
          }))) : null;
        }).filter(Boolean);
        return rows.length ? [h('section', { class: 'panel' }, h('h2', null, s.title), h('ul', { class: 'ex-list' }, ...rows))] : [];
      }));
    }
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Practice by level')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Practice by level'),
        h('p', { class: 'lead' }, 'Each lesson has a small ladder of exercises. The first step only asks you to recognize something. The last one asks you to decide, and has no right answer.')),
      h('section', { class: 'panel prose' }, h('h2', null, 'The five levels'),
        h('ol', null, ...DDD.practiceLevels.map(([name, text], i) => h('li', null, h('b', null, name), `. ${text} `, h('span', { class: 'muted small' }, `${all.filter(x => x.level === i + 1).length} exercises`)))),
        h('p', null, `${all.filter(x => x.done).length} of ${all.length} exercises done.`),
        h('p', { class: 'muted small' }, 'The order is our own estimate and wasn\u2019t measured with learners. Something from level 4 may be easier for you than something from level 2. After level 5, the C# projects are the next step.')),
      h('div', { class: 'seg ex-filter', role: 'group', 'aria-label': 'Show' }, ...picks), body);
    show(0);
  }

  const badgeClass = p => 'badge-cat cat-' + p.category.toLowerCase().replace(/[^a-z]+/g, '-');
  function patternCard(p) {
    const done = isDone(p.id);
    return h('a', { class: 'card pat-card', href: `#/${p.section}/${p.id}` },
      h('span', { class: badgeClass(p) }, p.category),
      DDD.companions[p.id] ? h('span', { class: 'pill companion' }, 'Companion') : null,
      h('h3', null, p.name, done ? h('span', { class: 'tick' }, ' \u2713') : null),
      h('p', null, p.tagline));
  }

  function viewSection(sec) {
    const st = sectionStats(sec);
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.subtitle),
      h('h1', null, sec.title),
      h('p', { class: 'lead' }, sec.blurb),
      st.available ? null : h('p', { class: 'note' }, 'This section is planned. The list below shows what is coming.')));
    const blocks = (DDD.theory && DDD.theory[sec.id]) || [];
    if (blocks.length) {
      const slug = t => 'th-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const jump = id => e => { e.preventDefault(); const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); };
      main.append(h('nav', { class: 'toc', 'aria-label': 'On this page' }, h('span', { class: 'muted small-label' }, 'On this page:'),
        ...blocks.map(b => h('a', { class: 'chip', href: '#', onclick: jump(slug(b.title)) }, b.title)),
        h('a', { class: 'chip on', href: '#', onclick: jump('patterns-list') }, listTitle(sec) + ' \u2193')));
      main.append(h('div', { class: 'theory' }, ...blocks.map(b => theoryBlock(b, slug(b.title)))));
    }
    main.append(h('h2', { class: 'example-title', id: 'patterns-list' }, h('span', { class: 'eyebrow' }, sec.title), h('br'), listTitle(sec)));
    if (hasTest(sec)) main.append(h('a', { class: 'card callout-card', href: `#/${sec.id}/test` }, h('strong', null, 'Mixed test'), h('span', null, ` ${TEST_SIZE} random questions from the quizzes of this section.` + (progress.tests[sec.id] ? ` Your best: ${Math.round(progress.tests[sec.id].best * 100)}%.` : '') + ' \u2192')));
    for (const g of sec.groups) {
      main.append(h('h2', { class: 'group-title' }, g.name));
      main.append(h('div', { class: 'cards grid' }, ...g.patterns.map(([id, name, intent]) => {
        if (available(id)) return patternCard(DDD.patterns[id]);
        return h('div', { class: 'card pat-card soon', 'aria-disabled': 'true' }, h('span', { class: 'pill soon-pill' }, 'Coming soon'), h('h3', null, name), h('p', null, intent));
      })));
    }
  }

  const listTitle = sec => (sec.id === 'labs' ? 'The projects' : 'The lessons');

  function theoryBlock(b, id) {
    const body = h('div');
    if (b.html) body.innerHTML = b.html;
    if (b.timeline) body.append(h('ol', { class: 'timeline' }, ...b.timeline.map(([y, t]) => h('li', null, h('span', { class: 'tl-year' }, y), h('span', { class: 'tl-text', html: t })))));
    if (b.scope) body.append(scopeBox(b.scope));
    if (b.reading) body.append(readingList(b.reading));
    if (b.widget) body.append(DDD.widgets[b.widget]());
    if (b.after) body.append(h('div', { html: b.after }));
    if (b.figure && DDD.figureEl) body.append(DDD.figureEl(b.figure()));
    return h('section', { class: 'panel prose theory-block', id }, h('h2', null, b.title), body);
  }

  const readingList = items => h('ul', { class: 'reading' }, ...items.map(([r, n]) => h('li', null, h('span', { html: r }), h('span', { class: 'muted' }, ' ' + n))));

  /* An honest frame for a section that is only a part of a large field. */
  function scopeBox({ intro, learn, later, read }) {
    const part = (cls, title, ...content) => h('div', { class: 'scope-part ' + cls }, h('h3', null, title), ...content);
    const list = items => h('ul', null, ...items.map(t => h('li', null, t)));
    return h('div', null, h('p', null, intro),
      h('div', { class: 'scope-grid' },
        part('scope-learn', 'What you will learn', list(learn)),
        part('scope-later', 'What we leave out', list(later), h('p', { class: 'muted small' }, 'You don\u2019t need any of it to follow the lessons.')),
        part('scope-read', 'What to read next', readingList(read))));
  }

  function tabsFor(p) {
    if (!p) return [['learn', 'Learn']];
    if (p.kind === 'sprint') return DDD.labs.tabs;
    if (p.kind === 'labproject') return [['learn', 'Overview']];
    const t = [['learn', 'Learn']];
    if (DDD.pageFiles[p.id].practice) t.push(['practice', 'Practice']);
    if (p.quiz) t.push(['quiz', 'Quiz']);
    return t;
  }

  /* ---------- help & glossary ---------- */
  function jumpTo(anchor) {
    if (!anchor) { window.scrollTo(0, 0); return; }
    const el = document.getElementById('h-' + anchor) || document.getElementById('g-' + anchor) || document.getElementById(anchor);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    requestAnimationFrame(() => {
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
      const far = Math.abs(top - window.scrollY) > 1500;
      window.scrollTo({ top: Math.max(0, top), behavior: far || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    });
  }

  function helpAnchorFor(r) {
    if (r.section === 'labs') return 'labs';
    if (r.view === 'test') return 'quiz';
    if (r.view === 'pattern') return { practice: 'practice', quiz: 'quiz' }[r.tab] || 'learn';
    if (r.view === 'section' || r.view === 'concepts' || r.view === 'origins' || r.view === 'hidden' || r.view === 'critical' || r.view === 'questions') return 'organize';
    if (r.view === 'exercises') return 'practice';
    if (r.view === 'index') return 'search';
    if (r.view === 'glossary' || r.view === 'distinctions') return r.view;
    return 'start';
  }
  $('#helpBtn').addEventListener('click', () => {
    if (lastRoute.view === 'help') { window.scrollTo(0, 0); return; }
    location.hash = '#/help/' + helpAnchorFor(lastRoute);
  });

  function viewHelp() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Help')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Help'),
        h('p', { class: 'lead' }, 'How to get the most out of the app and what every part of a page does. Who made it and why is on the ', h('a', { href: '#/about' }, 'About'), ' page.')),
      h('nav', { class: 'panel help-toc', 'aria-label': 'Help contents' },
        h('ol', null, ...DDD.help.map(s => h('li', null, h('a', { href: '#/help/' + s.id }, h('span', { class: 'toc-ico', 'aria-hidden': 'true' }, s.icon), s.title))))),
      ...DDD.help.map(s => {
        const sec = h('section', { class: 'panel prose help-sec', id: 'h-' + s.id },
          h('h2', null, h('span', { class: 'toc-ico', 'aria-hidden': 'true' }, s.icon), s.title), h('div', { html: s.html }),
          h('p', { class: 'back-top' }, h('a', { href: '#/help' }, 'Back to contents \u2191')));
        const time = sec.querySelector('[data-time]');
        if (time) time.textContent = DDD.timeText() + ' You don\u2019t need all of it at once: the first path above is a good place to stop and look back.';
        const rs = sec.querySelector('[data-reset]');
        if (rs) {
          let armed = false;
          const b = h('button', { class: 'btn', onclick: () => {
            if (!armed) { armed = true; b.textContent = 'Click again to erase all progress'; b.classList.add('btn-danger'); setTimeout(() => { armed = false; b.textContent = 'Reset my progress'; b.classList.remove('btn-danger'); }, 4000); return; }
            progress.visited = {}; progress.quiz = {}; progress.tests = {}; progress.practice = {}; progress.pairs = {}; delete progress.last;
            save(); DDD.transfer.clearLabs(); renderSidebar(lastRoute);
            b.textContent = 'Progress erased'; b.disabled = true; DDD.toast('Your progress has been reset.');
          } }, 'Reset my progress');
          rs.replaceWith(h('div', { class: 'btn-row' }, b));
        }
        const tr = sec.querySelector('[data-transfer]');
        if (tr) tr.replaceWith(transferTools());
        return sec;
      }));
  }

  /* Export and Import buttons (#/help/transfer). The merge rules are in js/progress.js. */
  function transferTools() {
    const status = h('p', { class: 'transfer-status', role: 'status' });
    const say = (msg, kind) => { status.textContent = msg; status.className = 'transfer-status note ' + kind; };
    const file = () => new File([DDD.transfer.pack(progress)], `ddd-school-progress-${new Date().toLocaleDateString('sv')}.json`, { type: 'application/json' }); // sv: YYYY-MM-DD, local time
    function download() {
      const f = file(), url = URL.createObjectURL(f);
      const a = h('a', { href: url, download: f.name });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      say(`Saved as ${f.name}. Send it to your other device and import it there.`, 'ok');
    }
    // No accept filter: phones gray out .json attachments whose type they don't recognize. The content is checked instead.
    const input = h('input', { type: 'file', hidden: true, 'aria-label': 'Progress file', onchange: async () => {
      const f = input.files[0];
      input.value = ''; // so the same file can be chosen again
      if (!f) return;
      try {
        const g = DDD.transfer.merge(progress, DDD.transfer.read(await f.text()));
        save(); renderSidebar(lastRoute);
        const n = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : null);
        const parts = [n(g.completed, 'more page completed', 'more pages completed'), n(g.better, 'better score', 'better scores')].filter(Boolean);
        say(parts.length ? `Imported: ${parts.join(' and ')}.` : g.other ? 'Imported: the pages you opened and the lab boxes you ticked were added.' : 'Nothing to add: this device already has everything in the file.', 'ok');
      } catch (e) { say(e.message, 'bad'); }
    } });
    const canShare = (() => { try { return !!navigator.canShare && navigator.canShare({ files: [file()] }); } catch { return false; } })();
    return h('div', null,
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-primary', onclick: download }, 'Export progress'),
        canShare ? h('button', { type: 'button', class: 'btn', onclick: () => navigator.share({ files: [file()] }).catch(() => {}) }, 'Share the file') : null,
        h('button', { type: 'button', class: 'btn', onclick: () => input.click() }, 'Import progress'), input),
      status);
  }

  function viewAbout() {
    const I = DDD.appInfo;
    const totals = DDD.sections.map(sec => [sec, sectionStats(sec).available]);
    const initials = I.author.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const body = h('section', { class: 'panel prose about-body', html: DDD.about });
    const st = body.querySelector('[data-stats]');
    if (st) {
      const n = Object.keys(DDD.patterns).length; // the same count as the index
      st.append(...totals.filter(([, c]) => c).map(([sec, c]) => h('li', null, h('a', { href: '#/' + sec.id }, h('b', null, String(c)), ` ${c === 1 ? 'page' : 'pages'} in ${sec.title}`))),
        h('li', null, h('b', null, String(n)), ' pages'),
        h('li', null, h('a', { href: '#/glossary' }, h('b', null, String(DDD.glossary.length)), ' glossary terms')));
    }
    body.querySelectorAll('[data-repo]').forEach(a => { a.href = I.repo; });
    const v = body.querySelector('[data-version]');
    if (v) v.textContent = `Version ${I.version} \u00B7 ${I.updated}`;
    const books = DDD.authorBooks || [];
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'About')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'About DDD School'),
        h('p', { class: 'lead' }, 'A free course in Domain-Driven Design with C#. You learn it by repairing a system whose rules and words have drifted apart.')),
      h('section', { class: 'panel creator' },
        h('span', { class: 'creator-mark', 'aria-hidden': 'true' }, initials),
        h('div', null, h('p', { class: 'eyebrow' }, 'Created by'), h('p', { class: 'creator-name' }, I.author),
          h('p', { class: 'creator-note muted' }, 'Author of the NEXUS-1 books and creator of the NEXUS-1 demonstrator that this school is built on.'))),
      books.length ? h('section', { class: 'panel prose', id: 'books' },
        h('h2', null, 'Books by the author'),
        h('p', null, `${I.author} also writes books for engineers, on subjects from software systems to nuclear power. They are published on Leanpub, where you can read a free sample of each.`),
        h('ul', { class: 'books' }, ...books.map(b => h('li', null, h('a', { href: 'https://leanpub.com/' + b.slug, target: '_blank', rel: 'noopener' },
          h('span', { class: 'book-title' }, b.title), b.sub ? h('span', { class: 'book-sub' }, b.sub) : null)))),
        h('p', null, h('a', { class: 'btn', href: I.authorPage, target: '_blank', rel: 'noopener' }, `All ${books.length} books on Leanpub`))) : null,
      body,
      h('footer', { class: 'about-foot muted small' }, `DDD School \u00B7 Created by ${I.author} \u00B7 \u00A9 2026`));
  }

  const glossName = id => { const t = DDD.glossary.find(x => x.id === id); return t ? t.term : id; };
  function glossHtml(def) {
    return def
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, text) => `<a class="gloss-link" href="#/glossary/${id}">${text || glossName(id)}</a>`)
      .replace(/\{\{([^}|]+)(?:\|([^}]+))?\}\}/g, (_, id, text) => { const c = DDD.findCatalogEntry(id); return c ? `<a class="pat-link" href="#/${c.section.id}/${id}">${text || c.name}</a>` : (text || id); });
  }

  function viewGlossary() {
    const G = DDD.glossary.slice().sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
    const letterOf = t => t.term[0].toUpperCase();
    const letters = [...new Set(G.map(letterOf))];
    let cat = 'all';
    const input = h('input', { type: 'search', class: 'gloss-search', placeholder: 'Search terms and definitions\u2026', 'aria-label': 'Search the glossary' });
    const count = h('span', { class: 'muted small', 'aria-live': 'polite' });
    const catBtns = [['all', 'All topics']].concat(DDD.glossaryCategories).map(([id, label]) =>
      h('button', { class: 'chip' + (id === 'all' ? ' on' : ''), 'data-cat': id, 'aria-pressed': id === 'all', onclick: () => { cat = id; catBtns.forEach(b => { const on = b.dataset.cat === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); filter(); } }, label));
    const catName = id => (DDD.glossaryCategories.find(c => c[0] === id) || [0, ''])[1];
    const entries = G.map(t => h('article', { class: 'gloss-entry', id: 'g-' + t.id, 'data-cat': t.cat, 'data-text': (t.term + ' ' + t.def.replace(/<[^>]+>|\[\[|\]\]|\{\{|\}\}/g, ' ')).toLowerCase() },
      h('div', { class: 'gloss-head' }, h('h3', null, h('a', { href: '#/glossary/' + t.id, class: 'gloss-anchor' }, t.term)), h('span', { class: 'gloss-cat' }, catName(t.cat))),
      h('p', { html: glossHtml(t.def) }),
      t.see.length ? h('div', { class: 'chips gloss-see' }, h('span', { class: 'muted small-label' }, 'See also:'), ...t.see.map(id => h('a', { class: 'chip', href: '#/glossary/' + id }, glossName(id)))) : null,
      t.patterns.length ? h('div', { class: 'chips gloss-pats' }, h('span', { class: 'muted small-label' }, 'Where it matters:'), ...t.patterns.map(id => { const c = DDD.findCatalogEntry(id); return c && available(id) ? h('a', { class: 'chip on', href: `#/${c.section.id}/${id}` }, c.name) : null; })) : null));
    const groups = letters.map(L => h('section', { class: 'gloss-letter', 'data-letter': L }, h('h2', { class: 'gloss-L', id: 'gl-' + L }, L), ...entries.filter(e => letterOf(G[entries.indexOf(e)]) === L)));
    const az = h('nav', { class: 'gloss-az', 'aria-label': 'Jump to letter' }, ...letters.map(L => h('a', { href: '#gl-' + L, onclick: e => { e.preventDefault(); window.scrollTo({ top: document.getElementById('gl-' + L).getBoundingClientRect().top + window.scrollY - 76 }); } }, L)));
    const empty = h('p', { class: 'panel muted', hidden: true }, 'No terms match your search.');
    function filter() {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      entries.forEach(e => { const show = (cat === 'all' || e.dataset.cat === cat) && (!q || e.dataset.text.includes(q)); e.hidden = !show; if (show) n++; });
      groups.forEach(g => { g.hidden = ![...g.querySelectorAll('.gloss-entry')].some(e => !e.hidden); });
      [...az.children].forEach(a => a.classList.toggle('off', document.getElementById('gl-' + a.textContent).parentElement.hidden));
      count.textContent = `${n} of ${G.length} terms`;
      empty.hidden = n > 0;
    }
    input.addEventListener('input', filter);
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Glossary')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Glossary'),
        h('p', { class: 'lead' }, 'The words of the school in plain English. Every term links to related terms and to the lessons where it matters.')),
      h('div', { class: 'panel gloss-tools' }, h('div', { class: 'gloss-search-row' }, input, count), h('div', { class: 'chips gloss-cats' }, ...catBtns), az),
      empty, ...groups);
    filter();
  }

  /* After the last page of a section that is ready: the next section that has something to open. */
  function sectionEnd(secId) {
    const after = DDD.sections.slice(DDD.sections.findIndex(x => x.id === secId) + 1).find(x => sectionStats(x).available);
    return h('span', { class: 'pager-end' },
      hasTest(DDD.sections.find(x => x.id === secId)) ? h('a', { class: 'btn', href: `#/${secId}/test` }, 'Mixed test') : null,
      after ? h('a', { class: 'btn btn-primary', href: `#/${after.id}` }, `Next: ${after.title} \u2192`) : h('a', { class: 'btn', href: '#/' }, 'Back to Home'));
  }

  function viewPattern(p, tab) {
    progress.visited[p.id] = true; progress.last = p.id; save();
    const cat = DDD.findCatalogEntry(p.id);
    const list = cat.section.groups.filter(g => !g.optional === !cat.group.optional).flatMap(g => g.patterns).map(x => DDD.patterns[x[0]]).filter(Boolean); // the order of the menu
    const i = list.indexOf(p);
    const tabList = tabsFor(p);
    const tabs = h('div', { class: 'tabs', role: 'tablist' },
      ...tabList.map(([id, label]) =>
        h('a', { class: 'tab', role: 'tab', 'data-tab': id, href: `#/${p.section}/${p.id}/${id}` }, label)));
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('a', { href: `#/${p.section}` }, cat.section.title), ' / ', h('span', null, p.name)),
      h('header', { class: 'pattern-head' },
        h('span', { class: badgeClass(p) }, p.category),
        h('h1', null, p.name),
        cat.story ? h('p', { class: 'story' }, cat.story) : null,
        h('p', { class: 'lead' }, p.tagline),
        cat.intent.replace(/\.$/, '') === p.tagline.replace(/\.$/, '') ? null : h('p', { class: 'intent' }, h('b', null, p.kind === 'sprint' ? 'Goal: ' : p.kind === 'labproject' ? 'You will: ' : 'You will learn: '), cat.intent),
        DDD.companions[p.id] ? h('p', { class: 'origin small' }, originPill('beside'), ' ', DDD.companions[p.id])
          : DDD.origins[p.id] ? h('p', { class: 'origin small' }, originPill(DDD.origins[p.id][0]), ' ', DDD.origins[p.id][1]) : null),
      tabs,
      ...tabList.map(([id]) => h('div', { class: 'tab-panel', 'data-panel': id })),
      h('nav', { class: 'pager' },
        i > 0 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i - 1].id}` }, '\u2190 ' + list[i - 1].name) : h('span'),
        i < list.length - 1 ? h('a', { class: 'btn', href: `#/${p.section}/${list[i + 1].id}` }, list[i + 1].name + ' \u2192') : sectionEnd(p.section)));
    main._pattern = p;
    showTab(tab);
  }

  const labCtx = { isDone, markDone: id => { progress.quiz[id] = { best: 1 }; save(); renderSidebar(parse()); } };

  function showTab(tab) {
    const p = main._pattern;
    if (!p) return;
    main.querySelectorAll('.tab').forEach(t => { const on = t.dataset.tab === tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); if (on && t.parentElement.scrollWidth > t.parentElement.clientWidth) t.parentElement.scrollLeft = t.offsetLeft - 16; });
    main.querySelectorAll('.tab-panel').forEach(panel => {
      const on = panel.dataset.panel === tab;
      panel.hidden = !on;
      if (on && !panel.dataset.ready) {
        panel.dataset.ready = '1';
        if (p.kind === 'sprint') DDD.labs.renderTab(panel, p, tab, labCtx);
        else if (tab === 'learn') renderLearn(panel, p);
        if (tab === 'practice') DDD.mountPractice(panel, p, {
          saved: () => progress.practice[p.id] || {},
          onDone: n => { progress.practice[p.id] = { ...progress.practice[p.id], [n]: true }; save(); },
          next: { href: `#/${p.section}/${p.id}/quiz`, label: 'Next: the quiz \u2192' }
        });
        if (tab === 'quiz') renderQuiz(panel, p);
      }
    });
  }

  function renderLearn(root, p) {
    if (p.kind === 'labproject') DDD.labs.renderProject(root, p, labCtx);
    else DDD.renderLesson(root, p, { available, keyTermsPanel, distinctPanel });
  }

  function keyTermsPanel(id) {
    const terms = (DDD.glossary || []).filter(t => t.patterns.includes(id));
    if (!terms.length) return null;
    return h('section', { class: 'panel' }, h('h2', null, 'Key terms'),
      h('p', { class: 'muted small' }, 'Short definitions in the glossary, linked to the other pages where they matter.'),
      h('div', { class: 'chips' }, ...terms.map(t => h('a', { class: 'chip on gloss-chip', href: '#/glossary/' + t.id }, t.term))));
  }

  /* ---------- fine distinctions: pairs of concepts that are easy to confuse (js/distinctions.js) ---------- */
  const SIDES = { isA: 'a', isB: 'b' };
  function pairCard(d) {
    const box = h('div', { class: 'pair-try' });
    let at = 0, right = 0;
    function ask() {
      if (at === d.cases.length) {
        const all = right === d.cases.length;
        if (all) { progress.pairs[d.id] = true; save(); mark(); }
        box.replaceChildren(h('p', null, h('b', null, all ? '\u2713 All right. ' : `${right} of ${d.cases.length} right. `), all ? 'You can tell them apart.' : 'Read the question above once more, then try again.'),
          h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { at = 0; right = 0; ask(); } }, 'Try again'));
        return;
      }
      const [text, key, why] = d.cases[at];
      const say = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { type: 'button', class: 'btn btn-sm btn-primary', hidden: true, onclick: () => { at++; ask(); } }, at === d.cases.length - 1 ? 'Finish' : 'Next example');
      const pick = k => {
        const ok = k === key;
        if (ok) right++;
        btns.forEach(b => { b.disabled = true; });
        say.className = 'feedback ' + (ok ? 'ok' : 'bad');
        say.replaceChildren(h('b', null, ok ? 'Yes. ' : `It is: ${d[SIDES[key]]}. `), h('span', { html: why }));
        next.hidden = false; next.focus();
      };
      const btns = Object.keys(SIDES).map(k => h('button', { type: 'button', class: 'btn btn-sm', onclick: () => pick(k) }, d[SIDES[k]]));
      box.replaceChildren(h('p', { class: 'muted small' }, `Example ${at + 1} of ${d.cases.length}`), h('p', { html: text }), h('div', { class: 'btn-row' }, ...btns), say, next);
    }
    const tick = h('span', { class: 'tick' });
    const mark = () => { tick.textContent = progress.pairs[d.id] ? ' \u2713' : ''; };
    mark(); ask();
    return h('article', { class: 'panel pair', id: 'h-' + d.id },
      h('h3', null, h('a', { href: '#/distinctions/' + d.id }, `${d.a} or ${d.b.replace(/^(?:[A-Z])(?=[a-z])/, c => c.toLowerCase())}?`), tick),
      h('p', { class: 'pair-ask' }, h('b', null, 'Ask: '), h('span', { html: d.ask })),
      h('div', { class: 'two-col' },
        h('div', { class: 'pair-side' }, h('h4', null, d.a), h('p', { html: d.isA })),
        h('div', { class: 'pair-side' }, h('h4', null, d.b), h('p', { html: d.isB }))),
      h('p', { class: 'small' }, h('b', null, 'Why it matters: '), h('span', { html: d.cost })),
      h('details', { class: 'reveal' }, h('summary', null, 'Try it on real examples'), h('div', { class: 'reveal-body' }, box)));
  }

  function distinctPanel(id) {
    const list = (DDD.distinctions || []).filter(d => d.pages.includes(id));
    if (!list.length) return null;
    return h('section', { class: 'pairs' }, h('h2', { class: 'example-title' }, 'Don\u2019t mix these up'),
      h('p', { class: 'muted small' }, 'Small differences that decide where code goes. All pairs are on ', h('a', { href: '#/distinctions' }, 'Fine distinctions'), '.'), ...list.map(pairCard));
  }

  function viewDistinctions() {
    main.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, h('a', { href: '#/' }, 'Home'), ' / ', h('span', null, 'Fine distinctions')),
      h('header', { class: 'pattern-head' }, h('h1', null, 'Fine distinctions'),
        h('p', { class: 'lead' }, 'Most mistakes in DDD are not wrong code. They are two ideas that look like one. Every pair here has one question that tells them apart, and examples to test yourself.')),
      h('nav', { class: 'toc', 'aria-label': 'On this page' }, ...DDD.distinctionGroups.map(([k, label]) => h('a', { class: 'chip', href: '#', onclick: e => { e.preventDefault(); document.getElementById('dg-' + k).scrollIntoView({ behavior: 'smooth' }); } }, label))),
      ...DDD.distinctionGroups.flatMap(([k, label]) => [h('h2', { class: 'group-title', id: 'dg-' + k }, label), ...DDD.distinctions.filter(d => d.cat === k).map(pairCard)]));
  }

  /* ---------- quiz ---------- */
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* `questions` is a list, or a function that draws a new list for every attempt.
     A question can name the page it comes from (from); hideFrom keeps the name back until it is answered.
     It can also have a hint, and for each wrong option the reason it doesn't fit (whyNot, in the order of options). */
  function quizRunner(root, questions, opts) {
    let i = 0, score = 0;
    const qs = (typeof questions === 'function' ? questions() : questions).map(q => ({ ...q, order: shuffle(q.options.map((_, k) => k)) }));
    const answers = [];
    function show() {
      root.innerHTML = '';
      if (i >= qs.length) return finish();
      const q = qs[i];
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const from = q.from ? h('p', { class: 'eyebrow q-from' }, q.hideFrom ? 'Which page is this from? You\u2019ll see after you answer' : q.from) : null;
      const hint = q.hint ? h('div', { class: 'q-hint' }, h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { hint.replaceChildren(h('p', { tabindex: '-1' }, h('b', null, 'Hint: '), q.hint)); hint.firstChild.focus(); } }, 'Show a hint')) : null;
      const nextBtn = h('button', { class: 'btn btn-primary', hidden: true, onclick: () => { i++; show(); } }, i === qs.length - 1 ? 'See results' : 'Next question');
      const opts2 = h('div', { class: 'options' }, ...q.order.map(k => h('button', { class: 'option', onclick: e => pick(k, e.currentTarget) }, q.options[k])));
      function pick(k, btn) {
        if (answers[i] != null) return;
        answers[i] = k;
        const ok = k === q.answer;
        if (ok) score++;
        if (from) from.textContent = q.from;
        opts2.querySelectorAll('.option').forEach((b, idx) => {
          b.disabled = true;
          if (q.order[idx] === q.answer) b.classList.add('correct');
        });
        if (!ok) btn.classList.add('wrong');
        fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
        if (hint) hint.hidden = true;
        fb.innerHTML = !ok && q.whyNot ? `<p><b>Not quite.</b> ${DDD.esc(q.whyNot[k])}</p><p><b>${DDD.esc(q.options[q.answer])}</b> fits better. ${DDD.esc(q.explain)}</p>`
          : `<b>${ok ? 'Correct.' : 'Not quite.'}</b> ${DDD.esc(q.explain)}`;
        nextBtn.hidden = false; nextBtn.focus();
      }
      root.append(h('div', { class: 'panel quiz' },
        h('div', { class: 'quiz-top' }, h('span', null, `Question ${i + 1} of ${qs.length}`), h('div', { class: 'meter thin' }, h('span', { style: `width:${(i / qs.length) * 100}%` }))),
        from,
        h('h3', { class: 'q' }, q.q), q.code ? h('pre', { class: 'code q-code', html: q.code.split('\n').map(DDD.highlightLine).join('\n') }) : null, opts2, hint, fb, h('div', { class: 'quiz-actions' }, nextBtn)));
    }
    function finish() {
      const pct = score / qs.length;
      if (opts.onDone) opts.onDone(pct);
      root.append(h('div', { class: 'panel quiz result' },
        h('div', { class: 'score ' + (pct >= 0.8 ? 'ok' : 'bad') }, `${Math.round(pct * 100)}%`),
        h('h3', null, pct >= 0.8 ? (opts.passText || 'Great job! Lesson completed.') : (opts.failText || 'Keep going: 80% marks it complete.')),
        h('p', null, `${score} of ${qs.length} correct.` + (opts.best != null ? ` Best: ${Math.round(Math.max(opts.best(), pct) * 100)}%` : '')),
        h('div', { class: 'btn-row center' },
          h('button', { class: 'btn btn-primary', onclick: () => quizRunner(root, questions, opts) }, opts.again || 'Try again'),
          opts.extra || null)));
      if (opts.after) root.append(opts.after(qs.filter((q, k) => answers[k] !== q.answer)));
    }
    show();
  }

  function renderQuiz(root, p) {
    const prev = progress.quiz[p.id];
    const intro = h('div', { class: 'panel quiz-intro' },
      h('h2', null, `${p.name} quiz`),
      h('p', null, `${p.quiz.length} questions. Score 80% or more to mark ${p.name} as complete.`),
      prev ? h('p', { class: 'muted' }, `Your best: ${Math.round(prev.best * 100)}%`) : null,
      h('button', { class: 'btn btn-primary', onclick: () => { intro.remove(); quizRunner(box, p.quiz, {
        best: () => (progress.quiz[p.id] ? progress.quiz[p.id].best : 0),
        passText: 'Great job! Lesson completed.',
        onDone: pct => {
          const q = progress.quiz[p.id] || { best: 0 };
          q.best = Math.max(q.best, pct); q.last = pct; q.at = Date.now();
          progress.quiz[p.id] = q; save(); renderSidebar(parse());
        },
        extra: h('a', { class: 'btn', href: `#/${p.section}/${p.id}` }, 'Back to the lesson')
      }); } }, 'Start quiz'));
    const box = h('div');
    root.append(intro, box);
  }

  /* ---------- mixed test of a section ---------- */
  const TEST_SIZE = 10;
  const quizPages = sec => sec.groups.filter(g => !g.optional).flatMap(g => g.patterns.map(x => DDD.patterns[x[0]])).filter(p => p && (p.quiz || p.quizCount));
  const quizSize = sec => quizPages(sec).reduce((n, p) => n + (p.quiz ? p.quiz.length : p.quizCount), 0);
  const hasTest = sec => quizSize(sec) >= TEST_SIZE; // Labs have no quizzes
  const asked = {}; // questions of each section already drawn since the app was opened

  /* Draws from as many different pages as possible, and repeats a question only when the section has run out of new ones. */
  function drawTest(sec) {
    const seen = asked[sec.id] || (asked[sec.id] = new Set());
    const drawn = [];
    const round = fresh => {
      const piles = shuffle(quizPages(sec)).map(p => ({ p, qs: shuffle(p.quiz.filter(q => !drawn.some(d => d.src === q) && (!fresh || !seen.has(q)))) }));
      while (drawn.length < TEST_SIZE && piles.some(x => x.qs.length)) {
        for (const { p, qs } of piles) if (qs.length && drawn.length < TEST_SIZE) drawn.push({ src: qs.pop(), p });
      }
    };
    round(true);
    if (drawn.length < TEST_SIZE) { seen.clear(); round(false); }
    drawn.forEach(d => seen.add(d.src));
    return shuffle(drawn).map(({ src, p }) => ({ ...src, page: p, from: p.name }));
  }

  function toReview(missed, allRight = 'Every answer was right. The next test draws other questions.') {
    if (!missed.length) return h('div', { class: 'panel test-review' }, h('h2', null, 'Nothing to read again'), h('p', null, allRight));
    const pages = [...new Set(missed.map(q => q.page))];
    return h('div', { class: 'panel test-review' }, h('h2', null, 'Read these pages again'),
      h('ul', null, ...pages.map(p => h('li', null, h('a', { href: `#/${p.section}/${p.id}` }, p.name),
        ...missed.filter(q => q.page === p).map(q => h('small', { class: 'muted' }, q.q))))));
  }

  function viewTest(sec) {
    const best = () => (progress.tests[sec.id] ? progress.tests[sec.id].best : 0);
    const total = quizSize(sec);
    const box = h('div');
    const intro = h('div', { class: 'panel quiz-intro' },
      h('h2', null, `${TEST_SIZE} questions from the whole section`),
      h('p', null, `Drawn at random from the ${total} questions in the quizzes of this section, so every test is different. At the end you see which pages to read again. Score 80% or more to pass; it counts as one more step in your progress.`),
      progress.tests[sec.id] ? h('p', { class: 'muted' }, `Your best: ${Math.round(best() * 100)}%`) : null,
      h('button', { class: 'btn btn-primary', onclick: () => { intro.remove(); quizRunner(box, () => drawTest(sec), {
        best,
        passText: 'Passed! You know this section.',
        failText: 'Keep going: 80% passes the test.',
        again: 'New test',
        onDone: pct => { progress.tests[sec.id] = { best: Math.max(best(), pct), last: pct, at: Date.now() }; save(); renderSidebar(parse()); },
        extra: h('a', { class: 'btn', href: `#/${sec.id}` }, 'Back to the section'),
        after: toReview
      }); } }, 'Start test'));
    main.append(h('header', { class: 'page-head c-' + sec.color },
      h('p', { class: 'eyebrow' }, sec.title),
      h('h1', null, 'Mixed test'),
      h('p', { class: 'lead' }, 'Check what stayed with you across the section, not just one page at a time.')), intro, box);
  }

  /* ---------- online / offline ---------- */
  const pill = $('#offlinePill');
  const updateOnline = () => { pill.hidden = navigator.onLine; };
  addEventListener('online', updateOnline); addEventListener('offline', updateOnline); updateOnline();

  /* ---------- install ---------- */
  // The Install buttons ([data-install]) are always there in a browser. Where the browser offers its own
  // prompt (Chrome, Edge) they open it; everywhere else they explain the steps for this device.
  // Inside the installed app they are hidden.
  const runsAsApp = () => navigator.standalone === true || ['standalone', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  const markInstalled = () => document.documentElement.classList.add('is-app');
  if (runsAsApp()) markInstalled();
  addEventListener('appinstalled', () => { window.dddInstallPrompt = null; markInstalled(); DDD.toast('Installed. You can now study offline.'); });

  function installSteps() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); // iPads report themselves as Macs
    if (ios) return ['On iPhone and iPad', ['Tap <b>Share</b> (a square with an arrow pointing up). In newer versions of Safari it is under the <b>\u22EF</b> button next to the address.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'If you see <b>Open as Web App</b>, leave it on. Tap <b>Add</b>, then open the app from its new icon.'], 'No such option? Open this page in <b>Safari</b>.'];
    if (/Android/.test(ua)) return /Firefox/.test(ua)
      ? ['In Firefox on Android', ['Open the browser menu <b>\u22EE</b>.', 'Tap <b>Add to Home screen</b> or <b>Install</b>.', 'Confirm. Open the app from its new icon.'], '']
      : ['On Android', ['Open the browser menu <b>\u22EE</b>.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Confirm. Open the app from its new icon.'], 'No such option? Open this page in <b>Chrome</b>.'];
    if (/Edg\//.test(ua)) return ['In Edge', ['Open the browser menu <b>\u22EF</b>.', 'Choose <b>More tools</b>, <b>Apps</b>, then <b>Install this site as an app</b>.', 'Confirm with <b>Install</b>.'], ''];
    if (/Chrome\//.test(ua)) return ['In Chrome', ['Click the install icon at the right end of the address bar, or open the menu <b>\u22EE</b>.', 'In the menu, choose <b>Cast, save, and share</b>, then <b>Install page as app</b>.', 'Confirm with <b>Install</b>.'], ''];
    if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Firefox/.test(ua)) return ['In Safari on Mac', ['Open the <b>File</b> menu.', 'Choose <b>Add to Dock</b>.', 'Click <b>Add</b>.'], ''];
    return ['On this computer', ['Open this page in <b>Chrome</b> or <b>Edge</b>.', 'Click <b>Install app</b> in the top bar.', 'Confirm with <b>Install</b>.'], ''];
  }
  let installDlg;
  function showInstallSteps() {
    if (!installDlg) {
      const [where, steps, note] = installSteps();
      const notes = [note, 'Opened the link inside another app, such as Viber or Messenger? Open it in your normal browser first.',
        'Already installed? Open it from its icon; your browser may not offer to install it twice.',
        'You can also study offline without installing: after the first complete visit, this page opens in the same browser with no connection.'].filter(Boolean);
      installDlg = h('dialog', { class: 'install-dlg', 'aria-labelledby': 'installTitle' });
      installDlg.innerHTML = `<h2 id="installTitle">Install for offline use</h2><h3>${where}</h3>
        <ol>${steps.map(x => `<li>${x}</li>`).join('')}</ol>
        <ul class="muted small">${notes.map(x => `<li>${x}</li>`).join('')}</ul>`;
      installDlg.append(h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-primary', onclick: () => installDlg.close() }, 'Got it')));
      installDlg.addEventListener('click', e => { if (e.target === installDlg) installDlg.close(); });
      window.addEventListener('hashchange', () => { if (installDlg.open) installDlg.close(); });
      document.body.append(installDlg);
    }
    installDlg.showModal();
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-install]')) return;
    const prompt = window.dddInstallPrompt;
    window.dddInstallPrompt = null; // a prompt can be shown only once
    if (prompt) prompt.prompt().catch(showInstallSteps); else showInstallSteps();
  });

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => {
      // The page is reloaded once when a new service worker takes over, so a deploy is picked up
      // without the user having to clear anything.
      let reloading = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloading) return;
        reloading = true;
        location.reload();
      });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
        reg.update();
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update(); });
      }).catch(() => {});
    });
  }

  route();
})();
