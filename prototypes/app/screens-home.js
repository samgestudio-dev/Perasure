/* PeraSure app — the tab pages and Home in every account state (Figma section "Home": 52:12969 full states, 52:11221 on hold,
   52:11733 not approved, 52:11966 expired, 52:12141 in progress, 52:12782 add documents; "Onboarding" 52:9755). */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, APP = window.APP, AD = window.AD, CS = window.CS, BD = window.BD, h = R.createElement, money = PS.money;
  APP.tabs = {};

  /* the tabs of the product picked after sign-up (BD.tabs, owner 2026-12-11): Express / Plus Home · Payment · Bills · Account in version A,
     Bills only without Payment, version B (Tune → Bottom tabs) Home · Bills · Account for everyone */
  APP.modeTabs = function () { return BD.tabs(APP.S.mode === 'choose' ? 'express' : APP.S.mode, (window.PS_TUNE || {}).nav || 'a'); };
  APP.hasTab = function (id) { return APP.modeTabs().some(function (t) { return t.id === id; }); };
  /* where repaying a PeraSure loan happens: the Payment tab, or Bills when there is no Payment tab (version B) */
  APP.payTab = function () { return APP.hasTab('payment') ? 'payment' : 'bills'; };

  /* the tab pages share one stack entry; the pill glides between them */
  APP.screen('tabs', function Tabs() {
    var S = APP.use(), tabs = APP.modeTabs(), here = APP.hasTab(S.tab), Tab = here && APP.tabs[S.tab] || APP.tabs.home;
    R.useEffect(function () { if (!here) APP.set({ tab: 'home' }); }, [here]);   /* a tab this product doesn't have (Bills only, version B): back to Home */
    return h('div', { className: PS.cx('app-tabs', S.intro === 'play' && 'is-intro') },
      h(PS.Pages, { id: here ? S.tab : 'home', dir: 0 }, h(Tab, null)),
      h(PS.Navigator, { id: 'app-nav', value: here ? S.tab : 'home', onChange: function (t) { APP.set({ tab: t, tip: null }); }, tabs: tabs }));
  });

  /* the penalty explainer (tooltip on the overdue card and in Payment detail) */
  /* the penalty explainer (Figma 10545:38381): title, the three rules (when in brand / red, what in secondary), a line, the note */
  APP.penaltyTip = function () {
    return h(PS.PenaltyInfo, { rows: AD.penalties });
  };
  function showPenalty(el) {
    APP.tipAt(el, APP.penaltyTip(), 288, { big: true });
  }
  APP.showPenalty = showPenalty;
  function apply() { if (!APP.signedIn()) APP.go('login'); else APP.apply(); }   /* the loan estimate first (DS 3908:1341) */
  function pay() { APP.set({ tab: APP.payTab() }); }

  function actions(S) {
    var list = [{ icon: 'headset', label: 'Contact us', onClick: APP.support }];
    if (S.user !== 'guest' && S.user !== 'new') list.unshift({ icon: 'bell', label: 'Inbox', onClick: function () { APP.go('inbox'); } });
    return [APP.tune(), h(PS.HomeActions, { key: 'a', actions: list })];
  }
  /* "Save up to …": the biggest face value of the user's repayment coupons (Tune → Repayment coupons), plain numbers, no rule checked (RC.top) */
  function couponSave() { return window.RC ? RC.top(RC.coupons((window.PS_TUNE || {}).repayCoupons)) : null; }
  function paymentCard(S) {
    if (S.repay === 'overdue') { var o = AD.overdue; return h(PS.PaymentCard, { key: 'pay', amount: o.amount, was: o.was, due: o.due, badge: o.badge, stage: 'overdue', onPay: pay, coupon: couponSave(),
      notice: o.notice ? { title: o.notice.title, body: o.notice.body, onHelp: showPenalty } : null }); }   /* once the penalty is charged the notice says it is included */
    if (AD.payment && (S.repay === 'active' || S.user === 'hold')) { var p = AD.payment; return h(PS.PaymentCard, { key: 'pay', amount: p.amount, was: p.was, due: p.due, badge: p.badge, stage: p.stage, onPay: pay, coupon: couponSave() }); }
    return null;
  }
  function notice() { return h(PS.Notice, { key: 'notice', onClick: function () { APP.open('scams', { then: null }); } }, 'All PeraSure transactions happen in the app. Never send money through third parties.'); }
  function trust() { return [h(PS.TrustCard, { key: 'trust' }), h(PS.Legal, { key: 'legal' })]; }
  function more() { return h('div', { key: 'more', className: 'app-stack-8' }, h(PS.DotTitle, null, 'More from PeraSure'), h(PS.Banners, { items: AD.banners.map(function (b) {
    return Object.assign({}, b, { onClick: function () { APP.say('Offers aren’t part of the test app yet.'); } }); }) })); }

  /* ---- Plus: the bills check (S.plus) — in review; sent back: the Express credit card stays as it is (they can borrow) and a strip under
     it says so and leads to the Bills tab (owner, 2026-12-16) ---- */

  function plusCards(S) {
    if (S.plus === 'review') return [h(PS.StateCard, { key: 'plus', icon: 'history', title: 'We’re checking your bills', body: 'We check them by hand, usually within 2–12 hours. We’ll let you know in the app and by SMS.' }),
      h(PS.Card, { key: 'steps' }, h(PS.ReviewSteps, { step: 'review', items: [{ title: 'Bills sent' }, { title: 'In review', sub: 'Usually within 2–12 hours' }, { title: 'Your Plus result' }] }))];
    /* shown until it is tapped once (S.plusSeen; the real app remembers it per account — Dev Mode → Home → handoff) */
    if (S.plus === 'rejected' && !S.plusSeen) return [h(PS.Strip, { key: 'plus', raised: true, icon: 'info', chevron: true, title: 'We couldn’t use your bills for Plus',
      sub: 'Add other bills to try again', onClick: function () { APP.set({ plusSeen: true, tab: 'bills' }); } })];   /* to the Bills tab: for Express that is the Plus pitch (owner, 2026-12-16) */
    return null;
  }
  APP.plusCards = plusCards;
  /* ---- the bill tool on Home, by product: Express gets a card that can be put away (S.promoClosed, for this visit), Plus the bills due in
     the next 7 days (none due: no card). Both lead to the Bills tab ---- */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function billsCard(S) {
    var toBills = function () { APP.set({ tab: 'bills' }); };
    if (S.mode === 'express' && !S.promoClosed && S.plus === 'none') return h(PS.BillsNudge, { key: 'bills', icon: 'calendar', title: 'See all your bills in one place', sub: 'Due dates on one calendar, with reminders',
      onClick: toBills, onClose: function () { APP.set({ promoClosed: true }); }, closeLabel: 'Hide this card' });
    if (S.mode === 'plus' && APP.billOccs) {
      var soon = BD.dueSoon(APP.billOccs());
      if (!soon.length) return null;
      var sub = soon.slice(0, 2).map(function (o) { var p = BD.parts(o.dueISO); return o.platform + ' on ' + MON[p.m] + ' ' + p.d; }).join(' · ') + (soon.length > 2 ? ' · …' : '');
      return h(PS.BillsNudge, { key: 'bills', icon: 'bell', title: soon.length + (soon.length === 1 ? ' bill' : ' bills') + ' due this week', sub: sub, onClick: toBills });
    }
    return null;
  }

  var opened = false;
  APP.tabs.home = function Home() {
    var S = APP.use(), st = AD.states[S.user], credit = CS.credit, body;
    if (S.mode === 'bills') {   /* Bills only: no loan yet — just the way to check a limit (applying adds bills and moves to Plus) */
      body = [h(PS.Hero, Object.assign({ key: 'hero' }, AD.hero, { onClick: apply }))].concat(trust());
    } else if (S.user === 'guest' || S.user === 'new') {
      body = [h(PS.Hero, Object.assign({ key: 'hero' }, AD.hero, { onClick: apply })), h(PS.Reviews, { key: 'rev', items: AD.reviews })].concat(trust());
    } else if (S.user === 'review') {
      body = (S.plus === 'review' ? plusCards(S) : [h(PS.StateCard, { key: 's', icon: 'history', title: st.title, body: st.body })].concat(plusCards(S) || []))
        .concat([paymentCard(S), billsCard(S)]).concat(trust());
    } else if (S.user === 'docs') {
      body = [h(PS.StateCard, { key: 's', title: st.title, body: st.body, timer: { label: 'Time remaining', value: st.timer }, button: { label: 'Add documents', tone: 'white', onClick: function () { APP.go('docs'); } } }),
        h(PS.Strip, { key: 'chat', raised: true, icon: 'support-chat', text: 'Have a question about your application? Chat with support!', chevron: true, onClick: APP.support })].concat(trust());
    } else if (S.user === 'declined') {
      /* declined: a quiet way to add a bill for next time — no upgrade, no limit promised (spec) */
      body = [h(PS.StateCard, { key: 's', title: st.title, body: st.body + ' Adding a credit card or loan app bill gives us more to go on when you apply again.', support: { text: st.ask, onClick: APP.support },
          second: { label: 'Add a bill', onClick: function () { APP.go('plus-upload', { from: 'declined' }); } } }),
        h('div', { key: 'offer', className: 'app-stack-8' }, h(PS.DotTitle, null, 'More for you'), h(PS.OfferCard, Object.assign({}, AD.offer, { onClick: function () { APP.say('LoadCash opens outside the test app.'); } })))].concat(trust());
    } else if (S.user === 'expired') {
      body = [h(PS.StateCard, { key: 's', title: st.title, body: st.body, button: { label: 'Reapply now', onClick: function () { APP.apply(); } } }), paymentCard(S)].concat(trust());
    } else if (S.user === 'hold') {
      body = [h(PS.StateCard, { key: 's', title: st.title, body: st.body, support: { text: st.ask, onClick: APP.support } }), paymentCard(S)].concat(trust());
    } else {
      var bd = CS.best(S.coupons, credit.available, CS.loan.term);   /* the best for a loan of the available credit first, then the next one */
      var show = (bd ? [bd].concat(S.coupons.filter(function (c) { return c !== bd; })) : S.coupons).slice(0, 2);
      var cards = show.map(function (c) {
        return { type: c.type, value: c.value, until: 'Until ' + c.until, kind: 'Off interest', label: CS.minText(c),
          cond: c.terms.length === CS.loan.terms.length ? 'Any term' : CS.termsText(c.terms).replace(/^./, function (x) { return x.toUpperCase(); }) };
      });
      /* a loan request still open (dev rule PHL-1699): in review, the credit card gives way to "Application in progress"; transfer failed,
         the card stays with Withdraw off and a note why, and the updates strip leads to the request */
      var reviewing = S.loan === 'reviewing', failed = S.loan === 'failed', update = failed, sentBack = S.plus === 'rejected';
      /* the card's ⓘ (Figma 9137:25806): how long the credit lasts — the temporary credit's end date while some is left, else the limit's */
      var tip = credit.temporaryLeft ? 'Your ' + money(credit.temporaryLeft, 0) + ' temporary credit is valid until ' + credit.temporaryUntilFull + '. We use it first.'
        : 'This credit limit is valid until ' + credit.limitUntil + '.';
      /* the Withdraw demo's own card (the one its motion works on) while there is temporary credit; without it, the shared card in its
         one-line layout (Figma 10789:29220) — and before the demo's code has loaded, or with ?card=ps */
      body = [reviewing ? h(PS.StateCard, { key: 'credit', icon: 'history', title: AD.states.review.title, body: AD.states.review.body })
        : APP.wd && APP.wd.heroReady() && credit.temporaryLeft > 0 && !APP.q.get('card') && !failed
          ? h(APP.WdHero, { key: 'credit', onInfo: function (el) { APP.tipAt(el, tip, null, { icon: 'pending' }); } })
          : h(PS.CreditCard, { key: 'credit', available: credit.available, total: credit.total, temporary: credit.temporaryLeft, temporaryUntil: credit.temporaryUntil,
              disabled: failed, note: failed ? 'Change the withdrawal method for your current request before applying again.' : null,
              onWithdraw: function () { APP.borrow(); }, onInfo: function (e) { APP.tipAt(e.currentTarget, tip, null, { icon: 'pending' }); } }),
        plusCards(S),   /* Express moving up to Plus: the check shows under the credit card */
        update ? h(PS.Strip, { key: 'upd', raised: true, icon: 'info', title: 'You have updates on your loan', sub: 'Tap to view the latest status', count: 1, onClick: function () { APP.go('order'); } }) : null,
        /* Plus bills sent back: the demo shows only the card and the strip — no Next payment, no coupons (owner, 2026-12-16). FOR DEVELOPERS:
           not a rule — in the real app both follow the business logic (a payment due / coupons held: show them); see Dev Mode → Home → handoff */
        sentBack ? null : paymentCard(S), billsCard(S),
        sentBack ? null : h(PS.HomeCoupons, { key: 'coupons', coupons: cards, onOpen: function () { APP.go('coupons'); } }), more()].concat(trust());
    }
    var first = R.useRef(!opened); opened = true;   /* the first time home shows (after the splash) its cards rise in */
    /* the Credit limit increase plays over home, then closes into the card — the Withdraw demo's own exit (introExit) when its card is the
       one on this page; the demo's code finds the page around the card by these names: .ps-home-in (the cards), .ps-tabbar, the logo row */
    var c = credit, usedMode = c.total - c.available > 0.5;
    var intro = S.intro ? h(PS.CreditLimitIntro, { mode: usedMode ? 'total' : 'available',
      data: usedMode ? { old: c.total - c.temporary, new: c.total, inc: c.temporary, exp: c.temporaryUntilISO } : { old: c.available - c.temporary, new: c.available, inc: c.temporary, exp: c.temporaryUntilISO },
      exit: function (o) {
        if (!window.__wdIntroExit || !document.querySelector('.app-wdhero [data-wd-amount]')) return false;
        var bar = document.querySelector('.app-tabs .ps-nav__bar'), row = document.querySelector('.app-tabs .ps-top__row');
        if (bar) bar.classList.add('ps-tabbar');
        if (row && !row.querySelector('img[alt="PeraSure"]')) { var sp = document.createElement('span'), im = document.createElement('img'); im.alt = 'PeraSure'; sp.hidden = true; sp.appendChild(im); row.appendChild(sp); }
        var ran = window.__wdIntroExit(o);
        if (ran) APP.set({ intro: 'out' });               /* the tab bar may show again: the exit has taken hold of it */
        return ran;
      },
      onDone: function () { APP.set({ intro: false }); } }) : null;
    return h(PS.Screen, { colBottom: 120, className: 'ps-home-in', rise: first.current && !S.intro, overlay: intro, top: { left: S.plus === 'approved' ? h('span', { className: 'app-brandrow' }, h(PS.Brand), h(PS.PlusBadge, { size: 'md' })) : h(PS.Brand), right: actions(S), flat: true } }, body);
  };
})();
