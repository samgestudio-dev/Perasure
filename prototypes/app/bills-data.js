/* PeraSure app — Bills (the bill manager tab): sample bills from other platforms and the rules that turn them into a calendar (window.BD).
   In the app every bill comes from the backend: uploaded bills only after we've checked them by hand, bills typed in by the user at once.
   Spec: docs/superpowers/specs/2026-12-11-bills-planner-design.md · tests: tools/tests/bills-data.test.mjs (node --test tools/tests/)
   Rules (owner 2026-12-11): the PeraSure loan comes from CS.current (one set of numbers) and is first on its day · a credit card shows its
   statement balance and its minimum separately · instalments are typed in once and their later payments follow · payslips and bank statements
   are not bills (they live in Documents, not here) · an unknown amount is left out of totals, never counted as 0.
   Dates are 'YYYY-MM-DD' strings, counted in UTC so no time zone moves a day. Reads CS only inside functions, so the tests can load it alone.
   Series: { id, platform, kind: card | loan | utility | perasure, source: upload | manual | perasure, dot: 1..5 | 'brand',
             periods: [{ n, of (null for cards and monthly bills), dueISO, amount, minimum (cards; null when unknown), paid: false | 'full' | 'min' | ₱ }] }
   Occ (one payment): { id: seriesId-n, seriesId, platform, kind, source, dot, n, of, dueISO, amount, minimum, paid, pinned (the PeraSure loan) } */
window.BD = (function () {
  'use strict';
  var DAY = 864e5, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var TODAY = '2026-11-12';   /* = CS.loan.start, the app's today */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parts(iso) { var a = iso.split('-'); return { y: +a[0], m: +a[1] - 1, d: +a[2] }; }
  function iso(y, m, d) { var t = new Date(Date.UTC(y, m, d)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); }
  function days(a, b) { var p = parts(a), q = parts(b); return Math.round((Date.UTC(q.y, q.m, q.d) - Date.UTC(p.y, p.m, p.d)) / DAY); }
  /* the same day k months later; a day the month doesn't have becomes its last day (Jan 31 → Feb 28) */
  function addMonths(start, k) {
    var p = parts(start), y = p.y + Math.floor((p.m + k) / 12), m = (p.m + k) % 12, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return iso(y, m, Math.min(p.d, last));
  }
  function monthly(start, count, amount, paidUpTo) {
    var out = [];
    for (var i = 0; i < count; i++) out.push({ n: i + 1, of: count, dueISO: addMonths(start, i), amount: amount, minimum: null, paid: i < (paidUpTo || 0) ? 'full' : false });
    return out;
  }

  /* the sample bills (today is Nov 12, 2026) */
  function sample() {
    var meralco = [0, 1, 2].map(function (i) { return { n: i + 1, of: null, dueISO: addMonths('2026-11-20', i), amount: 2450, minimum: null, paid: false }; });
    return [
      { id: 'bpi', platform: 'BPI Visa', kind: 'card', source: 'upload', dot: 1, periods: [
        { n: 1, of: null, dueISO: '2026-10-25', amount: 6900, minimum: 700, paid: 'full' },
        { n: 2, of: null, dueISO: '2026-11-25', amount: 8200, minimum: 850, paid: false }] },
      { id: 'gloan', platform: 'GLoan', kind: 'loan', source: 'upload', dot: 2, periods: monthly('2026-08-08', 6, 2100, 3) },
      { id: 'spay', platform: 'SPayLater', kind: 'loan', source: 'upload', dot: 3, periods: monthly('2026-10-15', 4, 1240, 1) },
      { id: 'meralco', platform: 'Meralco', kind: 'utility', source: 'manual', dot: 4, periods: meralco }
    ];
  }

  /* the PeraSure loan being repaid, as a series (null when there is none) */
  function perasure(current) {
    if (!current) return null;
    return { id: 'perasure', platform: 'PeraSure', kind: 'perasure', source: 'perasure', dot: 'brand', periods: current.dues.map(function (d, i) {
      var t = new Date(d.due);
      return { n: i + 1, of: current.dues.length, dueISO: iso(t.getFullYear(), t.getMonth(), t.getDate()), amount: d.amount + (d.penalty || 0), minimum: null, paid: false, dueId: d.id };
    }) };
  }

  function occurrences(series, paid) {
    var out = [];
    (series || []).forEach(function (s) {
      if (!s) return;
      s.periods.forEach(function (p) {
        var id = s.id + '-' + p.n, mark = paid && Object.prototype.hasOwnProperty.call(paid, id) ? paid[id] : p.paid;
        out.push({ id: id, seriesId: s.id, platform: s.platform, kind: s.kind, source: s.source, dot: s.dot, n: p.n, of: p.of, dueISO: p.dueISO,
          amount: p.amount, minimum: p.minimum == null ? null : p.minimum, paid: mark || false, pinned: s.kind === 'perasure', dueId: p.dueId || null });
      });
    });
    return out.sort(function (a, b) { return a.dueISO < b.dueISO ? -1 : a.dueISO > b.dueISO ? 1 : (b.pinned - a.pinned); });
  }
  function first(list) { return list.slice().sort(function (a, b) { return b.pinned - a.pinned; }); }
  function onDay(occs, day) { return first(occs.filter(function (o) { return o.dueISO === day; })); }
  function inMonth(o, y, m) { var p = parts(o.dueISO); return p.y === y && p.m === m; }

  /* the dots of a month: one per platform on each day, the PeraSure loan first, at most 3 */
  function marks(occs, y, m) {
    var out = {};
    first(occs).forEach(function (o) {
      if (!inMonth(o, y, m)) return;
      var d = parts(o.dueISO).d, list = out[d] || (out[d] = []);
      if (list.indexOf(o.dot) < 0 && list.length < 3) list.push(o.dot);
    });
    return out;
  }

  function paidAmount(o) {
    if (!o.paid) return 0;
    if (o.paid === 'full') return o.amount || 0;
    if (o.paid === 'min') return o.minimum || 0;
    return +o.paid || 0;
  }
  /* a month's totals: what falls due (known amounts only), what is marked paid, what is left, and how many payments are overdue */
  function summary(occs, y, m, today) {
    var t = today || TODAY, due = 0, paid = 0, overdue = 0, end = iso(y, m + 1, 0);
    occs.forEach(function (o) {
      if (inMonth(o, y, m) && o.amount != null) { due += o.amount; paid += paidAmount(o); }
      if (!o.paid && o.dueISO <= end && o.dueISO < t && (inMonth(o, y, m) || o.dueISO < iso(y, m, 1))) overdue++;
    });
    return { due: due, paid: paid, left: due - paid, overdue: overdue };
  }
  /* Insights (owner, 2026-12-11; Monzo Trends "Balance"): what is left to repay at the end of each day of a month. To today it follows what
     is marked paid (a payment counts as paid on its due day); after today it is an estimate: each payment still to come is paid on its day.
     An overdue payment is not expected to go away by itself, so it stays in the line to the end. Known amounts only, as summary().
     → { days: [{ iso, left, est }], due, paid, coming, overdue: { amount, count } } */
  function trend(occs, y, m, today) {
    var t = today || TODAY, n = parts(iso(y, m + 1, 0)).d, mine = occs.filter(function (o) { return inMonth(o, y, m) && o.amount != null; });
    var due = 0, paid = 0, coming = 0, od = 0, odN = 0;
    mine.forEach(function (o) {
      var pd = paidAmount(o), rest = o.paid ? 0 : o.amount - pd;
      due += o.amount; paid += pd;
      if (rest > 0) { if (o.dueISO < t) { od += rest; odN++; } else coming += rest; }
    });
    var days = [];
    for (var d = 1; d <= n; d++) {
      var day = iso(y, m, d), left = due;
      mine.forEach(function (o) {
        if (o.dueISO > day) return;
        left -= paidAmount(o);
        if (day > t && !o.paid && o.dueISO >= t) left -= o.amount - paidAmount(o);   /* the estimate: paid on its day */
      });
      days.push({ iso: day, left: Math.round(left * 100) / 100, est: day > t });
    }
    return { days: days, due: due, paid: paid, coming: coming, overdue: { amount: od, count: odN } };
  }
  /* Insights · Year: each month from the first payment to the last (today's month included), with what falls due and what is paid */
  function year(occs, today) {
    var r = range(occs, today || TODAY), out = [];
    if (!r) return out;
    for (var k = r.min.y * 12 + r.min.m; k <= r.max.y * 12 + r.max.m; k++) {
      var y = Math.floor(k / 12), m = k % 12, s = summary(occs, y, m, today);
      out.push({ y: y, m: m, due: s.due, paid: s.paid });
    }
    return out;
  }
  function byPlatform(occs, y, m) {
    var rows = {}, order = [];
    occs.forEach(function (o) {
      if (!inMonth(o, y, m) || o.amount == null) return;
      var r = rows[o.seriesId];
      if (!r) { r = rows[o.seriesId] = { platform: o.platform, dot: o.dot, due: 0, paid: 0 }; order.push(r); }
      r.due += o.amount; r.paid += paidAmount(o);
    });
    return order.sort(function (a, b) { return b.due - a.due; });
  }
  /* the months that can be shown: the first payment's to the last one's, and today's month when today is given (Today must land inside) */
  function range(occs, today) {
    var all = (occs || []).map(function (o) { return o.dueISO; }).concat(today ? [today] : []);
    if (!all.length) return null;
    var lo = all[0], hi = all[0];
    all.forEach(function (d) { if (d < lo) lo = d; if (d > hi) hi = d; });
    var a = parts(lo), b = parts(hi);
    return { min: { y: a.y, m: a.m }, max: { y: b.y, m: b.m } };
  }
  function status(o, today) {
    if (o.paid) return { key: 'paid', label: 'Paid' };
    var left = days(today || TODAY, o.dueISO), p = parts(o.dueISO);
    if (left < 0) return { key: 'overdue', label: 'Overdue · ' + -left + ' day' + (left === -1 ? '' : 's') };
    if (left === 0) return { key: 'today', label: 'Due today' };
    if (left === 1) return { key: 'soon', label: 'Due tomorrow' };
    if (left <= 7) return { key: 'soon', label: 'Due in ' + left + ' days' };
    return { key: 'later', label: 'Due ' + MON[p.m] + ' ' + p.d };
  }
  function nextPeraSure(occs) {
    var list = occs.filter(function (o) { return o.kind === 'perasure' && !o.paid; });
    return list.length ? list[0] : null;
  }
  /* bills from other platforms still to pay, due today up to `within` days ahead (7), soonest first — Plus's "due this week" on Home */
  function dueSoon(occs, within, today) {
    var w = within == null ? 7 : within;
    return occs.filter(function (o) { var left = days(today || TODAY, o.dueISO); return o.kind !== 'perasure' && !o.paid && left >= 0 && left <= w; })
      .sort(function (a, b) { return a.dueISO < b.dueISO ? -1 : a.dueISO > b.dueISO ? 1 : 0; });
  }
  /* paying from Bills: tapping a payment ticks it and every unpaid one before it (owner: payments are paid in order) */
  function ticksFor(o, occs) {
    return occs.filter(function (x) { return x.seriesId === o.seriesId && !x.paid && x.n <= o.n; }).length;
  }

  /* the tabs of each mode (owner): Express and Plus 4 (Bills third) in version A; Bills only without Payment; version B 3 for everyone */
  var TAB = { home: { id: 'home', label: 'Home', icon: 'nav-home' }, payment: { id: 'payment', label: 'Payment', icon: 'nav-payment' },
    bills: { id: 'bills', label: 'Bills', icon: 'nav-bills' }, account: { id: 'account', label: 'Account', icon: 'nav-account' } };
  function tabs(mode, nav) {
    var ids = String(nav) === 'b' || mode === 'bills' ? ['home', 'bills', 'account'] : ['home', 'payment', 'bills', 'account'];
    return ids.map(function (k) { return TAB[k]; });
  }

  /* a bill typed in by hand → a series: a loan app's instalments month by month, a card's one statement, a monthly bill for 3 months */
  var seq = 0;
  /* keep: the bill being edited — the new one keeps its id (so marks as paid and reminders stay), its dot and its paid payments */
  function expand(f, taken, keep) {
    var used = taken || [1, 2, 3, 4], dot = 5;
    for (var k = 1; k <= 5; k++) if (used.indexOf(k) < 0) { dot = k; break; }
    var count = f.kind === 'loan' ? Math.max(1, +f.count || 1) : f.kind === 'card' || f.once ? 1 : 3,   /* once: "Just once" (the how-often step) */
      amount = f.amount == null || f.amount === '' || isNaN(+f.amount) ? null : +f.amount;   /* not typed: unknown, never 0 */
    var periods = [];
    for (var i = 0; i < count; i++) periods.push({ n: i + 1, of: f.kind === 'loan' ? count : null, dueISO: addMonths(f.dueISO, i), amount: amount,
      minimum: f.kind === 'card' && f.minimum != null && f.minimum !== '' ? +f.minimum : null, paid: false });
    if (keep) { periods.forEach(function (p) { var o = keep.periods[p.n - 1]; if (o && o.paid) p.paid = true; }); dot = keep.dot; }
    return { id: keep ? keep.id : 'm' + (++seq) + '-' + String(f.platform).toLowerCase().replace(/[^a-z0-9]+/g, ''), platform: f.platform, kind: f.kind, source: 'manual', dot: dot, periods: periods };
  }

  return { TODAY: TODAY, sample: sample, perasure: perasure, occurrences: occurrences, onDay: onDay, marks: marks, summary: summary, byPlatform: byPlatform, trend: trend, year: year,
    range: range, status: status, nextPeraSure: nextPeraSure, dueSoon: dueSoon, ticksFor: ticksFor, tabs: tabs, expand: expand, addMonths: addMonths, parts: parts, iso: iso, days: days };
})();
