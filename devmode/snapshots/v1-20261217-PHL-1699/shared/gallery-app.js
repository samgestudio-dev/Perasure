/* PeraSure components — the gallery entries for the components added with the full app (feedback.js, form.js, status.js, apply.js,
   pay.js, list.js, fx.js). gallery.js adds these groups after its own (window.PS_GALLERY). Same entry format. */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, h = R.createElement;
  function noop() {}
  function col(kids, gap) { return h('div', { style: { display: 'flex', flexDirection: 'column', gap: gap == null ? 12 : gap } }, kids); }
  function frame(height, kids) { return h('div', { className: 'g-frame', style: { height: height } }, kids); }
  /* Stateful: a demo that needs its own state — render(value, set) */
  function Stateful(p) { var s = R.useState(p.first); return p.render(s[0], s[1]); }
  function live(first, render) { return function () { return h(Stateful, { first: first, render: render }); }; }
  /* Replay: plays its content again on tap (entrances, one-shot animations) */
  function Replay(p) {
    var s = R.useState(0);
    return col([h('div', { key: s[0] }, p.children(s[0])), h(PS.Button, { key: 'b', variant: 'text', onClick: function () { s[1](s[0] + 1); } }, 'Play again')]);
  }

  /* phone: a frame as tall as a small phone, for the full-screen pieces (the cameras read the frame's height from --ph) */
  function phone(height, kids) { return h('div', { className: 'g-frame', style: { height: height, '--ph': height + 'px' } }, kids); }
  function InSheet(p) { return h(PS.GalleryInSheet, p); }
  var NOCAM = { state: 'none', video: null };   /* the gallery never asks for the camera: the pieces show their "no camera" state */
  var PLACES = [['National Capital Region (NCR)', [['Metro Manila', ['Caloocan City', 'Makati City', 'Manila', 'Pasig City', 'Quezon City', 'Taguig City']]]],
    ['Region III (Central Luzon)', [['Bulacan', ['Malolos City', 'Meycauayan City', 'San Jose del Monte City']], ['Pampanga', ['Angeles City', 'City of San Fernando', 'Mabalacat City']]]],
    ['Region VII (Central Visayas)', [['Cebu', ['Cebu City', 'Lapu-Lapu City', 'Mandaue City', 'Talisay City']], ['Bohol', ['Tagbilaran City']]]]];
  var BANKS = [['aub', 'Asia United Bank'], ['bdo', 'Banco de Oro (BDO)'], ['bpi', 'Bank of the Philippine Islands'], ['bpi-banko', 'BPI Globe BanKO'], ['chinabank', 'China Bank'],
    ['eastwest', 'EastWest Bank'], ['gcash', 'GCash'], ['landbank', 'Landbank'], ['maya', 'Maya'], ['metrobank', 'Metrobank'], ['rcbc', 'RCBC'], ['unionbank', 'UnionBank']];
  function bankGroups(q) {
    var g = {}; BANKS.filter(function (b) { return b[1].toLowerCase().indexOf(q.trim().toLowerCase()) >= 0; }).forEach(function (b) { var k = b[1].charAt(0).toUpperCase(); (g[k] = g[k] || []).push({ id: b[0], name: b[1], logo: PS.asset('logos/pay-' + b[0] + '.png') }); });
    return Object.keys(g).sort().map(function (k) { return { title: k, items: g[k] }; });
  }
  function WhiteSheet(p) {
    var body = R.useRef(null), k = p.v.q.trim().toLowerCase();
    var any = !k || CATS.some(function (x) { return x.groups.some(function (g) { return g.items.some(function (it) { return it.name.toLowerCase().indexOf(k) >= 0; }); }); });
    return h(PS.SearchSheet, { tone: 'white', value: p.v.q, onChange: function (q) { p.set({ q: q, c: p.v.c }); }, placeholder: 'Search payment method', onClose: p.close, bodyRef: body },
      any ? h(PS.MethodPicker, { cats: CATS, q: k, value: p.v.c, onCat: function (c) { p.set({ q: p.v.q, c: c }); }, scroller: body, onPick: p.close })
        : h(PS.EmptyState, { title: 'No repayment method found', sheet: true }));
  }
  /* Insights charts on the sample bills (BD.trend / BD.year, today Nov 12, 2026) */
  function trendBox(v, set, today, allPaid) {
    var BD = window.BD; if (!BD) return null;
    var paid = {}; if (allPaid) BD.occurrences(BD.sample()).forEach(function (o) { paid[o.id] = 'full'; });
    var occ = BD.occurrences(BD.sample(), paid), tr = BD.trend(occ, 2026, 10, today);
    return h(PS.BillsTrend, { days: tr.days, title: 'November', sub: '1–30 Nov', value: tr.due - tr.paid, sel: v, onSelect: set,
      dayNote: function (d) { var due = BD.onDay(occ, d).reduce(function (t, o) { return t + (o.amount || 0); }, 0); return due ? PS.money(due) + ' due' : 'Nothing due'; } });
  }
  function yearBox(v, set) {
    var BD = window.BD; if (!BD) return null;
    var occ = BD.occurrences(BD.sample()), yr = BD.year(occ), all = yr.reduce(function (t, x) { return t + x.due; }, 0);
    return h(PS.BillsYear, { months: yr, current: { y: 2026, m: 10 }, sel: v, onSelect: set, title: 'Aug 2026 – Jan 2027', sub: yr.length + ' months', value: all, caption: 'Due over these months' });
  }
  /* the Bills calendar on the sample bills (BD.sample(), today Nov 12, 2026) */
  function billsCal(v, set) {
    var BD = window.BD, occ = BD ? BD.occurrences(BD.sample()) : [], r = BD && BD.range(occ);
    return h(PS.BillsCalendar, { month: { y: v.y, m: v.m }, marks: BD ? BD.marks(occ, v.y, v.m) : {}, selected: v.sel, today: '2026-11-12', min: r && r.min, max: r && r.max,
      onSelect: function (d) { set({ y: v.y, m: v.m, sel: d }); }, onMonth: function (mo) { set({ y: mo.y, m: mo.m, sel: v.sel }); } });
  }
  /* Monzo's bills calendar (branch feat/bills-monzo) on the sample bills: each day's first logo and its total */
  function billsMon(v, set) {
    var BD = window.BD, occ = BD ? BD.occurrences(BD.sample()) : [], r = BD && BD.range(occ, '2026-11-12'), days = {};
    occ.forEach(function (o) { var p = BD.parts(o.dueISO); if (p.y !== v.y || p.m !== v.m) return;
      var x = days[p.d] || (days[p.d] = { platform: o.platform, dot: o.dot, amount: null, count: 0 }); x.count++; if (o.amount != null) x.amount = (x.amount || 0) + o.amount; });
    return h(PS.Card, null, h(PS.BillsMonth, { month: { y: v.y, m: v.m }, days: days, selected: v.sel, today: '2026-11-12', min: r && r.min, max: r && r.max,
      onSelect: function (d) { set({ y: v.y, m: v.m, sel: d }); }, onMonth: function (mo) { set({ y: mo.y, m: mo.m, sel: v.sel }); } }));
  }
  /* BillsSheet sits at the bottom of a page: shown here in a phone-tall box */
  function sheetBox(v, set, any) {
    /* the calendar's rows: logo, name, amount (no line under the name, no chevron), as the app passes them */
    var it = function (k, pl, dot, sub, amt, st) { return h(PS.BillItem, { key: k, platform: pl, dot: dot, amount: amt, logoSize: 'md', amountSize: 'sm', chevron: false, status: st || { key: 'later', label: '' }, onClick: noop }); };
    var more = [{ title: 'Thursday, November 26', items: [it('g', 'GCash', 2, null, 2100), it('s', 'Shopee', 3, null, 1240), it('m', 'Maya', 4, null, 950)] }, { title: 'Monday, November 30', items: [it('a', 'Atome', 5, null, 1500)] }];
    return h('div', { style: { position: 'relative', height: '34rem', borderRadius: '1.5rem', overflow: 'hidden', background: 'var(--bg-page)', '--ps-bsheet-top': '1rem' } },
      h(PS.BillsSheet, { title: 'Wednesday, November 25', open: v.o, onOpen: function (o) { set({ o: o }); }, more: more },
        it('b', 'BPI', 1, 'Monthly on the 25th', 8200)));
  }
  var PENALTIES = [['Days 1-3', 'No penalty, but your payment is overdue.'], ['Day 4', '5% of the unpaid principal for each installment.'], ['Every 30 days', 'Another 5% on the principal that’s still unpaid.']];
  var REMINDERS = [{ icon: 'heart', title: 'A friendly reminder', body: 'Take a look at the estimated loan amounts and rates. If they work for you, continue to apply. We’ll review your details to work out your final offer.' },
    { icon: 'shield', title: 'Your choice. Your control.', body: 'No forced disbursement. Once your credit limit is approved, you can place your order manually whenever you’re ready. You stay in control every step of the way!' }];
  var SCAMS = [{ anim: 'customer-service', title: 'Customer service is only available in the app', body: 'If you’re unsure about anything, contact customer service in the app.' },
    { anim: 'safe-transaction', title: 'Keep all payments and transactions in the app', body: 'Watch out for people who say they represent us on Facebook, by SMS or elsewhere. Don’t pay anyone for a higher credit limit or other offers outside the app.' },
    { anim: 'verification-code', title: 'Keep your verification code private', body: 'Never share it with anyone, even if they say they’re our staff. We’ll never ask for your code.' }];
  var WAYS = [{ id: 'sms', icon: 'message', label: 'SMS' }, { id: 'phone', icon: 'phone', label: 'Phone' }, { id: 'viber', icon: 'viber', label: 'Viber' }, { id: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp' }];
  /* Ticker: counts v.left down once a second (the Resend countdown) */
  function Ticker(p) { R.useEffect(function () { if (p.v.left <= 0) return; var t = setTimeout(function () { p.set(Object.assign({}, p.v, { left: p.v.left - 1 })); }, 1000); return function () { clearTimeout(t); }; }, [p.v]); return p.children; }
  var ARTICLE = [{ p: 'To apply, you need to:' }, { list: ['Be a Filipino citizen', 'Be between 18 and 65 years old', 'Have a valid government ID, like a Driver’s License, UMID, Passport, TIN ID or Postal ID', 'Have a regular source of income'] },
    { h: 'What if I don’t have a payslip?' }, { p: 'You can still apply. Bank or e‑wallet statements, or a company ID, can show your income too.' }];

  var CATS = [{ id: 'qr', icon: 'qr-code', label: 'QR Code', groups: [{ title: 'Direct App Pay', tag: 'Recommend', items: [{ id: 'a', name: 'GCash' }] }, { title: 'QR Code', items: [{ id: 'b', name: 'GCash' }, { id: 'c', name: 'Maya' }] }] },
    { id: 'bill', icon: 'receipt', label: 'Bill Payment', groups: [{ title: 'Bills Payment', items: [{ id: 'd', name: 'GCash' }, { id: 'e', name: 'ShopeePay' }] }] },
    { id: 'bank', icon: 'bank', label: 'Bank Transfer', groups: [{ title: 'Bank Transfer', items: [{ id: 'f', name: 'BPI' }, { id: 'g', name: 'Metrobank' }] }] }];

  window.PS_GALLERY = [
    { id: 'feedback', title: 'Loading and feedback', items: [
      { name: 'Loader · Coin · Dots · Busy', desc: 'The Loading page as a component: the coin and the three dots at its sizes. Coin alone lands on the tick (Order submit). Busy is the small pulse inside a waiting button.',
        props: 'Loader: fill · label — Coin: size (50) · inset · state loading | success · onLand · onDone — Dots: width (84) — Busy: none',
        states: [
          ['Loader', function () { return h(PS.Loader, { style: { padding: '32px 0' } }); }],
          ['Coin → tick', function () { return h(Replay, null, function () { return h(Stateful, { first: 'loading', render: function (st, set) {
            return col([h('div', { key: 'c', style: { display: 'flex', justifyContent: 'center', padding: 16 } }, h(PS.Coin, { size: 56, state: st })), h(PS.Button, { key: 'b', size: 'sm', onClick: function () { set('success'); } }, 'Finish')]); } }); }); }],
          ['Dots', function () { return h('div', { style: { display: 'flex', justifyContent: 'center', padding: 24 } }, h(PS.Dots)); }],
          ['Busy', function () { return h(PS.Button, { block: true, disabled: true }, h(PS.Busy)); }]] },
      { name: 'CoinResult', desc: 'A whole-screen “done” after sending something (Bill sent), on Order submit’s stage and numbers: the 72 coin turns while the busy line rises in letter by letter, then the title rises in and the coin lands on the tick; the text under it and the bottom bar fade in. Use it as a PS.Screen’s overlay.',
        props: 'busy · title · body · holdMs (700) · bottom (a PS.BottomBar) · onLand',
        states: [['Bill sent', function () { return h(Replay, null, function () { return frame(620, h('div', { style: { position: 'relative', height: '100%' } }, h(PS.CoinResult, { busy: 'Sending your bill…', title: 'We’ve got your bill.',
          body: 'We’ll check it, usually within 2–12 hours. We’ll let you know in the app and by SMS.', bottom: h(PS.BottomBar, null, h(PS.Button, { block: true }, 'Done')) }))); }); }]] },
      { name: 'Overlay', desc: 'A full-screen layer over the page (loaders, Order submit) that fades in quickly and leaves on LEAVE. Glass: the page shows through, blurred.', props: 'open · tone page | glass · children',
        states: [['Page', live(true, function (v, set) { return frame(260, [h('div', { key: 'b', className: 'g-center' }, h(PS.Button, { size: 'sm', onClick: function () { set(true); } }, 'Show it')),
            h(PS.Overlay, { key: 'o', open: v }, h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 } }, h(PS.Loader), h(PS.Button, { size: 'sm', variant: 'text', onClick: function () { set(false); } }, 'Hide')))]); })],
          ['Glass', live(true, function (v, set) { return frame(260, [h('div', { key: 'c', style: { padding: 16 } }, h(PS.HistoryRow, { amount: 2000, state: 'paid', label: 'Paid off', onClick: noop })),
            h('div', { key: 'b', style: { position: 'absolute', left: 0, right: 0, bottom: 16, display: 'flex', justifyContent: 'center' } }, h(PS.Button, { size: 'sm', onClick: function () { set(true); } }, 'Show it')),
            h(PS.Overlay, { key: 'o', open: v, tone: 'glass' }, h(PS.Button, { size: 'sm', variant: 'text', onClick: function () { set(false); } }, 'Hide'))]); })]] },
      { name: 'Splash · SendingCard', desc: 'The app opening (animations/opening on navy: the PeraSure mark builds, then the word slides out beside it into the logo lockup; onDone when it has played) and "Sending security code…" on its white card with the Loading state OTP animation.', props: 'Splash: onDone — SendingCard: title · body',
        states: [['Splash', function () { return frame(300, h(PS.Splash)); }], ['Sending', function () { return h('div', { style: { display: 'flex', justifyContent: 'center' } }, h(PS.SendingCard, { title: 'Sending security code…', body: 'This may take a few seconds' })); }]] },
      { name: 'Cover · Fallback', desc: 'A page that is still loading, or that failed (PS.Fallback: “Something went wrong” with its picture where the loader’s coin was and a 264 px Try again): the layer covers the whole screen (content and bottom bar); the header’s buttons stay. Used anywhere inside a Screen.',
        props: 'open · tone page | white (the fallback page) · chrome · children — Fallback: onRetry · title · body',
        states: [
          ['Loading', function () { return frame(420, h(PS.Screen, { top: { left: h(PS.Back, { onClick: noop }), title: 'Loan history' }, bottom: h(PS.BottomBar, null, h(PS.Button, { block: true }, 'Continue')) },
            h(PS.Cover, { open: true }, h(PS.Loader, { fill: true })))); }],
          ['Failed', function () { return frame(420, h(PS.Screen, { top: { left: h(PS.Back, { onClick: noop }), title: 'Loan history' } },
            h(PS.Cover, { open: true, tone: 'white', chrome: true }, h(PS.Fallback, { onRetry: noop })))); }]] },
      { name: 'Rise · Crossfade', desc: 'Content that has just loaded rises in piece by piece (0.34 s each, 40 ms apart). Crossfade with rise does the same for a list that replaces another.',
        props: 'Rise: className · delay · gap · y · off — Crossfade: k · rise · className',
        states: [['Rise', function () { return h(Replay, null, function () { return h(PS.Rise, { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
          [0, 1, 2].map(function (i) { return h(PS.HistoryRow, { key: i, amount: 2000, state: ['review', 'disbursing', 'paid'][i], label: ['Under review', 'Disbursing', 'Paid off'][i], onClick: noop }); })); }); }]] },
      { name: 'StatusBox · Notice · Result', desc: 'An inline message, the white strip under a card, and a whole-page message with its buttons.',
        props: 'StatusBox: tone negative | info | neutral · title · children · action — Notice: icon · children · onClick — Result: anim | art · title · body · children',
        states: [
          ['Status', function () { return col([h(PS.StatusBox, { key: 'a', title: 'We couldn’t send the code' }, 'Check your signal and try again.'), h(PS.StatusBox, { key: 'b', tone: 'info', icon: 'info' }, 'We check every application within 2 hours.')]); }],
          ['Notice', function () { return h(PS.Notice, { onClick: noop }, 'All PeraSure transactions happen in the app. Never send money through third parties.'); }],
          ['Result', function () { return h(PS.Result, { anim: 'customer-service-chat', title: 'Help us improve PeraSure', body: 'Share your concerns with our online customer service.' }, h(PS.Button, { block: true }, 'Contact customer support')); }]] },
      { name: 'Tooltip', desc: 'Places itself: 8 px under what was tapped, centred, or with its edge 16 px past it near a side; always inside the 16 px margins; above when there is no room below.',
        props: 'open · text (string or node) · anchor (PS.frameRect(el)) · width · icon (bare icon before the text and a grey ×: \'pending\' = the Figma clock) · big (16 padding, radius 24: the penalty explainer) · onClose',
        states: [['Try it', live(null, function (tip, set) {
          return frame(260, [h('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', padding: 24 } }, ['left', 'middle', 'right'].map(function (k) {
            return h(PS.Glass, { key: k, icon: 'help-circle', label: 'Help', onClick: function (e) { set({ anchor: PS.frameRect(e.currentTarget), text: 'Your available amount is what you can borrow today.' }); } }); })),
            h(PS.Tooltip, { key: 't', open: !!tip, anchor: tip && tip.anchor, text: tip ? tip.text : '', onClose: function () { set(null); } })]); })],
          ['Icon · big', live(null, function (tip, set) {
          return frame(420, [h('div', { key: 'r', style: { display: 'flex', justifyContent: 'space-between', padding: 24 } }, [['icon', 'info'], ['big', 'help-circle']].map(function (k) {
            return h(PS.Glass, { key: k[0], icon: k[1], label: k[0], onClick: function (e) { set({ kind: k[0], anchor: PS.frameRect(e.currentTarget) }); } }); })),
            h(PS.Tooltip, { key: 't', open: !!tip, anchor: tip && tip.anchor, icon: tip && tip.kind === 'icon' ? 'pending' : null, big: tip && tip.kind === 'big', width: tip && tip.kind === 'big' ? 288 : undefined,
              text: !tip ? '' : tip.kind === 'big' ? h(PS.PenaltyInfo, { rows: PENALTIES }) : 'Borrow ₱10,000 or more · 3 / 6 terms · One per account', onClose: function () { set(null); } })]); })]] },
      { name: 'Toasts', desc: 'Messages at the top, like iPhone notifications: every tap shows a new one at once, covering the one before (it slips down, shrinks and fades; three deep). Swipe one left to close it.',
        props: 'items [{ id, text, action { label, onClick } }] · onClose(id) · top',
        states: [['Try it', live({ n: 0, items: [] }, function (v, set) {
          var texts = ['Code sent to +63 •••• 4567.', 'We’ve copied the reference number.', 'Your loan is now ₱6,000 · 6 terms.'];
          function close(id) { set(function (o) { return { n: o.n, items: o.items.filter(function (t) { return t.id !== id; }) }; }); }
          return frame(200, [h(PS.Toasts, { key: 't', items: v.items, onClose: close, top: 16 }),
            h('div', { key: 'b', style: { position: 'absolute', left: 0, right: 0, bottom: 16, display: 'flex', justifyContent: 'center' } },
              h(PS.Button, { size: 'sm', onClick: function () { var id = v.n + 1; set({ n: id, items: v.items.concat([{ id: id, text: texts[id % 3] }]).slice(-4) }); setTimeout(function () { close(id); }, 2600); } }, 'Show a toast'))]); })],
          ['With Undo', function () { return frame(120, h(PS.Toasts, { items: [{ id: 1, text: 'Marked as paid', action: { label: 'Undo', onClick: noop } }], onClose: noop, top: 16 })); }]] }] },

    { id: 'forms', title: 'Forms', items: [
      { name: 'Switch', desc: 'A setting that is on or off: its label on the left, the switch on the right (the knob glides; green when on). Bills reminders use it.', props: 'on · onChange(next) · label · row (one row of a details card: row height, 42 px to tap)',
        states: [['On', live(true, function (v, set) { return h(PS.Switch, { on: v, onChange: set, label: '3 days before' }); })], ['Off', live(false, function (v, set) { return h(PS.Switch, { on: v, onChange: set, label: 'On the day' }); })],
          ['Row (in a card)', live(true, function (v, set) { return h(PS.Card, { className: 'ps-details' }, h(PS.Switch, { row: true, on: v, onChange: set, label: '3 days before' })); })]] },
      { name: 'Field · PhoneField', desc: 'The 56 px typing box with its label inside. A field that opens a picker shows a chevron.',
        props: 'label · value · onChange · placeholder · error · hint · clear · onClick (picker) · inputMode — PhoneField: value · onChange · error',
        states: [
          ['Typing', live('', function (v, set) { return h(PS.Field, { label: 'Account number', value: v, onChange: set, placeholder: 'Enter your account number', clear: true }); })],
          ['Error', function () { return h(PS.Field, { label: 'Account number', value: '0917', onChange: noop, error: 'Enter your account number (10–16 digits).' }); }],
          ['Picker', function () { return h(PS.Field, { label: 'Bank name', value: '', placeholder: 'Choose your bank', onClick: noop }); }],
          ['Phone', live('', function (v, set) { return h(PS.PhoneField, { value: v, onChange: set }); })]] },
      { name: 'OtpBoxes · ContactMethods', desc: 'Six code boxes over one input: grey when empty, light blue when filled, the brand ring on the one being typed, red when wrong. Under them, how the code is sent.',
        props: 'OtpBoxes: value · onChange · error · disabled · autoFocus — ContactMethods: items · value · onChange',
        states: [
          ['Empty', live('', function (v, set) { return h(PS.OtpBoxes, { value: v, onChange: set }); })],
          ['Filled', function () { return h(PS.OtpBoxes, { value: '122', onChange: noop }); }],
          ['Wrong', function () { return h(PS.OtpBoxes, { value: '122435', onChange: noop, error: true }); }],
          ['Methods', live('sms', function (v, set) { return h(PS.ContactMethods, { value: v, onChange: set, items: [{ id: 'sms', icon: 'message', label: 'SMS' }, { id: 'phone', icon: 'phone', label: 'Phone' }, { id: 'viber', icon: 'viber', label: 'Viber' }, { id: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp' }] }); })],
          ['Checking', function () { return h(PS.OtpBoxes, { value: '122436', onChange: noop, disabled: true }); }]] },
      { name: 'OtpForm', desc: 'The code page\'s body: the boxes with the error under them, another way to get the code, and Resend after a countdown.', props: 'value · onChange · error (text) · disabled · ways · way · onWay · left (seconds) · onResend',
        states: [['Live', live({ code: '', way: 'sms', left: 9 }, function (v, set) {
          return h(Ticker, { v: v, set: set }, h('div', { style: { display: 'flex', flexDirection: 'column' } }, h(PS.OtpForm, { value: v.code, error: v.code.length === 6 && v.code !== '122436' ? 'Incorrect code. Please try again.' : null,
            onChange: function (c) { set(Object.assign({}, v, { code: c })); }, ways: WAYS, way: v.way, onWay: function (w) { set(Object.assign({}, v, { way: w, code: '', left: 9 })); }, left: v.left, onResend: function () { set(Object.assign({}, v, { code: '', left: 9 })); } }))); })],
          ['Wrong code', function () { return h('div', { style: { display: 'flex', flexDirection: 'column' } }, h(PS.OtpForm, { value: '122435', error: 'Incorrect code. Please try again.', onChange: noop, ways: WAYS, way: 'sms', left: 0, onWay: noop, onResend: noop })); }]] },
      { name: 'ReasonList', desc: 'Reasons with a radio each, then a box for more (200 characters): deleting the account, cancelling a loan. plain: no box (Bills’ how-often step).', props: 'items · value (index, -1 none) · onChange · text · onText · plain',
        states: [['Pick', live({ i: -1, t: '' }, function (v, set) { return h(PS.ReasonList, { items: ['I no longer need the money', 'I borrowed by mistake', 'The fees are higher than I expected', 'Other reason'], value: v.i, text: v.t,
          onChange: function (i) { set({ i: i, t: v.t }); }, onText: function (t) { set({ i: v.i, t: t }); } }); })],
          ['Plain (how often)', live({ i: -1 }, function (v, set) { return h(PS.ReasonList, { plain: true, items: ['Every month', 'Just once'], value: v.i, onChange: function (i) { set({ i: i }); } }); })]] },
      { name: 'Keypad · Segmented · SelectBar', desc: 'The amount keypad, the two-way switch (its pill glides) and an option with a radio.',
        props: 'Keypad: onKey · extra · cascade — Segmented: items · value · onChange — SelectBar: on · label · logo · note · trailing (radio at the end) · onClick',
        states: [
          ['Keypad', function () { return h(PS.Keypad, { onKey: noop }); }],
          ['Segmented', live('wallet', function (v, set) { return h(PS.Segmented, { id: 'g-seg', value: v, onChange: set, items: [{ id: 'wallet', label: 'E-Wallet' }, { id: 'bank', label: 'Online bank' }] }); })],
          ['Options', live('gcash', function (v, set) { return col([['maya', 'Maya'], ['gcash', 'GCash']].map(function (w) {
            return h(PS.SelectBar, { key: w[0], on: v === w[0], label: w[1], logo: 'pay-' + w[0], note: 'Supports ₱50k+ loans', onClick: function () { set(w[0]); } }); })); })],
          ['Trailing radio', live('Single', function (v, set) { return col(['Single', 'Married'].map(function (w) { return h(PS.SelectBar, { key: w, on: v === w, label: w, trailing: true, onClick: function () { set(w); } }); })); })]] },
      { name: 'ChoiceSheet', desc: 'What a short choice field opens (Figma Marital status popover): a bottom sheet with a centred title and trailing-radio cards; list: ListItem rows with an Accent tag (ID type).',
        props: 'title · options [strings] · value · onPick · list · tags { option: label } — FormField sheet { title, options, onPick, list, tags } opens it',
        states: [['Cards', live('Single', function (v, set) { return frame(400, h('div', { className: 'ps-page' }, h(PS.Sheet, { open: true, kind: 'plain', className: 'ps-sheet--choice', onClose: noop },
            h(PS.ChoiceSheet, { title: 'Marital status', options: ['Single', 'Married', 'Separated', 'Widowed'], value: v, onPick: set })))); })],
          ['List · tags', live('', function (v, set) { return frame(560, h('div', { className: 'ps-page' }, h(PS.Sheet, { open: true, kind: 'plain', className: 'ps-sheet--choice ps-sheet--choice-list', onClose: noop },
            h(PS.ChoiceSheet, { title: 'ID type', list: true, options: ['PhilSys National ID', 'UMID', 'Driver’s License', 'Passport', 'SSS ID', 'PRC ID'], tags: { 'UMID': 'Higher credit', 'Driver’s License': 'Higher credit', 'Passport': 'Higher credit', 'SSS ID': 'Higher credit' }, value: v, onPick: set })))); })],
          ['From a field', live('', function (v, set) { return frame(420, h('div', { className: 'ps-page', style: { padding: 16 } }, h(PS.FormField, { label: 'Gender', value: v, placeholder: 'Select your gender', sheet: { options: ['Male', 'Female'], onPick: set } }))); })]] },
      { name: 'FormField · Popover', desc: 'The application forms\' field (label above, white 44 px box) and its popover list (DS 7201:12032): glass card, 36 px pills, at most 220 high with a thumb and a fade, 8 px under the box, above it when there is no room.',
        props: 'FormField: label · value · placeholder · onChange | onClick | menu { options, onPick } | sheet { title, options, onPick, list, tags } · icon · clear · error · suggest + onSuggest — Popover: open · options · value · onPick · onClose · anchor · block',
        states: [
          ['Typing', live('', function (v, set) { return h(PS.FormField, { label: 'Email', value: v, placeholder: 'Enter your email', clear: true, onChange: set, suggest: v && v.indexOf('@') < 0 ? [v + '@gmail.com', v + '@yahoo.com'] : [], onSuggest: set }); })],
          ['Error', function () { return h(PS.FormField, { label: 'Total monthly income (PHP)', value: '35k', onChange: noop, clear: true, error: 'Please enter numbers only' }); }],
          ['Menu', live('', function (v, set) { return frame(300, h(PS.FormField, { label: 'Job type', value: v, placeholder: 'Select your job type', menu: { options: ['BPO Worker', 'Freelance', 'Staff/Factory Worker', 'Government/Public Utility', 'Self-employed', 'House Wife', 'Unemployed/Retired'], onPick: set } })); })],
          ['Menu with tags', live('', function (v, set) { return frame(300, h(PS.FormField, { label: 'ID type', value: v, placeholder: 'Select ID type', menu: { options: ['PhilSys National ID', 'UMID', 'Driver’s License', 'Passport', 'SSS ID'], tags: { 'UMID': 'Higher credit', 'Driver’s License': 'Higher credit', 'Passport': 'Higher credit', 'SSS ID': 'Higher credit' }, onPick: set } })); })],
          ['Date', function () { return h(PS.FormField, { label: 'Next payday', value: '', placeholder: 'Select your next payday', icon: 'calendar', onClick: noop }); }],
          ['Picked', function () { return h(PS.FormField, { label: 'City / province', value: 'Quezon City, Metro Manila', placeholder: 'Select city and province', onClick: noop }); }]] },
      { name: 'DatePicker · Wheel', desc: 'The date card (DS 7628:14113): month and year steppers, the days with the chosen one on a brand circle; tap the month or the year for a wheel (react-wheel-picker, vendor/react-wheel-picker@1.2.3) with Cancel / Confirm. The body keeps six weeks\' height.',
        props: 'DatePicker: value { y, m, d } · min · max · onConfirm · onCancel · title — Wheel: options [{ value, label }] · value · onChange · infinite',
        states: [
          ['Days', live({ y: 2026, m: 11, d: 24 }, function (v, set) { return h('div', { className: 'ps-card', style: { padding: '20px 16px 32px' } }, h(PS.DatePicker, { value: v, min: { y: 2026, m: 0, d: 1 }, max: { y: 2027, m: 11, d: 31 }, onConfirm: set, onCancel: noop })); })],
          ['Wheel', live(5, function (v, set) { return h(PS.Wheel, { options: PS.MONTHS.map(function (n, i) { return { value: i, label: n }; }), value: v, onChange: set, infinite: true }); })]] },
      { name: 'DocCard · FileRow', desc: 'Proof of income (DS 9473:27722): a kind of document with a + until a file is added, then its files with their state, a chevron to fold them and a dashed Add files.',
        props: 'DocCard: title · sub · files · open · onToggle · onAdd(element) — FileRow: name · size · state done | compressing | uploading | failed · progress · onRemove · onRetry · pic',
        states: [
          ['Empty', function () { return h(PS.DocCard, { title: 'Payslips', sub: 'From the last 2–3 months', files: [], onAdd: noop, onToggle: noop }); }],
          ['Files', live(true, function (v, set) { return h(PS.DocCard, { title: 'Payslips', sub: 'From the last 2–3 months', open: v, onToggle: function () { set(!v); }, onAdd: noop, files: [
            { id: 'a', name: 'SSS_Contributions_2026.pdf', size: 1153434, state: 'done', onRemove: noop }, { id: 'b', name: 'Payslip_scan_Sept_2026.jpg', size: 2516582, state: 'uploading', progress: 0.62, onRemove: noop },
            { id: 'c', name: 'Payslip_scan_Sept_2026.jpeg', size: 2516582, state: 'compressing', onRemove: noop }, { id: 'd', name: 'SSS_Contributions_2026_012345.png', size: 900000, state: 'failed', onRetry: noop }] }); })],
          ['Picture', function () { return h(PS.FileRow, { name: 'Payslip_scan_Sept_2026.jpg', size: 2516582, state: 'done', pic: PS.asset('art/id-front.png'), onRemove: noop }); }]] },
      { name: 'SelfieTips · LineTabs', desc: 'The selfie instructions (DS 5585:5407): three pictures with a tick or a cross, and More (three brand dots) for the full tip. Underlined tabs (the address sheet\'s Region / Province / City): the line glides to the step; a step not reached yet is grey.',
        props: 'SelfieTips: items [{ art, label, ok }] · title · onMore(element) — LineTabs: items [{ id, label, off }] · value · onChange · id · hug',
        states: [['Selfie tips', function () { return h(PS.SelfieTips, { onMore: noop }); }],
          ['Tabs', live('province', function (v, set) { return h(PS.LineTabs, { id: 'g-lt', value: v, onChange: set, items: [{ id: 'region', label: 'Region' }, { id: 'province', label: 'Province' }, { id: 'city', label: 'City', off: v === 'region' }] }); })],
          ['Tabs · hug (long labels)', live('details', function (v, set) { return h(PS.LineTabs, { id: 'g-lt2', hug: true, value: v, onChange: set, items: [{ id: 'details', label: 'Application details' }, { id: 'plan', label: 'Payment plan' }, { id: 'default', label: 'Default' }] }); })]] },
      { name: 'Search · Consent', desc: 'The search pill of full-height sheets and the small agreement line.',
        props: 'Search: value · onChange · placeholder — Consent: on · onToggle · children',
        states: [
          ['Search', live('', function (v, set) { return h(PS.Search, { value: v, onChange: set, placeholder: 'Search bank name' }); })],
          ['Consent', live(true, function (v, set) { return h(PS.Consent, { on: v, onToggle: function () { set(!v); } }, 'By continuing, you agree to our ', h('b', null, 'Terms of Service'), '.'); })]] },
      { name: 'UploadTile', desc: 'A picture slot (ID sides, documents): the sample or a +, a veil with the pulse while it uploads, a green tick or a red cross in the corner.', props: 'art (png in assets/art) · label · state empty | loading | done | error · onClick',
        states: [['States', function () { return h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } },
          h(PS.UploadTile, { art: 'id-front', label: 'Empty', onClick: noop }), h(PS.UploadTile, { art: 'id-front', label: 'Uploading', state: 'loading' }),
          h(PS.UploadTile, { art: 'id-back', label: 'Done', state: 'done' }), h(PS.UploadTile, { art: 'id-back', label: 'Failed', state: 'error' })); }],
          ['No picture', function () { return h('div', { style: { width: 160 } }, h(PS.UploadTile, { label: 'Add a photo', onClick: noop })); }]] }] },

    { id: 'status', title: 'Home states', items: [
      { name: 'StateCard', desc: 'The brand card of an application state, in place of the credit card.', props: 'title · body · icon · timer { label, value } · support { text, onClick } · button { label, icon, tone, onClick } · second { label, onClick }',
        states: [
          ['In progress', function () { return h(PS.StateCard, { icon: 'history', title: 'Application in progress', body: 'We’ve got your application and we’re reviewing it now.' }); }],
          ['Add documents', function () { return h(PS.StateCard, { title: 'Help us review your application', body: 'Add documents that show your job or income.', timer: { label: 'Time remaining', value: '47h 57m 10s' }, button: { label: 'Add documents', tone: 'white', onClick: noop } }); }],
          ['Bills sent back', function () { return h(PS.StateCard, { title: 'We couldn’t use these bills', body: 'The due date wasn’t readable. Upload other bills, or skip and go on with Express.', button: { label: 'Upload other bills', tone: 'white', onClick: noop }, second: { label: 'Skip', onClick: noop } }); }],
          ['Not approved', function () { return h(PS.StateCard, { title: 'Application wasn’t approved', body: 'We can’t offer you a credit limit right now. You can apply again after 30 days.', support: { text: 'Have a question about the result? Chat with support!', onClick: noop } }); }],
          ['Expired', function () { return h(PS.StateCard, { title: 'Your application expired', body: 'Apply again to see your credit limit.', button: { label: 'Reapply now', onClick: noop } }); }]] },
      { name: 'Strip', desc: 'A white one-line card that leads somewhere: loan updates, or a question to support. Raised: the default shadow (on home). Note: not tappable, a message on a page (why the Plus bills were sent back).', props: 'icon · tone · title · sub · text · count · chevron · raised · note · onClick',
        states: [
          ['Loan update', function () { return h(PS.Strip, { icon: 'info', title: 'You have updates on your loan', sub: 'Tap to view the latest status', count: 1, onClick: noop }); }],
          ['Chat', function () { return h(PS.Strip, { icon: 'support-chat', text: 'Have a question about your application? Chat with support!', chevron: true, onClick: noop }); }],
          ['Raised', function () { return h(PS.Strip, { icon: 'info', title: 'You have updates on your loan', sub: 'Tap to view the latest status', count: 1, raised: true, onClick: noop }); }],
          ['Note (sent back)', function () { return h(PS.Strip, { note: true, tone: 'negative', icon: 'info', title: 'We couldn’t use your last bills', sub: 'We couldn’t read the due date on your credit card bill. Try a clearer photo, or add another bill.' }); }]] },
      { name: 'Hero · Reviews · OfferCard · PermissionCard', desc: 'The first home page before there is a limit, what customers say, another product when ours isn’t available, and one permission with its reason.',
        props: 'Hero: label · amount · tagline · stats · action — Reviews: items — OfferCard: logo · tag · label · value · rows — PermissionCard: icon · title · body',
        states: [
          ['Hero', function () { return h(PS.Hero, { label: 'You may qualify for up to', amount: 50000, tagline: 'Fast, clear,\ncredit when life can’t wait.', stats: [{ value: '<0.3%', label: 'Daily rate' }, { value: '91-180d', label: 'Terms' }, { value: '3 mins', label: 'Approval' }], action: 'Check your limit', onClick: noop }); }],
          ['Reviews', function () { return h(PS.Reviews, { items: [{ title: 'Borrow Again Anytime', text: '"Super convenient revolving limit! Paid my dues and was able to borrow again in just a few minutes."', name: 'John S.' }, { title: '100% Legit, Low Interest', text: '"Legit and highly recommended, low interest and no hidden fees."', name: 'Maria C.' }] }); }],
          ['Offer', function () { return h(PS.OfferCard, { logo: 'loadcash', name: 'LoadCash', tag: 'Best match', label: 'Max amount', value: '₱50,000', rows: [{ label: 'Max term', value: '180 days' }], onClick: noop }); }],
          ['Permission', function () { return h(PS.PermissionCard, { icon: 'camera', title: 'Camera', body: 'Used for facial verification, ID verification, and uploading ID photos.' }); }]] }] },

    { id: 'pay', title: 'Repayments', items: [
      { name: 'Installment · PayBar · PayDock · ScamStrip', desc: 'One repayment with its tick, the total above the tab bar, and the scam warning whose text runs sideways.',
        props: 'Installment: month · day · amount · sub · tone · on · onToggle · note · noteIcon · onDetail — PayBar: total · was · onPay · disabled — ScamStrip: children · onClick',
        states: [
          ['Overdue', live(true, function (v, set) { return h(PS.Installment, { month: 'JAN', day: '15', amount: 2050, tone: 'negative', sub: 'Overdue 18 days', note: 'Includes ₱50.00 penalty', noteIcon: 'info', on: v, onToggle: function () { set(!v); }, onDetail: noop }); })],
          ['Upcoming', live(false, function (v, set) { return h(PS.Installment, { month: 'JUL', day: '20', amount: 1234.5, tone: 'brand', sub: 'Due in 45 days', note: 'Loan from Dec 31, 2026', noteIcon: 'order', on: v, onToggle: function () { set(!v); }, onDetail: noop }); })],
          ['Due today', live(true, function (v, set) { return h(PS.Installment, { month: 'JAN', day: '15', amount: 2000, tone: 'brand', sub: 'Due today', note: 'It\'s your due date. No penalty until Jan 18', noteIcon: 'order', on: v, onToggle: function () { set(!v); }, onDetail: noop }); })],
          ['Overdue 1–2 days', live(true, function (v, set) { return h(PS.Installment, { month: 'JAN', day: '15', amount: 2000, tone: 'negative', sub: 'Overdue 2 days', note: 'Pay now to avoid a ₱50.00 penalty', noteIcon: 'info', on: v, onToggle: function () { set(!v); }, onDetail: noop }); })],
          ['Overdue 3 days', live(true, function (v, set) { return h(PS.Installment, { month: 'JAN', day: '15', amount: 2000, tone: 'negative', sub: 'Overdue 3 days', note: 'Pay by 11:59 PM to avoid a ₱50.00 penalty', noteIcon: 'info', on: v, onToggle: function () { set(!v); }, onDetail: noop }); })],
          ['Total', function () { return h(PS.PayBar, { total: 2050, onPay: noop }); }],
          ['Scam strip', function () { return h(PS.ScamStrip, { onClick: noop }, 'Beware of scams. Contact in‑app customer service to verify transaction requests from outside the app.'); }],
          ['Nothing picked', function () { return h(PS.PayBar, { total: 0, disabled: true, onPay: noop }); }],
          ['Docked', function () { return frame(200, h(PS.PayDock, null, h(PS.PayBar, { total: 2050, onPay: noop }))); }]] },
      { name: 'Repayment coupons', desc: 'Coupons that take money off a payment: the coupon line on a ticked payment (hidden when you have no coupons), and the coupons for one payment (one coupon per payment).',
        props: 'Installment: coupon { state applied | pick | none · value · saved · count · onClick } — RepayCouponSheet: title · onClose · none { on, onPick } · children (CouponOption: save · note)',
        states: [
          ['Payment · coupon on', function () { return h(PS.Installment, { month: 'OCT', day: '25', amount: 1343.75, tone: 'negative', sub: 'Overdue 18 days', note: 'Includes ₱62.50 penalty', noteIcon: 'info', on: true, onToggle: noop, onDetail: noop,
            coupon: { state: 'applied', value: '100% OFF · Late payment fee', saved: 62.5, onClick: noop } }); }],
          ['Payment · choose', function () { return h(PS.Installment, { month: 'NOV', day: '24', amount: 1350, sub: 'Due in 12 days', note: 'Loan from Oct 10, 2026', noteIcon: 'order', on: true, onToggle: noop, onDetail: noop,
            coupon: { state: 'pick', count: 2, onClick: noop } }); }],
          ['Payment · you have coupons, none fits', function () { return h(PS.Installment, { month: 'NOV', day: '09', amount: 1350, tone: 'negative', sub: 'Overdue 3 days', note: 'Pay by 11:59 PM to avoid a ₱62.50 penalty', noteIcon: 'info', on: true, onToggle: noop, onDetail: noop,
            coupon: { state: 'none' } }); }],
          ['One payment\'s coupons', function () { return h(InSheet, { kind: 'page', height: 620, render: function (close) { return h(Stateful, { first: 'r50', render: function (v, set) {
            function opt(id, o) { return h(PS.CouponOption, Object.assign({ key: id, state: v === id ? 'selected' : 'default', onPick: function () { set(id); } }, o)); }
            return h(PS.RepayCouponSheet, { title: 'Choose a coupon', onClose: close, none: { on: !v, onPick: function () { set(null); } } },
              opt('r50', { value: '₱50 OFF', label: 'Interest and service fee', save: '−₱50.00' }),
              opt('r20', { value: '20% OFF', label: 'Interest and service fee', save: '−₱20.00', note: 'On your Nov 9 payment', expiresAt: Date.now() + 20 * 3600e3 }),
              h(PS.CouponOption, { key: 'rw', value: '100% OFF', label: 'Late payment fee', state: 'unavailable', rule: 'Only for payments with a late payment fee' }));
          } }); } }); }]] },
      { name: 'RepayCard · InsetRows · QrPanel · PayTimer · Accordion', desc: 'What to pay and how: a button to the e‑wallet, the reference rows, or a QR code; then an example that opens.',
        props: 'RepayCard: amount · due · onCopy · children — InsetRows: rows — QrPanel: merchant · onSave — PayTimer: seconds — Accordion: title · open · children',
        states: [
          ['App', function () { return h(PS.RepayCard, { amount: 2000, due: 'December 12, 2026', onCopy: noop }, h(PS.Button, { block: true }, 'Open GCash'), h(PS.PayTimer, null)); }],
          ['Transfer', function () { return h(PS.RepayCard, { amount: 2000, due: 'December 12, 2026', onCopy: noop }, h(PS.InsetRows, { rows: [{ label: 'Payment No.', value: 'PH0000351234567' }, { label: 'Sender’s name', value: 'Sam Ge' }] })); }],
          ['QR code', function () { return h(PS.RepayCard, { amount: 2000, due: 'December 12, 2026', onCopy: noop }, h(PS.QrPanel, { merchant: 'Payso', onSave: noop }), h(PS.PayTimer, null)); }],
          ['Example', function () { return h(PS.Accordion, { title: 'Repayment example (GCash)', open: true }, '1. Open the GCash app and tap "Pay Bills".\n2. Select "Loans" and find "PeraSure".'); }]] },
      { name: 'MethodPicker · Pager', desc: 'Ways to pay: categories on a rail, the methods of each on the right. Pager: the dots under cards you step through.',
        props: 'MethodPicker: cats · value · onCat · onPick · q (search: matches only, typed part green) — Pager: n · i',
        states: [
          ['Methods', live('qr', function (v, set) { return h(PS.MethodPicker, { cats: CATS, value: v, onCat: set, onPick: noop }); })],
          ['Searching', live('qr', function (v, set) { return h(PS.MethodPicker, { cats: CATS, q: 'gc', value: v, onCat: set, onPick: noop }); })],
          ['Pager', live(0, function (v, set) { return col([h(PS.Pager, { key: 'p', n: 3, i: v }), h(PS.Button, { key: 'b', size: 'sm', onClick: function () { set((v + 1) % 3); } }, 'Next')]); })]] },
      { name: 'Carousel', desc: 'Pages side by side, swiped left or right (or moved by index) on the Smooth spring, as tall as the tallest page so nothing jumps; the dots follow the swipe. Only the card on show plays its animation, again from the start each time (the anti-scam cards).',
        props: 'pages [nodes] · index · onIndex(i) · dots · gap (pages → dots: a gap token, default 2xl)',
        states: [['Swipe', live(0, function (v, set) { return col([h(PS.Carousel, { key: 'c', index: v, onIndex: set, dots: true, pages: [['customer-service', 'Customer service is only available in the app'], ['safe-transaction', 'Keep all payments and transactions in the app'], ['verification-code', 'Keep your verification code private']].map(function (c, k) {
          return h('div', { key: k, style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '8px 16px 0' } }, h(PS.Anim, { name: c[0], size: 100, active: k === v }), h('p', { className: 'ps-t-section-md' }, c[1]));
        }) }), h(PS.Button, { key: 'b', block: true, onClick: function () { set((v + 1) % 3); } }, 'Next')]); })]] },
      { name: 'Accordion', desc: 'A card that opens. Small: the quiet 14 px one with an optional 28 px brand tile before its title (DS 9224:37691; the loan estimate now uses ReminderCarousel).', props: 'title · open · small · icon · children',
        states: [['Default', function () { return h(PS.Accordion, { title: 'Repayment example (GCash)', open: true }, '1. Open the GCash app and tap "Pay Bills".\n2. Select "Loans" and find "PeraSure".'); }],
          ['Small · tile', function () { return h(PS.Accordion, { small: true, icon: 'heart', title: 'A friendly reminder', open: true }, 'Take a look at the estimated loan amounts and rates. If they work for you, continue to apply. We’ll review your details to work out your final offer.'); }]] },
      { name: 'ReminderCarousel', desc: 'The loan estimate\'s reminders (owner 2026-12-09, replaces the small Accordion there): notes in one card that move on by themselves every 5 s and can be swiped, the dots under them; no open / close, the card as tall as its tallest note. Holds still while pressed, hovered or focused.',
        props: 'slides [{ icon, title, body }] · interval (ms, 5000; 0 = no auto) · index (first note shown)',
        states: [['Auto · 5 s', function () { return h(PS.ReminderCarousel, { slides: REMINDERS }); }],
          ['Second note', function () { return h(PS.ReminderCarousel, { slides: REMINDERS, index: 1, interval: 0 }); }]] },
      { name: 'PenaltyInfo', desc: 'How penalties work for an installment (Figma 10545:38381): the content of the big tooltip (width 288) — the rules in a 100 px column, the first in brand, the others red, a line, a note.', props: 'title · rows [[when, what]] · note',
        states: [['Card', function () { return h('div', { className: 'ps-bubble', style: { padding: 16, borderRadius: 24, width: 288 } }, h(PS.PenaltyInfo, { rows: PENALTIES })); }]] },
      { name: 'ScamTips', desc: '"Protect yourself from scams" in a card sheet (className ps-scams): cards swiped or moved on with Next, as tall as the tallest, the dots following; only the card on show plays, from the start each time.', props: 'cards [{ anim, title, body }] · index · onIndex · onNext · onClose',
        states: [['Sheet', function () { return h(InSheet, { className: 'ps-scams', height: 560, render: function (close) { return h(Stateful, { first: 0, render: function (i, set) {
          return h(PS.ScamTips, { cards: SCAMS, index: i, onIndex: set, onNext: function () { if (i < SCAMS.length - 1) set(i + 1); else close(); }, onClose: close }); } }); } }); }]] },
      { name: 'GuestPay', desc: 'Payment when not signed in (Figma 52:7683): a text block and a 264 px button, at the height of a loading page\'s coin.', props: 'onLogin',
        states: [['Logged out', function () { return h('div', { className: 'g-frame', style: { height: 520, '--ph': '520px' } }, h(PS.Screen, { top: { left: h(PS.Glass, { round: false }, 'Payment') } }, h(PS.GuestPay, { onLogin: noop }))); }]] },] },

    { id: 'apply', title: 'Applying and identity', items: [
      { name: 'PageHead', desc: 'A page\'s own big title with one line under it (24 / 32 and 14 / 20, 8 in from the column); centred on the welcome pages.', props: 'title · body · center',
        states: [['Default', function () { return h(PS.PageHead, { title: 'Verify your identity', body: 'Choose an ID type and upload a clear photo.' }); }],
          ['Centred', function () { return h(PS.PageHead, { center: true, title: 'Why do we ask for these?', body: 'To create your personalized loan service, we need your consent to access your data.' }); }]] },
      { name: 'PageHero', desc: 'A picture over a centred PageHead (Permissions: "Why do we ask for these?").', props: 'art · ext · size (120) · title · body',
        states: [['Permissions', function () { return h(PS.PageHero, { art: 'permission', title: 'Why do we ask for these?', body: 'To create your personalized loan service, we need your consent to access your data.' }); }]] },
      { name: 'EstimateCard', desc: 'The loan estimate (DS 9224:37691): the amount card and the numbers as one card — a line after the terms, the rows, a line, the schedule link — and a note under it.',
        props: 'AmountCard\'s props (label · amount · min · max · step · terms · term · termNote · onAmount · onTerm) + rows · link { label, onClick } · note · edit (false: no pencil, as on the loan estimate)',
        states: [['Live', live({ amount: 12500, term: 6 }, function (v, set) {
          var per = Math.round(v.amount * (1 + 0.003 * 30 * v.term) / v.term * 100) / 100;
          return h(PS.EstimateCard, { label: 'Estimated credit limit', edit: false, amount: v.amount, min: 500, max: 50000, step: 100, terms: [3, 6, 8], term: v.term, termNote: '30 days / term',
            onAmount: function (a) { set({ amount: a, term: v.term }); }, onTerm: function (t) { set({ amount: v.amount, term: t }); },
            rows: [{ label: 'Daily fee', value: PS.money(v.amount * 0.003) }, { label: 'First payment date', value: 'Dec 12, 2026' }, { label: 'Per installment', value: PS.money(per) }, { label: 'Total payment', value: PS.money(per * v.term) }],
            link: { label: 'View payment schedule', onClick: noop }, note: 'These are examples only. Approval and your final loan details depend on our review.' }); })]] },
      { name: 'IdSideCard', desc: 'One side of the ID (Figma 52:6066 / 52:6134): the sample picture with a hint, or the photo taken — blurred under a green ring and a tick that springs in — with Camera / Album.',
        props: 'side front | back · title · name · hint · pic (data URL once taken) · onCamera · onAlbum',
        states: [['To add', function () { return h(PS.IdSideCard, { side: 'front', title: 'Upload front side of ID', name: 'Front side of ID', hint: 'Show the side with your photo', onCamera: noop, onAlbum: noop }); }],
          ['Added', live(PS.asset('art/id-back.png'), function (v, set) { return h(PS.IdSideCard, { side: 'back', title: 'Upload back side of ID', name: 'Back side of ID', hint: 'Show the other side', pic: v, onCamera: function () { set(null); setTimeout(function () { set(PS.asset('art/id-back.png')); }, 400); }, onAlbum: noop }); })]] },
      { name: 'IdCamera · Shutter', desc: 'The ID camera (DS 5788:13914; layout after CashSaya’s ID camera): the whole screen, laid out for an ID held sideways — the box has the ID’s own shape (1 : 1.585) and is as big as the screen allows, centred between the back button and the shutter; the side (right) and the one-line hint (left) sit 4 from it, all turned 90°; the shutter, a back button turned the same way. Here without a camera: the box says so, and the shutter still passes the step with a sample.',
        props: 'IdCamera: side · cam (PS.useCamera(\'environment\', true)) · onShoot · onClose — Shutter: onClick · label — PS.useCamera(facing, on) → { video, state, snap(fallback) } · PS.pickFile(accept, then, capture)',
        states: [['Front', function () { return phone(740, h(PS.IdCamera, { side: 'front', cam: NOCAM, onShoot: noop, onClose: noop })); }],
          ['Back', function () { return phone(740, h(PS.IdCamera, { side: 'back', cam: NOCAM, onShoot: noop, onClose: noop })); }]] },
      { name: 'Selfie', desc: 'The front camera in the circle (DS 5561:7329), the tips under it. Checking: only the circle stays, a dashed ring turns ("Uploading"); a failed check turns it red.',
        props: 'state live | checking | failed · cam (PS.useCamera(\'user\', state === \'live\')) · children (under the circle)',
        states: [['Live', function () { return h(PS.Selfie, { state: 'live', cam: NOCAM }, h(PS.SelfieTips, { onMore: noop })); }],
          ['Checking', function () { return h(PS.Selfie, { state: 'checking', cam: NOCAM }); }],
          ['Failed', function () { return h(PS.Selfie, { state: 'failed', cam: NOCAM }); }]] },
      { name: 'FaceCamera', desc: 'Confirm your identity (DS 8667:28313 / 8667:28329): black, an oval, the hint under it; after the shutter the photo with Take again / Next.',
        props: 'cam (PS.useCamera(\'user\', !shot)) · shot · title · onBack · onTake · onRetake · onNext',
        states: [['Camera', live(null, function (v, set) { return phone(740, h(PS.FaceCamera, { cam: NOCAM, shot: v, onBack: noop, onTake: function () { set(PS.asset('art/selfie-tip-1.png')); }, onRetake: function () { set(null); }, onNext: noop })); })],
          ['Photo taken', live(PS.asset('art/selfie-tip-1.png'), function (v, set) { return phone(740, h(PS.FaceCamera, { cam: NOCAM, shot: v, onBack: noop, onTake: function () { set(PS.asset('art/selfie-tip-1.png')); }, onRetake: function () { set(null); }, onNext: noop })); })]] },
      { name: 'IdResult · SheetHero · ChoiceList · PhotoTips', desc: 'What the ID check says, in a card sheet (className ps-idres). In use (DS 5908:10722): a picture, the title, ways forward as outlined buttons and a quiet "Use a different ID". Failed (DS 5908:11000): why photos fail, two by two; "Try again" is the quiet button, since repeated tries count against the application.',
        props: 'IdResult: state inuse | failed · onLogin · onRecover · onOther · onRetry · onManual · onClose — SheetHero: art | pic · title · body — ChoiceList: items [{ title, sub, onClick }] · more { label, onClick } — PhotoTips: tips · art',
        states: [['In use', function () { return h(InSheet, { className: 'ps-idres', height: 560, render: function (close) { return h(PS.IdResult, { state: 'inuse', onLogin: close, onRecover: close, onOther: close }); } }); }],
          ['Failed', function () { return h(InSheet, { className: 'ps-idres', height: 560, render: function (close) { return h(PS.IdResult, { state: 'failed', onClose: close, onRetry: close, onManual: close }); } }); }]] },
      { name: 'FileList · FileNote', desc: 'Support documents in a form (DS 9548:30951): each file on a white card, then the dashed Add files with the count (and the hint while there are none); it opens Take a photo / Choose from photos / Choose from files.',
        props: 'FileList: label · files [{ name, size, pic }] · max · hint · note · onAdd(option) · onRemove(index) — FileNote: children',
        states: [['Files', live([{ name: 'Payslip_scan_Sept_2026.jpg', size: 2516582, pic: PS.asset('art/id-front.png') }], function (v, set) {
            return frame(300, h('div', { style: { padding: 16 } }, h(PS.FileList, { label: 'Support documents (optional)', files: v, max: 3, note: 'Supports JPG, JPEG, PNG and PDF.', hint: 'Show us your job or income with payslips, bank or e‑wallet statements, or a company ID.',
              onAdd: function (o) { if (v.length < 3) set(v.concat([{ name: o === 'Choose from files' ? 'COE_2026.pdf' : 'Photo_' + (v.length + 1) + '.jpg', size: 900000, pic: o === 'Choose from files' ? null : PS.asset('art/id-back.png') }])); },
              onRemove: function (i) { set(v.filter(function (x, j) { return j !== i; })); } }))); })],
          ['Empty', function () { return h(PS.FileList, { label: 'Support documents (optional)', files: [], max: 3, note: 'Supports JPG, JPEG, PNG and PDF.', hint: 'Show us your job or income with payslips, bank or e‑wallet statements, or a company ID.', onAdd: noop, onRemove: noop }); }]] },
      { name: 'KindUpload', desc: 'Documents added by kind (the Plus bills page): a checklist — one white card per group, a row per kind in a fixed order (its name, what counts, a +). Tapping + opens Take a photo / Choose from photos / Choose from files — one menu, never two. The row opens in place to show its files, with a green “1 file uploaded”; nothing else moves.',
        props: 'label · kinds [{ id, title, sub }] · files { kindId: [{ name, size, pic }] } · max · onAdd(kindId, option) · onRemove(kindId, index) · onFull(kindId)',
        states: (function () {
          var REQ = [{ id: 'card', title: 'Credit card bill', sub: 'Your latest statement' }, { id: 'loan', title: 'Loan app bill', sub: 'From another loan app you use' }];
          var OPT = [{ id: 'payslip', title: 'Payslip', sub: 'Your latest one' }, { id: 'bank', title: 'Bank statement', sub: 'Your latest statement' }, { id: 'utility', title: 'Utility bill', sub: 'Power, water or internet' }];
          function kup(kinds, start) {
            return live(start, function (v, set) {
              return frame(340, h('div', { style: { padding: 16 } }, h(PS.KindUpload, { label: kinds === REQ ? 'REQUIRED · ADD AT LEAST ONE' : 'OPTIONAL', kinds: kinds, files: v, onFull: noop,
                onAdd: function (id, o) { var n = Object.assign({}, v); n[id] = (n[id] || []).concat([{ name: o === 'Choose from files' ? 'Statement_Nov_2026.pdf' : 'Photo_' + ((n[id] || []).length + 1) + '.jpg', size: 1153434, pic: o === 'Choose from files' ? null : PS.asset('art/id-front.png') }]); set(n); },
                onRemove: function (id, i) { var n = Object.assign({}, v); n[id] = n[id].filter(function (x, j) { return j !== i; }); set(n); } })));
            });
          }
          var one = { card: [{ name: 'BPI_statement_Nov.pdf', size: 1153434 }] };
          return [['Required · nothing yet', kup(REQ, {})], ['Required · one kind added', kup(REQ, one)],
            ['Required · both added', kup(REQ, { card: one.card, loan: [{ name: 'Loan_app_screenshot.jpg', size: 820000, pic: PS.asset('art/id-back.png') }] })],
            ['Optional · nothing yet', kup(OPT, {})], ['Optional · one kind added', kup(OPT, { payslip: [{ name: 'Payslip_Nov_2026.pdf', size: 640000 }] })]];
        })() },
      { name: 'SearchSheet · BankList', desc: 'A full-height sheet\'s search and close over the top, on the sheet\'s own veil so what scrolls up fades under it. Grey (Figma 52:7763) for the bank list — banks by first letter, a 24 px logo before each — or white (DS 7792:15391: sheet className ps-sheet--white) for the ways to pay.',
        props: 'SearchSheet: placeholder · value · onChange · onClose · tone inset | white · bodyRef · children — BankList: groups [{ title, items: [{ id, name, logo }] }] · q (highlight) · onPick',
        states: [['Banks', function () { return h(InSheet, { kind: 'page', height: 620, render: function (close) { return h(Stateful, { first: '', render: function (q, setQ) {
            var g = bankGroups(q);
            return h(PS.SearchSheet, { value: q, onChange: setQ, placeholder: 'Search bank name', onClose: close }, g.length ? h(PS.BankList, { groups: g, q: q, onPick: close }) : h(PS.EmptyState, { title: 'No matching banks found', sheet: true })); } }); } }); }],
          ['Banks · no match', function () { return h(InSheet, { kind: 'page', height: 620, render: function (close) { return h(Stateful, { first: 'zzzz', render: function (q, setQ) {
            var g = bankGroups(q);
            return h(PS.SearchSheet, { value: q, onChange: setQ, placeholder: 'Search bank name', onClose: close }, g.length ? h(PS.BankList, { groups: g, q: q, onPick: close }) : h(PS.EmptyState, { title: 'No matching banks found', sheet: true })); } }); } }); }],
          ['White', function () { return h(InSheet, { kind: 'page', className: 'ps-sheet--white', height: 620, render: function (close) { return h(Stateful, { first: { q: '', c: 'qr' }, render: function (v, set) {
            return h(WhiteSheet, { v: v, set: set, close: close }); } }); } }); }]] },
      { name: 'PlacePicker', desc: 'The address sheet (DS 5975:10755 · 5975:10704 · 5975:11304): Region → Province → City, the line under the step; or search, with cities, provinces and regions in groups and the typed part in brand blue. The app gives it the Philippines\' real list (PSA PSGC); here a short sample.',
        props: 'places [[region, [[province, [cities]]]]] · onPick(city, province) · onClose · placeholder · id',
        states: [['Pick', function () { return h(InSheet, { kind: 'page', height: 620, render: function (close) { return h(PS.PlacePicker, { places: PLACES, onPick: close, onClose: close, id: 'g-places' }); } }); }]] }] },

    { id: 'help', title: 'Help articles', items: [
      { name: 'Article · Feedback · RelatedLinks', desc: 'A help article (DS 5453:4947): the answer in headings, paragraphs and dashed lists; "Was this article helpful?" full width between two lines (the answer chosen turns dark, the title thanks you); then related articles.',
        props: 'Article: blocks [{ h } | { p } | { list }] — Feedback: value · onVote · question · thanks — RelatedLinks: title · items [{ id, label, onClick }]',
        states: [['Article', function () { return h(PS.Article, { blocks: ARTICLE }); }],
          ['Feedback', live(null, function (v, set) { return h(PS.Feedback, { value: v, onVote: set }); })],
          ['Related', function () { return h(PS.RelatedLinks, { title: 'Related articles', items: [{ id: 'a', label: 'What is the application process?', onClick: noop }, { id: 'b', label: 'How much can I borrow?', onClick: noop }, { id: 'c', label: 'Can I have multiple active loans?', onClick: noop }] }); }]] }] },

    { id: 'lists', title: 'Lists', items: [
      { name: 'LinkList · Facts', desc: 'Rows that lead somewhere (with an icon, a value, or brand-coloured labels) and labelled facts.',
        props: 'LinkList: title · tone link | plain · tall (22 px rows: help) · items [{ label, icon, value, trail, tone danger (red, no chevron), onClick }] — Facts: rows',
        states: [
          ['Links', function () { return h(PS.LinkList, { title: 'Legal', tone: 'link', items: [{ label: 'Terms of Service', onClick: noop }, { label: 'Loan Agreement', onClick: noop }] }); }],
          ['Contacts', function () { return h(PS.LinkList, { items: [{ id: 'tel', icon: 'phone', label: 'Hotline', value: '(+632)82712800' }, { id: 'mail', icon: 'email', label: 'Email', value: 'customercare@perasure.ph' }] }); }],
          ['Outside', function () { return h(PS.LinkList, { items: [{ label: 'BIR Registration', trail: 'link', onClick: noop }] }); }],
          ['Edit · delete', function () { return h(PS.LinkList, { items: [{ id: 'e', label: 'Edit this bill', onClick: noop }, { id: 'x', label: 'Delete this bill', tone: 'danger', onClick: noop }] }); }],
          ['Facts', function () { return h(PS.Facts, { rows: [{ label: 'SEC registered number', value: '2020100002616-03' }, { label: 'Certificate of authority (CA)', value: 'No. 3410' }] }); }],
          ['Help topics', function () { return h(PS.LinkList, { tall: true, tone: 'link', title: 'Explore all topics', items: [{ label: 'Applying for a loan', onClick: noop }, { label: 'Repayments', onClick: noop }, { label: 'Your account', onClick: noop }] }); }]] },
      { name: 'Message · Bullets', desc: 'An inbox message (its kind and time over the card), and a card of short points after grey dots ("What you need to know").', props: 'Message: kind · time · title · body — Bullets: items',
        states: [['Message', function () { return h(PS.Message, { kind: 'Reminder', time: '12:59, MAY 18', title: 'You have a new coupon', body: '25% off first‑payment interest on your next loan. Use it before Nov 13, 2026.' }); }],
          ['Bullets', function () { return h(PS.Section, { label: 'WHAT YOU NEED TO KNOW' }, h(PS.Bullets, { items: ['You only need to repay the principal amount.', 'We’ll cancel your loan once we get the full principal within 12 hours.', 'Cancelling often may affect your future loan applications.'] })); }]] },
      { name: 'ActivityItem · InboxItem · HistoryRow', desc: 'One line of credit history, a message, and a loan in the history with its state.',
        props: 'ActivityItem: icon · tone · title · sub · amount · up · date · note · noteValue — InboxItem: kind · time · unread · title · body · onOpen — HistoryRow: amount · state · label · onClick',
        states: [
          ['Activity', function () { return h(PS.ActivityItem, { icon: 'money-in', tone: 'positive', title: 'Repayment completed', sub: 'Available credit was restored', amount: '+ ₱5,000', up: true, date: 'Jun 24, 2026, 06:10', note: 'Available:', noteValue: '₱5,000' }); }],
          ['Message', function () { return h(PS.InboxItem, { kind: 'System notification', time: '21h ago', unread: true, title: 'Your credit limit is ready', body: 'You’ve been approved for a revolving credit limit of ₱50,000. You can choose how much to borrow based on your available credit.', onOpen: noop }); }],
          ['History', function () { return col([['review', 'Under review'], ['disbursing', 'Disbursing'], ['declined', 'Not approved'], ['action', 'Action needed'], ['paid', 'Paid off']].map(function (x) {
            return h(PS.HistoryRow, { key: x[0], amount: 2000, state: x[0], label: x[1], onClick: noop }); })); }]] },
      { name: 'HubCard · Tiles · Tips', desc: 'The credit limit hub: total with used and available, picture tiles, numbered advice.',
        props: 'HubCard: total · used · available · unknown (-- when the credit couldn’t be loaded) · onWithdraw · onInfo — Tiles: title · items — Tips: title · items',
        states: [
          ['Hub', function () { return h(PS.HubCard, { total: 50000, used: 5000, available: 45000, onWithdraw: noop, onInfo: noop }); }],
          ['Hub · couldn’t load', function () { return h(PS.HubCard, { unknown: true, onWithdraw: noop, onInfo: noop }); }],
          ['Tiles', function () { return h(PS.Tiles, { title: 'Credit history', items: [{ id: 'a', art: 'credit-adjustments', label: 'Credit adjustments', onClick: noop }, { id: 'b', art: 'borrowing-activity', label: 'Borrowing activity', onClick: noop }] }); }],
          ['Tips', function () { return h(PS.Tips, { title: 'How to improve your credit limit', items: [{ title: 'Repay on time', body: 'Pay on or before your due date to qualify for limit increases.' }, { title: 'Use loans responsibly', body: 'Regular borrowing and repayment can help build a better credit profile.' }] }); }]] }] },

    { id: 'fx', title: 'Motion pieces', items: [
      { name: 'OrderSubmit', desc: 'The loan request being sent: the coin spins while three lines take turns, then lands on the tick (the Order submit demo).', props: 'lines · submitMs · holdMs · onDone',
        states: [['Play', function () { return h(Replay, null, function () { return frame(340, h(PS.OrderSubmit, { onDone: noop })); }); }]] },
      { name: 'CardRebind', desc: 'Change bank card, after the selfie: Order submit with its own three lines, 2 s for each of the first two; after the tick it goes back to the loan request.',
        props: 'lines · holdMs · submitMs · lastHoldMs · onDone',
        states: [['Play', function () { return h(Replay, null, function () { return frame(340, h(PS.CardRebind, { onDone: noop })); }); }]] },
      { name: 'OtpSheet', desc: '"Verify it’s you" → "Enter code" in one sheet that changes height (the OTP sheet morph demo). The test code is typed for you.', props: 'open · phone · outcome ok | wrong | fail · auto · onClose · onVerified · onChange',
        states: [['Open it', live(false, function (v, set) { return frame(460, [h('div', { key: 'b', style: { padding: 24 } }, h(PS.Button, { block: true, onClick: function () { set(true); } }, 'Confirm')),
          h(PS.OtpSheet, { key: 's', open: v, phone: '091****6789', outcome: 'ok', onClose: function () { set(false); }, onVerified: function () { set(false); }, onChange: noop })]); })]] },
      { name: 'CreditLimitIntro', desc: 'The Credit limit increase over a page (the shipped coins page in a frame, as in the Withdraw demo): it plays, holds 3 s (a tap skips the wait) and leaves. In the app it closes into home\'s credit card (exit); on its own it fades out.',
        props: 'data { old, new, inc, exp } · mode available | total · exit(o) · onDone · holdMs',
        states: [['Play', live(false, function (v, set) { return frame(640, [h('div', { key: 'b', className: 'g-center' }, h(PS.Button, { size: 'sm', onClick: function () { set(true); } }, 'Play')),
          v ? h(PS.CreditLimitIntro, { key: 'i', data: { old: 40000, new: 50000, inc: 10000, exp: 'Nov 20' }, holdMs: 1500, onDone: function () { set(false); } }) : null]); })]] }] }
    ,
    /* ---- Bills (bills.js): the bill manager tab's pieces, on the sample bills of prototypes/app/bills-data.js (BD) ---- */
    { id: 'bills', title: 'Bills', items: [
      { name: 'BillsCalendar', desc: 'One month of the Bills tab, as Apple Calendar’s month view: month and year with Today and ‹ ›, weekday letters, the days with a line over each week. Today’s number is green; the picked day sits on a circle (green on today, navy on any other). Up to three dots under a day, one per platform, the PeraSure loan (navy) first. Swipe sideways or use ‹ › to change month; it stops at the first and the last payment’s month.',
        props: 'month { y, m } · marks { [day]: dot[] } · selected · today (YYYY-MM-DD) · min · max ({ y, m }) · onSelect(iso) · onMonth({ y, m })',
        states: [['November · today picked', live({ y: 2026, m: 10, sel: '2026-11-12' }, function (v, set) { return billsCal(v, set); })],
          ['25th picked', live({ y: 2026, m: 10, sel: '2026-11-25' }, function (v, set) { return billsCal(v, set); })],
          ['First month (‹ off)', live({ y: 2026, m: 7, sel: '2026-08-08' }, function (v, set) { return billsCal(v, set); })],
          ['Last month (› off)', live({ y: 2027, m: 0, sel: '2027-01-20' }, function (v, set) { return billsCal(v, set); })]] },
      { name: 'BillRow', desc: 'One payment in the Bills list: the platform’s dot and name, which payment it is or “Added by you”, the amount and its status. A card shows its statement balance and minimum on two lines. Overdue is a red tag, due today navy, within a week grey, later plain text; a paid one is greyed. The PeraSure loan has a Pay button while unpaid.',
        props: 'platform · dot (1…5 | brand) · period (‘2 of 4’) · amount · minimum · status { key, label } · source upload | manual | perasure · pinned · onPay · onClick',
        states: [['PeraSure (pinned)', function () { return col([h(PS.BillRow, { key: 'a', platform: 'PeraSure', dot: 'brand', period: '1 of 4', amount: 3125, status: { key: 'soon', label: 'Due in 5 days' }, source: 'perasure', pinned: true, onPay: noop, onClick: noop })], 0); }],
          ['Credit card', function () { return h(PS.BillRow, { platform: 'BPI', dot: 1, amount: 8200, minimum: 850, status: { key: 'later', label: 'Due Nov 25' }, source: 'upload', onClick: noop }); }],
          ['Overdue', function () { return h(PS.BillRow, { platform: 'GCash', dot: 2, period: '4 of 6', amount: 2100, status: { key: 'overdue', label: 'Overdue · 4 days' }, source: 'upload', onClick: noop }); }],
          ['Paid', function () { return h(PS.BillRow, { platform: 'Shopee', dot: 3, period: '1 of 4', amount: 1240, status: { key: 'paid', label: 'Paid' }, source: 'upload', onClick: noop }); }],
          ['Added by you', function () { return h(PS.BillRow, { platform: 'Meralco', dot: 4, amount: 2450, status: { key: 'today', label: 'Due today' }, source: 'manual', onClick: noop }); }],
          ['Amount not set', function () { return h(PS.BillRow, { platform: 'Atome', dot: 5, period: '1 of 3', amount: null, status: { key: 'soon', label: 'Due tomorrow' }, source: 'manual', onClick: noop }); }]] },
      { name: 'BillsDay', desc: 'A titled group of payments under the calendar (one day) or in the list view (one date; the overdue group in red), with lines between rows; “Nothing due this day” when empty.',
        props: 'title · tone negative · empty (text) · children (BillRow)',
        states: [['Two bills', function () { return h(PS.BillsDay, { title: 'Wed, Nov 25' }, h(PS.BillRow, { platform: 'BPI', dot: 1, amount: 8200, minimum: 850, status: { key: 'later', label: 'Due Nov 25' }, source: 'upload', onClick: noop }),
            h(PS.BillRow, { platform: 'Atome', dot: 5, period: '1 of 3', amount: 1600, status: { key: 'later', label: 'Due Nov 25' }, source: 'manual', onClick: noop })); }],
          ['Overdue', function () { return h(PS.BillsDay, { title: 'Overdue', tone: 'negative' }, h(PS.BillRow, { platform: 'GCash', dot: 2, period: '4 of 6', amount: 2100, status: { key: 'overdue', label: 'Overdue · 4 days' }, source: 'upload', onClick: noop })); }],
          ['Nothing due', function () { return h(PS.BillsDay, { title: 'Fri, Nov 13' }); }]] },
      { name: 'BillsMonth', desc: 'One month of Monzo’s bills calendar (branch feat/bills-monzo): ‹ › in grey circles either side of the month and year, MON…SUN, a line over each week. Under a day: the logo of its first bill and the day’s total (“+1” when there are more). The picked day sits on a grey tile; today has a green outline. Swipe or ‹ › to change month, within the first and last payment.',
        props: 'month { y, m } · days { [d]: { platform, dot, amount, count } } · selected · today · min · max · onSelect(iso) · onMonth({ y, m })',
        states: [['November · today picked', live({ y: 2026, m: 10, sel: '2026-11-12' }, billsMon)], ['25th picked', live({ y: 2026, m: 10, sel: '2026-11-25' }, billsMon)],
          ['First month (‹ off)', live({ y: 2026, m: 7, sel: '2026-08-08' }, billsMon)]] },
      { name: 'BillsStats', desc: 'Monzo’s two cards over the calendar: the month’s total with how many payments, and what’s still to pay with when the next one is due. Red “N overdue” in place of the next one when any is late.',
        props: 'total · count · left · next (text) · overdue · totalLabel · leftLabel',
        states: [['Next in 5 days', function () { return h(PS.BillsStats, { total: 15321.25, count: 5, left: 13190, next: 'Next in 5 days' }); }],
          ['Overdue', function () { return h(PS.BillsStats, { total: 15321.25, count: 5, left: 15321.25, overdue: 1 }); }],
          ['All paid', function () { return h(PS.BillsStats, { total: 4200, count: 2, left: 0 }); }],
          ['Your loans (labels)', function () { return h(PS.BillsStats, { total: 38041.25, count: 16, left: 23601.25, overdue: 1, totalLabel: 'Total to repay' }); }]] },
      { name: 'ViewTabs', desc: 'Small pill tabs with an icon, as Monzo Trends’ Balance · Spending · Target: Bills’ List · Calendar · Insights. They sit at the top of the page content and scroll with it; the picked one is on a white pill that glides to it.',
        props: 'items [{ id, label, icon }] · value · onChange · id · even (each at the average width)',
        states: [['Bills (even)', live('list', function (v, set) { return h(PS.ViewTabs, { id: 'g-vtabs', even: true, value: v, onChange: set, items: [{ id: 'list', label: 'List', icon: 'list' }, { id: 'calendar', label: 'Calendar', icon: 'calendar' }, { id: 'insights', label: 'Insights', icon: 'chart-bars' }] }); })],
          ['Content width', live('list', function (v, set) { return h(PS.ViewTabs, { id: 'g-vtabs2', value: v, onChange: set, items: [{ id: 'list', label: 'List', icon: 'list' }, { id: 'calendar', label: 'Calendar', icon: 'calendar' }, { id: 'insights', label: 'Insights', icon: 'chart-bars' }] }); })]] },
      { name: 'BillsTrend', desc: 'Bills · Insights (Monzo Trends “Balance”): what’s left to repay over the month. A stepped line drops on each due day, solid to today and dashed after (the estimate), a soft fill under the solid part. Touch or drag on it to read a day: a dashed line marks it and the head turns tinted with that day; tap the head to go back. An overdue payment stays in the line to the end.',
        props: 'days [{ iso, left, est }] (BD.trend) · title · sub · value · caption · sel · onSelect · dayNote(iso)',
        states: [['This month', live(null, function (v, set) { return trendBox(v, set, '2026-11-12'); })],
          ['A day picked', live('2026-11-15', function (v, set) { return trendBox(v, set, '2026-11-12'); })],
          ['Next month (all estimate)', live(null, function (v, set) { return trendBox(v, set, '2026-10-31'); })],
          ['All paid', live(null, function (v, set) { return trendBox(v, set, '2026-11-30', true); })]] },
      { name: 'BillsYear', desc: 'Bills · Insights, Year: each month’s repayments as a bar — paid in green, the rest light green — so the heavy months stand out. Today’s month has a bold label. Tap a bar to read that month in the head; tap the head to go back.',
        props: 'months [{ y, m, due, paid }] (BD.year) · current { y, m } · sel (index) · onSelect · title · sub · value · caption',
        states: [['Year', live(null, function (v, set) { return yearBox(v, set); })], ['A month picked', live(3, function (v, set) { return yearBox(v, set); })]] },
      { name: 'BillLogo', desc: 'A platform’s rounded-square tile, as Monzo shows each app’s logo. Known Philippine lenders, wallets and banks show their real logo (GCash · Shopee · Maya · GrabPay · BPI, BDO, Metrobank and other banks · Meralco, and the top loan apps); every platform is named by its app; PeraSure its mark; anything else its colour and first letter. sm under a calendar day, md in a row, lg at the top of a bill’s page.',
        props: 'platform · dot (1…5 | brand) · size sm | md | lg',
        states: [['Sizes', function () { return h('div', { style: { display: 'flex', gap: 12, alignItems: 'center' } }, h(PS.BillLogo, { platform: 'PeraSure', dot: 'brand' }), h(PS.BillLogo, { platform: 'GCash', dot: 2 }), h(PS.BillLogo, { platform: 'Shopee', dot: 3 }), h(PS.BillLogo, { platform: 'Maya', dot: 5 }), h(PS.BillLogo, { platform: 'Meralco', dot: 4 }), h(PS.BillLogo, { platform: 'BPI', dot: 1, size: 'sm' }), h(PS.BillLogo, { platform: 'BDO', dot: 1, size: 'sm' })); }],
          ['Loan apps', function () { return h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' } }, ['Tala', 'BillEase', 'JuanHand', 'Skyro', 'MabilisCash', 'CIMB', 'Salmon', 'FT Lending', 'Cashify', 'MocaMoca', 'Cashalo', 'Pesoloan', 'SAVii', 'Kredivo', 'Home Credit', 'Atome', 'LoadCash'].map(function (n) { return h(PS.BillLogo, { key: n, platform: n, dot: 1 }); })); }]] },
      { name: 'BillItem', desc: 'One bill as a row of Monzo’s list: logo, name and a line under it (“4 of 6 · Nov 8”, “Monthly on the 25th”), the amount with small decimals and a chevron. A card shows its minimum under the amount; overdue shows red under it; paid is greyed. The PeraSure loan has Pay in place of the chevron. On a platform’s own page it drops the logo and shows the date as its title. In the calendar’s card it is only a smaller logo, name and a quieter amount (semi-bold, 14; no line under the name, no chevron).',
        props: 'platform · dot · title · logo (default true) · sub · logoSize · amount · num (default xs) · amountSize (sm) · minimum · status { key, label } · chevron (default true) · onPay · onClick',
        states: [['PeraSure (Pay)', function () { return h(PS.BillItem, { platform: 'PeraSure', dot: 'brand', sub: '1 of 4 · Nov 17', amount: 1331.25, status: { key: 'soon', label: 'Due in 5 days' }, onPay: noop, onClick: noop }); }],
          ['Credit card', function () { return h(PS.BillItem, { platform: 'BPI', dot: 1, sub: 'Monthly on the 25th', amount: 8200, minimum: 850, status: { key: 'later', label: 'Due Nov 25' }, onClick: noop }); }],
          ['Overdue', function () { return h(PS.BillItem, { platform: 'GCash', dot: 2, sub: '4 of 6 · Nov 8', amount: 2100, status: { key: 'overdue', label: 'Overdue · 4 days' }, onClick: noop }); }],
          ['Paid', function () { return h(PS.BillItem, { platform: 'Shopee', dot: 3, sub: '1 of 4 · Oct 15', amount: 1240, status: { key: 'paid', label: 'Paid' }, onClick: noop }); }],
          ['Amount not set', function () { return h(PS.BillItem, { platform: 'Atome', dot: 5, sub: '1 of 3 · Nov 13', amount: null, status: { key: 'soon', label: 'Due tomorrow' }, onClick: noop }); }],
          ['On its platform’s page', function () { return h(PS.BillItem, { platform: 'Shopee', logo: false, title: 'Sun, Nov 15', sub: 'Payment 2 of 4', amount: 1240, status: { key: 'later', label: '' }, onClick: noop }); }],
          ['In the calendar’s card', function () { return h(PS.BillItem, { platform: 'Shopee', dot: 3, amount: 1240, logoSize: 'md', amountSize: 'sm', chevron: false, status: { key: 'later', label: '' }, onClick: noop }); }]] },
      { name: 'BillsSheet', desc: 'The picked day as a floating card near the bottom of Monzo’s calendar (a gap left, right and below), on a dark fade; a shade lighter than the page. It grows as you drag. Drag the bar up (or tap it) and it fills the page with that day and the later days of the month; drag it down to dock it. No empty state: a day with nothing shows the next payment’s day. Laid out as Monzo’s dated list: each day in capitals over its own white card, several bills on a day in one card with a line from the name to the card’s edge; open, its ground turns to the page colour.',
        props: 'title · open · onOpen(bool) · onPeek(px) · children (BillItem) · more [{ title, items }]',
        states: [['Docked · one bill', live({ o: false }, function (v, set) { return sheetBox(v, set, true); })],
          ['Open · the whole month', live({ o: true }, function (v, set) { return sheetBox(v, set, true); })]] },
      { name: 'BillsOptions', desc: 'Monzo’s card of ways in, in PeraSure’s spacing: a Card (16 in) whose rows are BillsNudge’s green tile, a title, a line under it and a chevron, 16 and a line between rows (the Add a bill page).',
        props: 'items [{ icon, title, sub, onClick }]',
        states: [['Two ways in', function () { return h(PS.BillsOptions, { items: [{ icon: 'upload', title: 'Upload a bill', sub: 'A statement or a screenshot. It can count toward Plus.', onClick: noop }, { icon: 'edit', title: 'Add one by hand', sub: 'Type in the app, the amount and the due date', onClick: noop }] }); }],
          ['View calendar', function () { return h(PS.BillsOptions, { items: [{ icon: 'calendar', title: 'View calendar', sub: 'November: ₱15,321.25 due · 1 overdue', onClick: noop }] }); }]] },
      { name: 'BillHead', desc: 'The top of a bill’s page, as Monzo’s Payment detail: the big logo, the name with a line under it, the amount with small decimals and its status under it (red when overdue), and a note across the bottom (a card’s minimum).',
        props: 'platform · dot · sub · amount (null: Amount not set) · status { label, tone: negative } · note',
        states: [['Monthly bill', function () { return h(PS.BillHead, { platform: 'Meralco', dot: 4, sub: 'Monthly bill', amount: 2450, status: { label: 'Due Nov 20' } }); }],
          ['Credit card', function () { return h(PS.BillHead, { platform: 'BPI', dot: 1, sub: 'Credit card', amount: 8200, status: { label: 'Due Nov 25' }, note: 'The minimum payment is ₱850.00.' }); }],
          ['Overdue', function () { return h(PS.BillHead, { platform: 'GCash', dot: 2, sub: 'Loan app · 4 of 6', amount: 2100, status: { label: 'Overdue · 4 days', tone: 'negative' } }); }],
          ['Amount not set', function () { return h(PS.BillHead, { platform: 'Atome', dot: 5, sub: 'Loan app · 1 of 3', amount: null, status: { label: 'Due tomorrow' } }); }]] },
      { name: 'BillTone', desc: 'A platform page’s top glow takes its logo’s colour (PS.useBillTone): each logo’s main colour is picked once (PS.logoColour, like Android’s Palette: grey, white, black and see-through pixels don’t count, the heaviest hue wins) and stored in LOGO_COLOURS, where a wrong pick is fixed by hand; PS.billTone softens it to the same lightness and chroma for every platform. PeraSure takes its navy; a bill typed in mixes its dot colour into the page; a logo with no colour (GoTyme) has no glow. Code: shared/ps-ui/bills.js PS.useBillTone / PS.billTone / PS.logoColour.',
        props: 'useBillTone(platform, dot) → a colour for PS.Screen’s tint (or null) · billTone(hex) · logoColour(src, done)',
        states: [['Glows', function () {
          function Swatch(q) { var t = PS.useBillTone(q.p, q.d); return h('div', { style: { width: 96, padding: 12, borderRadius: 16, background: t ? 'linear-gradient(180deg,' + t + ', transparent)' : 'none', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' } }, h(PS.BillLogo, { platform: q.p, dot: q.d }), h('span', { className: 'ps-t-caption-sm' }, q.p)); }
          return h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, [['PeraSure', 'brand'], ['GCash', 2], ['Shopee', 3], ['BPI', 1], ['Meralco', 4], ['Tala', 1], ['Atome', 1], ['GoTyme', 1], ['Water bill', 3]].map(function (x) { return h(Swatch, { key: x[0], p: x[0], d: x[1] }); }));
        }]] },
      { name: 'PageSheet', desc: 'A page that rises as a sheet over the page it came from (a bill from the list or calendar, a platform’s page from Your loans or a bill’s See all, as Monzo’s bill page): a card with rounded top corners from a padding under the status bar (room for its shadow, so the header never cuts it) to the bottom; the page behind stays as it is under the scrim. The page inside keeps its own back button, its header a veil in the page’s glow colour fading down (not a solid band); a slide down on it with its content at the top closes it (PS.useSheetPull), and so does a tap on the scrim. Pages opened from inside stay inside it. App: APP.go(name, params, \'sheet\'). Code: shared/ps-ui/layout.js PS.PageSheet.',
        props: 'open · base (the page behind) · onClose · children (the page in it)',
        states: [['Open', function () {
          var under = h('div', { className: 'ps-screen' }, h('div', { style: { padding: '72px 16px' } }, h('p', { className: 'ps-t-title-md' }, 'Your loans')));
          var page = h('div', { className: 'ps-screen ps-screen--tint', style: { '--ps-tint': PS.billTone('#f06448') } }, h('div', { className: 'ps-screen__tint' }),
            h('div', { style: { position: 'relative', padding: '72px 0 0' } }, h(PS.BillHead, { platform: 'Shopee', dot: 3, sub: 'Loan app', amount: 3720, status: { label: 'Left to pay' } })));
          return frame(560, h('div', { className: 'ps-page' }, h(PS.PageSheet, { open: true, base: under, onClose: function () {} }, page)));
        }]] },
      { name: 'BillsHero', desc: 'The top of Monzo’s “Add a payment”: a calendar on a navy disc with a green +, the title and a line under it.',
        props: 'title · body',
        states: [['Add a bill', function () { return h(PS.BillsHero, { title: 'Add a bill', body: 'We’ll add it to your bills calendar so you can see what’s coming up.' }); }]] },
      { name: 'BillsNudge', desc: 'A white one-line card that leads to the bill tool or to Plus: Home’s Bills card for Express (with × to put it away), Plus’s “bills due this week”, the credit limit page’s “Add a bill”.',
        props: 'icon · title · sub · onClick · onClose (optional: shows ×) · closeLabel',
        states: [['Closable (Express home)', function () { return h(PS.BillsNudge, { icon: 'calendar', title: 'See all your bills in one place', sub: 'Due dates on one calendar, with reminders', onClick: noop, onClose: noop }); }],
          ['Due this week (Plus)', function () { return h(PS.BillsNudge, { icon: 'bell', title: '2 bills due this week', sub: 'BPI on Nov 15 · Shopee on Nov 15', onClick: noop }); }],
          ['Add a bill (credit limit)', function () { return h(PS.BillsNudge, { icon: 'arrow-up', title: 'Add a bill to raise your limit', sub: 'Plus usually comes with a higher limit', onClick: noop }); }]] },
      { name: 'PlusBadge', desc: 'The small “Plus” mark beside the logo on Home and the name in Account, once we’ve checked someone’s bills.', props: 'size sm | md',
        states: [['Small', function () { return h(PS.PlusBadge, {}); }], ['Medium', function () { return h(PS.PlusBadge, { size: 'md' }); }]] },
      { name: 'ProductChoice', desc: 'The one-time choice after sign-up, which is also the welcome: the welcome envelope (WelcomeArt), a centred title that only asks which product and a line saying both are free to apply for (Plus asks for one more file), then the Plus pitch’s With Plus vs Express grid: Plus lifted with a small white-on-green “Recommended” 8 px right of its name, “Free to apply” under both names, the same four rows (limit · approval · time · files) and the two buttons in its last row (Express white, no border). A note and “Only track my bills” under it. Welcome intro (straight after the code): the envelope plays full screen, then moves and shrinks into its place (160 px) and the page builds around it; a tap skips to the end.',
        props: 'onExpress · onPlus · onBillsOnly · art (true · false) · title · sub · note',
        states: [['Default', function () { return h(PS.ProductChoice, { note: 'You choose this once. With Express, you can still add a bill later to move to Plus.' }); }],
          ['No picture', function () { return h(PS.ProductChoice, { art: false }); }],
          ['Welcome intro', function () { return h(PS.ProductChoice, { intro: true, artSize: 160, note: 'You choose this once. With Express, you can still add a bill later to move to Plus.' }); }]] },
      { name: 'WelcomeArt', desc: 'The welcome envelope, on top of the product choice after sign-up: a navy envelope sealed with gold wax (the PeraSure mark pressed in) drops in; its flap bows as it is drawn out from under the seal and turns open on its hinge in one motion, showing the cream letter inside, which slides up partway; “Welcome” is written with a pen, letter by letter, in a script, and a small gold rule grows, then a few gold stars come in; then a calm 8 s loop: the letter floats, one fine glint crosses the seal. One navy for the whole envelope, dark-gold lines, a poured-wax seal. Reduced motion shows the resting frame.',
        props: 'size (px, default 120)',
        states: [['Default', function () { return h(PS.WelcomeArt, {}); }], ['Large', function () { return h(PS.WelcomeArt, { size: 200 }); }]] },
      { name: 'ReviewSteps', desc: 'Where something we check by hand stands: Sent → In review (usually within 2–12 hours) → done, down a line. Ticks for done steps, a ring on the current one. Bills in review use it; the Plus check passes its own steps.',
        props: 'step sent | review | done | back (or 0 · 1 · 2) · note (why it was sent back) · items [{ title, sub }]',
        states: [['In review', function () { return h(PS.ReviewSteps, { step: 'review' }); }], ['Done', function () { return h(PS.ReviewSteps, { step: 'done' }); }],
          ['Sent back', function () { return h(PS.ReviewSteps, { step: 'back', note: 'The due date wasn’t readable. Upload a clearer photo.' }); }],
          ['Own steps', function () { return h(PS.ReviewSteps, { step: 1, items: [{ title: 'Application sent' }, { title: 'Checking your bills', sub: 'Usually within 2–12 hours' }, { title: 'Your Plus limit' }] }); }]] },
      { name: 'BillsInReview', desc: 'The Bills tab while every bill someone sent is still in review and nothing is on the calendar yet (after a Plus application with bills): what is happening and how long it takes, one row per sent bill with an “In review” tag, and what happens once they’re checked.',
        props: 'items [{ id, kind, files }] · title · sub',
        states: [['One bill', function () { return h(PS.BillsInReview, { items: [{ id: 'a', kind: 'Credit card bill', files: 1 }] }); }],
          ['Two bills', function () { return h(PS.BillsInReview, { items: [{ id: 'a', kind: 'Credit card bill', files: 2 }, { id: 'b', kind: 'Loan app bill', files: 1 }] }); }]] },
      { name: 'PlusPitch', desc: 'The Bills tab of an Express user who hasn’t added a bill: the case for moving up to Plus. A navy hero card with a moving picture (the bill paper with the coin, an up arrow on it, from the coupon GSAP; twinkling sparkles) over a breathing glow, the two things Plus gives, With Plus beside Express, About Plus, and Upload a bill / Add one by hand. No amounts promised.',
        props: 'step (upload | apply: the application isn’t finished — Upgrade to Plus) · onUpload · onManual · onUpgrade',
        states: [['Application done', function () { return h(PS.PlusPitch, {}); }], ['Application not finished', function () { return h(PS.PlusPitch, { step: 'apply' }); }]] },
      { name: 'PlusSkip', desc: 'Asks before someone skips the Plus bill at the end of the application: what they’d miss without it (a higher limit, a better chance of approval, bills on one calendar), that they can add one later, Skip for now / Add a bill. In a card sheet (className ps-confirm).',
        props: 'onAdd · onSkip · onClose',
        states: [['Skip Plus?', function () { return h(InSheet, { className: 'ps-confirm', height: 520, render: function (close) { return h(PS.PlusSkip, { onAdd: close, onSkip: close, onClose: close }); } }); }]] },
      { name: 'BillsPromo', desc: 'Archived as plan B of the Plus pitch, the features direction (owner 2026-12-17; plan A is PlusPitch): a blurred month as a preview, three things Bills gives (one calendar, reminders, a way to Plus), Upload a bill and Add one by hand. No page shows it now: Plus users always have bills.',
        props: 'preview (BillsCalendar props for the blurred month) · onUpload · onManual',
        states: [['Promo', function () { var BD = window.BD, occ = BD ? BD.occurrences(BD.sample()) : []; return h(PS.BillsPromo, { preview: { month: { y: 2026, m: 10 }, marks: BD ? BD.marks(occ, 2026, 10) : {}, selected: '2026-11-12', today: '2026-11-12' }, onUpload: noop, onManual: noop }); }]] },
      { name: 'BillsSummary', desc: 'The month’s totals over the Bills list: Due this month, Left to pay, a thin bar of what is paid, and a red “N overdue” only when a payment is late. Unknown amounts are left out, never counted as 0.',
        props: 'due · left · overdue',
        states: [['With overdue', function () { return h(PS.BillsSummary, { due: 17115, left: 17115, overdue: 1 }); }],
          ['Half paid', function () { return h(PS.BillsSummary, { due: 17115, left: 8000, overdue: 0 }); }],
          ['All paid', function () { return h(PS.BillsSummary, { due: 17115, left: 0, overdue: 0 }); }]] }] }
    ,
    /* ---- the SMS landing page (landing.js): a scrolling web page, so the frames are page-wide strips, not the phone frame ---- */
    { id: 'landing', title: 'Landing page', items: [
      { name: 'Glow', desc: 'The light-blue glow at the foot of a navy surface (Figma HubCard 11159:12524 → Glow / 1; the home card’s glow). The hero, the calculator’s answer and every navy band have it.', props: '— (put it first inside a box with the class ps-glow-host)',
        states: [['On navy', function () { return h('div', { className: 'ps-glow-host', style: { height: 160, borderRadius: 'var(--radius-xl)', background: 'var(--bg-brand)' } }, h(PS.Glow)); }]] },
      { name: 'PlayButton', desc: 'The call to action that opens Google Play: a link drawn as a button (it leaves the page), in the primary button’s colours; navy on green or white bands; small in the top bar.',
        props: 'href · label ("Get it on Google Play") · size lg (56, the page’s one big action) | sm (36) · tone green | navy · block · onClick (tracking)',
        states: [['Large', function () { return h(PS.PlayButton, { href: '#', block: true }); }],
          ['Own label', function () { return h(PS.PlayButton, { href: '#', block: true, label: 'Apply in the app' }); }],
          ['Navy', function () { return h(PS.PlayButton, { href: '#', block: true, tone: 'navy' }); }],
          ['Small', function () { return h(PS.PlayButton, { href: '#', size: 'sm', label: 'Get the app' }); }]] },
      { name: 'LandingNav', desc: 'The landing page’s top bar: the logo and a small Play button. Clear over the navy hero; navy once the page scrolls.', props: 'href · label · solid · onCta',
        states: [['Over the hero', function () { return h('div', { style: { position: 'relative', height: 72, background: 'var(--bg-brand)', overflow: 'hidden', transform: 'translateZ(0)' } }, h(PS.LandingNav, { href: '#' })); }],
          ['Scrolled', function () { return h('div', { style: { position: 'relative', height: 72, overflow: 'hidden', transform: 'translateZ(0)' } }, h(PS.LandingNav, { href: '#', solid: true })); }]] },
      { name: 'LandingHero', desc: 'The navy first screen: a photo that fades into navy, the invite, the slogan, three facts and the Play button.',
        props: 'image · imageAlt · kicker · title · body · stats [{ value, label }] · action (node) · more { label, onClick } · note',
        states: [['With photo', function () { return h('div', { style: { margin: '0 -1rem' } }, h(PS.LandingHero, { image: PS.base + '../../prototypes/sms-landing/img/hero.jpg', kicker: 'An invite from PeraSure',
            title: h(R.Fragment, null, 'Fast, clear,', h('br'), 'credit when life can’t wait.'), body: 'Borrow ₱500 to ₱50,000 and pay it back in 4, 6 or 8 payments.',
            stats: [{ value: '0.25%', label: 'Daily fee' }, { value: '180 days', label: 'Term, up to' }, { value: '₱90,000', label: 'Borrow up to' }],
            action: h(PS.PlayButton, { href: '#', block: true }), more: { label: 'See what you’d pay', onClick: noop }, note: 'Borrowing costs money. Your final offer depends on our review.' })); }],
          ['No photo, no facts', function () { return h('div', { style: { margin: '0 -1rem' } }, h(PS.LandingHero, { title: 'Fast, clear, credit when life can’t wait.', action: h(PS.PlayButton, { href: '#', block: true }) })); }]] },
      { name: 'LandingSection', desc: 'A band of the page with its heading: small green kicker, title, a line of text. Mist, white or navy.', props: 'id · kicker · title · body · tone page | white | navy · align start | center · glow (navy: on by default; false: none) · children',
        states: ['page', 'white', 'navy'].map(function (t) { return [t.charAt(0).toUpperCase() + t.slice(1), function () { return h('div', { style: { margin: '0 -1rem' } }, h(PS.LandingSection, { tone: t, kicker: 'How it works', title: 'Three steps to your money', body: 'One line that says what this part is for.' })); }]; })
          .concat([['Navy · centred (closing band)', function () { return h('div', { style: { margin: '0 -1rem' } }, h(PS.LandingSection, { tone: 'navy', align: 'center', glow: false, title: 'Ready when you are', body: 'Get the app, see your limit, then decide if you want to borrow.' },
            h(PS.PlayButton, { href: '#', block: true }), h(PS.Legal, { tone: 'inverse' }))); }]]) },
      { name: 'LoanCalculator', desc: 'The app’s AmountCard (Figma OrderAmountCard 11136:22802) laid over a navy card tucked under its rounded foot. The navy card shows the order details as in the app: Daily fee, Per installment, Discount (with a coupon), Total payment (PS.loanQuote = the app’s maths).',
        props: 'amount · term · onAmount · onTerm · min · max · step · terms · days · label · discount { pct | off, scope } · onSchedule · action (node) · note · quote',
        states: [['With a coupon', live({ a: 12500, t: 6 }, function (v, set) { return h(PS.LoanCalculator, { amount: v.a, term: v.t, discount: { pct: 25, scope: 'first' }, onAmount: function (a) { set({ a: a, t: v.t }); }, onTerm: function (t) { set({ a: v.a, t: t }); },
            action: h(PS.PlayButton, { href: '#', block: true, label: 'Apply in the app' }), note: 'Examples only, with the 25% off first-payment interest coupon.' }); })],
          ['No coupon', function () { return h(PS.LoanCalculator, { amount: 12500, term: 6, onAmount: noop, onTerm: noop }); }],
          ['With View payment schedule', function () { return h(PS.LoanCalculator, { amount: 12500, term: 6, onAmount: noop, onTerm: noop, onSchedule: noop }); }],
          ['Largest · 8 terms', function () { return h(PS.LoanCalculator, { amount: 90000, term: 8, discount: { pct: 25, scope: 'first' }, onAmount: noop, onTerm: noop }); }]] },
      { name: 'Steps', desc: 'Numbered steps joined by a line ("How it works").', props: 'items [{ title, text }]',
        states: [['Three steps', function () { return h(PS.Steps, { items: [{ title: 'Get the app', text: 'Download PeraSure from Google Play.' }, { title: 'Check your limit', text: 'Answer a few questions and add your ID.' }, { title: 'Get your money', text: 'We send it to your wallet or bank.' }] }); }]] },
      { name: 'StickyCta', desc: 'Holds the Play button at the bottom of the screen while none of the page’s own Play buttons is in view; slides on the Smooth spring.', props: 'show · note · children',
        states: [['Shown', function () { return frame(120, h('div', { style: { position: 'absolute', inset: 0, transform: 'translateZ(0)' } }, h(PS.StickyCta, { show: true }, h(PS.PlayButton, { href: '#', block: true })))); }],
          ['Toggle', live(true, function (v, set) { return frame(200, [h('div', { key: 'b', style: { padding: 16 } }, h(PS.Button, { size: 'sm', onClick: function () { set(!v); } }, v ? 'Hide' : 'Show')),
            h('div', { key: 's', style: { position: 'absolute', inset: 0, transform: 'translateZ(0)' } }, h(PS.StickyCta, { show: v }, h(PS.PlayButton, { href: '#', block: true })))]); })]] }] }
  ];
})();
