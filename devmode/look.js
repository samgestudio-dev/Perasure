/* Dev Mode — how one element of a page looks, as a fingerprint (owner, 2026-12-25): its texts, the styles it is given, its pictures and its parts. The same element unchanged has the same one on every computer, in every
   theme, language and size, however far an animation is and whatever somebody typed ; a word, a colour, a size or a picture that was changed gives another one. The short code ends with it (js/spot.js, js/locate.js).
   So nothing is measured. It is made from what is written down:
   · the parts, from React's own tree: each element with its classes and the style the code gives it (not what an animation wrote on it since), its texts in every language of the app (what the page shows, a draft of Dev Mode's too, is
     led back to the English one, and that one has its translations)
   · every rule of the app's stylesheets that is meant for one of them, word for word as in the file (each browser writes a rule its own way), in every theme and width, pressed or not ; what they take over from
     around them (a text's colour) ; the values of the tokens those rules use, in every theme
   · the pictures, by what is in the file: a picture drawn anew under the same name is another one
   A clock that runs by itself counts as a clock, not as its time. Motion counts for nothing: how something comes in isn't how it looks, and on a computer that asks for less motion the app leaves it out, classes and all.
   DM.LOOK.of(win, fiber, read) → the text all of this makes, or a promise when a file still has to be read ; DM.LOOK.ready(win, read) reads the stylesheets ahead. read(url, bytes) → a file as the page has it (js/locate.js).
   Tests: tests/locate.test.mjs. */
(function () {
  'use strict';
  var DM = window.DM = window.DM || {}, L = DM.LOOK = {}; function fold(s) { return s.replace(/\s+/g, ' ').trim(); }

  /* ---- a stylesheet as it is written: [{ sel, at (the @media … around it), decl, n (where it stands) }] and its @keyframes ---- */
  function selectors(s) { for (var out = [], deep = 0, from = 0, i = 0; i <= s.length; i++) { if (s[i] === '(' || s[i] === '[') deep++; else if (s[i] === ')' || s[i] === ']') deep--; else if (i === s.length || (s[i] === ',' && !deep)) { out.push(s.slice(from, i).trim()); from = i + 1; } } return out; }
  L.parse = function (css) {   /* a rule for several (a, b { … }) is a rule for each of them: who else has it says nothing about how this one looks */
    var t = css.replace(/\/\*[^]*?\*\//g, ' '), n = t.length, rules = [], frames = {}, i = 0;
    function string() { var q = t[i++]; while (i < n && t[i] !== q) i += t[i] === '\\' ? 2 : 1; i++; }
    function body() { for (var from = i, deep = 1; i < n; i++) { if (t[i] === '"' || t[i] === "'") { string(); i--; } else if (t[i] === '{') deep++; else if (t[i] === '}' && !--deep) break; } return fold(t.slice(from, i++)); }
    (function block(at) {
      for (var from = i, head, m; i < n;) {
        if (t[i] === '"' || t[i] === "'") { string(); continue; }
        if (t[i] === '}') { i++; return; }
        if (t[i] === ';') { from = ++i; continue; }
        if (t[i] !== '{') { i++; continue; }
        head = fold(t.slice(from, i++)); m = /^@([\w-]+)\s*(.*)$/.exec(head);
        if (!m) { var says = body(); selectors(head).forEach(function (s) { rules.push({ sel: s, at: at, decl: says }); }); } else if (/^(media|supports|container|layer|scope)$/.test(m[1])) block((at ? at + ' ' : '') + head); else if (/keyframes$/.test(m[1])) frames[m[2]] = body(); else body();
        from = i;
      }
    })('');
    return { rules: rules, frames: frames };
  };
  /* a selector without what comes and goes: pressed, focused, the theme, what the app sets for the whole page (html.text-big, html.edge: the text size, the kind of phone), a part that is no element. Then it says for whom the rule is. When nothing is left of its last part: a theme is for who sets one, the others are for what can
     be pressed or focused, not for everything */
  var WHO = { theme: ':is(html, [data-theme])', state: ':is(a, button, input, select, textarea, summary, label, [role], [tabindex], [data-press])' };
  L.bare = function (sel) { return selectors(sel).map(function (s) {
    for (var i = s.length, deep = 0, x, y; i > 0; i--) { x = s[i - 1]; if (x === ')' || x === ']') deep++; else if (x === '(' || x === '[') deep--; else if (!deep && /[\s>+~]/.test(x)) break; } x = s.slice(i); y = strip(x);
    return y !== '*' || /^\*?(?:::[\w-]+)?$/.test(x) ? strip(s) : (i ? strip(s.slice(0, i) + 'x').slice(0, -1) : '') + (/^\*?(?:\[data-theme[^\]]*\])+(?:::[\w-]+)?$/.test(x) ? WHO.theme : WHO.state);
  }).join(', '); };
  var WHOLE = /(^|[\s>+~,(])(html|:root|body)(?:\.(?:[\w-]|[^\x00-\x7f])+|\[[^\]]*\]|:(?:not|is|where)\([^()]*\))+/g;
  function strip(sel) {
    return sel.replace(WHOLE, '$1$2').replace(/\[data-(?:theme|pressed)[^\]]*\]/g, '').replace(/::[\w-]+(?:\([^)]*\))?|:(?:before|after|first-line|first-letter|hover|active|focus-visible|focus-within|focus|visited|link|any-link|target|autofill|-webkit-autofill|placeholder-shown|user-invalid|user-valid)\b/g, '')
      .replace(/:(?:not|is|where|has)\(\s*(?:,\s*)*\)/g, '').replace(/(^|[\s>+~,(])(?=$|[\s>+~,)])/g, function (m, a) { return a; }).split(/,(?![^(]*\))/).map(function (s) {
        s = s.trim().replace(/([>+~])\s*(?=[>+~]|$)/g, '$1 *').replace(/^\s*([>+~])/, '* $1'); return s || '*'; }).join(', ');
  }
  function decls(d) { var out = [], deep = 0, q = '', from = 0, i; for (i = 0; i <= d.length; i++) { var c = d[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') deep++; else if (c === ')') deep--; else if ((c === ';' && !deep) || i === d.length) { var x = d.slice(from, i), k = x.indexOf(':'); if (k > 0) out.push([x.slice(0, k).trim(), x.slice(k + 1).trim()]); from = i + 1; } } return out; }
  var INHERITED = /^(?:color|font(?:-.+)?|line-height|letter-spacing|word-spacing|text-(?:align|transform|indent|shadow|rendering|wrap)|white-space|word-break|overflow-wrap|hyphens|direction|visibility|-webkit-text-.+|-webkit-font-.+|list-style.*|fill|stroke(?:-.+)?|caret-color|accent-color)$/, PASSES = /^(?:inherit|unset|revert(?:-layer)?)(?:\s*!important)?$/;   /* color: inherit gives nothing by itself: what is around it does */

  /* the app's own stylesheets on this page, in their order. What Dev Mode puts into the page has no address */
  var MOTION = /^(?:-webkit-)?(?:animation|transition)(?:-.+)?$|^will-change$/;
  function vars(s) { var out = []; s.replace(/var\(\s*(--[\w-]+)/g, function (m, n) { out.push(n); return m; }); return out; }
  function sheets(win) { return [].filter.call(win.document.querySelectorAll('link[rel="stylesheet"]'), function (l) { return l.href && new win.URL(l.href).origin === win.location.origin; }).map(function (l) { return l.href; }); }
  function said(d) { return d.map(function (x) { return x.join(': '); }).join('; '); }
  function book(win, read) {   /* → { all: the rules, by: where to look for them, root: the tokens, frames, moves: the classes and the names of values that are there for motion alone } */
    var urls = sheets(win), key = urls.join(), had = win.__dmBook; if (had && had.key === key) return had.book;
    var texts = urls.map(function (u) { return read(u); }), make = function (list) {
      var b = { all: [], by: Object.create(null), root: new Map(), frames: {}, moves: null }, moves = new Set(), looks = new Set();
      list.forEach(function (css, k) {
        var p = L.parse(css || ''); Object.assign(b.frames, p.frames);
        p.rules.forEach(function (r) {
          r.n = b.all.length; r.file = urls[k].split(/[?#]/)[0]; r.d = decls(r.decl); r.bare = L.bare(r.sel); b.all.push(r);
          var move = r.d.filter(function (d) { return MOTION.test(d[0]); }), rest = r.d.filter(function (d) { return !MOTION.test(d[0]); }), name = r.sel.match(/\.(?:[\w-]|[^\x00-\x7f])+/g) || [];
          move.forEach(function (d) { vars(d[1]).forEach(function (n) { moves.add(n); }); }); rest.forEach(function (d) { vars(d[1]).forEach(function (n) { looks.add(n); }); }); name.forEach(function (n) { if (rest.length) looks.add(n); else if (move.length) moves.add(n); });
          r.d = rest; r.decl = said(rest); if (!rest.length) return;
          /* a token: a value the whole app has. It counts for who uses it, not for who has it. The same names given to one component are its own rules */
          if (r.bare === WHO.theme || /^(?:\*|:root|html|body|html body)$/.test(r.bare)) {
            r.d = r.d.filter(function (d) { if (d[0].slice(0, 2) !== '--') return true; add(b.root, d[0], (r.at ? r.at + ' ' : '') + r.sel + ' ' + d[1]); }); r.decl = said(r.d); if (!r.d.length) return;
          }
          r.bare.split(/,(?![^(]*\))/).forEach(function (s) { var last = s.trim().split(/[\s>+~]+(?![^(\[]*[)\]])/).pop(), m = /\.((?:[\w-]|[^\x00-\x7f])+)/.exec(last.replace(/:(?:not|is|where|has)\(.*?\)/g, '')) || /^([a-zA-Z][\w-]*)/.exec(last), k = m ? (m[0][0] === '.' ? m[0] : m[1].toLowerCase()) : '*'; var l = b.by[k] = b.by[k] || []; if (l.indexOf(r) < 0) l.push(r); });
        });
      });
      Object.keys(b.frames).forEach(function (k) { vars(b.frames[k]).forEach(function (n) { moves.add(n); }); }); b.moves = new Set(Array.from(moves).filter(function (n) { return !looks.has(n); }));
      win.__dmBook = { key: key, book: b }; return b;
    };
    return texts.some(function (x) { return x && x.then; }) ? Promise.all(texts).then(make) : make(texts);
  }
  L.ready = function (win, read) { return book(win, read); };
  /* the rules meant for an element, whatever theme, width or state it is in now */
  function rulesOf(b, el, kept) {
    var had = kept.get(el); if (had) return had; var l = (b.by[el.tagName.toLowerCase()] || []).concat(b.by['*'] || []);
    [].forEach.call(el.classList, function (c) { l = l.concat(b.by['.' + c] || []); });
    l = l.filter(function (r, i) { if (l.indexOf(r) !== i) return false; try { return el.matches(r.bare); } catch (e) { return false; } }); kept.set(el, l); return l;
  }
  /* does a rule hold for this element as it is, on every phone, in both themes, whether it is pressed or not? Only then what it gives takes the place of what is around the element */
  function always(r, el) { return !r.at && fold(r.sel) === strip(r.sel) && el.matches(r.sel); }

  /* ---- the parts ---- */
  /* what is not the element's look: what somebody typed, what points at other elements, what an animation moves */
  var SKIP = /^(?:children|key|ref|value|defaultValue|checked|defaultChecked|id|htmlFor|tabIndex|autoFocus|draggable|decoding|loading|fetchPriority|suppress.*|data-pressed|aria-(?:controls|labelledby|describedby|owns|activedescendant|valuenow|valuetext|live|busy))$/;
  var MOVES = /^(?:transform.*|translate|rotate|scale|opacity|willChange|clipPath|WebkitClipPath|offset.*|filter|animation.*|transition.*|WebkitAnimation.*|WebkitTransition.*|visibility|pointerEvents|userSelect|WebkitUserSelect|touchAction|WebkitTouchCallout|WebkitTapHighlightColor|WebkitUserDrag)$/;
  /* of those, what the code itself gives for good: a faded icon, an arrow that is turned. The style that is written in the app's code, so not what a library (Motion) has made of it by now ; 0 and 1 are the ends of a fade */
  function fixed(f, k) {
    var c = f.return, v; while (c && c.tag > 6 && c.tag < 11) c = c.return;   /* what draws it, past lists and what only hands something on */
    v = (((c && c.tag === 11 ? c : f).memoizedProps || {}).style || {})[k]; if (typeof v !== 'number' && typeof v !== 'string') return null;
    return k === 'opacity' ? (v > 0 && v < 1 ? v : null) : k === 'rotate' || k === 'filter' || (k === 'transform' && /^(?:rotate|scale[XY]?)\([^()]*\)$/.test(v)) ? v : null;
  }
  var SAID = /^(?:placeholder|alt|title|aria-label|aria-roledescription|label)$/;
  function cut(s) { return s.split(/\{\w+\}/).map(fold); }
  function add(m, k, x) { var l = m.get(k); if (l) l.push(x); else m.set(k, [x]); }
  /* the app's table of texts, by what stands on a page: { ids (an English text → the strings that say it), parts (a piece of a sentence with {variables} in it → [{ id, i (its place), all (the pieces of that sentence) }]), open (those sentences, the one with the
     most words of its own first: [{ id, n, re }]), filled(text) → the one of those that this text is, or null, one (an English text → all that are the same as this one in another language), said } ; null: the app has none */
  L.table = function (win) {
    var T = (win.CS_I18N || {}).tables, b = win.__dmTable; if (!T || !T.en) return null; if (b && b.of === T.en) return b; b = win.__dmTable = { of: T.en, ids: new Map(), parts: new Map(), open: [], one: new Map(), said: new Map(), had: new Map() };
    /* sure: {n} is a number then, so that "180 days · 3 payments" isn't "{n} payments". Only for what is said about a text (js/moves.js): the look of a short code is made without it, and stays as it is */
    b.filled = function (t, sure) { var k = (sure ? '1' : '') + t, o = b.had.get(k); if (o === undefined) b.had.set(k, o = b.open.filter(function (x) { return x.n > 2 && (sure ? x.sure : x.re).test(t); })[0] || null); return o; };
    Object.keys(T.en).forEach(function (k) {
      var x = fold(T.en[k]), l = cut(x), own; if (l.length === 1) { add(b.ids, x, k); return; } own = l.filter(function (y, i) { return /\p{L}.*\p{L}/u.test(y) && l.indexOf(y) === i; }); own.forEach(function (y) { add(b.parts, y, { id: k, i: l.indexOf(y), all: own }); });
      var esc = function (y) { return y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
      b.open.push({ id: k, n: x.split(/\{\w+\}/).join('').length, re: new RegExp('^' + x.split(/\{\w+\}/).map(esc).join('(.+?)') + '$'), sure: new RegExp('^' + x.split('{n}').map(function (y) { return y.split(/\{\w+\}/).map(esc).join('(.+?)'); }).join('(\\d[\\d.,]*)') + '$') });
    });
    b.open.sort(function (x, y) { return y.n - x.n; });
    Object.keys(T).forEach(function (l) {
      var same = new Map(); if (l !== 'en') Object.keys(T[l]).forEach(function (k) { if (T.en[k] !== undefined) add(same, T[l][k], fold(T.en[k])); });
      same.forEach(function (had) { var all = []; had.forEach(function (e) { (b.one.get(e) || [e]).forEach(function (x) { if (all.indexOf(x) < 0) all.push(x); }); }); if (all.length < 2) return; all.sort(); all.forEach(function (e) { b.one.set(e, all); }); });
    });
    return b;
  };
  /* a text that carries its id (while Dev Mode shows drafts on the phone every one does, and two of them can read alike then): its English as the app has it, whatever the draft or the translation says. null: that can't be told.
     Each string is followed by its sign ; one that is filled in into another has its own before that ("Step 4 of 5 · Contacts" sign of Contacts, sign of the sentence). What stands around them stays as it is */
  var SIGN = '\u2060[\u2061-\u2064]{6}', LAST = new RegExp('^([^]*)(' + SIGN + ')([^]*)$');
  function known(I, en, s) {
    function esc(y) { return y.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function whole(t, inside) {
      var m = LAST.exec(t), x, r; if (!m) return inside ? I.source(t) : t;
      x = last(m[1], I.idsIn(m[2])[0]); r = x && whole(m[1].slice(0, x.from)); return x && r !== null ? r + x.e + m[3] : null;
    }
    /* the string with this id, that the text t ends with → { from: where it begins, e: its English } */
    function last(t, id) {
      var e = en[id], now, names, own, re, at = [], i, v, all, x = null; if (e === undefined) return null; now = I.plain(I.text(id, I.lang));
      if (!/\{\w+\}/.test(now)) return t.slice(-now.length) === now ? { from: t.length - now.length, e: e } : null;
      names = now.match(/\{\w+\}/g); own = now.split(/\{\w+\}/); re = new RegExp('^' + own.map(esc).join('([^]+?)') + '$');
      /* it begins with its first words ; when the first thing in it is filled in, after the string before it. The nearest place first */
      if (own[0]) for (i = t.lastIndexOf(own[0]); i >= 0; i = i ? t.lastIndexOf(own[0], i - 1) : -1) at.push(i); else { t.replace(new RegExp(SIGN, 'g'), function (m, k) { at.unshift(k + m.length); return m; }); at.push(0); }
      for (i = 0; i < at.length; i++) {
        v = re.exec(t.slice(at[i])); all = v && v.slice(1).map(function (y) { return whole(y, true); });
        if (v && all.indexOf(null) < 0) return { from: at[i], e: e.replace(/\{\w+\}/g, function (k) { var n = names.indexOf(k); return n < 0 ? k : all[n]; }) };
      }
      v = e.split(/\{\w+\}/); if (own.length === v.length) own.forEach(function (y, k) { if (fold(y) && t.slice(-y.length) === y && (!x || t.length - y.length < x.from)) x = { from: t.length - y.length, e: v[k] }; });   /* a piece of a sentence with links in it */
      return x;
    }
    s = s.replace(/\u2060(?![\u2061-\u2064]{6})/g, ''); s = LAST.test(s) ? whole(s) : null; return s === null ? null : fold(s);
  }
  /* a text as the app's English table has it. A sentence with links in it is on the page in pieces ("I agree to the" · a link · "and the" · a link), and each is led back to its own piece of the same sentence.
     alone: it is all its element says (React makes no part of its own for it), so no piece of anything: "Sa" is Saturday, not the "To" of a sentence. memo: what is kept for one reading of the page */
  L.english = function (win, s, memo, alone) {
    var I = win.CS_I18N, en = I && I.tables && I.tables.en, t, l;
    s = String(s); if (!en || !I.source) return fold(s); if (I.idsIn && s.indexOf('\u2060') >= 0) { if (!memo.known) memo.known = new Map(); t = memo.known.get(s); if (t === undefined) memo.known.set(s, t = known(I, en, s)); if (t !== null) return t; } t = I.source(s); if (t !== I.plain(s).trim()) return fold(t); t = fold(t); if (alone) return t;
    if (!memo.pieces) { memo.pieces = new Map(); Object.keys(en).forEach(function (k) { if (!/\{\w+\}/.test(en[k])) return; var a = cut(I.plain(I.text(k, I.lang))), b = cut(en[k]); if (a.length === b.length) a.forEach(function (x, i) { if (/\p{L}/u.test(x)) add(memo.pieces, x, [k, b[i]]); }); }); }
    l = memo.pieces.get(t); if (!l || en[memo.piece] === t) return t; l = l.filter(function (x) { return x[0] === memo.piece; })[0] || l[0]; memo.piece = l[0]; return l[1];
  };
  /* a text in every language of the app: its English one, and what the others say for it (of a sentence with {variables} its words as they stand in the table). So a translation that was changed is a change, in whatever language the page is
     now. Two English texts can be one in another language ("Bumalik": Back, Go back), and then it can't be told which of them it was: such a text counts as all of them, in every language */
  function every(win, e, one) {   /* one: only this text itself, and apart: [it, what the others say, the English ones that read the same there, its ids: one English text can have several] */
    var b = L.table(win), T = b && win.CS_I18N.tables, l, more = [], k = (one ? '1 ' : '2 ') + e; if (!b) return one ? [e, '', '', ''] : e; if (b.said.has(k)) return b.said.get(k); l = !one && b.one.get(e) || [e]; var ids = [];
    l.forEach(function (x) {
      var own = b.ids.get(x), of = own ? own.map(function (k) { return { id: k }; }) : b.parts.get(x) || [b.filled(x, one)].filter(Boolean); function put(t) { if (more.indexOf(t) < 0) more.push(t); }
      of.forEach(function (o) { if (ids.indexOf(o.id) < 0) ids.push(o.id); Object.keys(T).forEach(function (k) {
        var t = T[k][o.id], l; if (k === 'en' || t === undefined) return; if (o.i === undefined) return put(fold(t)); l = cut(t); put(l[o.i] || fold(t));
        cut(T.en[o.id]).forEach(function (y, i, en) { if (l.length === en.length && !/\p{L}/u.test(y) && /\p{L}/u.test(l[i])) put(l[i]); });   /* words where the English has none, behind the last link: no English piece leads there */
      }); });
    });
    b.said.set(k, l = one ? [e, more.sort().join(' / '), (b.one.get(e) || []).filter(function (x) { return x !== e; }).join(' / '), ids.join(' ')] : l.join(' / ') + (more.length ? ' · ' + more.sort().join(' / ') : '')); return l;
  }
  /* a text as it counts for the look: without the time of a clock that runs */
  function still(s) { return s.replace(/\b\d{1,2}:\d\d(?::\d\d)?\b(?!\s?[ap]\.?m)/gi, '0:00').replace(/\b\d+(?= ?(?:s|secs?|seconds?)\b)/gi, '0'); }
  L.said = function (win, s, memo, alone) { return still(every(win, L.english(win, s, memo, alone))); };
  function apart(win, s, memo, alone) { return every(win, L.english(win, s, memo, alone), true).map(still); }
  /* the texts on an element, from the top ; one without any: what it is called for people who can't see it */
  L.texts = function (win, fiber, memo) {
    var out = [], names = []; function put(l, s, alone) { s = L.english(win, s, memo, alone); if (s) l.push(s); }
    (function walk(f) {
      for (; f; f = f.sibling) {
        var p = f.memoizedProps || {}; if (f.tag === 6) put(out, f.memoizedProps); else { if (f.tag === 5) { ['aria-label', 'alt', 'placeholder'].forEach(function (k) { if (p[k] && !/^[a-z\d]+(-[a-z\d]+)+$/.test(p[k])) put(names, p[k], true); }); if (typeof p.children === 'string' || typeof p.children === 'number') put(out, p.children, true); } if (f.child) walk(f.child); }
        if (f === fiber) return;
      }
    })(fiber);
    return out.length ? out : names;
  };
  function name(u) { return String(u).split(/[?#]/)[0].replace(/^.*\//, ''); }
  function urls(s, out, base, win) { String(s).replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/g, function (m, a, b, c) { var u = a || b || c; if (u && !/^(?:data:|#|blob:)/.test(u)) out.add(new win.URL(u, base).href); return m; }); }

  /* o: kept (what is remembered from one element to the next, while the page stays as it is: many at once take a fraction of the time) ; own (js/moves.js: only what the element itself says, without what is inside it and around it, as a
     list: ['el', its tag, then each thing the code gives it and its value], ['text', in English, in the app's other languages, the other English texts that say the same there (they are in the code too), its ids], ['rule', file, selector, what it gives], ['token', name, value], ['art', name, what is in it]) */
  L.of = function (win, fiber, read, o) {
    var b = book(win, read), memo = {}, alone = !!(o && o.own); if (b && b.then) return b.then(function () { return L.of(win, fiber, read, o); });
    var out = [], used = new Set(), names = new Set(), pics = new Set(), kept = o && o.kept || new Map(), tops = [], page = win.location.href;
    function value(k, v, f) {
      if (v == null || v === false || typeof v === 'function' || SKIP.test(k)) return null;
      if (k === 'style') return Object.keys(v).filter(function (x) { return v[x] != null && v[x] !== '' && !b.moves.has(x) && (!MOVES.test(x) || fixed(f, x) != null); }).sort().map(function (x) { var s = String(MOVES.test(x) ? fixed(f, x) : v[x]); urls(s, pics, page, win); s.replace(/var\(\s*(--[\w-]+)/g, function (m, n) { names.add(n); return m; }); return x + ':' + s.replace(/url\([^)]*\)/g, function (u) { return 'url(' + name(u.slice(4, -1).replace(/["']/g, '')) + ')'; }); }).join(';') || null;
      if (SAID.test(k)) return alone ? apart(win, v, memo, true).join('\u0002') : L.said(win, v, memo, true);
      if (k === 'src' || k === 'href' || k === 'xlinkHref' || k === 'poster') { if (/^(?:data:|blob:|#)/.test(v)) return /^blob:/.test(v) ? 'blob' : String(v); if (k !== 'href') pics.add(new win.URL(v, page).href); return name(v); }
      if (k === 'className') return String(v).split(/\s+/).filter(function (c) { return c && !b.moves.has('.' + c); }).sort().join(' ') || null;
      if (k === 'dangerouslySetInnerHTML') return String(v.__html);
      return typeof v === 'object' ? null : String(v);
    }
    /* an animation that is a file (Lottie): the component that got its address draws an empty box, a library fills it. Its colours are in that file */
    function film(f) { var v = (f.memoizedProps || {}).src; if (f.tag !== 5 && typeof v === 'string' && /\.(?:json|lottie|riv)(?:[?#]|$)/.test(v)) pics.add(new win.URL(v, page).href); }
    for (var c = fiber.return; c && c.tag !== 5 && c.tag !== 3; c = c.return) film(c);
    (function walk(f, deep) {
      for (; f; f = f.sibling) {
        film(f);
        if (f.tag === 6) { var said = L.said(win, f.memoizedProps, memo); if (said) out.push(alone ? ['text'].concat(apart(win, f.memoizedProps, memo)) : deep + '"' + said + '"'); }   /* nothing: a draft says more there than the app does */
        else if (f.tag === 5 && f.stateNode && f.stateNode.nodeType === 1) {
          if (alone && deep) continue; var p = f.memoizedProps || {}, el = f.stateNode; if (!deep) tops.push(el);
          var has = Object.keys(p).sort().map(function (k) { return [k, value(k, p[k], f)]; }).filter(function (x) { return x[1] != null; });
          out.push(alone ? ['el', f.type].concat.apply(['el', f.type], has) : deep + f.type + has.map(function (x) { return ' ' + x[0] + '=' + x[1]; }).join(''));
          rulesOf(b, el, kept).forEach(function (r) { used.add(r); });
          if (typeof p.children === 'string' || typeof p.children === 'number') out.push(alone ? ['text'].concat(apart(win, p.children, memo, true)) : deep + ' "' + L.said(win, p.children, memo, true) + '"'); else walk(f.child, deep + ' ');
        } else if (f.child) walk(f.child, deep);
        if (!deep && f === fiber) return;   /* the element itself, not the ones beside it */
      }
    })(fiber, '');
    /* what the rules say, and what the element takes over from around it: the nearest one that gives it */
    var rules = Array.from(used).sort(function (a, b) { return a.n - b.n; }), own = {}; tops.forEach(function (el) { rulesOf(b, el, kept).forEach(function (r) { if (always(r, el)) r.d.forEach(function (d) { if (!PASSES.test(d[1])) own[d[0]] = 1; }); }); });
    rules.forEach(function (r) { out.push((r.at ? r.at + ' ' : '') + r.sel + ' {' + r.decl.replace(/url\([^)]*\)/g, function (u) { return 'url(' + name(u.slice(4, -1).replace(/["']/g, '')) + ')'; }) + '}'); urls(r.decl, pics, r.file, win); note(r.decl); });
    function note(s) { vars(s).forEach(function (n) { names.add(n); }); }
    for (var t = alone ? null : tops[0]; t && t.parentElement; t = t.parentElement) if (t.hasAttribute('data-theme')) { out.push('theme ' + t.getAttribute('data-theme')); break; }   /* a part that keeps one theme, whatever the app's is now */
    var around = {}; for (var e = !alone && tops[0] && tops[0].parentElement; e; e = e.parentElement) rulesOf(b, e, kept).slice().sort(function (a, b) { return b.n - a.n; }).forEach(function (r) { r.d.forEach(function (d) { var k = d[0]; if (own[k] || (around[k] && around[k].el !== e) || PASSES.test(d[1]) || !(INHERITED.test(k) || (k.slice(0, 2) === '--' && !b.root.has(k)))) return; (around[k] = around[k] || { el: e, says: [] }).says.push((r.at ? r.at + ' ' : '') + d[1]); }); });
    var told = {}, one = function (k) { if (told[k] || (k.slice(0, 2) === '--' && !names.has(k))) return false; told[k] = true; out.push('around ' + k + ': ' + around[k].says.join(' | ')); note(around[k].says.join(';')); return true; };
    while (Object.keys(around).sort().filter(one).length);   /* again: a value can be made of another one (--pad: calc(var(--height) / 2)) */
    var done = new Set(), list = [];
    (function follow() { var more = Array.from(names).filter(function (n) { return !done.has(n); }); if (!more.length) return; more.forEach(function (n) { done.add(n); var s = (b.root.get(n) || []).join(' | '); if (!s) return; list.push(n + ' = ' + s); note(s); }); follow(); })();
    out = out.concat(list.sort());
    /* the pictures, by what is in them */
    var files = Array.from(pics).sort(function (a, b) { return name(a) < name(b) ? -1 : 1; }).map(function (u) { var r = read(u, true); return r && r.then ? r.then(function (h) { return name(u) + ' ' + h; }) : name(u) + ' ' + r; });
    function all(l) {
      if (!alone) return out.concat(l).join('\n'); var n = out.length - rules.length - list.length;   /* first the element and its texts, then the rules, then the tokens */
      return out.slice(0, n).concat(rules.map(function (r) { return ['rule', r.file, (r.at ? r.at + ' ' : '') + r.sel, r.decl]; }),
        list.map(function (x) { var i = x.indexOf(' = '); return ['token', x.slice(0, i), x.slice(i + 3)]; }), l.map(function (x) { var i = x.lastIndexOf(' '); return ['art', x.slice(0, i), x.slice(i + 1)]; }));
    }
    return files.some(function (x) { return x.then; }) ? Promise.all(files).then(all) : all(files);
  };
})();
