/* PeraSure app — Bills: the bill manager tab and what hangs off it (spec docs/superpowers/specs/2026-12-11-bills-planner-design.md).
   The rules and sample bills are BD (bills-data.js); the PeraSure loan comes from CS.current. Pieces: shared/ps-ui/bills.js. */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, APP = window.APP, BD = window.BD, CS = window.CS, h = R.createElement, m = PS.m, T = APP.T;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONTHS = PS.MONTHS, DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function soon(what) { APP.say(what + ' isn’t part of the test app yet.'); }

  /* ---- the bills: the sample ones (Tune → Bills from other platforms), the ones typed in, minus the ones removed, and the PeraSure loan
     being repaid (not for Bills only: they have no loan). Uploads waiting for our check (S.pending) are not here: they show once checked. ---- */
  APP.billSeries = function () {
    var S = APP.S, list = (String(T.bills) === 'none' ? [] : BD.sample()).concat(S.added || []);
    if (S.mode !== 'bills') list.push(BD.perasure(CS.current));
    return list.filter(function (s) { return s && (S.removed || []).indexOf(s.id) < 0; });
  };
  APP.billOccs = function () { return BD.occurrences(APP.billSeries(), APP.S.paid); };
  APP.findOcc = function (id) { return APP.billOccs().filter(function (o) { return o.id === id; })[0] || null; };
  /* the day's title: 'Wed, Nov 25' (Today / Tomorrow in front when it is) */
  APP.dayTitle = function (iso) {
    var p = BD.parts(iso), d = new Date(Date.UTC(p.y, p.m, p.d)), n = BD.days(BD.TODAY, iso);
    return (n === 0 ? 'Today · ' : n === 1 ? 'Tomorrow · ' : '') + DAYS[d.getUTCDay()] + ', ' + MON[p.m] + ' ' + p.d;
  };
  function rowProps(o, onPay) {
    return { key: o.id, platform: o.platform, dot: o.dot, period: o.of ? o.n + ' of ' + o.of : null, amount: o.amount, minimum: o.kind === 'card' ? o.minimum : null,
      status: BD.status(o), source: o.source, pinned: o.pinned, onPay: onPay,
      onClick: function () { if (o.pinned) APP.open('paydetail', { id: o.dueId }); else APP.open('bill', { occId: o.id }); } };   /* a PeraSure payment opens the Payment detail it already has */
  }
  function payPeraSure(o) { if (APP.payFromBills) APP.payFromBills(o); else APP.set({ tab: APP.payTab() }); }
  function upload() { if (APP.screens['bill-upload']) APP.go('bill-upload'); else soon('Uploading a bill'); }
  function manual() { if (APP.screens['bill-manual']) APP.go('bill-manual'); else soon('Adding a bill'); }
  function add() { if (APP.screens['bill-add']) APP.go('bill-add'); else soon('Adding a bill'); }

  /* what the Bills tab remembers while the app is open: the month on show, the day picked, calendar or list */
  var mem = { y: null, m: null, sel: BD.TODAY, view: 'calendar' };

  /* ---- the Bills tab ---- */
  APP.tabs.bills = function Bills() {
    var S = APP.use(), occ = APP.billOccs(), outside = occ.filter(function (o) { return o.kind !== 'perasure'; });
    var t = BD.parts(BD.TODAY), st = R.useState(function () { return { y: mem.y == null ? t.y : mem.y, m: mem.m == null ? t.m : mem.m, sel: mem.sel, view: mem.view }; }), v = st[0];
    function set(patch) { var n = Object.assign({}, v, patch); mem = n; st[1](n); }
    var head = { flat: true, title: 'Bills', right: [APP.tune(), h(PS.Glass, { key: 'add', icon: 'add', iconSize: 18, label: 'Add a bill', onClick: add })] };
    var col = { colBottom: 120, className: 'app-bills', top: head };

    /* Express (or Plus) with nothing from other platforms yet: what Bills gives them (owner) */
    if (S.mode !== 'bills' && !outside.length && !S.pending.length) {
      var sample = BD.occurrences(BD.sample());
      return h(PS.Screen, col, h(PS.BillsPromo, { preview: { month: { y: t.y, m: t.m }, marks: BD.marks(sample, t.y, t.m), selected: BD.TODAY, today: BD.TODAY }, onUpload: upload, onManual: manual }));
    }
    /* Bills only with no bill yet */
    if (S.mode === 'bills' && !occ.length && !S.pending.length) {
      return h(PS.Screen, col, h(PS.EmptyState, { page: true, title: 'No bills yet', body: 'Upload a bill or add one by hand. It shows up on your calendar with its due date.' },
        h('div', { className: 'app-stack-8 app-bills__empty' }, h(PS.Button, { block: true, onClick: upload }, 'Upload a bill'), h(PS.Button, { block: true, variant: 'text', onClick: manual }, 'Add one by hand'))));
    }

    var r = BD.range(occ) || { min: { y: t.y, m: t.m }, max: { y: t.y, m: t.m } }, sum = BD.summary(occ, v.y, v.m);
    var pending = S.pending.length ? h(PS.Strip, { key: 'rev', icon: 'clock', title: S.pending.length + (S.pending.length === 1 ? ' bill' : ' bills') + ' in review', sub: 'Usually within 2–12 hours', chevron: true,
      onClick: function () { if (APP.screens['bills-review']) APP.go('bills-review'); else soon('The review list'); } }) : null;
    var summary = h(PS.Card, { key: 'sum', as: m.button, type: 'button', className: 'app-bills__sum', 'aria-label': 'See ' + MONTHS[v.m] + ' by platform', onClick: function () { APP.open('bills-month', { y: v.y, m: v.m }); } },
      h(PS.BillsSummary, sum));
    var toggle = h(PS.Segmented, { key: 'seg', id: 'bills-view', value: v.view, onChange: function (x) { set({ view: x }); }, items: [{ id: 'calendar', label: 'Calendar' }, { id: 'list', label: 'List' }] });

    var body;
    if (v.view === 'calendar') {
      var next = BD.nextPeraSure(occ), day = BD.onDay(occ, v.sel).filter(function (o) { return !next || o.id !== next.id; });
      body = [
        h(PS.Card, { key: 'cal' }, h(PS.BillsCalendar, { month: { y: v.y, m: v.m }, marks: BD.marks(occ, v.y, v.m), selected: v.sel, today: BD.TODAY, min: r.min, max: r.max,
          onSelect: function (d) { var p = BD.parts(d); set({ sel: d, y: p.y, m: p.m }); }, onMonth: function (mo) { set({ y: mo.y, m: mo.m }); } })),
        next ? h(PS.Card, { key: 'next' }, h(PS.BillsDay, { title: 'Your PeraSure loan · next payment' }, h(PS.BillRow, rowProps(next, function () { payPeraSure(next); })))) : null,   /* always on show (owner): it isn't tied to the day picked */
        h(PS.Card, { key: 'day' }, h(PS.BillsDay, { title: APP.dayTitle(v.sel) }, day.map(function (o) { return h(PS.BillRow, rowProps(o, o.pinned ? function () { payPeraSure(o); } : null)); })))];
    } else {
      /* the list: what is overdue first (any month), then the month's dates in order; paid ones keep their place, greyed */
      var late = occ.filter(function (o) { return BD.status(o).key === 'overdue'; }), lateIds = late.map(function (o) { return o.id; });
      var month = occ.filter(function (o) { var p = BD.parts(o.dueISO); return p.y === v.y && p.m === v.m && lateIds.indexOf(o.id) < 0; }), dates = [];
      month.forEach(function (o) { if (dates.indexOf(o.dueISO) < 0) dates.push(o.dueISO); });
      body = [h(PS.Card, { key: 'month', className: 'app-bills__month' },
        h('div', { className: 'app-bills__monthbar' },
          h(PS.Glass, { icon: 'chevron-left', label: 'Previous month', onClick: function () { var i = v.y * 12 + v.m - 1; if (i >= r.min.y * 12 + r.min.m) set({ y: Math.floor(i / 12), m: i % 12 }); } }),
          h('p', { className: 'ps-t-section-sm' }, MONTHS[v.m] + ' ' + v.y),
          h(PS.Glass, { icon: 'chevron-right', label: 'Next month', onClick: function () { var i = v.y * 12 + v.m + 1; if (i <= r.max.y * 12 + r.max.m) set({ y: Math.floor(i / 12), m: i % 12 }); } })),
        late.length ? h(PS.BillsDay, { title: 'Overdue', tone: 'negative' }, late.map(function (o) { return h(PS.BillRow, rowProps(o, o.pinned ? function () { payPeraSure(o); } : null)); })) : null,
        dates.length ? dates.map(function (d) { return h(PS.BillsDay, { key: d, title: APP.dayTitle(d) }, month.filter(function (o) { return o.dueISO === d; }).map(function (o) { return h(PS.BillRow, rowProps(o, o.pinned ? function () { payPeraSure(o); } : null)); })); })
          : late.length ? null : h(PS.BillsDay, { empty: 'Nothing due this month' }))];
    }
    return h(PS.Screen, col, h('div', { className: 'app-stack-12' }, pending, summary, toggle, body));
  };

  /* ---- one bill: what it is, its reminders, Mark as paid (with Undo), Edit (typed-in bills only), Delete ---- */
  var KIND = { card: 'Credit card', loan: 'Loan app', utility: 'Monthly bill' };
  function longDate(iso) { var p = BD.parts(iso); return MONTHS[p.m] + ' ' + p.d + ', ' + p.y; }
  function setPaid(id, val) { var n = Object.assign({}, APP.S.paid); if (val === undefined) delete n[id]; else n[id] = val; APP.set({ paid: n }); }
  function markPaid(o, val) {
    var before = Object.prototype.hasOwnProperty.call(APP.S.paid, o.id) ? APP.S.paid[o.id] : undefined;
    setPaid(o.id, val); APP.close();
    APP.say('Marked as paid', null, { label: 'Undo', onClick: function () { setPaid(o.id, before); } });
  }
  APP.reminders = function (seriesId) { return Object.assign({ d3: true, d1: true, d0: true }, (APP.S.reminders || {})[seriesId]); };   /* all on until changed (owner) */
  APP.sheet('bill', { kind: 'plain', label: 'Bill', className: 'ps-sheet--inset', render: function Bill(p) {
    var S = APP.use(), o = APP.findOcc(p.params.occId), cs = R.useState(null), choose = cs[0], ot = R.useState(''), other = ot[0];
    if (!o) return null;
    var st = BD.status(o), card = o.kind === 'card', rem = APP.reminders(o.seriesId), paid = !!o.paid;
    function remSet(k) { return function (on) { var r = Object.assign({}, S.reminders); r[o.seriesId] = Object.assign({}, rem); r[o.seriesId][k] = on; APP.set({ reminders: r }); }; }
    var rows = [{ label: 'Type', value: KIND[o.kind] || 'Bill' }, o.of ? { label: 'Payment', value: o.n + ' of ' + o.of } : null]
      .concat(card ? [{ label: 'Statement balance', value: o.amount == null ? 'Not set' : PS.money(o.amount) }, { label: 'Minimum payment', value: o.minimum == null ? 'Not set' : PS.money(o.minimum) }]
        : [{ label: 'Amount', value: o.amount == null ? 'Not set' : PS.money(o.amount) }])
      .concat([{ label: 'Due date', value: longDate(o.dueISO) }, { label: 'Status', value: paid ? (o.paid === 'min' ? 'Minimum paid' : typeof o.paid === 'number' ? PS.money(o.paid) + ' paid' : 'Paid') : st.label },
        { label: 'Added', value: o.source === 'manual' ? 'Added by you' : 'Uploaded · checked by us' }]).filter(Boolean);
    var pay;
    if (paid) pay = h(PS.Button, { block: true, variant: 'neutral', onClick: function () { setPaid(o.id, false); APP.close(); APP.say('Marked as not paid'); } }, 'Mark as not paid');
    else if (card && choose) {
      var amt = choose === 'full' ? o.amount : choose === 'min' ? o.minimum : +other, ok = amt > 0;
      pay = h('div', { className: 'app-stack-12' },
        h(PS.Segmented, { id: 'bill-paid', value: choose, onChange: cs[1], items: [{ id: 'full', label: 'Full' }, { id: 'min', label: 'Minimum' }, { id: 'other', label: 'Other' }] }),
        choose === 'other' ? h(PS.Field, { label: 'Amount paid', value: other, onChange: function (x) { ot[1](x.replace(/[^0-9.]/g, '')); }, inputMode: 'decimal', prefix: h('span', { className: 'ps-t-body-md' }, '₱'), autoFocus: true }) : null,
        h(PS.Button, { block: true, disabled: !ok, onClick: function () { markPaid(o, choose === 'other' ? amt : choose); } }, ok ? 'Mark ' + PS.money(amt) + ' as paid' : 'Mark as paid'));
    } else pay = h(PS.Button, { block: true, onClick: function () { if (card && o.minimum != null) cs[1]('full'); else markPaid(o, 'full'); } }, 'Mark as paid');
    return h(R.Fragment, null,
      h(PS.SheetHead, { title: o.platform, type: 'ps-t-title-16', onClose: APP.close }),
      h('div', { className: 'app-stack-12' },
        h(PS.Card, { className: 'ps-details' }, h(PS.Rows, { rows: rows })),
        h(PS.Card, null, h(PS.BillsDay, { title: 'Reminders' },
          h(PS.Switch, { key: 'd3', on: rem.d3, onChange: remSet('d3'), label: '3 days before' }),
          h(PS.Switch, { key: 'd1', on: rem.d1, onChange: remSet('d1'), label: '1 day before' }),
          h(PS.Switch, { key: 'd0', on: rem.d0, onChange: remSet('d0'), label: 'On the day' }))),
        pay,
        h('div', { className: 'app-bills__acts' },
          o.source === 'manual' ? h(PS.Button, { variant: 'text', onClick: function () { APP.close(); if (APP.screens['bill-manual']) APP.go('bill-manual', { seriesId: o.seriesId }); else soon('Editing a bill'); } }, 'Edit') : null,
          h(PS.Button, { variant: 'text', className: 'app-bills__del', onClick: function () { APP.open('bill-delete', { seriesId: o.seriesId }); } }, 'Delete'))));
  } });
  APP.sheet('bill-delete', { kind: 'card', label: 'Delete this bill', className: 'ps-confirm', render: function Del(p) {
    var se = APP.billSeries().filter(function (x) { return x.id === p.params.seriesId; })[0];
    if (!se) return null;
    var n = se.periods.length, body = 'This removes ' + (n === 1 ? 'it' : 'all ' + n + ' payments') + ' from your calendar and stops its reminders.'
      + (se.source === 'upload' ? ' You’ll need to upload it again and wait for us to check it.' : '');
    return h(PS.Confirm, { title: 'Delete ' + se.platform + '?', body: body, cancel: 'Cancel', ok: 'Delete', onClose: APP.close, onOk: function () {
      var S = APP.S;
      if (se.source === 'manual' && (S.added || []).some(function (x) { return x.id === se.id; })) APP.set({ added: S.added.filter(function (x) { return x.id !== se.id; }), sheet: null });
      else APP.set({ removed: (S.removed || []).concat([se.id]), sheet: null });
      APP.say(se.platform + ' deleted');
    } });
  } });

  /* ---- the month by platform (tap the totals) ---- */
  APP.sheet('bills-month', { kind: 'plain', label: 'This month by platform', className: 'ps-sheet--inset', render: function Month(p) {
    var y = p.params.y, mo = p.params.m, rows = BD.byPlatform(APP.billOccs(), y, mo);
    return h(R.Fragment, null,
      h(PS.SheetHead, { title: MONTHS[mo] + ' by platform', type: 'ps-t-title-16', onClose: APP.close }),
      h(PS.Card, { className: 'ps-details' }, rows.length ? h(PS.Rows, { rows: rows.map(function (x) { return { label: x.platform, value: PS.money(x.due) + (x.paid ? ' · ' + PS.money(x.paid) + ' paid' : '') }; }) })
        : h('p', { className: 'ps-t-body-md ps-c-tertiary' }, 'Nothing due this month')));
  } });
})();
