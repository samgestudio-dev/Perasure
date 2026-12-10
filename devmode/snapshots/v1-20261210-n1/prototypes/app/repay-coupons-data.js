/* PeraSure app — repayment coupons: sample coupons and their rules (window.RC). Not the loan coupons of coupons-data.js (window.CS):
   those are used when ordering a loan; these take money off a repayment. In the app every coupon and number comes from the backend.
   Spec: docs/superpowers/specs/2026-12-09-repayment-coupon-design.md · tests: tools/tests/repay-coupons.test.mjs (node --test tools/tests/*.test.mjs)
   Rules (owner 2026-12-09): one coupon per payment, one payment per coupon · amount / percent coupons take money off interest + service fee
   only (never principal, never below 0) · penalty coupons only off a charged penalty · used up only when the payment goes through.
   A due is a payment of CS.current.dues: { id, amount (principal + interest + fee), interest, fee, penalty, late } — paid in order.
   Reads CS / PS only inside functions, so the tests can load this file alone. */
window.RC = (function () {
  'use strict';
  var NOW = Date.now(), DAY = 864e5;
  function money(n) { return window.PS.money(n); }
  function round2(n) { return Math.round(n * 100) / 100; }

  /* Coupon: { id, type: amount | percent | penaltyCut | penaltyWaive, off (₱), pct (%), value ('₱50 OFF'), label (what it is on),
     min (the payment, penalty included, must be at least this) · when: late | onTime · loan (only for the loan from this date) · until · expiresAt } */
  var FEES = 'Interest and service fee', LATE = 'Late payment fee';
  var ALL = [
    { id: 'r50', type: 'amount', off: 50, value: '₱50 OFF', label: FEES, until: 'Dec 31, 2026', expiresAt: NOW + 22 * DAY },
    { id: 'r20', type: 'percent', pct: 20, value: '20% OFF', label: FEES, when: 'onTime', until: 'Dec 10, 2026', expiresAt: NOW + 20 * 3600e3 },
    { id: 'r100', type: 'amount', off: 100, value: '₱100 OFF', label: FEES, min: 1300, until: 'Dec 20, 2026', expiresAt: NOW + 11 * DAY },
    { id: 'rwaive', type: 'penaltyWaive', value: '100% OFF', label: LATE, until: 'Dec 15, 2026', expiresAt: NOW + 6 * DAY },
    { id: 'rcut', type: 'penaltyCut', off: 30, value: '₱30 OFF', label: LATE, when: 'late', until: 'Dec 25, 2026', expiresAt: NOW + 16 * DAY },
    { id: 'r150', type: 'amount', off: 150, value: '₱150 OFF', label: FEES, min: 2000, until: 'Jan 15, 2027', expiresAt: NOW + 37 * DAY }
  ];
  var SETS = { '0': [], '1': ['r50'], '3': ['r50', 'r20', 'r100'], '6': ALL.map(function (c) { return c.id; }), bad: ['rwaive', 'rcut', 'r150'] };
  var used = {};

  /* coupons(set): the coupons of Tune → Repayment coupons (0 | 1 | 3 | 6 | bad: ones the Repaying state can't use), minus used ones */
  function coupons(set) {
    var ids = SETS[String(set == null ? '3' : set)] || SETS['3'];
    return ALL.filter(function (c) { return ids.indexOf(c.id) >= 0 && !used[c.id]; });
  }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  /* save: what the coupon takes off this payment (before checking whether it may be used there) */
  function save(c, d) {
    var fees = (d.interest || 0) + (d.fee || 0), pen = d.penalty || 0;
    if (c.type === 'amount') return round2(Math.min(c.off, fees));
    if (c.type === 'percent') return round2(fees * c.pct / 100);
    if (c.type === 'penaltyCut') return round2(Math.min(c.off, pen));
    if (c.type === 'penaltyWaive') return round2(pen);
    return 0;
  }
  /* why: the reason this coupon can't be used on this payment, or null */
  function why(c, d) {
    var penalty = c.type === 'penaltyCut' || c.type === 'penaltyWaive';
    if (c.when === 'late' && !d.late) return 'Only for overdue payments';
    if (c.when === 'onTime' && d.late) return 'Only for payments that aren’t overdue';
    if (penalty && !d.penalty) return 'Only for payments with a late payment fee';
    if (c.min && d.amount + (d.penalty || 0) < c.min) return 'For payments of ' + money(c.min) + ' or more';
    var CS = window.CS;
    if (c.loan && CS && CS.current && c.loan !== CS.current.date) return 'Only for your loan from ' + c.loan;
    if (!(save(c, d) > 0)) return 'Nothing to take off this payment';
    return null;
  }
  function fits(c, d) { return why(c, d) === null; }

  /* assign: the best one-to-one match of coupons to dues (most taken off in all). Depth first over the dues in order; each tries its
     coupons from the soonest to expire, then none; only a strictly bigger total replaces the best so far — so on a tie the earlier
     payment gets the coupon, and the coupon that expires sooner is used. */
  function assign(dues, list) {
    var order = list.slice().sort(function (a, b) { return (a.expiresAt || 0) - (b.expiresAt || 0); });
    var best = { total: -1, map: {} }, cur = {}, taken = {};
    function go(i, total) {
      if (i === dues.length) { if (total > best.total + 0.004) best = { total: total, map: Object.assign({}, cur) }; return; }
      var d = dues[i];
      order.forEach(function (c) {
        if (taken[c.id] || !fits(c, d)) return;
        taken[c.id] = true; cur[d.id] = c.id;
        go(i + 1, total + save(c, d));
        delete cur[d.id]; taken[c.id] = false;
      });
      go(i + 1, total);
    }
    go(0, 0);
    return best.map;
  }

  /* defaultSelection: how many payments (from the first) the Payment tab ticks — the first payable one (production rule, PHL-1699: was every
     overdue one), then
     one more at a time while the best match then uses one more coupon (owner: as many as there are coupons, but every payment ticked for
     a coupon really uses one more — not one that only takes a coupon off an earlier payment) */
  function nUsed(map) { return Object.keys(map).length; }
  function defaultSelection(dues, list) {
    var n = Math.min(dues.length, 1);
    while (n < dues.length && nUsed(assign(dues.slice(0, n + 1), list)) > nUsed(assign(dues.slice(0, n), list))) n++;
    return n;
  }
  /* release: unticking keeps only the coupons of the first `count` payments */
  function release(binding, count, dues) {
    var out = {};
    dues.slice(0, count).forEach(function (d) { if (binding[d.id]) out[d.id] = binding[d.id]; });
    return out;
  }
  /* fill: each ticked payment from `from` (default 0) without a coupon, in order, gets the free coupon that takes off the most there (tie:
     expires sooner). The Payment tab passes the first newly ticked one, so payments the user left without a coupon stay that way (spec) */
  function fill(binding, count, dues, list, from) {
    var out = Object.assign({}, binding), busy = {};
    Object.keys(out).forEach(function (k) { busy[out[k]] = true; });
    dues.slice(from || 0, count).forEach(function (d) {
      if (out[d.id]) return;
      var top = null, topV = 0;
      list.forEach(function (c) {
        if (busy[c.id] || !fits(c, d)) return;
        var v = save(c, d);
        if (v > topV + 0.004 || (top && Math.abs(v - topV) <= 0.004 && (c.expiresAt || 0) < (top.expiresAt || 0))) { top = c; topV = v; }
      });
      if (top) { out[d.id] = top.id; busy[top.id] = true; }
    });
    return out;
  }
  /* bind: put a coupon on one payment (null: none); a coupon on another payment moves here and leaves that one without */
  function bind(binding, dueId, couponId) {
    var out = {}, from = null;
    Object.keys(binding).forEach(function (k) {
      if (k === dueId) return;
      if (couponId && binding[k] === couponId) { from = k; return; }
      out[k] = binding[k];
    });
    if (couponId) out[dueId] = couponId;
    return { binding: out, movedFrom: from };
  }
  /* each: what one payment comes to — { due, coupon, save, total (amount + penalty − save), was } */
  function each(d, binding, list) {
    var c = binding[d.id] ? byId(list, binding[d.id]) : null, s = c && fits(c, d) ? save(c, d) : 0, was = round2(d.amount + (d.penalty || 0));
    return { due: d, coupon: s ? c : null, save: s, total: round2(was - s), was: was };
  }
  /* totals of the first `count` payments */
  function totals(dues, count, binding, list) {
    var t = { total: 0, was: 0, saved: 0, count: 0 };
    dues.slice(0, count).forEach(function (d) {
      var e = each(d, binding, list);
      t.total += e.total; t.was += e.was; t.saved += e.save; if (e.coupon) t.count++;
    });
    return { total: round2(t.total), was: round2(t.was), saved: round2(t.saved), count: t.count };
  }
  /* free coupons that could go on this payment (not on another one) */
  function freeFor(d, binding, list) {
    var busy = {};
    Object.keys(binding).forEach(function (k) { if (k !== d.id) busy[binding[k]] = true; });
    return list.filter(function (c) { return !busy[c.id] && fits(c, d); });
  }
  /* art: the coupon picture (PS.CouponArt type) */
  function art(c) { return c.type === 'percent' || c.type === 'penaltyWaive' ? 'percent' : 'amount'; }
  /* top: the biggest face value among these coupons, as the coupon's title shows it without 'OFF' ('25%', '₱50'), or null — home's
     payment card: "Save up to …" (owner 2026-12-10). Plain numbers compared (₱50 beats 25%; a late-fee waive counts as 100), no rule
     checked (minimum, on time, penalty); a tie shows the ₱ amount. */
  function face(c) { return c.type === 'percent' ? c.pct : c.type === 'penaltyWaive' ? 100 : c.off || 0; }
  function pctType(c) { return c.type === 'percent' || c.type === 'penaltyWaive'; }
  function top(list) {
    var best = null;
    (list || []).forEach(function (c) {
      if (!best || face(c) > face(best) || (face(c) === face(best) && pctType(best) && !pctType(c))) best = c;
    });
    return best ? String(best.value).replace(/\s*OFF$/i, '') : null;
  }
  /* redeem: the payment went through — these coupons are used */
  function redeem(ids) { ids.forEach(function (id) { used[id] = true; }); }

  return { coupons: coupons, byId: byId, save: save, why: why, fits: fits, assign: assign, defaultSelection: defaultSelection, release: release,
    fill: fill, bind: bind, each: each, totals: totals, freeFor: freeFor, art: art, top: top, redeem: redeem };
})();
