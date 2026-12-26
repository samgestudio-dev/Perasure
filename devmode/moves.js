/* Dev Mode — what a push really changed on the pages (owner, 2026-12-25): every element of every page and state, read before and after, and what is different, by its cause.
   Two halves. In a browser: M.read(win, page, s) → one state of one page (M.read(win, null, s, comp): of a component's own page), each element with its short code (js/spot.js, js/locate.js) and with what it says by itself (js/look.js). Without one: M.pack(list) → all states in one,
   M.compare(a, b) → what lies between two of them. An app's repo has copies of all the files this takes (devmode/) and its tool tools/devmode-moves.mjs, which opens the pages in Chrome after a push ; the results go on the
   repo's branch devmode-moves, and Dev Mode and its MCP read them from there.

   A code changes with everything in it: one word in a button changes the button's, the card's around it and the page's. So nobody would want the list of codes. What people want is the cause, once, and where it shows:
     text    a text says something else now: a → b in English, la → lb in the app's other language
     rule    a rule of a stylesheet gives something else ; token: a token has another value ; art: a picture was drawn anew under its name
     line    the line of code that makes an element, or hands something to it, says something else ; with: what can be seen of it (a class, a style, a picture). Nothing: it does something else, or was only written another way
     look    the element is given something else, and no line on the way to it changed: another number or another rule in the code decides so
     came, went, moved
   Each with the elements it is about ; how many others only change with them is a number.
   Nothing here is a guess: what can't be told apart is left as it is (several equal rows: the same number of them is the same rows), and an element that doesn't hold still is named as such, never as changed.
   Tests: tests/moves.test.mjs. */
(function () {
  'use strict';
  var DM = window.DM = window.DM || {}, M = DM.MOVES = {};
  M.FORMAT = 1;   /* of what M.pack gives: another one can't be compared with */

  /* ---- reading a state (in a browser) ---- */
  /* a layer's name, the same in every language: CS.Button, CS.Button › .cs-btn__label */
  function name(n) { return n.kind === 'element' ? name(n.parent) + ' › ' + n.name : n.kind === 'component' ? (/^APP\./.test(n.name) ? '' : DM.NS + '.') + n.name : n.id || n.name; }
  if (!DM.layerName) DM.layerName = name;   /* outside Dev Mode (js/quick.js has the one that people read) */
  /* → { els: [{ code, up (the element it is in: its number), name, path (its layer), way (the lines that lead to it, from the page inwards: numbers in calls ; the last one makes it), hosts (what it is on the page: numbers in hosts),
     text, from (where on the way that text is said: [file, line, function, its id] ; '' and 0 when only the id is known), key (the name of a row in its list), drawn (what can be read on it when it has no text of the app: an amount, a name) }], hosts: [{ says: [numbers in says], way: [as above, down to this very element] }], says: [entries of DM.LOOK.of(…, own)], calls: [[file, line, function it is in, what it draws, class, key, what it says itself, how many lines more it goes on]] }.
     The first is the page itself. Only what is drawn: an element with no width isn't there */
  M.read = function (win, page, s, comp) {
    return DM.locate.ready(win).then(function () {
      var I = DM.inspect, T = I.tree(win), cx = DM.locate.reading(win, DM.root()), comps = new Map(), layer = new Map(), hosts = new Map(), out = { els: [], hosts: [], says: [], calls: [] }, says = new Map(), calls = new Map(), todo = [], nums = new Map(), away = new Set();
      function file(u, b) { return DM.locate.file(win, u, b); }
      /* what is on its way out isn't on the page any more. What a library draws by itself (the pieces of a Lottie animation) has no line of code: it goes with the element it is in */
      cx.set.forEach(function (f) { if (DM.locate.leaving(f)) (function walk(x) { for (; x; x = x.sibling) { if (x.tag === 5) away.add(x.stateNode); walk(x.child); } })(f.child); });
      [].forEach.call(win.document.querySelectorAll('#root *'), function (el) { if (away.has(el.parentElement)) away.add(el); });   /* also what another component draws into it (the hosted Withdraw card on a home page that leaves) */
      function made(el) { return !away.has(el) && Object.keys(el).some(function (k) { return k.indexOf('__reactFiber$') === 0; }); }
      function there(el) { return made(el) && el.getBoundingClientRect().width > 0; }
      T.list.forEach(function (n) { var e = n.kind === 'component' && I.hosts(n).filter(there)[0], l = e && comps.get(e); if (l) l.push(n); else if (e) comps.set(e, [n]); });
      todo.push({ node: null, up: -1 });
      [].forEach.call(win.document.querySelectorAll('#root *'), function (el) {
        if (!there(el)) return; var up = 0, e = el.parentElement; while (e && !layer.has(e)) e = e.parentElement; if (e) up = layer.get(e);
        (comps.get(el) || []).forEach(function (n) { todo.push({ node: n, up: up }); up = todo.length - 1; layer.set(el, up); nums.set(n, up); });
        if (layer.has(el)) return; var n = I.elementNode(T, el); if (n && n.kind === 'element') { todo.push({ node: n, up: up }); layer.set(el, todo.length - 1); }
        else if (nums.has(n)) layer.set(el, nums.get(n));   /* a component that draws several things side by side (a sheet: the scrim and the panel): all of them are it */
      });
      function put(map, list, key, v) { var i = map.get(key); if (i === undefined) { i = list.length; map.set(key, i); list.push(v); } return i; }
      function call(c) { return put(calls, out.calls, c.file + '|' + c.n, [c.file, c.line, c.in, c.draws, c.cls || '', c.key || '', DM.SPOT.itself(c).replace(/\u0002/g, '…'), c.src.slice(c.a, c.b).split('\n').length - 1]); }
      function lines(f, home) { try { return DM.locate.steps(cx, DM.locate.way(cx, f), home).map(call); } catch (e) { return []; } }
      /* the line of code that says the text of an element, or its id: in one of the lines that lead to it, else in the function one of them stands in */
      function place(d, x) {   /* → { c (the line), at (where in its file: the letter after the quote), key (the id, or '') } */
        var c = d.steps[x.i], q = x.at[0], a = x.line ? c.a : c.part[0], b = x.line ? c.b + 1 : c.part[1], at = q.file === c.file && q.at >= a && q.at < b ? q.at : -1, s;
        if (at < 0) { s = c.src.slice(a, b); at = Math.max(s.indexOf("'" + q.key + "'"), s.indexOf('"' + q.key + '"')); if (at < 0) return null; at += a + 1; } return { c: c, at: at, key: /\./.test(q.key) ? q.key : '' };
      }
      /* p.label || 'Pay now', and the component was handed a label: then these are not the words that are shown, whatever they say */
      var WHEN = /[\w$]\.([\w$]+)\s*(?:\|\||\?\?)\s*(?:[\w$.]+\(\s*)?['"`]$/;
      function handed(p, f) {
        var m = WHEN.exec(p.c.src.slice(Math.max(0, p.at - 80), p.at)), line = m && p.c.src.slice(p.c.a, p.c.b + 1), fn, q;
        for (f = m && f.return; f; f = f.return) { fn = f.type && (f.type.render || f.type.type || f.type); if (typeof fn === 'function' && Function.prototype.toString.call(fn).indexOf(line) >= 0) { q = f.memoizedProps || {}; return !!q[m[1]]; } } return false;
      }
      /* the one other place that says these words (or has this id), when there is only one: in the files that the way goes through, else in the app */
      function elsewhere(d, p) {
        var k = p.key || d.word.text, l = cx.places = cx.places || new Map(), o = l.get(k), on, tables = cx.tables = cx.tables || Object.values(DM.locate.strings(cx)).map(function (x) { return x.en && x.en[0]; }); if (!o) { l.set(k, o = []); DM.locate.files(cx).forEach(function (f) {
          if (tables.indexOf(f.file) >= 0 || (!comp && /gallery/.test(f.file))) return; var at = []; if (!p.key) at = f.words.filter(function (w) { return w.text === d.word.text; }).map(function (w) { return w.at; });
          else f.src.replace(new RegExp('([\'"])' + p.key.replace(/\./g, '\\.') + '\\1', 'g'), function (m, q, i) { at.push(i + 1); return m; });
          at.forEach(function (i) { if (!WHEN.test(f.src.slice(Math.max(0, i - 80), i))) o.push([f.file, f.src.slice(0, i).split('\n').length, '', p.key]); });
        }); }
        on = o.filter(function (x) { return d.steps.some(function (c) { return c.file === x[0]; }); }); return on.length === 1 ? on[0] : o.length === 1 ? o[0] : p.key ? ['', 0, '', p.key] : null;
      }
      function from(d, f) {
        var x = d.word && DM.SPOT.brings(d.steps, d.word), p = x && place(d, x), o, q; if (!p) return null;
        while (handed(p, f)) { o = x.i ? DM.SPOT.brings(d.steps.slice(0, x.i), d.word) : null; q = o && place(d, o); if (!q) return elsewhere(d, p); x = o; p = q; }
        function n(i, j) { return p.c.src.slice(i, j).split('\n').length - 1; } return [p.c.file, p.at < p.c.a ? p.c.line - n(p.at, p.c.a) : p.c.line + n(p.c.a, p.at), p.c.in, p.key];
      }
      /* which of the ids of a text it is: the one a line on the way names, the innermost first. '': can't be told */
      function which(ids, way) {
        var l = ids ? ids.split(' ') : [], i, h; if (l.length < 2) return l[0] || ''; for (i = way.length - 1; i >= 0; i--) { h = l.filter(function (k) { return out.calls[way[i]][6].indexOf("'" + k + "'") >= 0 || out.calls[way[i]][6].indexOf('"' + k + '"') >= 0; }); if (h.length) return h.length === 1 ? h[0] : ''; } return '';
      }
      function own(el, f, home) {   /* what one element of the page says by itself */
        var i = hosts.get(el); if (i !== undefined) return i; hosts.set(el, i = out.hosts.length); out.hosts.push({ says: [], way: lines(f, home) });
        return Promise.resolve(DM.LOOK.of(win, f, file, { own: true, kept: cx.kept })).then(function (l) { out.hosts[i].says = l.map(function (x) { if (x[0] === 'rule') x = ['rule', DM.locate.path(cx, x[1]), x[2], x[3]]; else if (x[0] === 'text') x = x.slice(0, 4).concat(which(x[4], out.hosts[i].way)); else if (x[0] === 'el') x = x.map(function (v, j) { if (j < 3 || j % 2 === 0 || String(v).indexOf('\u0002') < 0) return v; v = v.split('\u0002'); v[3] = which(v[3], out.hosts[i].way); return v.join('\u0002'); }); return put(says, out.says, x.join('\u0001'), x); }); return i; });
      }
      /* the id of a text that only one string of the app has, where no line on the way names it */
      function id(t) { var b = DM.LOOK.table(win), l, o; if (!b) return ''; l = b.ids.get(t) || (b.parts.get(t) || []).map(function (x) { return x.id; }); if (l.length) return l.every(function (k) { return k === l[0]; }) ? l[0] : ''; o = b.filled(t, true); return o ? o.id : ''; }
      function said(d, y) { var f = from(d, y), k = d.word && !(f && f[3]) ? id(d.word.text) : ''; return k ? [f ? f[0] : '', f ? f[1] : 0, f ? f[2] : '', k] : f; }
      /* the name a row has in its list (React's key), where the code gives it one of its own: 'repay', not its number */
      function keyed(f, top) { for (var l = []; f && f !== top && !(top && f === top.alternate); f = f.return) if (f.key !== null && !/^[a-z]{0,2}\d+$/i.test(f.key)) l.unshift(f.key); return f ? l.join('/') : ''; }
      var bad = 0, fibers = [];
      return todo.reduce(function (p, t, i) {
        return p.then(function () { return DM.locate.read({ win: win, node: t.node, page: page || {}, comp: comp || null, s: s }, cx); }).then(function (r) {
          var e = out.els[i] = { code: r.code, up: t.up, name: t.node ? name(t.node) : '', path: t.node ? t.node.path : '', way: r.d.steps.map(call), hosts: [], text: r.d.word ? r.d.word.text : '', from: said(r.d, r.fiber), key: t.node && t.up >= 0 ? keyed(r.fiber, fibers[t.up]) : '', drawn: t.node && !r.d.word ? DM.LOOK.texts(win, r.fiber, cx.memo).slice(0, 4).join(' · ').slice(0, 80) : '' }; fibers[i] = r.fiber;
          return !t.node ? null : DM.locate.drawn(r.fiber).filter(function (f) { return there(f.stateNode); }).reduce(function (p, f) { return p.then(function () { return own(f.stateNode, f, r.d.home); }).then(function (k) { e.hosts.push(k); }); }, Promise.resolve());
        }).catch(function (x) { out.els[i] = out.els[i] || { code: '', up: t.up, name: t.node ? name(t.node) : '', path: '', way: [], hosts: [], text: '', from: null, drawn: '', bad: String(x && x.message) }; bad++; });
      }, Promise.resolve()).then(function () { out.bad = bad; return out; });
    });
  };
  /* what the whole app has, the same on every page: every rule of its stylesheets [[file, selector, what it gives]], every token { name: value }, and where each of its texts stands { id: { en: [file, line], … } } */
  M.book = function (win) {
    return DM.locate.ready(win).then(function () { return DM.LOOK.ready(win, function (u, b) { return DM.locate.file(win, u, b); }); }).then(function (b) {
      var cx = DM.locate.reading(win, DM.root()), root = {}; b.root.forEach(function (v, k) { root[k] = v.join(' | '); });
      return { rules: b.all.filter(function (r) { return r.d.length; }).map(function (r) { return [DM.locate.path(cx, r.file), (r.at ? r.at + ' ' : '') + r.sel, r.decl]; }), root: root, strings: DM.locate.strings(cx) };
    });
  };

  /* ---- all states in one: what stands in many of them only once ---- */
  /* list: [[key ('home/On its way'), what M.read gave, more ({ err, moves … })]] → { v, names, texts, paths, froms, says, calls, ways, hosts, states: { key: { els: [[code, up, name, way, [hosts], text, path, 1: doesn't hold still (else 0), from (its number in froms, or -1), drawn (in texts), key (in texts)]], … } } }, without what is last and says nothing */
  M.pack = function (list) {
    var P = { v: M.FORMAT, names: [], texts: [], paths: [], froms: [], says: [], calls: [], ways: [], hosts: [], states: {} }, at = {}; Object.keys(P).forEach(function (k) { at[k] = new Map(); });
    function put(k, v, key) { key = key === undefined ? v : key; var i = at[k].get(key); if (i === undefined) { i = P[k].length; at[k].set(key, i); P[k].push(v); } return i; }
    list.forEach(function (x) {
      var r = x[1], says = r.says.map(function (y) { return put('says', y, y.join('\u0001')); }), calls = r.calls.map(function (y) { return put('calls', y, y.join('\u0001')); });
      function way(w) { w = w.map(function (i) { return calls[i]; }); return put('ways', w, w.join()); }
      var hosts = r.hosts.map(function (h) { var y = [h.says.map(function (i) { return says[i]; }), way(h.way)]; return put('hosts', y, y[0].join() + '|' + y[1]); });
      P.states[x[0]] = Object.assign({ els: r.els.map(function (e) { var y = [e.code, e.up, put('names', e.name), way(e.way), e.hosts.map(function (i) { return hosts[i]; }), put('texts', e.text), put('paths', e.path)]; var z = [e.moves || e.bad ? 1 : 0, e.from ? put('froms', e.from, e.from.join('\u0001')) : -1, e.drawn ? put('texts', e.drawn) : -1, e.key ? put('texts', e.key) : -1]; while (z.length > 1 && z[z.length - 1] < 0) z.pop(); if (z.length < 2 && !z[0]) z.pop(); return y.concat(z); }) }, x[2]);
    });
    return P;
  };

  /* ---- what lies between two of them ---- */
  /* a line, known again in another version of the file: where it is and what it draws, not on which line that is and not all it says */
  function place(c) { return c[0] + '|' + c[2] + '|' + c[3] + '|' + c[4] + '|' + c[5]; }
  /* what a line says itself, without the places of the elements in it: one more or one less there is that element's own affair */
  function self(c) { return c[6].replace(/…/g, '').replace(/,+/g, ',').replace(/,(?=[)\]])/g, ''); }
  function said(c) { return place(c) + '\n' + self(c); }   /* a line as a whole: the same place saying the same */
  /* the same without what decides on them: p.intro ? … : null */
  function inner(c) { var s = c[6], out = [], deep = 0, q = '', from = 0, i; for (i = 0; i <= s.length; i++) { var x = s[i]; if (q) { if (x === '\\') i++; else if (x === q) q = ''; } else if (x === "'" || x === '`') q = x; else if (/[([{]/.test(x || '')) deep++; else if (/[)\]}]/.test(x || '') && deep > 1) deep--; else if (i === s.length || (x === ',' && deep === 1)) { out.push(s.slice(from, i)); from = i + 1; } } return out.filter(function (y) { return y.indexOf('…') < 0; }).join().replace(/\)$/, ''); }
  /* what differs between two versions of a line, with a little around it: [file, before, now]. The places of the elements in it are not of it, so it ends at them. Only one: the longest piece of it */
  function turn(c, d) {
    var a = c ? c[6] : '', b = d ? d[6] : '', i = 0, j = 0, l, r, k, f = (d || c)[0]; function most(s) { return s.split('…').sort(function (x, y) { return y.length - x.length; })[0]; } if (!a || !b) return [f, most(a), most(b)];
    while (i < a.length && a[i] === b[i]) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    l = Math.max(0, i - 16); k = a.slice(l, i).lastIndexOf('…'); if (k >= 0) l += k + 1; r = Math.min(j, 16); k = a.slice(a.length - j, a.length - j + r).indexOf('…'); if (k >= 0) r = k;
    return [f, most(a.slice(l, a.length - j + r)), most(b.slice(l, b.length - j + r))];
  }
  M.turn = turn;
  /* the lines of a way that say something else now, the innermost first */
  function turns(x, y) { for (var l = [], i = 0; i < Math.min(x.length, y.length); i++) { var one = place(x[i]) === place(y[i]); if (self(x[i]) !== self(y[i]) && (one || (x[i][0] === y[i][0] && x[i][2] === y[i][2]))) l.unshift(turn(x[i], y[i]).concat(y[i][1], y[i][7] || 0)); if (!one) break; } return l; }
  /* is an element made by a line inside this one? */
  function within(x, c) { return !!x.line && x.line[0] === c[0] && x.line[1] >= c[1] && x.line[1] <= c[1] + (c[7] || 0); }
  function words(s) { return s.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''"); }
  /* the elements of one state, as the comparison needs them */
  function open(P, st) {
    var L = st.els.map(function (e, i) {
      var way = P.ways[e[3]].map(function (c) { return P.calls[c]; }), hosts = e[4].map(function (h) { return P.hosts[h]; });
      return { i: i, code: e[0], up: e[1], name: P.names[e[2]], text: P.texts[e[5]], from: e[8] >= 0 && P.froms[e[8]][0] ? P.froms[e[8]] : null, drawn: e[9] >= 0 ? P.texts[e[9]] : '', key: e[10] >= 0 ? P.texts[e[10]] : '', path: P.paths[e[6]], moves: !!e[7], line: way[way.length - 1] || null, lines: way, way: way.map(place).join('\n'), says: way.map(function (c) { return c[6]; }).join('\n'), hosts: e[4],
        own: hosts.map(function (h) { return h[0].filter(function (s) { return P.says[s][0] === 'el' || P.says[s][0] === 'text'; }).map(function (s) { return P.says[s].slice(0, P.says[s][0] === 'text' ? 4 : undefined).join('\u0001'); }).join('\u0002'); }).join('\u0003') };
    });
    /* a code's text with a variable can be one that the text on the page only happens to fit ('{n} payment' for 'Every loan and payment'): then the text is what the page says */
    L.inside = insideOf(P, L); L.forEach(function (x) { x.word = x.text; if (x.text.indexOf('{') < 0 || L.inside[x.i].indexOf(x.text) >= 0) return; var re = fits(x.text), t = L.inside[x.i].filter(function (y) { return re.test(y); })[0]; if (t) x.text = t; }); return L;
  }
  function fits(t) { return new RegExp('^' + t.split(/\{\w+\}/).map(function (y) { return y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('[^]+') + '$'); }
  /* the text of each element of a state, for people: what its code stands for, or else what can be read on it */
  M.texts = function (P, key) { return open(P, P.states[key]).map(function (x) { return x.text || x.drawn || ''; }); };
  /* the words of everything in each element, in their order */
  function insideOf(P, L) {
    var kids = L.map(function () { return {}; }), l = L.map(function () { return []; }); L.forEach(function (x) { if (x.up >= 0) x.hosts.forEach(function (h) { kids[x.up][h] = 1; }); });
    L.forEach(function (x) { x.hosts.forEach(function (h) { if (!kids[x.i][h]) P.hosts[h][0].forEach(function (s) { var t = P.says[s]; if (t[0] === 'text' && t[1]) for (var j = x.i; j >= 0; j = L[j].up) l[j].push(t[1]); }); }); }); return l;
  }
  /* how much two texts are alike, 0 to 1: the words, or in short ones the pairs of letters, that both have (Dice's measure, as GumTree and git's own search for renames use one) */
  function alike(a, b) {
    if (a === b) return 1; function share(x, y) { var n = 0, had = new Map(); if (!x.length || !y.length) return 0; x.forEach(function (w) { had.set(w, (had.get(w) || 0) + 1); }); y.forEach(function (w) { var k = had.get(w); if (k) { n++; had.set(w, k - 1); } }); return 2 * n / (x.length + y.length); }
    function words(s) { return s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; } var x = words(a), y = words(b); function pairs(l) { return l.reduce(function (o, w) { for (var i = 0; i < w.length - 1 || !i; i++) o.push(w.slice(i, i + 2)); return o; }, []); }
    return Math.max(share(x, y), x.length + y.length < 24 ? share(pairs(x), pairs(y)) : 0);
  }
  /* the element around this one that is in both states ; of: who is who there (-1: nobody) */
  function near(l, i, of) { for (i = l[i].up; i >= 0 && of[i] < 0; ) i = l[i].up; return i; }
  /* which element of the old state is which of the new one: → to[i] (its number there, -1: none). As GumTree does it: the surest first, and from the page inwards.
       what is quite the same ; what stands in the same element and is the same row (its name in the list), or reads the same ; the one thing that a line draws there ; rows whose words are alike, in their order ;
       then what there is just once on the page, wherever it stands now ; then what stands in the same place between the same neighbours ; and what there is several times, as often as before.
     Rows that are more or fewer than they were and have nothing in common are gone and new, never renamed. Rows without a word (lines, bars of a page that loads): the first ones are the same ones */
  function match(A, B, PA, PB) {
    var to = A.map(function () { return -1; }), from = B.map(function () { return -1; }), wa = A.inside, wb = B.inside, left = A.length, kidsA = kids(A), kidsB = kids(B);
    function kids(l) { var k = l.map(function () { return []; }); l.forEach(function (x) { if (x.up >= 0) k[x.up].push(x); }); return k; }
    function pair(x, y) { to[x.i] = y.i; from[y.i] = x.i; left--; }
    /* at each step those that are left and are the same in this respect, in their order, when there are as many on both sides (one: exactly one ; some: also when there are not) */
    function step(key, how, not) {
      var by = new Map(), mine = new Map(); function put(m, x, k) { if (k === null) return; var l = m.get(k); if (l) l.push(x); else m.set(k, [x]); }
      B.forEach(function (y) { if (from[y.i] < 0) put(by, y, key(y, from)); }); A.forEach(function (x) { if (to[x.i] < 0) put(mine, x, key(x, null)); });
      mine.forEach(function (l, k) { var r = by.get(k); if (r && (how === 'some' || (l.length === r.length && (how !== 'one' || l.length === 1)))) l.slice(0, r.length).forEach(function (x, j) { if (!not || !not(x, r[j])) pair(x, r[j]); }); });
    }
    /* the element it is in, by its number in the new state: only for one whose own is known by now */
    function up(x, of) { return x.up < 0 ? 'top' : of ? (of[x.up] < 0 ? null : x.up) : (to[x.up] < 0 ? null : to[x.up]); }
    function under(f) { return function (x, of) { var u = up(x, of), k = u === null ? null : f(x); return k === null ? null : u + '\n' + k; }; }
    var KEYS = [function (x) { return x.way + '\n' + x.says + '\n' + x.name + '\n' + x.text + '\n' + x.own; }, function (x) { return x.way + '\n' + x.says + '\n' + x.name + '\n' + x.text; }, function (x) { return x.way + '\n' + x.says + '\n' + x.name + '\n' + x.own; }, function (x) { return x.way + '\n' + x.name + '\n' + x.text; }];
    var ROW = function (x) { return x.key ? x.name + '\n#' + x.key : null; }, KIND = [function (x) { return x.way + '\n' + x.name; }, function (x) { return x.name + '\n' + (x.line ? x.line[2] + '|' + x.line[4] : ''); }, function (x) { return x.name; }];
    function inwards() { for (var n = -1; n !== left;) { n = left; [ROW].concat(KEYS).forEach(function (f) { step(under(f), '', f === KEYS[2] ? renamed : null); }); } }
    /* two rows of a list, each with a name of its own there, and another one: only their words can say that they are the same */
    function renamed(x, y) { return !!x.key && !!y.key && x.key !== y.key && ((x.up >= 0 && kidsA[x.up].length > 1) || (y.up >= 0 && kidsB[y.up].length > 1)); }
    /* what is left in two elements that are the same one. sure: only what is certain by itself */
    function rows(sure) {
      for (var n = -1; n !== left;) {
        n = left; A.forEach(function (p) { if (to[p.i] < 0) return; var P = kidsA[p.i], Q = kidsB[to[p.i]]; if (!P.length || !Q.length) return;
          KIND.forEach(function (kind, k) {
            var had = new Map(); P.forEach(function (x) { if (to[x.i] >= 0) return; var g = kind(x); if (had.has(g)) return; had.set(g, 1);
              var l = P.filter(function (y) { return kind(y) === g; }), r = Q.filter(function (y) { return kind(y) === g; }), one = l.length === 1 && r.length === 1; l = l.filter(function (y) { return to[y.i] < 0; }); r = r.filter(function (y) { return from[y.i] < 0; }); if (!l.length || !r.length) return;
              if (one && (!k || !sure)) return pair(l[0], r[0]); align(l, r, k ? .5 : .4); if (sure) return;
              l = l.filter(function (y) { return to[y.i] < 0; }); r = r.filter(function (y) { return from[y.i] < 0; }); between(l, r, P, Q, k);
            });
          });
        }); inwards();
      }
    }
    /* two lists, in their order, so that as much as possible of what is said in them stays */
    function align(l, r, least) {
      var m = l.length, n = r.length, i, j, v, s = [], t; if (m * n > 4e4) return; function like(x, y) { var a = wa[x.i].join(' '), b = wb[y.i].join(' '); return !a && !b ? (x.own !== y.own ? 0 : x.says === y.says ? 1 : .6) : a && b ? alike(a, b) : 0; }
      for (i = m; i >= 0; i--) { s[i] = []; for (j = n; j >= 0; j--) { if (i === m || j === n) { s[i][j] = [0, 0]; continue; } v = like(l[i], r[j]); t = v >= least ? v + s[i + 1][j + 1][0] : -1; s[i][j] = t >= s[i + 1][j][0] && t >= s[i][j + 1][0] ? [t, 1] : s[i + 1][j][0] >= s[i][j + 1][0] ? [s[i + 1][j][0], 2] : [s[i][j + 1][0], 3]; } }
      for (i = 0, j = 0; i < m && j < n;) { t = s[i][j][1]; if (t === 1) pair(l[i++], r[j++]); else if (t === 2) i++; else j++; }
    }
    /* as many as before behind the same neighbour: these. Not when each has a name of its own in the list, and another one */
    function between(l, r, P, Q, k) {
      function behind(x, L, of) { for (var i = L.indexOf(x) - 1; i >= 0; i--) if (of[L[i].i] >= 0) return of === to ? to[L[i].i] : L[i].i; return -1; }
      var by = new Map(); l.forEach(function (x) { var g = behind(x, P, to), e = by.get(g); if (!e) by.set(g, e = [[], []]); e[0].push(x); }); r.forEach(function (y) { var e = by.get(behind(y, Q, from)); if (e) e[1].push(y); });
      by.forEach(function (e) { var bare = !k && e[0].concat(e[1]).every(function (x) { return !(e[0].indexOf(x) >= 0 ? wa : wb)[x.i].length; }); if (e[0].length !== e[1].length && !bare) return; e[0].slice(0, e[1].length).forEach(function (x, i) { var y = e[1][i]; if (!renamed(x, y)) pair(x, y); }); });
    }
    /* two lines of code, both there before and after: what the one draws is never what the other drew. And a piece of a row that came or went goes with its row, whatever else reads like it */
    function others(x, y) { return !!x.line && !!y.line && self(x.line) !== self(y.line) && PB.lines.has(said(x.line)) && PA.lines.has(said(y.line)) || piece(x, A, to, kidsA) || piece(y, B, from, kidsB); }
    function piece(x, L, of, kids) { for (var i = x.up; i >= 0; i = L[i].up) if (of[i] < 0 && L[i].up >= 0 && of[L[i].up] >= 0 && kids[L[i].up].some(function (y) { return of[y.i] >= 0 && KIND[0](y) === KIND[0](L[i]); })) return true; return false; }
    step(function (x) { return x.code; }, 'some'); inwards(); rows(true); function not(f) { return function (x, y) { return others(x, y) || (f === KEYS[2] && renamed(x, y)); }; }
    KEYS.forEach(function (f) { step(f, 'one', not(f)); inwards(); rows(true); }); rows(false);
    KEYS.forEach(function (f) { step(function (x) { return x.text ? f(x) : null; }, '', not(f)); inwards(); rows(false); });
    /* bare pieces of which there are several (the bars of rows that load, their icons) all read the same: one is only the one in another row now when nothing nearer is */
    function several(L) { var m = new Map(); L.forEach(function (x) { var k = KIND[0](x); m.set(k, (m.get(k) || 0) + 1); }); return function (x) { return m.get(KIND[0](x)) > 1; }; } var sa = several(A), sb = several(B), loose = 0;
    A.forEach(function (x) {
      var y = to[x.i] < 0 ? null : B[to[x.i]], q; if (!y || x.up < 0 || y.up < 0 || wa[x.i].length || wb[y.i].length || !(sa(x) || sb(y))) return; q = near(A, x.i, to); if (q >= 0 && to[q] === near(B, y.i, from)) return; to[x.i] = from[y.i] = -1; left++; loose++; });
    if (loose) { inwards(); rows(false); }
    return { to: to, from: from, words: [wa, wb] };
  }
  function facts(P, h) { var o = { el: [], text: [], rule: [], token: [], art: [] }; P.hosts[h][0].forEach(function (s) { var x = P.says[s]; o[x[0]].push(x); }); return o; }
  /* two values of one attribute: what is gone, what is new. The same classes in another order are no difference */
  function parts(k, a, b) {
    var cut = k === 'className' ? / / : k === 'style' ? /;(?![^(]*\))/ : null; if (!cut) return [[k, a, b]]; function read(v) { return v.split(cut).filter(function (z) { return z && z !== '""'; }); } var x = read(a), y = read(b), gone = x.filter(function (v) { return y.indexOf(v) < 0; }), came = y.filter(function (v) { return x.indexOf(v) < 0; });
    if (k === 'className') return gone.length || came.length ? [['class', gone.join(' '), came.join(' ')]] : []; var o = {}; gone.forEach(function (v) { var i = v.indexOf(':'); o[v.slice(0, i)] = [v.slice(i + 1), '']; }); came.forEach(function (v) { var i = v.indexOf(':'), n = v.slice(0, i); (o[n] = o[n] || ['', ''])[1] = v.slice(i + 1); });
    return Object.keys(o).sort().map(function (n) { return ['style.' + n, o[n][0], o[n][1]]; });
  }
  /* the rules of an element, paired: the same file and selector. One that can stand several times in a file goes with the one in the same place */
  function pairs(a, b) {
    var by = new Map(); function put(l, i) { l.forEach(function (x) { var k = x[1] + '\n' + x[2], g = by.get(k); if (!g) by.set(k, g = [[], []]); g[i].push(x[3]); }); } put(a, 0); put(b, 1); var out = [];
    by.forEach(function (g, k) { var x = g[0].filter(function (d) { return g[1].indexOf(d) < 0; }), y = g[1].filter(function (d) { return g[0].indexOf(d) < 0; }); for (var i = 0; i < Math.max(x.length, y.length); i++) out.push([k, x[i] === undefined ? null : x[i], y[i] === undefined ? null : y[i], '']); });
    /* the same rule for others now: its selector was written anew */
    function other(r, f) { return out.filter(function (q) { return q[1] === null && !q[3] && q[0].split('\n')[0] === r[0].split('\n')[0] && f(q); })[0]; }
    return out.filter(function (r) { if (r[2] !== null || r[1] === null) return true; var o = other(r, function (q) { return q[2] === r[1]; }) || other(r, function (q) { return shared(q[0], r[0]).length > 0; }); if (o) { o[1] = r[1]; o[3] = r[0]; } return !o; });
  }
  /* 'file\nselector': the single selectors of it ; those that two of them share */
  function singles(k) { return k.slice(k.indexOf('\n') + 1).split(/,(?![^(\[]*[)\]])/).map(function (s) { return s.trim(); }); }
  function shared(k, l) { var x = singles(l); return singles(k).filter(function (s) { return x.indexOf(s) >= 0; }); }
  /* an element has a rule in only one of the versions (had: its classes there, has: in the other one, R). The rule still stands in R, perhaps changed, and it is the element that has another class now: that is said already */
  function left(R, k, had, has) {
    function list(v) { return String(v || '').split(' '); } had = list(had); has = list(has); var f = k.split('\n')[0];
    return (R.sels.get(f) || []).some(function (l) { return shared(l, k).some(function (s) { var c = (s.split(/[\s>+~]+/).pop().match(/\.[\w-]+/g) || []).map(function (x) { return x.slice(1); }); return c.length > 0 && c.every(function (x) { return had.indexOf(x) >= 0; }) && c.some(function (x) { return has.indexOf(x) < 0; }); }); });
  }
  var WORDS = /^(?:placeholder|alt|title|aria-label|aria-roledescription|label)$/;
  /* the value of an attribute, to be read: of a text only its words ; one that is there and empty (data-press) says so, one that isn't there is '' */
  function worth(v) { return v === undefined ? '' : String(v).split('\u0002')[0] || '""'; }
  /* why one element of the page is another one now → [{ k, id (the same for the same cause), … }]. a, b: two hosts of the two readings A, B */
  function why(A, B, a, b) {
    var x = facts(A, a), y = facts(B, b), out = [], wa = A.ways[A.hosts[a][1]].map(function (c) { return A.calls[c]; }), wb = B.ways[B.hosts[b][1]].map(function (c) { return B.calls[c]; }), seen = [], texts = [], line = null, i;
    function cause(k, id, more) { out.push(Object.assign({ k: k, id: k + '\n' + id }, more)); }
    /* what the code gives it */
    var ea = x.el[0] || ['el', ''], eb = y.el[0] || ['el', ''], pa = {}, pb = {}; for (i = 2; i < ea.length; i += 2) pa[ea[i]] = ea[i + 1]; for (i = 2; i < eb.length; i += 2) pb[eb[i]] = eb[i + 1];
    if (ea[1] !== eb[1]) seen.push(['tag', ea[1], eb[1]]);
    Object.keys(Object.assign({}, pa, pb)).sort().forEach(function (k) { if (pa[k] === pb[k]) return; if (WORDS.test(k) && pa[k] && pb[k]) { var u = pa[k].split('\u0002'), v = pb[k].split('\u0002'); if (u[0] !== v[0] || (u[1] || '') !== (v[1] || '')) texts.push([u[0], v[0], k, u[1] || '', v[1] || '', u[3] || '', v[3] || '']); } else seen = seen.concat(parts(k, worth(pa[k]), worth(pb[k]))); });
    var ta = x.text, tb = y.text; function whole(l, j) { return l.map(function (t) { return t[j] || ''; }).join(' ').trim(); }
    if (ta.length === tb.length) ta.forEach(function (t, j) { var u = tb[j]; if (t[1] !== u[1] || (t[2] || '') !== (u[2] || '')) texts.push([t[1], u[1], '', t[2] || '', u[2] || '', t[4] || '', u[4] || '']); }); else if (whole(ta, 1) !== whole(tb, 1)) texts.push([whole(ta, 1), whole(tb, 1), '', whole(ta, 2), whole(tb, 2), '', '']);
    /* a code counts every English text that says the same in the other language ; one more or one less of these is no change of this element */
    function twins(f) { return JSON.stringify([f.text.map(function (t) { return t[3] || ''; }), (f.el[0] || []).map(function (v) { return String(v).split('\u0002')[2] || ''; })]); } out.twin = twins(x) !== twins(y);
    /* the innermost line on the way to it that says something else now */
    for (i = 1; i <= Math.min(wa.length, wb.length) && !line; i++) { var c = wa[wa.length - i], d = wb[wb.length - i]; if (place(c) !== place(d)) { if (c[0] === d[0] && c[2] === d[2]) line = [c, d]; break; } if (self(c) !== self(d)) line = [c, d]; }
    /* a text that has the same id as before: its own place in the table says something else. Else what is there now has another id, or stands in the code itself: the line that says it (M.compare: from) */
    texts.forEach(function (t) {
      var S = ((B.book || {}).strings || {})[t[6]], o = S && t[5] === t[6] ? S[t[0] !== t[1] ? 'en' : Object.keys(S).filter(function (k) { return k !== 'en'; })[0]] : null, at = o && [o[0], o[1], ''];
      cause('text', t.slice(0, 5).concat(t[6]).join('\n'), { a: t[0], b: t[1], as: t[2] || undefined, la: t[3] || undefined, lb: t[4] || undefined, key: t[6] || undefined, at: at || undefined });
    });
    if (line && !(texts.length && !seen.length && words(line[0][6]) === words(line[1][6]))) cause('line', lineId(line[0], line[1], seen), { a: line[0], b: line[1], with: seen });
    else if (seen.length) cause('look', JSON.stringify(seen), { with: seen });
    /* the styles meant for it. A rule that it has only now because its class or its place is another one didn't change itself */
    pairs(x.rule, y.rule).forEach(function (r) { if (r[3]) cause('rule', r[3] + '\n' + r[0] + '\n' + r[1], { file: r[0].split('\n')[0], sel: r[0].split('\n')[1], was: r[3].split('\n')[1], a: r[1], b: r[2] }); else if (r[1] !== null && r[2] !== null) cause('rule', r[0] + '\n' + r[1] + '\n' + r[2], { file: r[0].split('\n')[0], sel: r[0].split('\n')[1], a: r[1], b: r[2] }); else { var one = r[0] + '\n' + (r[1] === null ? r[2] : r[1]); if (!(r[1] === null ? A : B).has(one) && !(r[1] === null ? left(A, r[0], pb.className, pa.className) : left(B, r[0], pa.className, pb.className))) cause('rule', r[0] + '\n' + r[1] + '\n' + r[2], { file: r[0].split('\n')[0], sel: r[0].split('\n')[1], a: r[1] || '', b: r[2] || '' }); } });
    x.token.forEach(function (t) { var u = y.token.filter(function (z) { return z[1] === t[1]; })[0]; if (u && u[2] !== t[2]) cause('token', t[1] + '\n' + t[2] + '\n' + u[2], { name: t[1], a: t[2], b: u[2] }); });
    x.art.forEach(function (t) { var u = y.art.filter(function (z) { return z[1] === t[1]; })[0]; if (u && u[2] !== t[2]) cause('art', t[1] + '\n' + t[2] + '\n' + u[2], { name: t[1], a: t[2], b: u[2], bare: (B.bare || []).indexOf(t[1]) >= 0 ? 1 : undefined }); });
    return out;
  }
  function lineId(a, b, seen) { return [a[0], a[2], a[6], b[6], JSON.stringify(seen)].join('\n'); }
  M.HOW = { own: 0, inside: 1, around: 2, way: 3, loose: 4, written: 5 };   /* 5: the same element, only its code is written another way now: made by another reader (the tool says so, never M.compare) */
  function look(code) { return code.slice(-4, -1); }   /* the letters of a code for how it looks: itself, what is in it, and what it is handed down (js/spot.js → make) */
  /* a, b: two readings (M.pack), the older one first, each with book (M.book) and how (the address and the steps of each state, as one word) ; q (only for states whose how is another one): the newer version once more, those states opened as
     they were before → { states: { same: how many, changed, came, went: [names], opened: [those that Dev Mode opens
     another way now], bad: [[name, what stopped it before, now]] }, causes: [{ k, …, els: [[state, the element's name, its text (of one that came or went: everything it says), code before, code now, its layer now]], turns: { own, way: [[file, before, now, its line now, how many more]], line: [file, line, how
     many more] } (for the first of them, the innermost first: the lines that made it and are new or gone themselves, and those on the way to it that say something else ; what differs in them, with a little around it ; line: the one that makes it,
     of one that went where it stood. For whoever wants to know who did it), opened: 1 (only because Dev Mode opens the state another way:
     opened as before, the new version doesn't show it), told: 1 (a line of which something can be seen, but the other causes say it) }], n: { els, own, along, loose, came, went, moved }, codes: { state: [[before, now ('': gone), [its own causes: numbers in causes], [those of what is in it ;
     or, how 2, of what is around it], how, name, text]] }, odd: [states] }.
     how: 0 itself is another one, 1 only something in it, 2 only how it looks, and that comes from what is around it (a colour that is handed down), 3 only the way to it or what stands around it: it looks as it did, 4 it doesn't hold still.
     own: elements that changed themselves, so that it can be seen. along: the others with another code: something in them or around them did (or another text that reads like theirs in the other language: that is in their code too), or only a
     line of code. loose: doesn't hold still, so nothing is said about it. odd: another code there and no reason found (there should be none).
     A state with err doesn't open, and nothing is compared ; with was too (tools/devmode-moves.mjs) it has the elements it had in that commit, the last one in which it did */
  M.compare = function (a, b, q) {
    if (a.v !== M.FORMAT || b.v !== M.FORMAT) throw new Error('another format'); var d = apart(a, b), out = d.out, way = out.states.opened;
    /* the way or the app? What is different too when the new version is opened as the old one was is the app's doing (one thing changed at a time: an experiment, no guess) */
    if (q && way.length) {
      var both = way.filter(function (k) { return q.states[k] && !q.states[k].err; }), old = {}, had = new Set(); both.forEach(function (k) { old[k] = a.states[k]; });
      apart(Object.assign({}, a, { states: old }), q).by.forEach(function (g, id) { var on = M.kind(g) === 'hidden' ? [] : where(g); g.els.forEach(function (e) { had.add(e[0] + '\n' + id); if (e[3]) on.forEach(function (w) { had.add(e[0] + '\n' + e[3] + '\n' + w); }); }); });
      /* the same place of the same element is another one in both, only not with the same words: the app changed it, whichever way it is opened */
      d.by.forEach(function (g, id) { var on = where(g); if (g.els.every(function (e) { return both.indexOf(e[0]) >= 0 && !had.has(e[0] + '\n' + id) && !(e[3] && on.some(function (w) { return had.has(e[0] + '\n' + e[3] + '\n' + w); })); })) g.opened = 1; });
      out.states.opened = way.filter(function (k) { return both.indexOf(k) < 0 || out.causes.some(function (c) { return c.opened && c.els.some(function (e) { return e[0] === k; }); }); });
    }
    /* what can only be said when all of it is known */
    var at = new Map(), rows = [].concat.apply([], Object.keys(out.codes).map(function (k) { return out.codes[k]; }));
    function plain(c) { var k = M.kind(c); return k !== 'hidden' && k !== 'opened'; }
    rows.forEach(function (r) { if (r[4] !== 4 && r[2].concat(r[3]).some(function (c) { return M.kind(c) !== 'hidden'; })) r[2].forEach(function (c) { if (c.k === 'line' && !c.with.length) c.told = 1; }); });
    out.causes = out.causes.filter(function (c) { return !(c.told && words(c.a[6]) === words(c.b[6])); });   /* only its words are other ones, and the text says which: said twice it would be */
    out.causes.sort(function (x, y) { return ORDER.indexOf(x.k) - ORDER.indexOf(y.k) || y.els.length - x.els.length; }); out.causes.forEach(function (c, i) { delete c.had; at.set(c, i); if (/^(?:came|went|moved)$/.test(c.k) && !c.opened) out.n[c.k] += c.els.length; });
    rows.forEach(function (r) {
      var had = r[2].length; if (r[1] && r[4] !== 4) { if (r[2].some(plain)) out.n.own++; else out.n.along++; } [2, 3].forEach(function (i) { r[i] = r[i].filter(function (c) { return at.has(c); }).map(function (c) { return at.get(c); }); }); if (r[1] && !r[4] && had && !r[2].length) r[4] = r[3].length ? 1 : 3;
    });
    return out;
  };
  /* what of an element a cause is about */
  function where(g) { return g.k === 'text' ? ['text ' + (g.as || '')] : g.k === 'look' || g.k === 'line' ? g.with.map(function (w) { return 'its ' + w[0]; }) : g.k === 'rule' ? ['rule ' + g.file + ' ' + g.sel] : g.k === 'token' || g.k === 'art' ? [g.k + ' ' + g.name] : [g.k]; }
  /* what lies between two readings, before it is put in order → { out: as above, with the causes themselves in codes instead of their numbers, by: { what a cause is made of: the cause } } */
  function apart(a, b) {
    [a, b].forEach(function (R) { var s = new Set(((R.book || {}).rules || []).map(function (r) { return r.join('\n'); })), l = new Set(R.calls.map(said)); var m = new Map(); ((R.book || {}).rules || []).forEach(function (r) { var l = m.get(r[0]); if (!l) m.set(r[0], l = []); l.push(r[0] + '\n' + r[1]); });
      Object.defineProperty(R, 'has', { configurable: true, value: function (r) { return s.has(r); } }); Object.defineProperty(R, 'sels', { configurable: true, value: m }); Object.defineProperty(R, 'lines', { configurable: true, value: l }); });
    var out = { states: { same: 0, changed: [], came: [], went: [], opened: [], bad: [] }, causes: [], n: { els: 0, own: 0, along: 0, loose: 0, came: 0, went: 0, moved: 0 }, codes: {}, odd: [] }, by = new Map(), memo = new Map();
    function add(c, el, on) { var g = by.get(c.id); if (!g) { g = Object.assign({}, c, { els: [], had: new Set(), turns: on || { own: [], way: [] } }); delete g.id; by.set(c.id, g); out.causes.push(g); } var k = el[0] + '\n' + el[3] + '\n' + el[4] + '\n' + el[5]; if (!g.had.has(k)) { g.had.add(k); g.els.push(el); } return g; }
    Object.keys(a.states).forEach(function (k) { if (!b.states[k]) out.states.went.push(k); });
    Object.keys(b.states).forEach(function (k) {
      var x = a.states[k], y = b.states[k]; if (!x) { out.states.came.push(k); return; } if (y.err || (x.err && !x.was)) { out.states.bad.push([k, x.err || '', y.err || '']); return; }
      if (a.how && b.how && a.how[k] !== b.how[k]) out.states.opened.push(k);
      out.n.els += y.els.length; if (x.els.length === y.els.length && x.els.every(function (e, i) { return e[0] === y.els[i][0]; })) { out.states.same++; return; }
      var A = open(a, x), B = open(b, y), m = match(A, B, a, b), codes = out.codes[k] = [], ins = new Map();
      function all(l) { return l.filter(function (t, i) { return l.indexOf(t) === i; }).join(' · ').slice(0, 160); }
      function el(e, o) { return [k, (e || o).name, !o ? all(m.words[1][e.i]) || e.text || e.drawn : !e ? all(m.words[0][o.i]) || o.text || o.drawn : e.text || e.drawn, o ? o.code : '', e ? e.code : '', e ? e.path : '']; }
      function made(x) { return (x.line ? said(x.line) : x.way) + '\n' + x.name; }   /* the line that makes it, wherever it is used */
      /* a cause is told to everything around the element it is on. of: from the old state's numbers to the new one's */
      function tell(l, i, of, c) { for (i = l[i].up; i >= 0; i = l[i].up) { var j = of ? of[i] : i, s; if (j < 0) continue; s = ins.get(j); if (!s) ins.set(j, s = []); if (s.indexOf(c) < 0) s.push(c); } return c; }
      function one(k, x, on, el) { return add({ k: k, id: k + '\n' + made(x), at: x.line ? x.line.slice(0, 3) : undefined, says: x.line ? x.line[6] : '' }, el, Object.assign(on, x.line ? { line: [x.line[0], x.line[1], x.line[7] || 0] } : {})); }
      /* of one that is only on one side: the lines from the element around it, that is on both, down to itself, when the other version says them nowhere */
      function only(x, L, of, M, R, gone) { var q = near(L, x.i, of), p = q < 0 ? [] : L[q].lines, y = q < 0 ? [] : M[of[q]].lines; return { own: x.lines.slice(p.length).filter(function (c) { return !R.lines.has(said(c)); }).reverse().map(function (c) { return gone ? turn(c, null) : turn(null, c); }), way: gone ? turns(p, y) : turns(y, p) }; }
      /* gone and new: the outermost of them */
      A.forEach(function (o) { if (m.to[o.i] >= 0) return; var row = [o.code, '', [], [], 0, o.name, o.text || o.drawn]; codes.push(row); if (o.up >= 0 && m.to[o.up] < 0) return; row[2].push(tell(A, o.i, m.to, one('went', o, only(o, A, m.to, B, b, true), el(null, o)))); });
      B.forEach(function (e) { if (m.from[e.i] >= 0) return; if (e.up >= 0 && m.from[e.up] < 0) return; tell(B, e.i, null, one('came', e, only(e, B, m.from, A, a, false), el(e, null))); });
      /* somewhere else now: in another element than before, or past its neighbours. Of those that changed their order the fewest that explain it */
      var kids = new Map(); B.forEach(function (e) { var o = m.from[e.i] >= 0 ? A[m.from[e.i]] : null; if (!o || !e.i) return; var p = near(B, e.i, m.from), q = near(A, o.i, m.to); if (p < 0 || q < 0) return; if (m.to[q] !== p) { move(e, o); return; } var l = kids.get(p); if (l) l.push(e); else kids.set(p, [e]); });
      function move(e, o) { e.moved = tell(A, o.i, m.to, tell(B, e.i, null, one('moved', e, { own: [], way: turns(o.lines, e.lines) }, el(e, o)))); }
      kids.forEach(function (l) { var s = l.map(function (e) { return m.from[e.i]; }); if (s.every(function (v, i) { return !i || v > s[i - 1]; })) return; var keep = rising(s); l.forEach(function (e, i) { if (keep.indexOf(i) < 0) move(e, A[s[i]]); }); });
      B.forEach(function (e) {
        var o = m.from[e.i] >= 0 ? A[m.from[e.i]] : null, l = []; if (!o || o.code === e.code) return; var row = [o.code, e.code, e.moved ? [e.moved] : [], [], 0, e.name, e.text || e.drawn]; e.row = row; codes.push(row); if (o.moves || e.moves) { row[4] = 4; out.n.loose++; return; }
        for (var i = 0; i < Math.min(o.hosts.length, e.hosts.length); i++) { var h = o.hosts[i] + '|' + e.hosts[i], w = memo.get(h); if (!w) memo.set(h, w = why(a, b, o.hosts[i], e.hosts[i])); if (w.twin) e.twin = true; l = l.concat(w); }
        if (!l.length && o.word !== e.word && o.text === e.text) e.twin = true;   /* its code went by another string that the same words happen to fit */
        /* its own line says something else: that one too, unless it is told already, or what is other in it are only the words that are told */
        var p = o.line, q = e.line; if (p && q && self(p) !== self(q) && !l.some(function (c) { return (c.k === 'line' && said(c.a) === said(p) && said(c.b) === said(q)) || (c.k === 'text' && words(p[6]) === words(q[6])); })) l.push({ k: 'line', id: 'line\n' + lineId(p, q, []), a: p, b: q, with: [] });
        l = l.filter(function (c) { return c.k !== 'line' || c.with.length || inner(c.a) !== inner(c.b) || !(A.some(function (x) { return m.to[x.i] < 0 && within(x, c.a); }) || B.some(function (x) { return m.from[x.i] < 0 && within(x, c.b); })); });
        l.forEach(function (c) { if (c.k === 'text') { var f = e.from && (!c.key || c.key === e.from[3]) ? e.from.slice(0, 3) : null, t = c.at || f || undefined; c = Object.assign({}, c, { at: t, on: (c.at && f) || (e.line ? e.line.slice(0, 3) : undefined), id: c.id + '\n' + (t ? t.join('|') : '') }); } else if (c.k === 'look' && e.line) c = Object.assign({}, c, { at: e.line.slice(0, 3) }); row[2].push(tell(B, e.i, null, add(c, el(e, o), { own: [], way: turns(o.lines, e.lines) }))); });
      });
      B.forEach(function (e) { if (e.twin) for (var i = e.up; i >= 0; i = B[i].up) B[i].twin = true; });
      /* what the others are another one by */
      B.forEach(function (e) {
        var row = e.row, i; if (!row || row[4] === 4) return; row[3] = (ins.get(e.i) || []).filter(function (c) { return row[2].indexOf(c) < 0; }); if (row[2].length) return; if (row[3].length) { row[4] = 1; return; } if (e.twin || look(row[0]) === look(row[1])) { row[4] = 3; return; }
        row[4] = 2; for (i = e.up; i >= 0 && !row[3].length; i = B[i].up) row[3] = ((B[i].row || [])[2] || []).filter(function (c) { return c.k === 'rule' || c.k === 'token' || c.k === 'look' || (c.k === 'line' && c.with.length); });
      });
      /* only their way or what stands around them is another one: whoever looks at this state sees what was there before */
      var seen = codes.some(function (r) { return r[4] !== 3; }) || out.causes.some(function (c) { return c.els.some(function (x) { return x[0] === k; }); }); if (!seen) { out.states.same++; return; }
      out.states.changed.push(k); if (codes.some(function (r) { return r[4] === 2 && !r[3].length; })) out.odd.push(k);
    });
    return { out: out, by: by };
  }
  var ORDER = ['came', 'went', 'moved', 'text', 'art', 'token', 'rule', 'look', 'line'];
  /* only some states of a reading, with only what they need ; into another reading, when there is one */
  M.part = function (P, keys, into) {
    var o = into || M.pack([]), at = {}; ['names', 'texts', 'paths', 'froms', 'says', 'calls', 'ways', 'hosts'].forEach(function (k) { at[k] = new Map(); });
    function put(k, i, make) { var n = at[k].get(i); if (n === undefined) { var v = make ? make(P[k][i]) : P[k][i]; n = o[k].length; at[k].set(i, n); o[k].push(v); } return n; }
    function way(i) { return put('ways', i, function (w) { return w.map(function (c) { return put('calls', c); }); }); }
    keys.forEach(function (k) { var s = P.states[k]; o.states[k] = Object.assign({}, s, { els: s.els.map(function (e) { return [e[0], e[1], put('names', e[2]), way(e[3]), e[4].map(function (h) { return put('hosts', h, function (y) { return [y[0].map(function (x) { return put('says', x); }), way(y[1])]; }); }), put('texts', e[5]), put('paths', e[6])].concat(e.length > 7 ? [e[7]] : [], e.length > 8 ? [e[8] < 0 ? -1 : put('froms', e[8])] : [], e.length > 9 ? [e[9] < 0 ? -1 : put('texts', e[9])] : [], e.length > 10 ? [put('texts', e[10])] : []); }) }); });
    return o;
  };
  /* what differs between two texts of a stylesheet rule → [[property, before, now]] */
  M.decls = function (a, b) { function read(s) { var o = {}; (s || '').split(/;\s*(?![^(]*\))/).forEach(function (x) { var i = x.indexOf(':'); if (i > 0) o[x.slice(0, i).trim()] = x.slice(i + 1).trim(); }); return o; } var x = read(a), y = read(b); return Object.keys(Object.assign({}, x, y)).filter(function (k) { return x[k] !== y[k]; }).map(function (k) { return [k, x[k] || '', y[k] || '']; }); };
  /* of two long texts what differs, with a little around it */
  M.around = function (a, b, n) { var i = 0, j = 0, w = n || 24; while (i < a.length && a[i] === b[i]) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; function cut(s) { var f = Math.max(0, i - w), t = Math.min(s.length, s.length - j + w); return (f ? '…' : '') + s.slice(f, t) + (t < s.length ? '…' : ''); } return [cut(a), cut(b)]; };
  /* the kind it is for people: hidden = a line that was only written another way, or does something that can't be seen on a page that stands still, or that other causes tell of, and a rule that gives what it gave, for others too now ;
     opened = different only because Dev Mode opens the state another way ; lang = only the translation is another one */
  M.kind = function (c) { return (c.k === 'line' && !(c.with || []).length) || (c.k === 'rule' && (c.d ? !c.d.length : c.a === c.b)) || c.bare ? 'hidden' : c.opened ? 'opened' : c.k === 'text' && c.a === c.b ? 'lang' : c.k; };
  /* a cause as it is written down (the branch devmode-moves, push/<commit>.json): of long texts only what differs. at: [file, line, the function it is in] ; d: what differs, [[property, before, now]] of a rule, [before, now] of a token
     or a line of code ; with: what can be seen of it, [[class | style.… | attribute, before, now]] */
  M.brief = function (c) {
    function at(x) { return x ? x.slice(0, 3) : undefined; } function short(s, n) { return s && s.length > n ? s.slice(0, n) + '…' : s; }
    function pair(x, y) { return x !== y && Math.max((x || '').length, (y || '').length) > 600 ? M.around(x || '', y || '', 200) : [short(x, 600), short(y, 600)]; }   /* of a long one what differs */
    var en = c.k === 'text' && pair(c.a, c.b), other = c.k === 'text' && pair(c.la, c.lb);
    if (c.k === 'text') return { k: c.k, a: en[0], b: en[1], as: c.as, la: other[0], lb: other[1], key: c.key, at: at(c.at), on: at(c.on), opened: c.opened };
    if (c.k === 'rule') return { k: c.k, file: c.file, sel: c.sel, was: c.was, at: at(c.at), opened: c.opened, d: M.decls(c.a, c.b).map(function (x) { return [x[0]].concat(M.around(x[1], x[2], 80)); }) };
    if (c.k === 'token') return { k: c.k, name: c.name, at: at(c.at), d: M.around(c.a, c.b, 60) };
    if (c.k === 'art') return { k: c.k, name: c.name, at: at(c.at), bare: c.bare, opened: c.opened };
    if (c.k === 'line') return { k: c.k, at: at(c.b), d: M.around(c.a[6], c.b[6], 60), with: c.with, told: c.told, opened: c.opened };
    if (c.k === 'look') return { k: c.k, with: c.with, at: at(c.at), opened: c.opened };
    return { k: c.k, says: short(c.says, 200), at: at(c.at), opened: c.opened };
  };
  /* and in words, one line, for an AI and in a terminal. c: what brief gave */
  M.say = function (c) { return M.words(c) + (c.opened && M.kind(c) === 'opened' ? '. Only because Dev Mode opens this state another way now, not a change of the app' : ''); };
  M.words = function (c) {
    function at(x) { return x ? ' (' + x[0] + (x[1] ? ':' + x[1] : '') + ')' : ''; } function q(s) { return '“' + s + '”'; } function given(l) { return l.map(function (x) { return x[0] + ' ' + (x[1] || 'nothing') + ' → ' + (x[2] || 'nothing'); }).join(', '); }
    if (c.k === 'text') return 'Text ' + (c.a !== c.b ? q(c.a) + ' → ' + q(c.b) : q(c.a)) + (c.as ? ', its ' + c.as : '') + (c.la !== c.lb ? (!c.la ? ', has a translation now: ' + q(c.lb) : !c.lb ? ', its translation ' + q(c.la) + ' is gone' : ', in the other language ' + q(c.la) + ' → ' + q(c.lb)) : '') + (c.key ? ', the string ' + c.key : '') + at(c.at) + (c.on ? ', shown by ' + c.on[0] + ':' + c.on[1] : '');
    if (c.k === 'rule') return 'Style rule ' + c.sel + ' (' + c.file + (c.at && c.at[1] ? ':' + c.at[1] : '') + '): ' + [c.was ? 'it was for ' + c.was : '', given(c.d)].filter(Boolean).join(' ; ') + (c.d.length ? '' : '. It gives what it gave: nothing of it can be seen on the page');
    if (c.k === 'token') return 'Token ' + c.name + ': ' + c.d[0] + ' → ' + c.d[1] + at(c.at);
    if (c.k === 'art') return 'Picture ' + c.name + (c.bare ? ': only the version stamps in its file are other ones, it looks as it did' : ' was drawn anew') + at(c.at);
    if (c.k === 'line') return 'Code ' + c.at[0] + ':' + c.at[1] + ' (' + c.at[2] + '): ' + c.d[0] + ' → ' + c.d[1] + (c.with.length ? '. On the page: ' + given(c.with) : c.told ? '. What can be seen of it is said with the other causes' : '. Nothing of it can be seen on the page');
    if (c.k === 'look') return 'Given something else, by a number or a rule elsewhere in the code: ' + given(c.with) + at(c.at);
    if (c.k === 'state') return 'The whole state ' + c.key + ' is gone';   /* written down by the tool, for the codes that were on it */
    return { came: 'New: ', went: 'Gone: ', moved: 'Moved: ' }[c.k] + c.says + at(c.at);
  };
  /* one element of a cause as one line, to hand to somebody who has built it elsewhere (Copy for AI, get_text_update): devmode:its code before → now | where | what. e: [state, name, text, code before, code now]. Of a text only the words */
  M.row = function (e, where, c) {
    function q(s) { return '“' + s + '”'; } var l = c.k !== 'text' ? [M.say(c)] : [c.a !== c.b ? q(c.a) + ' → ' + q(c.b) : '', c.la !== c.lb ? 'translation ' + (c.la ? q(c.la) + ' → ' : 'new: ') + (c.lb ? q(c.lb) : 'none') : ''];
    return 'devmode:' + (e[3] || 'new') + ' → ' + (e[4] || 'gone') + ' | ' + where + ' · ' + (e[1] || 'the page') + ' | ' + l.filter(Boolean).join(' ; ') + (c.as ? ' (its ' + c.as + ')' : '');
  };
  /* the longest run of rising numbers in a list: their places */
  function rising(s) { var best = [], prev = [], i, j, end = -1; for (i = 0; i < s.length; i++) { best[i] = 1; prev[i] = -1; for (j = 0; j < i; j++) if (s[j] < s[i] && best[j] + 1 > best[i]) { best[i] = best[j] + 1; prev[i] = j; } if (end < 0 || best[i] > best[end]) end = i; } var out = []; for (; end >= 0; end = prev[end]) out.unshift(end); return out; }
})();
