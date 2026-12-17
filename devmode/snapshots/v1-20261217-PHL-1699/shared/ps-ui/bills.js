/* PeraSure components — Bills (the bill manager tab, spec docs/superpowers/specs/2026-12-11-bills-planner-design.md).
   BillDot · BillsCalendar (the month, as Apple Calendar's month view) · BillRow (one payment) · BillsSummary (the month's totals).
   Dates are 'YYYY-MM-DD' strings; a month is { y, m } with m from 0. Gallery: shared/gallery-app.js → Bills. */
(function () {
  'use strict';
  var R = window.React, M = window.Motion, PS = window.PS, h = R.createElement, m = PS.m, MT = PS.MT;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];   /* Apple Calendar: one letter */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, mo, d) { return y + '-' + pad(mo + 1) + '-' + pad(d); }
  function idx(v) { return v.y * 12 + v.m; }

  /* BillDot: a platform's colour (1…5 from Bills' order, 'brand' for the PeraSure loan) · dot · size sm (the calendar's) | md (a row's) */
  PS.BillDot = function BillDot(p) {
    return h('span', { className: PS.cx('ps-bdot', 'ps-bdot--' + p.dot, p.size === 'sm' && 'ps-bdot--sm'), 'aria-hidden': true });
  };

  /* BillsCalendar: one month, as Apple Calendar's month view — the month and year with Today and ‹ ›, the weekday letters, the days in as many
     rows as the month needs (lines between rows). Today's number is green; the picked day sits on a circle (green on today, navy on any other).
     Under a day, up to three dots: one per platform with a payment that day, the PeraSure loan first. A sideways swipe or ‹ › changes the
     month; it stops at min and max (the first and the last payment's month) — when the month on show is outside them, it can still move back toward them.
     month { y, m } · marks { [day]: dot[] } · selected 'YYYY-MM-DD' · today 'YYYY-MM-DD' · min · max ({ y, m }) · onSelect(iso) · onMonth({ y, m }) */
  PS.BillsCalendar = function BillsCalendar(p) {
    var v = p.month, marks = p.marks || {}, t0 = p.min ? idx(p.min) : -Infinity, t1 = p.max ? idx(p.max) : Infinity, cur = idx(v);
    var td = (p.today || '').split('-'), tm = td.length === 3 ? { y: +td[0], m: +td[1] - 1 } : null;
    function go(dm) { var t = cur + dm; if ((dm < 0 && t < t0) || (dm > 0 && t > t1)) return; p.onMonth({ y: Math.floor(t / 12), m: t % 12 }); }   /* never further out, always back in */
    function today() { if (!tm) return; if (idx(tm) !== cur) p.onMonth(tm); p.onSelect(p.today); }
    var sw = R.useRef(null);
    function swipeStart(e) { sw.current = { x: e.clientX, y: e.clientY }; }
    function swipeEnd(e) { var o = sw.current; sw.current = null; if (!o) return; var dx = e.clientX - o.x, dy = e.clientY - o.y;
      if (Math.abs(dx) > PS.px(40) && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); }
    var first = new Date(v.y, v.m, 1).getDay(), days = new Date(v.y, v.m + 1, 0).getDate(), rows = Math.ceil((first + days) / 7), cells = [];
    for (var i = 0; i < rows * 7; i++) {
      var d = i - first + 1;
      if (d < 1 || d > days) { cells.push(h('span', { key: i, className: 'ps-bcal__day is-empty' })); continue; }
      var at = iso(v.y, v.m, d), on = at === p.selected, isToday = at === p.today, dots = marks[d] || [];
      cells.push(h('button', { key: i, type: 'button', 'aria-pressed': on, 'aria-label': MONTHS[v.m] + ' ' + d + (dots.length ? ', ' + dots.length + (dots.length === 1 ? ' bill' : ' bills') : ''),
        className: PS.cx('ps-bcal__day', on && 'is-on', isToday && 'is-today', (i % 7 === 0 || i % 7 === 6) && 'is-weekend'),
        onClick: (function (a) { return function () { p.onSelect(a); }; })(at) },
        h('span', { className: 'ps-bcal__num ps-t-body-md-em' }, d),
        h('span', { className: 'ps-bcal__dots' }, dots.slice(0, 3).map(function (dot, j) { return h(PS.BillDot, { key: j, dot: dot, size: 'sm' }); }))));
    }
    var atStart = cur <= t0, atEnd = cur >= t1;
    function arrow(dm, off, label) {
      return h(m.button, Object.assign({ type: 'button', className: 'ps-bcal__arrow', 'aria-label': label, disabled: off, onClick: function () { go(dm); } }, off ? null : PS.press(true)),
        h(PS.Icon, { name: 'chevron-right', size: 16, color: 'var(--fg-default)', style: dm < 0 ? { transform: 'scaleX(-1)' } : null }));
    }
    return h('div', { className: 'ps-bcal' },
      h('div', { className: 'ps-bcal__head' },
        h(PS.Swap, { k: cur, y: MT.Y.digit }, h('p', { className: 'ps-bcal__title ps-t-title-sm' }, MONTHS[v.m] + ' ' + v.y)),
        h('div', { className: 'ps-bcal__acts' },
          tm ? h(m.button, Object.assign({ type: 'button', className: 'ps-bcal__today ps-t-label-sm', onClick: today }, PS.press()), 'Today') : null,
          arrow(-1, atStart, 'Previous month'), arrow(1, atEnd, 'Next month'))),
      h('div', { className: 'ps-bcal__week ps-t-caption-xs' }, WEEK.map(function (w, j) { return h('span', { key: j }, w); })),
      h('div', { className: 'ps-bcal__body', onPointerDown: swipeStart, onPointerUp: swipeEnd, onPointerCancel: function () { sw.current = null; } },
        h(PS.Crossfade, { k: cur, className: 'ps-bcal__grid' }, cells)));
  };

  /* BillRow: one payment — the platform's dot and name, which payment it is ("2 of 4") or "Added by you" (typed in by hand), the amount and
     its status. A card shows its statement balance and its minimum on two lines; an unknown amount shows "Amount not set". Overdue is a red
     tag, due today a navy one, due within a week a grey one, later plain text; a paid one is greyed with a "Paid" tag. The PeraSure loan
     (pinned) has a Pay button while unpaid.
     platform · dot · period ('2 of 4' | null) · amount (₱ | null) · minimum (₱ | null) · status { key: paid | overdue | today | soon | later, label }
     · source upload | manual | perasure · pinned · onPay · onClick */
  var TONE = { overdue: 'negative', today: 'brand', soon: 'neutral', paid: 'neutral' };
  PS.BillRow = function BillRow(p) {
    var st = p.status || { key: 'later', label: '' }, paid = st.key === 'paid', meta = [];
    if (p.period) meta.push(p.period);
    if (p.source === 'manual') meta.push('Added by you');
    var money = function (n) { return n == null ? null : PS.money(n); };
    var amount = p.minimum != null
      ? h('span', { className: 'ps-brow__amts' },
          h('span', { className: 'ps-brow__amt ps-t-label-md' }, h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, 'Statement '), money(p.amount)),
          h('span', { className: 'ps-brow__min ps-t-caption-sm ps-c-secondary' }, 'Minimum ' + money(p.minimum)))
      : (p.amount == null ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, 'Amount not set') : h('span', { className: 'ps-brow__amt ps-t-label-md' }, money(p.amount)));
    var tag = TONE[st.key] ? h(PS.Tag, { tone: TONE[st.key] }, st.label) : h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, st.label);
    function key(e) { if ((e.key === 'Enter' || e.key === ' ') && p.onClick) { e.preventDefault(); p.onClick(); } }
    return h(m.div, Object.assign({ role: 'button', tabIndex: 0, className: PS.cx('ps-brow', paid && 'is-paid', p.pinned && 'is-pinned'), onClick: p.onClick, onKeyDown: key }, PS.press()),
      h(PS.BillDot, { dot: p.dot }),
      h('span', { className: 'ps-brow__main' },
        h('span', { className: 'ps-brow__name ps-t-label-md' }, p.platform),
        meta.length ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, meta.join(' · ')) : null),
      h('span', { className: 'ps-brow__side' }, amount, tag),
      p.pinned && !paid && p.onPay ? h(PS.Button, { size: 'sm', className: 'ps-brow__pay', onClick: function (e) { e.stopPropagation(); p.onPay(); } }, 'Pay') : null);
  };

  /* BillsSummary: the month's totals — "Due this month" and "Left to pay", a thin bar of what is paid, and a red "N overdue" when any payment is
     late (none: nothing). Unknown amounts are left out by BD.summary, never counted as 0. due · left · overdue */
  PS.BillsSummary = function BillsSummary(p) {
    var due = p.due || 0, left = Math.max(0, p.left || 0), done = due ? Math.min(1, (due - left) / due) : 0;
    return h('div', { className: 'ps-bsum' },
      h('div', { className: 'ps-bsum__nums' },
        h('div', { className: 'ps-bsum__stat' }, h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, 'Due this month'), h(PS.Amount, { value: due, num: 'xs' })),
        h('div', { className: 'ps-bsum__stat' }, h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, 'Left to pay'), h(PS.Amount, { value: left, num: 'xs' })),
        p.overdue > 0 ? h(PS.Tag, { tone: 'negative', className: 'ps-bsum__late' }, p.overdue + ' overdue') : null),
      h('div', { className: 'ps-bsum__bar', role: 'progressbar', 'aria-label': 'Paid this month', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(done * 100) },
        h('i', { style: { transform: 'scaleX(' + done + ')' } })));
  };

  /* BillsDay: a titled group of payments (a day under the calendar, or a date in the list) with lines between them; empty: the line shown when
     there is nothing (“Nothing due this day”). title · tone negative (the overdue group) · empty · children (PS.BillRow) */
  PS.BillsDay = function BillsDay(p) {
    var kids = R.Children.toArray(p.children).filter(Boolean);
    return h('section', { className: PS.cx('ps-bday', p.tone === 'negative' && 'ps-bday--negative') },
      p.title ? h('p', { className: 'ps-bday__title ps-t-section-xs' }, p.title) : null,
      kids.length ? h('div', { className: 'ps-bday__rows' }, kids) : h('p', { className: 'ps-bday__none ps-t-body-md' }, p.empty || 'Nothing due this day'));
  };

  /* BillsNudge: a white one-line card that leads to the bill tool or to Plus — an icon on a green tile, a title, a line under it, a chevron;
     with onClose a × to put it away (Home's Bills card for Express). icon · title · sub · onClick · onClose (optional) · closeLabel */
  PS.BillsNudge = function BillsNudge(p) {
    return h('div', { className: 'ps-bnudge' },
      h(m.button, Object.assign({ type: 'button', className: 'ps-bnudge__main', onClick: p.onClick }, PS.press()),
        h('span', { className: 'ps-bnudge__tile' }, h(PS.Icon, { name: p.icon || 'calendar', size: 20, color: 'var(--fg-success-strong)' })),
        h('span', { className: 'ps-bnudge__text' }, h('span', { className: 'ps-t-title-14' }, p.title), p.sub ? h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, p.sub) : null),
        p.onClose ? null : h(PS.Icon, { name: 'chevron-right', size: 16, color: 'tertiary' })),
      p.onClose ? h('button', { type: 'button', className: 'ps-bnudge__close', 'aria-label': p.closeLabel || 'Close', onClick: p.onClose }, h(PS.Icon, { name: 'close', size: 16, color: 'tertiary' })) : null);
  };
  /* ProductChoice: the one-time choice after sign-up (owner, 2026-12-17: version B of two, after Mobbin plan pickers). On top the moving
     welcome envelope (PS.WelcomeArt: this page is also the welcome; owner 2026-12-17), then a centred title and line that only ask which product, and say both are free
     to apply for: Plus just asks for one more file (owner). Then the Plus pitch's With Plus vs Express grid: Plus white and lifted with
     "Recommended" small, white on green, 8 px on the right of its name, Express grey; "Free to apply" under each name; the same four rows in the same order (limit · approval · time · files),
     the two buttons in its last row (Express: white, no border). A note and a text link for people who only want the bill tool under it. No amounts: nothing is promised.
     onExpress · onPlus · onBillsOnly · art (true; false = no picture) · title · sub (override the head) · note (the line under the grid; none = no line)
     artSize (px, 120) · rest (the envelope starts resting on its loop: coming back to the page)
     intro (the welcome intro, owner 2026-12-17, spec docs/superpowers/specs/2026-12-17-welcome-intro-design.md): only the envelope shows,
     320 px wide (at most 86% of the screen) at 45% of the screen's height, dropping onto the table and playing; it holds 0.3 s on the
     finished letter, then moves and shrinks into its place on the Smooth spring (PS.MT.SPRING, owner 2026-12-17); from 60% of the move
     the rest builds in: title and line, Plus, Express
     (0.06 s apart), the note and the link, each fading up 12 px over 0.4 s. A tap anywhere while it plays: finished letter, move at once.
     Not loaded within 1 s, or reduced motion: the page whole. onIntroDone(): when the page is whole (the top bar can come in) */
  var CHOICE_ROWS = [['trend-up', 'A higher limit', 'Our standard limit'], ['badge-check', 'A better chance of approval', 'Standard review'],
    ['clock', 'Checked by hand in 2\u2060\u2013\u206012 hours', 'Money in about 15 minutes'], ['bill', 'One more file: a credit card or loan app bill', 'No extra files']];
  function free() { return h('span', { className: 'ps-pchoice__free ps-t-label-sm' }, h(PS.Icon, { name: 'check', size: 12, color: 'var(--fg-success)' }), 'Free to apply'); }
  var INTRO_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  /* the welcome intro's steps (ms): the hold on the finished letter, when the rest starts (60% of the move: the Smooth spring is 60% of
     the way at ≈ 130 ms, 95% at ≈ 290 ms), each piece's delay from there (title and line · Plus · Express · note · link) and the moment
     the top bar can come in; the envelope full screen: 320 px wide, at most 86% of the screen (owner, 2026-12-17: bigger).
     slow: the shrink takes 0.75 s (owner, 2026-12-17) — the Smooth spring (rest ≈ 0.57 s) stretched 1.32×: the same curve, no bounce,
     95% of the way at ≈ 0.38 s, at rest at 0.75 s; the rest starts when it is 60% of the way (130 ms × 1.32) */
  var INTRO = { hold: 300, slow: 1.32, reveal: 170, rise: 400, at: [0, 100, 160, 260, 320], bar: 380, width: 320, widthMax: 0.86 };
  function useWelcomeIntro(on, cb) {
    var ph = R.useState(on ? 'full' : 'done'), root = R.useRef(null), fly = R.useRef(null), run = R.useRef({ state: on ? 'full' : 'done', timers: [], anims: [] });
    var r = run.current;
    function later(fn, ms) { r.timers.push(setTimeout(fn, ms)); }
    function stop() { r.timers.forEach(clearTimeout); r.timers = []; r.anims.forEach(function (a) { a.cancel(); }); r.anims = []; }
    function done() { if (cb.current.onIntroDone) cb.current.onIntroDone(); }
    function whole() {   /* the page whole, the envelope in its place */
      if (r.state === 'done') return;
      r.state = 'done'; stop();
      if (fly.current) fly.current.style.transform = '';
      if (r.api) { r.api.hold(false); }
      ph[1]('done'); done();
    }
    function reveal() {
      r.state = 'reveal'; ph[1]('reveal');
      var box = root.current, q = function (s) { return [].slice.call(box.querySelectorAll(s)); };
      var groups = [q(':scope > .ps-phead'), q('.ps-ppitch__c--plus, .ps-ppitch__cbg--plus'), q('.ps-ppitch__c--express, .ps-ppitch__cbg--express'),
        q(':scope > .ps-pchoice__note'), q(':scope > .ps-btn')];
      groups.forEach(function (els, i) {
        els.forEach(function (el) {
          if (el.animate) r.anims.push(el.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
            { duration: INTRO.rise, delay: INTRO.at[i], easing: INTRO_EASE, fill: 'backwards' }));
        });
      });
      later(done, INTRO.bar);
      later(function () { r.state = 'done'; r.anims = []; ph[1]('done'); }, INTRO.at[INTRO.at.length - 1] + INTRO.rise);
    }
    function move() {
      if (r.state !== 'full' && r.state !== 'hold') return;
      r.state = 'move'; stop();
      var el = fly.current, f = r.from, Mo = window.Motion;
      el.style.transform = '';
      if (Mo && Mo.animate) {   /* the Smooth spring (stretched past 378 px of travel, as every long move); scale settles to a hair */
        var sp = PS.MT.stretch(378 * INTRO.slow, null, INTRO.slow);   /* = Smooth spring × INTRO.slow (stretch's own rule: stiffness ÷ k², damping ÷ k) */
        var a = Mo.animate(el, { x: [f.x, 0], y: [f.y, 0], scale: [f.s, 1] },
          { x: sp, y: sp, scale: Object.assign({}, sp, { restDelta: 0.001, restSpeed: 0.01 }) });
        r.anims.push({ cancel: function () { a.stop(); } });
        a.then(function () { if (r.api && r.state !== 'gone') r.api.hold(false); });   /* the loop starts once it has landed */
      } else if (r.api) r.api.hold(false);
      later(reveal, INTRO.reveal);
    }
    /* loaded after the page went whole (a tap, or the 1 s fallback): the letter is already finished, resting on its loop */
    r.onReady = function (api) { r.api = api; if (r.state === 'full') api.hold(true); else api.finishIntro(); };
    r.onIntroEnd = function () { if (r.state !== 'full') return; r.state = 'hold'; later(move, r.skipped ? 0 : INTRO.hold); };
    R.useLayoutEffect(function () {
      if (!on) return;
      if (PS.reduce) { whole(); return; }
      var el = fly.current, scr = root.current.closest('.ps-screen');
      var sr = scr ? scr.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight }, ar = el.getBoundingClientRect();
      var s = Math.min(INTRO.width, sr.width * INTRO.widthMax) / ar.width;
      r.from = { x: sr.left + sr.width / 2 - (ar.left + ar.width / 2), y: sr.top + sr.height * 0.45 - (ar.top + ar.height / 2), s: s };
      el.style.transform = 'translate(' + r.from.x + 'px, ' + r.from.y + 'px) scale(' + s + ')';
      later(function () { if (!r.api) whole(); }, 1000);   /* not loaded within 1 s: the page whole */
      function tap() {   /* a tap anywhere while it plays: the finished letter, then into place at once */
        if (r.state === 'hold') { r.skipped = true; move(); }
        else if (r.state === 'full') { if (!r.api) whole(); else { r.skipped = true; r.api.finishIntro(); } }
      }
      document.addEventListener('pointerdown', tap, true);
      return function () { document.removeEventListener('pointerdown', tap, true); stop(); r.state = 'gone'; };
    }, []);
    return { phase: ph[0], root: root, fly: fly, onReady: function (api) { r.onReady(api); }, onIntroEnd: function () { r.onIntroEnd(); } };
  }
  PS.ProductChoice = function ProductChoice(p) {
    var cb = R.useRef(p); cb.current = p;
    var w = useWelcomeIntro(!!p.intro, cb), on = w.phase !== 'done';
    var art = p.art === false ? null : h('div', { className: 'ps-pchoice__art' }, h('span', { className: 'ps-pchoice__fly', ref: w.fly },
      h(PS.WelcomeArt, { size: p.artSize, drop: p.intro ? 'table' : undefined, from: p.rest && !p.intro ? 'loop' : undefined,
        onReady: p.intro ? w.onReady : undefined, onIntroEnd: p.intro ? w.onIntroEnd : undefined })));
    return h('div', { className: PS.cx('ps-pchoice', w.phase === 'full' || w.phase === 'move' ? 'ps-pchoice--intro' : null), ref: w.root, 'aria-busy': on || undefined },
      art,
      h(PS.PageHead, { center: true, title: p.title || 'How do you want to start?',
        body: p.sub || 'Both are free to apply for. Plus asks for one more file: a credit card or loan app bill.' }),
      plusCompare({ plus: h('span', { className: 'ps-t-title-sm' }, 'Plus'), plusTag: 'Recommended', plusSub: free(), expressSub: free(), rows: CHOICE_ROWS,
        foot: [h(PS.Button, { key: 'p', block: true, size: 'sm', className: 'ps-ppitch__cta', onClick: p.onPlus }, 'Choose Plus'),
          h(PS.Button, { key: 'e', block: true, size: 'sm', variant: 'plain', onClick: p.onExpress }, 'Choose Express')] }),
      p.note ? h('p', { className: 'ps-pchoice__note ps-t-caption-sm' }, p.note) : null,
      h(PS.Button, { variant: 'text', block: true, onClick: p.onBillsOnly }, 'Only track my bills'));
  };

  /* ReviewSteps: where something we check by hand stands — three steps down a line: Sent, In review (with how long it takes), done. A done
     step has a tick, the current one a ring, the next ones a grey dot; sent back: the review step turns red with why (note).
     step 'sent' | 'review' | 'done' | 'back' (or 0 · 1 · 2) · note (why it was sent back) · items [{ title, sub }] (default: a bill's —
     Sent · In review, usually within 2⁠–⁠12 hours · On your calendar) */
  var STEPS = [{ title: 'Sent', sub: 'We’ve got your files' }, { title: 'In review', sub: 'Usually within 2⁠–⁠12 hours' }, { title: 'On your calendar', sub: 'We’ll let you know in the app and by SMS' }];
  var AT = { sent: 0, review: 1, done: 2, back: 1 };
  PS.ReviewSteps = function ReviewSteps(p) {
    var items = p.items || STEPS, back = p.step === 'back', at = p.step == null ? 1 : typeof p.step === 'string' ? AT[p.step] : p.step;
    return h('ol', { className: 'ps-rsteps' }, items.map(function (it, i) {
      var st = back && i === at ? 'back' : i < at || at >= items.length - 1 && i === at ? 'done' : i === at ? 'now' : 'next';
      var sub = st === 'back' ? p.note || 'We couldn’t use these files' : it.sub;
      return h('li', { key: i, className: 'ps-rsteps__step is-' + st, 'aria-current': st === 'now' || st === 'back' ? 'step' : undefined },
        h('span', { className: 'ps-rsteps__mark', 'aria-hidden': true }, st === 'done' ? h(PS.Icon, { name: 'check', size: 8, color: 'inverse' }) : st === 'back' ? h(PS.Icon, { name: 'close', size: 8, color: 'inverse' }) : null),
        h('span', { className: 'ps-rsteps__text' }, h('span', { className: 'ps-t-label-md' }, st === 'back' ? 'Sent back' : it.title), sub ? h('span', { className: 'ps-t-caption-sm ' + (st === 'back' ? 'ps-rsteps__why' : 'ps-c-tertiary') }, sub) : null));
    }));
  };
  /* BillsInReview: the Bills tab while every bill someone sent is still with us and nothing is on the calendar yet (a Plus application with its
     bills, or bills uploaded before anything was added): a white card — a clock on a tile, what is happening and how long it takes, then one
     row per sent bill (what it is, how many files, an "In review" tag), lines between them, and what happens once they're checked.
     items [{ id, kind, files }] · title · sub (overrides) */
  PS.BillsInReview = function BillsInReview(p) {
    var items = p.items || [];
    return h('section', { className: 'ps-breview', 'aria-label': p.title || 'Bills in review' },
      h('div', { className: 'ps-breview__head' },
        h('span', { className: 'ps-breview__tile' }, h(PS.Icon, { name: 'history', size: 20, color: 'primary' })),
        h('span', { className: 'ps-breview__text' },
          h('span', { className: 'ps-t-title-14' }, p.title || 'We\u2019re checking your bills'),
          h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, p.sub || 'Usually within 2\u2060\u2013\u206012 hours'))),
      items.length ? h('ul', { className: 'ps-breview__rows' }, items.map(function (x) {
        var n = x.files || 1;
        return h('li', { key: x.id, className: 'ps-breview__row' },
          h('span', { className: 'ps-breview__icon' }, h(PS.Icon, { name: 'receipt', size: 16, color: 'secondary' })),
          h('span', { className: 'ps-breview__text' }, h('span', { className: 'ps-t-label-md' }, x.kind), h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, n + (n === 1 ? ' file' : ' files'))),
          h(PS.Tag, { tone: 'neutral' }, 'In review'));
      })) : null,
      h('p', { className: 'ps-breview__foot ps-t-caption-sm ps-c-secondary' }, 'Once they\u2019re checked, their due dates go on your calendar and we\u2019ll remind you before each one.'));
  };
  /* PlusBadge: the small "Plus" mark next to a name or the logo, once we've checked someone's bills · size sm | md */
  PS.PlusBadge = function PlusBadge(p) { return h('span', { className: PS.cx('ps-plusbadge', 'ps-plusbadge--' + (p.size || 'sm'), p.size === 'md' ? 'ps-t-label-sm' : 'ps-t-label-xs') }, 'Plus'); };

  /* PlusPitch: the Bills tab of an Express user who hasn't added a bill — the case for moving up to Plus (owner, 2026-12-14; spec
     docs/superpowers/specs/2026-12-14-express-plus-pitch-design.md; layout after the owner's reference, a "My Benefits" page). A navy hero
     card (the credit card's ground and glow) with the moving picture (PlusArt below) and a breathing glow, the two things
     Plus gives (no laurels: owner, 2026-12-14) and how long the check takes; With Plus (white, in front) beside Express (grey, behind); About Plus; the
     two ways in again at the end (not pinned: the tab bar is there). No amounts: nothing is promised (tone of voice). onUpload · onManual */
  /* the four icons are one set (owner 2026-12-15: a rising curve for the limit, meanings that fit, one size and weight): 24 grid,
     2 px round strokes — trend-up, badge-check (approval), bill, calendar-line (the design system's calendar, redrawn at that weight) */
  var PITCH_ROWS = [['trend-up', 'A higher limit', 'Our standard limit'], ['badge-check', 'A better chance of approval', 'Standard review'],
    ['bill', 'One credit card or loan app bill', 'Nothing to upload'], ['calendar-line', 'Your bills on one calendar', 'Add bills yourself']];
  var PITCH_ABOUT = [['clock', 'How we check', 'We check your bill by hand, usually within 2⁠–⁠12 hours. You can keep borrowing on Express while you wait.'],
    ['receipt', 'What to upload', 'A recent credit card statement or loan app bill that shows its due date.'],
    ['info', 'If we can’t use it', 'We’ll tell you why. You can upload another bill, or stay on Express.']];
  /* PlusArt: the hero's moving picture (owner, 2026-12-14): the coupon GSAP (animations/coupon-amount) with its options paper (the bill
     paper of doc-verify in place of the ticket) and glyph 'arrow' (an up arrow on the coin in place of the ₱) — the paper comes in as in
     doc-verify (grows from its foot, its corner folds down, its lines grow in; owner 2026-12-15), the coin pops on turning; then it floats and the coin turns with a hop — and sparkles behind it (owner 2026-12-15: they come in one by one,
     never at a fixed pace or count): they fade in, in a shuffled order at uneven gaps, as the paper grows; then each shimmers for a while
     and now and then fades out and back in a little later, somewhere else (owner: more random places; never a sudden pop), so how many show and where
     keeps changing (never fewer than four). Every pace and place is drawn at random. Reduced motion: the resting frame, every sparkle shown, still. */
  var STARS = [[14, 30, 9, '#C9B6FF'], [106, 18, 6, '#A6DFDB'], [12, 94, 6, '#AAFF00'], [116, 44, 4.5, '#FF9DDE'],
    [42, 10, 3, '#AAFF00', 1], [112, 66, 3, '#FF9DDE', 1], [62, 114, 2.5, '#C9B6FF', 1], [4, 62, 2.5, '#A6DFDB', 1],
    [76, 4, 2.5, '#C9B6FF', 1], [30, 116, 3, '#A6DFDB', 1]];
  /* the sparkles' life (Web Animations, a fresh random pace every time) */
  function runStars(svg) {
    var stars = [].slice.call(svg.querySelectorAll('.ps-ppitch__star')), timers = [], shown = 0, dead = false;
    if (PS.reduce || !stars.length || !stars[0].animate) { stars.forEach(function (el) { el.style.opacity = 1; }); return function () {}; }
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var later = function (fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); };
    /* where a star comes on: anywhere in the art's box, clear of the paper and the coin and a little apart from the stars showing
       (owner 2026-12-15: more random places) — art units, the box is 120 */
    var spots = stars.map(function () { return null; });
    function place(el) {
      var i = stars.indexOf(el), g = el.parentNode, r = +g.getAttribute('data-r'), best = null;
      for (var n = 0; n < 40 && !best; n++) {
        var x = rnd(r + 2, 118 - r), y = rnd(r + 2, 118 - r);
        if (Math.pow((x - 56) / 36, 2) + Math.pow((y - 56) / 40, 2) < 1) continue;     /* the paper */
        if (Math.hypot(x - 88, y - 80) < 30 + r) continue;                               /* the coin */
        if (spots.some(function (p, j) { return p && j !== i && Math.hypot(p[0] - x, p[1] - y) < 16; })) continue;
        best = [x, y];
      }
      if (!best) return;   /* no room this time: it comes back where it was */
      spots[i] = best;
      g.setAttribute('transform', 'translate(' + best[0].toFixed(1) + ' ' + best[1].toFixed(1) + ')');
    }
    var play = function (el, frames, o) { var a = el.animate(frames, Object.assign({ fill: 'forwards' }, o)); return a; };
    /* no popping (owner 2026-12-15): a star only ever fades — in slowly, a soft shimmer, out slowly, then in again elsewhere */
    var soft = 'cubic-bezier(0.37, 0, 0.63, 1)';
    function fadeIn(el) {
      shown++;
      place(el);
      play(el, [{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'scale(1)' }], { duration: rnd(900, 1800), easing: soft })
        .onfinish = function () { if (!dead) shimmer(el); };
    }
    function shimmer(el) {   /* dims a little and back, an even number of times so it ends bright */
      play(el, [{ opacity: 1, transform: 'scale(1)' }, { opacity: rnd(0.5, 0.8), transform: 'scale(' + rnd(0.85, 0.95) + ')' }],
        { duration: rnd(1200, 2400), iterations: 2, direction: 'alternate', easing: soft })
        .onfinish = function () {
          if (dead) return;
          if (shown > 4 && Math.random() < 0.55) fadeOut(el); else shimmer(el);
        };
    }
    function fadeOut(el) {
      shown--;
      spots[stars.indexOf(el)] = null;
      play(el, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.85)' }], { duration: rnd(900, 1800), easing: soft })
        .onfinish = function () { later(function () { fadeIn(el); }, rnd(300, 1800)); };
    }
    /* first entrance: shuffled order, uneven gaps, starting as the paper grows */
    var order = stars.slice().sort(function () { return Math.random() - 0.5; }), t = rnd(250, 400);
    order.forEach(function (el) { later(function () { fadeIn(el); }, t); t += rnd(120, 400); });
    return function () { dead = true; timers.forEach(clearTimeout); stars.forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); }); };
  }
  function PlusArt() {
    var mount = R.useRef(null), sky = R.useRef(null);
    R.useEffect(function () { return sky.current ? runStars(sky.current) : undefined; }, []);
    R.useEffect(function () {
      var dead = false, api = null;
      PS.loadGsapModule(PS.root + 'animations/coupon-amount/gsap/coupon-amount.js').then(function (mod) {
        if (dead || !mount.current) return;
        api = mod.createCouponAmount(mount.current, { autoplay: !PS.reduce, paper: true, glyph: 'arrow' });
      }, function () {});
      return function () { dead = true; if (api) api.destroy(); };
    }, []);
    return h('span', { className: 'ps-ppitch__art', 'aria-hidden': true },
      h('svg', { className: 'ps-ppitch__stars', viewBox: '0 0 120 120', ref: sky }, STARS.map(function (x, i) {
        var r = x[2];   /* each star is drawn at 0,0; its group carries where it is (runStars moves it each time it comes back) */
        return h('g', { key: i, transform: 'translate(' + x[0] + ' ' + x[1] + ')', 'data-r': r },
          x[4] ? h('circle', { className: 'ps-ppitch__star', r: r, fill: x[3] })
            : h('path', { className: 'ps-ppitch__star', fill: x[3], d: 'M0 ' + -r + 'Q0 0 ' + r + ' 0Q0 0 0 ' + r + 'Q0 0 ' + -r + ' 0Q0 0 0 ' + -r + 'Z' }));
      })),
      h('span', { className: 'ps-ppitch__stage' }, h('span', { className: 'ps-ppitch__coupon', ref: mount })));
  }
  /* WelcomeArt: the welcome envelope (owner, 2026-12-17; animations/welcome-choice): a navy envelope sealed with gold wax (the PeraSure
     mark pressed in) drops in; its flap bows as it is drawn out from under the seal and turns open on its hinge in
     one motion, showing the cream letter inside, which slides up partway; "Welcome" is written with a pen in a script (Great Vibes) and a gold rule grows, a few gold stars come in;
     then a calm 8 s loop: the letter floats, one fine glint crosses the seal. The picture on the product choice after sign-up, which is also the welcome.
     Reduced motion: the resting frame. size (px, default 120) · drop ('table': the longer drop of the full-screen welcome) ·
     from ('loop': starts resting on its loop) · onReady(api) (the module's controls, once loaded) · onIntroEnd() (the letter is finished) */
  var WELCOME_SRC = 'animations/welcome-choice/gsap/welcome-choice.js';
  PS.WelcomeArt = function WelcomeArt(p) {
    var mount = R.useRef(null), size = p.size || 120, cb = R.useRef(p); cb.current = p;
    R.useEffect(function () {
      var dead = false, api = null;
      PS.loadGsapModule(PS.root + WELCOME_SRC).then(function (mod) {
        if (dead || !mount.current) return;
        api = mod.createWelcomeChoice(mount.current, { autoplay: !PS.reduce, drop: p.drop, from: p.from,
          onIntroEnd: function () { if (cb.current.onIntroEnd) cb.current.onIntroEnd(); } });
        if (cb.current.onReady) cb.current.onReady(api);
      }, function () {});
      return function () { dead = true; if (api) api.destroy(); };
    }, []);
    return h('span', { className: 'ps-welcome-art', 'aria-hidden': true, ref: mount, style: { width: PS.rem(size), height: PS.rem(size) } });
  };
  /* start loading the envelope early (the code page, before the welcome intro), so it is there within the intro's 1 s */
  PS.WelcomeArt.preload = function () { PS.loadGsapModule(PS.root + WELCOME_SRC).then(null, function () {}); };
  /* the card's rising specks (owner, 2026-12-14: particles rise from the card's foot and fade, not too strong):
     [left %, size px, seconds to rise, delay s, sideways drift px, green] — each loops on its own beat */
  var MOTES = [[8, 3, 6.2, 0.6, 6], [17, 2, 5.4, 2.8, -4, 1], [27, 3, 7.0, 1.4, 5], [36, 2, 5.8, 4.1, -6], [46, 4, 6.6, 0.9, 4, 1],
    [55, 2, 5.2, 3.3, -5], [64, 3, 6.8, 2.0, 6], [73, 2, 5.6, 4.8, -4, 1], [82, 3, 6.4, 1.1, 5], [91, 2, 5.9, 3.7, -6]];
  /* the specks rising in a Plus hero (PlusPitch, ProductChoice) */
  function plusMotes() {
    return h('span', { className: 'ps-ppitch__motes', 'aria-hidden': true }, MOTES.map(function (x, i) {
      return h('span', { key: i, className: 'ps-ppitch__mote' + (x[5] ? ' ps-ppitch__mote--green' : ''),
        style: { left: x[0] + '%', width: PS.rem(x[1]), height: PS.rem(x[1]), animationDuration: x[2] + 's', animationDelay: x[3] + 's', '--ps-mote-x': PS.rem(x[4]) } });
    }));
  }
  function sparkle() { return h('svg', { className: 'ps-ppitch__spark', viewBox: '0 0 12 12', 'aria-hidden': true }, h('path', { d: 'M6 0Q6 6 12 6Q6 6 6 12Q6 6 0 6Q6 6 6 0Z' })); }
  /* step 'apply' (an Express user who hasn't finished the application, owner 2026-12-14): the way in is Upgrade to Plus, which
     carries on with the application and asks for the bill at its end; no Add one by hand. Default 'upload' (application done).
     onUpgrade (step 'apply') */
  /* plusCompare: With Plus vs Express (owner 2026-12-15: more refined, then fewer lines and more ornament): one grid, so each Plus line sits
     level with its Express line; one rule under each side's name; Plus is a white card lifted out of a grey tray that Express sits on, with
     a green wash in its top corner, a green edge fading down, two still sparkles by its name and its icons on green rounds. Used by
     PlusPitch and ProductChoice (layout 'compare'). plus (the Plus side's title) · plusSub · plusTag · expressSub ·
     rows [[icon, Plus line, Express line]] · foot [Plus cell, Express cell] (a last row, e.g. the two buttons) */
  function plusCompare(o) {
    var rows = o.rows, n = rows.length + (o.foot ? 1 : 0);
    var cells = [h('span', { key: 'bp', className: 'ps-ppitch__cbg ps-ppitch__cbg--plus', 'aria-hidden': true }),
      h('span', { key: 'be', className: 'ps-ppitch__cbg ps-ppitch__cbg--express', 'aria-hidden': true }),
      h('div', { key: 'hp', className: 'ps-ppitch__chead ps-ppitch__c--plus' },
        h('span', { className: 'ps-ppitch__ctitle' },
          o.plusTag ? h('span', { className: 'ps-pchoice__cname' }, o.plus, h('span', { className: 'ps-pchoice__ctag' }, o.plusTag)) : o.plus,   /* the tag 8 px after the name */
          h('span', { className: 'ps-ppitch__csparks', 'aria-hidden': true }, sparkle(), sparkle())),
        o.plusSub ? h('span', { className: 'ps-t-caption-xs ps-ppitch__csub' }, o.plusSub) : null),
      h('div', { key: 'he', className: 'ps-ppitch__chead ps-ppitch__c--express' },
        h('span', { className: 'ps-ppitch__ctitle' }, h('span', { className: 'ps-t-label-md' }, 'Express')),
        o.expressSub ? h('span', { className: 'ps-t-caption-xs ps-ppitch__csub' }, o.expressSub) : null)];
    rows.forEach(function (r, i) {
      [true, false].forEach(function (plus) {
        cells.push(h('div', { key: r[0] + plus, style: { gridRow: i + 2 },
          className: PS.cx('ps-ppitch__cell', plus ? 'ps-ppitch__c--plus' : 'ps-ppitch__c--express', !o.foot && i === rows.length - 1 && 'is-last') },
          h('span', { className: 'ps-ppitch__chip' }, h(PS.Icon, { name: r[0], size: 16, color: plus ? 'primary' : 'tertiary' })),
          h('span', { className: plus ? 'ps-t-label-sm' : 'ps-t-caption-sm' }, plus ? r[1] : r[2])));
      });
    });
    if (o.foot) o.foot.forEach(function (node, k) {
      cells.push(h('div', { key: 'f' + k, style: { gridRow: n + 1 }, className: PS.cx('ps-ppitch__cell ps-ppitch__cfoot is-last', k ? 'ps-ppitch__c--express' : 'ps-ppitch__c--plus') }, node));
    });
    return h('div', { className: 'ps-ppitch__compare', style: { gridTemplateRows: 'repeat(' + (n + 1) + ', auto)' } }, cells);
  }
  PS.PlusPitch = function PlusPitch(p) {
    var apply = p.step === 'apply', go = apply ? p.onUpgrade : p.onUpload, cta = apply ? 'Upgrade to Plus' : 'Upload a bill';
    return h('div', { className: 'ps-ppitch' },
      h('div', { className: 'ps-credit ps-ppitch__hero' },
        h('img', { className: 'ps-credit__glow ps-ppitch__glow', src: PS.asset('art/card-glow.svg'), alt: '' }),   /* it breathes */
        plusMotes(),   /* specks rise from the foot and fade */
        h('div', { className: 'ps-ppitch__top' },
          h('div', { className: 'ps-ppitch__intro' },
            h('p', { className: 'ps-t-title-md' }, 'Move up to Plus'),
            h('p', { className: 'ps-t-caption-sm ps-ppitch__sub' }, apply ? 'Finish applying, then add one card or loan app bill.' : 'Add one card or loan app bill, and your limit can go higher.')),   /* two lines at most, in both states (owner 2026-12-15): the perks, the time note and About Plus say the rest */
          h(PlusArt)),
        h('div', { className: 'ps-ppitch__perks' },
          h('div', { className: 'ps-ppitch__perk' }, h('span', { className: 'ps-t-title-sm' }, 'Higher limit'), h('span', { className: 'ps-t-caption-xs ps-ppitch__sub' }, 'Once it’s checked')),
          h('span', { className: 'ps-ppitch__rule', 'aria-hidden': true }),
          h('div', { className: 'ps-ppitch__perk' }, h('span', { className: 'ps-t-title-sm' }, 'Better chance'), h('span', { className: 'ps-t-caption-xs ps-ppitch__sub' }, 'Of approval'))),
        h(PS.Button, { block: true, className: 'ps-ppitch__cta', onClick: go }, cta),   /* a beam of light runs round its edge */
        h('p', { className: 'ps-ppitch__note ps-t-label-sm' }, sparkle(), 'Usually checked in 2⁠–⁠12 hours', sparkle())),   /* under the button (owner) */
      plusCompare({ plus: [h('span', { key: 'w', className: 'ps-t-label-md' }, 'With'), h(PS.PlusBadge, { key: 'b', size: 'md' })], plusSub: 'Once your bill’s checked',
        expressSub: 'What you have now', rows: PITCH_ROWS }),
      h('div', { className: 'ps-ppitch__about' },
        h(PS.SectionLabel, null, 'ABOUT PLUS'),
        h(PS.Card, { className: 'ps-ppitch__aboutcard' }, PITCH_ABOUT.map(function (a) {
          return h('div', { key: a[0], className: 'ps-ppitch__item' },
            h('span', { className: 'ps-ppitch__iicon' }, h(PS.Icon, { name: a[0], size: 20, color: 'primary' })),
            h('span', { className: 'ps-ppitch__itext' }, h('span', { className: 'ps-t-label-md' }, a[1]), h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, a[2])));
        }))),
      h('div', { className: 'ps-ppitch__acts' }, h(PS.Button, { block: true, onClick: go }, cta),
        apply ? null : h(PS.Button, { block: true, variant: 'text', onClick: p.onManual }, 'Add one by hand')));
  };

  /* PlusSkip: the card sheet that asks before someone skips the Plus bill at the end of the application (owner, 2026-12-14) — what they
     won't get without it, that they can add one later, and the two answers. Put the sheet in className 'ps-confirm'.
     onAdd (stay and add a bill) · onSkip (send the application with Express) · onClose */
  var SKIP_LOSE = [['arrow-up', 'A higher limit, once we’ve checked your bill'], ['check-circle-filled', 'A better chance of approval'],
    ['calendar', 'Your bills on one calendar, with reminders']];
  PS.PlusSkip = function PlusSkip(p) {
    return h(R.Fragment, null,
      h('div', { className: 'ps-confirm__text' }, h(PS.SheetHead, { align: 'left', title: 'Skip Plus for now?', onClose: p.onClose }),
        h('p', { className: 'ps-t-body-md' }, 'Without a bill, you’ll apply with Express. Here’s what you’d miss:'),
        h('div', { className: 'ps-plusskip__list' }, SKIP_LOSE.map(function (x) {
          return h('div', { key: x[0], className: 'ps-plusskip__row' }, h('span', { className: 'ps-plusskip__icon' }, h(PS.Icon, { name: x[0], size: 16, color: 'brand' })),
            h('span', { className: 'ps-t-label-md' }, x[1]));
        })),
        h('p', { className: 'ps-t-caption-sm ps-c-secondary' }, 'You can add a bill later from Bills.')),
      h(PS.ButtonRow, null, h(PS.Button, { variant: 'neutral', size: 'md', onClick: p.onSkip }, 'Skip for now'), h(PS.Button, { size: 'md', onClick: p.onAdd }, 'Add a bill')));
  };

  /* BillsPromo: what the Bills tab gives someone who hasn't added a bill yet (an Express user): a blurred month as a preview, three things they
     get, and two ways in. preview (a PS.BillsCalendar's props for the blurred month) · onUpload · onManual */
  var PERKS = [['calendar', 'Every bill on one calendar', 'Your PeraSure payments and the bills from other apps and cards, side by side.'],
    ['bell', 'A reminder before each due date', 'We remind you 3 days before, the day before and on the day.'],
    ['arrow-up', 'A way to Plus', 'Once we’ve checked the bills you upload, you move to Plus, where limits can go higher.']];
  PS.BillsPromo = function BillsPromo(p) {
    return h('div', { className: 'ps-bpromo' },
      p.preview ? h('div', { className: 'ps-bpromo__peek', 'aria-hidden': true, inert: '' }, h(PS.BillsCalendar, Object.assign({ onSelect: function () {}, onMonth: function () {} }, p.preview))) : null,
      h('p', { className: 'ps-bpromo__title ps-t-title-md' }, 'See all your bills in one place'),
      h('ul', { className: 'ps-bpromo__perks' }, PERKS.map(function (k) {
        return h('li', { key: k[0], className: 'ps-bpromo__perk' }, h('span', { className: 'ps-bpromo__icon' }, h(PS.Icon, { name: k[0], size: 20, color: 'primary' })),
          h('span', { className: 'ps-bpromo__text' }, h('span', { className: 'ps-t-label-md' }, k[1]), h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, k[2])));
      })),
      h('div', { className: 'ps-bpromo__acts' }, h(PS.Button, { block: true, onClick: p.onUpload }, 'Upload a bill'), h(PS.Button, { block: true, variant: 'text', onClick: p.onManual }, 'Add one by hand')));
  };
  /* ---- Monzo's bills calendar, copied (branch feat/bills-monzo; Mobbin: Monzo iOS "Activity (calendar view)", "Adding a repeating payment") ---- */
  var MWEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];   /* Monzo: the week starts on Monday, three capitals */
  function initial(s) { return String(s || '?').trim().charAt(0).toUpperCase(); }

  /* BillLogo: a platform's square tile, as Monzo shows each app's logo. A known Philippine lender, wallet or bank (BILL_LOGOS: GCash, Shopee,
     Maya, GrabPay, the big banks, Meralco, the top loan apps — every platform is named by its app, owner 2026-12-11) shows its real logo on white; PeraSure its mark on navy;
     anything else (a bill typed in) its colour (1…5) and first letter. platform · dot · size sm (a calendar day, 24) | none (a row, 36) | md (the calendar card's rows, 28) | lg (a page's head, 64) */
  var BILL_LOGOS = [[/perasure/i, 'perasure-mark.svg'], [/gcash|gloan|ggives|gcredit/i, 'pay-gcash.png'], [/shopee|spaylater|spay\b/i, 'pay-shopeepay.png'],
    [/maya/i, 'pay-maya.png'], [/grab/i, 'pay-grabpay.png'], [/gotyme/i, 'pay-gotyme.png'], [/coins/i, 'pay-coins.png'], [/\bbpi\b/i, 'pay-bpi.png'],
    [/\bbdo\b/i, 'pay-bdo.png'], [/metrobank/i, 'pay-metrobank.png'], [/security ?bank/i, 'pay-security-bank.png'], [/unionbank/i, 'pay-unionbank.png'],
    [/rcbc/i, 'pay-rcbc.png'], [/eastwest/i, 'pay-eastwest.png'], [/landbank/i, 'pay-landbank.png'], [/\bpnb\b/i, 'pay-pnb.png'], [/chinabank/i, 'pay-chinabank.png'],
    [/hsbc/i, 'pay-hsbc.png'], [/maybank/i, 'pay-maybank.png'], [/psbank/i, 'pay-psbank.png'], [/meralco/i, 'bill-meralco.png'],   /* bill-meralco.png: meralco.com.ph's logomark, 2026-12-11 */
    /* the Philippines' top loan apps (assets/logos/SOURCES-loan-apps.md, 2026-12-11): their Google Play icons; MocaMoca and LoadCash the owner's SVGs */
    [/\btala\b/i, 'loan-tala.png'], [/billease/i, 'loan-billease.png'], [/juan ?hand/i, 'loan-juanhand.png'], [/skyro/i, 'loan-skyro.png'],
    [/mabilis ?cash/i, 'loan-mabiliscash.png'], [/\bcimb\b/i, 'loan-cimb.png'], [/salmon/i, 'loan-salmon.png'], [/ft ?lending/i, 'loan-ft-lending.png'],
    [/cashify/i, 'loan-cashify.png'], [/moca/i, 'loan-moca.svg'], [/cashalo/i, 'loan-cashalo.png'], [/peso ?loan/i, 'loan-pesoloan.png'], [/savii/i, 'loan-savii.png'],
    [/kredivo/i, 'loan-kredivo.png'], [/home ?credit/i, 'loan-home-credit.png'], [/atome/i, 'loan-atome.png'], [/load ?cash/i, 'loan-loadcash.svg']];
  PS.billLogo = function (platform) { var s = String(platform || ''); for (var i = 0; i < BILL_LOGOS.length; i++) if (BILL_LOGOS[i][0].test(s)) return BILL_LOGOS[i][1]; return null; };

  /* ---- a platform's colour, for its page's gradient (owner, 2026-12-11: the gradient takes the logo's colour) ----
     LOGO_COLOURS: each logo's main colour, picked once by PS.logoColour (below) and stored here so the page never waits for it; a pick that
     looks wrong is fixed by hand right here. A logo missing from it gets picked the first time its page shows. The colour is data, like the
     logo itself (not a token): PS.billTone makes every one equally soft (OKLCH: its hue, a set lightness, chroma capped) so text on it reads. */
  var LOGO_COLOURS = {   /* picked 2026-12-11; pay-gotyme.png has no colour to pick (black and grey), so its page has no gradient */
    'pay-gcash.png': '#0056dd', 'pay-shopeepay.png': '#f06448', 'pay-maya.png': '#50b16b', 'pay-grabpay.png': '#01b042', 'pay-coins.png': '#1c6ae6',
    'pay-bpi.png': '#dcb91c', 'pay-bdo.png': '#0b2972', 'pay-metrobank.png': '#023184', 'pay-security-bank.png': '#314057', 'pay-unionbank.png': '#fa5613',
    'pay-rcbc.png': '#3f86d6', 'pay-eastwest.png': '#b50374', 'pay-landbank.png': '#3bc70f', 'pay-pnb.png': '#173c83', 'pay-chinabank.png': '#ed1a37',
    'pay-hsbc.png': '#dc0818', 'pay-maybank.png': '#d2ab07', 'pay-psbank.png': '#ee7575', 'bill-meralco.png': '#f05723', 'pay-gotyme.png': null,
    'loan-tala.png': '#20b0b8', 'loan-billease.png': '#5c8cf8', 'loan-juanhand.png': '#f83d3d', 'loan-skyro.png': '#3a5bfe', 'loan-mabiliscash.png': '#451bf0',
    'loan-cimb.png': '#e80b0b', 'loan-salmon.png': '#f15f5f', 'loan-ft-lending.png': '#3975ff', 'loan-cashify.png': '#8e65fd', 'loan-moca.svg': '#24c1a6',
    'loan-cashalo.png': '#fdba2e', 'loan-pesoloan.png': '#7a72f5', 'loan-savii.png': '#028edf', 'loan-kredivo.png': '#e57832', 'loan-home-credit.png': '#e84f5a',
    'loan-atome.png': '#bec94b', 'loan-loadcash.svg': '#0271a8' };
  /* OKLCH <-> sRGB hex (Björn Ottosson's OKLab) */
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function gam(c) { c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255); }
  function toLch(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m2 = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m2 - 0.0040720468 * s, A = 1.9779984951 * l - 2.4285922050 * m2 + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m2 - 0.8086757660 * s;
    return { l: L, c: Math.sqrt(A * A + B * B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
  }
  function lchRgb(L, C, H) {
    var A = C * Math.cos(H * Math.PI / 180), B = C * Math.sin(H * Math.PI / 180);
    var l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m2 = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.2914855480 * B, 3);
    return [4.0767416621 * l - 3.3077115913 * m2 + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m2 - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m2 + 1.7076147010 * s];
  }
  function fromLch(L, C, H) {   /* lowers the chroma until the colour fits sRGB */
    for (var c = C; c >= 0; c -= 0.005) { var v = lchRgb(L, c, H); if (v.every(function (x) { return x >= -0.0005 && x <= 1.0005; })) return '#' + v.map(function (x) { return ('0' + gam(x).toString(16)).slice(-2); }).join(''); }
    return '#' + lchRgb(L, 0, H).map(function (x) { return ('0' + gam(x).toString(16)).slice(-2); }).join('');
  }
  function hexLch(hex) { var n = parseInt(hex.slice(1), 16); return toLch(n >> 16 & 255, n >> 8 & 255, n & 255); }
  /* logoColour(src, done): a logo's main colour, the way Android's Palette / node-vibrant pick a "vibrant" swatch — near-white, near-black,
     grey and see-through pixels don't count; the rest go into 24 hue buckets weighted by chroma, and the heaviest bucket's average wins.
     done(hex | null): null for an all-grey logo */
  PS.logoColour = function (src, done) {
    var img = new Image(); img.onerror = function () { done(null); };
    img.onload = function () {
      var n = 48, cv = document.createElement('canvas'); cv.width = cv.height = n; var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, n, n);
      var d; try { d = cx.getImageData(0, 0, n, n).data; } catch (_) { return done(null); }
      var bins = []; for (var k = 0; k < 24; k++) bins.push({ w: 0, r: 0, g: 0, b: 0 });
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue; var o = toLch(d[i], d[i + 1], d[i + 2]);
        if (o.c < 0.04 || o.l > 0.96 || o.l < 0.18) continue;
        var bk = bins[Math.floor(o.h / 15) % 24], w = o.c; bk.w += w; bk.r += d[i] * w; bk.g += d[i + 1] * w; bk.b += d[i + 2] * w;
      }
      var best = bins.reduce(function (a, x) { return x.w > a.w ? x : a; });
      if (!best.w) return done(null);
      done('#' + [best.r, best.g, best.b].map(function (x) { return ('0' + Math.round(x / best.w).toString(16)).slice(-2); }).join(''));
    };
    img.src = src;
  };
  var picked = {};
  /* billTone(hex): the soft version for a page's top gradient — the logo's hue at lightness 0.9, chroma at most 0.07 */
  PS.billTone = function (hex) { var o = hexLch(hex); return fromLch(0.9, Math.min(o.c, 0.07), o.h); };
  /* useBillTone(platform, dot): the gradient colour for a platform's page. A known logo: its stored (or picked) colour, softened; PeraSure: its
     navy, softened; a bill typed in: its dot colour mixed into the page */
  PS.useBillTone = function (platform, dot) {
    var file = PS.billLogo(platform), own = file === 'perasure-mark.svg';
    var known = own ? '#000128' : file && (LOGO_COLOURS[file] || picked[file]);
    var st = R.useState(0), bump = st[1];
    R.useEffect(function () {
      if (!file || own || file in LOGO_COLOURS || file in picked) return;
      picked[file] = null; PS.logoColour(PS.asset('logos/' + file), function (c) { picked[file] = c; bump(function (x) { return x + 1; }); });
    }, [file]);
    if (known) return PS.billTone(known);
    if (file) return null;   /* still picking, or an all-grey logo: no gradient */
    return 'color-mix(in oklch, var(--ps-bill-dot-' + (dot && /^[1-5]$/.test(String(dot)) ? dot : 1) + ') 24%, var(--bg-page))';
  };
  PS.BillLogo = function BillLogo(p) {
    var sm = p.size === 'sm', md = p.size === 'md', lg = p.size === 'lg', file = PS.billLogo(p.platform), own = file === 'perasure-mark.svg';
    if (file) return h('span', { className: PS.cx('ps-blogo', own ? 'ps-blogo--brand' : 'ps-blogo--img', sm && 'ps-blogo--sm', md && 'ps-blogo--md', lg && 'ps-blogo--lg'), 'aria-hidden': true },
      h('img', { src: PS.asset('logos/' + file), alt: '', className: own ? 'ps-blogo__mark' : null }));
    return h('span', { className: PS.cx('ps-blogo', 'ps-blogo--' + (p.dot || 'brand'), sm && 'ps-blogo--sm', md && 'ps-blogo--md', lg && 'ps-blogo--lg', sm ? 'ps-t-label-xs' : lg ? 'ps-t-title-md' : 'ps-t-label-md'), 'aria-hidden': true }, initial(p.platform));
  };

  /* BillsStats: Monzo's two cards over the calendar — the month's total and how many payments, and what is still to pay with when the next one
     is due ("N overdue" in red instead when any is late). Unknown amounts are left out (BD.summary). total · count · left · next · overdue
     · totalLabel ('Total this month') · leftLabel ('Still to pay'): the loans page says 'Total to repay' */
  PS.BillsStats = function BillsStats(p) {
    var late = p.overdue > 0;
    return h('div', { className: 'ps-bstats' },
      h('div', { className: 'ps-bstats__card' },
        h(PS.Amount, { value: p.total || 0, num: 'sm', decNum: 'xs' }),
        h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, p.totalLabel || 'Total this month'),
        h('span', { className: 'ps-bstats__foot ps-t-caption-sm ps-c-tertiary' }, '↳ ' + (p.count || 0) + (p.count === 1 ? ' payment' : ' payments'))),
      h('div', { className: 'ps-bstats__card' },
        h(PS.Amount, { value: Math.max(0, p.left || 0), num: 'sm', decNum: 'xs' }),
        h('span', { className: 'ps-t-caption-sm ps-c-link' }, p.leftLabel || 'Still to pay'),
        h('span', { className: PS.cx('ps-bstats__foot ps-t-caption-sm', late ? 'ps-c-negative' : 'ps-c-tertiary') }, late ? p.overdue + ' overdue' : (p.next || 'Nothing left this month'))));
  };

  /* ---- Insights (owner, 2026-12-11; Monzo Trends "Balance"): the repayment pressure of a month as a line, of the year as bars ---- */
  var MON3 = MONTHS.map(function (x) { return x.slice(0, 3); });
  function d3(iso) { var a = iso.split('-'); return +a[2] + ' ' + MON3[+a[1] - 1]; }
  function peso(n) { return '₱' + Math.round(n || 0).toLocaleString('en-US'); }   /* the axis: whole pesos */
  /* the head both charts share: a title and a line under it on the left, the amount and what it is on the right; tinted while a day / month is picked */
  function trendHead(p) {   /* two lines: the date and the amount centred on each other, then the line under each (owner, 2026-12-11) */
    return h('div', { className: PS.cx('ps-btrend__head', p.picked && 'is-picked'), onClick: p.onClick, role: p.onClick ? 'button' : undefined },
      h('div', { className: 'ps-btrend__row' }, h('p', { className: 'ps-t-label-md' }, p.title), h(PS.Amount, { value: Math.max(0, p.value || 0), num: 'md', decNum: 'xs' })),
      h('div', { className: 'ps-btrend__row ps-t-caption-xs ps-c-tertiary' }, h('p', { className: p.subTone ? 'ps-c-' + p.subTone : null }, p.sub || ''), h('p', null, p.caption)));
  }
  /* BillsTrend: what is left to repay over one month (BD.trend) — a stepped line that drops on each due day, solid to today and dashed after
     (the estimate), a soft fill under the solid part, a ring at the start and at today. Touch or drag on it to read a day (a dashed line marks
     it; the head turns tinted and shows that day); tap the head to go back to the month.
     days [{ iso, left, est }] · title ('November') · sub ('1–30 Nov') · value + caption (the head when no day is picked) · sel (iso) · onSelect(iso | null)
     · dayNote(iso) → the line under a picked day's date ('₱1,240 due') */
  PS.BillsTrend = function BillsTrend(p) {
    var days = p.days || [], n = days.length, top = Math.max.apply(null, [1].concat(days.map(function (x) { return x.left; })));
    var area = R.useRef(null), ti = -1;
    days.forEach(function (x, i) { if (!x.est) ti = i; });
    var X = function (i) { return n > 1 ? i / (n - 1) * 100 : 0; }, Y = function (v) { return 100 - v / top * 100; };
    function path(a, b) {   /* steps: across to the day, then down to its value */
      if (b < a) return '';
      var d = 'M' + X(a) + ' ' + Y(days[a].left);
      for (var i = a + 1; i <= b; i++) d += ' H' + X(i) + ' V' + Y(days[i].left);
      return d;
    }
    var solid = path(0, Math.max(ti, 0)), dash = ti < n - 1 ? path(Math.max(ti, 0), n - 1) : '';
    var fill = ti >= 0 ? solid + ' V100 H0 Z' : '';
    function pick(e) {
      var el = area.current; if (!el || !p.onSelect || !n) return;
      var r = el.getBoundingClientRect(), i = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (n - 1));
      if (days[i].iso !== p.sel) p.onSelect(days[i].iso);
    }
    var si = -1; days.forEach(function (x, i) { if (x.iso === p.sel) si = i; });
    var sel = si >= 0 ? days[si] : null, end = days[n - 1];
    var dot = function (i, cls) { return h('span', { key: cls, className: 'ps-btrend__dot ' + cls, style: { left: X(i) + '%', top: Y(days[i].left) + '%' } }); };
    return h('div', { className: 'ps-btrend' },
      sel ? trendHead({ picked: true, title: d3(sel.iso), sub: p.dayNote ? p.dayNote(sel.iso) : null, value: sel.left, caption: sel.est ? 'Left at end of day (estimate)' : 'Left at end of day',
          onClick: function () { if (p.onSelect) p.onSelect(null); } })
        : trendHead({ title: p.title, sub: p.sub, value: p.value, caption: p.caption || 'Still to pay' }),
      h('div', { className: 'ps-btrend__chart' },
        h('div', { ref: area, className: 'ps-btrend__plot', onPointerDown: function (e) { pick(e); if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); },
            onPointerMove: function (e) { if (e.buttons || e.pointerType === 'touch') pick(e); } },
          h('span', { className: 'ps-btrend__grid' }), h('span', { className: 'ps-btrend__grid ps-btrend__grid--mid' }), h('span', { className: 'ps-btrend__grid ps-btrend__grid--base' }),
          n ? h('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': true },
            h('defs', null, h('linearGradient', { id: 'ps-btrend-fill', x1: 0, y1: 0, x2: 0, y2: 1 },
              h('stop', { offset: 0, style: { stopColor: 'var(--border-accent-emphasis)', stopOpacity: 0.28 } }), h('stop', { offset: 1, style: { stopColor: 'var(--border-accent-emphasis)', stopOpacity: 0 } }))),
            fill ? h('path', { d: fill, fill: 'url(#ps-btrend-fill)' }) : null,
            solid && ti >= 0 ? h('path', { className: 'ps-btrend__line', d: solid }) : null,
            dash ? h('path', { className: 'ps-btrend__line ps-btrend__line--est', d: dash }) : null) : null,
          sel ? h('span', { className: 'ps-btrend__cursor', style: { left: X(si) + '%' } }) : null,
          n ? dot(0, 'ps-btrend__dot--start') : null,
          ti >= 0 && ti < n - 1 ? dot(ti, 'ps-btrend__dot--today') : null,
          n && ti < n - 1 ? dot(n - 1, 'ps-btrend__dot--end') : null,
          sel ? dot(si, 'ps-btrend__dot--sel') : null),
        h('div', { className: 'ps-btrend__axis ps-t-caption-xs ps-c-tertiary' },
          h('span', null, peso(top)),
          end && end.left > top * 0.15 && end.left < top * 0.85 ? h('span', { style: { top: Y(end.left) + '%' }, className: 'ps-btrend__est' }, peso(end.left), h('br'), ti < n - 1 ? 'EST' : null) : null,
          h('span', null, peso(0)))),
      n ? h('div', { className: 'ps-btrend__x ps-t-caption-xs ps-c-tertiary' }, h('span', null, d3(days[0].iso)), h('span', null, d3(end.iso))) : null);
  };
  /* BillsYear: each month's repayments as a bar — the part paid in green, the rest light green — so the heavy months stand out. Today's month
     has a bold label; tap a bar to read that month in the head (a brand-green ring marks it; tap the head to go back).
     months [{ y, m, due, paid }] (BD.year) · current { y, m } · sel (index | null) · onSelect(index | null) · title · sub · value · caption (the head with nothing picked) */
  PS.BillsYear = function BillsYear(p) {
    var ms = p.months || [], top = Math.max.apply(null, [1].concat(ms.map(function (x) { return x.due; }))), sel = p.sel != null ? ms[p.sel] : null;
    return h('div', { className: 'ps-btrend' },
      sel ? trendHead({ picked: true, title: MONTHS[sel.m] + ' ' + sel.y, sub: 'Paid ' + PS.money(sel.paid), value: sel.due, caption: 'Due that month', onClick: function () { if (p.onSelect) p.onSelect(null); } })
        : trendHead({ title: p.title, sub: p.sub, value: p.value, caption: p.caption || 'Due this year' }),
      h('div', { className: 'ps-byear', role: 'group' }, ms.map(function (x, i) {
        var now = p.current && x.y === p.current.y && x.m === p.current.m, hgt = x.due / top * 100, paid = x.due ? x.paid / x.due * 100 : 0;
        return h(m.button, Object.assign({ key: x.y + '-' + x.m, type: 'button', className: PS.cx('ps-byear__col', p.sel === i && 'is-on', now && 'is-now'),
            'aria-label': MONTHS[x.m] + ' ' + x.y + ': ' + PS.money(x.due) + ' due', 'aria-pressed': p.sel === i, onClick: function () { if (p.onSelect) p.onSelect(p.sel === i ? null : i); } }, PS.press(true)),
          h('span', { className: 'ps-byear__track' }, h('span', { className: 'ps-byear__bar', style: { height: hgt + '%' } }, h('span', { className: 'ps-byear__paid', style: { height: paid + '%' } }))),
          h('span', { className: 'ps-t-caption-xs' }, MON3[x.m]));
      })));
  };

  /* BillsMonth: one month as Monzo's bills calendar — ‹ and › in circles either side of the month (its year under it), MON…SUN, a line over each
     week; under a day the logo of its first bill and the day's total ("+1" beside the logo when there are more). The picked day sits on a grey
     tile, today has an outline. A sideways swipe or ‹ › changes the month, within min…max (moving back in is always allowed).
     month { y, m } · days { [d]: { platform, dot, amount, count } } · selected · today · min · max · onSelect(iso) · onMonth({ y, m }) */
  PS.BillsMonth = function BillsMonth(p) {
    var v = p.month, days = p.days || {}, t0 = p.min ? idx(p.min) : -Infinity, t1 = p.max ? idx(p.max) : Infinity, cur = idx(v);
    function go(dm) { var t = cur + dm; if ((dm < 0 && t < t0) || (dm > 0 && t > t1)) return; p.onMonth({ y: Math.floor(t / 12), m: t % 12 }); }
    var sw = R.useRef(null);
    function swipeStart(e) { sw.current = { x: e.clientX, y: e.clientY }; }
    function swipeEnd(e) { var o = sw.current; sw.current = null; if (!o) return; var dx = e.clientX - o.x, dy = e.clientY - o.y;
      if (Math.abs(dx) > PS.px(40) && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1); }
    var first = (new Date(v.y, v.m, 1).getDay() + 6) % 7, n = new Date(v.y, v.m + 1, 0).getDate(), rows = Math.ceil((first + n) / 7), weeks = [];
    for (var r = 0; r < rows; r++) {
      var cells = [];
      for (var c = 0; c < 7; c++) {
        var d = r * 7 + c - first + 1;
        if (d < 1 || d > n) { cells.push(h('span', { key: c, className: 'ps-bmon__day is-empty' })); continue; }
        var at = iso(v.y, v.m, d), on = at === p.selected, isToday = at === p.today, x = days[d];
        cells.push(h('button', { key: c, type: 'button', 'aria-pressed': on,
          'aria-label': MONTHS[v.m] + ' ' + d + (x ? ', ' + x.count + (x.count === 1 ? ' bill' : ' bills') : ''),
          className: PS.cx('ps-bmon__day', on && 'is-on', isToday && 'is-today'), onClick: (function (a) { return function () { p.onSelect(a); }; })(at) },
          h('span', { className: 'ps-bmon__num ps-t-calendar-day' }, d),
          x ? h('span', { className: 'ps-bmon__bill' },
            h('span', { className: 'ps-bmon__logo' }, h(PS.BillLogo, { platform: x.platform, dot: x.dot, size: 'sm' }), x.count > 1 ? h('span', { className: 'ps-bmon__more ps-t-caption-xs' }, '+' + (x.count - 1)) : null),
            x.amount != null ? h('span', { className: 'ps-bmon__amt ps-t-label-xs' }, PS.money(x.amount, 0)) : null) : null));
      }
      weeks.push(h('div', { key: r, className: 'ps-bmon__week' }, cells));
    }
    function arrow(dm, off, label) {
      return h(m.button, Object.assign({ type: 'button', className: 'ps-bmon__arrow', 'aria-label': label, disabled: off, onClick: function () { go(dm); } }, off ? null : PS.press(true)),
        h(PS.Icon, { name: 'chevron-right', size: 16, color: 'primary', style: dm < 0 ? { transform: 'scaleX(-1)' } : null }));   /* the date picker's arrow (one Chevron Right, turned for ‹), in the default navy (owner, 2026-12-11) */
    }
    return h('div', { className: 'ps-bmon' },
      h('div', { className: 'ps-bmon__head' }, arrow(-1, cur <= t0, 'Previous month'),
        h(PS.Swap, { k: cur, y: MT.Y.digit, block: true, style: { flex: '1 1 0' } }, h('p', { className: 'ps-bmon__title' },   /* block, the full width between the arrows: the old and new month cross without the box resizing (it jumped sideways) */ h('span', { className: 'ps-t-label-md' }, MONTHS[v.m]), h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, v.y))),
        arrow(1, cur >= t1, 'Next month')),
      h('div', { className: 'ps-bmon__names ps-t-caption-xs' }, MWEEK.map(function (w) { return h('span', { key: w }, w); })),
      h('div', { className: 'ps-bmon__body', onPointerDown: swipeStart, onPointerUp: swipeEnd, onPointerCancel: function () { sw.current = null; } },
        h(PS.Crossfade, { k: cur, className: 'ps-bmon__grid' }, weeks)));
  };

  /* BillItem: one bill as a row of Monzo's list — logo, name and a line under it ("Monthly on the 25th", "4 of 6 · Nov 8"), the amount with
     small decimals (a card's minimum under it) and a chevron. Overdue: the line under the amount is red; paid: greyed; the PeraSure loan has
     Pay in place of the chevron while unpaid. An unknown amount reads "Amount not set".
     On one platform's own page the platform is known: logo: false drops the logo and title replaces the name (the date, "Payment 2 of 4" under it).
     In the calendar's card (Monzo's dated list, owner 2026-12-11) a row is only logo, name and amount: no line under the name, no chevron
     (chevron: false), a smaller logo (logoSize: 'md', 28 px), a quieter amount (amountSize: 'sm': semi-bold, 14 — Number/xs is bold, 16).
     platform · dot · title (in place of the platform's name) · logo (default true) · logoSize (BillLogo size) · sub · amount · num (the amount's size, default 'xs') · amountSize ('sm')
     · minimum · status { key, label } · chevron (default true) · onPay · onClick */
  PS.BillItem = function BillItem(p) {
    var st = p.status || {}, paid = st.key === 'paid', late = st.key === 'overdue';
    function key(e) { if ((e.key === 'Enter' || e.key === ' ') && p.onClick) { e.preventDefault(); p.onClick(); } }
    var under = late || paid || st.key === 'today' ? h('span', { className: PS.cx('ps-t-caption-xs', late ? 'ps-c-negative' : 'ps-c-tertiary') }, st.label)
      : p.minimum != null ? h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, 'Min ' + PS.money(p.minimum)) : null;
    return h(m.div, Object.assign({ role: 'button', tabIndex: 0, className: PS.cx('ps-bitem', paid && 'is-paid'), onClick: p.onClick, onKeyDown: key }, PS.press()),
      p.logo === false ? null : h(PS.BillLogo, { platform: p.platform, dot: p.dot, size: p.logoSize }),
      h('span', { className: 'ps-bitem__main' }, h('span', { className: 'ps-bitem__name ps-t-label-md' }, p.title || p.platform), p.sub ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, p.sub) : null),
      h('span', { className: 'ps-bitem__side' },
        p.amount == null ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, 'Amount not set') : h(PS.Amount, { value: p.amount, num: p.num || 'xs', decNum: p.num && p.num !== 'xs' ? 'xs' : null, className: PS.cx('ps-bitem__amt', p.amountSize === 'sm' && 'ps-bitem__amt--sm') }),
        under),
      p.onPay && !paid ? h(PS.Button, { size: 'sm', className: 'ps-bitem__pay', onClick: function (e) { e.stopPropagation(); p.onPay(); } }, 'Pay')
        : p.chevron === false ? null : h(PS.Icon, { name: 'chevron-right', size: 16, color: 'tertiary' }));
  };

  /* BillsSheet: the picked day under Monzo's calendar, a floating card docked near the bottom of the page (a gap left, right and below). Docked it shows the day and its first bill, on a
     dark fade that sets it off the calendar; drag the bar up (or tap it) and it grows to show all the day's bills — as tall as they are, at most the page under the header — drag it
     down to dock it again — from anywhere on the card, not only the bar: docked a slide up grows it, open a slide down with the list at its top
     docks it, and the page behind never scrolls under a finger on the card (PS.useSheetPull). There is no empty state: on a day with nothing the page passes the next payment's day. With no bill at all it
     shows nothing. The panel is a shade lighter than the page.
     Place it in the page's overlay (APP.Page overlay); the page keeps room for it under its content with onPeek.
     Open, it also lists the days after it in that month (more: one card per day; the page passes only later days). Those cards are always there
     under the clip and fade in (rising 10 px) with the drag's progress, one card after another, so they follow the finger and closing runs it backwards.
     Laid out as Monzo's dated list (owner, 2026-12-11): each day's date in capitals over its own white card of rows; open, the card's ground
     turns from a shade lighter than the page to the page's own colour (Bg/Page), following the drag.
     title · open (expanded) · onOpen(bool) · onPeek(px: the docked height) · children (BillItem) · more [{ title, items: BillItem[] }]
     · the page behind darkens as it opens (Overlay/Scrim at full open; tap it to dock; open, nothing behind it scrolls: PS.useScrollLock) · nav: on a tab page — it docks (and grows) above the app's tab bar · top (px): the header's height when it isn't 116 (tabs under it), so it
     grows to just under them */
  PS.BillsSheet = function BillsSheet(p) {
    var kids = R.Children.toArray(p.children).filter(Boolean), open = !!p.open;
    var room = R.useRef(null), panel = R.useRef(null), peekEl = R.useRef(null), scroller = R.useRef(null), hv = M.useMotionValue(0), oy = M.useMotionValue(0), sz = R.useRef({ peek: 0, full: 0 }), drag = R.useRef(null);
    function measure() {   /* peek: the bar, the day and its first bill · full: what it holds, at most from under the header to the bottom gap */
      var b = panel.current, k = peekEl.current, r = room.current; if (!b || !k || !r) return;
      var peek = k.offsetTop - (scroller.current ? scroller.current.scrollTop : 0) + k.offsetHeight + parseFloat(getComputedStyle(k.parentNode).paddingBottom) + parseFloat(getComputedStyle(b).paddingBottom);
      /* open, it's as tall as what's in it, up to the room under the header (owner, 2026-12-11): a short day doesn't leave an empty card */
      var last = scroller.current && scroller.current.lastElementChild, need = last ? last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(b).paddingBottom) : peek;
      sz.current = { peek: peek, full: Math.max(peek, Math.min(r.offsetHeight, need)), need: need };
      if (p.onPeek) p.onPeek(peek + (r.offsetParent ? r.offsetParent.offsetHeight - r.offsetTop - r.offsetHeight : 0));
    }
    function to(o, now) {
      var t = o ? sz.current.full : sz.current.peek;
      if (now) { hv.set(t); oy.set(0); fitScroll(); } else {   /* an instant set may not change the value: check the list's scroll here too */ M.animate(hv, t, PS.MT.SPRING); if (oy.get()) M.animate(oy, 0, PS.MT.SPRING); }
    }
    /* past either end the card keeps following the finger with more and more resistance (owner, 2026-12-11: it may be over-dragged): taller than
       open, or lower than docked, on iOS's rubber-band curve, and springs back on release */
    function rubber(x) { var d = room.current ? room.current.offsetHeight : 600; return (1 - 1 / (x * 0.55 / d + 1)) * d; }
    /* the list scrolls only when the card is all the way open and holds more than fits (owner's video, 2026-12-11): while the card is still
       growing the list overflowed for a moment, a second flick scrolled it with iOS momentum, and when the card finished growing iOS threw the
       content out of view and back (blank frames). Until then the card takes the slide. */
    var openRef = R.useRef(open); openRef.current = open;
    function fitScroll() {
      var sc = scroller.current, s = sz.current; if (!sc) return;
      var can = openRef.current && hv.get() >= s.full - 1 && s.need > s.full + 1, ov = can ? 'auto' : 'hidden';
      if (sc.style.overflowY !== ov) sc.style.overflowY = ov;
    }
    R.useEffect(function () { return hv.on('change', fitScroll); }, []);
    R.useLayoutEffect(function () { measure(); if (!drag.current) to(open, !hv.get()); fitScroll(); });
    R.useEffect(function () {
      var ro = window.ResizeObserver ? new ResizeObserver(function () { measure(); if (!drag.current) to(open, true); }) : null;
      if (ro && room.current) ro.observe(room.current);
      return function () { if (ro) ro.disconnect(); };
    });
    R.useEffect(function () { if (!open && scroller.current) scroller.current.scrollTop = 0; to(open); }, [open]);   /* docked: back to the day's own card */
    function set(o) { if (p.onOpen) p.onOpen(o); if (o === open) to(o); }
    /* the whole card takes the slide (PS.useSheetPull, owner 2026-12-11): docked, a slide up anywhere on it grows it; open, a slide down with its
       list at the top shrinks it back, a slide up on an open card (list at its end) over-drags it; a slide that scrolls the list is the list's; the page behind never scrolls under a finger on the card.
       A tap on the bar toggles it. */
    var tap = R.useRef(null);
    var pull = PS.useSheetPull(panel, { grow: function () { return true; }, start: function (e) {   /* up: docked it grows, open it over-drags */
      try { panel.current.setPointerCapture(e.pointerId); } catch (_) {}
      hv.stop();   /* caught mid-spring: the finger takes it from where it is */
      drag.current = { y: e.clientY, h: hv.get(), t: Date.now() };
    } });
    function down(e) { pull.onPointerDown(e); tap.current = e.target.closest && e.target.closest('.ps-bsheet__bar') ? { y: e.clientY } : null; }
    function move(e) {
      pull.onPointerMove(e); var d = drag.current; if (!d) return;
      var s = sz.current, raw = d.h - (e.clientY - d.y);
      if (raw > s.full) { hv.set(s.full + rubber(raw - s.full)); oy.set(0); }
      else if (raw < s.peek) { hv.set(s.peek); oy.set(rubber(s.peek - raw)); }   /* below docked: the card itself moves down */
      else { hv.set(raw); oy.set(0); }
    }
    function up(e) {
      pull.onPointerUp(e); var d = drag.current, t = tap.current; drag.current = null; tap.current = null;
      if (!d) { if (t && Math.abs(e.clientY - t.y) < 6) set(!open); return; }   /* a tap on the bar */
      var dy = e.clientY - d.y, v = dy / Math.max(1, Date.now() - d.t);
      set(open ? !(dy > 72 || v > 0.5) : (dy < -48 || v < -0.5));
    }
    function cancel(e) { pull.onPointerCancel(e); tap.current = null; if (drag.current) { drag.current = null; to(open); } }
    function key(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!open); } }
    /* the later days stay in place under the clip and come in with the drag (Apple Maps): 0 docked → 1 open, from the panel's own height, so they
       follow the finger and the spring, and closing plays the same thing backwards. Each card has its own step (owner, 2026-12-11): see LaterDay */
    var prog = M.useTransform(hv, function (v) { var s = sz.current, d = s.full - s.peek; return d > 1 ? Math.max(0, Math.min(1, (v - s.peek) / d)) : 0; });
    PS.useScrollLock(open && kids.length > 0);   /* open, the scrim shows: nothing behind it scrolls (owner, 2026-12-15) */
    var rest = kids.slice(1);
    if (!kids.length) return null;   /* no bill at all: no sheet */
    return h('div', { className: PS.cx('ps-bsheet', p.nav && 'ps-bsheet--nav', open && 'is-open'), style: p.top ? { '--ps-top-h': PS.y(p.top) } : null },
      h('span', { className: 'ps-bsheet__fade', 'aria-hidden': true }),
      /* the scrim deepens as the card opens (owner, 2026-12-11): none docked, Overlay/Scrim open, following the drag; open, a tap on it docks the card */
      h(m.span, { className: 'ps-bsheet__scrim', style: { opacity: prog }, 'aria-hidden': true, onClick: function () { if (open) set(false); } }),
      h('span', { ref: room, className: 'ps-bsheet__room', 'aria-hidden': true }),
      h(m.section, { ref: panel, 'data-ps-own': '', className: PS.cx('ps-bsheet__panel', open && 'is-open'), style: { height: hv, y: oy, '--ps-bsheet-p': prog }, 'aria-label': p.title,
          onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel },
        h('div', { className: 'ps-bsheet__bar', role: 'button', tabIndex: 0, 'aria-expanded': open, 'aria-label': open ? 'Show the calendar' : 'Show the bills after this day',
          onKeyDown: key }, h('span', { className: 'ps-bsheet__grab' })),
        h('div', { ref: scroller, className: 'ps-bsheet__scroll' },   /* the cards scroll here; the bar above them stays put */
          h('div', { className: 'ps-bsheet__day' },
            h('p', { className: 'ps-bsheet__title' }, p.title),
            h('div', { className: 'ps-bsheet__card' },
              h('div', { ref: peekEl, className: 'ps-bsheet__peek' }, kids[0]),
              rest.length ? h('div', { className: 'ps-bsheet__rows' }, rest) : null)),
          p.more ? p.more.map(function (g, i) {   /* always here (clipped when docked), so nothing pops in or out */
            return h(LaterDay, { key: g.title, g: g, i: i, n: p.more.length, prog: prog, open: open });
          }) : null)));
  };
  /* one later day's card in BillsSheet: it fades in (0 → 1) and rises (10 px → 0) over its own slice of the drag, the next card a step after
     the one above it — 0.45 of the drag each, starting at 0.1 and 0.15 apart (closer when there are many, so the last still ends by 1) */
  function LaterDay(p) {
    var w = 0.45, step = Math.min(0.15, (0.9 - w) / Math.max(1, p.n - 1)), a = 0.1 + p.i * step, g = p.g;
    var o = M.useTransform(p.prog, [a, a + w], [0, 1]), y = M.useTransform(p.prog, [a, a + w], [MT.Y.block, 0]);
    return h(m.div, { className: 'ps-bsheet__day', style: { opacity: o, y: y }, 'aria-hidden': p.open ? undefined : true },
      h('p', { className: 'ps-bsheet__title' }, g.title),
      h('div', { className: 'ps-bsheet__card' },
        h('div', { className: 'ps-bsheet__peek' }, g.items[0]),
        g.items.length > 1 ? h('div', { className: 'ps-bsheet__rows' }, g.items.slice(1)) : null));
  }

  /* BillsOptions: Monzo's card of ways in ("Track an existing payment", "Set up a new payment") — an icon on a tile, a title, a line under it,
     a chevron; lines between. items [{ icon, title, sub, onClick }] */
  PS.BillsOptions = function BillsOptions(p) {
    var out = [];
    p.items.forEach(function (it, i) {
      if (i) out.push(h(PS.Divider, { key: 'd' + i }));
      out.push(h(m.button, Object.assign({ key: it.title, type: 'button', className: 'ps-bopts__row', onClick: it.onClick }, PS.press()),
        h('span', { className: 'ps-bnudge__tile' }, h(PS.Icon, { name: it.icon, size: 20, color: 'var(--fg-success-strong)' })),   /* BillsNudge's tile */
        h('span', { className: 'ps-bopts__text' }, h('span', { className: 'ps-t-title-14' }, it.title), it.sub ? h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, it.sub) : null),
        h(PS.Icon, { name: 'chevron-right', size: 16, color: 'tertiary' })));
    });
    return h(PS.Card, { className: 'ps-bopts' }, out);
  };

  /* BillsHero: the top of Monzo's "Add a payment" — an illustration (a calendar on a green disc), the title and a line under it. title · body */
  PS.BillsHero = function BillsHero(p) {
    return h('div', { className: 'ps-bhero' },
      h('span', { className: 'ps-bhero__art', 'aria-hidden': true }, h('span', { className: 'ps-bhero__disc' }, h(PS.Icon, { name: 'calendar', size: 40, color: 'var(--fg-on-emphasis)' })),
        h('span', { className: 'ps-bhero__plus' }, h(PS.Icon, { name: 'add', size: 20, color: 'var(--fg-on-accent)' }))),
      h('h1', { className: 'ps-t-title-md' }, p.title), p.body ? h('p', { className: 'ps-t-body-md ps-c-secondary' }, p.body) : null);
  };
  /* ---- Monzo's "Payment detail", for one bill (the bill-detail page) ---- */
  /* BillHead: the top of a bill's page — its big logo, then two lines: the name and the amount (small decimals) centred on one line, and under
     them the line about it and the status (red when overdue); a note across the bottom (a card's minimum). platform · dot · sub · amount
     (null: "Amount not set") · status { label, tone: negative | neutral } · note */
  PS.BillHead = function BillHead(p) {
    var st = p.status || {};
    return h('div', { className: 'ps-bhead' }, h(PS.BillLogo, { platform: p.platform, dot: p.dot, size: 'lg' }),
      h('div', { className: 'ps-bhead__text' },
        h('div', { className: 'ps-bhead__row' },   /* the name and the amount, centred on each other (owner, 2026-12-11) */
          h('h1', { className: 'ps-bhead__name ps-t-title-md' }, p.platform),
          p.amount == null ? h('span', { className: 'ps-bhead__amt ps-t-body-md ps-c-tertiary' }, 'Amount not set') : h(PS.Amount, { className: 'ps-bhead__amt', value: p.amount, num: 'lg', decNum: 'sm' })),
        p.sub || st.label ? h('div', { className: 'ps-bhead__row' },
          h('p', { className: 'ps-bhead__name ps-t-body-md ps-c-secondary' }, p.sub || ''),
          st.label ? h('span', { className: PS.cx('ps-bhead__amt ps-t-caption-sm', st.tone === 'negative' ? 'ps-c-negative' : 'ps-c-tertiary') }, st.label) : null) : null),
      p.note ? h('p', { className: 'ps-bhead__note ps-t-body-md ps-c-secondary' }, p.note) : null);
  };
})();
