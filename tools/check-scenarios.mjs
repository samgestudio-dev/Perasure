#!/usr/bin/env node
/* Entry check for Dev Mode scenarios (devmode/data/scenarios.js): every step names a real page and state, `from` makes no cycle,
   every page state is in a scenario or in `unreachable`, iteration changes name real scenarios.
   node tools/check-scenarios.mjs [--partial]    (--partial skips only the coverage rule, while content is being written) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const hasText = (t) => t && typeof t === 'object' && typeof t.zh === 'string' && typeof t.en === 'string';

export function check({ pages, scenarios, iterations }, { partial = false } = {}) {
  const errors = [];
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
        if (n.kind !== 'question' && n.kind !== 'dev') errors.push(`${W}: note kind "${n.kind}" is not question or dev`);
        if (!hasText(n.text)) errors.push(`${W}: a note needs text { zh, en }`);
      }
    });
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
  return { errors, covered: covered.size, total };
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
  const r = check(loadData(root), { partial: process.argv.includes('--partial') });
  if (r.errors.length) { console.log(r.errors.join('\n')); process.exit(1); }
  console.log(`Scenarios: ${r.covered} of ${r.total} page states covered, every reference fine.`);
}
