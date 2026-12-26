/* Dev Mode — "Copy location" (owner, 2026-12-25): one element of one page, for an AI to find at once. The same button is on many pages, so its component says little: this is this one, on this page. What is copied is a
   short code (js/spot.js says what is in it), worked out at that moment from what is on the page ; the AI hands it to Dev Mode's MCP, which leads it to the very lines (mcp/spot.mjs).
   js/quick.js has the row, js/app.js calls DM.locate.copy.
   Where the lines come from: nothing in the app is marked, and React keeps no lines. So the function that made the element is called once more beside the page, with the props and the state it has now (as React's
   own tools read a component's hooks), and every element it makes notes from where it was called. Nothing is drawn, no effect runs. What a line says is read in the files as the page loaded them, not as they are by now.
   Safari forgets some of these calls ; those are found in the source (lost).
   A line that can't be read that way is never guessed: the code then says "a piece inside" the element around it. And before a code is copied it is read back, as the MCP will do it: it has to lead to these very lines.
   Tests: tests/locate.test.mjs. */
(function () {
  'use strict';
  var DM = window.DM = window.DM || {}, L = DM.locate = {}, S = DM.SPOT, SELF = ((document.currentScript || {}).src || 'js/locate.js').split('?')[0];

  /* ---- React's tree as it is drawn now: it keeps two of every fiber, and a link up may lead to the other one ---- */
  function top(win) { var el = win.document.getElementById('root'), k = el && Object.keys(el).filter(function (x) { return x.indexOf('__reactContainer$') === 0; })[0], f = k && el[k]; return f && f.stateNode && f.stateNode.current || f || null; }   /* another one each time the page is drawn */
  function fibers(f) { var set = new Set(); (function walk(x) { for (; x; x = x.sibling) { set.add(x); if (x.child) walk(x.child); } })(f); return set; }
  function now(set, f) { return !f || set.has(f) || !f.alternate || !set.has(f.alternate) ? f : f.alternate; }
  function draws(f) { var x = f.type; return typeof x === 'function' ? (x.prototype && x.prototype.isReactComponent ? null : x) : x && typeof x.render === 'function' ? x.render : null; }   /* a function, or one that passes a ref on */

  /* every element a value holds, always in the same order: children, lists, and the ones that go by another name (header: h(…)) */
  function held(v, see) {
    var seen = new Set(), left = 30000;
    (function walk(v, depth) {
      if (!v || typeof v !== 'object' || depth > 60 || left-- < 0) return;
      if (v.$$typeof) { if (v.props && typeof v.props === 'object') { see(v); walk(v.props, depth + 1); } return; }
      if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) walk(v[i], depth + 1); return; }
      var p = Object.getPrototypeOf(v); if (seen.has(v) || (p && Object.getPrototypeOf(p))) return;   /* only plain objects: no date, no node of the page, nothing twice */
      seen.add(v); Object.keys(v).forEach(function (k) { walk(v[k], depth + 1); });
    })(v, 0);
  }
  function kind(f) { return f.elementType || f.type; }
  function props(f) { return f.tag === 7 ? { children: f.memoizedProps } : f.memoizedProps; }   /* 7: a list or a fragment, which keeps its children only */

  /* who wrote this element: the component whose render made it, not the one it was handed to. Every component it went through has it among its props: above the topmost of them is the one that made it (a class too: tag 1) */
  function holds(cx, p) { var s = cx.held.get(p); if (!s) { s = new Set(); var see = function (e) { s.add(e.props); }; held(p.memoizedProps, see); if (p.alternate) held(p.alternate.memoizedProps, see); cx.held.set(p, s); } return s; }
  function owner(cx, f) {
    var a = f.memoizedProps, b = f.alternate && f.alternate.memoizedProps, up = [], top = -1, p, h;
    for (p = now(cx.set, f.return); p; p = now(cx.set, p.return)) { h = holds(cx, p); up.push(p); if ((a && h.has(a)) || (b && h.has(b))) top = up.length - 1; }
    return up.slice(top + 1).filter(function (x) { return x.tag === 1 || draws(x); })[0] || null;
  }

  /* Safari's engine forgets a function as soon as it ends with a call (return h(…): the "proper tail calls" of ECMAScript 2015, which the others left out), so that very line is missing from the stack. It doesn't when the
     function is called with new. So are, there: the component, the functions its lists go through, and what useMemo keeps. What is missing then is the last line of a helper (lost, below) */
  var TAILS = (function () { function dmLast() { return String(new Error().stack); } function dmFirst() { return dmLast(); } return !/dmFirst/.test(dmFirst()); })();
  function text(fn) { return Function.prototype.toString.call(fn); }
  function built(fn, a, b, c) { if (!TAILS || !fn.prototype) return fn(a, b, c); var r = new fn(a, b, c); return r instanceof fn ? null : r; }   /* null too when it gives back a word or a number: no element */
  function dmAgain(fn, p, ref) { var r = TAILS ? built(fn, p, ref) : fn.call(undefined, p, ref); return r; }   /* its name is where a stack ends (calls) */
  function lists(win) {   /* → what takes it back */
    var A = win.Array, P = A.prototype, map = P.map, flat = P.flatMap, from = A.from;
    function by(fn, self) { return self === undefined && typeof fn === 'function' && fn.prototype && /\breturn\b[^;]*\(/.test(text(fn)) ? function (a, b, c) { var r = new fn(a, b, c); return r instanceof fn ? fn(a, b, c) : r; } : fn; }
    P.map = function (fn, self) { return map.call(this, by(fn, self), self); }; P.flatMap = function (fn, self) { return flat.call(this, by(fn, self), self); }; A.from = function (l, fn, self) { return fn ? from.call(A, l, by(fn, self), self) : from.call(A, l); };
    return function () { P.map = map; P.flatMap = flat; A.from = from; };
  }

  /* the function of a component once more, with the state it has: what it returns, each element with the calls that made it in _owner.stack. null: it can't be read that way */
  L.again = function (win, set, f) {
    var R = win.React, In = R && R.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, D = In && In.ReactCurrentDispatcher, O = In && In.ReactCurrentOwner, fn = f && draws(f); if (!D || !O || !fn) return null;
    var hook = f.memoizedState, was = D.current, own = O.current, E = win.Error, lim = E.stackTraceLimit, back = TAILS && lists(win);
    function next() { var x = hook; if (!x) throw new Error('hook'); hook = x.next; return x; }
    function state() { var x = next(); return [x.memoizedState, x.queue && x.queue.dispatch]; }   /* the real setter: an app may keep it */
    function kept() { return next().memoizedState; }
    function same() { return next().memoizedState[0]; }
    function memo(make) { var v = same(), r; try { r = built(make); return r === null ? v : r; } catch (e) { return v; } }   /* what it kept was made at another time: made again, so that it says where */
    function skip() { next(); }
    function context(c) { for (var p = now(set, f.return); p; p = now(set, p.return)) if (p.type && p.type._context === c && p.memoizedProps) return p.memoizedProps.value; return c._currentValue; }
    var hooks = { readContext: context, useContext: context, useState: state, useReducer: state, useRef: kept, useId: kept, useDeferredValue: kept, useMemo: memo, useCallback: same, useEffect: skip, useLayoutEffect: skip, useInsertionEffect: skip, useImperativeHandle: skip, useDebugValue: function () {},
      useTransition: function () { var a = kept(); return [a, kept()]; }, useSyncExternalStore: function () { var a = kept(); next(); return a; } };
    try {
      E.stackTraceLimit = 40; D.current = hooks;
      Object.defineProperty(O, 'current', { configurable: true, enumerable: true, get: function () { return { stack: new E().stack || '' }; }, set: function () {} });
      return { out: dmAgain(fn, f.memoizedProps, f.ref) };
    } catch (e) { return null; }
    finally { if (back) back(); Object.defineProperty(O, 'current', { configurable: true, enumerable: true, writable: true, value: own }); D.current = was; E.stackTraceLimit = lim; }
  };

  /* the calls of a stack that are the app's own, the innermost first: { url, line, col }. React's file, the browser's own functions and this file are none */
  L.calls = function (stack) {
    var out = [], l = String(stack).split('\n');
    for (var i = 0; i < l.length && !/\bdmAgain\b/.test(l[i]); i++) {   /* below it is Dev Mode itself */
      var m = /((?:https?|file):\/\/[^\s()]+?):(\d+):(\d+)\)?\s*$/.exec(l[i]);
      if (m && m[1].split('?')[0] !== SELF && !/\/vendor\/|\/react[^/]*\.js/.test(m[1])) out.push({ url: m[1], line: +m[2], col: +m[3] });
    }
    return out;
  };

  /* ---- the calls that Safari forgot: the last line of a helper, row(x) → return h(Row, …). A call that is there and the next one, or the element that was made, say what must have been between ; only when there is one way ---- */
  function inside(c, b) { return c.file === b.file && c.a > b.a && c.b <= b.b; }
  /* where a function of the page is written: the ones in the app's files that have this very text */
  function bodies(cx, fn) {
    fn = text(fn); return scripts(cx.win).filter(function (u) { return L.file(cx.win, u).indexOf(fn) >= 0; }).reduce(function (l, u) { var f = code(cx, u); return l.concat(f.bodies.filter(function (b) { return f.src.slice(b.b + 1 - fn.length, b.b + 1) === fn; })); }, []);
  }
  /* a component's own page (the app's shared/stage.html) draws one state of its entry in the gallery: that state's function. The script that calls it stands in the page itself, in no file of the app */
  function onStage(win) {
    var q = new URLSearchParams(win.location.search), one = ((win[DM.NS] || {}).GALLERY || []).reduce(function (l, g) { return l.concat(g.items); }, []).filter(function (x) { return x.name === q.get('entry'); }).pop(), s = one && (one.states[+q.get('state') || 0] || one.states[0]);
    return s && typeof s[1] === 'function' ? s[1] : null;
  }
  /* the functions of the app a call can run: row(…) the nearest one around the call that is called so ; CS.pad(…) and p.render(…) the very one that has this name in the app, or that the component was given (by), known by its text */
  function leads(cx, c, by) {
    if (!/^[\w$]+$/.test(c.name)) {
      var l = c.name.split('.'), fn = l.length === 2 && by ? (by.memoizedProps || {})[l[1]] : null; if (typeof fn !== 'function') fn = l.reduce(function (o, k) { return o == null ? null : o[k]; }, cx.win); if (typeof fn !== 'function') return [];
      return bodies(cx, fn);
    }
    var all = code(cx, cx.url[c.file]).bodies, best = null, near = -1; all.forEach(function (b) {
      if (b.name !== c.name) return; var up = all.filter(function (x) { return x.a < b.a && b.b <= x.b; }).pop(); if ((!up || inside(c, up)) && (up ? up.a : 0) > near) { best = b; near = up ? up.a : 0; }
    }); return best ? [best] : [];
  }
  /* can this call have made that element: what it draws, its key, the props it writes down (their names, and what is just a word or a number), its first class */
  function fits(cx, c, f) {
    var type = kind(f), p = props(f) || {}, g = S.given(c), d = c.draws, m, v;
    if (Object.keys(g.props).some(function (k) { var x = g.props[k]; return k === 'ref' ? false : k === 'key' ? 'is' in x && String(x.is) !== f.key : !(k in p) || ('is' in x && p[k] !== x.is); })) return false;
    if (!g.more && f.tag !== 7 && ((!!g.kids !== ('children' in p) && !g.props.children) || Object.keys(p).some(function (k) { return k !== 'children' && !g.props[k]; }))) return false;
    if (c.cls && typeof p.className === 'string' && p.className.split(/\s+/).indexOf(c.cls) < 0) return false; if (/^'[^']*'$/.test(d)) return d.slice(1, -1) === type; if (!/^[\w$.]+$/.test(d)) return true;
    v = code(cx, cx.url[c.file]).bodies.filter(function (b) { return b.name === d; })[0]; if (v) { v = c.src.slice(v.a, v.b + 1); return typeof type === 'function' && text(type).slice(-v.length) === v; }
    m = /^[\w$]+/.exec(d)[0]; m = new RegExp('(?:^|[^\\w$.])' + m.replace(/\$/g, '\\$') + '\\s*=\\s*([\\w$.]+)\\s*[,;\\n]').exec(c.src); if (m) d = d.replace(/^[\w$]+/, function () { return m[1]; });   /* T is CS.Text */
    v = d.split('.').reduce(function (o, k) { return o == null ? null : o[k]; }, cx.win); return v == null || v === type;
  }
  /* what can be missing after a call: until next, or (next: null) until the one that made f → every way, [[]]: nothing is missing */
  function lost(cx, c, next, f, by, deep) {
    var to = c.runs || leads(cx, c, by), out = []; if (next && (inside(next, c) || to.some(function (b) { return inside(next, b); }) || (!to.length && !deep))) return [[]];
    if (!next && !to.length && !c.runs) to = code(cx, cx.url[c.file]).bodies.filter(function (b) { return b.a > c.a && b.b < c.b; });   /* a function that is handed over right there */
    to.forEach(function (b) { b.ends.forEach(function (t) { if (t.makes) { if (!next && fits(cx, t, f)) out.push([t]); } else if (deep < 3) lost(cx, t, next, f, null, deep + 1).forEach(function (w) { out.push([t].concat(w)); }); }); });
    return out;
  }
  function whole(cx, f, by, calls, first) {   /* first: the function that was called to begin with, when it isn't the one that made f */
    var l = calls.map(function (c) { return S.at(code(cx, c.url).calls, c.line, c.col); }).reverse(), out = [], i, w; if ((!l.length && !first) || l.indexOf(null) >= 0) return calls;
    if (first) { w = lost(cx, { runs: bodies(cx, first) }, l[0] || null, f, by, 0); if (w.length !== 1) return []; out = w[0]; }
    for (i = 0; i < l.length; i++) { out.push(l[i]); if (l[i].makes) continue; w = lost(cx, l[i], l[i + 1] || null, f, by, 0); if (w.length !== 1) return []; out = out.concat(w[0]); }
    return out.reverse().map(function (c) { return { url: cx.url[c.file], line: c.line, col: c.from }; });
  }

  /* one reading of the page: its tree as it is now, and what each component made (called again once, however many layers ask) */
  L.reading = function (win, root) {
    var f = top(win), cx = { win: win, root: root || DM.root(), top: f, set: fibers(f), did: new Map(), held: new Map(), made: new Map(), texts: new Map(), kept: new Map(), memo: {}, url: {} }; scripts(win).forEach(function (u) { cx.url[path(cx, u)] = u; }); return cx;
  };
  /* what is on its way out (it fades while the next thing is there already) is no longer on the page */
  L.leaving = leaving; function leaving(f) { return !!f.memoizedProps && f.memoizedProps.isPresent === false; }
  function sorted(put) { var by = new Map(); put(function (e) { var l = by.get(e.type); if (l) l.push(e); else by.set(e.type, [e]); }); return by; }
  function only(l, key) { l = l.filter(function (e) { return e.key === key; }); return l.length === 1 ? l[0] : null; }   /* the one of its kind ; of two, none is guessed */
  /* where one element was made: { by: the fiber of the component that made it, calls } */
  function made(cx, f) {
    var had = cx.made.get(f); if (had !== undefined) return had;
    var o = owner(cx, f), r = o && cx.did.get(o), type = kind(f), hit, at; if (!o) { cx.made.set(f, null); return null; }
    if (r === undefined) {
      r = L.again(cx.win, cx.set, o); cx.did.set(o, r); if (r) {
        r.fresh = sorted(function (see) { held(r.out, see); }); r.real = sorted(function (see) { for (var c = o.child; c; c = c.sibling) held({ $$typeof: 1, type: kind(c), key: c.key, props: props(c) }, see); });
        r.at = new Map(); r.real.forEach(function (l) { l.forEach(function (e, i) { if (!r.at.has(e.props)) r.at.set(e.props, i); }); });
      }
    }
    if (r) {
      var real = r.real.get(type) || [], fresh = r.fresh.get(type) || []; at = r.at.get(f.memoizedProps); if (at === undefined && f.alternate) at = r.at.get(f.alternate.memoizedProps);
      if (at !== undefined && real.length === fresh.length) hit = fresh[at];   /* the same place in what it made then and now */
      else if (only(real, f.key)) hit = only(fresh, f.key);
    }
    at = hit && hit._owner && hit._owner.stack ? L.calls(hit._owner.stack) : []; r = { by: o, calls: at.filter(function (c) { return c.url = cx.url[path(cx, c.url)]; }) };   /* no calls: it was made at another time, and kept. Safari names a file without its ?v= */
    r.first = r.calls.length < at.length ? onStage(cx.win) : null;
    if (TAILS) r.calls = whole(cx, f, o, r.calls, r.first);
    cx.made.set(f, r); return r;
  }

  /* the fiber of a layer: a component's own, or the one of an element inside it */
  function fiberOf(set, node) {
    if (node.fiber) return now(set, node.fiber); var el = node.el, k = el && Object.keys(el), a = k && k.filter(function (x) { return x.indexOf('__reactFiber$') === 0; })[0], b = k && k.filter(function (x) { return x.indexOf('__reactProps$') === 0; })[0], f = a && el[a];
    return f && b && f.alternate && f.memoizedProps !== el[b] && f.alternate.memoizedProps === el[b] ? f.alternate : now(set, f);
  }
  /* a page or a sheet of the app, where the way down begins. What is on no page (the bottom nav) begins at the app's shell */
  function isPage(win, f) { var A = win.APP || {}, x = f.type; return ['screens', 'tabs', 'sheets'].some(function (s) { return A[s] && Object.keys(A[s]).some(function (id) { return A[s][id] === x; }); }); }
  /* the way from the page down to an element: [{ of (its fiber), by, calls (where it is made: the innermost first) }], the element itself last. At most twelve steps: nothing real is deeper */
  L.way = function (cx, f) {
    for (var out = [], i = 0, m; f && i < 12; i++) { m = made(cx, f); if (!m) break; out.unshift({ of: f, by: m.by, calls: m.calls, first: m.first }); if (isPage(cx.win, m.by)) break; f = m.by; }
    return out;
  };

  /* ---- the files as the page has them: what the browser kept when it loaded them ---- */
  L.file = function (win, url, bytes) {   /* its text, or for a picture the fingerprint of what is in it (none: there is no such file) ; a promise while it is being read. One that can't be read just now fails, and is asked for again the next time */
    var c = win.__dmFiles = win.__dmFiles || {}, k = (bytes ? '#' : '') + url; if (c[k] !== undefined) return c[k];
    /* what the browser kept may be the answer of a moment in which the site had none: then it is asked once more, past what was kept */
    return (c[k] = fetch(url, { cache: 'force-cache' }).then(function (r) { return r.ok || (bytes && r.status === 404) ? r : fetch(url, { cache: 'reload' }); }).then(function (r) { if (!r.ok && !(bytes && r.status === 404)) throw Object.assign(new Error('file'), { at: url, status: r.status }); return !r.ok ? null : bytes ? r.arrayBuffer() : r.text(); }).then(function (x) { return (c[k] = x == null ? 'none' : bytes ? S.hash(new Uint8Array(x)).toString(36) : x); }, function (e) { delete c[k]; throw e; }));
  };
  function scripts(win) { return [].filter.call(win.document.scripts, function (s) { return s.src && new URL(s.src).origin === location.origin && !/\/vendor\//.test(s.src); }).map(function (s) { return s.src; }); }
  L.path = path; function path(cx, url) { var p = url.split(/[?#]/)[0].replace(/^\w+:\/\/[^/]*/, ''); return p.indexOf(cx.root) === 0 ? p.slice(cx.root.length).replace(/^~[\da-f-]+\//, '') : p.replace(/^\//, ''); }   /* without the commit that a page asks for its files by (worker/index.js → MARK) */
  function code(cx, url) { var c = cx.win.__dmCode = cx.win.__dmCode || {}, p = path(cx, url), t = L.file(cx.win, url); return c[p] || (c[p] = S.parse(t, p)); }   /* only once the file is there */
  L.files = function (cx) { return scripts(cx.win).map(function (u) { return code(cx, u); }); };   /* all of the app's, parsed */
  /* everything a code is worked out from, but the pictures: a promise. The menu asks for it when it opens, so that a click on its row has it already */
  L.ready = function (win) { return Promise.all(scripts(win).map(function (u) { return L.file(win, u); }).concat(DM.LOOK.ready(win, function (u, b) { return L.file(win, u, b); }))); };

  /* a way as calls in the app's files, from the page inwards. Left out, because the next one says it all: what opens a page (the app's shell), a list that goes through its rows right there (rows.map(function …)), and
     whoever only calls back into a function that is on the way already */
  L.steps = function (cx, way, home) {
    var out = [], i = -1, shell = way[0] && !isPage(cx.win, way[0].by);
    way.forEach(function (w) {
      var l = w.calls.map(function (c) { return S.at(code(cx, c.url).calls, c.line, c.col); }).filter(Boolean);
      out = out.concat(l.filter(function (c, j) { var x = l[j - 1]; return !j || !(c.file === x.file && c.a <= x.a && c.b >= x.b); }).reverse());
    });
    out.some(function (c, j) { if (c.file === home) i = j; return i >= 0; }); if (i < 0) for (i = 0; shell && i < out.length - 1 && out[i + 1].file === out[0].file;) i++;
    out = out.slice(i); function same(a, b) { return a.file === b.file && a.in === b.in; }
    return out.filter(function (s, j) { return !out.slice(j + 1).some(function (x) { return x.in && !same(s, x) && out.slice(0, j).some(function (y) { return same(x, y); }); }); });
  };

  /* which string of the app's table an English text on the page is: its id. The same text ; a piece of one that has links in it (when several have this piece: the one whose other pieces are among the texts beside it too, all) ;
     or one whose {variables} are filled in, the one with the most words of its own first */
  L.string = function (cx, t, texts) {
    var b = DM.LOOK.table(cx.win), one = b.ids.get(t), l = b.parts.get(t) || []; if (one) return one[0]; if (l.length > 1) { l = l.filter(function (x) { return x.all.every(function (y) { return (texts || []).indexOf(y) >= 0; }); }).sort(function (x, y) { return y.all.length - x.all.length; }); if (l[1] && l[1].all.length === l[0].all.length) l = []; }
    return l[0] ? l[0].id : b.parts.has(t) ? null : (b.filled(t) || {}).id || null;
  };
  /* where every text of the app's table stands: { id: { en: [file, line], … } }. A file is of the language most of its texts are of */
  L.strings = function (cx) {
    var T = (cx.win.CS_I18N || {}).tables, out = {}; if (!T || !T.en) return out; function fold(s) { return String(s).replace(/\s+/g, ' ').trim(); }
    scripts(cx.win).forEach(function (u) {
      if (!Object.keys(T.en).some(function (k) { return L.file(cx.win, u).indexOf(k) >= 0; })) return; var l = code(cx, u).words.filter(function (w) { return /\./.test(w.key) && T.en[w.key] !== undefined; }), n = {}, best;
      l.forEach(function (w) { Object.keys(T).forEach(function (k) { if (T[k][w.key] !== undefined && fold(T[k][w.key]) === w.text) n[k] = (n[k] || 0) + 1; }); }); best = Object.keys(n).sort(function (x, y) { return n[y] - n[x]; })[0]; if (!best || n[best] * 2 < l.length) return;
      l.forEach(function (w) { var o = out[w.key] = out[w.key] || {}; if (!o[best]) o[best] = [path(cx, u), w.line]; });
    }); return out;
  };
  /* the text an element begins with, where it is written: { file, text }. The first one on it that stands in the app's code: a string of its table (then as it is there, with its {variables}), or words in its own lines
     (the innermost first), in the functions around them, in their files, or in any other file of the app. What is counted or comes from outside (an amount, a date) is none */
  function wordOf(cx, texts, steps, files) {
    var win = cx.win, had = win.__dmWords = win.__dmWords || {}, I = win.CS_I18N, en = I && I.tables && I.tables.en, all = scripts(win); function fold(s) { return s.replace(/\s+/g, ' ').trim(); }
    /* two English texts can be one in another language ("Bumalik": Back, Go back), and there it can't be told which of them it is. So in every language only the one whose id is written in a line on the way, the innermost first ;
       or else the only one in their files ; or none */
    function sure(k) {
      var e = DM.LOOK.table(win).one.get(fold(en[k])), l, i, here = []; if (!e) return k; l = Object.keys(en).filter(function (x) { return e.indexOf(fold(en[x])) >= 0; });
      function among(s) { return l.filter(function (x) { return s.indexOf("'" + x + "'") >= 0 || s.indexOf('"' + x + '"') >= 0; }); }
      for (i = steps.length - 1; i >= 0 && !here.length; i--) here = among(steps[i].src.slice(steps[i].a, steps[i].b + 1)); if (!here.length) here = among(files.map(function (u) { return L.file(win, u); }).join('\n'));
      return here.length === 1 && (I.lang !== 'en' || here[0] === k) ? here[0] : null;
    }
    function find(t, urls, key) { for (var i = 0; i < urls.length; i++) if (L.file(win, urls[i]).indexOf(key || t) >= 0) { var c = code(cx, urls[i]), w = c.words.filter(function (x) { return x.text === t && (!key || x.key === key); })[0]; if (w) return S.said(c, t); } return null; }
    function lines(t) {
      for (var n = 0, i, c, f; n < 2; n++) for (i = steps.length - 1; i >= 0; i--) { c = steps[i]; f = code(cx, cx.url[c.file]); if (f.words.some(function (x) { return x.text === t && x.at >= (n ? c.part[0] : c.a) && x.at < (n ? c.part[1] : c.b + 1); })) return S.said(f, t); } return null;
    }
    for (var i = 0; i < Math.min(texts.length, 12); i++) {
      var t = texts[i], k, w = null; if (!/\p{L}.*\p{L}/u.test(t)) continue;
      if (en && (k = L.string(cx, t, texts)) && (k = sure(k))) w = '=' + k in had ? had['=' + k] : (had['=' + k] = find(fold(en[k]), all, k));
      if (!w) w = lines(t) || find(t, files) || ('"' + t in had ? had['"' + t] : (had['"' + t] = find(t, all)));
      if (w) return w;
    }
    return null;
  }

  /* the row of a list an element is in, the nearest one: what a list makes (rows.map(…)). An icon says nothing by itself: which one it is, is said by the text of its row, wherever that row moves */
  function rowOf(cx, way) {
    for (var i = way.length - 1; i >= 0; i--) if (way[i].calls.some(function (c) { var x = S.at(code(cx, c.url).calls, c.line, c.col); return x && (x.row || S.LIST.test(x.name)); })) return way[i].of;
    return null;
  }

  /* the outermost elements of the page that a fiber draws: their fibers */
  L.drawn = function (f) { var out = []; if (f.tag === 5) return [f]; (function walk(x) { for (; x; x = x.sibling) { if (leaving(x)) continue; if (x.tag === 5) out.push(x); else walk(x.child); } })(f.child); return out; };
  function tops(f) { return L.drawn(f).map(function (x) { return x.stateNode; }); }
  function shown(node) { return DM.inspect.hosts(node).filter(function (e) { var r = e.getBoundingClientRect(); return r.width && r.height; }); }
  /* the piece of a component that is right under the pointer (a text of its own, a picture, a field), when the component is made of several and the piece is a small part of it. null: the component is meant as it is */
  var PIECES = 'svg, img, video, canvas, input, textarea';
  function part(T, node, el, text) {
    if (!el || !node || node.kind !== 'component') return null;
    var pic = el.closest(PIECES), n = DM.inspect.elementNode(T, pic || el), k = 0, all = 0, r; if (!n || n.kind !== 'element' || n.parent !== node || (!pic && !text)) return null;
    shown(node).forEach(function (h) { var w = h.ownerDocument.createTreeWalker(h, 4), x; r = h.getBoundingClientRect(); all += r.width * r.height; k += h.querySelectorAll(PIECES).length; while ((x = w.nextNode())) if (x.nodeValue.trim()) k++; });
    r = n.el.getBoundingClientRect(); return k > 2 && r.width * r.height < all / 2 ? n : null;
  }

  /* the same for the menu, before anything is copied: it says which piece that will be */
  L.piece = function (win, node, el, said) { var T = node && el && el.isConnected && DM.inspect.ready(win) ? DM.inspect.tree(win) : null; return T ? part(T, layer(T, node), el, said) : null; };

  L.stateName = function (list, i) { var s = list && list[i]; return !s ? '' : typeof s === 'string' ? s : s.en || s.name || ''; };
  /* the layer that was clicked, in the tree of now: the page may have gone on while the menu was open. Something else in its place is not it ; when it is nowhere any more, that is said */
  function layer(T, was) {
    if (was.kind === 'element') return was.el.isConnected ? DM.inspect.elementNode(T, was.el) : null;
    return T.list.filter(function (x) { return x.kind === was.kind && x.name === was.name && (x.fiber === was.fiber || x.fiber === was.fiber.alternate); })[0] || null;
  }
  function same(a, b) { return a ? !!b && a.file === b.file && a.text === b.text : !b; }
  /* which one it is, when the same lines make several (a list): counted from the top, of those that begin with the same text. g: the element, last: its innermost call, like(y, way of y): the same lines and the same text */
  function count(cx, g, last, like) {
    var page = g, i = 0, type = kind(g); do { page = now(cx.set, page.return); } while (page && !isPage(cx.win, page));
    (function walk(y) {
      for (; y; y = y.sibling) {
        if (y === g || y === g.alternate) return true; if (leaving(y)) continue;   /* React keeps two of every fiber, and only one of them is on this walk */
        var m = kind(y) === type && made(cx, y), c = m && m.calls[0]; if (c && c.line === last.line && c.col === last.col && c.url === last.url && like(y, L.way(cx, y))) i++;
        if (y.child && walk(y.child)) return true;
      }
    })(page ? page.child : cx.top);
    return i;
  }
  /* o: win, node (what was clicked; null: the page itself), el and said (under the pointer), page and s (its state's number), or comp and s (a component's own page), ver → a promise of { d (what js/spot.js makes the code
     from), code, name, page, how (the text its look was made from), fiber }. The files are read first ; then everything is taken from the page in one go, so that nothing on it can change in between.
     cx: a reading that somebody keeps for many layers ; made anew when the page was drawn again since */
  L.read = function (o, cx) { return o.win && DM.inspect.ready(o.win) ? L.ready(o.win).then(function () { return once(o, cx); }) : Promise.reject(new Error('page')); };
  function once(o, cx) {
    var win = o.win, T = DM.inspect.ready(win) ? DM.inspect.tree(win) : null, n = T && o.node ? layer(T, o.node) : null, B = DM.BRANCH || {}, P = window.DM_PAGES, ix = DM.IDX().pages || {}, up = n;
    if (!T) throw new Error('page'); if (o.node && !n) throw new Error('gone'); while (up && up.kind !== 'page' && up.kind !== 'tab') up = up.parent;
    /* what holds the three tabs is a page too in some apps (PeraSure: 'tabs'), but none of the list: it is the tab that shows */
    if (up && !P.byId[up.id]) up = T.list.filter(function (y) { var z = y; if (y.kind !== 'tab' || !P.byId[y.id]) return false; while (z && z !== up) z = z.parent; return !!z; })[0] || up;
    /* the page the layer is on: what is behind a sheet belongs to that page, not to the sheet that is open */
    var own = !o.comp && up && (o.page.kind === 'sheet' ? [o.page.id] : [o.page.id, o.page.code, o.page.page]).indexOf(up.id) < 0 && P.byId[up.id] || null, on = own || o.page, whole = !n || n.kind === 'page' || n.kind === 'tab';
    var x = whole ? null : (o.node.kind === 'component' && o.el && o.el.isConnected && part(T, n, o.el, o.said)) || n, d = { app: DM.A.id, at: o.comp ? 'c ' + o.comp.name : 'p ' + on.id, state: own ? '' : L.stateName((o.comp || on).states, o.s),
      home: o.comp ? '' : (ix[on.code] || ix[on.id] || {}).file || '', nth: 0, piece: false, steps: [], word: null, branch: !!B.current && B.current !== B.own, ver: o.ver && o.ver !== DM.latest().id ? o.ver : '' };
    if (!cx || cx.top !== top(win)) cx = Object.assign(cx || {}, L.reading(win, DM.root(o.ver)));
    var f = whole ? (up ? now(cx.set, up.fiber) : Array.from(cx.set).filter(function (y) { return isPage(win, y); }).pop() || cx.top) : fiberOf(cx.set, x), el = x && x.el, way, g;
    while (!f && el) { d.piece = true; el = el.parentElement; f = el && fiberOf(cx.set, { el: el }); }   /* drawn by no component (an animation's own shapes): the element around it, which is one */
    if (!f) throw new Error('fiber');
    if (!whole) {
      way = L.way(cx, f); g = f;
      /* after a push a page that was open before still runs the old code: its lines are not those of the file */
      way.forEach(function (w) { var c = w.calls[w.calls.length - 1], fn = w.first || draws(w.by); if (c && fn && L.file(win, c.url).indexOf(Function.prototype.toString.call(fn)) < 0) throw Object.assign(new Error('old'), { old: true, at: c.url }); });
      /* g: the element its lines make. When it was made by no line of the app, that is the one above it: a library drew it for that one (Motion draws a button for its m.button) and it is all that one shows, so it is that
         one ; or it is a piece inside it */
      while (way.length && !way[way.length - 1].calls.length) { way.pop(); g = way.length ? way[way.length - 1].of : null; }
      if (g !== f) { var a = tops(f), b = g ? tops(g) : []; if (d.piece || a.length !== b.length || a.some(function (y, i) { return y !== b[i]; })) d.piece = true; else f = g; }
      d.steps = L.steps(cx, way, d.home);
    }
    if (d.steps.length) {
      var files = d.steps.map(function (c) { return c.file; }).reverse(), near = scripts(win).filter(function (u) { return files.indexOf(path(cx, u)) >= 0; }).sort(function (a, b) { return files.indexOf(path(cx, a)) - files.indexOf(path(cx, b)); });
      var word = function (y) { var t = cx.texts.get(y); if (!t) cx.texts.set(y, t = DM.LOOK.texts(win, y, cx.memo)); return wordOf(cx, t, d.steps, near); };
      var says = function (y, way) { var w = word(y), r = !w && rowOf(cx, way); return w || (r && r !== y ? word(r) : null); };   /* the text of its own, or else of its row */
      d.word = says(f, way);
      d.nth = count(cx, g, way[way.length - 1].calls[0], function (y, way) {   /* around a piece all of them count: the text is the piece's own */
        var l = L.steps(cx, way, d.home); return l.length === d.steps.length && l.every(function (c, i) { return c === d.steps[i]; }) && (d.piece || same(d.word, says(y, way))); });
    }
    return Promise.resolve(DM.LOOK.of(win, f, function (u, b) { return L.file(win, u, b); }, cx)).then(function (how) { d.look = S.cut(how, 3); return { d: d, code: proved(cx, d), name: whole ? '' : DM.layerName(x), page: on, how: how, fiber: f }; });
  }
  /* the code, read back as the MCP will do it, over the same files: it leads to these very lines and to this text, or it isn't given out */
  function proved(cx, d) {
    var out = S.make(d), o = S.read(out), at = S.files(o), files = Object.keys(cx.url).filter(function (p) { return p === d.home || at.indexOf(S.cut(p, 1)) >= 0; }).map(function (p) { return code(cx, cx.url[p]); });
    if (!S.solve(o, { app: d.app, at: d.at, home: d.home, states: [d.state] }, files).some(function (r) { return r.sure && r.steps.every(function (c, i) { return c === d.steps[i]; }) && (r.word ? r.word.text : '') === (d.word ? d.word.text : ''); })) throw new Error('code');
    return out;
  }

  /* into the clipboard ; the message names it as people do. It says so when the page is older than the code by now */
  L.copy = function (o) {
    var at = null, slow = setTimeout(function () { DM.toast(DM.t('loc.wait')); }, 700), read = L.read(o), over = function () { clearTimeout(slow); }; read.then(over, over);   /* a slow line: the files are still on their way */
    DM.copy(read.then(function (r) { at = r; return r.code; }), function (err) {
      return err ? DM.t(err.old ? 'loc.old' : err.message === 'gone' ? 'loc.gone' : 'loc.none') : DM.t('loc.copied', { x: [o.comp ? DM.NS + '.' + o.comp.name : DM.pageName(at.page), at.name].filter(Boolean).join(' · ') }); });
  };
})();
