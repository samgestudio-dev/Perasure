#!/usr/bin/env node
/* Dev Mode data for the hosted MCP server — writes devmode/data/pages.js, iterations.js, status.js and changes.js as one JSON file (the Worker in
   the devmode-platform repo reads it from this repo's branch devmode-mcp; Cloudflare Workers can't run those scripts), and scenarios.js and
   strings.js as scenarios.json and strings.json beside it (read only when an AI asks for them). An app has the last three or not. The same file is
   in every app's repo; tools/devmode-live.mjs runs it on every push to main.   node tools/devmode-mcp-data.mjs [out.json]   (default: only the first, to stdout) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function run(code) {
  const ctx = { window: {}, document: { querySelector: () => null, currentScript: null }, console, URLSearchParams };
  vm.runInNewContext(code, ctx, { timeout: 3000 });
  return ctx.window;
}
const read = f => fs.readFileSync(path.join(ROOT, 'devmode', 'data', f + '.js'), 'utf8'), plain = x => JSON.parse(JSON.stringify(x));
const more = f => (fs.existsSync(path.join(ROOT, 'devmode', 'data', f + '.js')) ? plain(run(read(f))['DM_' + f.toUpperCase()]) : null);
const pages = run(read('pages')).DM_PAGES;
/* plain data only: what the MCP core's pagesFrom() needs (it rebuilds byId, url and js the same way pages.js does) */
const d = { BASE: pages.BASE, tabParam: pages.TAB_PARAM, ...(pages.notPages && { notPages: pages.notPages }), sections: plain(pages.sections), iterations: plain(run(read('iterations')).DM_ITERATIONS), status: plain(run(read('status')).DM_STATUS), changes: more('changes') };
const json = JSON.stringify({ commit: process.env.GITHUB_SHA || null, made: new Date().toISOString(), ...d });
if (process.argv[2]) {
  fs.writeFileSync(process.argv[2], json);
  for (const f of ['scenarios', 'strings']) { const x = more(f); if (x) fs.writeFileSync(path.join(path.dirname(process.argv[2]), f + '.json'), JSON.stringify(x)); }
} else process.stdout.write(json);
