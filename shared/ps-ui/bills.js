/* PeraSure components — Bills (the bill manager tab, spec docs/superpowers/specs/2026-12-11-bills-planner-design.md).
   BillDot · BillsCalendar (the month, as Apple Calendar's month view) · BillRow (one payment) · BillsSummary (the month's totals).
   Dates are 'YYYY-MM-DD' strings; a month is { y, m } with m from 0. Gallery: shared/gallery-app.js → Bills. */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, h = R.createElement, m = PS.m, MT = PS.MT;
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
  /* ProductChoice: the one-time choice after sign-up — Express and Plus side by side (they stack when the text is large), the same three facts
     in the same order on each so they compare line by line (limit · time · what you need), "Recommended" sitting on Plus's top edge and a
     light that runs round its border once (not with reduced motion), and a text link under them for people who only want the bill tool.
     onExpress · onPlus · onBillsOnly · shine (true; false = a still border) */
  var CHOICE = [
    { id: 'express', name: 'Express', button: 'Choose Express', facts: [['wallet-filled', 'Our standard limit'], ['clock', 'Money in about 15 minutes'], ['edit', 'Fill in your details. Nothing to upload.']] },
    { id: 'plus', name: 'Plus', button: 'Choose Plus', tag: 'Recommended', facts: [['wallet-filled', 'A higher limit and a better chance of approval'], ['clock', 'We check it by hand, usually within 2–12 hours'], ['receipt', 'Add a credit card or loan app bill']] }];
  PS.ProductChoice = function ProductChoice(p) {
    var on = { express: p.onExpress, plus: p.onPlus };
    return h('div', { className: 'ps-pchoice' },
      h('div', { className: 'ps-pchoice__cards' }, CHOICE.map(function (c) {
        return h('section', { key: c.id, className: PS.cx('ps-pchoice__card', c.tag && 'is-pick', c.tag && p.shine !== false && 'is-shine'), 'aria-label': c.name },
          c.tag ? h('span', { className: 'ps-pchoice__tag ps-t-label-xs' }, c.tag) : null,
          h('p', { className: 'ps-t-title-md' }, c.name),
          h('ul', { className: 'ps-pchoice__facts' }, c.facts.map(function (f) {
            return h('li', { key: f[0], className: 'ps-pchoice__fact' }, h(PS.Icon, { name: f[0], size: 16, color: c.tag ? 'var(--fg-success-strong)' : 'tertiary' }), h('span', { className: 'ps-t-body-sm' }, f[1]));
          })),
          h(PS.Button, { block: true, size: 'sm', variant: c.tag ? undefined : 'secondary', onClick: on[c.id] }, c.button));
      })),
      h(PS.Button, { variant: 'text', block: true, onClick: p.onBillsOnly }, 'Only track my bills'));
  };

  /* ReviewSteps: where something we check by hand stands — three steps down a line: Sent, In review (with how long it takes), done. A done
     step has a tick, the current one a ring, the next ones a grey dot; sent back: the review step turns red with why (note).
     step 'sent' | 'review' | 'done' | 'back' (or 0 · 1 · 2) · note (why it was sent back) · items [{ title, sub }] (default: a bill's —
     Sent · In review, usually within 2–12 hours · On your calendar) */
  var STEPS = [{ title: 'Sent', sub: 'We’ve got your files' }, { title: 'In review', sub: 'Usually within 2–12 hours' }, { title: 'On your calendar', sub: 'We’ll let you know in the app and by SMS' }];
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
  /* PlusBadge: the small "Plus" mark next to a name or the logo, once we've checked someone's bills · size sm | md */
  PS.PlusBadge = function PlusBadge(p) { return h('span', { className: PS.cx('ps-plusbadge', 'ps-plusbadge--' + (p.size || 'sm'), p.size === 'md' ? 'ps-t-label-sm' : 'ps-t-label-xs') }, 'Plus'); };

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
})();
