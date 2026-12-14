/* PeraSure UI — coupons: pictures, the ticket (every state), segmented tabs, empty state, the loan-page coupon row,
   the payment summary, the coupon picker sheet and the "keep your coupon?" decision. Needs core.js and layout.js (and pay.js for
   Decision with more than one coupon: PS.Carousel). */
(function () {
  'use strict';
  var R = window.React, PS = window.PS, h = R.createElement, m = PS.m, AP = PS.AP, MT = PS.MT;

  /* CouponArt: the coupon picture — Figma's own SVG exports (app file, "Coupon center": 80 px 52:16887 / 52:16857; 36 px with the
     green badge 52:15586 / 52:15725), only the canvas behind them taken out (owner: exported, not redrawn)
     type percent (% off) | amount (₱ off) · size (px).
     From 40 px up: the version with the white outline and the badge's shadow; below 40 px (the 36 px rows): the plain small one.
     animate (40 px up): plays the coupon animation instead (animations/coupon-percentage | coupon-amount, GSAP:
     the ticket lands, the badge pops on, then it floats and the badge rocks / turns). Owner: only in the
     "Keep your coupon?" sheet (PS.Decision) — everywhere else the still. Reduced motion: the animation's resting frame.
     active (with animate): false holds the landed ticket, true again plays it from the start (Decision's pages). */
  var ART = { percent: 'coupon-percent', amount: 'coupon-amount' };
  var ANIM = { percent: 'coupon-percentage', amount: 'coupon-amount' };
  /* active (false: holds the landed ticket, the end of the intro; true again: plays from the start — a carousel's pages, owner: only the
     page on show plays, and each time it comes back it plays again) */
  function CouponAnim(p) {
    var ref = R.useRef(null), api = R.useRef(null), act = R.useRef(p.active !== false), slug = ANIM[p.type] || ANIM.percent;
    act.current = p.active !== false;
    function rest(a) { a.api.seekFrame(a.rest); }
    R.useEffect(function () {
      var dead = false;
      PS.loadGsapModule(PS.root + 'animations/' + slug + '/gsap/' + slug + '.js').then(function (mod) {
        if (dead || !ref.current) return;
        var make = Object.keys(mod).filter(function (k) { return /^create/.test(k); })[0];
        api.current = { api: mod[make](ref.current, { autoplay: act.current }), rest: mod.MARKERS ? mod.MARKERS.loop : 0 };
        if (!act.current) rest(api.current);
      }, function () {});
      return function () { dead = true; if (api.current) api.current.api.destroy(); api.current = null; };
    }, [slug]);
    R.useEffect(function () {
      var a = api.current; if (!a) return;
      if (p.active === false) rest(a); else if (!PS.reduce) { a.api.player.pause(0); a.api.play(); }
    }, [p.active]);
    return h('span', { className: PS.cx('ps-cart', p.className), style: Object.assign({ '--ps-s': PS.rem(p.size) }, p.style), 'aria-hidden': true },
      h('span', { className: 'ps-cart__anim', ref: ref }));
  }
  PS.CouponArt = function CouponArt(p) {
    var s = p.size || 36, name = ART[p.type] || ART.percent;
    if (s < 40) return h(PS.Art, { name: name + '-sm', size: s, className: p.className, style: p.style });
    if (p.animate) return h(CouponAnim, { type: p.type, size: s, active: p.active, className: p.className, style: p.style });
    /* the outline reaches 3.31 % left and 5 % right of the box (Figma insets), so the picture is drawn wider than its box */
    return h('span', { className: PS.cx('ps-cart', p.className), style: Object.assign({ '--ps-s': PS.rem(s) }, p.style), 'aria-hidden': true },
      h('img', { src: PS.asset('art/' + name + '.svg'), alt: '', draggable: false }));
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* Countdown: "Expires in 23:59:59" ticking every second · to (time in ms) · prefix */
  PS.Countdown = function Countdown(p) {
    var s = R.useState(Date.now()), now = s[0];
    R.useEffect(function () { var t = setInterval(function () { s[1](Date.now()); }, 1000); return function () { clearInterval(t); }; }, []);
    var left = Math.max(0, Math.floor((p.to - now) / 1000)), d = Math.floor(left / 86400);
    var text = d >= 2 ? d + ' days' : pad(Math.floor(left / 3600)) + ':' + pad(Math.floor(left / 60) % 60) + ':' + pad(left % 60);
    return h('span', { className: 'ps-nowrap', style: { fontVariantNumeric: 'tabular-nums' } }, (p.prefix == null ? 'Expires in ' : p.prefix) + text);
  };

  /* CouponTicket: the coupon in the coupon centre and the picker.
     value ('25% OFF') · label ('First‑payment interest') · rule (condition line) · ruleLong (truncated: ⓘ, tap → onRule(el)) · meta ('Valid until …')
     expiresAt (ms: live countdown instead of meta) · best · state default | selected | used | expired | unavailable · reason (unavailable)
     action use (Use button → onUse) | pick (whole ticket toggles → onPick) | none · shadow.
     Selecting changes colour only (bar, mark, shadow: 150 ms); nothing moves. */
  PS.CouponTicket = function CouponTicket(p) {
    var st = p.state || 'default', muted = st === 'used' || st === 'expired', off = st === 'unavailable', sel = st === 'selected', pick = p.action === 'pick';
    var right = muted ? h('p', { className: 'ps-ticket__status' }, st === 'used' ? 'Used' : 'Expired')
      : p.action === 'use' ? h(PS.Button, { variant: 'outline', onClick: function (e) { e.stopPropagation(); if (p.onUse) p.onUse(); } }, p.useLabel || 'Use')
      : pick ? h('span', { className: 'ps-ticket__pick' }, h(PS.Check, { on: sel, off: off })) : null;
    var rule = p.ruleLong
      ? h('span', { className: 'ps-ticket__rule', role: 'button', tabIndex: 0, 'aria-label': p.rule,
          onClick: function (e) { e.stopPropagation(); if (p.onRule) p.onRule(e.currentTarget); } },
          h('span', { className: 'ps-ellipsis' }, p.rule), h(PS.Icon, { name: 'alert-circle', size: 12, color: 'tertiary' }))
      : h('span', { className: 'ps-ellipsis', style: { display: 'block', width: '100%' } }, p.rule);
    var second = off && p.reason ? h('p', { className: 'ps-ticket__why' }, h(PS.Icon, { name: 'alert-circle', size: 12 }), p.reason)
      : p.expiresAt && !muted ? h('p', { className: 'ps-ticket__count' }, h(PS.Icon, { name: 'clock', size: 12, color: 'countdown' }), h(PS.Countdown, { to: p.expiresAt }))
      : h('p', null, p.meta);
    var kids = [
      h('span', { key: 's', className: 'ps-ticket__shape' }, h('span', { className: 'ps-ticket__bar' })),
      h('div', { key: 'i', className: 'ps-ticket__in' },
        h('div', { className: 'ps-ticket__row' },
          h('div', { className: 'ps-ticket__head' },
            h('div', { className: 'ps-ticket__value' }, h('p', { className: 'ps-t-title-md' }, h(PS.Peso, null, p.value)), p.best && !muted && !off ? h(PS.Tag, { tone: 'best' }, 'Best') : null),
            h('p', { className: 'ps-t-label-md ps-ticket__sub ps-ellipsis' }, p.label)),
          right),
        h('div', { className: 'ps-ticket__meta ps-t-caption-sm' }, h('p', null, rule), second))
    ];
    var cls = PS.cx('ps-ticket', sel && 'is-on', p.shadow && 'ps-ticket--shadow', muted && 'ps-ticket--muted', muted && 'ps-ticket--' + st, off && 'ps-ticket--off', p.className);
    if (pick) return h(m.button, Object.assign({ type: 'button', className: cls, 'aria-pressed': sel, 'aria-disabled': off || undefined, onClick: p.onPick }, PS.press()), kids);
    return h('div', { className: cls }, kids);
  };

  /* Tabs: segmented control · items [{ id, label, count }] (count shown when set, in brackets after the label: 'To use (6)', like the inbox) · value · onChange(id) · glass (frosted, in sheets)
     split (separate pills, Figma Tab Style=Filter: green labels) · chip (with split: Figma Chip — grey labels, the credit history) · spaced (with split: 16 between them) · id (pill layout id). The pill glides on the Smooth spring; label colours change in 150 ms.
     fade: the pill does not glide — the old tab's pill fades out and the new one's fades in, with the labels, in 150 ms (the inbox, owner 2026-11-23). */
  PS.Tabs = function Tabs(p) {
    return h('div', { className: PS.cx('ps-tabs', p.fade && 'ps-tabs--fade', p.glass && 'ps-tabs--glass', p.split && 'ps-tabs--split', p.split && p.chip && 'ps-tabs--chip', p.spaced && 'ps-tabs--spaced', p.className), role: 'tablist' }, p.items.map(function (it) {
      var on = it.id === p.value;
      return h(m.button, Object.assign({ key: it.id, type: 'button', role: 'tab', 'aria-selected': on, className: PS.cx('ps-tabs__tab', on && 'is-on'),
        onClick: function () { if (!on && p.onChange) p.onChange(it.id); } }, PS.press()),
        p.fade ? h(AP, { initial: false }, on ? h(m.span, { key: 'pill', className: 'ps-tabs__pill', initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }, exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } } }) : null)
          : on ? h(m.span, { layoutId: (p.id || 'ps-tabs') + '-pill', className: 'ps-tabs__pill', transition: MT.SPRING }) : null,
        h('span', null, it.label + (it.count != null ? ' (' + it.count + ')' : '')));   // the count is part of the label, no badge (owner, 2026-11-23)
    }));
  };
  /* ViewTabs: small pill tabs with an icon, as Monzo Trends' Balance · Spending · Target (owner, 2026-12-11: Bills' List · Calendar · Insights).
     They sit at the top of the page content and scroll with it. The picked one is on a white pill that glides to it; the others have no
     background. items [{ id, label, icon }] · value · onChange(id) · id (pill layout id) · even: every tab as wide as the average of their own widths
     (measured once the font is in; the labels sit centred), not filling the row (Bills, owner 2026-12-11) */
  PS.ViewTabs = function ViewTabs(p) {
    var box = R.useRef(null), ws = R.useState(null), key = p.items.map(function (it) { return it.label; }).join('|');
    R.useLayoutEffect(function () {
      if (!p.even) return;
      var el = box.current, live = true;
      function measure() {   /* each tab at its own width (is-measuring), then the average for all */
        if (!live || !el) return;
        el.classList.add('is-measuring');
        var w = [].map.call(el.children, function (b) { return b.getBoundingClientRect().width; });
        el.classList.remove('is-measuring');
        if (w.length) ws[1](Math.ceil(w.reduce(function (a, b) { return a + b; }, 0) / w.length));
      }
      measure();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      return function () { live = false; };
    }, [key, p.even]);
    return h('div', { ref: box, className: PS.cx('ps-vtabs', p.even && 'ps-vtabs--even'), role: 'tablist', style: p.even && ws[0] ? { '--ps-vtabs-w': PS.rem(ws[0]) } : null }, p.items.map(function (it) {
      var on = it.id === p.value;
      return h(m.button, Object.assign({ key: it.id, type: 'button', role: 'tab', 'aria-selected': on, className: PS.cx('ps-vtabs__tab ps-t-label-sm', on && 'is-on'),
        onClick: function () { if (!on && p.onChange) p.onChange(it.id); } }, PS.press()),
        on ? h(m.span, { layoutId: (p.id || 'ps-vtabs') + '-pill', className: 'ps-vtabs__pill', transition: MT.SPRING }) : null,
        it.icon ? h(PS.Icon, { name: it.icon, size: 14 }) : null, h('span', null, it.label));
    }));
  };
  /* JellyRadio: a row of pill choices where the picked one swells like jelly — it grows wide before tall, and its neighbours are shoved
     aside one after another, then all settle on springs (owner, 2026-12-14: Bills' List · Calendar · Insights). Written with the vendored
     Motion after React Bits' JellyRadio (its maths kept: swell, barge, shrink, jelly, bounce, stagger, stiffness), not loaded from it.
     items [{ id, label, icon }] (or strings) · value · defaultValue · onChange(id, index) · size sm | md | lg · even (each at the average width)
     · flush (no room added around it: the swell spills into the page margin) · chipColor / activeColor / textColor / activeTextColor (CSS
     colours; default: no chip, a white picked pill with a shadow, as ViewTabs) · swell 0.2 · barge 6 · shrink 0.05 · jelly 1 · bounce 0.25
     · stagger 22 (ms) · stiffness 580 · disabled · ariaLabel. Reduced motion: it jumps. */
  var JR_PX = { sm: 1.75, md: 2.25, lg: 2.75 };
  function jrSpring(k, mass, bounce) { return { type: 'spring', stiffness: k, damping: 2 * Math.sqrt(k * mass) * (1 - bounce), mass: mass }; }
  function jrNum(v, d) { return typeof v === 'number' ? v : d; }
  var JellyChip = R.forwardRef(function JellyChip(p, ref) {
    var mv = p.mv, rest = Object.assign({}, p);
    delete rest.mv;
    var transform = window.Motion.useTransform(function () { return 'translateX(' + mv.x.get() + 'px) scale(' + mv.sx.get() + ', ' + mv.sy.get() + ')'; });
    return h(m.button, Object.assign({ ref: ref, style: { transform: transform } }, rest));
  });
  PS.JellyRadio = function JellyRadio(p) {
    var M = window.Motion;
    var list = (p.items || ['Off', 'Low', 'Medium', 'High', 'Max']).map(function (it) { return typeof it === 'string' ? { id: it, label: it } : it; });
    var own = R.useState(function () { return p.defaultValue != null ? p.defaultValue : list[0] && list[0].id; });
    var current = p.value != null ? p.value : own[0];
    var at = Math.max(0, list.findIndex(function (it) { return it.id === current; }));
    var reduce = M.useReducedMotion() || PS.reduce;
    var group = R.useRef(null), chips = R.useRef([]), widths = R.useRef([]), mvs = R.useRef([]), applied = R.useRef(at), cfg = R.useRef({});
    var size = JR_PX[p.size] ? p.size : 'md';
    var swell = jrNum(p.swell, 0.2), barge = jrNum(p.barge, 6), shrink = jrNum(p.shrink, 0.05);
    cfg.current = { swell: swell, barge: barge, shrink: shrink, jelly: jrNum(p.jelly, 1), bounce: jrNum(p.bounce, 0.25), stagger: jrNum(p.stagger, 22),
      stiffness: jrNum(p.stiffness, 580), reduce: reduce, count: list.length };
    var key = list.map(function (it) { return it.id + ':' + it.label; }).join('|');
    function mvFor(i) {
      var v = mvs.current[i];
      if (!v) v = mvs.current[i] = { x: M.motionValue(0), sx: M.motionValue(1), sy: M.motionValue(1) };
      return v;
    }
    function apply(sel, instant) {   /* the picked one swells, every neighbour makes room and is shoved a little further, farther ones later and softer */
      var C = cfg.current, g = group.current, rtl = g ? getComputedStyle(g).direction === 'rtl' : false;
      var push = ((widths.current[sel] || 0) * C.swell) / 2 + C.barge;
      for (var i = 0; i < C.count; i++) {
        var v = mvFor(i), on = i === sel, far = Math.abs(i - sel), x = Math.sign(i - sel) * (rtl ? -1 : 1) * push, sc = on ? 1 + C.swell : 1 - C.shrink;
        if (instant || C.reduce) { v.x.jump(x); v.sx.jump(sc); v.sy.jump(sc); continue; }
        var k = C.stiffness * (1 - 0.12 * Math.min(far, 3)), j = C.jelly;
        var flying = v.x.isAnimating() || v.sx.isAnimating() || v.sy.isAnimating(), delay = flying ? 0 : (far * C.stagger) / 1000;
        M.animate(v.x, x, Object.assign(jrSpring(k, 0.9, C.bounce), { delay: delay }));
        M.animate(v.sx, sc, Object.assign(jrSpring(k * (1 + 0.24 * j), 0.9 - 0.1 * j, Math.min(0.85, C.bounce + 0.3 * j)), { delay: delay }));   /* wide first… */
        M.animate(v.sy, sc, Object.assign(jrSpring(k * (1 - 0.14 * j), 0.9 + 0.05 * j, C.bounce), { delay: delay + 0.05 * j }));   /* …then tall */
      }
    }
    function measure() {
      var g = group.current;
      if (!g) return;
      if (p.even) {   /* each at its own width, then all at the average */
        g.classList.add('is-measuring');
        var nat = chips.current.map(function (el) { return el ? el.offsetWidth : 0; });
        g.classList.remove('is-measuring');
        if (nat.length) g.style.setProperty('--jr-w', Math.ceil(nat.reduce(function (a, b) { return a + b; }, 0) / nat.length) + 'px');   /* measured: px, not rem */
      }
      widths.current = chips.current.map(function (el) { return el ? el.offsetWidth : 0; });
      var chipH = chips.current[0] ? chips.current[0].offsetHeight : 0, maxW = Math.max.apply(null, [0].concat(widths.current));
      g.style.setProperty('--jr-pad-x', Math.ceil((maxW * swell * 1.3) / 2 + barge) + 2 + 'px');
      g.style.setProperty('--jr-pad-y', Math.ceil((chipH * swell) / 2) + 2 + 'px');
    }
    R.useLayoutEffect(function () {
      var live = true;
      function settle() { if (live) { measure(); apply(applied.current, true); } }
      settle();
      var ro = window.ResizeObserver ? new ResizeObserver(settle) : null;
      if (ro && group.current) ro.observe(group.current);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
      return function () { live = false; if (ro) ro.disconnect(); };
    }, [key, size, swell, barge, shrink, !!p.even]);
    R.useEffect(function () {   /* a change from outside jumps */
      if (applied.current === at) return;
      applied.current = at;
      apply(at, true);
    }, [at]);
    R.useEffect(function () { return function () { mvs.current.forEach(function (v) { v.x.destroy(); v.sx.destroy(); v.sy.destroy(); }); }; }, []);
    function commit(i, instant) {
      if (p.disabled || i === at || !list[i] || list[i].disabled) return;
      applied.current = i;
      apply(i, instant);
      if (p.value == null) own[1](list[i].id);
      if (p.onChange) p.onChange(list[i].id, i);
    }
    function step(i, dir) {
      for (var n = list.length, j = i, t = 0; t < n; t++) { j = (j + dir + n) % n; if (!list[j].disabled) return j; }
      return i;
    }
    function onKey(e, i) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = step(i, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = step(i, -1);
      else if (e.key === 'Home') next = step(-1, 1);
      else if (e.key === 'End') next = step(list.length, -1);
      else if (e.key === ' ' || e.key === 'Enter') next = i;
      if (next === null) return;
      e.preventDefault();
      commit(next, true);
      if (chips.current[next]) chips.current[next].focus();
    }
    var st = {};
    if (p.chipColor) st['--jr-chip'] = p.chipColor;
    if (p.activeColor) st['--jr-active'] = p.activeColor;
    if (p.textColor) st['--jr-text'] = p.textColor;
    if (p.activeTextColor) st['--jr-active-text'] = p.activeTextColor;
    return h('div', { ref: group, role: 'radiogroup', 'aria-label': p.ariaLabel || 'Options', 'data-disabled': p.disabled ? '' : undefined, style: st,
      className: PS.cx('ps-jelly', 'ps-jelly--' + size, p.even && 'ps-jelly--even', p.flush && 'ps-jelly--flush', p.className) }, list.map(function (it, i) {
      var on = i === at;
      return h(JellyChip, { key: it.id, mv: mvFor(i), ref: function (el) { chips.current[i] = el; }, type: 'button', role: 'radio', 'aria-checked': on,
        tabIndex: on ? 0 : -1, disabled: !!(p.disabled || it.disabled), className: 'ps-jelly__chip', 'data-on': on ? 'true' : 'false',
        onClick: function (e) { commit(i, e.detail === 0); }, onKeyDown: function (e) { onKey(e, i); } },
        h('span', { className: 'ps-jelly__skin ps-t-label-sm' }, it.icon ? h(PS.Icon, { name: it.icon, size: 14 }) : null, h('span', null, it.label)));
    }));
  };
  /* Crossfade: content that is replaced (a tab's list) — the old leaves on LEAVE, the new comes in on ENTER, rising MT.Y.block
     k · className · style · rise: the new content comes in piece by piece instead (its children rise one after another, PS.Rise) */
  PS.Crossfade = function Crossfade(p) {
    var skip = R.useContext(PS.RiseCtx), first = R.useRef(true);
    R.useEffect(function () { first.current = false; }, []);
    if (p.rise) return h(AP, { initial: false, mode: 'popLayout' }, h(m.div, { key: p.k, style: p.style, exit: { opacity: 0, transition: MT.LEAVE } },
      h(PS.Rise, { className: p.className, off: first.current && skip, delay: 70 }, p.children)));
    return h(AP, { initial: false, mode: 'popLayout' }, h(m.div, Object.assign({ key: p.k, className: p.className, style: p.style }, PS.fade(MT.Y.block)), p.children));
  };

  /* EmptyState: picture + title + one line · art (file in assets/art; the default, 'empty-box', plays the Empty box animation) · title · body · children (a button)
     page: it is all a page shows (first thing in the page's column) — it then sits where a loading page's coin and Order submit sit: the picture's
     middle on the coin's, a little above the middle of the screen, so loading → empty reads as one place (owner). Without it, place it yourself. */
  PS.EmptyState = function EmptyState(p) {
    return h('div', { className: PS.cx('ps-empty', p.page && 'ps-empty--page', p.className), style: p.style },
      !p.art || p.art === 'empty-box' ? h(PS.Anim, { name: 'empty-box', size: 80 }) : h(PS.Art, { name: p.art, size: 80 }),
      h('div', null, h('p', { className: 'ps-t-title-sm ps-c-tertiary' }, p.title), p.body ? h('p', { className: 'ps-t-body-md ps-c-placeholder' }, p.body) : null), p.children);
  };

  /* CouponOption: a coupon in the picker sheet (DS 10840:29499 "Installment", screen 10836:28988) — a white card, value + what it is on the left,
     Best + the round mark on the right. value ('25% OFF') · label ('First‑payment interest') · best · expiresAt (ms) · rule (the coupon's condition,
     shown under a line when it can't be used) · state default | selected | unavailable · onPick.
     Picking gives the card a 1 px brand line inside (DS 10842:29606, drawn over the strip too), the default shadow and the mark (150 ms). A coupon with less than a day left shows the countdown strip under the card (owner: only
     then, and only this way).
     Repayment coupons also pass save ('−₱50.00': what it takes off this payment, green, before the mark) · note (a line under the label:
     'On your Jan 30 payment'); label may be left out ("Don’t use a coupon") · quiet (one step weaker: smaller, muted text and a lower
     card, for "Don’t use a coupon" under the coupons; owner 2026-12-09). */
  /* CouponHint: a repayment coupon can be used on this payment (Figma CouponHint 15498:10206, on PaymentCard → Coupon) — a green pill
     as wide as its container, content centred: coupon icon · label ('Coupon available') · '·' · 'Save up to 25%'.
     value: the biggest face value of the user's repayment coupons, as its title shows it ('25%', '₱50'; RC.top) · label ·
     text (replaces 'Save up to …'). Not tappable. */
  PS.CouponHint = function CouponHint(p) {
    return h('p', { className: 'ps-cphint' },
      h(PS.Icon, { name: 'coupon', size: 16, color: 'positive' }),
      h('span', { className: 'ps-text-caption-sm' }, p.label || 'Coupon available'),
      h('span', { className: 'ps-text-caption-sm', 'aria-hidden': true }, '·'),
      h('span', { className: 'ps-text-label-sm-bold ps-nowrap' }, p.text || 'Save up to ' + p.value));
  };
  PS.CouponOption = function CouponOption(p) {
    var st = p.state || 'default', on = st === 'selected', off = st === 'unavailable', left = p.expiresAt ? p.expiresAt - Date.now() : 0, soon = left > 0 && left <= 86400000;
    return h(m.button, Object.assign({ type: 'button', className: PS.cx('ps-copt', p.quiet && 'ps-copt--quiet', on && 'is-on', off && 'is-off', p.className), 'aria-pressed': on, 'aria-disabled': off || undefined, onClick: p.onPick }, PS.press()),
      h('span', { className: 'ps-copt__card' },
        h('span', { className: 'ps-copt__top' },
          h('span', { className: 'ps-copt__text' }, h('span', { className: 'ps-copt__value ps-ellipsis' }, h(PS.Peso, null, p.value)),
            p.label ? h('span', { className: 'ps-t-caption-sm ps-copt__label ps-ellipsis' }, p.label) : null,
            p.note ? h('span', { className: 'ps-t-caption-sm ps-c-brand ps-ellipsis' }, p.note) : null),
          p.best && !off ? h(PS.Tag, { tone: 'best' }, 'Best') : null,
          p.save && !off ? h('span', { className: 'ps-t-label-sm ps-c-positive ps-nowrap' }, p.save) : null,
          off ? h('span', { className: 'ps-t-label-sm ps-c-disabled' }, 'Unavailable') : h('span', { className: 'ps-copt__pick' }, h(PS.Check, { on: on }))),
        off && p.rule ? h('span', { className: 'ps-copt__rule' }, h(PS.Divider), h('span', { className: 'ps-t-caption-sm ps-c-secondary' }, p.rule)) : null,
        soon ? h('span', { className: 'ps-copt__strip ps-t-caption-sm' }, h(PS.Icon, { name: 'clock', size: 16, color: 'countdown' }), h(PS.Countdown, { to: p.expiresAt })) : null));
  };

  /* CouponRow: a coupon line on the loan page; a tap turns it on or off · type · title · sub (green when on) · on · onClick
     The line under the title crossfades only when the row turns on or off; a value that follows the slider just updates. */
  PS.CouponRow = function CouponRow(p) {
    return h(m.button, Object.assign({ type: 'button', className: PS.cx('ps-crow', p.on && 'is-on'), onClick: p.onClick, 'aria-pressed': !!p.on }, PS.press()),
      h('span', { className: 'ps-crow__main' }, h(PS.CouponArt, { type: p.type, size: 36 }),
        h('span', { className: 'ps-crow__text' }, h('span', { className: 'ps-t-label-md-light ps-ellipsis' }, p.title),
          h(PS.Swap, { k: p.on ? 'on' : 'off', block: true },
            h('span', { className: PS.cx('ps-crow__sub', 'ps-ellipsis', p.on ? 'ps-t-label-sm-light' : 'ps-t-caption-sm') }, p.sub)))),
      h(PS.Check, { on: p.on }));
  };

  /* Summary: total payment + what the coupon does · total · was (before the coupon; hidden when equal) · saved (hidden when 0)
     onConfirm · label ('Confirm') · title. With no coupon used the Saved row is hidden; it opens and closes on the spring
     and its chip comes and goes on ENTER / LEAVE. Amounts update in place. */
  PS.Summary = function Summary(p) {
    var chips = [];
    if (p.saved > 0) chips.push(h(m.span, Object.assign({ key: 's', layout: 'position', transition: MT.SPRING }, chipIn()), h(PS.Chip, { tone: 'positive' }, 'Saved ' + PS.money(p.saved, p.saved % 1 ? 2 : 0))));
    var showWas = p.was != null && Math.abs(p.was - p.total) > 0.004;
    return h('div', { className: 'ps-summary ps-bubble' },
      h('div', { className: 'ps-summary__total' }, h('p', { className: 'ps-t-caption-sm ps-c-tertiary' }, p.title || 'Total payment'),
        h('div', null, h(PS.Amount, { value: p.total }), showWas ? h(PS.Amount, { value: p.was, strike: true }) : null)),
      h(AP, { initial: false }, chips.length ? h(m.div, { key: 'c', className: 'ps-summary__chips', initial: { height: 0, opacity: 0 },
        animate: { height: 'auto', opacity: 1, transition: { height: MT.SPRING, opacity: MT.ENTER } },
        exit: { height: 0, opacity: 0, transition: { height: MT.SPRING, opacity: MT.LEAVE } } },
        h('div', { className: 'ps-summary__chiprow' }, h(AP, { initial: false, mode: 'popLayout' }, chips))) : null),
      h(PS.Button, { block: true, onClick: p.onConfirm, className: 'ps-summary__go' }, p.label || 'Confirm'));
  };
  function chipIn() {
    return { initial: { opacity: 0, scale: 0.94, filter: 'blur(' + MT.BLUR + 'px)' }, animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { default: MT.ENTER, layout: MT.SPRING } },
      exit: { opacity: 0, scale: 0.94, transition: MT.LEAVE } };
  }

  /* CouponPicker: the content of a page sheet (PS.Sheet kind="page") · title ('Coupons') · onClose · intro (rule line)
     loan ('₱45,000.00 · 6 terms') · children (the coupons) · summary (node, e.g. PS.Summary)
     · tabs [{ id, label }] · tab · onTab: tabs in the head instead of the title (only with two or more); switching tabs crossfades the list
     (LEAVE, then ENTER rising 10 px). */
  PS.CouponPicker = function CouponPicker(p) {
    var tabs = p.tabs && p.tabs.length > 1;
    return h(R.Fragment, null,
      h('div', { className: 'ps-sheet__head' },
        tabs ? h(PS.Tabs, { items: p.tabs, value: p.tab, onChange: p.onTab, glass: true, id: 'ps-picker', className: 'ps-grow' })
          : h('p', { className: 'ps-t-title-sm ps-grow ps-ellipsis' }, p.title || 'Coupons'),
        h(PS.Close, { onClick: p.onClose })),
      h('div', { className: 'ps-sheet__body' },
        /* only with a rule line or a loan: an empty intro would still add its bottom gap (the list starts 80 px from the sheet top, Figma) */
        (p.intro || p.loan) ? h('div', { className: 'ps-picker__intro' }, p.intro ? h('p', { className: 'ps-t-body-md' }, p.intro) : null,
          p.loan ? h('div', { className: 'ps-picker__loan' }, h('span', { className: 'ps-t-body-md ps-c-tertiary' }, p.loanLabel || 'Your loan'), h('span', { className: 'ps-t-label-md' }, p.loan)) : null) : null,
        tabs ? h(PS.Crossfade, { k: p.tab, className: 'ps-list' }, p.children) : h('div', { className: 'ps-list' }, p.children)),
      p.summary ? h('div', { className: 'ps-sheet__foot' }, p.summary) : null);
  };

  /* Decision: the "Keep your coupon?" card sheet (PS.Sheet kind="card") · art (coupon type: its animation plays) · title · body
     facts [{ label, value, tone: positive }] · primary { label, onClick } · secondary { label, onClick } · onClose */
  /* Decision: "Keep your coupon?" in a card sheet — the coupon picture (animated), title, why it was taken off, the facts, Keep / Don't use.
     art · title · body · facts [{ label, value, tone positive }] · primary { label, onClick } · secondary · onClose.
     More than one coupon taken off at once: pages [{ art, title, body, facts }] · index · onIndex — the coupons sit side by side in a
     Carousel like the anti-scam cards (PS.ScamTips; layout Figma 10893:29050: the dots 12 under the facts, 20 above the buttons): swiped left / right, the sheet as tall as the tallest, the dots following the swipe,
     only the coupon on show plays its animation (from the start each time). The close button and the buttons stay put and act on the
     coupon on show. */
  function DecisionBody(p) {
    return h('div', { className: PS.cx('ps-decide__body', p.page && 'ps-decide__body--page') },
      h(PS.CouponArt, { type: p.art, size: 80, animate: true, active: p.active }),
      h('div', { className: 'ps-decide__text' }, h('p', { className: 'ps-t-title-sm' }, p.title), p.body ? h('p', { className: 'ps-t-caption-sm ps-c-tertiary' }, p.body) : null),
      p.facts ? h('div', { className: 'ps-decide__facts' }, p.facts.map(function (f, i) {
        return h('div', { key: i }, h('span', { className: 'ps-t-caption-sm ps-c-tertiary' }, f.label),
          h('span', { className: PS.cx('ps-t-label-md', f.tone === 'positive' ? 'ps-c-positive' : 'ps-c-secondary') }, f.value));
      })) : null);
  }
  PS.Decision = function Decision(p) {
    var pages = p.pages && p.pages.length > 1 ? p.pages : null, i = p.index || 0;
    return h('div', { className: 'ps-decide' },
      h('div', { className: 'ps-decide__close' }, h(PS.Close, { onClick: p.onClose })),
      pages ? h('div', { className: 'ps-decide__pages' }, h(PS.Carousel, { index: i, onIndex: p.onIndex, dots: true, gap: 'md', pages: pages.map(function (pg, k) {
        return h(DecisionBody, Object.assign({ key: k, page: true, active: k === i }, pg));
      }) }))
        : h(DecisionBody, p.pages && p.pages.length ? p.pages[0] : p),
      h('div', { className: 'ps-decide__acts' },
        h(PS.Button, { block: true, onClick: p.primary.onClick }, p.primary.label),
        p.secondary ? h(PS.Button, { variant: 'text', block: true, onClick: p.secondary.onClick }, p.secondary.label) : null));
  };
})();
