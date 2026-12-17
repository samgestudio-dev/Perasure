/* PeraSure app — Bills: the bill manager tab and what hangs off it (spec docs/superpowers/specs/2026-12-11-bills-planner-design.md).
   The rules and sample bills are BD (bills-data.js); the PeraSure loan comes from CS.current. Pieces: shared/ps-ui/bills.js. */
(function () {
  'use strict';
  var AD = window.AD, R = window.React, PS = window.PS, APP = window.APP, BD = window.BD, CS = window.CS, h = R.createElement, m = PS.m, T = APP.T;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONTHS = PS.MONTHS, DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function soon(what) { APP.say(what + ' isn’t part of the test app yet.'); }

  /* ---- the bills: the sample ones (Tune → Bills from other platforms; Plus and Bills only — Express hasn't added any yet, so its Bills tab is
     the intro page that asks for a bill, spec §6, owner 2026-12-14), the ones typed in, minus the ones removed, and the PeraSure loan
     being repaid (not for Bills only: they have no loan). Uploads waiting for our check (S.pending) are not here: they show once checked. ---- */
  APP.billSeries = function () {
    var S = APP.S, added = S.added || [], ids = added.map(function (x) { return x.id; });
    var list = (String(T.bills) === 'none' || S.fresh || S.mode === 'express' || S.mode === 'choose' ? [] : BD.sample()).filter(function (x) { return ids.indexOf(x.id) < 0; }).concat(added);   /* fresh: just signed up on the choice page, no bills yet; a sample bill edited is replaced by its edit (same id) */
    if (S.mode !== 'bills' && S.repay) list.push(BD.perasure(CS.current));   /* only a loan being repaid (not one in review or failed) */
    return list.filter(function (s) { return s && (S.removed || []).indexOf(s.id) < 0; });
  };
  APP.billOccs = function () { return BD.occurrences(APP.billSeries(), APP.S.paid); };
  APP.findOcc = function (id) { return APP.billOccs().filter(function (o) { return o.id === id; })[0] || null; };
  /* the day's title: 'Wed, Nov 25' (Today / Tomorrow in front when it is) */
  APP.dayTitle = function (iso) {
    var p = BD.parts(iso), d = new Date(Date.UTC(p.y, p.m, p.d)), n = BD.days(BD.TODAY, iso);
    return (n === 0 ? 'Today · ' : n === 1 ? 'Tomorrow · ' : '') + DAYS[d.getUTCDay()] + ', ' + MON[p.m] + ' ' + p.d;
  };
  /* Monzo's rows: a bill's line under its name ("4 of 6 · Nov 8", "Monthly on the 25th"), its next payment (overdue first, else the next unpaid) */
  var DAYSFULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function ord(d) { var x = ['th', 'st', 'nd', 'rd'], v = d % 100; return d + (x[(v - 20) % 10] || x[v] || x[0]); }
  function subOf(o) { var p = BD.parts(o.dueISO); return o.of ? o.n + ' of ' + o.of + ' · ' + MON[p.m] + ' ' + p.d : 'Monthly on the ' + ord(p.d); }
  function itemProps(o) {   /* every row, the PeraSure loan too, opens its page with a chevron; no Pay in the list (owner, 2026-12-11) */
    return { key: o.id, platform: o.platform, dot: o.dot, sub: subOf(o), amount: o.amount, minimum: o.kind === 'card' ? o.minimum : null, status: BD.status(o),
      onClick: function () { APP.go('bill-detail', { occId: o.id }, 'sheet'); } };   /* Monzo: a bill opens its own page, rising as a sheet (owner, 2026-12-11) */
  }
  function nextOf(occ, sid) {
    var mine = occ.filter(function (o) { return o.seriesId === sid; }), open = mine.filter(function (o) { return !o.paid; });
    return open.filter(function (o) { return BD.status(o).key === 'overdue'; })[0] || open[0] || mine[mine.length - 1] || null;
  }
  APP.fullDay = function (iso) { var p = BD.parts(iso), d = new Date(Date.UTC(p.y, p.m, p.d)); return DAYSFULL[d.getUTCDay()] + ', ' + MONTHS[p.m] + ' ' + p.d; };
  function payPeraSure(o) { APP.payFromBills(o); }
  /* a group as on every PeraSure page: the uppercase label above a card, rows split by a line (PS.Section + PS.Card + PS.Rows) */
  function group(key, label, nodes, empty) {
    return h(PS.Section, { key: key, label: label }, h(PS.Card, null, nodes.length ? h(PS.Rows, { rows: nodes.map(function (n) { return { node: n }; }) })
      : h('p', { className: 'ps-t-body-md ps-c-tertiary' }, empty)));
  }
  /* paying a PeraSure payment from Bills ticks it and every unpaid one before it (BD.ticksFor), then shows them: the Payment tab (version A),
     or the repay list at the top of Bills (version B, no Payment tab) */
  var billsScroll = { current: null };
  APP.payFromBills = function (o) {
    APP.set({ payTicks: BD.ticksFor(o, APP.billOccs()) });
    if (APP.hasTab('payment')) { APP.home('payment', 1); return; }
    APP.set({ billsView: 'list' });   /* version B: the List tab, its repay list on top */
    if (APP.S.stack.length > 1) APP.home('bills', -1);   /* from a bill's page: back to Bills */
    var el = billsScroll.current; if (el) el.scrollTo({ top: 0, behavior: PS.reduce ? 'auto' : 'smooth' });
  };
  function upload() { if (APP.screens['bill-upload']) APP.go('bill-upload'); else soon('Uploading a bill'); }
  function manual() { if (APP.screens['bill-manual']) APP.go('bill-manual'); else soon('Adding a bill'); }
  function add() { if (APP.screens['bill-add']) APP.go('bill-add'); else soon('Adding a bill'); }

  /* what the Bills tab remembers while the app is open: the month on show, the day picked, calendar or list */
  var mem = { y: null, m: null, sel: BD.TODAY };   /* the tab (List · Calendar · Insights) is S.billsView */

  /* ---- the Bills tab ---- */
  APP.tabs.bills = function Bills() {
    var S = APP.use(), occ = APP.billOccs(), outside = occ.filter(function (o) { return o.kind !== 'perasure'; });
    var t = BD.parts(BD.TODAY), view = S.billsView || 'list', cal = useCalendar(S, occ);

    var mn = R.useState(false), menu = mn[0], moreRef = R.useRef(null);
    /* a bill just typed in: show its first payment (S.billsFocus, set by bill-manual) */
    /* a bill just typed in opens the Calendar tab on its first payment (useCalendar reads S.billsFocus) */
    /* the bar: ⋯ (Your loans, Paid bills, Documents) on the left, Tune and + on the right — the title stays in the middle.
       Your loans (every loan and card in one place) moved from the right into ⋯ (owner, 2026-12-14) */
    var MENU = { 'Your loans': 'bills-loans', 'Paid bills': 'paid-bills', 'Documents': 'documents' };
    var head = { flat: true, title: 'Bills',
      left: [h('span', { key: 'more', ref: moreRef }, h(PS.Glass, { icon: 'more-horizontal', iconSize: 18, label: 'More', onClick: function () { mn[1](true); } })),
        h(PS.Popover, { key: 'menu', open: menu, anchor: moreRef, options: Object.keys(MENU), onClose: function () { mn[1](false); },
          onPick: function (x) { mn[1](false); APP.go(MENU[x]); } })],
      right: [APP.tune(), h(PS.Glass, { key: 'add', icon: 'add', iconSize: 18, label: 'Add a bill', onClick: add })] };
    var col = { colBottom: 120, className: 'app-bills', top: head, scrollRef: billsScroll };
    /* version B: the loan is repaid here, at the top (APP.RepayList, the Payment tab's list); the pinned "next payment" row goes */
    var repayHere = !APP.hasTab('payment') && S.mode !== 'bills' && S.repay && AD.dues.length;
    var repay = repayHere ? h('div', { key: 'repay', className: 'app-stack-8' }, h(PS.SectionLabel, null, 'YOUR PERASURE LOAN'), h(APP.RepayList)) : null;

    /* Express (or Plus) with nothing from other platforms yet: what Bills gives them (owner) */
    if (S.mode !== 'bills' && !outside.length && !S.pending.length) {
      var sample = BD.occurrences(BD.sample());
      /* Express: the case for Plus (PS.PlusPitch, owner 2026-12-14). Plus with nothing added yet keeps the bill tool's intro, archived as Plus pitch plan B (owner 2026-12-17: Plus users always have bills) */
      /* not finished applying yet (new): Upgrade to Plus carries on with the application, the bill comes at its end (owner, 2026-12-14) */
      var notApplied = S.user === 'new' || S.user === 'guest';
      var upgrade = function () { APP.set({ path: 'plus' }); if (!APP.signedIn()) APP.go('login'); else APP.apply(); };
      /* bills sent back (Plus rejected): Upload a bill goes straight to the Plus bills page, not the bill tool's upload (owner, 2026-12-16) */
      var plusAgain = function () { APP.go('plus-upload', { from: 'upgrade' }); };
      var promo = S.mode === 'express' ? h(PS.PlusPitch, { key: 'promo', step: notApplied ? 'apply' : 'upload', onUpgrade: upgrade, onUpload: S.plus === 'rejected' ? plusAgain : upload, onManual: manual })
        : h(PS.BillsPromo, { key: 'promo', preview: { month: { y: t.y, m: t.m }, marks: BD.marks(sample, t.y, t.m), selected: BD.TODAY, today: BD.TODAY }, onUpload: upload, onManual: manual });
      return h(PS.Screen, col, repay ? h('div', { className: 'app-stack-12' }, repay, promo) : promo);   /* version B: Bills is the only place to repay, so the loan stays on top */
    }
    /* bills sent and still in review, nothing on the calendar yet (a Plus application with its bills, owner 2026-12-17): what we're
       checking, not three empty view tabs (PS.BillsInReview) */
    if (!occ.length && S.pending.length) {
      return h(PS.Screen, col, h('div', { className: 'app-stack-20' }, repay, h(PS.BillsInReview, { items: S.pending }),
        h(PS.Button, { block: true, onClick: add }, 'Add a bill')));
    }
    /* Bills only with no bill yet */
    if (S.mode === 'bills' && !occ.length && !S.pending.length) {
      return h(PS.Screen, col, h(PS.EmptyState, { page: true, title: 'No bills yet', body: 'Upload a bill or add one by hand. It shows up on your calendar with its due date.' },
        h(PS.Button, { block: true, onClick: upload }, 'Upload a bill'), h(PS.Button, { block: true, variant: 'text', onClick: manual }, 'Add one by hand')));
    }

    /* a tool with three views (owner, 2026-12-11; Monzo Trends): List · Calendar · Insights as small tabs (PS.ViewTabs) at the top of the
       content — they scroll with the page, not part of the header */
    var tabs = h(PS.ViewTabs, { key: 'tabs', id: 'app-bills', even: true, value: view, onChange: function (x) { APP.set({ billsView: x }); },
      items: [{ id: 'list', label: 'List', icon: 'list' }, { id: 'calendar', label: 'Calendar', icon: 'calendar' }, { id: 'insights', label: 'Insights', icon: 'chart-bars' }] });
    var withTabs = function (body) { return h('div', { className: 'app-stack-12' }, tabs, body); };
    if (view === 'calendar') return h(PS.Screen, Object.assign({}, col, { colBottom: cal.room, overlay: cal.sheet }), withTabs(cal.body));
    if (view === 'insights') return h(PS.Screen, col, withTabs(h(Insights, { occ: occ })));

    /* List (Monzo's "Scheduled" page): the PeraSure loan, every bill by its next payment (overdue first), then Add a bill */
    var next = BD.nextPeraSure(occ);
    var pending = S.pending.length ? h(PS.Strip, { key: 'rev', icon: 'clock', title: S.pending.length + (S.pending.length === 1 ? ' bill' : ' bills') + ' in review', sub: 'Usually within 2–12 hours', chevron: true,
      onClick: function () { if (APP.screens['bills-review']) APP.go('bills-review'); else soon('The review list'); } }) : null;
    var loan = next && !repayHere ? group('loan', 'Your PeraSure loan', [h(PS.BillItem, itemProps(next))]) : null;
    var mine = APP.billSeries().filter(function (x) { return x.kind !== 'perasure'; }).map(function (x) { return nextOf(occ, x.id); }).filter(Boolean)
      .sort(function (a, b) { var la = BD.status(a).key === 'overdue', lb = BD.status(b).key === 'overdue'; return la !== lb ? (la ? -1 : 1) : a.dueISO < b.dueISO ? -1 : 1; });
    var list = mine.length ? group('list', 'Bills and loan apps', mine.map(function (o) { return h(PS.BillItem, itemProps(o)); })) : null;
    /* the Payment tab's rhythm: 12 between the cards up top, 20 between groups, 8 under a label */
    return h(PS.Screen, col, withTabs(h('div', { className: 'app-stack-20' }, repay, pending, loan, list,
      h(PS.Button, { key: 'add', block: true, onClick: add }, 'Add a bill'))));   /* no See paid bills under it (owner, 2026-12-11): Insights links there */
  };

  /* ---- the Calendar tab (Monzo's bills calendar): the month with each day's logo and total, the picked day's bills in a sheet docked above the
     tab bar. A hook, so the Bills tab can put the sheet in its Screen's overlay; it runs on every tab (hooks keep their order). ---- */
  function useCalendar(S, occ) {
    var t = BD.parts(BD.TODAY);
    var st = R.useState(function () { return { y: mem.y == null ? t.y : mem.y, m: mem.m == null ? t.m : mem.m, sel: mem.sel }; }), v = st[0];
    function set(patch) { var n = Object.assign({}, v, patch); mem = Object.assign({}, mem, n); st[1](n); }
    R.useEffect(function () { if (S.billsFocus) { var p = BD.parts(S.billsFocus); set({ sel: S.billsFocus, y: p.y, m: p.m }); APP.set({ billsFocus: null }); } }, [S.billsFocus]);
    var os = R.useState(false), pk = R.useState(160);   /* the docked sheet: expanded? · its docked height (the page keeps that much room) */
    R.useEffect(function () { os[1](false); }, [v.sel, S.billsView]);   /* another day or tab: the sheet docks again */
    var r = BD.range(occ, BD.TODAY);
    var inMonth = occ.filter(function (o) { var p = BD.parts(o.dueISO); return p.y === v.y && p.m === v.m; });
    var days = {};
    inMonth.slice().sort(function (a, b) { return (b.kind === 'perasure') - (a.kind === 'perasure'); }).forEach(function (o) {
      var d = BD.parts(o.dueISO).d, x = days[d] || (days[d] = { platform: o.platform, dot: o.dot, amount: null, count: 0 });
      x.count++; if (o.amount != null) x.amount = (x.amount || 0) + o.amount;
    });
    /* the sheet's day: the picked one, or — when nothing is due on it — the day of the next payment still to pay (from the picked day, never
       before today); no "None scheduled" (owner, 2026-12-11) */
    var byKind = function (a, b) { return (b.kind === 'perasure') - (a.kind === 'perasure'); };
    var day = BD.onDay(occ, v.sel).slice().sort(byKind), shown = v.sel;
    if (!day.length) {
      var from = v.sel > BD.TODAY ? v.sel : BD.TODAY;
      var nx = occ.filter(function (o) { return !o.paid && o.dueISO >= from; }).sort(function (a, b) { return a.dueISO < b.dueISO ? -1 : 1; })[0];
      if (nx) { shown = nx.dueISO; day = BD.onDay(occ, shown).slice().sort(byKind); }   /* no note over it (owner, 2026-12-11): its own date says it */
    }
    /* the card's rows (Monzo's dated list, owner 2026-12-11): logo, name, amount — no "2 of 4 · Nov 15", no card minimum, no chevron
       (overdue or paid still shows under the amount) */
    var dayItem = function (o) { return h(PS.BillItem, Object.assign(itemProps(o), { sub: null, minimum: null, chevron: false, logoSize: 'md', amountSize: 'sm' })); };
    var groups = {}, more = [];   /* open, the sheet lists the later days of that month only, never earlier ones (owner, 2026-12-11) */
    occ.forEach(function (o) { if (o.dueISO > shown && o.dueISO.slice(0, 7) === shown.slice(0, 7)) (groups[o.dueISO] = groups[o.dueISO] || []).push(o); });
    Object.keys(groups).sort().forEach(function (d) { more.push({ title: APP.fullDay(d), items: groups[d].map(dayItem) }); });
    var sheet = h(PS.BillsSheet, { nav: true, title: APP.fullDay(shown), more: more, open: os[0], onOpen: os[1], onPeek: function (x) { if (Math.abs(x - pk[0]) > 1) pk[1](x); } },
      day.map(dayItem));
    var body = r ? h(PS.Card, null, h(PS.BillsMonth, { month: { y: v.y, m: v.m }, days: days, selected: v.sel, today: BD.TODAY, min: r.min, max: r.max,
      onSelect: function (d) { var p = BD.parts(d); set({ sel: d, y: p.y, m: p.m }); }, onMonth: function (mo) { set({ y: mo.y, m: mo.m }); } })) : null;
    /* the room under the calendar: the docked sheet's height as onPeek gives it (it already counts the tab bar and the home-indicator
       space under it, so take off --sb, which an edge-to-edge page adds again) + 12 (gap-md) between the calendar and the sheet.
       Was + 24 + 68, which counted the tab bar twice: a ~92 px gap (owner, 2026-12-14: too big) */
    var de = document.documentElement, sb = de.classList.contains('ps-edge') ? parseFloat(getComputedStyle(de).getPropertyValue('--sb')) || 0 : 0;
    return { body: body, sheet: sheet, room: Math.max(0, Math.round(pk[0]) - sb) + 12 };
  }

  /* ---- the Insights tab (owner, 2026-12-11; Monzo Trends "Balance"): the repayment pressure — what's left to repay over this month (a line,
     BD.trend) or each month (bars, BD.year), Month | Year, then the breakdown ---- */
  function heaviestWeek(list) {   /* the Monday-to-Sunday week with the most to repay */
    var wk = {};
    list.forEach(function (o) {
      if (o.amount == null) return;
      var p = BD.parts(o.dueISO), wd = (new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay() + 6) % 7, k = BD.iso(p.y, p.m, p.d - wd);
      wk[k] = (wk[k] || 0) + o.amount;
    });
    var best = null; Object.keys(wk).forEach(function (k) { if (!best || wk[k] > wk[best]) best = k; });
    if (!best) return null;
    var a = BD.parts(best), z = BD.parts(BD.iso(a.y, a.m, a.d + 6));
    return { amount: wk[best], label: MON[a.m] + ' ' + a.d + ' – ' + (z.m === a.m ? '' : MON[z.m] + ' ') + z.d };
  }
  function Insights(p) {
    var occ = p.occ, t = BD.parts(BD.TODAY);
    var sp = R.useState(mem.span || 'month'), span = sp[0], sd = R.useState(null), sm = R.useState(null);
    function setSpan(x) { mem.span = x; sp[1](x); sd[1](null); sm[1](null); }
    var many = function (n) { return n + (n === 1 ? ' payment' : ' payments'); };
    var chart, rows;
    if (span === 'month') {
      var tr = BD.trend(occ, t.y, t.m), mine = occ.filter(function (o) { return o.dueISO.slice(0, 7) === BD.TODAY.slice(0, 7); });
      var paidN = mine.filter(function (o) { return o.paid; }).length, comingN = mine.filter(function (o) { return !o.paid && o.dueISO >= BD.TODAY; }).length;
      var wk = heaviestWeek(mine);
      chart = h(PS.BillsTrend, { days: tr.days, title: MONTHS[t.m], sub: '1–' + tr.days.length + ' ' + MON[t.m], value: tr.due - tr.paid, caption: 'Still to pay', sel: sd[0], onSelect: sd[1],
        dayNote: function (d) { var due = BD.onDay(occ, d).reduce(function (a, o) { return a + (o.amount || 0); }, 0); return due ? PS.money(due) + ' due' : 'Nothing due'; } });
      rows = [{ label: 'Due this month', sub: many(mine.length), value: PS.money(tr.due) },
        { label: 'Paid so far', sub: many(paidN), value: PS.money(tr.paid), tone: tr.paid ? 'positive' : null },
        { label: 'Coming up', sub: many(comingN), value: PS.money(tr.coming), strong: true },
        tr.overdue.count ? { label: 'Overdue', sub: many(tr.overdue.count), value: PS.money(tr.overdue.amount), tone: 'negative', strong: true } : null,
        wk ? { label: 'Heaviest week', sub: wk.label, value: PS.money(wk.amount) } : null].filter(Boolean);
    } else {
      var yr = BD.year(occ), due = 0, paid = 0, top = null;
      yr.forEach(function (x) { due += x.due; paid += x.paid; if (!top || x.due > top.due) top = x; });
      var a = yr[0], z = yr[yr.length - 1], label = a ? MON[a.m] + ' ' + a.y + ' – ' + MON[z.m] + ' ' + z.y : '';
      chart = h(PS.BillsYear, { months: yr, current: { y: t.y, m: t.m }, sel: sm[0], onSelect: sm[1], title: label, sub: yr.length + (yr.length === 1 ? ' month' : ' months'), value: due, caption: 'Due over these months' });
      rows = [{ label: 'Due over these months', value: PS.money(due) },
        { label: 'Paid so far', value: PS.money(paid), tone: paid ? 'positive' : null },
        { label: 'Still to pay', value: PS.money(due - paid), strong: true },
        top ? { label: 'Heaviest month', sub: MONTHS[top.m] + ' ' + top.y, value: PS.money(top.due) } : null].filter(Boolean);
    }
    return h('div', { className: 'app-stack-20' },
      h('div', { className: 'app-stack-12' },
        h(PS.Segmented, { id: 'app-bills-span', items: [{ id: 'month', label: 'Month' }, { id: 'year', label: 'Year' }], value: span, onChange: setSpan }),
        chart),
      h(PS.Section, { label: 'Breakdown' }, h(PS.Card, { className: 'ps-details' }, h(PS.Rows, { rows: rows }))),
      h(PS.LinkList, { items: [{ label: 'See what’s coming up', onClick: function () { APP.set({ billsView: 'list' }); } },
        { label: 'See paid bills', onClick: function () { APP.go('paid-bills'); } }] }));
  }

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
  /* ---- one bill, as Monzo's Payment detail: the date in the header, the big logo, name and amount, then grouped cards ---- */
  function paidOf(x) { return x.paid === 'full' || x.paid === true ? (x.amount || 0) : x.paid === 'min' ? (x.minimum || 0) : typeof x.paid === 'number' ? x.paid : 0; }
  APP.screen('bill-detail', function BillDetail(p) {
    var S = APP.use(), o = APP.findOcc(p.params.occId), cs = R.useState(null), choose = cs[0], ot = R.useState(''), other = ot[0];
    var tone = PS.useBillTone(o && o.platform, o && (o.kind === 'perasure' ? 'brand' : o.dot));   /* the glow takes the logo's colour (owner, 2026-12-11) */
    if (!o) return h(APP.Page, { title: '' }, h(PS.EmptyState, { page: true, title: 'This bill is gone', body: 'It was deleted. Go back to see your other bills.' }));
    var st = BD.status(o), card = o.kind === 'card', own = o.kind === 'perasure', paid = !!o.paid, rem = APP.reminders(o.seriesId);
    function remSet(k) { return function (on) { var r = Object.assign({}, S.reminders); r[o.seriesId] = Object.assign({}, rem); r[o.seriesId][k] = on; APP.set({ reminders: r }); }; }
    var all = APP.billOccs().filter(function (x) { return x.seriesId === o.seriesId; }), done = all.filter(function (x) { return x.paid; });
    var paidSum = done.reduce(function (t, x) { return t + paidOf(x); }, 0), left = all.filter(function (x) { return !x.paid && x.amount != null; });
    var leftSum = left.reduce(function (t, x) { return t + x.amount; }, 0), d = BD.parts(o.dueISO);
    var status = paid ? { label: o.paid === 'min' ? 'Minimum paid' : typeof o.paid === 'number' ? PS.money(o.paid) + ' paid' : 'Paid' } : { label: st.label, tone: st.key === 'overdue' ? 'negative' : null };
    var sub = (own ? 'PeraSure loan' : KIND[o.kind] || 'Bill') + (o.of ? ' · ' + o.n + ' of ' + o.of : '');
    /* the action is a button under the header (not a row with a chevron: that reads as a link to another page) */
    var act;
    /* the PeraSure loan is paid in Payment: no button under the header, Repay at the bottom of the page (owner, 2026-12-11) */
    if (own) act = null;
    else if (paid) act = h(PS.Button, { block: true, variant: 'neutral', onClick: function () { setPaid(o.id, undefined); APP.say('Marked as not paid'); } }, 'Mark as not paid');
    else if (card && choose) {
      var amt = choose === 'full' ? o.amount : choose === 'min' ? o.minimum : +other, ok = amt > 0;
      act = h(PS.Section, { label: 'How much did you pay?' }, h('div', { className: 'app-stack-12' },
        h(PS.Segmented, { id: 'bill-paid', value: choose, onChange: cs[1], items: [{ id: 'full', label: 'Full' }, { id: 'min', label: 'Minimum' }, { id: 'other', label: 'Other' }] }),
        choose === 'other' ? h(PS.Field, { label: 'Amount paid', value: other, onChange: function (x) { ot[1](x.replace(/[^0-9.]/g, '')); }, inputMode: 'decimal', prefix: h('span', { className: 'ps-t-body-md' }, '₱'), autoFocus: true }) : null,
        h(PS.ButtonRow, null,
          h(PS.Button, { variant: 'neutral', onClick: function () { cs[1](null); } }, 'Cancel'),
          h(PS.Button, { disabled: !ok, onClick: function () { markPaid(o, choose === 'other' ? amt : choose); cs[1](null); } }, 'Mark as paid'))));
    } else act = h(PS.Button, { block: true, onClick: function () { if (card && o.minimum != null) cs[1]('full'); else markPaid(o, 'full'); } }, 'Mark as paid');
    var rows = function (list) { return h(PS.Card, { className: 'ps-details' }, h(PS.Rows, { rows: list })); };
    var sw = function (k, label) { return { node: h(PS.Switch, { row: true, on: rem[k], onChange: remSet(k), label: label }) }; };
    var many = function (n) { return n + (n === 1 ? ' payment' : ' payments'); };
    return h(APP.Page, { title: DAYSFULL[new Date(Date.UTC(d.y, d.m, d.d)).getUTCDay()] + ' ' + d.d + ' ' + MONTHS[d.m].slice(0, 3), tint: tone || undefined,
      bottom: own && !paid ? h(PS.BottomBar, null, h(PS.Button, { block: true, onClick: function () { payPeraSure(o); } }, 'Repay')) : null },
      h('div', { className: 'app-stack-20' },
        h(PS.BillHead, { platform: o.platform, dot: o.dot, sub: sub, amount: o.amount, status: status, note: card && o.minimum != null ? 'The minimum payment is ' + PS.money(o.minimum) + '.' : null }),
        act,
        own ? null : h(PS.Section, { label: 'Reminders' }, rows([sw('d3', '3 days before'), sw('d1', '1 day before'), sw('d0', 'On the day')])),   /* PeraSure sends its own: none to set (owner, 2026-12-11) */
        h(PS.Section, { label: 'Schedule' }, rows([o.of ? { label: 'This payment', value: o.n + ' of ' + o.of } : { label: 'Repeats', value: all.length > 1 ? 'Monthly' : 'Just once' },
          { label: 'Due date', value: longDate(o.dueISO) }])),
        h(PS.Section, { label: o.platform + ' history', action: o.kind === 'utility' ? null : 'See all', onAction: function () { APP.go('bill-product', { seriesId: o.seriesId }, 'sheet'); } }, rows([{ label: 'Number of payments', value: String(all.length) },
          { label: 'Paid so far', sub: many(done.length), value: PS.money(paidSum), strong: true },
          { label: 'Left to pay', sub: many(left.length), value: PS.money(leftSum), strong: true }])),
        own ? null : h(PS.LinkList, { items: [o.source === 'manual' ? { id: 'e', label: 'Edit this bill', onClick: function () { APP.go('bill-manual', { seriesId: o.seriesId }); } } : null,
          { id: 'x', label: 'Delete this bill', tone: 'danger', onClick: function () { APP.open('bill-delete', { seriesId: o.seriesId, back: true }); } }].filter(Boolean) }),
        h('p', { className: 'app-bills__src ps-t-caption-xs' }, own ? 'Your PeraSure loan' : o.source === 'manual' ? 'Added by you' : 'Uploaded · checked by PeraSure')));
  });
  /* ---- your loans: every loan product and card in one place (owner, 2026-12-11) — the totals, then each product, grouped ---- */
  var LOANKINDS = [['perasure', 'PeraSure'], ['card', 'Credit cards'], ['loan', 'Loan apps']];   /* monthly bills (utilities) aren't loans · cards above loan apps (owner, 2026-12-11) */
  function loanSums(list) {
    var open = list.filter(function (x) { return !x.paid; }), done = list.filter(function (x) { return x.paid; });
    var sum = function (xs, f) { return xs.reduce(function (t, x) { return t + (f(x) || 0); }, 0); };
    return { all: list, open: open, done: done, total: sum(list, function (x) { return x.amount; }), paid: sum(done, paidOf), left: sum(open, function (x) { return x.amount; }),
      late: open.filter(function (x) { return BD.status(x).key === 'overdue'; }) };
  }
  function shortDate(iso) { var q = BD.parts(iso); return MON[q.m] + ' ' + q.d; }
  APP.screen('bills-loans', function BillsLoans() {
    APP.use();
    var occ = APP.billOccs(), series = APP.billSeries().filter(function (x) { return x.kind !== 'utility'; });
    var mine = occ.filter(function (o) { return o.kind !== 'utility'; }), all = loanSums(mine), next = all.open.slice().sort(function (a, b) { return a.dueISO < b.dueISO ? -1 : 1; }).filter(function (o) { return o.dueISO >= BD.TODAY; })[0];
    function row(se) {
      var t = loanSums(occ.filter(function (o) { return o.seriesId === se.id; }));
      var sub = se.kind === 'card' ? (t.open.length ? 'Next due ' + shortDate(t.open[0].dueISO) : 'Nothing due') : t.done.length + ' of ' + t.all.length + ' paid';
      var st = t.late.length ? { key: 'overdue', label: t.late.length + ' overdue' } : !t.open.length ? { key: 'paid', label: 'Paid off' } : { key: 'later', label: '' };
      return h(PS.BillItem, { key: se.id, platform: se.platform, dot: se.kind === 'perasure' ? 'brand' : se.dot, sub: sub, amount: t.left, status: st, onClick: function () { APP.go('bill-product', { seriesId: se.id }, 'sheet'); } });
    }
    return h(APP.Page, { title: 'Your loans' }, series.length ? h('div', { className: 'app-stack-20' },
      h(PS.BillsStats, { total: all.total, count: all.all.length, left: all.left, overdue: all.late.length, totalLabel: 'Total to repay', next: next ? 'Next on ' + shortDate(next.dueISO) : null }),
      LOANKINDS.map(function (k) { var xs = series.filter(function (x) { return x.kind === k[0]; }); return xs.length ? group(k[0], k[1], xs.map(row)) : null; }))
      : h(PS.EmptyState, { page: true, title: 'No loans yet', body: 'Add a loan app or a credit card and it shows up here with what’s left to pay.' }));
  });
  /* ---- one loan product: what's left, the summary, its payments to come and the ones paid; the PeraSure loan repays from here ---- */
  APP.screen('bill-product', function BillProduct(p) {
    APP.use();
    var se = APP.billSeries().filter(function (x) { return x.id === p.params.seriesId; })[0];
    var tone = PS.useBillTone(se && se.platform, se && (se.kind === 'perasure' ? 'brand' : se.dot));   /* the glow takes the logo's colour */
    if (!se) return h(APP.Page, { title: '' }, h(PS.EmptyState, { page: true, title: 'This loan is gone', body: 'It was deleted. Go back to see your other loans.' }));
    var own = se.kind === 'perasure', t = loanSums(APP.billOccs().filter(function (o) { return o.seriesId === se.id; }));
    var many = function (n) { return n + (n === 1 ? ' payment' : ' payments'); };
    /* the page is this platform's, so its rows drop the logo and the name: the date leads, "Payment 2 of 4" under it (owner, 2026-12-11) */
    var item = function (o) { return h(PS.BillItem, Object.assign(itemProps(o), { logo: false, title: APP.dayTitle(o.dueISO), sub: o.of ? 'Payment ' + o.n + ' of ' + o.of : null })); };
    var status = t.late.length ? { label: t.late.length + ' overdue', tone: 'negative' } : { label: t.open.length ? 'Left to pay' : 'Paid off' };
    return h(APP.Page, { title: se.platform, tint: tone || undefined,
      bottom: own && t.open.length ? h(PS.BottomBar, null, h(PS.Button, { block: true, onClick: function () { payPeraSure(t.open[0]); } }, 'Repay')) : null },
      h('div', { className: 'app-stack-20' },
        h(PS.BillHead, { platform: se.platform, dot: own ? 'brand' : se.dot, sub: own ? 'PeraSure loan' : KIND[se.kind] || 'Bill', amount: t.left, status: status }),
        h(PS.Section, { label: 'Summary' }, h(PS.Card, { className: 'ps-details' }, h(PS.Rows, { rows: [
          { label: 'Total to repay', value: PS.money(t.total) },
          { label: 'Paid so far', sub: many(t.done.length), value: PS.money(t.paid), strong: true },
          { label: 'Left to pay', sub: many(t.open.length), value: PS.money(t.left), strong: true },
          t.open.length ? { label: 'Next due', value: longDate(t.open[0].dueISO) } : null].filter(Boolean) }))),
        group('up', 'Payments to come', t.open.map(item), 'Nothing left to pay'),
        group('paid', 'Paid', t.done.slice().reverse().map(item), 'Nothing paid yet')));
  });
  APP.sheet('bill-delete', { kind: 'card', label: 'Delete this bill', className: 'ps-confirm', render: function Del(p) {
    var se = APP.billSeries().filter(function (x) { return x.id === p.params.seriesId; })[0];
    if (!se) return null;
    var n = se.periods.length, body = 'This removes ' + (n === 1 ? 'it' : 'all ' + n + ' payments') + ' from your calendar and stops its reminders.'
      + (se.source === 'upload' ? ' You’ll need to upload it again and wait for us to check it.' : '');
    return h(PS.Confirm, { title: 'Delete ' + se.platform + '?', body: body, cancel: 'Cancel', ok: 'Delete', onClose: APP.close, onOk: function () {
      var S = APP.S;
      if (se.source === 'manual' && (S.added || []).some(function (x) { return x.id === se.id; })) APP.set({ added: S.added.filter(function (x) { return x.id !== se.id; }), sheet: null });
      else APP.set({ removed: (S.removed || []).concat([se.id]), sheet: null });
      if (p.params.back) APP.back();   /* deleted from its own page: back to the list */
      APP.say(se.platform + ' deleted');
    } });
  } });

  /* ---- the one-time product choice after sign-up (PS.ProductChoice). It replaces the whole stack, so Back can't return to the code page ---- */
  /* o.intro: straight after the code — the welcome envelope plays full screen first (PS.ProductChoice intro; owner, 2026-12-17) */
  APP.choose = function (o) { APP.set({ stack: [{ name: 'choose', key: 'choose' + Date.now(), params: { intro: !!(o && o.intro) } }], dir: 1, sheet: null, tip: null }); };
  APP.screen('choose', function Choose(p) {
    /* each choice opens over this page, so Back returns here to pick again (owner, 2026-12-17): Plus → its bills first, then the application;
       Express → the application; Only track my bills → the bill upload, with no way round it. Skip (top bar) leaves with Express, to home */
    function skip() { APP.set({ mode: 'express', path: 'express', fresh: true }); APP.home('home', 1); }
    function express() { APP.set({ mode: 'express', path: 'express', plus: 'none', fresh: true }); APP.apply(); }
    /* the welcome plays once; coming back (Back from the Plus application, Tune → Pages) the page is whole, the envelope resting */
    var intro = R.useState(function () { return !!(p.params && p.params.intro) && !APP.S.welcomed && !PS.reduce; })[0];
    var b = R.useState(!intro), bar = b[0], setBar = b[1];   /* the top bar comes in last */
    R.useEffect(function () { if (intro) APP.set({ welcomed: true }); }, []);   /* once it has started: leaving mid-way and coming back doesn't replay it */
    return h(PS.Screen, { secondary: true, colBottom: 48, top: { right: bar ? [APP.tune(), h(PS.Glass, { key: 'skip', round: false, onClick: skip }, 'Skip')] : null } },
      /* the component carries the centred title (owner, 2026-12-17) */
      h(PS.ProductChoice, { intro: intro, rest: !intro, artSize: 160, onIntroDone: function () { setBar(true); }, note: 'You choose this once. With Express, you can still add a bill later to move to Plus.', onExpress: express,
        onPlus: function () { APP.set({ mode: 'plus', plus: 'none', path: 'plus', fresh: true }); APP.go('plus-upload', { from: 'choose' }); },
        onBillsOnly: function () { APP.set({ mode: 'bills', path: null, plus: 'none', fresh: true }); APP.go('bill-upload'); } }));
  });

  /* ---- Add a bill: upload one (we check it; it can count toward Plus) or type it in (on the calendar at once; it doesn't count) ---- */
  APP.screen('bill-add', function BillAdd() {   /* Monzo's "Add a payment": a picture, the line, two ways in */
    return h(APP.Page, { title: '' },
      h('div', { className: 'app-stack-20' },
        h(PS.BillsHero, { title: 'Add a bill', body: 'We’ll add it to your bills calendar so you can see what’s coming up.' }),
        h(PS.BillsOptions, { items: [
          { icon: 'upload', title: 'Upload a bill', sub: 'A statement or a screenshot. It can count toward Plus.', onClick: function () { APP.swap('bill-upload', {}, 1); } },
          { icon: 'edit', title: 'Add one by hand', sub: 'Type in the app, the amount and the due date', onClick: function () { APP.swap('bill-manual', {}, 1); } }] })));
  });

  /* ---- a bill typed in by hand (or edited: params.seriesId) ---- */
  var TYPES = ['Credit card', 'Loan app', 'Utility', 'Other'], KINDOF = { 'Credit card': 'card', 'Loan app': 'loan', Utility: 'utility', Other: 'utility' };
  var TYPEOF = { card: 'Credit card', loan: 'Loan app', utility: 'Utility' }, COUNTS = ['1', '2', '3', '4', '5', '6', '9', '12', '18', '24'];
  function num(x) { var n = parseFloat(String(x || '').replace(/[^0-9.]/g, '')); return isNaN(n) ? null : n; }
  APP.screen('bill-manual', function BillManual(p) {
    var S = APP.use(), editing = p.params && p.params.seriesId ? APP.billSeries().filter(function (x) { return x.id === p.params.seriesId; })[0] : null;
    var first = editing && editing.periods[0], f0 = editing ? { platform: editing.platform, type: TYPEOF[editing.kind] || 'Other', amount: first.amount == null ? '' : String(first.amount),
      minimum: first.minimum == null ? '' : String(first.minimum), due: BD.parts(first.dueISO), count: String(editing.periods.length) } : { platform: '', type: '', amount: '', minimum: '', due: null, count: '' };
    var st = R.useState(f0), f = st[0], sh = R.useState(false), shown = sh[0], rs = R.useState(function () { return editing ? APP.reminders(editing.id) : { d3: true, d1: true, d0: true }; }), rem = rs[0];
    function set(k, v) { st[1](function (o) { var n = Object.assign({}, o); n[k] = v; return n; }); }
    var kind = KINDOF[f.type], dirty = JSON.stringify(f) !== JSON.stringify(f0);
    var errs = { platform: !f.platform.trim() ? 'Enter the app, card or company' : null, type: !f.type ? 'Choose a type' : null, due: !f.due ? 'Choose the due date' : null,
      count: kind === 'loan' && !num(f.count) ? 'Choose how many payments' : null, amount: f.amount && !num(f.amount) ? 'Enter an amount in pesos' : null };
    function err(k) { return shown ? errs[k] : null; }
    function leave() { if (dirty) APP.open('bill-leave'); else APP.back(); }
    function check() { if (Object.keys(errs).some(function (k) { return errs[k]; })) { sh[1](true); APP.say('Check the highlighted fields.'); return false; } return true; }
    function next() { if (!check()) return; if (kind === 'utility' && !editing) APP.go('bill-repeat', { done: save }); else save(false); }   /* Monzo: how often, for a monthly bill */
    function save(once) {
      var due = BD.iso(f.due.y, f.due.m, f.due.d), taken = APP.billSeries().filter(function (x) { return !editing || x.id !== editing.id; }).map(function (x) { return x.dot; });
      var se = BD.expand({ platform: f.platform.trim(), kind: kind, amount: num(f.amount), minimum: kind === 'card' ? num(f.minimum) : null, dueISO: due, count: kind === 'loan' ? num(f.count) : null, once: !!once }, taken, editing);
      var added = (S.added || []).filter(function (x) { return !editing || x.id !== editing.id; }).concat([se]), removed = S.removed || [];   /* an edit keeps the id: it replaces the bill (a sample one too) */
      var r = Object.assign({}, S.reminders); r[se.id] = rem;
      APP.set({ added: added, removed: removed, reminders: r, billsFocus: due });
      APP.set({ billsView: 'calendar' }); APP.home('bills', 1);   /* Monzo: back on the calendar (the Calendar tab), on the new bill's day */
      var n = se.periods.length;
      APP.say(editing ? 'Changes saved' : n + (n === 1 ? ' payment' : ' payments') + ' added');
    }
    return h(APP.Page, { title: '', onBack: leave, bottom: h(PS.BottomBar, null, h(PS.Button, { block: true, onClick: next }, editing ? 'Save changes' : kind === 'utility' ? 'Continue' : 'Add to calendar')) },
      h(APP.Head, { title: editing ? 'Edit bill' : 'Add a bill by hand', body: 'It shows on your calendar right away. Only bills you upload count toward Plus.' }),
      h('div', { className: 'app-stack-16' },
        h(PS.FormField, { label: 'App, card or company', value: f.platform, placeholder: 'e.g. Atome, BPI, Meralco', onChange: function (x) { set('platform', x); }, error: err('platform') }),
        h(PS.FormField, { label: 'Type', value: f.type, placeholder: 'Choose a type', error: err('type'), menu: { options: TYPES, onPick: function (o) { set('type', o); } } }),
        h(PS.FormField, { label: kind === 'card' ? 'Statement balance' : kind === 'loan' ? 'Amount per payment' : 'Amount', value: f.amount, placeholder: '₱0.00 (leave empty if you don’t know)', inputMode: 'decimal',
          onChange: function (x) { set('amount', x.replace(/[^0-9.]/g, '')); }, error: err('amount') }),
        kind === 'card' ? h(PS.FormField, { label: 'Minimum payment', value: f.minimum, placeholder: '₱0.00', inputMode: 'decimal', onChange: function (x) { set('minimum', x.replace(/[^0-9.]/g, '')); } }) : null,
        h(PS.FormField, { label: kind === 'loan' ? 'First due date' : 'Due date', value: f.due ? MONTHS[f.due.m] + ' ' + f.due.d + ', ' + f.due.y : '', placeholder: 'Choose a date', icon: 'calendar', error: err('due'),
          onClick: function () { APP.open('date', { value: f.due || { y: 2026, m: 10, d: 12 }, min: { y: 2026, m: 0, d: 1 }, max: { y: 2028, m: 11, d: 31 }, then: function (d) { set('due', d); } }); } }),
        kind === 'loan' ? h(PS.FormField, { label: 'Number of payments', value: f.count, placeholder: 'Choose', error: err('count'), menu: { options: COUNTS, onPick: function (o) { set('count', o); } } }) : null,
        group('rem', 'Reminders', ['d3', 'd1', 'd0'].map(function (k, i) { return h(PS.Switch, { key: k, row: true, on: rem[k], label: ['3 days before', '1 day before', 'On the day'][i], onChange: function (on) { var r = Object.assign({}, rem); r[k] = on; rs[1](r); } }); }))));
  });
  /* ---- Monzo's "How often does this payment repeat?": a monthly bill, every month (the next 3) or just once ---- */
  APP.screen('bill-repeat', function BillRepeat(p) {
    var c = R.useState(-1), pick = c[0];
    return h(APP.Page, { title: '', bottom: h(PS.BottomBar, null, h(PS.Button, { block: true, disabled: pick < 0, onClick: function () { p.params.done(pick === 1); } }, 'Add to calendar')) },
      h(APP.Head, { title: 'How often does this bill repeat?' }),
      h(PS.ReasonList, { plain: true, items: ['Every month', 'Just once'], value: pick, onChange: c[1] }));
  });
  APP.sheet('bill-leave', { kind: 'card', label: 'Leave without saving?', className: 'ps-confirm', render: function () {
    return h(PS.Confirm, { title: 'Leave without saving?', body: 'What you’ve typed here won’t be kept.', cancel: 'Keep editing', ok: 'Leave', onClose: APP.close, onOk: function () { APP.close(); APP.back(); } });
  } });

  /* ---- upload a bill: what kind, then photos or files (screenshots are fine); we check it by hand before it shows ---- */
  var UPKINDS = ['Credit card bill', 'Loan app bill'], PICK = ['Take a photo', 'Choose from photos', 'Choose from files'], fid = 0, sendFailed = false;
  APP.screen('bill-upload', function BillUpload() {
    var S = APP.use(), ks = R.useState(''), kind = ks[0], fs = R.useState([]), files = fs[0], op = R.useState(true), open = op[0], pk = R.useState(false), pick = pk[0], ke = R.useState(false), kindErr = ke[0], anchor = R.useRef(null), timers = R.useRef({});
    R.useEffect(function () { return function () { Object.keys(timers.current).forEach(function (k) { clearInterval(timers.current[k]); }); }; }, []);
    function patch(id, ch) { fs[1](function (all) { return all.map(function (x) { return x.id === id ? Object.assign({}, x, ch) : x; }); }); }
    function upload(id) {
      patch(id, { state: 'uploading', progress: 0 }); var t0 = Date.now();
      timers.current[id] = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / 1200); patch(id, k >= 1 ? { state: 'done', progress: 1 } : { progress: k }); if (k >= 1) clearInterval(timers.current[id]); }, 80);
    }
    function addFile(how) {
      pk[1](false);
      if (files.length >= 5) { APP.say('You can add up to 5 files.'); return; }
      APP.pickFile(how === 'Choose from files' ? 'image/*,application/pdf' : 'image/*', function (pic, fl) {
        var id = 'b' + (++fid); fs[1](function (all) { return all.concat([{ id: id, name: fl.name, size: fl.size, state: 'uploading', progress: 0 }]); }); op[1](true); upload(id);
      }, how === 'Take a photo' ? 'environment' : null);
    }
    var ready = kind && files.some(function (x) { return x.state === 'done'; });
    function send() {
      /* no kind chosen: a red line under What kind of bill, not a banner (owner, 2026-12-16); it goes once a kind is picked */
      if (!kind) { ke[1](true); return; }
      if (!ready) { APP.say('Add at least one photo or file.'); return; }
      APP.run(function () {
        if (T.net === 'error' && !sendFailed) { sendFailed = true; APP.say('We couldn’t send your bill. Your files are still here. Check your connection and try again.', 4200); return; }
        APP.set({ pending: S.pending.concat([{ id: 'u' + Date.now(), kind: kind, files: files.length }]) });
        APP.swap('bill-sent', {}, 1);
      });
    }
    return h(APP.Page, { title: '', colBottom: 140, bottom: h(PS.BottomBar, null, h(PS.Button, { block: true, inactive: !ready, onClick: send }, 'Send for checking')) },
      h(APP.Head, { title: 'Upload a bill', body: 'Your latest statement from a credit card or a loan app. Screenshots are fine.' }),
      h('div', { className: 'app-stack-16' },
        h(PS.FormField, { label: 'What kind of bill', value: kind, placeholder: 'Choose', error: kindErr ? 'Choose what kind of bill it is.' : null,
          menu: { options: UPKINDS, onPick: function (k) { ks[1](k); ke[1](false); } } }),
        h(PS.DocCard, { title: kind || 'Your bill', sub: 'Make sure the name, the amount due and the due date can be read', open: open, onToggle: function () { op[1](!open); },
          onAdd: function (el) { anchor.current = el; pk[1](true); },
          files: files.map(function (x) { return Object.assign({}, x, { onRemove: function () { clearInterval(timers.current[x.id]); fs[1](files.filter(function (y) { return y.id !== x.id; })); }, onRetry: function () { upload(x.id); } }); }) }),
        h(PS.Popover, { open: pick, anchor: anchor, options: PICK, label: 'Add a file', onPick: addFile, onClose: function () { pk[1](false); } }),
        h(PS.FileNote, null, 'Supports JPG, JPEG, PNG and PDF · up to 5 files')));
  });
  /* the whole page as Order submit (owner, 2026-12-16): the coin turns while "Sending your bill…" shows, lands on the tick with the title,
     then the text and Done come in */
  APP.screen('bill-sent', function BillSent() {
    return h(PS.Screen, { secondary: true, overlay: h(PS.CoinResult, { busy: 'Sending your bill…', title: 'We’ve got your bill.', body: 'We’ll check it, usually within 2–12 hours. We’ll let you know in the app and by SMS.',
      bottom: h(PS.BottomBar, null, h(PS.Button, { block: true, onClick: function () { APP.home('bills'); } }, 'Done')) }) });
  });

  /* ---- Plus: the bills we check for a higher limit — at least one credit card or loan app bill; payslips, bank statements and utility bills
     help but aren't needed. from 'choose' (Choose Plus on the product choice: the bills come first, then the application), 'apply' (the last
     step of an application), 'upgrade' (Express moving up) or 'bills' (Bills only applying) ---- */
  /* each kind with a short line on what counts (the checklist rows, owner 2026-12-16) */
  var PLUS_REQ = [{ id: 'card', title: 'Credit card bill', sub: 'Your latest statement' }, { id: 'loan', title: 'Loan app bill', sub: 'From another loan app you use' }];
  var PLUS_OPT = [{ id: 'payslip', title: 'Payslip', sub: 'Your latest one' }, { id: 'bank', title: 'Bank statement', sub: 'Your latest statement' },
    { id: 'utility', title: 'Utility bill', sub: 'Power, water or internet' }];
  /* what makes a bill we can use (Mobbin: Cleo's "Make sure", Walmart's checklist) — under the groups */
  var PLUS_TIPS = ['Your name', 'The amount and the due date', 'The whole page, nothing cut off'];
  APP.screen('plus-upload', function PlusUpload(p) {
    var from = p.params && p.params.from || 'upgrade', fs = R.useState({}), files = fs[0];
    function add(kind, how) {
      APP.pickFile(how === 'Choose from files' ? 'image/*,application/pdf' : 'image/*', function (pic, f) {
        fs[1](function (all) { var n = Object.assign({}, all); n[kind] = (n[kind] || []).concat([{ name: f.name, size: f.size, pic: pic }]); return n; });
      }, how === 'Take a photo' ? 'environment' : null);
    }
    function remove(kind, i) { fs[1](function (all) { var n = Object.assign({}, all); n[kind] = (n[kind] || []).filter(function (x, k) { return k !== i; }); return n; }); }
    var ready = PLUS_REQ.some(function (k) { return (files[k.id] || []).length; });
    /* a checklist row per kind, in a fixed order: tap +, then the photo or file — one menu, never two (owner, 2026-12-16) */
    function docs(label, kinds) {
      return h(PS.KindUpload, { label: label, kinds: kinds, files: files, max: 3, onAdd: add, onRemove: remove, onFull: function () { APP.say('You can add up to 3 files for each one.'); } });
    }
    function submit() {
      if (!ready) { APP.say('Add a credit card or loan app bill first.'); return; }
      var sent = PLUS_REQ.filter(function (k) { return (files[k.id] || []).length; }).map(function (k) { return { id: 'p' + k.id + Date.now(), kind: k.title, files: files[k.id].length, plus: true }; });
      var patch = { plus: 'review', pending: APP.S.pending.concat(sent) };
      if (APP.S.mode === 'bills') patch.mode = 'plus';   /* Bills only applying for a loan with bills: the Plus path */
      if (from === 'choose') { APP.set(patch); APP.apply(); return; }   /* then the application, from its first page; it won't ask for bills again */
      if (from === 'apply') { APP.set(patch); APP.sendApplication(); return; }
      if (from === 'declined') { APP.run(function () { APP.set({ pending: patch.pending }); APP.back(); APP.say('Thanks, we’ve got your bills. We’ll look at them when you apply again.', 3600); }); return; }
      APP.run(function () { APP.set(patch); APP.back(); APP.say('Thanks, we’ve got your bills. We’ll check them, usually within 2–12 hours. You can still borrow with Express.', 3800); });
    }
    /* at the end of the application the bill can be skipped (owner, 2026-12-14): Skip asks first (PlusSkip) */
    var skip = from === 'apply' ? [APP.tune(), h(PS.Glass, { key: 'skip', round: false, onClick: function () { APP.open('plus-skip'); } }, 'Skip')] : undefined;
    return h(APP.Page, { title: '', colBottom: 140, right: skip, bottom: h(PS.BottomBar, null, h(PS.Button, { block: true, inactive: !ready, onClick: submit }, from === 'choose' ? 'Continue' : 'Submit')) },
      from === 'declined' ? h(APP.Head, { title: 'Add a bill', body: 'A credit card or loan app bill gives us more to go on when you apply again. Screenshots are fine.' })   /* no upgrade, no limit (spec) */
        : h(APP.Head, { title: 'Add your bills for Plus', body: 'We check them by hand, usually within 2–12 hours. Screenshots are fine.' }),
      h('div', { className: 'app-stack-20' },
        /* sent back: say why first, so the next bills don't go the same way (the reason the inbox message gives) */
        APP.S.plus === 'rejected' ? h(PS.Strip, { note: true, tone: 'negative', icon: 'info', title: 'We couldn’t use your last bills',
          sub: 'We couldn’t read the due date on your credit card bill. Try a clearer photo, or add another bill.' }) : null,
        docs('REQUIRED · ADD AT LEAST ONE', PLUS_REQ),
        docs('OPTIONAL', PLUS_OPT),
        h(PS.Section, { label: 'MAKE SURE THE BILL SHOWS' }, h(PS.Bullets, { items: PLUS_TIPS })),
        h(PS.FileNote, null, 'Supports JPG, JPEG, PNG and PDF')));
  });

  /* Skip Plus for now? — skipping sends the application with Express (and no Plus path); Add a bill stays on the upload */
  APP.sheet('plus-skip', { kind: 'card', label: 'Skip Plus for now?', className: 'ps-confirm', render: function () {
    return h(PS.PlusSkip, { onClose: APP.close, onAdd: APP.close, onSkip: function () {
      APP.close(); APP.set({ mode: 'express', path: 'express' }); APP.sendApplication(); } });
  } });

  /* ---- bills we're still checking: not on the calendar until we've checked them (owner) ---- */
  APP.screen('bills-review', function BillsReview() {
    var S = APP.use();
    return h(APP.Page, { title: 'Bills in review' },
      h('div', { className: 'app-stack-12' },
        h('p', { className: 'ps-t-body-md ps-c-secondary' }, 'They show on your calendar once we’ve checked them.'),
        S.pending.map(function (x) {
          return h(PS.Card, { key: x.id }, h('div', { className: 'app-stack-12' },
            h('div', null, h('p', { className: 'ps-t-label-md' }, x.kind), h('p', { className: 'ps-t-caption-sm ps-c-tertiary' }, x.files + (x.files === 1 ? ' file' : ' files'))),
            h(PS.ReviewSteps, { step: 1 })));
        })));
  });

  /* ---- paid bills from other platforms, newest month first (not the PeraSure loan history: that stays in Account) ---- */
  APP.screen('paid-bills', function PaidBills() {
    APP.use();
    var paid = APP.billOccs().filter(function (o) { return o.paid && o.kind !== 'perasure'; }).reverse(), months = [];
    paid.forEach(function (o) { var k = o.dueISO.slice(0, 7); if (months.indexOf(k) < 0) months.push(k); });
    return h(APP.Page, { title: 'Paid bills' }, months.length ? h('div', { className: 'app-stack-20' }, months.map(function (k) {
      var p = BD.parts(k + '-01');
      return group(k, MONTHS[p.m] + ' ' + p.y, paid.filter(function (o) { return o.dueISO.slice(0, 7) === k; }).map(function (o) { return h(PS.BillItem, itemProps(o)); }));
    })) : h(PS.EmptyState, { page: true, title: 'No paid bills yet', body: 'Bills you mark as paid show up here.' }));
  });

  /* ---- documents: payslips and bank statements (they help an application; they're not bills, so they're not on the calendar) ---- */
  APP.screen('documents', function Documents() {
    return h(APP.Page, { title: 'Documents' },
      h('div', { className: 'app-stack-20' },
        h('p', { className: 'ps-t-body-md ps-c-secondary' }, 'Payslips and bank statements you’ve sent us. They help when you apply. They don’t show on your calendar.'),
        group('pay', 'Payslips', [h(PS.FileRow, { key: 'p1', name: 'Payslip_Oct_2026.pdf', size: 482000, state: 'done' })]),
        group('bank', 'Bank statements', [], 'None yet'),
        h(PS.Button, { variant: 'text', block: true, onClick: function () { soon('Adding a document'); } }, 'Add a document')));
  });

  /* ---- the month by platform (tap the totals) ---- */
  APP.sheet('bills-month', { kind: 'plain', label: 'This month by platform', className: 'ps-sheet--inset', render: function Month(p) {
    var y = p.params.y, mo = p.params.m, rows = BD.byPlatform(APP.billOccs(), y, mo);
    return h(R.Fragment, null,
      h(PS.SheetHead, { title: MONTHS[mo] + ' by platform', type: 'ps-t-title-16', onClose: APP.close }),
      h(PS.Card, { className: 'ps-details' }, rows.length ? h(PS.Rows, { rows: rows.map(function (x) { return { label: x.platform, value: PS.money(x.due) + (x.paid ? ' · ' + PS.money(x.paid) + ' paid' : '') }; }) })
        : h('p', { className: 'ps-t-body-md ps-c-tertiary' }, 'Nothing due this month')));
  } });
})();
