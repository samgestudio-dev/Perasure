/* PeraSure UI — Tune panel for prototypes (prototype only: production pages leave tune.js / tune.css out and use the defaults).
   Load in <head> after phone-fit.js, then describe the settings once:
     PSTune.setup({ key: 'perasure.<demo>.tune', settings: [
       { key: 'fit', label: 'Screen fit', options: [['cap', 'Capped zoom'], ['1', '1:1']], def: 'cap' },
       … ], note: 'One line on what the settings do.' });
   Values: PSTune.get('fit') (also window.PS_TUNE). The link wins over saved values (?fit=1); changing a setting saves it
   on this phone and reloads the page with it. (The progressive-blur setting was removed with tokens v2026.11.17: bars have no
   progressive blur any more — an old ?blur= in a link is ignored.)
   Open the panel with PSTune.open() — React pages use PS.TuneButton (layout.js); { button: true } adds a floating one.
   Groups (owner 2026-11-24: sorted, not one long list): an entry { heading: 'Title', note: '…', kind: 'scenario' | undefined, lock: true }
   starts a group; the settings after it belong to it. kind 'scenario': special cases, each a test of its own (shown apart, tinted);
   lock: the group is dimmed and marked as not used while any scenario is on. A setting may carry desc (a line under its label).
   Pages (owner 2026-12-16: picking the right mix of settings to see one state was too hard): with jump: { sections, latest } the panel opens
   on a Pages view — a search, Latest changes (at most 5) and every page by feature. A page with states opens its states first (owner 2026-12-16: pick the preset, then go — e.g. three
   coupons, one, none); a page without opens at once. A tap on a state sets everything it
   needs in one go (every setting back to its default, then the page's own; settings in groups without lock — Display — stay as they are)
   and opens it. sections: [{ name, en, pages: [{ id, name, en, q, page, tab, js, states: [{ name, en, q, js }] }] }] (the app passes Dev Mode's
   devmode/data/pages.js) · latest: [{ page: id, state: its en name (optional), date: 'YYYY-MM-DD', note }] (newest first).
   q: the settings (and any other link params); page: the screen to open (?page=); tab: a tab other than home opens as ?page=<tab>;
   js: run in the page once it has started — the page reads it with PSTune.takeRun(). Settings stay one tap away (Settings). */
(function () {
  var root = document.documentElement, cfg = null, T = {}, saved = {}, fromLink = [], keys = [], keep = [];
  function str(v) { return v == null ? '' : String(v); }
  function setup(c) {
    cfg = c; var q = new URLSearchParams(location.search);
    try { T = JSON.parse(localStorage.getItem(c.key) || '{}') || {}; } catch (e) { T = {}; }
    saved = JSON.parse(JSON.stringify(T));
    var list = c.settings.filter(function (s) { return s.key; }), g = null;
    keys = list.map(function (s) { return s.key; });
    keep = []; c.settings.forEach(function (s) { if (s.heading) g = s; else if (g && !g.lock && g.kind !== 'scenario') keep.push(s.key); });
    c.settings.forEach(function (s) { if (s.heading) s.kind = s.kind || null; });
    list.forEach(function (s) { if (q.has(s.key)) { T[s.key] = q.get(s.key); fromLink.push(s.key); } });
    window.PS_TUNE = {};
    list.forEach(function (s) {
      var v = T[s.key] != null ? T[s.key] : s.def, hit = s.options.filter(function (o) { return str(o[0]) === str(v); })[0];
      window.PS_TUNE[s.key] = hit ? hit[0] : s.def;
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  }
  function apply(patch) {
    Object.keys(patch).forEach(function (k) { saved[k] = patch[k]; });
    try { localStorage.setItem(cfg.key, JSON.stringify(saved)); } catch (e) {}
    var u = new URL(location.href); cfg.settings.forEach(function (s) { if (s.key) u.searchParams.delete(s.key); });
    location.replace(u.href);
  }
  /* jump: every setting back to its default and the page's own on top (Display kept), then the page, its params and what to run there */
  function jump(pg, st) {
    var next = {}; keep.forEach(function (k) { if (saved[k] != null) next[k] = saved[k]; });
    var u = new URL(location.href); u.search = '';
    new URLSearchParams((st && st.q) || pg.q || '').forEach(function (v, k) { if (keys.indexOf(k) >= 0) next[k] = v; else u.searchParams.set(k, v); });
    var at = pg.page || (pg.tab && pg.tab !== 'home' ? pg.tab : null); if (at) u.searchParams.set('page', at);
    var js = (st && st.js) || pg.js;
    try {
      localStorage.setItem(cfg.key, JSON.stringify(next));
      if (js) sessionStorage.setItem(cfg.key + '.run', js); else sessionStorage.removeItem(cfg.key + '.run');
      sessionStorage.setItem(cfg.key + '.at', pg.id + (st ? '|' + st.en : ''));
    } catch (e) {}
    location.replace(u.href);
  }
  function takeRun() { var js = null; try { js = sessionStorage.getItem(cfg.key + '.run'); sessionStorage.removeItem(cfg.key + '.run'); } catch (e) {} return js; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function short(d) { var m = /^\d{4}-(\d\d)-(\d\d)$/.exec(d || ''); return m ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[1] - 1] + ' ' + +m[2] : d || ''; }
  /* one row that opens a page or a state: its English name, the Chinese one in grey, a line under it (latest changes) */
  function row(pg, st, cls, sub) {
    var b = el('button', 'tj' + (cls ? ' ' + cls : '')); b.type = 'button';
    var t = el('span', 'tjt'); t.appendChild(el('span', 'tjn', st ? (cls === 'tj--new' ? pg.en + ' · ' : '') + st.en : pg.en));
    var zh = st ? st.name : pg.name; if (zh && zh !== (st ? st.en : pg.en)) t.appendChild(el('span', 'tjz', zh));
    b.appendChild(t); if (sub) b.appendChild(el('small', null, sub));
    var at = null; try { at = sessionStorage.getItem(cfg.key + '.at'); } catch (e) {}
    if (at === pg.id + (st ? '|' + st.en : '')) b.classList.add('is-at');
    b.setAttribute('data-find', [pg.en, pg.name, st && st.en, st && st.name].join(' ').toLowerCase());
    b.addEventListener('click', function () { jump(pg, st); });
    return b;
  }
  /* a page with states: its row opens the choice — what it opens with (Default) and each state, as chips; a chip opens it */
  function chip(pg, st, at) {
    var b = el('button', 'tc'); b.type = 'button';
    b.appendChild(el('span', null, st ? st.en : 'Default'));
    var zh = st ? st.name : '默认'; if (zh && zh !== (st ? st.en : '')) b.appendChild(el('small', null, zh));
    if (at === pg.id + (st ? '|' + st.en : '')) b.classList.add('on');
    b.setAttribute('data-find', st ? (st.en + ' ' + st.name).toLowerCase() : '');
    b.addEventListener('click', function () { jump(pg, st); });
    return b;
  }
  function pick(pg, at) {
    var box = el('div', 'tk'), hb = el('button', 'tj tj--has'); hb.type = 'button'; hb.setAttribute('aria-expanded', 'false');
    var t = el('span', 'tjt'); t.appendChild(el('span', 'tjn', pg.en)); if (pg.name && pg.name !== pg.en) t.appendChild(el('span', 'tjz', pg.name));
    hb.appendChild(t); hb.appendChild(el('small', null, (pg.states.length + 1) + ' states · pick one')); hb.appendChild(el('i', 'tgc'));
    var body = el('div', 'tkb'), inner = el('div', 'tki');
    inner.appendChild(chip(pg, null, at)); pg.states.forEach(function (st) { inner.appendChild(chip(pg, st, at)); });
    body.appendChild(inner); box.appendChild(hb); box.appendChild(body);
    function set(open) { box.classList.toggle('is-open', open); hb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    hb.addEventListener('click', function () { set(!box.classList.contains('is-open')); });
    if ((at || '').split('|')[0] === pg.id) { set(true); hb.classList.add('is-at'); }
    box.setAttribute('data-find', (pg.en + ' ' + pg.name).toLowerCase());
    return box;
  }
  function pagesView() {
    var J = cfg.jump, view = el('div', 'tv tv--pages'), byId = {};
    J.sections.forEach(function (sec) { sec.pages.forEach(function (pg) { byId[pg.id] = pg; }); });
    var find = el('input', 'tq'); find.type = 'search'; find.placeholder = 'Find a page or state'; find.setAttribute('aria-label', 'Find a page or state');
    view.appendChild(find);
    var news = (J.latest || []).slice(0, 5).map(function (x) {
      var pg = byId[x.page]; if (!pg) return null;
      var st = x.state ? (pg.states || []).filter(function (y) { return y.en === x.state; })[0] : null;
      return row(pg, st, 'tj--new', short(x.date) + (x.note ? ' · ' + x.note : ''));
    }).filter(Boolean);
    if (news.length) { var nb = el('section', 'tl'); nb.appendChild(el('div', 'tgh', 'Latest changes')); news.forEach(function (b) { nb.appendChild(b); }); view.appendChild(nb); }
    var atFull = ''; try { atFull = sessionStorage.getItem(cfg.key + '.at') || ''; } catch (e) {}
    var groups = J.sections.map(function (sec) {
      var box = el('section', 'tp is-shut'), hb = el('button', 'tgx'); hb.type = 'button'; hb.setAttribute('aria-expanded', 'false');
      var ht = el('span', 'tgh', sec.en); ht.appendChild(el('span', 'tpz', sec.name + ' · ' + sec.pages.reduce(function (n, pg) { return n + 1 + (pg.states || []).length; }, 0))); hb.appendChild(ht); hb.appendChild(el('i', 'tgc'));
      hb.addEventListener('click', function () { var shut = box.classList.toggle('is-shut'); hb.setAttribute('aria-expanded', shut ? 'false' : 'true'); });
      var body = el('div', 'tgb'), inner = el('div', 'tgi');
      sec.pages.forEach(function (pg) { inner.appendChild(pg.states && pg.states.length ? pick(pg, atFull) : row(pg, null, '')); });
      body.appendChild(inner); box.appendChild(hb); box.appendChild(body); view.appendChild(box);
      return box;
    });
    /* the section of the page on show starts open */
    var at = null; try { at = (sessionStorage.getItem(cfg.key + '.at') || '').split('|')[0]; } catch (e) {}
    J.sections.forEach(function (sec, i) { if (sec.pages.some(function (pg) { return pg.id === at; })) { groups[i].classList.remove('is-shut'); groups[i].firstChild.setAttribute('aria-expanded', 'true'); } });
    find.addEventListener('input', function () {
      var w = find.value.trim().toLowerCase();
      view.classList.toggle('is-find', !!w);
      groups.forEach(function (g) {
        var hit = 0;
        [].forEach.call(g.querySelectorAll('.tgi > .tj'), function (b) { var on = !w || b.getAttribute('data-find').indexOf(w) >= 0; b.hidden = !on; if (on) hit++; });
        /* a page with states: shown with all its states when its name matches, else with the states that match */
        [].forEach.call(g.querySelectorAll('.tk'), function (k) {
          var all = !w || k.getAttribute('data-find').indexOf(w) >= 0, n = 0;
          [].forEach.call(k.querySelectorAll('.tc'), function (c) { var on = all || c.getAttribute('data-find').indexOf(w) >= 0; c.hidden = !on; if (on) n++; });
          k.hidden = !!w && !n; k.classList.toggle('is-found', !!w && !!n); if (n) hit++;
        });
        g.hidden = !!w && !hit; g.classList.toggle('is-found', !!w && !!hit);
      });
    });
    return view;
  }
  var panel, catcher;
  function build() {
    catcher = document.createElement('div'); catcher.id = 'psTuneCatch';
    panel = document.createElement('div'); panel.id = 'psTune'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Tune');
    panel.innerHTML = '<div class="th"><b>Tune</b><button type="button" data-a="reset">Reset</button><button type="button" data-a="close">Close</button></div>';
    /* Pages | Settings (only with jump): the panel opens on the one used last this visit, Pages the first time */
    var vkey = cfg.key + '.view', vw = null; try { vw = sessionStorage.getItem(vkey); } catch (e) {}
    var setv = panel;
    if (cfg.jump) {
      var tabs = el('div', 'tt'); tabs.setAttribute('role', 'tablist');
      [['pages', 'Pages'], ['settings', 'Settings']].forEach(function (x) {
        var b = el('button', null, x[1]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('data-v', x[0]);
        b.addEventListener('click', function () { show(x[0]); try { sessionStorage.setItem(vkey, x[0]); } catch (e) {} }); tabs.appendChild(b);
      });
      panel.appendChild(tabs); panel.appendChild(pagesView());
      setv = el('div', 'tv tv--settings'); panel.appendChild(setv);
    }
    function show(v) { panel.setAttribute('data-view', v); [].forEach.call(panel.querySelectorAll('.tt button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-v') === v ? 'true' : 'false'); }); }
    if (cfg.jump) show(vw === 'settings' ? 'settings' : 'pages');
    /* a scenario is on when one of its settings is off its default */
    var kind = null, scen = false;
    cfg.settings.forEach(function (s) { if (s.heading) kind = s.kind; else if (kind === 'scenario' && str(window.PS_TUNE[s.key]) !== str(s.def)) scen = true; });
    var box = setv, gk = null;
    cfg.settings.forEach(function (s) {
      if (s.heading) {
        gk = s.kind;
        box = document.createElement('section'); box.className = 'tg' + (s.kind === 'scenario' ? ' tg--scen' : '') + (s.lock && scen ? ' is-locked' : '');
        if (s.kind === 'scenario') {
          /* special cases: a header that opens and closes the list (open while one is on, or as it was left this visit) */
          var key = cfg.key + '.scenOpen', was = null; try { was = sessionStorage.getItem(key); } catch (e) {}
          var open = scen || was === '1';
          if (!open) box.classList.add('is-shut');
          var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'tgx'; hb.setAttribute('aria-expanded', open ? 'true' : 'false');
          hb.innerHTML = '<span class="tgh"></span><i class="tgc" aria-hidden="true"></i>'; hb.firstChild.textContent = s.heading + (scen ? ' · 1 on' : '');
          var sec = box;
          hb.addEventListener('click', function () { var shut = sec.classList.toggle('is-shut'); hb.setAttribute('aria-expanded', shut ? 'false' : 'true'); try { sessionStorage.setItem(key, shut ? '0' : '1'); } catch (e) {} });
          box.appendChild(hb);
          var body = document.createElement('div'); body.className = 'tgb';
          var inner = document.createElement('div'); inner.className = 'tgi'; body.appendChild(inner);   /* one child, so the 0fr row can fold all of it */
          if (s.note) { var sn = document.createElement('div'); sn.className = 'tgn'; sn.textContent = s.note; inner.appendChild(sn); }
          var ul = document.createElement('ul'); ul.className = 'tsl'; inner.appendChild(ul);
          box.appendChild(body); setv.appendChild(box); box = ul; return;
        }
        var hd = document.createElement('div'); hd.className = 'tgh'; hd.textContent = s.heading; box.appendChild(hd);
        var nt = s.lock && scen ? 'Not used while a special case is on.' : s.note;
        if (nt) { var n = document.createElement('div'); n.className = 'tgn'; n.textContent = nt; box.appendChild(n); }
        setv.appendChild(box); return;
      }
      if (gk === 'scenario') {
        /* a special case: one list row — its name, ⓘ (the description in a bubble), and a switch (off = its default, on = the other option) */
        var on = str(window.PS_TUNE[s.key]) !== str(s.def), other = s.options.filter(function (o) { return str(o[0]) !== str(s.def); })[0];
        var li = document.createElement('li'); li.className = 'tsr';
        li.innerHTML = '<span class="tsn"></span><button type="button" class="tsi" aria-label="About this case">i</button><button type="button" class="tsw" role="switch"><i></i></button>';
        li.firstChild.textContent = s.label;
        var sw = li.lastChild; sw.setAttribute('aria-checked', on ? 'true' : 'false'); sw.setAttribute('aria-label', s.label);
        sw.addEventListener('click', function () { var x = {}; x[s.key] = on ? s.def : other[0]; apply(x); });
        if (s.desc) {
          var tip = document.createElement('div'); tip.className = 'tst'; tip.setAttribute('role', 'tooltip'); tip.textContent = s.desc; li.appendChild(tip);
          li.children[1].addEventListener('click', function () { var was = li.classList.contains('is-tip'); [].forEach.call(panel.querySelectorAll('.tsr.is-tip'), function (r) { r.classList.remove('is-tip'); }); if (!was) li.classList.add('is-tip'); });
        } else li.children[1].style.display = 'none';
        box.appendChild(li); return;
      }
      var row = document.createElement('div'); row.className = 'tr';
      row.innerHTML = '<span></span><div class="ts"></div>'; row.firstChild.textContent = s.label;
      if (s.desc) { var d = document.createElement('small'); d.textContent = s.desc; row.insertBefore(d, row.lastChild); }
      s.options.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1];
        if (str(window.PS_TUNE[s.key]) === str(o[0])) b.className = 'on';
        b.addEventListener('click', function () { var x = {}; x[s.key] = o[0]; apply(x); });
        row.lastChild.appendChild(b);
      });
      box.appendChild(row);
    });
    var note = document.createElement('div'); note.className = 'tn';
    note.textContent = (cfg.note ? cfg.note + ' ' : '') + 'Changing a setting reloads the page with it; values are kept on this phone.' +
      (fromLink.length ? ' Set by the link: ' + fromLink.join(', ') + '.' : '');
    setv.appendChild(note);
    catcher.addEventListener('click', close);
    panel.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'close') close();
      if (a === 'reset') { saved = {}; apply({}); }
    });
    document.body.appendChild(catcher); document.body.appendChild(panel);
    if (cfg.button) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ps-tune-btn ps-tune-btn--float'; b.textContent = 'Tune'; b.addEventListener('click', open); document.body.appendChild(b); }
  }
  function open() { if (panel) { panel.classList.add('on'); catcher.classList.add('on'); } }
  function close() { if (panel) { panel.classList.remove('on'); catcher.classList.remove('on'); } }
  window.PSTune = { setup: setup, open: open, close: close, takeRun: function () { return cfg ? takeRun() : null; }, get: function (k) { return window.PS_TUNE ? window.PS_TUNE[k] : undefined; } };
})();
