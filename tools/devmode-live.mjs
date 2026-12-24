#!/usr/bin/env node
/* Dev Mode follows this app by itself (owner, 2026-12-24: the demos change all the time, and nobody should have to say so there). Two halves:
     node tools/devmode-live.mjs --check     what Dev Mode still misses and no program can write: a page nobody has named, a setting no page shows, a scenario on something that is gone … (devmode/upkeep.js
                                             has the whole list). Exit 1 while there is something. The change that causes it writes it down, before the push
     node tools/devmode-live.mjs <folder>    what the workflow "Dev Mode live" does on every push to main: makes the index of the code, the scenarios and the list of texts again with this repo's own tools and
                                             puts them into <folder>, with the same as JSON for the MCP and made.json (platform repo, worker/index.js → "What a push makes of itself"). It goes on the branch
                                             devmode-mcp; nothing is committed on main. Add --places to look on every page for where the texts show (Chrome, minutes): exit 1 when there is nothing new to publish
   The same file is in every app's repo and uses the tools that repo has. It writes devmode/data/*.js where they are, like the tools themselves. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DATA = 'devmode/data/', at = f => path.join(ROOT, f), has = f => fs.existsSync(at(f));
const MADE = ['index.js', 'scenarios.js', 'strings.js'];   /* made by a tool ; the rest of devmode/data is written by hand */
const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256e6 }); } catch { return null; } };

/* devmode/data as a page of Dev Mode has it, with the comparison itself (window.DM.UP). index: another file than the one in devmode/data */
function load(index) {
  const ctx = { window: { DM: {} }, document: { querySelector: () => null, currentScript: null }, console, URLSearchParams };
  for (const f of [...['pages', 'index', 'scenarios', 'strings', 'changes'].map(n => (n === 'index' && index) || at(DATA + n + '.js')), at('devmode/upkeep.js')]) if (fs.existsSync(f)) vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx, { timeout: 5000, filename: f });
  return ctx.window;
}
/* one of the repo's tools, if it has it → what stopped it, or null */
function tool(file, ...args) {
  if (!has('tools/' + file)) return null;
  const r = spawnSync(file.endsWith('.py') ? 'python3' : process.execPath, [at('tools/' + file), ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6 }), said = ((r.stderr || '') + (r.stdout || '') + (r.error ? r.error.message : '')).trim();
  return r.status === 0 ? null : { k: 'tool', file: 'tools/' + file, error: said.split('\n').slice(-3).join(' · ').slice(-400) };
}

/* what still has to be written down, a line each. The index is made anew for it: the one in the repo may be older than the code. The lists of texts and scenarios have to be of now, too: what is held against them would be wrong */
export function missing() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'devmode-')), file = path.join(dir, 'index.js'), old = [tool('strings.mjs', 'check'), tool('build-scenarios.mjs', '--check')].filter(Boolean).map(x => x.error);
  try { const bad = tool('devmode-index.py', ROOT, file), W = load(bad ? null : file); return [...(bad ? [bad.file + ': ' + bad.error] : []), ...old, ...W.DM.UP.list(W).map(x => W.DM.UP.say(x, true))]; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/* pushed commits that no entry of the change record names. tools/changes.mjs stops them before a push ; this finds the ones that came another way */
function loose(items) {
  const own = items.flatMap(i => i.commits || []), first = [...items].reverse().flatMap(i => i.commits || [])[0], log = first && git('log', '--no-merges', '--name-only', '--format=%x1e%h%x1f%s%x1f%b%x1f', first + '..HEAD'); if (!log) return [];
  return log.split('\x1e').slice(1).map(s => { const [sha, title, body, files] = s.split('\x1f'); return { sha, title, body, files: files.trim().split('\n').filter(Boolean) }; })
    .filter(c => !(/^Text-Update: *T\d+$/m.test(c.body) || items.some(i => new RegExp(`^Change: .*#${i.id}\\b`, 'm').test(c.body)) || own.some(x => c.sha.startsWith(x) || x.startsWith(c.sha)) || c.files.every(f => f === DATA + 'changes.js')))
    .map(c => ({ k: 'commit', sha: c.sha, title: c.title }));
}

function make(out, places) {
  const commit = (git('rev-parse', 'HEAD') || '').trim(), before = f => git('show', 'origin/devmode-mcp:' + f), was = JSON.parse(before('made.json') || '{}');
  /* the ids of the repo's own copies: the site goes by its own copy again as soon as somebody changes that */
  const own = Object.fromEntries((git('ls-tree', 'HEAD', DATA) || '').split('\n').map(l => /^\S+ blob (\S+)\t(.*)$/.exec(l)).filter(Boolean).map(m => [path.basename(m[2]), m[1]]).filter(([f]) => MADE.includes(f)));
  const todo = [], run = (...a) => { const bad = tool(...a); if (bad) { console.log(`::warning::${bad.file} stopped: ${bad.error}`); todo.push(bad); } return !bad; };
  /* where the texts show is only looked for again when something on the pages can have moved. The places found last time go on as long as nobody has made the list by hand since */
  const seen = ['app', 'shared', 'tokens', DATA + 'pages.js', 'tools/strings.mjs'].map(f => (git('rev-parse', 'HEAD:' + f) || '').trim().slice(0, 12)).join('-'), kept = has('tools/strings.mjs') && was.own && was.own['strings.js'] === own['strings.js'] && before('strings.js');
  if (places && (!has('tools/strings.mjs') || (kept && was.places === seen))) { console.log('Where the texts show is up to date.'); return false; }
  if (kept) fs.writeFileSync(at(DATA + 'strings.js'), kept);
  run('devmode-index.py'); run('build-scenarios.mjs', '--partial', '--live');
  const found = places ? run('strings.mjs', 'build', '--live') : null; if (!places) run('strings.mjs', 'build', '--fast', '--live'); if (found === false) return false;
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const files = MADE.filter(f => has(DATA + f)); for (const f of files) fs.copyFileSync(at(DATA + f), path.join(out, f));
  execFileSync(process.execPath, [at('tools/devmode-mcp-data.mjs'), path.join(out, 'data.json')], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, GITHUB_SHA: commit } });
  const W = load(), P = W.DM_PAGES, T = W.DM_STRINGS, C = W.DM_CHANGES; todo.push(...W.DM.UP.list(W), ...(C ? loose(C.items) : []));
  /* profile: what this app has by now, for the MCP */
  const made = { commit, at: new Date().toISOString(), own, files, places: found ? seen : kept ? was.places : null, profile: { changes: !!C, scenarios: !!(W.DM_SCENARIOS && W.DM_SCENARIOS.scenarios.length), strings: !!T, ...(T && { langs: T.langs.map(l => l.id) }), dark: /(^|&)theme=/.test(P.BASE) }, todo };
  fs.writeFileSync(path.join(out, 'made.json'), JSON.stringify(made, null, 1));
  console.log(`Made for ${commit.slice(0, 7)}: ${files.join(', ')}` + (todo.length ? `\n::warning::Dev Mode still misses ${todo.length}:\n` + todo.map(x => '  ' + W.DM.UP.say(x, true)).join('\n') : ''));
  return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [what, more] = process.argv.slice(2);
  if (what === '--check') { const l = missing(); console.log(l.length ? l.map(s => '- ' + s).join('\n') + `\n${l.length} to write down, in the change that made them.` : 'Dev Mode has everything it needs.'); process.exit(l.length ? 1 : 0); }
  if (!what || what.startsWith('-')) { console.log('node tools/devmode-live.mjs --check | <folder> [--places]'); process.exit(1); }
  process.exit(make(path.resolve(what), more === '--places') ? 0 : 1);
}
