#!/usr/bin/env node
/* What a change really changes on the pages (owner, 2026-12-25): every element of every page state and every component state, read before and after, and what is different, by its cause.
     node tools/devmode-moves.mjs                        this folder as it is now, against the last commit that was pushed (origin/main): what is about to be pushed, and which pages don't open
     node tools/devmode-moves.mjs <commit> [<commit>]    the same between two commits, or a commit and this folder
     node tools/devmode-moves.mjs --out <folder>         what the workflow "Dev Mode moves" does after every push: goes on from the branch devmode-moves and writes its next state into <folder>
       --at <commit> --from <folder>                     the same for another commit than the newest, going on from the files in a folder: how the pushes from before the workflow were put in
     --only home,otp    only these pages (a component: Button) · --tabs 4    pages open at once · --no-comps    without the components' own pages
   How: each state is opened in a browser of its own (Chrome, no packages needed) whose clock runs only when it is told to, so the same code gives the same answer every time. Dev Mode's own code reads the page: devmode/{upkeep,
   inspector,spot,look,locate,moves}.js are copies of the platform's js/ (never change them here), and moves.js compares. After ways that have proved themselves: a page counts once it holds still, and what doesn't is told apart
   (Playwright) ; a state is the same, changed, new, gone or did not open, never a guess (Vitest) ; only what was opened can be gone (Jest) ; when the reader itself changed, the old commit is read again with it (Semgrep).
   What is on the branch (one commit, replaced each time), for Dev Mode and its MCP:
     made.json         { v, reader, own (fingerprints of the copies in devmode/: Dev Mode says when they are not the platform's any more), commit, at, took, states, comps, els, bad: [[state, what stopped it, the last commit in which it opened]], broken: [[state that came up, with an error]], needs (the files the pages asked for), pages (those with a list in codes/), total, pushes: [newest first: { no, from,
                       to, at, commits, n, states: { changed: how many ; came, went, renamed, opened (opened another way than before: devmode/data/pages.js), bad (not compared): which, by: whose }, kinds: { rule: how many }, by: { '#47' or '' (nobody's for sure): how many } }] }
     now.json          the whole reading of `commit` (js/moves.js → pack): what the next push is compared with
     now/<page>.json   the elements of a page as of `commit`: { names, texts, places, ids, states: { state: { err (it doesn't open), was (then its elements are those of this older commit), els: [[code, the element it is in (its number), its name, its text, where its line is, the id of its text ; numbers in
                       these lists, or -1]] } } } ; a component: now/c.<name>.json
     push/<to>.json    what that push changed: { v, no, from, to, at, commits: [[commit, its change '#47' or null, title, 1: it touched what the pages are made of]], n, states, sums: { all or '#47': [elements that look different, states of
                       pages, states of components] }, keys (names of states), causes: [{ k … (js/moves.js → brief), by: ['#47'] or maybe: [who can be], since (it can be from any commit after this one: the state didn't open for a while), in: [state (its number in keys), how many elements there, …], count,
                       els: [the first of them: [state, name, text, code before, code now, layer]] }] }
     codes/<page>.json where its short codes went: { since (every change from this push on, its no, is in it), now: all codes it has, names, texts, why: [[push, cause (brief), ['#47']]], old: { "<old code>": ["<new code>, or empty when it
                       is gone", push, how (js/moves.js → HOW), [its own causes: numbers in why], [those of what is in it or around it], name, text] }, shut: [[a state that doesn't open now, the last commit in which it did, the codes that only it has]] } ; a code that changed twice is followed from one to the next. The codes of what lies
                       underneath a sheet are in the list of the page it is of
   The same file is in every app's repo. */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SELF = fileURLToPath(import.meta.url), OWN = ['upkeep', 'inspector', 'spot', 'look', 'locate', 'moves'], JS = process.env.DEVMODE_JS || path.join(ROOT, 'devmode');
const FORMAT = 1, KEEP = 200, CAUSES = 600, ELS = 40, OLD = 20000, IN = 12, BRANCH = 'origin/devmode-moves', EMPTY = 2;   /* of the files below ; how many pushes are kept, how many causes of one and elements of a cause are written down (all are counted), how many old codes of a page, how many causes of what is in an element ; a page with fewer elements than
   this has not come up */
/* everything it puts down for a while (the app as it was in a commit, its index, the browsers' profiles) is in one folder, taken away when it ends, also when it is stopped (below: the rest) */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'devmode-')); process.env.TMPDIR = TMP;
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 512e6 }), ask = (...a) => { try { return git(...a); } catch { return null; } };
const js = f => fs.readFileSync(path.join(JS, f + '.js'), 'utf8'), sha = s => createHash('sha256').update(s).digest('hex').slice(0, 12);
const chromeAt = () => [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && fs.existsSync(f)) || (() => { throw new Error('Chrome not found: set CHROME=<path>'); })();
/* which reader made a reading: Dev Mode's files, the part of this one that opens pages, the browser (another one can write the same style rule another way) and the system it runs on (its fonts decide what fits on a line, and an app may draw something else then). Two readings by the same one can be compared */
let key = ''; const opening = () => { const s = fs.readFileSync(SELF, 'utf8'), at = x => s.indexOf('\n/* ---- ' + x + ' ---- */\n'); return s.slice(at('opening pages'), at('the rest')); };
export const reader = () => key || (key = sha(OWN.map(f => js(f).split('/* ---- what lies between two of them ---- */')[0]).join('\n') + opening()) + '-' + (/\d+/.exec(execFileSync(chromeAt(), ['--version'], { encoding: 'utf8' })) || ['?'])[0] + '-' + process.platform);
const M = (() => { const w = { DM: {} }; vm.runInNewContext(js('moves'), { window: w }); return w.DM.MOVES; })();
const plain = x => JSON.parse(JSON.stringify(x));   /* out of the other context */

/* ---- opening pages ---- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
/* the page that reads: Dev Mode without its interface, with the app in a frame. open(…) brings one state up the way Dev Mode does (js/screen.js), in a new frame with nothing left of the one before (only the files that were
   read stay read), settle() ends what is moving, read() gives what is on it */
const PAGE = A => `<!doctype html><meta charset="utf-8"><title>reader</title><body style="margin:0">
<script>window.DM_ROOT='/';window.DM={A:${JSON.stringify({ id: A.id, ns: A.ns, root: '/', stage: A.stage || 'shared/stage.html' })},NS:${JSON.stringify(A.ns)},root:function(){return '/'},latest:function(){return {id:''}},IDX:function(){return DM_INDEX},BRANCH:null};</script>
<script src="/__data/index.js"></script><script src="/devmode/data/pages.js"></script>${OWN.map(f => `<script src="/__js/${f}.js"></script>`).join('')}
<script>
  DM.UP.fill(DM_PAGES,DM_INDEX);var F=null,AT=null,READ={};
  function win(){return F.contentWindow}
  function age(){return AT.ran?performance.now()-AT.ran:win().performance.now()-(win().__up||0)}
  function there(){try{var S=win().APP.S,t=S.stack&&S.stack[S.stack.length-1],p=AT.page;return !p||(p.page?!!t&&t.name===p.page:p.tab&&!p.js?!t&&S.tab===p.tab:true)}catch(e){return true}}
  function frame(url){if(F){['__dmFiles','__dmCode','__dmBook'].forEach(function(k){var v=win()[k];if(v)READ[k]=v});F.remove()}try{localStorage.clear();sessionStorage.clear()}catch(e){}window.__broken.length=0;
    F=document.createElement('iframe');F.style.cssText='width:360px;height:780px;border:0;display:block';document.body.appendChild(F);F.src=url}
  function up(more){var w=win();try{return w.location.href!=='about:blank'&&DM.inspect.ready(w)&&!!w.document.getElementById('root').firstElementChild&&(!more||!!(w.APP&&w.APP.S))}catch(e){return false}}
  function open(kind,id,i){
    AT={kind:kind,s:i,done:false,err:''};var at=AT,n=0;
    if(kind==='comp'){var c=DM_INDEX.components[id];at.comp=c;frame('/'+DM.A.stage+'?entry='+encodeURIComponent(c.gallery)+'&state='+i+'&focus='+encodeURIComponent(c.name));(function wait(){if(AT!==at)return;if(up()){at.done=true;return}if(++n<300)setTimeout(wait,50);else{at.done=true;at.err='it never came up'}})();return}
    var p=DM_PAGES.byId[id],st=(p.states||[])[i],js=DM_PAGES.js(p,st),m=0;at.page=p;frame(DM_PAGES.url(p,st,'/'));
    (function wait(){if(AT!==at)return;if(!up(true)){if(++n<300)setTimeout(wait,50);else{at.done=true;at.err='it never came up'}return}
      var need=js&&/APP\\.borrow/.test(js);
      (function run(){if(AT!==at)return;var w=win(),wd=false,opening=false;try{var sh=w.APP.wd&&w.APP.wd.sheet();wd=!!(sh&&sh.ready&&sh.ready())}catch(e){}try{opening=w.APP.S.stack.some(function(e){return e.name==='opening'})}catch(e){}
        if(((need&&!wd)||opening)&&++m<160)return setTimeout(run,50);
        if(js||m)at.ran=performance.now();if(js){w.__stay=true;try{w.eval(js)}catch(e){at.err='its steps: '+e.message}}
        setTimeout(function(){at.done=true},js?(need?900:500):250)})()})()}
  function settle(){try{win().document.getAnimations().forEach(function(a){var t=a.effect&&a.effect.getComputedTiming();if(a.playState==='running'&&t&&isFinite(t.endTime))a.finish()})}catch(e){}if(AT&&AT.done&&!AT.gone){if(there())AT.ok=age();else if(AT.ok)AT.gone=1}return JSON.stringify({done:!!AT&&AT.done,err:AT?AT.err:'',gone:AT&&AT.gone?AT.ok:0})}
  function drawn(){return new Promise(function(ok){var f=window.__frame;f(function(){f(function(){ok(1)})})})}
  function pictures(){return [].filter.call(win().document.images,function(i){if(i.loading==='lazy')i.loading='eager';return i.getAttribute('src')&&!(i.complete&&i.naturalWidth)}).length}
  function look(){var r=win().document.getElementById('root');return r?r.innerHTML:''}
  function read(){for(var k in READ)if(!win()[k])win()[k]=READ[k];return DM.MOVES.read(win(),AT.page||null,AT.s,AT.comp||null).then(function(r){return JSON.stringify(r)})}
  function book(){return DM.MOVES.book(win()).then(function(b){return JSON.stringify(b)})}
  function broken(){return JSON.stringify([].concat(window.__broken,win().__broken||[]))}
</script>`;
/* in every page before its own code: what goes wrong is kept, with the first line of the app it comes from ; the day is the demo's and the time starts anew ; chance is the same every time ; frames and quiet moments
   come by the page's own clock, not by how busy this machine is ; there is no camera, and that is known at once ; __up is when the app was there. __stay: what the steps of a state bring up for a moment (a toast)
   stays 5 s longer, so that it is still there when the state is read */
const DAY = Date.UTC(2026, 10, 12, 2), REST = 4400;   /* the day the demos live on (app/data.js → TODAY) ; how old a state is when it is read, in ms: what comes and goes by itself is over by then, and no round second is near */
const FIRST = `(function(){var DAY=${DAY},l=window.__broken=[];function at(e){var s=String(e&&e.stack||'').split('\\n').map(function(x){return /https?:\\/\\/[^/]+\\/([^\\s()?:]+)[^\\s():]*:(\\d+):\\d+/.exec(x)}).filter(function(m){return m&&!/^vendor\\//.test(m[1])})[0];return s?' ('+s[1]+':'+s[2]+')':''}
  addEventListener('error',function(e){if(e.message)l.push(e.message.replace(/^Uncaught /,'')+at(e.error))});addEventListener('unhandledrejection',function(e){l.push(String(e.reason&&e.reason.message||e.reason)+at(e.reason))});
  var D=Date;function now(){return DAY+Math.floor(performance.now())}window.Date=new Proxy(D,{construct:function(t,a,n){return Reflect.construct(t,a.length?a:[now()],n)},apply:function(){return new D(now()).toString()},get:function(t,k){return k==='now'?now:Reflect.get(t,k)}});
  var a=20261112;Math.random=function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  var T=window.setTimeout;window.setTimeout=function(f,ms){var a=[].slice.call(arguments);if(window.__stay&&ms>=2500)a[1]=ms+5000;return T.apply(window,a)};
  var Q=[],run=[],id=0,on=0;window.__frame=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(f){Q.push([++id,f]);if(!on)on=setTimeout(function(){on=0;run=Q;Q=[];var t=performance.now();run.forEach(function(x){var g=x[1];if(g)try{g(t)}catch(e){setTimeout(function(){throw e})}})},16);return id};
  window.cancelAnimationFrame=function(i){Q.concat(run).forEach(function(x){if(x[0]===i)x[1]=null})};window.requestIdleCallback=function(f){return setTimeout(function(){f({didTimeout:false,timeRemaining:function(){return 50}})},1)};window.cancelIdleCallback=function(i){clearTimeout(i)};
  window.__up=0;var o=new MutationObserver(function(){var r=document.getElementById('root');if(r&&r.firstElementChild){window.__up=performance.now();o.disconnect()}});o.observe(document,{childList:true,subtree:true});
  var m=navigator.mediaDevices;if(m)m.getUserMedia=function(){return Promise.reject(new DOMException('Requested device not found','NotFoundError'))}})()`;

function serve(root, A, index, asked) {
  const had = new Map(), get = f => { let b = had.get(f); if (b === undefined) had.set(f, b = fs.existsSync(f) && !fs.statSync(f).isDirectory() ? fs.readFileSync(f) : null); return b; };
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]), end = (code, type, body) => { r.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); r.end(body); };
      if (u === '/__read') return end(200, 'text/html', PAGE(A)); if (u === '/__data/index.js') return end(200, 'text/javascript', index); if (u.startsWith('/__js/')) return end(200, 'text/javascript', get(path.join(JS, path.basename(u))));
      const f = path.join(root, u); if (!f.startsWith(root + path.sep)) return end(404, 'text/plain', ''); asked.add(u.slice(1));
      const b = get(f); if (!b) return end(404, 'text/plain', ''); end(200, TYPES[path.extname(f)] || 'application/octet-stream', b);
    }); s.listen(0, '127.0.0.1', () => ok(s));
  });
}
/* nothing here waits for ever: a browser that doesn't start, stops or no longer answers is given up, and another one started */
const within = (ms, words, p) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(words)), ms); })]).finally(() => clearTimeout(t)); };
const live = new Map(), end = p => { try { process.kill(-p.pid, 'SIGKILL'); } catch {} }, clean = p => { const d = live.get(p); try { fs.rmSync(d, { recursive: true, force: true }); live.delete(p); } catch {} };
process.on('exit', () => { for (const p of [...live.keys()]) { end(p); clean(p); } }); for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => process.exit(1));
async function chrome(tries = 3) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moves-')), p = spawn(chromeAt(), ['--headless=new', ...(process.env.CI ? ['--no-sandbox'] : []), '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check',
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
  live.set(p, dir); let dead = null; const wait = {}, ears = new Map(), close = () => { end(p); setTimeout(() => clean(p), 500).unref(); }, stop = e => { dead = dead || e; for (const k of Object.keys(wait)) { const w = wait[k]; delete wait[k]; w[1](dead); } };
  try {
    const url = await within(30000, 'Chrome did not start', new Promise((ok, no) => { let b = ''; p.stderr.on('data', d => { b += d; const m = /ws:\/\/\S+/.exec(b); if (m) ok(m[0]); }); p.on('error', no); p.on('exit', () => { const e = new Error('Chrome stopped: ' + b.slice(-300)); no(e); stop(e); }); }));
    const ws = new WebSocket(url); await within(10000, 'Chrome did not answer', new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('Chrome did not answer')); })); ws.onclose = () => stop(new Error('Chrome stopped'));
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { const w = wait[m.id]; delete wait[m.id]; m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } else if (m.sessionId && ears.has(m.sessionId)) ears.get(m.sessionId)(m); };
    let n = 0; const send = (method, params = {}, sessionId, ms = 60000) => { const id = ++n; return within(ms, 'the page hangs', new Promise((ok, no) => { if (dead) return no(dead); wait[id] = [ok, no]; ws.send(JSON.stringify({ id, method, params, sessionId })); })).finally(() => { delete wait[id]; }); };
    return { send, ears, close, dead: () => !!dead };
  } catch (e) { close(); if (tries > 1) return chrome(tries - 1); throw e; }
}
/* a tab, a browser of its own, that opens one state after the other: go(job, book) → what js/moves.js read, with err (it did not come up), broken (errors on the way), and moves: 1 on an element that is another one 700 ms later */
async function tab(c, base) {
  const { browserContextId } = await c.send('Target.createBrowserContext', { disposeOnDetach: true }), { targetId } = await c.send('Target.createTarget', { url: 'about:blank', browserContextId }), { sessionId: s } = await c.send('Target.attachToTarget', { targetId, flatten: true });
  let over = null; const net = { n: 0, open: new Set() }, real = ms => new Promise(r => setTimeout(r, ms));
  c.ears.set(s, m => {
    if (m.method === 'Network.requestWillBeSent') { net.n++; net.open.add(m.params.requestId); } else if (m.method === 'Network.loadingFinished' || m.method === 'Network.loadingFailed') net.open.delete(m.params.requestId);
    else if (m.method === 'Emulation.virtualTimeBudgetExpired' && over) { const f = over; over = null; f(); }
  });
  const ev = async x => { const r = await c.send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }, s); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  /* the page's clock goes on for so long, and stands still while a file is on its way */
  const go = async ms => { let t; const p = new Promise((ok, no) => { over = ok; t = setTimeout(() => no(new Error('the page hangs')), 20000); }); p.catch(() => {}); try { await c.send('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: ms }, s); await p; } finally { clearTimeout(t); } };
  /* until a step passes in which the page asked for nothing (a part that loads its own code, a library) */
  const quiet = async () => { for (let k = 0; k < 60; k++) { const had = net.n; await go(100); await ev('settle()'); for (let j = 0; j < 2000 && net.open.size; j++) await real(5); if (net.n === had && !net.open.size) return; } };
  /* what watches sizes and places hears of them only when the page is really drawn: twice, and now and then the clock has to go on for that */
  const drawn = async () => { let ok = false; const p = ev('drawn()').then(() => { ok = true; }, () => { ok = true; }); for (let k = 0; k < 40 && !ok; k++) { await Promise.race([p, real(25)]); if (!ok) await go(20); } };
  /* always the same moment of the app's own clock, counted from when it came up or from the steps of its state: a page that changes by itself after a while is read in the same shape every time */
  const to = async t => { for (;;) { const left = t - await ev('age()'); if (left < 1) return; await go(Math.min(250, Math.ceil(left))); await ev('settle()'); } };
  const show = async job => { net.open.clear(); await ev(`open(${JSON.stringify(job.kind)},${JSON.stringify(job.id)},${job.i});0`); let st = {}; for (let t = 0; t < 20000 && !st.done; t += 250) { await go(250); st = JSON.parse(await ev('settle()')); } await quiet(); await drawn(); return st; };
  await c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true }, s); await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }, s); await c.send('Page.enable', {}, s); await c.send('Network.enable', {}, s);
  await c.send('Network.setCacheDisabled', { cacheDisabled: true }, s);   /* what comes at once the second time makes an app start in another order: so every state has its files anew */
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: FIRST }, s); await c.send('Emulation.setVirtualTimePolicy', { policy: 'pause', initialVirtualTime: DAY / 1000 }, s); await c.send('Page.navigate', { url: base + '/__read' }, s); await go(50);
  return {
    async go(job, book) {
      try {
        const st = await show(job); await to(REST - 1500); await drawn(); for (let k = 0; k < 20 && await ev('pictures()'); k++) await go(100); await quiet(); await to(REST - 700);
        const h1 = await ev('look()'); await go(700); let h2 = await ev('look()'); const { gone } = JSON.parse(await ev('settle()'));
        /* a page that goes on to another one by itself (Sending your code): once more, up to just before it does */
        if (gone) { await show(job); await to(gone - 200); h2 = h1; }
        const r = JSON.parse(await ev('read()')); if (!book.is) book.is = JSON.parse(await ev('book()')); if (h1 !== h2) { await go(700); again(r, JSON.parse(await ev('read()'))); }
        return { ...r, err: st.err || (st.done ? r.els.length < EMPTY ? 'nothing on it' : '' : 'it never came up'), broken: [...new Set(JSON.parse(await ev('broken()')))] };
      } catch (e) { return none(e); }
    },
    async close() { c.ears.delete(s); if (!c.dead()) { await c.send('Target.closeTarget', { targetId }, undefined, 5000).catch(() => {}); await c.send('Target.disposeBrowserContext', { browserContextId }, undefined, 5000).catch(() => {}); } }
  };
}
const none = e => ({ err: String((e && e.message) || e).split('\n')[0], stuck: true, broken: [], els: [], hosts: [], says: [], calls: [] });
/* read a second time: what is there now and was not then doesn't hold still */
function again(r, q) { const n = new Map(); for (const e of q.els) n.set(e.code, (n.get(e.code) || 0) + 1); for (const e of r.els) { const k = n.get(e.code) || 0; if (k) n.set(e.code, k - 1); else e.moves = 1; } }

/* the states of an app: [{ kind, id, i, key ('home/Overdue', 'c.Button/Primary'), same (what it is made of, without its name: a state that was only renamed), how (its address and its steps: when they are others than before, what is
   different on it may come from there) }] */
function jobs(W, comps) {
  const l = [], seen = new Set(), put = (kind, id, i, st, name) => { let key = (kind === 'comp' ? 'c.' : '') + id + '/' + (name || i), n = 2; while (seen.has(key)) key = (kind === 'comp' ? 'c.' : '') + id + '/' + (name || i) + ' ' + n++; seen.add(key); l.push({ kind, id, i, key, same: kind === 'comp' ? '' : sha(JSON.stringify([id, st && st.q, st && st.js, st && st.params])), how: kind === 'comp' ? '' : sha(W.DM_PAGES.url(W.DM_PAGES.byId[id], st, '/') + '\n' + W.DM_PAGES.js(W.DM_PAGES.byId[id], st)) }); };
  for (const p of Object.values(W.DM_PAGES.byId)) (p.states && p.states.length ? p.states : [null]).forEach((st, i) => { if (!(p.gone || (st && st.gone))) put('page', p.id, i, st, st && (st.en || st.name)); });
  if (comps) for (const c of Object.values(W.DM_INDEX.components)) if (c.gallery) (c.states && c.states.length ? c.states : ['']).forEach((st, i) => put('comp', c.name, i, null, typeof st === 'string' ? st : st.en || st.name));
  return l;
}
/* all of an app in a folder → a reading (js/moves.js → pack) with book, same and how: { state: … }, broken: { state: [errors] }, asked (its files). again: only these states, for a second look */
export async function readApp(folder, { tabs = 4, only = null, comps = true, states = null, say = () => {} } = {}) {
  const root = path.resolve(folder), from = f => fs.readFileSync(path.join(root, f), 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'index-')), out = path.join(tmp, 'index.js'); let c = null, made = null, starts = 0, srv = null;
  /* the browser ; old: the one that is no good any more */
  const browser = old => { if (!made || (old && old === c)) { if (old) old.close(); if (starts++ > 4) throw new Error('Chrome stops again and again'); c = null; made = chrome().then(x => (c = x)); made.catch(() => {}); } return made; };
  try {
    const r = spawnSync('python3', [path.join(ROOT, 'tools/devmode-index.py'), root, out], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('tools/devmode-index.py: ' + (r.stderr || r.error || '').toString().trim().split('\n').pop());
    const index = fs.readFileSync(out, 'utf8'), A = (() => { const w = {}; vm.runInNewContext(from('devmode/app.js'), { window: w }); return w.DM_APP; })(), W = { DM_ROOT: '/', DM: {} }, ctx = { window: W, document: { querySelector: () => null }, URLSearchParams };
    vm.runInNewContext(from('devmode/data/pages.js'), ctx); vm.runInNewContext(index, ctx); vm.runInNewContext(js('upkeep'), ctx); W.DM.UP.fill(W.DM_PAGES, W.DM_INDEX);
    const all = jobs(W, comps).filter(j => (!only || only.includes(j.id)) && (!states || states.includes(j.key))), asked = new Set(), book = {}, got = []; if (!all.length) return Object.assign(plain(M.pack([])), { book: { rules: [], root: {} }, same: {}, how: {}, broken: {}, asked: [] });
    srv = await serve(root, A, index, asked); await browser(); const base = 'http://127.0.0.1:' + srv.address().port; let k = 0;
    /* a worker: one tab for up to 80 states ; a state that got stuck is tried once more in a new one */
    const worker = async (l, next) => {
      let t = null, m = 0, on = null; const leave = async () => { if (t) await t.close(); t = null; };
      try { for (let n = next(); n < l.length; n = next()) { const x = l[n]; for (let i = 0; i < 2 && (!i || got[x].stuck); i++) {
        try { if (m >= 80) await leave(); if (!t) { on = await browser(); t = await tab(on, base); m = 0; } m++; got[x] = await t.go(all[x], book); if (got[x].stuck) { await leave(); if (on.dead()) await browser(on); } } catch (e) { got[x] = none(e); t = null; await browser(on); }
      } if ((n + 1) % 100 === 0) say(`${n + 1} / ${l.length}`); } } finally { await leave(); }
    };
    await Promise.all(Array.from({ length: Math.min(tabs, all.length) }, () => worker(all.map((_, n) => n), () => k++)));
    /* one that did not come up gets a second chance, alone: a machine that is too busy is no fault of the page */
    const bad = all.map((_, n) => n).filter(n => got[n].err && !got[n].stuck), was = bad.map(n => got[n]); if (bad.length < 20) { let i = 0; await worker(bad, () => i++); bad.forEach((n, j) => { if (got[n].err) got[n] = was[j]; }); }
    const pack = plain(M.pack(all.map((j, n) => [j.key, got[n], got[n].err ? { err: got[n].err } : {}])));
    return Object.assign(pack, { book: book.is || { rules: [], root: {} }, same: Object.fromEntries(all.map(j => [j.key, j.same])), how: Object.fromEntries(all.map(j => [j.key, j.how])), broken: Object.fromEntries(all.map((j, n) => [j.key, got[n].broken]).filter(x => x[1].length)), asked: [...asked].sort() });
  } finally { if (c) c.close(); if (srv) { srv.closeAllConnections(); srv.close(); } fs.rmSync(tmp, { recursive: true, force: true }); }
}
/* ---- the rest ---- */
process.on('exit', () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch {} }); process.on('SIGHUP', () => process.exit(1));   /* after the browsers are gone (above) ; SIGHUP: the terminal was closed */
/* a commit in a folder of its own ; nothing in the repo changes. Left out: old versions of the app that some repos keep */
function checkout(commit) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-')); execFileSync('sh', ['-c', `git archive ${commit} -- . ':(exclude)devmode/snapshots' ':(exclude)devmode/iterations' | tar -x -C "$0"`, dir], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] }); return dir; }
/* this folder, as it is now, in one of its own */
function copy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'folder-')); for (const f of git('ls-files', '-z', '-co', '--exclude-standard', '--', '.', ':(exclude)devmode/snapshots', ':(exclude)devmode/iterations').split('\0')) if (f && fs.existsSync(path.join(ROOT, f))) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f), fs.constants.COPYFILE_FICLONE); }
  return dir;
}
export async function readCommit(commit, o) {
  const had = process.env.DEVMODE_READINGS && !o.states && path.join(process.env.DEVMODE_READINGS, git('rev-parse', commit).slice(0, 7) + '.json'); if (had && fs.existsSync(had)) { const r = JSON.parse(fs.readFileSync(had, 'utf8')); if (r.reader === reader()) return r; }   /* read before, by this same reader */
  const dir = checkout(commit); try { return await readApp(dir, o); } finally { fs.rmSync(dir, { recursive: true, force: true }); } }

/* the commits between two, the oldest first: { sha, id ('#47', 'T5' or null), title, files, lines() }. to null: this folder, with what isn't committed as the last one */
function commits(from, to) {
  const l = (ask('log', '--reverse', '--no-merges', '--name-only', '--format=%x1e%H%x1f%s%x1f%b%x1f', `${from}..${to || 'HEAD'}`) || '').split('\x1e').slice(1).map(s => { const [sha, title, body, files] = s.split('\x1f'), c = /^Change: *#(\d+)/m.exec(body), t = /^Text-Update: *T(\d+)/m.exec(body); return { sha, title, id: c ? '#' + c[1] : t ? 'T' + t[1] : null, files: files.trim().split('\n').filter(Boolean) }; });
  if (!to) { const files = [...new Set([...(ask('diff', '--name-only', 'HEAD') || '').split('\n'), ...(ask('ls-files', '--others', '--exclude-standard') || '').split('\n')])].filter(Boolean); if (files.length) l.push({ sha: '', title: 'not committed yet', id: null, files }); }
  /* what a commit took away and what it put in, in these of its files: { minus, plus }, without the spaces and quotes that say nothing */
  const seen = new Map(), lines = (c, of, k) => {
    if (!seen.has(k)) { const d = of.length ? (ask(...(c.sha ? ['show', '--format=', '--unified=0', c.sha] : ['diff', '--unified=0', 'HEAD']), '--', ...of) || '').split('\n').filter(x => /^[-+](?![-+]{2} )/.test(x)) : [], of1 = m => squeeze(d.filter(x => x[0] === m).join('\n')); seen.set(k, { minus: of1('-'), plus: of1('+') }); }
    return seen.get(k);
  };
  /* a page that only got new ?v= stamps isn't changed code: nearly every commit does that */
  const stamps = (c, l) => { const d = l.length ? ask(...(c.sha ? ['show', '--format=', '--unified=0', c.sha] : ['diff', '--unified=0', 'HEAD']), '--', ...l) || '' : ''; return d.split(/^diff --git /m).slice(1).filter(x => { const of = m => x.split('\n').filter(y => y[0] === m && !/^(?:---|\+\+\+) /.test(y)).map(y => y.slice(1).replace(/\?v=[\w.-]+/g, '')).join('\n'); return of('-') === of('+') && of('+'); }).map(x => (/ b\/(.+)$/m.exec(x) || [])[1]); };
  for (const c of l) { const s = stamps(c, c.files.filter(f => /\.html$/.test(f))); c.code = c.files.filter(f => isCode(f) && !s.includes(f)); c.lines = () => lines(c, c.code, c.sha); c.lists = () => lines(c, c.files.filter(isList), c.sha + ' lists'); }
  return l;
}
const isList = f => /^devmode\/data\/pages\.js$|gallery/.test(f), isCode = f => /\.(?:js|css|webp|png|svg|jpe?g|json|woff2|html)$/.test(f) && !/^(?:devmode|tools|docs)\//.test(f);
function squeeze(s) { return s.replace(/[\s\\'"`]+/g, ''); }
/* whose a cause is. Sure (by) only when just one change did exactly this: it took these words out and put those in, or it wrote the line that makes the element, or it is the only one that touched a line on the way to it. Else maybe, and only
   those that touched the words, a line on the way or the file: when these are many, nobody is named, for that says nothing */
const ids = l => [...new Set(l.map(x => x.id || x.sha.slice(0, 7) || 'not committed'))], named = l => { const i = ids(l); return i.length === 1 ? { by: i } : { by: [], maybe: i }; }, FEW = 8;
/* pairs: [[a, b]], what one of the lines said before and says now. The commits that did exactly this ; half: that touched one of the two */
function did(list, pairs, { of = 'lines', half = false } = {}) { const w = pairs.map(p => p.map(x => squeeze(x || ''))), ok = (x, how) => { const t = x[of](); return w.some(([a, b]) => (a.length > 1 || b.length > 1) && how(!a || t.minus.includes(a), !b || t.plus.includes(b), a, b)); }; return list.filter(x => (half ? ok(x, (m, p, a, b) => (a && m) || (b && p)) : ok(x, (m, p) => m && p))); }
const blames = new Map();
function blame(p, rev, back) {   /* p: [file, line, how many more] → the commits its lines are from ; back: of an older version, rev = from..to, the last commits that still have them */
  const k = [...p, rev, back].join('|'); if (blames.has(k)) return blames.get(k);
  const s = ask('blame', ...(back ? ['--reverse'] : []), '-s', '--porcelain', '-L', `${p[1]},+${p[2] + 1}`, ...(rev ? [rev] : []), '--', p[0]), l = s ? [...new Set([...s.matchAll(/^([0-9a-f]{40}) \d+ \d+/gm)].map(m => m[1]))] : []; blames.set(k, l); return l;
}
/* the commits between the two that touched these lines, wherever they stood then */
function touched(p, from, to, list) { const k = ['L', ...p, from, to].join('|'); if (!blames.has(k)) blames.set(k, (ask('log', '-s', '--no-merges', '--format=%x1e%H', `-L${p[1]},+${p[2] + 1}:${p[0]}`, `${from}..${to || 'HEAD'}`) || '').split('\x1e').slice(1).map(s => s.trim().slice(0, 40))); const s = blames.get(k); return list.filter(x => s.includes(x.sha)); }
/* the values of a token, one for each place that sets it: ':root 1rem | [data-theme="dark"] 2rem' → those that are other ones */
function values(a, b) { const read = s => new Map((s || '').split(' | ').map(x => { const m = /^((?:[:.#[*]\S*\s+)*)(.*)$/.exec(x); return [m[1].trim(), m[2]]; })), x = read(a), y = read(b); return [...new Set([...x.keys(), ...y.keys()])].map(k => [x.get(k) || '', y.get(k) || '']).filter(v => v[0] !== v[1]); }
function whose(c, list, from, to) {
  const code = list.filter(x => x.code.length), on = c.turns || { own: [], way: [] }; if (c.opened) return whoseWay(c.els[0][0], list); if (code.length === 1) return named(code);
  const pairs = c.k === 'rule' ? (c.was ? [[c.was, c.sel]] : M.decls(c.a, c.b).map(d => [d[1] && d[0] + ':' + d[1], d[2] && d[0] + ':' + d[2]])) : c.k === 'token' ? values(c.a, c.b).map(v => v.map(x => x && c.name + ':' + x)) : c.k === 'text' && (c.at || c.key || /\p{L}{4}/u.test(c.a + c.b)) ? [...(c.a !== c.b ? [[c.a, c.b]] : []), ...(c.la !== c.lb ? [[c.la, c.lb]] : [])] :   /* an amount or a date that no line says stands in many places: only the lines on the way can tell */
 c.k === 'line' ? [M.turn(c.a, c.b).slice(1)] : [];
  /* who wrote a line as it is now ; who took one away that isn't there any more: the next one that touched the file after the last commit that has it */
  const wrote = p => { const s = blame(p, to || null); return list.filter(x => s.includes(x.sha || '0'.repeat(40))); };
  const took = p => blame(p, `${from}..${to || 'HEAD'}`, true).flatMap(s => { const i = list.findIndex(x => x.sha === s); return i < 0 && s !== from ? [] : list.slice(i + 1).filter(x => x.files.includes(p[0])).slice(0, 1); }).filter((x, i, l) => l.indexOf(x) === i);
  /* who a line as it is now is from. Blame names the last one who wrote it: for certain only when no other of these commits touched it too (one that takes another back writes its words once more) */
  const from1 = p => { const l = wrote(p); return l.length ? named([...new Set([...l, ...touched(p, from, to, list)])]) : null; };
  const near = c.file ? code.filter(x => x.files.includes(c.file)) : code, by = t => did(code.filter(x => x.files.includes(t[0])), [t.slice(1, 3)]);
  let l = pairs.length ? did(near, pairs) : c.k === 'art' ? code.filter(x => x.files.some(f => path.basename(f) === c.name)) : []; if (l.length) return named(l);
  /* the line that says the text, or that changed itself, as it is now: who wrote it */
  const at = c.k === 'line' ? c.b : c.k === 'text' || c.k === 'token' ? c.at : null; let one = at && at[1] ? from1([at[0], at[1], at[7] || 0]) : null; if (one) return few(one);
  /* the lines that made an element and are new or gone ; then those on the way to it that say something else ; then the line it is made by, which only stands somewhere else now */
  for (const t of on.own) { l = by(t); if (l.length) return named(l); } l = [...new Set(on.way.flatMap(by))]; if (l.length) return named(l); if (on.line) { l = c.k === 'went' ? took(on.line) : []; if (l.length) return named(l); one = c.k === 'went' ? null : from1(on.line); if (one) return few(one); }
  /* everybody who touched a line on the way to it, that one word for word or not */
  l = [...new Set(on.way.flatMap(t => touched([t[0], t[3], t[4]], from, to, list)))]; if (l.length && ids(l).length <= FEW) return named(l);
  const half = (x, w) => did(x, w, { half: true }); l = pairs.length ? half(near, pairs) : [...on.own, ...on.way].flatMap(t => half(code.filter(x => x.files.includes(t[0])), [t.slice(1, 3)])); if (!l.length) { const f = c.file || (c.b && c.b[0]) || (c.at && c.at[0]); l = code.filter(x => f && x.files.includes(f)); }
  return few(named(l));
}
function few(w) { return w.maybe && w.maybe.length > FEW ? { by: [], maybe: [], many: w.maybe.length } : w; }
/* the same for a state of a page or a component that is new, gone or got another name: by the lists they stand in */
const listed = k => { const i = k.indexOf('/'), s = k.slice(i + 1); return /^c\./.test(k) ? s : /^\d+$/.test(s) ? 'id:' + k.slice(0, i) : 'en:' + s; };   /* what a state's own line in its list says of it */
function whoseState(names, list) { const l = list.filter(x => x.files.some(isList)), d = did(l, [names.map(k => k && listed(k))], { of: 'lists' }); return few(named(d.length ? d : l.length ? l : list)); }

/* and who had a state opened another way: whoever changed its own line in the list */
function whoseWay(k, list) { const l = list.filter(x => x.files.includes('devmode/data/pages.js')), d = did(l, [[listed(k), listed(k)]], { of: 'lists' }); return few(named(d.length ? d : l)); }

/* where a style rule, a token or a picture stands in the code as it is now: c.at = [file, line]. A text that is handed on from somewhere else: the one place that names its id, if there is only one */
function placed(causes, b, to) {
  const files = new Map(), whole = new Map(), text = f => { if (!whole.has(f)) whole.set(f, (to ? ask('show', `${to}:${f}`) : fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '') || ''); return whole.get(f); };
  const read = f => { if (!files.has(f)) { const s = text(f), at = []; let t = '', n = 1; for (const x of s) { if (x === '\n') n++; if (/[\s'"]/.test(x)) continue; t += x; for (let i = 0; i < x.length; i++) at.push(n); } files.set(f, { t, at }); } return files.get(f); };
  const line = (f, ...words) => { const s = read(f); for (const w of words) { const i = s.t.indexOf(w.replace(/[\s'"]/g, '')); if (i >= 0) return s.at[i]; } return 0; }, css = b.asked.filter(f => f.endsWith('.css')),
    tables = new Set(Object.values(b.book.strings || {}).flatMap(x => Object.values(x).map(y => y[0]))), code = b.asked.filter(f => /\.js$/.test(f) && !/^(?:vendor|devmode)\//.test(f) && !tables.has(f)), ids = new Map();
  const id = k => { if (!ids.has(k)) ids.set(k, code.flatMap(f => !text(f).includes(k) ? [] : text(f).split('\n').flatMap((x, i) => x.split(new RegExp(`(['"])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`)).slice(2).filter((_, j) => j % 2 === 0).map(() => [f, i + 1, ''])))); return ids.get(k); };
  for (const c of causes) {
    if (c.k === 'rule') { const sel = c.sel.replace(/^@.*\) (?=\S)/, ''); c.at = [c.file, line(c.file, sel + '{', sel)]; }
    else if (c.k === 'token') { const f = css.find(f => line(f, c.name + ':')); if (f) c.at = [f, line(f, c.name + ':')]; }
    else if (c.k === 'art') { const f = b.asked.find(f => path.basename(f) === c.name); if (f) c.at = [f, 0]; }
    else if (c.k === 'text' && !c.at && c.key && id(c.key).length === 1) c.at = id(c.key)[0];
  }
}

/* the pictures that are a page of their own (.html) and got only new ?v= stamps, while nothing else beside them changed: they look as they did */
function stamped(a, b, from, to) {
  const art = R => new Map(R.says.filter(x => x[0] === 'art').map(x => [x[1], x[2]])), x = art(a), y = art(b), l = [...y].filter(([n, v]) => /\.html$/.test(n) && x.has(n) && x.get(n) !== v).map(v => v[0]); if (!l.length) return [];
  const all = (ask('diff', '--name-only', from, ...(to ? [to] : [])) || '').split('\n').filter(Boolean), text = (v, f) => (v ? ask('show', `${v}:${f}`) : fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null), bare = s => s == null ? null : s.trim().replace(/\?v=[\w.-]+/g, '');
  return l.filter(n => { const f = b.asked.find(z => path.basename(z) === n), d = f && path.dirname(f) + '/'; return f && bare(text(from, f)) !== null && bare(text(from, f)) === bare(text(to, f)) && !all.some(z => z.startsWith(d) && !z.endsWith('.html')); });
}
/* two readings → what lies between them, with whose each cause is. A state that only got another name is the same one ; q: what asBefore gave */
export function between(a, b, from, to, q) {
  const renamed = [], page = k => k.split('/')[0]; for (const x of Object.keys(a.states)) if (!b.states[x] && a.same[x]) { const l = Object.keys(b.states).filter(y => !a.states[y] && page(y) === page(x) && b.same[y] === a.same[x]); if (l.length === 1) renamed.push([x, l[0]]); }
  if (renamed.length) { const n = new Map(renamed); const as = x => Object.fromEntries(Object.entries(x || {}).map(([k, v]) => [n.get(k) || k, v])); a = { ...a, states: as(a.states), how: as(a.how) }; }
  b.bare = stamped(a, b, from, to); const r = plain(M.compare(a, b, q)), list = commits(from, to); r.causes.forEach(c => { if (c.key && !(a.book.strings || {})[c.key] && !(b.book.strings || {})[c.key]) delete c.key; });   /* an expression that names a text (m.name) is no string's id */
  r.states.renamed = renamed; r.states.by = Object.fromEntries([...r.states.came.map(k => [k, [null, k]]), ...r.states.went.map(k => [k, [k, null]]), ...renamed.map(x => [x[1], x])].map(([k, n]) => [k, whoseState(n, list)]).concat(r.states.opened.map(k => [k, whoseWay(k, list)]))); placed(r.causes, b, to); r.commits = list.map(c => [c.sha.slice(0, 7), c.id, c.title, ...(c.code.length ? [1] : [])]); 
  /* on a state that didn't open for a while it can be from any commit since it last did */
  const far = new Map(), since = c => { const l = [...new Set(c.els.map(e => (a.states[e[0]] || {}).was || ''))]; if (l.includes('')) return ''; for (const w of l) if (!far.has(w)) far.set(w, commits(w, to)); return l.sort((x, y) => far.get(y).length - far.get(x).length)[0]; };
  r.causes.forEach(c => { const w = since(c); if (w) c.since = w; Object.assign(c, whose(c, w ? far.get(w) : list, w || from, to)); }); return r;
}
/* the states that Dev Mode opens another way than before (devmode/data/pages.js): the new version once more, with them opened as they were. What is different then too, the app did ; the rest only comes from the way */
export async function asBefore(r, from, to, o) {
  const f = 'devmode/data/pages.js', pages = r.states.opened.length ? ask('show', `${from}:${f}`) : null; if (!pages) return null; const old = new Map(r.states.renamed.map(x => [x[1], x[0]])), named = new Map(r.states.renamed), dir = to ? checkout(to) : copy();
  try { fs.writeFileSync(path.join(dir, f), pages); const q = await readApp(dir, { ...o, comps: false, states: r.states.opened.map(k => old.get(k) || k) }); return { ...q, states: Object.fromEntries(Object.entries(q.states).map(([k, s]) => [named.get(k) || k, s])) }; } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
/* read again what changed: what is another one now than a moment ago doesn't hold still. Of many a part of them, spread over all */
async function twice(r, b, read) {
  const l = r.states.changed; if (!l.length) return false; const some = l.length <= 60 ? l : l.filter((_, i) => i % Math.ceil(l.length / 60) === 0), q = await read({ states: some }); let n = 0;
  for (const k of Object.keys(q.states)) { const left = new Map(); if (q.states[k].err || !b.states[k]) continue; for (const e of q.states[k].els) left.set(e[0], (left.get(e[0]) || 0) + 1); for (const e of b.states[k].els) { const m = left.get(e[0]) || 0; if (m) left.set(e[0], m - 1); else if (!e[7]) { e[7] = 1; n++; } } }
  return n > 0;
}

const shown = c => !/^(?:hidden|opened)$/.test(M.kind(c));   /* a cause that somebody who looks at the page can see, and that the app did */
/* what is said about it in a terminal: for the AI that works here, before it pushes */
function report(r, a, b) {
  const pages = c => { const m = new Map(); c.els.forEach(e => m.set(e[0], (m.get(e[0]) || 0) + 1)); return [...m]; }, cut = (l, n) => l.slice(0, n).join(', ') + (l.length > n ? ` and ${l.length - n} more` : ''), out = [];
  const bad = Object.entries(b.states).filter(x => x[1].err), was = k => a.states[k] && !a.states[k].err;
  for (const [k, s] of bad) out.push(`${was(k) ? 'NO LONGER OPENS' : 'Does not open'}: ${k}: ${(b.broken[k] || [s.err]).join(' / ')}`); for (const k of Object.keys(b.broken)) if (!b.states[k].err) out.push(`Opens, with an error: ${k}: ${b.broken[k].join(' / ')}`);
  if (r.states.came.length) out.push('New states: ' + cut(r.states.came, 12)); if (r.states.went.length) out.push('States no longer there: ' + cut(r.states.went, 12)); if (r.states.renamed.length) out.push('Renamed: ' + cut(r.states.renamed.map(x => x.join(' → ')), 12));
  if (r.states.opened.length) out.push(`Opened another way than before (devmode/data/pages.js), so what is different on them need not be a change of the app: ${cut(r.states.opened, 12)}`);
  for (const c of [...r.causes.filter(c => M.kind(c) !== 'opened'), ...r.causes.filter(c => M.kind(c) === 'opened')]) { const p = pages(c); out.push(`- ${M.say(M.brief(c))}\n    ${c.els.length} element${c.els.length === 1 ? '' : 's'} on ${cut(p.map(x => x[0] + (x[1] > 1 ? ' ×' + x[1] : '')), 6)}${c.by.length ? ' · ' + c.by.join(', ') : c.maybe && c.maybe.length ? ' · one of ' + c.maybe.join(', ') : ''}`); }
  if (r.n.loose) out.push(`${r.n.loose} elements don't hold still (something on them moves by itself): nothing is said about them.`); if (r.odd.length) out.push('Changed, and no reason found: ' + cut(r.odd, 12));
  const seen = new Set(r.causes.filter(shown).flatMap(c => c.els.map(e => e[0])));
  out.push(seen.size || r.states.came.length || r.states.went.length ? `${r.n.own + r.n.came + r.n.went + r.n.moved} elements changed themselves, on ${seen.size} of ${Object.keys(b.states).length} states ; ${r.n.along} more have another code only because of something in them or around them, or a line of code that shows nothing.` : 'Nothing that can be seen on the pages changed.'); return out.join('\n');
}

/* the next state of the branch */
async function publish(out, o) {
  /* what is there: the branch, or a folder */
  const raw = f => (o.from ? fs.existsSync(path.join(o.from, f)) ? fs.readFileSync(path.join(o.from, f), 'utf8') : null : ask('show', BRANCH + ':' + f)), was = f => { try { return JSON.parse(raw(f)); } catch { return null; } };
  const there = d => (o.from ? fs.existsSync(path.join(o.from, d)) ? fs.readdirSync(path.join(o.from, d)) : [] : (ask('ls-tree', '--name-only', BRANCH, d + '/') || '').split('\n').filter(Boolean).map(f => path.basename(f))), to = git('rev-parse', (o.at || 'HEAD') + '^{commit}').trim(), R = reader(), old = was('made.json'), t0 = Date.now();
  const known = c => ask('cat-file', '-e', c + '^{commit}') !== null, inside = (x, y) => ask('merge-base', '--is-ancestor', x, y) !== null, main = (ask('rev-parse', '--verify', '--quiet', 'origin/main^{commit}') || '').trim();
  /* after a force push the commit that was read last can be gone. What it looked like is in now.json: it goes on from there, only who did what can't be told. With another reader it would have to be opened again, so then all begins anew */
  const had = old && old.v === FORMAT && (known(old.commit) || old.reader === R) ? old : null; if (had && had.commit === to && had.reader === R) { console.log('Up to date.'); return false; }
  /* an older commit than the last one (somebody started an old run again): the lists are newer, and stay. Unless main itself went back to it */
  if (had && had.commit !== to && inside(to, had.commit) && (!main || inside(had.commit, main))) { console.log(`The lists are of ${had.commit.slice(0, 7)} already, which is newer.`); return false; }
  const from = had ? had.commit : ask('rev-parse', '--verify', (process.env.BEFORE && !/^0+$/.test(process.env.BEFORE) ? process.env.BEFORE : to + '~1') + '^{commit}')?.trim(), again = from === to, books = {}, no = (had ? had.total : 0) + (again ? 0 : 1), pageOf = k => k.split('/')[0];   /* again: the same commit, only the reader is another one. Nothing was pushed */
  /* the list a code belongs to: that of the page its letters name. What lies underneath a sheet has the letters of its own page, whatever is open on top of it */
  const run = (s, k) => { const w = { DM: {} }; vm.runInNewContext(s, { window: w }); return k(w); }, SPOT = run(js('spot'), w => w.DM.SPOT), ID = run(fs.readFileSync(path.join(ROOT, 'devmode/app.js'), 'utf8'), w => w.DM_APP.id), letters = new Map();
  const know = l => { for (const p of l) { const k = SPOT.page(ID, p.startsWith('c.') ? 'c ' + p.slice(2) : 'p ' + p), m = letters.get(k); if (!m) letters.set(k, [p]); else if (!m.includes(p)) m.push(p); } }, home = (c, p) => { const l = letters.get(c.slice(2, 5)) || []; return l.includes(p) ? p : l[0] || p; };
  /* where the codes of a page went so far, as in its file, but with what the numbers stand for. A page that is read for the first time has none */
  const load = p => { if (books[p]) return books[p]; const f = had && was(`codes/${p}.json`), old = new Map(); if (f) for (const [k, [y, n, how, own, other, name, text]] of Object.entries(f.old)) old.set(k, [y, n, how, own.map(i => f.why[i]), other.map(i => f.why[i]), f.names[name], f.texts[text]]); return (books[p] = { since: f ? f.since : no, old }); };
  const put = (r, n, how, was) => {
    const why = r.causes.map(c => [n, plain(M.brief(c)), c.by || [], ...(!(c.by || []).length && (c.maybe || []).length ? [c.maybe] : [])]), by = (r.states && r.states.by) || {};
    const set = (x, k, v) => { const l = load(home(x, pageOf(k))).old, m = l.get(x); if (!m || m[1] !== n || (!m[0] && v[0])) l.set(x, v); };   /* gone here and still there underneath another page: it is there */
    for (const k of Object.keys(r.codes)) for (const [x, y, own, other, h, name, text] of r.codes[k]) if (x && x !== y) set(x, k, [y, n, how ?? h, own.map(i => why[i]), other.slice(0, IN).map(i => why[i]), name, text.slice(0, 200)]);
    /* a whole state that is gone, and everything on it */
    if (was) for (const k of r.states.went) { const w = [n, { k: 'state', key: k }, (by[k] || {}).by || [], ...(((by[k] || {}).maybe || []).length ? [by[k].maybe] : [])]; const said = M.texts(was, k); was.states[k].els.forEach((e, i) => { if (e[0]) set(e[0], k, ['', n, 0, [w], [], was.names[e[2]], said[i].slice(0, 200)]); }); }
  };
  const same = had && had.reader === R, untouched = same && ask('diff', '--quiet', from, to, '--', ...had.needs, 'devmode/data/pages.js', 'devmode/app.js', 'tools/devmode-index.py') !== null; let a = null, b, r = null;
  if (had) { a = was('now.json'); know(there('codes').map(f => path.basename(f, '.json'))); }
  /* a state that doesn't open keeps the elements it had when it last did (was: in which commit): once it opens again it is compared with those, and codes from then still lead to it */
  const keep = (P, k, x, was) => { const err = P.states[k].err; M.part(x, [k], P); Object.assign(P.states[k], { err, was }); };
  if (untouched) b = a; else {
    if (!same && from) {   /* another reader gives other codes to the same elements */
      const fresh = await readCommit(from, o), lost = {}; for (const [k, s] of Object.entries(a ? a.states : {})) if (s.was && fresh.states[k] && fresh.states[k].err) (lost[s.was] = lost[s.was] || []).push(k);
      for (const [c, l] of Object.entries(lost)) if (known(c)) { const x = await readCommit(c, { ...o, states: l }); for (const k of l) if (x.states[k] && !x.states[k].err) keep(fresh, k, x, c); }
      if (a && a.v === fresh.v) { know(Object.keys({ ...a.states, ...fresh.states }).map(pageOf)); const f = plain(M.compare(a, fresh)); Object.values(f.codes).forEach(l => l.forEach(x => { x[2] = []; x[3] = []; })); put(f, had.total, M.HOW.written); } a = fresh;
    }
    b = again ? a : await readCommit(to, o); know(Object.keys({ ...(a ? a.states : {}), ...b.states }).map(pageOf)); const bad = Object.values(b.states).filter(s => s.err).length; if (bad > Object.keys(b.states).length / 5) throw new Error(`${bad} of ${Object.keys(b.states).length} states did not open: ` + Object.entries(b.states).filter(x => x[1].err).slice(0, 3).map(x => x[0] + ': ' + x[1].err).join(' / '));
    if (a && !again) {
      r = between(a, b, from, to); const q = await asBefore(r, from, to, o), moved = await twice(r, b, x => readCommit(to, { ...o, ...x })); if (q || moved) r = between(a, b, from, to, q); put(r, no, null, a);
    }
    for (const [k, s] of Object.entries(b.states)) if (s.err && !s.was) { const x = a && !again && a.states[k]; s.els = []; if (x && x.els.length && (!x.err || x.was)) keep(b, k, a, x.was || from); }
  }
  /* what is written. First everything that is kept of the old one is read: out can be the same folder */
  const lists = {}; for (const p of had ? had.pushes : []) { const f = `push/${p.to.slice(0, 12)}.json`; lists[f] = raw(f); } for (const f of had ? there('codes') : []) if (f.endsWith('.json')) load(path.basename(f, '.json'));
  if (fs.existsSync(out) && fs.readdirSync(out).length && !fs.existsSync(path.join(out, 'made.json'))) throw new Error(out + ' is not empty, and nothing of this tool'); fs.rmSync(out, { recursive: true, force: true }); for (const d of ['now', 'push', 'codes']) fs.mkdirSync(path.join(out, d), { recursive: true });
  const write = (f, x) => fs.writeFileSync(path.join(out, f), JSON.stringify(x)), keys = Object.keys(b.states), list = [...new Set(keys.map(k => k.split('/')[0]))], count = l => l.reduce((m, x) => { m[x] = (m[x] || 0) + 1; return m; }, {});
  const push = { no, from, to, at: ask('log', '-1', '--format=%cI', to).trim(), commits: r ? r.commits : commits(from || to, to).map(c => [c.sha.slice(0, 7), c.id, c.title, ...(c.code.length ? [1] : [])]), n: r ? r.n : null, states: r ? { changed: r.states.changed.length, came: r.states.came, went: r.states.went, renamed: r.states.renamed, opened: r.states.opened, bad: r.states.bad, by: r.states.by } : null, kinds: r ? count(r.causes.map(M.kind)) : {}, by: r ? count(r.causes.filter(c => shown(c) && (c.by.length || !((c.maybe || []).length || c.many))).map(c => c.by[0] || '')) : {} };   /* '': no change that is written down says it. One of several could be meant: that is something else */
  if (!from) { push.from = null; }
  /* of every state the first one before the others */
  const first = l => { const had = new Set(), rest = []; return [...l.filter(e => { if (had.has(e[0])) { rest.push(e); return false; } had.add(e[0]); return true; }), ...rest]; };
  /* how many elements look different, each once, whatever number of causes it has */
  const sums = {}, tally = (k, l) => { const e = new Set(), s = new Set(); for (const c of l) if (shown(c)) for (const x of c.els) { s.add(x[0]); e.add([x[0], x[3], x[4], x[5]].join('\n')); } const n = [...s].filter(x => x.startsWith('c.')).length; sums[k] = [e.size, s.size - n, n]; };
  if (r) { tally('all', r.causes); for (const id of new Set(r.causes.flatMap(c => c.by))) tally(id, r.causes.filter(c => c.by.includes(id))); }
  if (r) {
    const names = new Map(), num = k => names.get(k) ?? (names.set(k, names.size), names.size - 1);
    const causes = r.causes.slice(0, CAUSES).map(c => { const m = new Map(); c.els.forEach(e => m.set(num(e[0]), (m.get(num(e[0])) || 0) + 1)); return { ...plain(M.brief(c)), by: c.by, maybe: c.maybe, many: c.many, ...(c.since ? { since: c.since } : {}), in: [...m].flat(), count: c.els.length, els: first(c.els).slice(0, ELS).map(e => [num(e[0]), e[1], e[2].slice(0, 200), ...e.slice(3)]) }; });
    write(`push/${to.slice(0, 12)}.json`, { v: FORMAT, no, from, to, at: push.at, commits: r.commits, n: r.n, states: r.states, sums, odd: r.odd, more: r.causes.length - causes.length, keys: [...names.keys()], causes });
  }
  /* one commit has one list: when main went back to it and it was pushed again, its older one goes */
  const pushes = [...(again ? [] : [push]), ...(had ? had.pushes : []).filter(p => again || p.to !== to)].slice(0, KEEP); for (const p of pushes) if (again || p !== push) { const f = `push/${p.to.slice(0, 12)}.json`; if (lists[f]) fs.writeFileSync(path.join(out, f), lists[f]); }
  const kept = [], oldest = pushes.length ? pushes[pushes.length - 1].no : no, lists_ = o => { const at = {}; return (k, v) => { const m = at[k] || (at[k] = new Map(), o[k] = [], at[k]), key = typeof v === 'string' ? v : JSON.stringify(v); let i = m.get(key); if (i === undefined) { m.set(key, i = o[k].length); o[k].push(v); } return i; }; };
  const codes = new Map(), open = new Set(); for (const k of keys) for (const e of b.states[k].els) if (e[0]) { const p = home(e[0], pageOf(k)); if (!codes.has(p)) codes.set(p, new Set()); codes.get(p).add(e[0]); if (!b.states[k].err) open.add(e[0]); }
  /* a code that only a state has that doesn't open now, and up to which push that is known. Where the same code stood elsewhere too and went on from there later, that is what became of it */
  const last = new Map(); for (const k of keys) if (b.states[k].was) { const n = Math.max(0, ...pushes.filter(p => p.to === b.states[k].was).map(p => p.no)); for (const e of b.states[k].els) if (e[0] && !open.has(e[0])) last.set(e[0], Math.max(last.get(e[0]) || 0, n)); }
  const ahead = (p, c) => last.has(c) && (load(p).old.get(c) || [])[1] > last.get(c);
  /* these codes: [state, the commit in which it last opened, its codes] */
  const shut = p => keys.filter(k => b.states[k].was).map(k => [k, b.states[k].was, [...new Set(b.states[k].els.map(e => e[0]))].filter(c => c && !open.has(c) && home(c, pageOf(k)) === p && !ahead(p, c)).join(' ')]).filter(x => x[2]);
  for (const p of new Set([...list, ...codes.keys(), ...Object.keys(books)])) {
    const B = load(p), now = new Set([...(codes.get(p) || [])].filter(c => !ahead(p, c))), s = shut(p); let l = [...B.old].filter(([k, x]) => !now.has(k) && x[1] >= oldest - 1), since = Math.max(B.since, oldest);
    if (l.length > OLD) { l.sort((x, y) => y[1][1] - x[1][1]); since = l[OLD][1][1] + 1; l = l.filter(x => x[1][1] >= since); }   /* too many: those of the oldest pushes go, a push at a time */
    if (!now.size && !l.length) continue; const o = { v: FORMAT, since, now: [...now].join(' '), ...(s.length ? { shut: s } : {}), names: [], texts: [], why: [], old: {} }, num = lists_(o);
    for (const [k, [y, n, how, own, other, name, text]] of l) o.old[k] = [y, n, how, own.map(w => num('why', w)), other.map(w => num('why', w)), num('names', name), num('texts', text)]; write(`codes/${p}.json`, o); kept.push(p);
  }
  for (const p of list) {
    const o = { v: FORMAT, names: [], texts: [], places: [], ids: [], states: {} }, num = lists_(o);
    for (const k of keys.filter(k => pageOf(k) === p)) { const s = b.states[k], said = M.texts(b, k); o.states[k.slice(p.length + 1)] = { ...(s.err ? { err: s.err } : {}), ...(s.was ? { was: s.was } : {}), els: s.els.map((e, i) => { const w = b.ways[e[3]] || [], c = b.calls[w[w.length - 1]], f = e[8] >= 0 ? b.froms[e[8]] : null; return [e[0], e[1], num('names', b.names[e[2]]), num('texts', said[i]), c ? num('places', c.slice(0, 3)) : -1, f && f[3] && (b.book.strings || {})[f[3]] ? num('ids', f[3]) : -1]; }) }; }
    write(`now/${p}.json`, o);
  }
  write('now.json', b);
  const els = keys.reduce((n, k) => n + b.states[k].els.length, 0), bad = keys.filter(k => b.states[k].err).map(k => [k, (b.broken[k] || [b.states[k].err]).join(' / '), ...(b.states[k].was ? [b.states[k].was] : [])]), broken = Object.keys(b.broken).filter(k => !b.states[k].err).map(k => [k, b.broken[k].join(' / ')]);
  fs.writeFileSync(path.join(out, 'made.json'), JSON.stringify({ v: FORMAT, reader: R, own: Object.fromEntries(OWN.map(f => [f, sha(js(f))])), commit: to, at: new Date().toISOString(), took: Math.round((Date.now() - t0) / 1000), states: keys.filter(k => !k.startsWith('c.')).length, comps: keys.filter(k => k.startsWith('c.')).length, els, bad, broken, needs: untouched ? had.needs : b.asked, pages: kept, total: no, pushes }, null, 1));
  console.log(again ? `Read again with another reader: ${to.slice(0, 7)}.` : untouched ? `Nothing the pages are made of changed since ${from.slice(0, 7)}.` : r ? report(r, a, b) : 'The first reading.'); return true;
}

if (process.argv[1] && path.resolve(process.argv[1]) === SELF) {
  const args = process.argv.slice(2), take = (f, one) => { const i = args.indexOf(f); if (i < 0) return null; const [, v] = args.splice(i, one ? 2 : 1); return one ? v : true; };
  const out = take('--out', true), only = take('--only', true), at = take('--at', true), base = take('--from', true), o = { at, from: base && path.resolve(base), tabs: +(take('--tabs', true) || Math.max(2, Math.min(6, os.availableParallelism() - 1))), only: only && only.split(','), comps: !take('--no-comps'), say: s => process.stderr.write(s + '\n') };
  if (args.some(a => a.startsWith('-')) || args.length > 2) { console.log('node tools/devmode-moves.mjs [<commit> [<commit>]] [--only home,otp] [--tabs 4] [--no-comps] | --out <folder>'); process.exit(2); }
  if (out) process.exit(await publish(path.resolve(out), o) ? 0 : 3);
  const from = git('rev-parse', (args[0] || 'origin/main') + '^{commit}').trim(), to = args[1] ? git('rev-parse', args[1] + '^{commit}').trim() : null, a = await readCommit(from, o), b = to ? await readCommit(to, o) : await readApp(ROOT, o); let r = between(a, b, from, to); const q = await asBefore(r, from, to, o); if (q) r = between(a, b, from, to, q);
  console.log(report(r, a, b)); process.exit(Object.entries(b.states).some(([k, s]) => s.err && a.states[k] && !a.states[k].err) ? 1 : 0);
}
