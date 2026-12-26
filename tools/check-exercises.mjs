// Checks the content of the Practice tab (js/practice/*.js). Run from the repository root:
//   node tools/check-exercises.mjs                 every step is complete and can be solved
//   node tools/check-exercises.mjs --emit <dir>    also writes all of its C# as one project; then: dotnet build <dir>
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const ctx = vm.createContext({ console, matchMedia: () => ({ matches: false }), document: { getElementById: () => null, addEventListener() {} } });
ctx.window = ctx;
const run = file => vm.runInContext(readFileSync(`js/${file}.js`, 'utf8'), ctx, { filename: `js/${file}.js` });
['catalog', 'pages', 'loader', 'engine'].forEach(run);
ctx.DDD.loader.everything().filter((f, i, all) => all.indexOf(f) === i).forEach(run);
const { DDD } = ctx, kit = DDD.practiceKit;

const problems = [], code = [];
let steps = 0;
for (const id of readdirSync('js/practice').map(n => n.replace(/\.js$/, ''))) {
  const p = DDD.patterns[id], list = DDD.practice[id];
  if (!p || !list) { problems.push(`js/practice/${id}.js does not belong to a page or registers no steps`); continue; }
  list.forEach((s, i) => {
    steps++;
    const fail = msg => problems.push(`${id}, step ${i + 1}: ${msg}`);
    const cs = (what, src) => code.push(`// ${id}, step ${i + 1}: ${what}\nnamespace P${code.length}\n{\n${src.trim()}\n}\n`);
    if (!s.task) fail('no task');
    if (s.kind === 'draw') {
      const uml = kit.diagram(s, p);
      if (!uml) return fail('no diagram');
      if (!s.missing.length) fail('nothing to draw');
      for (const m of [...s.missing, ...Object.keys(s.why || {})]) if (!uml.edges.some(e => e.id === m)) fail(`the diagram has no edge ${m}`);
      for (const m of Object.keys(s.why || {})) if (!s.missing.includes(m)) fail(`explains ${m}, which is not missing`);
      for (const e of uml.edges) for (const end of [e.from, e.to]) if (!uml.nodes.some(n => n.id === end)) fail(`edge ${e.id} leads to the missing box ${end}`);
      if (s.palette) for (const e of uml.edges.filter(x => s.missing.includes(x.id))) if (!s.palette.some(x => x[0] === e.pick)) fail(`edge ${e.id} can't be picked`);
      if (s.palette && s.palette.length > 1) for (const e of uml.edges.filter(x => s.missing.includes(x.id))) if (!e.hint) fail(`edge ${e.id} has no hint`);
      for (const n of uml.nodes) if (!(n.say || n.title)) fail(`box ${n.id} has no name`);
      if (s.code) cs('code to read', s.code);
    } else if (s.kind === 'sequence') {
      const ids = s.lifelines.map(l => l[0]), texts = s.messages.map(m => m[2]);
      if (new Set(texts).size !== texts.length) fail('two messages have the same text');
      for (const [a, b] of s.messages) if (!ids.includes(a) || !ids.includes(b)) fail(`no lifeline ${a} or ${b}`);
      if (s.code) cs('code to read', s.code);
    } else if (s.kind === 'gaps') {
      if (kit.gapCount(s) !== s.hints.length) fail(`${kit.gapCount(s)} gaps but ${s.hints.length} hints`);
      const right = [...s.code.matchAll(/\[\[(.+?)\]\]/g)].flatMap(m => m[1].split('|'));
      for (const w of s.bank || []) if (right.includes(w)) fail(`"${w}" is in the bank as a wrong word, but it is an answer`);
      if (!s.notation) cs('gaps', kit.filled(s));
    } else if (s.kind === 'sort') {
      for (const x of s.items) if (x.length !== 3 || !s.groups.some(g => g[0] === x[1])) fail(`"${x[0]}" needs a group that exists and a reason`);
      for (const [k] of s.groups) if (!s.items.some(x => x[1] === k)) fail(`the group ${k} stays empty`);
    } else if (s.kind === 'order') {
      if (s.items.length < 3 || s.items.some(x => x.length !== 2)) fail('needs three items or more, each with a hint');
      if (new Set(s.items.map(x => x[0])).size !== s.items.length) fail('two items have the same text');
    } else if (s.kind === 'timeline') {
      if (!s.name || !s.unit) fail('needs a name and a unit');
      s.items.forEach(([from, to, state, hint], k) => {
        if (!(from < to) || (k && from !== s.items[k - 1][1])) fail(`${from} to ${to} does not follow the stretch before it`);
        if (!s.states.includes(state)) fail(`the state ${state} is not in the list`);
        if (!hint) fail(`${from} to ${to} has no hint`);
        if (k && state === s.items[k - 1][2]) fail(`nothing changes at ${from}`);
      });
      for (const n of s.states) if (!s.items.some(x => x[2] === n)) fail(`the state ${n} is never used`);
    } else if (s.kind === 'write') {
      if (s.checks.some(c => c.length !== 3 || !(c[1] && c[1].test))) fail('a check needs a text, a regular expression and a hint');
      const ok = kit.passes(s, s.solution);
      ok.forEach((o, k) => { if (!o) fail(`its own solution fails the check "${s.checks[k][0]}"`); });
      if (kit.brackets(s.solution)) fail(`solution: ${kit.brackets(s.solution)}`);
      if (kit.brackets(s.start)) fail(`start: ${kit.brackets(s.start)}`);
      if (kit.passes(s, s.start).every(Boolean)) fail('the text to start from already passes');
      cs('write', `${s.given || ''}\n${s.solution}`);
    } else if (s.kind === 'spot') {
      const lines = kit.spotLines(s), hits = x => lines.filter(l => l.plain.includes(x[0]));
      for (const x of [...s.flaws, ...(s.fine || [])]) {
        if (x.length !== 2 || !x[1]) fail(`"${x[0]}" needs a reason`);
        if (hits(x).length !== 1) fail(`"${x[0]}" is in ${hits(x).length} lines instead of one`);
        else if (hits(x)[0].quiet) fail(`"${x[0]}" is in a line that can't be tapped`);
      }
      for (const l of lines) if (l.flaw && l.fine) fail(`"${l.plain.trim()}" is both a flaw and all right`);
      if (new Set(s.flaws.map(x => hits(x)[0])).size !== s.flaws.length) fail('two flaws are in one line');
      if (!s.task.includes(`<b>${['', 'one', 'two', 'three'][s.flaws.length]}</b>`) && !s.task.includes(`<b>${['', 'One', 'Two', 'Three'][s.flaws.length]}</b>`)) fail('the task does not say how many flaws there are');
      if (!s.after) fail('nothing to take with you (after)');
      if (s.code) cs('code with a flaw', s.code);
    } else if (s.kind === 'judge') {
      if (s.options.length < 2 || s.options.some(o => o.length !== 3 || o.some(x => !x))) fail('needs two options or more, each with an argument and a price');
      if (!(s.look.length >= 2) || s.twist.length !== 2 || !s.after) fail('needs two things to look for, a twist with its answer, and something to take with you');
      const size = s.options.map(o => o[1].length + o[2].length);
      if (Math.max(...size) > 2 * Math.min(...size)) fail('one option gets much more room than the other');
    } else fail(`unknown kind ${s.kind}`);
  });
}

// The ladder: every lesson with practice goes from recognizing to judging.
for (const [id, f] of Object.entries(DDD.pageFiles)) {
  if (!f.practice) continue;
  for (const level of [1, 4, 5]) if (!f.practice.includes(level)) problems.push(`${id} has no practice step of level ${level}`);
}

// The C# of the lessons is compiled too. Extracts of the project (a codeNote says so) are compared with labs/ by check-static.mjs.
for (const p of Object.values(DDD.patterns)) {
  const src = p.lesson && p.lesson.code;
  if (!src || /extract/.test(p.lesson.codeNote || '')) continue;
  const lines = src.split('\n'), usings = lines.filter(l => /^using [\w.]+;$/.test(l));
  code.push(`// lesson ${p.id}\nnamespace P${code.length}\n{\n${usings.join('\n')}\n${lines.filter(l => !usings.includes(l)).join('\n')}\n}\n`);
}

const at = process.argv.indexOf('--emit');
if (at > 0) {
  const dir = process.argv[at + 1];
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'Practice.csproj'), '<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <OutputType>Library</OutputType>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageReference Include="Microsoft.EntityFrameworkCore.Sqlite" Version="10.0.16" />\n  </ItemGroup>\n</Project>\n');
  writeFileSync(join(dir, 'Practice.cs'), '' + code.join('\n'));
}
console.log(`Checked ${steps} practice steps, ${code.length} pieces of C#.`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
