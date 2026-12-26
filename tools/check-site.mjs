// Browser checks: opens every page and every tab on a phone-sized screen and fails on
// JavaScript errors, horizontal overflow or malformed quizzes. Every page is opened in a fresh tab state,
// as from a link, so a file that js/loader.js forgets to load shows up as an error.
// Serve the repository root first (python3 -m http.server 8080), then: node tools/check-site.mjs
import { chromium } from 'playwright';

const BASE = process.env.SITE_URL || 'http://localhost:8080/';
const problems = [];
const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => problems.push(`JS error on ${page.url()}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`Console error on ${page.url()}: ${m.text()}`); });
  await page.goto(BASE);
  await page.waitForFunction(() => window.DDD && DDD.patterns && Object.keys(DDD.patterns).length > 0);
  return page;
};
const page = await open();
// The first visit loads the app shell only: no content of any page.
const early = await page.evaluate(() => performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(p => p.endsWith('.js') && !/\/sw\.js$/.test(p)));
if (early.length > 8) problems.push(`Home loads ${early.length} scripts: ${early.join(', ')}`);
const routes = await page.evaluate(() => ['#/', '#/help', '#/about', '#/glossary', '#/index', '#/distinctions', '#/concepts', '#/critical', '#/origins', '#/hidden-questions', '#/questions', '#/practice',
  ...DDD.sections.map(s => '#/' + s.id),
  ...DDD.sections.filter(s => s.id === 'tactical').map(s => `#/${s.id}/test`),
  ...Object.values(DDD.patterns).map(p => `#/${p.section}/${p.id}`)]);

// Four browser pages share the list of routes.
let tabs = 0;
const queue = routes.slice();
await Promise.all([page, ...await Promise.all([open(), open(), open()])].map(crawl));
async function crawl(page) {
 for (let r = queue.shift(); r; r = queue.shift()) {
  await page.evaluate(h => { history.replaceState(null, '', h); }, r);
  await page.reload();
  await page.waitForSelector('main h1', { timeout: 15000 }).catch(() => problems.push(`${r} did not open`));
  if (await page.$('main > [role=alert]')) problems.push(`${r} could not load its files`);
  const hrefs = await page.$$eval('.tab', ts => ts.map(t => t.getAttribute('href')));
  for (const t of hrefs.length ? hrefs : [r]) {
    await page.evaluate(h => { location.hash = h; }, t);
    await page.waitForFunction(() => !/Loading the code/.test(document.querySelector('main').innerText), null, { timeout: 10000 }).catch(() => problems.push(`${t} kept loading`));
    await page.waitForTimeout(120);
    tabs++;
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1) problems.push(`${t} overflows the 390px screen by ${over}px`);
    const hidden = await page.$$eval('.tab-panel:not([hidden]) .learn > *', xs => xs.filter(x => !x.getClientRects().length || getComputedStyle(x).position === 'fixed').map(x => x.className));
    if (hidden.length) problems.push(`${t} hides a part of the page: ${hidden.join(', ')}`);
  }
 }
}

// The sidebar starts closed. A part shows all its concepts at once under chapter headings, and what is open survives navigation.
// Only the projects have groups that open one by one.
{
  const p = await open();
  await p.click('#menuBtn');
  if (await p.$('.sidebar details[open]')) problems.push('The sidebar does not start collapsed');
  const sec = '.side-sec.c-green';
  await p.click(sec + ' > summary');
  for (const name of ['Value objects', 'Aggregates', 'Invariants', 'Aggregate roots', 'Repositories']) if (!await p.locator(sec + ' .side-link', { hasText: name }).first().isVisible()) problems.push(`The menu of tactical design does not show ${name}`);
  await p.locator(sec + ' .side-link', { hasText: 'Aggregate roots' }).click();
  await p.waitForSelector(sec + ' .side-link.active', { state: 'attached' });
  const opened = await p.$$eval('.sidebar details[open]', xs => xs.length);
  if (opened !== 1) problems.push(`After opening a page ${opened} sidebar parts are open, expected its section`);
  await p.click('#menuBtn');
  const labs = p.locator('.side-sec', { has: p.locator('.side-group') });
  await labs.locator('> summary').click();
  const link = labs.locator('.side-group .side-link').first();
  if (await link.isVisible()) problems.push('A closed group shows its pages');
  await labs.locator('.side-group > summary').first().click();
  if (!await link.isVisible()) problems.push('A project does not open in the menu');
  // Links that were shared before the parts got their new names still open the lesson.
  for (const [old, now] of [['#/evolving/legacy', '#/technical/legacy'], ['#/contexts/outbox/practice', '#/technical/outbox/practice'], ['#/application/ef-core', '#/technical/ef-core'], ['#/contexts/context-map', '#/strategic/context-map'], ['#/evolving', '#/technical']]) {
    await p.goto(BASE + old);
    await p.reload();
    await p.waitForSelector('main h1');
    if (!p.url().endsWith(now)) problems.push(`${old} opens ${p.url()}, expected ${now}`);
  }
  await p.goto(BASE + '#/history');
  await p.reload();
  await p.waitForSelector('#th-where-the-ideas-come-from');
  await p.waitForFunction(() => document.querySelector('#th-where-the-ideas-come-from').getBoundingClientRect().top < 300, null, { timeout: 4000 }).catch(() => problems.push('#/history does not show the history'));
  await p.close();
}

// The checks below look at the content of all pages at once.
const loadAll = () => page.evaluate(() => DDD.loader.load(DDD.loader.everything()));
await loadAll();
const stubs = await page.evaluate(() => Object.values(DDD.patterns).filter(p => p.stub).map(p => p.id));
if (stubs.length) problems.push(`no file registers ${stubs.join(', ')}`);

// Search: well-known words must lead to their page, Ctrl+K must work, and the index must be complete.
problems.push(...await page.evaluate(() => {
  const out = [];
  const expect = { agregate: '#/tactical/root-cause-case', 'primitive obsession': '#/tactical/value-objects', 'bounded context': '#/strategic/bounded-contexts', invariant: '#/tactical/invariants', 'aggregate root': '#/tactical/aggregate-roots', saga: '#/technical/process-manager', 'entity or value object': '#/distinctions/entity-value', 'object-oriented design': '#/distinctions/ood-ddd' };
  for (const [q, href] of Object.entries(expect)) {
    const top = DDD.search.query(q).list.slice(0, 3).map(r => r.e.href);
    if (!top.includes(href)) out.push(`searching "${q}" does not put ${href} in the first three results (${top.join(', ')})`);
  }
  for (const p of Object.values(DDD.patterns)) if (!DDD.search.query(DDD.findCatalogEntry(p.id).name).list.some(r => r.e.href === `#/${p.section}/${p.id}`)) out.push(`search does not find ${p.id} by its name`);
  return out;
}));
// Glossary: ids are unique (links open the first match) and every reference leads somewhere.
problems.push(...await page.evaluate(() => {
  const out = [], ids = new Set();
  for (const t of DDD.glossary) { if (ids.has(t.id)) out.push(`two glossary terms share the id "${t.id}"`); ids.add(t.id); }
  for (const d of DDD.distinctions) for (const id of d.pages) if (!DDD.patterns[id]) out.push(`the distinction ${d.id} names the missing page ${id}`);
  for (const t of DDD.glossary) {
    for (const id of [...t.see, ...[...t.def.matchAll(/\[\[([^\]|]+)/g)].map(m => m[1])]) if (!ids.has(id)) out.push(`glossary term ${t.id} links to the missing term ${id}`);
    for (const id of [...t.patterns, ...[...t.def.matchAll(/\{\{([^}|]+)/g)].map(m => m[1])]) if (!DDD.patterns[id]) out.push(`glossary term ${t.id} links to the missing page ${id}`);
  }
  return out;
}));
await page.evaluate(() => { location.hash = '#/index'; });
await page.waitForTimeout(150);
const missing = await page.evaluate(() => Object.values(DDD.patterns).filter(p => !document.querySelector(`.index-list a[href="#/${p.section}/${p.id}"]`)).map(p => p.id));
if (missing.length) problems.push(`the index does not list ${missing.join(', ')}`);
await page.keyboard.press('Control+k');
await page.keyboard.type('value objects');
await page.keyboard.press('Enter');
await page.waitForTimeout(150);
if (!page.url().endsWith('#/tactical/value-objects')) problems.push(`Ctrl+K, "value objects", Enter opened ${page.url()}`);

// Install: the button is visible without a browser prompt and explains the steps; with a prompt it opens it.
await page.evaluate(() => { location.hash = '#/'; window.dddInstallPrompt = null; });
await page.waitForTimeout(150);
if (!await page.isVisible('#installBtn')) problems.push('the Install button is not visible in the top bar');
else {
  await page.click('#installBtn');
  if (!await page.isVisible('.install-dlg')) problems.push('Install shows no steps when the browser has no prompt');
  await page.keyboard.press('Escape');
  const prompted = await page.evaluate(() => {
    let n = 0;
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => { n++; };
    dispatchEvent(e);
    document.querySelector('#installBtn').click();
    return n === 1 && !document.querySelector('.install-dlg').open;
  });
  if (!prompted) problems.push('Install does not open the prompt of the browser');
}

// Mixed test: ten different questions, a list of pages to read again, a saved score, and new questions the next time.
async function takeTest(sec) {
  const seen = [];
  for (let i = 0; i < 10; i++) {
    seen.push(await page.$$eval('.quiz .q, .quiz .q-code', xs => xs.map(x => x.textContent).join('\n'))); // some questions differ only in their code
    await page.click('.quiz .option');
    await page.click('.quiz-actions .btn');
  }
  const shown = parseInt(await page.textContent('.result .score'), 10);
  const saved = await page.evaluate(s => JSON.parse(localStorage.getItem('ddd.progress.v1')).tests[s], sec);
  if (Math.round(saved.last * 100) !== shown || saved.best < saved.last) problems.push(`the ${sec} mixed test shows ${shown}% but saved ${JSON.stringify(saved)}`);
  if (shown < 100 && !await page.$('.test-review li a')) problems.push(`the ${sec} mixed test does not say what to read again`);
  return seen;
}
{
  await page.evaluate(() => { location.hash = '#/tactical/test'; });
  await page.click('text=Start test');
  const first = await takeTest('tactical');
  if (new Set(first).size !== 10) problems.push('the mixed test repeats a question');
}

// Links inside the texts lead to pages that exist.
{
  await loadAll();
  const bad = await page.evaluate(() => {
    const out = new Set(), seen = new Set();
    const walk = x => {
      if (typeof x === 'string') { for (const m of x.matchAll(/href="#\/([^"]*)"/g)) {
        const [a, b] = m[1].split('/');
        const ok = !a || (['help', 'about', 'glossary', 'index', 'distinctions', 'concepts', 'critical', 'origins', 'hidden-questions', 'questions', 'practice', 'history'].includes(a) ? !b || (a === 'help' ? DDD.help : a === 'glossary' ? DDD.glossary : DDD.distinctions).some(t => t.id === b) : DDD.sections.some(s => s.id === a) && (!b || (DDD.patterns[b] && DDD.patterns[b].section === a)));
        if (!ok) out.add(m[0]);
      } } else if (x && typeof x === 'object' && !seen.has(x)) { seen.add(x); Object.values(x).forEach(walk); }
    };
    [DDD.patterns, DDD.theory, DDD.help, DDD.about, DDD.distinctions, DDD.glossary].forEach(walk);
    return [...out];
  });
  if (bad.length) problems.push(`links that lead nowhere: ${bad.join(', ')}`);
}

// Hidden questions: the answer stays closed after a wrong choice and opens at the turn.
{
  await page.evaluate(() => { location.hash = '#/hidden-questions'; });
  await page.waitForSelector('.dead-end');
  problems.push(...await page.evaluate(() => DDD.deadEnds.flatMap(d => {
    const card = document.getElementById('hidden-' + d.id), steps = card.querySelectorAll('.dead-step'), answer = card.querySelector('.dead-answer');
    steps[0].click();
    if (!answer.hidden) return [`hidden question ${d.id}: a wrong choice opens the answer`];
    steps[d.turn].click();
    return answer.hidden ? [`hidden question ${d.id}: the turn doesn't open the answer`] : [];
  })));
}

// Fine distinctions: every example has a side, both sides occur, and a card can be finished.
{
  problems.push(...await page.evaluate(() => DDD.distinctions.flatMap(d => {
    const out = [];
    if (new Set(DDD.distinctions.map(x => x.id)).size !== DDD.distinctions.length) out.push('two distinctions share an id');
    if (!d.ask || !d.isA || !d.isB || !d.cost) out.push(`the distinction ${d.id} misses a text`);
    if (new Set(d.cases.map(c => c[1])).size !== 2 || d.cases.some(c => !['isA', 'isB'].includes(c[1]) || !c[2])) out.push(`the examples of ${d.id} are not complete`);
    return out;
  })));
  await page.evaluate(() => { location.hash = '#/distinctions/entity-value'; });
  const box = page.locator('#h-entity-value');
  await box.locator('summary').click();
  const cases = await page.evaluate(() => { const d = DDD.distinctions.find(x => x.id === 'entity-value'); return d.cases.map(c => (c[1] === 'isA' ? d.a : d.b)); });
  for (const right of cases) { await box.locator('.pair-try button', { hasText: right }).first().click(); await box.locator('.pair-try .btn-primary').click(); }
  if (!await page.evaluate(() => JSON.parse(localStorage.getItem('ddd.progress.v1')).pairs['entity-value'])) problems.push('a finished distinction is not saved');
}

// The Aggregate lab: the rules of RootCauseCase, one refusal for each, and a case that can be closed.
{
  await page.evaluate(() => { location.hash = '#/tactical/root-cause-case'; });
  const lab = page.locator('#root-cause-case-c2');
  await lab.waitFor();
  const press = name => lab.getByRole('button', { name, exact: true }).click();
  const choose = (label, value) => lab.getByLabel(label, { exact: true }).selectOption(value);
  const said = () => lab.locator('.mq-steps li').last().innerText();
  const expect = async (text, what) => { const t = await said(); if (!t.includes(text)) problems.push(`Aggregate lab, ${what}: "${t}" instead of "${text}"`); };
  await press('CloseWithVerdict'); await expect('without evidence', 'close at once');
  await press('AddEvidence');
  await press('CloseWithVerdict'); await expect('is not a hypothesis', 'unknown cause');
  await press('Score');
  await choose('Signature', ''); await press('CloseWithVerdict'); await expect('must sign', 'no signature');
  await choose('Signature', 'engineer-2210');
  await choose('Cause', 'FT-7'); await press('Score');
  await choose('Reason', ''); await press('Reject'); await expect('needs a reason', 'no reason');
  await choose('Reason', 'the sensor checks out healthy'); await press('Reject');
  await press('Score'); await expect('was rejected:', 'score a rejected cause');
  await press('CloseWithVerdict'); await expect("can\u2019t be the verdict", 'rejected verdict');
  await choose('Cause', 'FV-104'); await press('CloseWithVerdict'); await expect('Verdict: FV-104', 'close');
  await press('AddEvidence'); await expect('is closed', 'change a closed case');
  if (await lab.locator('.rule-list .on').count() !== 7) problems.push('the Aggregate lab does not count all seven rules');
}

// Practice: every step can be finished, is saved, and a wrong move is explained.
{
  const store = id => page.evaluate(k => (JSON.parse(localStorage.getItem('ddd.progress.v1')).practice || {})[k] || {}, id);
  const ids = await page.evaluate(() => Object.keys(DDD.pageFiles).filter(id => DDD.pageFiles[id].practice));
  for (const id of ids) {
    await page.evaluate(i => { location.hash = `#/${DDD.pageFiles[i].section}/${i}/practice`; }, id);
    await page.waitForSelector(`.tab.active[href$="/${id}/practice"]`);
    const steps = await page.evaluate(i => DDD.practice[i].map(s => ({ kind: s.kind, n: (s.missing || s.messages || s.items || s.flaws || s.solution || []).length, solution: s.solution })), id);
    for (const [i, s] of steps.entries()) {
      const box = page.locator(`.tab-panel:not([hidden]) .pr-step[data-step="${i}"]`);
      if (!await box.evaluate(d => d.open)) await box.locator('summary').click();
      if (s.kind === 'draw' || s.kind === 'sequence') {
        const target = name => box.locator('.uml-node, .pr-life').and(page.locator(`[aria-label=${JSON.stringify(name)}]`));
        for (let k = 0; k < s.n; k++) {
          await box.locator('button', { hasText: 'Show me the next' }).click();
          const names = (await box.locator('.feedback b').allTextContents()).slice(-2);
          for (const name of names) await target(name).dispatchEvent('click');
          if (!await box.locator('.feedback.ok').count()) { problems.push(`${id}, step ${i + 1}: arrow ${k + 1} is not accepted (${names.join(' to ')})`); break; }
        }
      } else if (['sort', 'order', 'timeline', 'spot'].includes(s.kind)) {
        for (let k = 0; k < s.n; k++) {
          await box.locator('button', { hasText: 'Show me the next' }).click();
          for (let taps = 0; taps < 4 && await box.locator('.tip').count(); taps++) await box.locator('.tip').first().click();
        }
      } else if (s.kind === 'gaps') await box.locator('button', { hasText: 'Show the answers' }).click();
      else if (s.kind === 'judge') {
        if (await box.locator('button', { hasText: 'Compare' }).isEnabled()) problems.push(`${id}, step ${i + 1} compares before a decision`);
        await box.locator('.pr-choices button').first().click();
        await box.locator('button', { hasText: 'Compare' }).click();
        await box.locator('button', { hasText: 'I stay with my decision' }).click();
      }
      else { await box.locator('textarea').fill(s.solution); await box.locator('button', { hasText: 'Check' }).click(); }
      if (!(await store(id))[i]) problems.push(`${id}, step ${i + 1} can't be finished`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) problems.push(`${id}, practice step ${i + 1} overflows the 390px screen by ${over}px`);
    }
  }
}

// Progress transfer: export here, import on a second device that has its own progress, and keep the best of both.
{
  const PKEY = 'ddd.progress.v1';
  const store = (p, progress, lab) => p.evaluate(([k, v, l]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(v)); localStorage.setItem('ddd-lab-nexus-1', JSON.stringify(l)); }, [PKEY, progress, lab]);
  const openTools = async p => { await p.goto(BASE + '#/help/transfer'); await p.reload(); await p.waitForSelector('button:text("Export progress")'); };
  await store(page, { visited: { 'value-objects': true, 'root-cause-case': true }, quiz: { 'value-objects': { best: 1, last: 0.6, at: 200 }, 'root-cause-case': { best: 0.4, last: 0.4, at: 100 }, 'nexus-1': { best: 1 } }, tests: { tactical: { best: 0.9, last: 0.9, at: 5 } }, pairs: { 'entity-value': true }, practice: { 'value-objects': { 0: true, 1: true } }, last: 'root-cause-case' }, { 0: true, 1: false });
  await openTools(page);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:text("Export progress")')]);
  const file = await dl.path();
  const other = await (await browser.newContext()).newPage();
  other.on('pageerror', e => problems.push(`JS error on the second device: ${e.message}`));
  await other.goto(BASE);
  await store(other, { visited: { 'two-truths': true }, quiz: { 'value-objects': { best: 0.8, last: 0.8, at: 100 }, 'root-cause-case': { best: 0.8, last: 0.8, at: 300 } }, practice: { 'value-objects': { 1: true, 2: true } }, last: 'two-truths' }, { 1: true });
  await openTools(other);
  const load = async payload => { await other.setInputFiles('input[type=file]', payload); await other.waitForFunction(() => document.querySelector('.transfer-status').textContent); const t = await other.textContent('.transfer-status'); await other.evaluate(() => { document.querySelector('.transfer-status').textContent = ''; }); return t; };
  const state = () => other.evaluate(k => JSON.stringify([JSON.parse(localStorage.getItem(k)), JSON.parse(localStorage.getItem('ddd-lab-nexus-1'))]), PKEY);
  const bad = await load({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  if (!bad.startsWith('This is not a progress file')) problems.push(`importing a wrong file says "${bad}"`);
  const said = await load(file);
  const [p, lab] = JSON.parse(await state());
  const want = { practice: '0,1,2', visited: 'root-cause-case,two-truths,value-objects', 'value-objects': '1/0.6', 'root-cause-case': '0.8/0.8', 'nexus-1': 1, tactical: 0.9, last: 'two-truths', lab: 'true,true', pairs: 'entity-value' };
  const got = { practice: Object.keys((p.practice || {})['value-objects'] || {}).join(), visited: Object.keys(p.visited).filter(x => p.visited[x]).sort().join(), 'value-objects': `${p.quiz['value-objects'].best}/${p.quiz['value-objects'].last}`, 'root-cause-case': `${p.quiz['root-cause-case'].best}/${p.quiz['root-cause-case'].last}`, 'nexus-1': p.quiz['nexus-1'] && p.quiz['nexus-1'].best, tactical: p.tests.tactical && p.tests.tactical.best, last: p.last, lab: `${lab[0]},${lab[1]}`, pairs: Object.keys(p.pairs || {}).join() };
  if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`importing progress gave ${JSON.stringify(got)} instead of ${JSON.stringify(want)}`);
  if (said !== 'Imported: 1 more page completed and 2 better scores.') problems.push(`importing progress says "${said}"`);
  const before = await state();
  const again = await load(file);
  if (!again.startsWith('Nothing to add') || await state() !== before) problems.push(`importing the same file twice changes something ("${again}")`);
}

// A page that is not saved yet and cannot be loaded says so, and opens when the connection is back.
{
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  const p = await ctx.newPage();
  await p.goto(BASE);
  await ctx.setOffline(true);
  await p.evaluate(() => { location.hash = '#/tactical/value-objects/quiz'; });
  await p.waitForSelector('main > [role=alert]', { timeout: 5000 }).catch(() => problems.push('a page that cannot be loaded shows no message'));
  await ctx.setOffline(false);
  await p.waitForSelector('text=Start quiz', { timeout: 5000 }).catch(() => problems.push('a page that could not be loaded does not open when the connection is back'));
  await ctx.close();
}

// After one visit the whole app works offline, also the pages that were never opened.
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  p.on('pageerror', e => problems.push(`JS error offline: ${e.message}`));
  await p.goto(BASE);
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => problems.push('the service worker did not save the app'));
  await ctx.setOffline(true);
  await p.reload();
  for (const [hash, text] of [['#/tactical/root-cause-case', 'The Aggregate lab'], ['#/distinctions', 'Fine distinctions'], ['#/labs/nexus-3/refactor', 'Refactor']]) {
    await p.evaluate(h => { location.hash = h; }, hash);
    await p.waitForSelector(`main >> text=${text}`, { timeout: 5000 }).catch(() => problems.push(`${hash} does not open offline`));
  }
  await p.evaluate(() => { location.hash = '#/'; });
  await p.keyboard.press('Control+k');
  await p.keyboard.type('anemic model');
  await p.waitForSelector('.search-hit[href="#/glossary/anemic-model"]', { timeout: 10000 }).catch(() => problems.push('search does not find a glossary term offline'));
  await ctx.close();
}

// Opening animation: once per visit, only a fade on a refresh, a tap skips it, and nothing moves when animations are off.
{
  const playing = p => p.evaluate(() => document.documentElement.classList.contains('intro-play'));
  const visit = async (motion, wait = 'commit') => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: motion });
    const p = await ctx.newPage();
    p.on('pageerror', e => problems.push(`JS error in the opening animation: ${e.message}`));
    await p.goto(BASE, { waitUntil: wait });
    return p;
  };
  const p = await visit('no-preference');
  await p.waitForSelector('#intro', { timeout: 5000 }).catch(() => problems.push('the opening animation does not play on a visit'));
  await p.waitForFunction(() => !document.querySelector('#intro'), null, { timeout: 5000 }).catch(() => problems.push('the opening animation does not leave'));
  await p.reload();
  if (await playing(p) || await p.$('#intro')) problems.push('the opening animation plays again on a refresh');
  await p.context().close();

  const s = await visit('no-preference');
  await s.waitForSelector('#intro');
  // Hold the animation still, so that only the tap can end it.
  const skipped = await s.evaluate(() => {
    const intro = document.querySelector('#intro');
    intro.getAnimations().forEach(a => a.pause());
    intro.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    return new Promise(r => setTimeout(() => r(!document.querySelector('#intro')), 1000));
  });
  if (!skipped) problems.push('a tap does not skip the opening animation');
  await s.context().close();

  // A slow press outlives the animation: it must not open the link of Home that lies below the finger.
  const h = await visit('no-preference', 'load');
  const at = await h.evaluate(() => {
    document.querySelector('#intro').getAnimations().forEach(a => { a.currentTime = 300; });
    const q = document.querySelector('.hero-actions a').getBoundingClientRect();
    return [q.x + q.width / 2, q.y + q.height / 2];
  });
  const cdp = await h.context().newCDPSession(h);
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
  await h.waitForTimeout(350);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await h.waitForTimeout(300);
  if (new URL(h.url()).hash) problems.push(`a slow tap on the opening animation opens ${new URL(h.url()).hash}`);
  await h.context().close();

  const r = await visit('reduce', 'domcontentloaded');
  if (await playing(r) || await r.$('#intro')) problems.push('the opening animation plays when animations are turned off');
  await r.context().close();
}

await loadAll(); // the page was reloaded above
const quiz = await page.evaluate(() => {
  const out = []; let n = 0;
  for (const p of Object.values(DDD.patterns)) (p.quiz || []).forEach((q, i) => {
    n++;
    const o = q.options || [];
    const where = `${p.id} question ${i + 1}`;
    if (o.length < 3) out.push(`${where} has fewer than 3 options`);
    if (!(q.answer >= 0 && q.answer < o.length)) out.push(`${where} has an invalid answer index`);
    if (new Set(o.map(x => x.trim().toLowerCase())).size !== o.length) out.push(`${where} repeats an option`);
    const others = o.filter((_, k) => k !== q.answer).map(x => x.length);
    if (o[q.answer] && o[q.answer].length > 1.5 * Math.max(...others)) out.push(`${where}: the right answer is much longer than every other option, so it can be guessed`);
    if (!q.explain) out.push(`${where} has no explanation`);
  });
  return { out, n };
});
problems.push(...quiz.out);
await browser.close();

console.log(`Checked ${routes.length} pages, ${tabs} tabs and ${quiz.n} quiz questions.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('All good.');
