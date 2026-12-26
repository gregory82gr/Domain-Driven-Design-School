// Static checks that need no browser: the offline precache list and the lab code bundles.
// Run from the repository root: node tools/check-static.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { buildPages } from './build-pages.mjs';

let failed = 0;
const fail = msg => { failed++; console.error('FAIL ' + msg); };
const walk = dir => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? (n === 'bin' || n === 'obj' ? [] : walk(p)) : [p];
});

// 1. Every app file is in the service worker precache, and every precached file exists.
const sw = readFileSync('sw.js', 'utf8');
const assets = new Set([...sw.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean));
const html = readFileSync('index.html', 'utf8');
const referenced = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
const appFiles = [...walk('js'), ...walk('css')].map(p => p.replace(/\\/g, '/'));
for (const f of appFiles) if (!assets.has(f)) fail(`${f} is not in sw.js ASSETS, so it will not work offline`);
for (const f of assets) { try { statSync(f); } catch { fail(`sw.js precaches ${f}, which does not exist`); } }

// js/pages.js is up to date, and every script is loaded by index.html, by js/loader.js or by the Labs.
if (readFileSync('js/pages.js', 'utf8') !== buildPages()) fail('js/pages.js is out of date: run node tools/build-pages.mjs');
const ctx = vm.createContext({});
ctx.window = ctx;
for (const f of ['catalog', 'pages', 'loader']) vm.runInContext(readFileSync(`js/${f}.js`, 'utf8'), ctx);
const onDemand = new Set(ctx.DDD.loader.everything().map(f => `js/${f}.js`));
const labCode = f => /^js\/labs\/code-[a-z]+\.js$/.test(f);
for (const f of appFiles.filter(f => f.endsWith('.js'))) if (!referenced.includes(f) && !onDemand.has(f) && !labCode(f)) fail(`${f} is not loaded by index.html or js/loader.js`);
for (const f of onDemand) if (!appFiles.includes(f)) fail(`js/loader.js loads ${f}, which does not exist`);
const shell = [...sw.match(/const SHELL = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => `js/${m[1]}.js`);
if (String(shell) !== String(referenced.filter(f => f.endsWith('.js')))) fail('SHELL in sw.js is not the list of scripts in index.html');

// 2. The C# shown in the Labs tabs is the C# in labs/ (js/labs/code-*.js is generated from it).
const projects = { nexus: 'labs/01-nexus', bank: 'labs/02-bank' };
for (const [proj, dir] of Object.entries(projects)) {
  const DDD = {};
  new Function('DDD', readFileSync(`js/labs/code-${proj}.js`, 'utf8'))(DDD);
  const contents = new Set(Object.values(DDD.labCode[proj].files));
  const sources = walk(dir).filter(p => p.endsWith('.cs'));
  const stale = sources.filter(p => !contents.has(readFileSync(p, 'utf8')));
  if (stale.length) fail(`js/labs/code-${proj}.js is out of date for ${stale.length} file(s), e.g. ${stale[0]}`);
  else console.log(`ok   ${proj}: ${sources.length} C# files match the app`);
}

// 3. The texts of the sprints point at code that exists: every smell, file and extract is really there.
{
  const page = vm.createContext({ console, matchMedia: () => ({ matches: false }), document: { getElementById: () => null, addEventListener() {} } });
  page.window = page;
  const load = f => vm.runInContext(readFileSync(`js/${f}.js`, 'utf8'), page, { filename: `js/${f}.js` });
  ['catalog', 'pages', 'loader', 'engine'].forEach(load);
  [...new Set(page.DDD.loader.everything())].forEach(load);
  for (const proj of Object.keys(projects)) load(`labs/code-${proj}`);
  const { DDD } = page;
  const source = (proj, stage, f) => DDD.labCode[proj].files[(DDD.labCode[proj].stages[stage] || {})[f]];
  for (const p of Object.values(DDD.patterns).filter(x => x.kind === 'sprint')) {
    const { proj, n, diagnose, refactor, practices } = p.sprint, code = source(proj, `s${n - 1}`, diagnose.file);
    if (!code) { fail(`${p.id}: there is no ${diagnose.file} to diagnose`); continue; }
    for (const s of diagnose.smells) for (const f of s.find) if (!code.includes(f)) fail(`${p.id}: "${f}" is not in ${diagnose.file}`);
    for (const f of refactor.first) if (!source(proj, `s${n}`, f)) fail(`${p.id}: the solution has no ${f}`);
    for (const id of practices) if (!DDD.patterns[id]) fail(`${p.id}: there is no lesson ${id}`);
  }

  // 4. "Next lesson" follows the catalog, every sprint of NEXUS-1 is linked from a lesson that comes after all it practices, and "Read first" names real lessons.
  const order = DDD.sections.filter(s => s.id !== 'labs').flatMap(s => s.groups.flatMap(g => g.patterns.map(([id]) => id)));
  const linkedFrom = {};
  order.forEach((id, i) => {
    const L = DDD.patterns[id].lesson;
    if ((L.next || null) !== (order[i + 1] || null)) fail(`${id}: the next lesson is ${order[i + 1]}, not ${L.next}`);
    for (const b of L.before || []) if (!order.includes(b)) fail(`${id}: "Read first" names ${b}, which does not exist`);
    if (L.sprint) linkedFrom[L.sprint] = i;
  });
  for (const p of Object.values(DDD.patterns).filter(x => x.kind === 'sprint' && x.sprint.proj === 'nexus')) {
    if (!(p.id in linkedFrom)) { fail(`no lesson links to ${p.id}`); continue; }
    for (const id of p.sprint.practices) if (order.indexOf(id) > linkedFrom[p.id]) fail(`${p.id} is linked before its lesson ${id}`);
  }
  // Terms of the catalog are in the glossary, companions and old sections lead to something real, and the menu name is the name on the page.
  const terms = new Set(DDD.glossary.map(g => g.id));
  for (const id of order) {
    const c = DDD.findCatalogEntry(id);
    for (const [word, t] of Object.entries(c.terms)) if (!terms.has(t)) fail(`${id}: "${word}" names the glossary term ${t}, which does not exist`);
    if (DDD.patterns[id].name !== c.name) fail(`${id} is called "${DDD.patterns[id].name}" on the page and "${c.name}" in the menu`);
    if (DDD.patterns[id].category !== c.group.name) fail(`${id} says it is in "${DDD.patterns[id].category}", and the menu says "${c.group.name}"`);
    if (!(DDD.sources[id] || []).length) fail(`${id} names no source (js/sources.js)`);
    if (!DDD.patterns[id].lesson.critical.includes('The limit')) fail(`${id}: the box about critical systems names no limit`);
  }
  for (const id of Object.keys(DDD.companions)) if (!order.includes(id)) fail(`the companion ${id} is no lesson`);
  for (const id of Object.keys(DDD.origins)) if (!order.includes(id) || DDD.companions[id]) fail(`the origin of ${id} has no lesson, or the lesson is a companion`);
  // The page #/origins and the marks under the lesson titles say the same.
  for (const g of DDD.originGroups) for (const e of g.entries) for (const id of [e.page, ...(e.also || [])]) {
    const mark = DDD.companions[id] ? 'beside' : (DDD.origins[id] || [])[0];
    if (mark !== g.kind) fail(`#/origins lists ${e.name} as ${g.kind}, and the lesson ${id} is marked ${mark}`);
  }
  const routed = new Set(DDD.originGroups.flatMap(g => g.entries.flatMap(e => [e.page, ...(e.also || [])])));
  for (const id of Object.keys(DDD.companions)) if (!routed.has(id)) fail(`the companion ${id} is missing on #/origins`);
  // Hidden questions: each belongs to one lesson and one group, and the wrong turn is neither the first thought nor the last.
  for (const d of DDD.deadEnds) {
    if (!order.includes(d.page) || DDD.deadEnds.some(x => x !== d && (x.page === d.page || x.id === d.id))) fail(`the hidden question ${d.id} needs a lesson and an id of its own`);
    if (!DDD.deadEndGroups.some(g => g[0] === d.group)) fail(`the hidden question ${d.id} is in no group`);
    if (!(d.turn > 0 && d.turn < d.steps.length - 1)) fail(`the hidden question ${d.id} turns at the first or the last thought`);
  }
  for (const n of [1, 2, 3]) if (DDD.deadEnds.filter(d => d.turn === n).length > DDD.deadEnds.length / 2) fail(`too many hidden questions turn at thought ${n + 1}: the place gives the answer away`);
  for (const s of Object.values(DDD.movedSections)) if (!DDD.sections.some(x => x.id === s)) fail(`an old section moved to ${s}, which does not exist`);
  for (const d of DDD.distinctions || []) for (const id of d.pages) if (!DDD.patterns[id]) fail(`the pair ${d.id} names ${id}, which does not exist`);

  for (const id of [...Object.keys(DDD.sources), ...Object.keys(DDD.debates)]) if (!order.includes(id)) fail(`js/sources.js names ${id}, which is no lesson`);

  // A quiz must not give its answers away by their length: always taking the option at one place in the order of length must not pay off.
  const rank = [0, 0, 0, 0];
  for (const id of order) for (const q of DDD.patterns[id].quiz) rank[q.options.filter(o => o.length > q.options[q.answer].length).length]++;
  const all = rank.reduce((a, b) => a + b);
  rank.forEach((n, i) => { if (n / all > 0.35) fail(`in ${Math.round(100 * n / all)}% of the quiz questions, the right answer is number ${i + 1} by length (at most 35%)`); });

  const solution = source('nexus', 's3', 'Nexus.Diagnostics/RootCauseCase.cs').split('\n').map(l => l.trim());
  for (const l of DDD.patterns['root-cause-case'].lesson.code.split('\n').map(x => x.trim())) if (l && !l.startsWith('// ...') && !solution.includes(l)) fail(`root-cause-case shows a line that is not in the solution: ${l}`);
}

console.log(`ok   ${appFiles.length} app files, ${assets.size} precached`);
if (failed) { console.error(`${failed} problem(s)`); process.exit(1); }
