#!/usr/bin/env node
/* Entry check for Dev Mode scenarios (devmode/data/scenarios.js): every step names a real page and state, `from` makes no cycle,
   every page state is in a scenario or in `unreachable`, iteration changes name real scenarios.
   Also the optional Insights fields: notes of kind pain / opportunity / question (+ status, decided, evidence), a step's cost and
   exception, a scenario's na, the top-level exceptions and ticketUrl. A declared exception a scenario neither draws nor lists in
   `na` is a hint (never an error).
   node tools/check-scenarios.mjs [--partial] [--gaps]
     --partial skips only the coverage rule, while content is being written; --gaps lists every exception gap (default: the 5 worst) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const hasText = (t) => t && typeof t === 'object' && typeof t.zh === 'string' && typeof t.en === 'string';

const hasLabel = (l) => (typeof l === 'string' && l.trim() !== '') || (l && typeof l === 'object' && ['zh', 'en'].every((k) => typeof l[k] === 'string' && l[k].trim() !== ''));

const KINDS = ['question', 'dev', 'pain', 'opportunity'];
const isInt = (n) => typeof n === 'number' && Number.isInteger(n) && n >= 0;

export function check({ pages, scenarios, iterations }, { partial = false, gaps = false } = {}) {
  const errors = [];
  const hints = [];
  const gapScenarios = [];   // { id, missing: [exception ids] }
  const excIds = new Set();
  if (scenarios.ticketUrl !== undefined && typeof scenarios.ticketUrl !== 'string') errors.push('ticketUrl must be a string');
  for (const x of scenarios.exceptions || []) {
    if (!x || typeof x.id !== 'string' || !hasText(x.name)) errors.push('exceptions: each needs an id and a name { zh, en }');
    else if (excIds.has(x.id)) errors.push(`exceptions: id "${x.id}" is used twice`);
    else excIds.add(x.id);
  }
  const byId = new Map();   // page id -> state names (en); a page with no `states` has one state
  for (const sec of pages.sections || []) for (const p of sec.pages || []) {
    byId.set(p.id, p.states && p.states.length ? p.states.map((s) => s.en) : [p.en || p.id]);
  }
  const total = [...byId.values()].reduce((n, l) => n + l.length, 0);
  const covered = new Set();
  const stateIndex = (page, state) => {   // -1 when unknown; no state = the default (0)
    const names = byId.get(page);
    if (!names) return -1;
    if (state === undefined) return 0;
    return names.indexOf(state);
  };
  const groups = new Set((scenarios.groups || []).map((g) => g.id));
  const seen = new Set();
  for (const sc of scenarios.scenarios || []) {
    const S = `scenario "${sc.id}"`;
    if (seen.has(sc.id)) errors.push(`${S}: id used twice`);
    seen.add(sc.id);
    if (!groups.has(sc.group)) errors.push(`${S}: unknown group "${sc.group}"`);
    for (const k of ['title', 'who', 'goal']) if (!hasText(sc[k])) errors.push(`${S}: ${k} needs { zh, en }`);
    const steps = sc.steps || [];
    if (!steps.length) errors.push(`${S}: no steps`);
    const index = new Map();
    steps.forEach((st, i) => { if (index.has(st.id)) errors.push(`${S} step "${st.id}": id used twice`); else index.set(st.id, i); });
    const parent = (st, i) => (st.from !== undefined ? st.from : (i > 0 ? steps[i - 1].id : undefined));
    steps.forEach((st, i) => {
      const W = `${S} step "${st.id}"`;
      const idx = stateIndex(st.page, st.state);
      if (!byId.has(st.page)) errors.push(`${W}: unknown page "${st.page}"`);
      else if (idx < 0) errors.push(`${W}: page "${st.page}" has no state "${st.state}"`);
      else covered.add(st.page + '#' + idx);
      if (i > 0 && !hasText(st.action)) errors.push(`${W}: needs an action { zh, en } (only the first step has none)`);
      if (st.from !== undefined) {
        if (!index.has(st.from)) errors.push(`${W}: from "${st.from}" points to no step`);
        else {
          const walked = new Set([st.id]);
          let cur = st.from, cyc = false;
          while (cur !== undefined && index.has(cur)) {
            if (walked.has(cur)) { cyc = true; break; }
            walked.add(cur);
            const j = index.get(cur);
            cur = parent(steps[j], j);
          }
          if (cyc) errors.push(`${W}: from "${st.from}" makes a cycle`);
          else if (index.get(st.from) >= i) errors.push(`${W}: from "${st.from}" points forward`);
        }
      }
      for (const n of st.notes || []) {
        if (!KINDS.includes(n.kind)) errors.push(`${W}: note kind "${n.kind}" is not question, dev, pain or opportunity`);
        if (!hasText(n.text)) errors.push(`${W}: a note needs text { zh, en }`);
        if ((n.kind === 'pain' || n.kind === 'opportunity') && n.severity === undefined) errors.push(`${W}: a ${n.kind} note needs severity 1, 2 or 3`);
        else if (n.severity !== undefined && ![1, 2, 3].includes(n.severity)) errors.push(`${W}: severity must be 1, 2 or 3`);
        for (const ev of n.evidence || [])
          if (!ev || !hasLabel(ev.label) || typeof ev.url !== 'string' || !ev.url) errors.push(`${W}: evidence items need a label (text, or { zh, en }) and a url`);
        if (n.kind === 'question') {
          if (n.status !== undefined && n.status !== 'open' && n.status !== 'decided') errors.push(`${W}: question status "${n.status}" is not open or decided`);
          if (n.status === 'decided') {
            if (!n.decided || typeof n.decided.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(n.decided.date)) errors.push(`${W}: a decided question needs decided.date as YYYY-MM-DD`);
            if (!n.decided || !hasText(n.decided.text)) errors.push(`${W}: a decided question needs decided.text { zh, en }`);
          }
        }
      }
      if (st.cost !== undefined) {
        const c = st.cost;
        if (!c || typeof c !== 'object') errors.push(`${W}: cost must be an object`);
        else {
          if (c.inputs !== undefined && !isInt(c.inputs)) errors.push(`${W}: cost.inputs must be a non-negative integer`);
          if (c.wait !== undefined && typeof c.wait !== 'boolean') errors.push(`${W}: cost.wait must be true or false`);
        }
      }
      if (st.exception !== undefined && !excIds.has(st.exception)) errors.push(`${W}: exception "${st.exception}" is not declared in exceptions`);
    });
    const drawn = new Set(steps.map((st) => st.exception).filter((x) => x !== undefined));
    const na = new Set();
    for (const n of sc.na || []) {
      if (!n || !excIds.has(n.exception)) errors.push(`${S}: na names undeclared exception "${n && n.exception}"`);
      else {
        na.add(n.exception);
        if (!hasText(n.why)) errors.push(`${S}: na "${n.exception}" needs why { zh, en }`);
        if (drawn.has(n.exception)) errors.push(`${S}: exception "${n.exception}" is both drawn in a step and in na`);
      }
    }
    const missing = [...excIds].filter((x) => !drawn.has(x) && !na.has(x));
    if (missing.length) gapScenarios.push({ id: sc.id, missing });
  }
  for (const u of scenarios.unreachable || []) {
    const idx = stateIndex(u.page, u.state);
    const W = `unreachable "${u.page}${u.state ? ' / ' + u.state : ''}"`;
    if (!byId.has(u.page)) errors.push(`${W}: unknown page`);
    else if (idx < 0) errors.push(`${W}: page has no state "${u.state}"`);
    else covered.add(u.page + '#' + idx);
    if (!hasText(u.why)) errors.push(`${W}: needs a reason why { zh, en }`);
  }
  for (const it of iterations || []) for (const ch of it.changes || []) for (const id of ch.scenarios || [])
    if (!seen.has(id)) errors.push(`iteration "${it.id}": change names unknown scenario "${id}"`);
  if (!partial) for (const [page, names] of byId) names.forEach((n, i) => {
    if (!covered.has(page + '#' + i)) errors.push(`page "${page}" state "${n}": in no scenario and not in unreachable`);
  });
  const gapCount = gapScenarios.reduce((n, g) => n + g.missing.length, 0);
  if (gaps) for (const g of gapScenarios) for (const x of g.missing) hints.push(`scenario "${g.id}": no step and no na for exception "${x}"`);
  else {
    const worst = [...gapScenarios].sort((a, b) => b.missing.length - a.missing.length).slice(0, 5);
    for (const g of worst) hints.push(`scenario "${g.id}": ${g.missing.length} exception gap(s): ${g.missing.join(', ')}`);
    if (gapScenarios.length > worst.length) hints.push(`... and ${gapScenarios.length - worst.length} more scenario(s) with gaps (--gaps lists every one)`);
  }
  return { errors, hints, gapCount, gapScenarios: gapScenarios.length, covered: covered.size, total };
}

export function loadData(root) {
  const sandbox = { window: {}, document: { querySelector: () => null }, location: { search: '', href: '' } };
  sandbox.window.document = sandbox.document; sandbox.window.location = sandbox.location;
  vm.createContext(sandbox);
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(root, 'devmode/data', f), 'utf8'), sandbox, { filename: f });
  for (const f of ['pages.js', 'scenarios.js', 'iterations.js']) run(f);
  return { pages: sandbox.window.DM_PAGES, scenarios: sandbox.window.DM_SCENARIOS, iterations: sandbox.window.DM_ITERATIONS };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const r = check(loadData(root), { partial: process.argv.includes('--partial'), gaps: process.argv.includes('--gaps') });
  if (r.errors.length) { console.log(r.errors.join('\n')); process.exit(1); }
  console.log(`Scenarios: ${r.covered} of ${r.total} page states covered, every reference fine.`);
  if (r.hints.length) {
    console.log(`Hints (they never fail the run): ${r.gapCount} exception gap(s) in ${r.gapScenarios} scenario(s). Draw the exception as a step, or list it in the scenario's na with the reason.`);
    console.log(r.hints.map((h) => '  ' + h).join('\n'));
  }
}
