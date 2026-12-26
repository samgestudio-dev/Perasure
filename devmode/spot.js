/* Dev Mode — the short code of one element of one page, for an AI (owner, 2026-12-25): worked out by one formula from what is there at that moment. Nothing is numbered, nothing is kept anywhere, nothing has to be set
   up when an app changes. The page works it out from the code it runs (js/locate.js) ; the MCP works the same out again from the code in the repo and finds the place whose code it is (mcp/spot.mjs). Both use this file.

     dm  4xK   a9Zq2                         7b  k3Rp                           Lm              b1T                       w2F                          8
     ·   page  its state · which one, when   the lines of code that put it      what its own    the text it begins with:  how it looks: its texts,     a wrong letter
               they make several · a piece   there, from the page inwards: 2    line says       the file it is written    styles, pictures and parts   shows
               of it ? · a check of it all   letters each, its own line 3 ;     now             in (1), the text (2)      (js/look.js)
                                             one more for the file, when it
                                             is another than the last one's

     the first two letters: dm, or db (copied on another branch of the repo), or dv and two letters for the version (copied on an older version). Another formula one day gets other letters, and this one stays to read the
     codes there are. A whole page has no lines, an element without a text of the app no text.

   A place and a fingerprint, as GitHub follows a finding through a file that changes (a hash of the line, and which one of several) and as a web page names its files (a name, and a hash of what is in them):
   · the same element, unchanged: always the same code, on every computer, in every theme, language and size ; what else changed on the page or in the lines above it makes no difference
   · another element in the same place: other lines, or another text, so another code. The old one never leads to the new element: its line isn't found any more, and that is what the MCP says
   · the element changed (a word, a colour, a part of it): another code. While its line is still there, the old code still leads to it, and the letters that don't fit say what was changed
   A line is known by what it is, not by its number: the function it is in, what it draws, its class and its key. So lines may move, and a file may be laid out anew. Each part gets short the way Git shortens a commit to seven
   signs: a hash (FNV-1a, RFC 9923), written with the 62 letters and digits, cut to what is needed to tell apart what there is. The check is made from everything uncut, so two lines that share their letters are told
   apart: several of one kind in one function by what each of them says, and those that say the very same by their number, how many there are and what stands around them.
   Tests: tests/spot.test.mjs. */
(function () {
  'use strict';
  var DM = window.DM = window.DM || {}, S = DM.SPOT = {}, ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  var STATES = 48, NTH = 64, SUM = 74555, STEP = 1922, OWN = 119164;   /* the first three fill five letters, with a bit for "a piece inside" and one for "a text follows" (state 0: none is said) ; the last two are half of what two and three letters hold: the other half says "in another file", whose letter follows */
  var NAMES = 64 * (STATES - 1);   /* a state's name as a number: its letters follow from it, and it is added to the check. So the check also holds for a state that has another name by now, or is gone (states come and go all the time): what is left of it without the rest has to be such a number, with these letters. By chance one in a thousand is */
  var MOST = 24;   /* lines on the way, at most: the longest one in an app has 8, and a code that somebody made up must not keep a server busy */
  S.MANY = 63;   /* which one: the 64th or a later one */

  /* FNV-1a, 32 bit, over the bytes of a text (UTF-8), or of a file */
  S.hash = function (s) {
    var h = 0x811c9dc5, i, c, n = s.length;
    if (typeof s !== 'string') { for (i = 0; i < n; i++) h = Math.imul(h ^ s[i], 0x01000193); return h >>> 0; }
    for (i = 0; i < n; i++) {
      c = s.charCodeAt(i); if (c < 128) { h = Math.imul(h ^ c, 0x01000193); continue; }
      c = s.codePointAt(i); if (c > 65535) i++;
      (c < 2048 ? [c >> 6 | 192] : c < 65536 ? [c >> 12 | 224, c >> 6 & 63 | 128] : [c >> 18 | 240, c >> 12 & 63 | 128, c >> 6 & 63 | 128]).concat(c & 63 | 128).forEach(function (b) { h = Math.imul(h ^ b, 0x01000193); });
    }
    return h >>> 0;
  };
  /* a hash as a number below n. FNV alone keeps small changes (an 8 for a 0) in its last bits, and those are what a remainder shows: so they are spread over all of them first (the last step of MurmurHash3) */
  function under(s, n) { var h = S.hash(s); h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) % n; }
  function write(n, len) { for (var s = ''; len--; n = Math.floor(n / 62)) s = ABC[n % 62] + s; return s; }
  function number(s) { for (var n = 0, i = 0; i < s.length; i++) n = n * 62 + ABC.indexOf(s[i]); return n; }
  function fold(s) { return s.replace(/\s+/g, ' ').trim(); }
  function list(l) { return l.join('\u0001'); }   /* several parts as one text that can't be read in two ways: no code has this sign */
  /* n letters of a text's fingerprint */
  S.cut = function (s, n) { return write(under(s, Math.pow(62, n)), n); };
  S.page = function (app, at) { return S.cut(list([app, at]), 3); };   /* at: 'p home', a page or a sheet ; 'c Button', a component on its own page */
  S.text = function (t) { return S.cut(fold(t), 2); };
  S.word = function (w) { return S.cut(w.file, 1) + S.text(w.text); };
  /* a text of the app: { file (a parsed one, by its name), text, all (its places there: words) } */
  S.said = function (f, text) {
    var m = f.saids = f.saids || new Map(), w = m.get(text); if (!w) m.set(text, w = { file: f.file, text: text, all: f.words.filter(function (x) { return x.text === text; }), by: new Map() }); return w;
  };
  /* the texts that a code can mean, in these files */
  S.texts = function (o, files) {
    if (!o.word) return []; return files.filter(function (f) { return S.cut(f.file, 1) === o.word[0]; }).reduce(function (l, f) {
      if (!f.short) { f.short = new Map(); f.words.forEach(function (w) { var k = S.text(w.text), x = f.short.get(k); if (!x) f.short.set(k, [w.text]); else if (x.indexOf(w.text) < 0) x.push(w.text); }); }
      return l.concat((f.short.get(o.word.slice(1)) || []).map(function (t) { return S.said(f, t); }));
    }, []);
  };
  /* does a line say a text, in words or by the name that has in a table ('home.pay'): { line (true: itself ; else the function it stands in does), at (the places of the text that are meant) }, or null */
  function tells(c, w) {
    var x = w.by.get(c), l, line; if (x !== undefined) return x;
    function within(a, b) { var s = ''; return w.all.filter(function (p) { if (p.file === c.file && p.at >= a && p.at < b) return true; if (p.key.indexOf('.') < 0) return false; s = s || c.src.slice(a, b); return s.indexOf("'" + p.key + "'") >= 0 || s.indexOf('"' + p.key + '"') >= 0; }); }
    l = within(c.a, c.b + 1); line = l.length > 0; if (!line) l = within(c.part[0], c.part[1]); x = l.length ? { line: line, at: l } : null; w.by.set(c, x); return x;
  }
  /* which line of the way brings a text: { i (its number, the innermost one that says it), line, at (as above) }. null: none, it comes from somewhere else (a list of loans, what a server answers) */
  S.brings = function (steps, w) {
    var i, x, f = null; if (!w) return null; for (i = steps.length - 1; i >= 0; i--) { x = tells(steps[i], w); if (x && (x.line || !f)) { f = { i: i, line: x.line, at: x.at }; if (x.line) return f; } } return f;
  };
  function named(name) { return name ? under(name, NAMES) : 0; }
  function stateNo(name) { return name ? 1 + named(name) % (STATES - 1) : 0; }
  S.stateNo = stateNo;

  /* ---- a source file, as the formula reads it: where its strings, comments and brackets begin and end, what is a call, and which function it stands in. By the rules of a real grammar (tree-sitter's for JavaScript), only
     for what is needed here: the same text gives the same reading in every browser and in the Worker, in a millisecond or two ---- */
  var HEAD = /^(?:if|for|while|with|switch|catch)$/, ASKS = /^(?:return|typeof|case|in|of|delete|void|do|else|throw|new|instanceof|await|yield|default|extends)$/, NONE = /^(?:if|for|while|switch|catch|function|return|typeof|void|in|of|do|with|await|throw|delete|case|else|yield|instanceof|new|default|extends|import)$/;
  function letter(c) { return c > 47 && c < 58 || c > 64 && c < 91 || c > 96 && c < 123 || c === 95 || c === 36 || c > 127; }
  function begin(s, p) { while (p >= 0 && letter(s.charCodeAt(p))) p--; return p + 1; }   /* where the word that ends at p begins */
  function free(s, a) { for (a--; a >= 0 && s.charCodeAt(a) <= 32; a--); return s[a] !== '.' || s[a - 1] === '.'; }   /* a word by itself, not the name of a property */
  /* { code: without its comments, every letter where it was ; quoted: 1 inside a string, a template or a regular expression ; end: of a bracket, the other one ; prev: of an opening one, the last letter before it that means
     something ; value: of a {, 1 when what it holds is a value (an object, the body of a function that is one) ; round: every ( ; said: the strings, [from, to] } */
  function scan(src) {
    var n = src.length, quoted = new Uint8Array(n + 1), end = new Int32Array(n), prev = new Int32Array(n), value = new Uint8Array(n), open = [], tpl = [], round = [], said = [], out = [], from = 0, i = 0, j, k, c, m, last = -1;
    function past(to) { quoted.fill(1, i, to + 1); last = to; i = to + 1; }
    function template(a) {   /* a template literal from a on: to its end, or to a ${, where code begins again */
      for (j = a; j < n && src[j] !== '`'; j++) if (src[j] === '\\') j++; else if (src[j] === '$' && src[j + 1] === '{') { tpl.push(open.length); open.push(++j); value[j] = 1; past(j); last = -1; return; }
      past(j);
    }
    function head(o) { var p = prev[o], a = p < 0 ? 0 : begin(src, p); return p >= 0 && HEAD.test(src.slice(a, p + 1)) && free(src, a); }   /* the bracket of an if, a for … */
    function regex() {   /* a slash here begins a regular expression ; or it divides */
      if (last < 0) return true; var c = src[last], a; if (quoted[last]) return false;
      if (letter(src.charCodeAt(last))) { a = begin(src, last); return ASKS.test(src.slice(a, last + 1)) && free(src, a); }
      return c === ')' ? head(end[last]) : c === '}' ? !value[end[last]] : c === '+' || c === '-' ? src[last - 1] !== c : c !== ']' && c !== '.';
    }
    function holds() {   /* what a { begins here: a value, or a block */
      var c = src[last], t; if (last < 0 || c === ';' || c === '{' || c === '}') return 0;
      if (letter(src.charCodeAt(last))) return /^(?:else|do|try|finally)$/.test(src.slice(begin(src, last), last + 1)) || /(?:^|[^\w$.])class\s+[\w$]+(?:\s+extends\s+[\w$.]+)?$/.test(src.slice(Math.max(0, last - 80), last + 1)) ? 0 : 1; if (c !== ')') return 1;
      t = src.slice(Math.max(0, end[last] - 90), end[last]); return /function\s*\*?\s*[\w$]*\s*$/.test(t) && !/(?:^|[;{}])\s*(?:async\s+)?function\s*\*?\s*[\w$]*\s*$/.test(t) ? 1 : 0;
    }
    while (i < n) {
      c = src[i]; k = src.charCodeAt(i); if (k <= 32) { i++; continue; }
      if (letter(k)) { while (i < n && letter(src.charCodeAt(i))) i++; last = i - 1; continue; }
      if ((c === '/' && (src[i + 1] === '/' || src[i + 1] === '*')) || (!i && c === '#' && src[1] === '!')) {
        j = src[i + 1] !== '*' ? src.indexOf('\n', i) : src.indexOf('*/', i + 2) + 2; if (j < i + 2) j = n;
        out.push(src.slice(from, i), src.slice(i, j).replace(/[^\n]/g, ' ')); i = from = j; continue;
      }
      if (c === '"' || c === "'") { for (j = i + 1; j < n && src[j] !== c && src[j] !== '\n'; j++) if (src[j] === '\\') j++; said.push([i + 1, j]); past(j); continue; }
      if (c === '`') { template(i + 1); continue; }
      if (c === '/' && regex()) { for (j = i + 1, m = false; j < n && src[j] !== '\n' && (m || src[j] !== '/'); j++) if (src[j] === '\\') j++; else if (src[j] === '[') m = true; else if (src[j] === ']') m = false; past(j); continue; }
      if (c === '(' || c === '[' || c === '{') { prev[i] = last; if (c === '{') value[i] = holds(); else if (c === '(') round.push(i); open.push(i); }
      else if ((c === ')' || c === ']' || c === '}') && open.length) { j = open.pop(); end[j] = i; end[i] = j; if (c === '}' && tpl.length && tpl[tpl.length - 1] === open.length) { tpl.pop(); template(i + 1); continue; } }
      last = i; i++;
    }
    while (open.length) end[open.pop()] = n - 1;   /* a file that is cut off */
    out.push(src.slice(from)); return { code: out.join(''), quoted: quoted, end: end, prev: prev, value: value, round: round, said: said };
  }
  /* the same without the spaces that mean nothing, without a comma before a closing bracket, and with one kind of quote ; at: where each letter went */
  function flatten(s) {
    var code = s.code, n = code.length, at = new Int32Array(n + 1), out = new Uint16Array(n), len = 0, i, c, k, gap = false, l = [];
    for (i = 0; i < n; i++) {
      c = code.charCodeAt(i); if (!s.quoted[i] && c <= 32) { gap = true; at[i] = len; continue; }
      if (gap && len && letter(c) && letter(out[len - 1])) out[len++] = 32; gap = false;
      if (!s.quoted[i] && (c === 41 || c === 93 || c === 125) && len && out[len - 1] === 44) len--;
      at[i] = len; out[len++] = c;
    }
    s.said.forEach(function (x) { out[at[x[0] - 1]] = 39; if (x[1] < n && out[at[x[1]]] === 34) out[at[x[1]]] = 39; });
    at[n] = len; for (k = 0; k < len; k += 8192) l.push(String.fromCharCode.apply(null, out.subarray(k, Math.min(len, k + 8192)))); return { text: l.join(''), at: at };
  }
  /* what a file defines: every statement of its own level, or of the function it is wrapped in, that gives something a name (function X, CS.Button = …, APP.screen('hub', …)) → [{ a, name }] */
  var DEF = /(?:export\s+(?:default\s+)?)?(?:(?:async\s+)?function\s*\*?\s*([\w$]+)|class\s+([\w$]+)|(?:(?:var|let|const)\s+)?([\w$.]+(?:\[[^\]]+\])?)\s*=(?![=>])|([\w$.]+)\s*\(\s*['"]([^'"\n]*)['"]\s*,)/y;
  var WRAP = /[(!+]?\s*(?:async\s+)?(?:function\s*\*?\s*[\w$]*\s*\([^)]*\)|\([^)]*\)\s*=>)\s*\{/y;
  function defines(s) {
    var code = s.code, out = [], i = 0;
    (function level(stop) {
      for (var fresh = true, m, o; i < stop;) {
        if (s.quoted[i]) { fresh = false; i++; continue; } if (code.charCodeAt(i) <= 32) { if (code[i] === '\n') fresh = true; i++; continue; }
        if (fresh) {
          DEF.lastIndex = WRAP.lastIndex = i;
          if ((m = DEF.exec(code))) out.push({ a: i, name: m[1] || m[2] || m[3] || m[4] + "('" + m[5] + "')" });
          else if ((m = WRAP.exec(code))) { o = i + m[0].length - 1; i = o + 1; level(s.end[o]); fresh = false; continue; }
        }
        o = s.end[i] > i; fresh = code[i] === ';' || (o && code[i] === '{'); i = (o ? s.end[i] : i) + 1;
      }
    })(code.length); return out;
  }
  /* where a call's name begins, when the ( at o is one: after a name, x[1], f(1) or a function called at once ; not the bracket of an if, of a function or of a method. -1: no call */
  function callee(s, o) {
    var code = s.code, p = s.prev[o], c = code[p], a, r = s.end[o] + 1, body; if (p < 0 || s.quoted[p]) return -1;
    while (code.charCodeAt(r) <= 32) r++; body = (code[r] === '{' && code.slice(s.end[o], r).indexOf('\n') < 0) || (code[r] === '=' && code[r + 1] === '>');
    if (letter(code.charCodeAt(p))) { a = begin(code, p); return !free(code, a) ? a : body || NONE.test(code.slice(a, p + 1)) || /function\s*\*?\s*$/.test(code.slice(Math.max(0, a - 14), a)) ? -1 : a; }
    if (c === ']' && body) return -1; if (c === ']' || (c === '.' && code[p - 1] === '?')) return p; if (c === '}') return s.value[s.end[p]] ? p : -1; if (c !== ')') return -1;
    a = s.prev[s.end[p]]; return a >= 0 && HEAD.test(code.slice(begin(code, a), a + 1)) && free(code, begin(code, a)) ? -1 : p;
  }
  /* { file, src, defs (what it defines), calls, words }
     calls: every call from top to bottom: { file, line, from, to (its columns, from the first letter of its name to its bracket), a, b (where it begins and ends in the file), name, in (what of the file it stands in: a function, a
       component, a page), part (from where to where that goes), makes (it makes an element: h, createElement), draws (then: what it draws, CS.Button or 'div'), cls (its first class), key, row (a list makes it: rows.map(…)), says (the whole call), id (what it is), all (the file's calls), n (its number among them), kin (those of the file that are the same: with the same id), src (the file's text) }
     words: every string in it that has a letter: { file, line, at (where it begins in the file), text, key (the name it has in a table: 'home.pay': 'Pay now') }
     bodies: every function in it: { file, a, b (its body), name (as it is called: row, CS.pad ; .render, when it is part of an object), ends (the calls it ends with: return h(…)) }, for js/locate.js */
  var LIST = S.LIST = /(?:^|\.)(?:map|flatMap|forEach)$|^Array\.from$/;
  S.parse = function (src, file) {   /* each part only when it is asked for: of a table of texts nobody wants the calls */
    var s = null, p = { file: file, src: src }; function once(name, make) { var v; Object.defineProperty(p, name, { enumerable: true, get: function () { return v || (s = s || scan(src), v = make()); } }); }
    once('defs', function () { return defines(s); }); once('calls', function () { return calls(s, src, file, p.defs); }); once('words', function () { return words(s, src, file); }); once('bodies', function () { return bodies(s, file, p.calls); }); return p;
  };
  /* what stands between the commas: fn(from, to), until it says false */
  function parts(s, from, to, fn) { for (var p = from, i = from; i <= to; i++) { if (i < to && s.quoted[i]) continue; if (i < to && s.end[i] > i) { i = s.end[i]; continue; } if (i === to || s.code[i] === ',') { if (fn(p, i) === false) return; p = i + 1; } } }
  /* what a call writes down for its element, for js/locate.js: { kids (how many children), props: { name: { is (a word, a number, true: when it is just that) } }, more (there can be others too: a spread, Object.assign(…)) } */
  S.given = function (c) {
    var s = scan(c.src.slice(c.a, c.b + 1)), code = s.code, n = 0, out = { kids: 0, props: {}, more: false };
    parts(s, s.round.filter(function (o) { return s.end[o] === code.length - 1; })[0] + 1, code.length - 1, function (p, q) {
      while (p < q && code.charCodeAt(p) <= 32) p++; if (p === q || !n++) return; if (n > 2) { out.kids++; return; } if (/^(?:null|undefined)\s*$/.test(code.slice(p, q))) return;
      if (code[p] !== '{' || code.slice(s.end[p] + 1, q).trim()) { out.more = true; return; }
      parts(s, p + 1, s.end[p], function (p, q) {
        var x = code.slice(p, q).trim(), m = /^(?:'([^']+)'|"([^"]+)"|([\w$]+))\s*(?=:|\(|$)/.exec(x), v, w; if (!x) return; if (!m) { out.more = true; return; }
        v = x.slice(m[0].length).replace(/^:\s*/, ''); w = /^'((?:[^'\\]|\\[^])*)'$/.exec(v) || /^"((?:[^"\\]|\\[^])*)"$/.exec(v);
        out.props[m[1] || m[2] || m[3]] = w ? { is: plain(w[1]) } : /^(?:-?\d+(?:\.\d+)?|true|false|null)$/.test(v) ? { is: JSON.parse(v) } : {};
      });
    });
    return out;
  };
  function lines(code) { var l = [0], i; for (i = code.indexOf('\n'); i >= 0; i = code.indexOf('\n', i + 1)) l.push(i + 1); return l; }
  function calls(s, src, file, named) {
    var code = s.code, f = flatten(s), out = [], around = [], starts = lines(code), kin = new Map(), k = 0, d = 0;
    function flat(a, b) { return f.text.slice(f.at[a], f.at[b]); } out.flat = flat;
    s.round.map(function (o) { return { o: o, p: callee(s, o) }; }).filter(function (x) { return x.p >= 0; }).forEach(function (x) {
      var o = x.o, p = x.p, a = p, q, m, name = '()';
      if (letter(code.charCodeAt(p))) {   /* the names before it too: CS.h ; but in f(1).then( only then */
        for (;;) { for (q = a - 1; q >= 0 && code.charCodeAt(q) <= 32; q--); if (code[q] !== '.') break; for (q--; q >= 0 && code.charCodeAt(q) <= 32; q--); if (q < 0 || s.quoted[q] || !letter(code.charCodeAt(q))) { a = p; break; } a = begin(code, q); }
        name = flat(a, o);
      }
      else if (code[p] === ']') { a = s.prev[s.end[p]]; a = a >= 0 && letter(code.charCodeAt(a)) ? begin(code, a) : s.end[p]; name = flat(a, o); }
      m = /(?:^|[^\w$.])(new\s+)$/.exec(code.slice(Math.max(0, a - 12), a)); if (m) a -= m[1].length;
      while (k + 1 < starts.length && starts[k + 1] <= a) k++; for (var l = k; l && starts[l] > a; l--); while (d + 1 < named.length && named[d + 1].a <= a) d++;
      var c = { file: file, line: l + 1, from: a - starts[l] + 1, to: o - starts[l] + 1, a: a, b: s.end[o] || code.length - 1, name: name, in: named.length && named[d].a <= a ? named[d].name : '', part: [named.length && named[d].a <= a ? named[d].a : 0, named.length && named[d].a > a ? named[d].a : named[d + 1] ? named[d + 1].a : code.length], makes: /(?:^|\.)(?:h|createElement)$/.test(name) && !/^document\./.test(name), draws: '', cls: '', key: '', row: false, all: out, src: src }, n = 0, same;
      parts(s, o + 1, c.b, function (p, q) {
        if (!n++) { c.draws = c.makes || /^\s*['"]/.test(code.slice(p, p + 40)) ? flat(p, q) : ''; return c.makes; }
        for (; code.charCodeAt(p) <= 32; p++); if (code[p] === '{') parts(s, p + 1, s.end[p], function (p, q) { var m = /^\s*(className|key)\s*:/.exec(code.slice(p, p + 80)), v; if (m) { v = flat(p + m[0].length, q); if (m[1] === 'key') c.key = v; else c.cls = (/'\s*([^'\s]+)/.exec(v) || [])[1] || ''; } });
        return false;
      });
      while (around.length && around[around.length - 1].b < a) around.pop(); c.row = around.some(function (x) { return LIST.test(x.name); }); around.push(c);
      c.says = flat(a, c.b + 1); c.id = list([file, c.in, c.makes ? '' : name, c.draws, c.cls, c.key]); same = kin.get(c.id); if (!same) kin.set(c.id, same = []); same.push(c); c.kin = same; c.n = out.length; out.push(c);
    });
    return out;
  }
  function words(s, src, file) {
    var code = s.code, starts = lines(code), k = 0, l = []; s.said.forEach(function (x) {
      var t = fold(plain(src.slice(x[0], x[1]))), q = x[0] - 2, w; if (!/\p{L}/u.test(t)) return; while (k + 1 < starts.length && starts[k + 1] <= x[0]) k++;
      while (q >= 0 && code.charCodeAt(q) <= 32) q--; w = code[q] === ':' ? /(['"]?)([\w.$-]+)\1\s*$/.exec(code.slice(Math.max(0, q - 60), q)) : null; l.push({ file: file, line: k + 1, at: x[0], text: t, key: w ? w[2] : '' });
    }); return l;
  }
  function bodies(s, file, calls) {
    var code = s.code, out = []; function space(i, step) { while (code.charCodeAt(i) <= 32) i += step; return i; }
    s.round.forEach(function (o) {
      var r = space(s.end[o] + 1, 1), m; if (code[r] !== '{') return; m = /(?:([\w$.]+)\s*([:=])\s*)?(?:async\s+)?function\s*\*?\s*([\w$]*)\s*$/.exec(code.slice(Math.max(0, o - 120), o));
      if (m) out.push({ file: file, a: r, b: s.end[r], name: m[2] === '=' ? m[1] : m[2] ? '.' + m[1] : m[3], ends: [] });
    });
    /* a call that is all a return gives back: also behind a question (a ? b(…) : c(…)), an && or an ||, or in brackets of its own */
    calls.forEach(function (c) {
      var i = space(c.a - 1, -1), after = function (j) { return /[;}:)]/.test(code[space(j + 1, 1)] || ';'); }, w, f;
      if (!after(c.b) || !(/[?:(,]/.test(code[i]) || /&&|\|\|/.test(code.slice(i - 1, i + 1)) || /(?:^|[^\w$.])return$/.test(code.slice(Math.max(0, i - 6), i + 1)))) return;
      for (;;) {
        if (i < 0 || code[i] === ';' || code[i] === '[' || code[i] === '{') return; if (s.quoted[i]) { i--; continue; }
        if (code[i] === ')' || code[i] === ']' || code[i] === '}') { if (code[i] === '}' && !s.value[s.end[i]]) return; i = s.end[i] - 1; continue; }
        if (code[i] === '(') { if (callee(s, i) >= 0 || !after(s.end[i])) return; i--; continue; }
        if (!letter(code.charCodeAt(i))) { i--; continue; } w = begin(code, i); if (code.slice(w, i + 1) === 'return' && free(code, w)) break; i = w - 1;
      }
      f = out.filter(function (b) { return b.a < c.a && c.b <= b.b; }).pop(); if (f) f.ends.push(c);
    });
    return out;
  }
  function plain(s) { return s.indexOf('\\') < 0 ? s : s.replace(/\\(?:u\{([0-9a-fA-F]+)\}|u([0-9a-fA-F]{4})|x([0-9a-fA-F]{2})|([^]))/g, function (m, a, b, c, d) { var x = a || b || c; return x ? String.fromCodePoint(parseInt(x, 16)) : d === 'n' || d === 't' || d === 'r' ? ' ' : d === '\n' ? '' : d; }); }
  /* the call an error names by its line and column: every browser points somewhere between the first letter of its name and its bracket. null: none is there, and no neighbour is taken for it */
  S.at = function (calls, line, col) { return calls.filter(function (c) { return c.line === line && c.from <= col && col <= c.to; }).pop() || null; };

  /* ---- the code ---- */
  /* what a call says itself: without the elements inside it, which are others */
  function itself(c) {
    if (c.self !== undefined) return c.self; var l = [], p = c.a, i = c.n + 1, x; for (; i < c.all.length && (x = c.all[i]).a <= c.b; i++) if (x.makes && x.a >= p) { l.push(c.all.flat(p, x.a)); p = x.b + 1; }
    l.push(c.all.flat(p, c.b + 1)); return (c.self = l.join('\u0002'));
  }
  S.itself = itself;
  /* what stands around an element's line, not what that says: what it is in, the one before it and the one after it */
  S.beside = function (c) {
    var all = c.all; if (!all.beside) {
      var up = [], by = new Map(); all.beside = new Map(); all.forEach(function (x) { if (!x.makes) return; while (up.length && up[up.length - 1].b < x.a) up.pop(); var u = up[up.length - 1] || null, k = u || x.in, l = by.get(k); if (l) l.push(x); else by.set(k, [x]); up.push(x); all.beside.set(x, u); });
      by.forEach(function (l) { l.forEach(function (x, i) { var u = all.beside.get(x); all.beside.set(x, list([u ? u.id : '', l[i - 1] ? l[i - 1].id : '', l[i + 1] ? l[i + 1].id : ''])); }); });
    }
    return all.beside.get(c) || '';
  };
  /* a line among those of its kind in its file: { n (which one of those that say the same), all (the check of it) }. The element's own line with all it says. A line on the way with what it says itself, and only when there are
     several of its kind: else that may change without the element being another. Those that say the very same are known by their number, how many there are, and what stands around them: when one goes and another comes, the
     letters may lead to the wrong one, and the check shows it. Worked out once */
  function known(c, own) {
    var k = own ? 'own' : 'way', kin = c.kin, l, says; if (c[k]) return c[k]; says = own ? c.says : kin.length > 1 ? itself(c) : ''; l = kin.length > 1 ? kin.filter(function (x) { return (own ? x.says : itself(x)) === says; }) : kin;
    return (c[k] = { n: l.indexOf(c), all: S.hash(list([c.id, says, l.indexOf(c), l.length, l.length > 1 ? S.beside(c) : ''])) });
  }
  function mark(c, own) { var k = known(c, own); return k.mark === undefined ? (k.mark = under(list([c.id, k.n]), own ? OWN : STEP)) : k.mark; }
  /* the line that brings the text is part of it: the old text may still be there for another element when this line says something else */
  function sum(p, state, nth, piece, steps, word) {
    var x = S.brings(steps, word); return (under(list([p.app, p.at, nth, piece ? 1 : 0, word ? fold(word.text) : '', x ? (x.line ? 'l' : 'f') + x.i : ''].concat(steps.map(function (c, i) { return known(c, i === steps.length - 1).all; }))), SUM) + named(state)) % SUM;
  }
  /* d: { app, at, home (the page's own file, or nothing), state (its name, or nothing), nth (0: the first, or the only one), piece (true: a piece inside the element its lines make, whose own line can't be read),
     steps (calls, from the page inwards), word (S.said, or nothing), look (3 letters), branch (true: not the app's own), ver (an older version's id) } */
  S.make = function (d) {
    var nth = Math.min(d.nth || 0, S.MANY), w = d.word, was = d.home || '';
    var code = (d.ver ? 'dv' + S.cut(d.ver, 2) : d.branch ? 'db' : 'dm') + S.page(d.app, d.at) + write((((stateNo(d.state) * NTH + nth) * 2 + (d.piece ? 1 : 0)) * 2 + (w ? 1 : 0)) * SUM + sum(d, d.state, nth, d.piece, d.steps, w), 5)
      + d.steps.map(function (c, i) { var own = i === d.steps.length - 1, same = c.file === was; was = c.file; return write((same ? 0 : own ? OWN : STEP) + mark(c, own), own ? 3 : 2) + (same ? '' : S.cut(c.file, 1)) + (own ? S.cut(c.says, 2) : ''); }).join('')
      + (w ? S.word(w) : '') + d.look;
    return code + S.cut(code, 1);
  };
  /* → { kind ('m', 'b', 'v'), ver (its two letters), page, state, nth, piece, sum, steps: [{ n, file (its letter ; '': the same file as the one before, or the page's own), own, says }], word ('b1T' or ''), look }.
     null: that is no such code ; { typo: true }: it was one, but a letter is wrong or missing */
  S.read = function (code) {
    code = String(code).trim(); var m = /^d(?:([mb])|v([0-9A-Za-z]{2}))([0-9A-Za-z]{3})([0-9A-Za-z]{5})([0-9A-Za-z]*)([0-9A-Za-z]{3})[0-9A-Za-z]$/.exec(code), n = m ? number(m[4]) : 0, q = Math.floor(n / SUM), l = m ? m[5] : '', word, steps = [], x;
    if (!m) return null; if (S.cut(code.slice(0, -1), 1) !== code.slice(-1) || n >= STATES * NTH * 4 * SUM) return { typo: true };
    word = q % 2 ? l.slice(-3) : ''; if (word) l = l.slice(0, -3); if (q % 2 && word.length < 3) return { typo: true };
    while (l) {
      var own = l.length < 7, half = own ? OWN : STEP, len = own ? 3 : 2; if (l.length < 5) return { typo: true };
      x = number(l.slice(0, len)); var other = x >= half; if (steps.length === MOST) return null; steps.push({ n: x % half, file: other ? l[len] : '', own: own, says: own ? l.slice(-2) : '' }); if (own && l.length !== (other ? 6 : 5)) return { typo: true }; l = own ? '' : l.slice(other ? 3 : 2);
    }
    return { kind: m[1] || 'v', ver: m[2] || '', page: m[3], state: Math.floor(q / 4 / NTH), nth: Math.floor(q / 4) % NTH, piece: (q >> 1) % 2 === 1, sum: n % SUM, steps: steps, word: word, look: m[6] };
  };
  /* the letters of the files a code speaks of: only those have to be read, and the page's own */
  S.files = function (o) { return o.steps.map(function (x) { return x.file; }).concat(o.word ? o.word[0] : '').filter(function (x, i, l) { return x && l.indexOf(x) === i; }); };
  /* is a call the one a step means ; does the element's own line still say the same */
  S.fits = function (x, c) { return mark(c, x.own) === x.n; };
  S.says = function (x, c) { return S.cut(c.says, 2) === x.says; };
  /* what a code can mean on one page. p: { app, at, home, states (their names) } ; files: the parsed ones
     → [{ state, states (all that it can be, two names in a row of thousands), steps, word, sure, says }], what fits best first. sure: everything is as it was when the code was made (states empty: only that has another name by
     now, or is gone) ; says: at least its own line is. None: a line of the way isn't there any more */
  S.solve = function (o, p, files) {
    var ways = [{ l: [], n: 0 }], st = o.state ? p.states.filter(function (x) { return stateNo(x) === o.state; }) : [''], ws = o.word ? S.texts(o, files) : [null], out = [];
    function last(s) { return s.replace(/^.*\./, ''); }
    o.steps.forEach(function (x) {
      var next = [], at = new Map(); ways.forEach(function (w) {
        var up = w.l[w.l.length - 1], was = up ? up.file : p.home || '', fit = at.get(was);
        if (!fit) { fit = []; files.forEach(function (f) { if (x.file ? S.cut(f.file, 1) === x.file : f.file === was) f.calls.forEach(function (c) { if (S.fits(x, c)) fit.push(c); }); }); at.set(was, fit); }
        fit.forEach(function (c) { next.push({ l: w.l.concat([c]), n: w.n + (up && up.draws && last(up.draws) === last(c.in) ? 1 : 0) }); });   /* n: how often one line leads into the next, by drawing the very component the next one stands in */
      });
      ways = next.length > 4000 ? next.sort(function (a, b) { return b.n - a.n; }).slice(0, 4000) : next;
    });
    ways.forEach(function (w) {
      var l = w.l, i = l.length - 1; w.says = i >= 0 && S.says(o.steps[i], l[i]); if (i >= 0 && !w.says) return;
      ws.forEach(function (t) {
        var left = (o.sum - sum(p, '', o.nth, o.piece, l, t) + SUM) % SUM, is; if (o.state ? left >= NAMES || 1 + left % (STATES - 1) !== o.state : left) return;
        is = st.filter(function (s) { return named(s) === left; }); out.push({ state: is.length ? is[0] : null, states: is, steps: l, word: t, sure: true, says: true });
      });
    });
    if (out.length) return out.filter(function (r, i, l) { return r.state !== null || l.every(function (x) { return x.state === null; }); });
    return ways.map(function (w) { return { n: w.n + (w.says ? 100 : 0), state: st.length === 1 ? st[0] : null, states: st, steps: w.l, word: ws.length === 1 ? ws[0] : null, sure: false, says: w.says }; }).sort(function (a, b) { return b.n - a.n; });
  };
})();
