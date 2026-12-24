/* Dev Mode — keeping up with the app by itself (owner, 2026-12-24: the demos change all the time, and nobody should have to say so here). What an app's repo writes by hand
   (devmode/data/pages.js: its pages and their states; scenarios.js) is held against what its code really has (devmode/data/index.js, made from the code again on every push):
     DM.UP.fill(P, I)     DM_PAGES as the code has it, in place: pages nobody has written down yet come in a group of their own ('new'), pages whose code is gone go to another one ('gone')
     DM.UP.list(W)        what no program can write and somebody still has to, for W = { DM_PAGES, DM_INDEX, DM_SCENARIOS, DM_STRINGS }: [{ k, … }], empty when all is said
       page  { id, kind, file, line }     a page of the code that pages.js doesn't have
       gone  { id, state }                a page (or one state of it) in pages.js that opens code which isn't there any more
       state { key, value, label }        a way to set the app (its Tune panel) that no state of a page shows
       step  { sc, st, page, state }      a step of a scenario on a page or state that isn't there
       scene { id, state }                a state of a page that is in no scenario
       words { text, sc: [ids] }          words a scenario quotes that the app doesn't say (any more)
       kind  { ids }                      texts whose kind (button, title, error …) was only guessed: devmode/data/strings.meta.json doesn't say it
       commit { sha, title } and tool { file, error }   only a push knows them (the app repo's tools/devmode-live.mjs): a commit no entry of the change record names, a tool that stopped
       index {}                           the index knows too little of the app: the tool that makes it needs a look, nothing else is said
     DM.UP.say(x, en)     one of them as a line for whoever has to write it, with the file it goes into (what a person reads in Dev Mode is shorter: js/upkeepview.js)
   What is none of these on purpose is said once, where it belongs: DM_PAGES.notPages ['tabs'], DM_PAGES.notStates ['theme', 'net=slow'], DM_SCENARIOS.unreachable, DM_SCENARIOS.notWords ['GCash app'].
   No interface, no React, nothing of the other js files: Dev Mode runs it (js/app.js), the MCP (mcp/logic.mjs) and, as the copy devmode/upkeep.js, the check each app's repo makes before a push. */
(function () {
  'use strict';
  var DM = window.DM, UP = DM.UP = {};

  /* the names of the code a page (or a state of it) opens: ?page=, ?tab=, ?sheet=, APP.go('x'), APP.open('x') */
  function opens(p, st) {
    var js = (st && st.js) || p.js || '', q = new URLSearchParams((st && st.q) || p.q || ''), l = [p.page, p.tab && !js ? p.tab : null, q.get('page'), q.get('sheet')];
    js.replace(/\bAPP\.(?:go|open|push|replace)\(\s*['"]([\w-]+)['"]/g, function (m, n) { l.push(n); return m; });
    return l.filter(Boolean);
  }
  function each(P, f) { P.sections.forEach(function (s) { if (!s.auto) s.pages.forEach(function (p) { f(p, s); }); }); }
  function states(p) { return p.states && p.states.length ? p.states : [null]; }
  /* where a step of a scenario is → [page, state number], or null: as DM.stepState (js/scenarios.js), which an app's repo doesn't have */
  function where(page, state, P) {
    var p = P.byId[page], i; if (!p) return null; if (state === undefined) return [p, 0];
    if (!p.states || !p.states.length) return state === p.en || state === p.id ? [p, 0] : null;
    for (i = 0; i < p.states.length; i++) if (p.states[i].en === state) return [p, i]; return null;
  }
  /* what the code has and pages.js doesn't, and the other way round → { add: [index pages], gone: [pages], bad: [[page, state]] }, or null when the index can't be right */
  function compare(P, I) {
    var C = I && I.pages, had = {}, gone = [], bad = [], n = 0, no = P.notPages || []; if (!C || !Object.keys(C).length) return null;
    each(P, function (p) {
      n++; had[p.id] = had[p.code] = 1; var miss = states(p).map(function (st) { var l = opens(p, st); l.forEach(function (x) { had[x] = 1; }); return l.some(function (x) { return !C[x]; }); });
      if (miss.every(Boolean)) gone.push(p); else miss.forEach(function (x, i) { if (x) bad.push([p, p.states[i]]); });
    });
    if (gone.length > 2 && gone.length > n / 3) return null;
    return { add: Object.keys(C).filter(function (id) { return !had[id] && no.indexOf(id) < 0; }).map(function (id) { return C[id]; }), gone: gone, bad: bad };
  }
  function title(id) { var s = id.replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2'); return s.charAt(0).toUpperCase() + s.slice(1); }
  UP.fill = function (P, I) {
    if (!P || P.held) return P; var x = compare(P, I); P.held = x || {}; if (!x) return P;   /* held: what list() goes by afterwards */
    x.bad.forEach(function (b) { b[1].gone = true; });
    if (x.gone.length) {
      P.sections.forEach(function (s) { s.pages = s.pages.filter(function (p) { return x.gone.indexOf(p) < 0; }); });
      P.sections = P.sections.filter(function (s) { return s.pages.length; });
      x.gone.forEach(function (p) { p.gone = true; p.section = 'gone'; });
      P.sections.push({ id: 'gone', name: '代码里已经没有了', en: 'No longer in the code', auto: true, pages: x.gone });
    }
    if (x.add.length) P.sections.push({ id: 'new', name: '新页面', en: 'New pages', auto: true, pages: x.add.map(function (c) {
      var line = (c.doc || '').split('\n')[0].trim(), p = { id: c.id, name: title(c.id), en: title(c.id), kind: c.kind, code: c.id, section: 'new', auto: true };
      if (c.kind === 'sheet') p.js = "APP.open('" + c.id + "')"; else p[c.kind === 'tab' ? 'tab' : 'page'] = c.id;
      if (line) p.note = p.noteEn = line; return P.byId[c.id] = p;
    }) });
    return P;
  };

  /* ---- the words scenarios quote ---- */
  function norm(s) { return String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/\{\w+\}/g, '{}').replace(/<[^<>]+>/g, '…').replace(/\s+/g, ' ').replace(/[\s.…:!?›→]+$/, '').trim(); }
  function like(x, gap, whole) { return new RegExp((whole ? '^' : '') + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(gap).join('.+?') + (whole ? '$' : '')); }
  function words(W) {
    var S = W.DM_SCENARIOS, all = [], names = {}, bad = {}, out = []; if (!S || !W.DM_STRINGS) return out;
    W.DM_STRINGS.strings.forEach(function (s) { W.DM_STRINGS.langs.forEach(function (l) { if (s[l.id]) all.push(norm(s[l.id])); }); });
    var made = all.filter(function (x) { return x.indexOf('{}') >= 0; }).map(function (x) { return like(x, '\\{\\}', true); });
    function name(x) { if (x) [x, x.en, x.zh, x.name].forEach(function (s) { if (typeof s === 'string') names[norm(s)] = 1; }); }
    each(W.DM_PAGES, function (p, s) { name(s); name(p); (p.states || []).forEach(name); });
    ((W.DM_INDEX || {}).settings || []).forEach(function (s) { s.options.forEach(function (o) { name(o[1]); }); }); ((W.DM_INDEX || {}).names || []).forEach(name);
    S.scenarios.forEach(function (s) { name(s.title); }); (S.groups || []).concat(S.exceptions || []).forEach(function (x) { name(x.name); }); (S.notWords || []).forEach(name);
    var full = '\n' + all.concat(Object.keys(names)).join('\n') + '\n', texts = '\n' + all.join('\n') + '\n', told = {};
    /* a text of the app or a part of one, a name of this page's own, or several of them in one line ("In review · Application in progress") ; "from … to …" and an amount behind it may stand for a value */
    function one(part) {
      var y = norm(part), bare = y.replace(/( ?[–-]? ?₱[\d,.]+)+$/, '');
      return !/[a-z]{2}/.test(bare) || [y, bare].some(function (z) { return full.indexOf(z) >= 0 || made.some(function (r) { return r.test(z); }); }) || (y.indexOf('…') >= 0 && like(y, '…').test(texts));
    }
    function known(q) { return q in told ? told[q] : told[q] = one(q) || q.split(' · ').every(one); }
    function look(o, id) {
      if (typeof o === 'string') o.replace(/[“「"]([A-Z₱][^“”「」"\n]{2,70}?)[”」"]/g, function (m, q) { if (!known(q)) (bad[q] = bad[q] || {})[id] = 1; return m; });
      else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { look(o[k], id); });
    }
    S.scenarios.forEach(function (s) { look(s, s.id); });
    Object.keys(bad).forEach(function (q) { out.push({ k: 'words', text: q, sc: Object.keys(bad[q]) }); }); return out;
  }

  UP.list = function (W) {
    var P = W.DM_PAGES, I = W.DM_INDEX, S = W.DM_SCENARIOS, out = []; if (!P || !I) return out;
    var x = UP.fill(P, I).held; if (!x.add) return [{ k: 'index' }];
    x.add.forEach(function (c) { out.push({ k: 'page', id: c.id, kind: c.kind, file: c.file, line: c.line }); });
    x.gone.forEach(function (p) { out.push({ k: 'gone', id: p.id }); });
    x.bad.forEach(function (b) { out.push({ k: 'gone', id: b[0].id, state: b[1].en || b[1].name }); });
    /* settings */
    var used = {}, not = P.notStates || []; function use(q) { new URLSearchParams(q || '').forEach(function (v, k) { used[k + '=' + v] = 1; }); }
    use(P.BASE); each(P, function (p) { use(p.q); (p.states || []).forEach(function (s) { use(s.q); }); });
    (I.settings || []).forEach(function (s) { s.options.forEach(function (o) { var v = s.key + '=' + o[0]; if (o[0] !== s.def && !used[v] && not.indexOf(s.key) < 0 && not.indexOf(v) < 0) out.push({ k: 'state', key: s.key, value: o[0], label: s.label + ': ' + o[1] }); }); });
    /* scenarios */
    if (S && S.scenarios) {
      var seen = {}; function mark(page, state, all) { var at = where(page, state, P); if (!at) return false; if (all) states(at[0]).forEach(function (s, i) { seen[page + '#' + i] = 1; }); else seen[page + '#' + at[1]] = 1; return true; }
      S.scenarios.forEach(function (sc) { sc.steps.forEach(function (st) { if (!mark(st.page, st.state) || P.byId[st.page].gone || (states(P.byId[st.page])[where(st.page, st.state, P)[1]] || {}).gone) out.push({ k: 'step', sc: sc.id, st: st.id, page: st.page, state: st.state }); }); });
      (S.unreachable || []).forEach(function (u) { mark(u.page, u.state, u.all); });
      each(P, function (p) { states(p).forEach(function (s, i) { if (!seen[p.id + '#' + i] && !(s && s.gone)) out.push({ k: 'scene', id: p.id, state: s ? s.en : p.en }); }); });
    }
    var no = ((W.DM_STRINGS || {}).strings || []).filter(function (s) { return s.guess; }); if (no.length) out.push({ k: 'kind', ids: no.map(function (s) { return s.id; }) });
    return out.concat(words(W));
  };

  UP.say = function (x, en) {
    var at = x.id + (x.state ? ' · ' + x.state : ''), sc = [].concat(x.sc || []).join(', ');
    return x.k === 'page' ? (en ? 'The page ' + x.id + ' is in the code (' + x.file + ':' + x.line + ') but not in devmode/data/pages.js: write down its name and its states' : '页面 ' + x.id + ' 代码里有（' + x.file + ':' + x.line + '），devmode/data/pages.js 里没有：补上名字和它的每个状态')
      : x.k === 'gone' ? (en ? at + ' in devmode/data/pages.js opens code that is gone: take it out, or point it at what replaced it' : 'devmode/data/pages.js 里的 ' + at + ' 打开的代码已经没有了：删掉，或者指向替代它的页面')
      : x.k === 'state' ? (en ? 'The app can be set to ' + x.key + '=' + x.value + ' (' + x.label + '), and no state in devmode/data/pages.js shows it: add the state, or name it in notStates' : 'App 能调成 ' + x.key + '=' + x.value + '（' + x.label + '），但 devmode/data/pages.js 里没有这个状态：补一个状态，确实不算状态的写进 notStates')
      : x.k === 'step' ? (en ? 'Scenario ' + sc + ', step ' + x.st + ': there is no ' + x.page + (x.state ? ' · ' + x.state : '') : '场景 ' + sc + ' 的 ' + x.st + ' 这一步：' + x.page + (x.state ? ' · ' + x.state : '') + ' 已经没有了')
      : x.k === 'scene' ? (en ? at + ' is in no scenario: put it into one, or say in unreachable why nobody gets there' : at + ' 不在任何场景里：放进一个场景，走不到的写进 unreachable 并说明原因')
      : x.k === 'words' ? (en ? 'Scenario ' + sc + ' quotes “' + x.text + '”, which the app doesn’t say: use its words of today, or name it in notWords' : '场景 ' + sc + ' 里引用的 “' + x.text + '” App 里没有：换成现在的文案，不是 App 文案的写进 notWords')
      : x.k === 'kind' ? (en ? 'New texts without a kind in devmode/data/strings.meta.json: ' : '新文案在 devmode/data/strings.meta.json 里没有写类型：') + x.ids.join(en ? ', ' : '、')
      : x.k === 'tool' ? (en ? x.file + ' stopped at the last push, so its list is the one from before: ' : x.file + ' 上次推送时没有跑完，清单还是之前的：') + x.error
      : x.k === 'commit' ? (en ? 'Commit ' + x.sha + ' (' + x.title + ') is in no entry of the change record' : '提交 ' + x.sha + '（' + x.title + '）在改动记录里没有说明')
      : en ? 'The index of the app’s code knows too few of its pages: the tool that makes it (tools/devmode-index.py) needs a look' : 'App 代码的索引里页面太少：生成它的工具（tools/devmode-index.py）需要检查';
  };
})();
