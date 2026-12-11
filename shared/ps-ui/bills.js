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
  /* ---- Monzo's bills calendar, copied (branch feat/bills-monzo; Mobbin: Monzo iOS "Activity (calendar view)", "Adding a repeating payment") ---- */
  var MWEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];   /* Monzo: the week starts on Monday, three capitals */
  function initial(s) { return String(s || '?').trim().charAt(0).toUpperCase(); }

  /* BillLogo: a platform's square tile, as Monzo shows each app's logo. A known Philippine lender, wallet or bank (BILL_LOGOS: GCash's GLoan,
     GGives and GCredit, Shopee's SPayLater, Maya, GrabPay, the big banks' cards, Meralco) shows its real logo on white; PeraSure its mark on navy;
     anything else (a bill typed in) its colour (1…5) and first letter. platform · dot · size sm (a calendar day) | md (a row) */
  var BILL_LOGOS = [[/perasure/i, 'perasure-mark.svg'], [/gcash|gloan|ggives|gcredit/i, 'pay-gcash.png'], [/shopee|spaylater|spay\b/i, 'pay-shopeepay.png'],
    [/maya/i, 'pay-maya.png'], [/grab/i, 'pay-grabpay.png'], [/gotyme/i, 'pay-gotyme.png'], [/coins/i, 'pay-coins.png'], [/\bbpi\b/i, 'pay-bpi.png'],
    [/\bbdo\b/i, 'pay-bdo.png'], [/metrobank/i, 'pay-metrobank.png'], [/security ?bank/i, 'pay-security-bank.png'], [/unionbank/i, 'pay-unionbank.png'],
    [/rcbc/i, 'pay-rcbc.png'], [/eastwest/i, 'pay-eastwest.png'], [/landbank/i, 'pay-landbank.png'], [/\bpnb\b/i, 'pay-pnb.png'], [/chinabank/i, 'pay-chinabank.png'],
    [/hsbc/i, 'pay-hsbc.png'], [/maybank/i, 'pay-maybank.png'], [/psbank/i, 'pay-psbank.png'], [/meralco/i, 'bill-meralco.png']];   /* bill-meralco.png: meralco.com.ph's logomark, 2026-12-11 */
  PS.billLogo = function (platform) { var s = String(platform || ''); for (var i = 0; i < BILL_LOGOS.length; i++) if (BILL_LOGOS[i][0].test(s)) return BILL_LOGOS[i][1]; return null; };
  PS.BillLogo = function BillLogo(p) {
    var sm = p.size === 'sm', lg = p.size === 'lg', file = PS.billLogo(p.platform), own = file === 'perasure-mark.svg';
    if (file) return h('span', { className: PS.cx('ps-blogo', own ? 'ps-blogo--brand' : 'ps-blogo--img', sm && 'ps-blogo--sm', lg && 'ps-blogo--lg'), 'aria-hidden': true },
      h('img', { src: PS.asset('logos/' + file), alt: '', className: own ? 'ps-blogo__mark' : null }));
    return h('span', { className: PS.cx('ps-blogo', 'ps-blogo--' + (p.dot || 'brand'), sm && 'ps-blogo--sm', lg && 'ps-blogo--lg', sm ? 'ps-t-label-xs' : lg ? 'ps-t-title-md' : 'ps-t-label-md'), 'aria-hidden': true }, initial(p.platform));
  };

  /* BillsStats: Monzo's two cards over the calendar — the month's total and how many payments, and what is still to pay with when the next one
     is due ("N overdue" in red instead when any is late). Unknown amounts are left out (BD.summary). total · count · left · next · overdue */
  PS.BillsStats = function BillsStats(p) {
    var late = p.overdue > 0;
    return h('div', { className: 'ps-bstats' },
      h('div', { className: 'ps-bstats__card' },
        h(PS.Amount, { value: p.total || 0, num: 'sm', decNum: 'xs' }),
        h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, 'Total this month'),
        h('span', { className: 'ps-bstats__foot ps-t-caption-sm ps-c-tertiary' }, '↳ ' + (p.count || 0) + (p.count === 1 ? ' payment' : ' payments'))),
      h('div', { className: 'ps-bstats__card' },
        h(PS.Amount, { value: Math.max(0, p.left || 0), num: 'sm', decNum: 'xs' }),
        h('span', { className: 'ps-t-caption-sm ps-c-link' }, 'Still to pay'),
        h('span', { className: PS.cx('ps-bstats__foot ps-t-caption-sm', late ? 'ps-c-negative' : 'ps-c-tertiary') }, late ? p.overdue + ' overdue' : (p.next || 'Nothing left this month'))));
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
            x.amount != null ? h('span', { className: 'ps-bmon__amt ps-t-caption-xs' }, PS.money(x.amount, 0)) : null) : null));
      }
      weeks.push(h('div', { key: r, className: 'ps-bmon__week' }, cells));
    }
    function arrow(dm, off, label) {
      return h(m.button, Object.assign({ type: 'button', className: 'ps-bmon__arrow', 'aria-label': label, disabled: off, onClick: function () { go(dm); } }, off ? null : PS.press(true)),
        h(PS.Icon, { name: dm < 0 ? 'chevron-left' : 'chevron-right', size: 16, color: 'var(--fg-link)' }));
    }
    return h('div', { className: 'ps-bmon' },
      h('div', { className: 'ps-bmon__head' }, arrow(-1, cur <= t0, 'Previous month'),
        h(PS.Swap, { k: cur, y: MT.Y.digit }, h('p', { className: 'ps-bmon__title' }, h('span', { className: 'ps-t-label-md' }, MONTHS[v.m]), h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, v.y))),
        arrow(1, cur >= t1, 'Next month')),
      h('div', { className: 'ps-bmon__names ps-t-caption-xs' }, MWEEK.map(function (w) { return h('span', { key: w }, w); })),
      h('div', { className: 'ps-bmon__body', onPointerDown: swipeStart, onPointerUp: swipeEnd, onPointerCancel: function () { sw.current = null; } },
        h(PS.Crossfade, { k: cur, className: 'ps-bmon__grid' }, weeks)));
  };

  /* BillItem: one bill as a row of Monzo's list — logo, name and a line under it ("Monthly on the 25th", "4 of 6 · Nov 8"), the amount with
     small decimals (a card's minimum under it) and a chevron. Overdue: the line under the amount is red; paid: greyed; the PeraSure loan has
     Pay in place of the chevron while unpaid. An unknown amount reads "Amount not set".
     platform · dot · sub · amount · minimum · status { key, label } · onPay · onClick */
  PS.BillItem = function BillItem(p) {
    var st = p.status || {}, paid = st.key === 'paid', late = st.key === 'overdue';
    function key(e) { if ((e.key === 'Enter' || e.key === ' ') && p.onClick) { e.preventDefault(); p.onClick(); } }
    var under = late || paid || st.key === 'today' ? h('span', { className: PS.cx('ps-t-caption-xs', late ? 'ps-c-negative' : 'ps-c-tertiary') }, st.label)
      : p.minimum != null ? h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, 'Min ' + PS.money(p.minimum)) : null;
    return h(m.div, Object.assign({ role: 'button', tabIndex: 0, className: PS.cx('ps-bitem', paid && 'is-paid'), onClick: p.onClick, onKeyDown: key }, PS.press()),
      h(PS.BillLogo, { platform: p.platform, dot: p.dot }),
      h('span', { className: 'ps-bitem__main' }, h('span', { className: 'ps-bitem__name ps-t-label-md' }, p.platform), p.sub ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, p.sub) : null),
      h('span', { className: 'ps-bitem__side' },
        p.amount == null ? h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, 'Amount not set') : h(PS.Amount, { value: p.amount, num: 'xs', className: 'ps-bitem__amt' }),
        under),
      p.onPay && !paid ? h(PS.Button, { size: 'sm', className: 'ps-bitem__pay', onClick: function (e) { e.stopPropagation(); p.onPay(); } }, 'Pay')
        : h(PS.Icon, { name: 'chevron-right', size: 16, color: 'tertiary' }));
  };

  /* BillsSheet: the picked day under Monzo's calendar, a floating card docked near the bottom of the page (a gap left, right and below). Docked it shows the day and its first bill, on a
     dark fade that sets it off the calendar; drag the bar up (or tap it) and it grows to fill the page under the header with all the day's bills, drag it
     down to dock it again. A day with nothing ("None scheduled") stays docked: no bar, no drag. The panel is a shade lighter than the page.
     Place it in the page's overlay (APP.Page overlay); the page keeps room for it under its content with onPeek.
     Open, it also lists the month's other days under it (more: one card per day), so the whole month reads as one list.
     title · empty · open (expanded) · onOpen(bool) · onPeek(px: the docked height) · children (BillItem) · more [{ title, items: BillItem[] }] */
  PS.BillsSheet = function BillsSheet(p) {
    var kids = R.Children.toArray(p.children).filter(Boolean), can = kids.length > 0, open = can && !!p.open;
    var room = R.useRef(null), panel = R.useRef(null), peekEl = R.useRef(null), scroller = R.useRef(null), hv = M.useMotionValue(0), sz = R.useRef({ peek: 0, full: 0 }), drag = R.useRef(null);
    function measure() {   /* peek: the bar, the day and its first bill · full: from under the header to the bottom gap */
      var b = panel.current, k = peekEl.current, r = room.current; if (!b || !k || !r) return;
      var peek = k.offsetTop - (scroller.current ? scroller.current.scrollTop : 0) + k.offsetHeight + parseFloat(getComputedStyle(k.parentNode).paddingBottom) + parseFloat(getComputedStyle(b).paddingBottom);
      sz.current = { peek: peek, full: Math.max(peek, r.offsetHeight) };
      if (p.onPeek) p.onPeek(peek + (r.offsetParent ? r.offsetParent.offsetHeight - r.offsetTop - r.offsetHeight : 0));
    }
    function to(o, now) { var t = o ? sz.current.full : sz.current.peek; if (now) hv.set(t); else M.animate(hv, t, PS.MT.SPRING); }
    R.useLayoutEffect(function () { measure(); if (!drag.current) to(open, !hv.get()); });
    R.useEffect(function () {
      var ro = window.ResizeObserver ? new ResizeObserver(function () { measure(); if (!drag.current) to(open, true); }) : null;
      if (ro && room.current) ro.observe(room.current);
      return function () { if (ro) ro.disconnect(); };
    });
    R.useEffect(function () { if (!open && scroller.current) scroller.current.scrollTop = 0; to(open); }, [open]);   /* docked: back to the day's own card */
    function set(o) { if (p.onOpen) p.onOpen(o); if (o === open) to(o); }
    function down(e) { if (!can) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { y: e.clientY, h: hv.get(), t: Date.now() }; }
    function move(e) { var d = drag.current; if (!d) return; var s = sz.current; hv.set(Math.max(s.peek, Math.min(s.full, d.h - (e.clientY - d.y)))); }
    function up(e) {
      var d = drag.current; drag.current = null; if (!d) return;
      var dy = e.clientY - d.y, v = dy / Math.max(1, Date.now() - d.t);
      if (Math.abs(dy) < 6) return set(!open);   /* a tap on the bar */
      set(open ? !(dy > 72 || v > 0.5) : (dy < -48 || v < -0.5));
    }
    function key(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(!open); } }
    var rest = kids.slice(1);
    return h('div', { className: 'ps-bsheet' },
      h('span', { className: 'ps-bsheet__fade', 'aria-hidden': true }),
      h('span', { ref: room, className: 'ps-bsheet__room', 'aria-hidden': true }),
      h(m.section, { ref: panel, className: PS.cx('ps-bsheet__panel', open && 'is-open'), style: { height: hv }, 'aria-label': p.title },
        can ? h('div', { className: 'ps-bsheet__bar', role: 'button', tabIndex: 0, 'aria-expanded': open, 'aria-label': open ? 'Show the calendar' : 'Show all bills this month',
          onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: function () { drag.current = null; to(open); }, onKeyDown: key }, h('span', { className: 'ps-bsheet__grab' }))
          : h('div', { className: 'ps-bsheet__bar is-off', 'aria-hidden': true }),
        h('div', { ref: scroller, className: 'ps-bsheet__scroll' },   /* the cards scroll here; the bar above them stays put */
          h('div', { className: 'ps-bsheet__card' },
            h('div', { ref: peekEl, className: 'ps-bsheet__peek' }, h('p', { className: 'ps-bsheet__title ps-t-label-md' }, p.title),
              can ? kids[0] : h('p', { className: 'ps-bsheet__none ps-t-body-md ps-c-tertiary' }, p.empty || 'None scheduled')),
            rest.length ? h('div', { className: 'ps-bsheet__rows' }, rest) : null),
          open && p.more ? p.more.map(function (g) {
            return h('div', { key: g.title, className: 'ps-bsheet__card' }, h('div', { className: 'ps-bsheet__peek' }, h('p', { className: 'ps-bsheet__title ps-t-label-md' }, g.title), g.items[0]),
              g.items.length > 1 ? h('div', { className: 'ps-bsheet__rows' }, g.items.slice(1)) : null);
          }) : null)));
  };

  /* BillsOptions: Monzo's card of ways in ("Track an existing payment", "Set up a new payment") — an icon on a tile, a title, a line under it,
     a chevron; lines between. items [{ icon, title, sub, onClick }] */
  PS.BillsOptions = function BillsOptions(p) {
    return h('div', { className: 'ps-bopts' }, p.items.map(function (it, i) {
      return h(m.button, Object.assign({ key: it.title, type: 'button', className: 'ps-bopts__row', onClick: it.onClick }, PS.press()),
        h('span', { className: 'ps-bopts__icon' }, h(PS.Icon, { name: it.icon, size: 20, color: 'var(--fg-on-emphasis)' })),
        h('span', { className: 'ps-bopts__text' }, h('span', { className: 'ps-t-label-md' }, it.title), h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, it.sub)),
        h(PS.Icon, { name: 'chevron-right', size: 16, color: 'tertiary' }));
    }));
  };

  /* BillsHero: the top of Monzo's "Add a payment" — an illustration (a calendar on a green disc), the title and a line under it. title · body */
  PS.BillsHero = function BillsHero(p) {
    return h('div', { className: 'ps-bhero' },
      h('span', { className: 'ps-bhero__art', 'aria-hidden': true }, h('span', { className: 'ps-bhero__disc' }, h(PS.Icon, { name: 'calendar', size: 40, color: 'var(--fg-on-emphasis)' })),
        h('span', { className: 'ps-bhero__plus' }, h(PS.Icon, { name: 'add', size: 20, color: 'var(--fg-on-accent)' }))),
      h('h1', { className: 'ps-t-title-md' }, p.title), p.body ? h('p', { className: 'ps-t-body-md ps-c-secondary' }, p.body) : null);
  };
  /* ---- Monzo's "Payment detail", for one bill (the bill-detail page) ---- */
  /* BillHead: the top of a bill's page — its big logo, the name with a line under it, the amount (small decimals) with its status under it
     (red when overdue), and a note across the bottom (a card's minimum). platform · dot · sub · amount (null: "Amount not set") · status
     { label, tone: negative | neutral } · note */
  PS.BillHead = function BillHead(p) {
    var st = p.status || {};
    return h('div', { className: 'ps-bhead' }, h(PS.BillLogo, { platform: p.platform, dot: p.dot, size: 'lg' }),
      h('div', { className: 'ps-bhead__row' },
        h('div', { className: 'ps-bhead__name' }, h('h1', { className: 'ps-t-title-md' }, p.platform), p.sub ? h('p', { className: 'ps-t-body-md ps-c-secondary' }, p.sub) : null),
        h('div', { className: 'ps-bhead__amt' },
          p.amount == null ? h('span', { className: 'ps-t-body-md ps-c-tertiary' }, 'Amount not set') : h(PS.Amount, { value: p.amount, num: 'lg', decNum: 'sm' }),
          st.label ? h('span', { className: PS.cx('ps-t-caption-sm', st.tone === 'negative' ? 'ps-c-negative' : 'ps-c-tertiary') }, st.label) : null)),
      p.note ? h('p', { className: 'ps-bhead__note ps-t-body-md ps-c-secondary' }, p.note) : null);
  };
  /* BillSection: a small capitals label over a white card of rows with lines between them (REMINDERS, GLOAN HISTORY…).
     label · plain (no card: the children bring their own, e.g. BillsOptions) · children */
  PS.BillSection = function BillSection(p) {
    return h('section', { className: 'ps-bsec' }, p.label ? h('p', { className: 'ps-bsec__label ps-t-caption-sm' }, p.label) : null,
      p.plain ? p.children : h('div', { className: 'ps-bsec__card' }, p.children));
  };
  /* BillFact: one line of a bill's page — a label (a small line under it) and its value on the right: text (tone link: Monzo's blue
     "Monthly"), a number or an amount. label · sub · value (node | text) · tone link */
  PS.BillFact = function BillFact(p) {
    return h('div', { className: 'ps-bfact' },
      h('span', { className: 'ps-bfact__label' }, h('span', { className: 'ps-t-body-lg' }, p.label), p.sub ? h('span', { className: 'ps-t-caption-xs ps-c-tertiary' }, p.sub) : null),
      h('span', { className: PS.cx('ps-bfact__value ps-t-body-lg', p.tone === 'link' && 'ps-c-link') }, p.value));
  };
  /* BillLink: a row of text that does something — Monzo's "Improve name or logo" (tone link) and "Something wrong? Get help" (danger).
     tone link | danger · onClick · children */
  PS.BillLink = function BillLink(p) {
    return h(m.button, Object.assign({ type: 'button', className: PS.cx('ps-blink ps-t-body-lg', p.tone === 'danger' ? 'ps-c-negative' : 'ps-c-link'), onClick: p.onClick }, PS.press()), p.children);
  };
})();
