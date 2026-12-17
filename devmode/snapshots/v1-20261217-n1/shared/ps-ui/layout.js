/* PeraSure UI — layout: the phone shell, a screen (scroller + header + bottom bar), page transitions, navigator,
   sheets, tooltip and toast. Needs core.js. Phone fitting itself is phone-fit.js (in <head>). */
(function () {
  'use strict';
  var R = window.React, M = window.Motion, PS = window.PS, h = R.createElement, m = PS.m, AP = PS.AP;

  /* Shell: Motion (LazyMotion domMax, strict) + the frame (the phone's full width). Everything of a phone page goes inside. */
  PS.Shell = function Shell(p) {
    return h(M.LazyMotion, { features: M.domMax, strict: true },
      h(M.MotionConfig, { reducedMotion: 'user' },
        h('div', { className: 'ps-wrap' }, h('div', { className: 'ps-frame', ref: p.frameRef }, p.children))));
  };
  PS.mount = function (App, el) { window.ReactDOM.createRoot(el || document.getElementById('root')).render(h(App)); };

  /* a rect relative to the frame (for tooltips placed next to what was tapped) */
  PS.frameWidth = function (el) { var f = (el && el.closest && el.closest('.ps-frame')) || document.querySelector('.ps-frame'); return f ? f.clientWidth : window.innerWidth; };
  PS.frameRect = function (el) {
    var f = el.closest('.ps-frame'), a = el.getBoundingClientRect(), b = f ? f.getBoundingClientRect() : { left: 0, top: 0 };
    return { left: a.left - b.left, top: a.top - b.top, right: a.right - b.left, bottom: a.bottom - b.top, width: a.width, height: a.height };
  };

  /* the outermost page (PS.Pages) an element is in, or the element itself: what a full-screen cover fills, and where a page's scroll state is kept */
  PS.pageOf = function (el) { var pg = el.closest('.ps-page'), up; while (pg && (up = pg.parentElement && pg.parentElement.closest('.ps-page'))) pg = up; return pg || el; };

  /* Bands: a bar's token veil (no progressive blur since tokens v2026.11.17 — owner) · pos top | bot
     secondary: Gradient/Bottom-secondary-nav-filled (a secondary page, the amount entry, the order page); else the page decides (ps-ui.css) */
  PS.Bands = function Bands(p) {
    return h('div', { className: PS.cx('ps-pb', 'ps-pb--' + (p.pos || 'top'), p.secondary && 'ps-pb--secondary'), 'aria-hidden': true },
      h('i', { className: 'ps-veil' }));
  };

  /* TopBar: left (node) · title (text) · right (node) · extra (node under the 116 px bar, e.g. tabs) + extraHeight · solid (page colour, no blur) · live
     · flat (the Home / Payment / Account tabs; since 2026-11-24 it changes nothing: their glass buttons keep the blur, owner) */
  PS.TopBar = function TopBar(p) {
    var hgt = 116 + (p.extraHeight || 0);
    return h('header', { className: PS.cx('ps-top', p.solid && 'ps-top--solid', p.flat && 'ps-top--flat', p.live && 'is-live'), style: { '--ps-top-h': PS.y(hgt) } },
      h(PS.Bands, { pos: 'top' }),
      h('div', { className: 'ps-top__row' },
        h('div', { className: 'ps-top__side' }, p.left),
        p.title ? h('p', { className: 'ps-top__title ps-t-section-sm' }, p.title) : null,
        h('div', { className: 'ps-top__side ps-top__side--end' }, p.right)),
      p.extra ? h('div', { className: 'ps-top__extra' }, p.extra) : null);
  };

  /* BottomBar: the bottom action area (primary button, links) · secondary: Gradient/Bottom-secondary-nav-filled (on a secondary page it
     is that already; pass it on the amount entry and the order page, which are not secondary pages but take the secondary bottom — owner)
     note: a small line over the button (DS 5561:7317) · consent: an agreement line (PS.Consent) over a slightly narrower button (Login) */
  PS.BottomBar = function BottomBar(p) {
    return h('div', { className: PS.cx('ps-bot', p.note && 'ps-bot--note', p.consent && 'ps-bot--consent', p.className) }, h(PS.Bands, { pos: 'bot', secondary: p.secondary }),
      p.note ? h('p', { className: 'ps-bot__note ps-t-caption-xs ps-c-placeholder' }, p.note) : null, p.children);
  };

  /* Navigator: the tab bar · tabs [{ id, label, icon }] · value · onChange(id). The pill glides between tabs. Tap a tab, or press and slide
     along the bar (iOS): past a few px the pill follows the finger and letting go opens the tab under it (owner, 2026-12-11).
     One pill for the bar, moved by its x and width, so a slide and a tap move the same thing. The green of the picked tab is a mask: each tab
     has a green copy of its icon and label clipped to the pill, so a half-covered tab is half green (owner, 2026-12-11). */
  PS.Navigator = function Navigator(p) {
    var bar = R.useRef(null), x = M.useMotionValue(0), w = M.useMotionValue(0), drag = R.useRef(null), placed = R.useRef(false);
    var cur = p.tabs.map(function (t) { return t.id; }).indexOf(p.value);
    function tabsEl() { return bar.current ? bar.current.querySelectorAll('.ps-nav__tab') : []; }
    function slot(i) { var t = tabsEl()[i]; return t ? { x: t.offsetLeft, w: t.offsetWidth } : null; }
    function place(i, now) {
      var s = slot(i); if (!s) return;
      if (now || !placed.current) { x.set(s.x); w.set(s.w); placed.current = true; }
      else { M.animate(x, s.x, PS.MT.SPRING); M.animate(w, s.w, PS.MT.SPRING); }
    }
    function under(cx) {   /* the tab the finger is over (clamped to the ends) */
      var els = tabsEl(), r = bar.current.getBoundingClientRect(), k = cx - r.left - bar.current.clientLeft;
      for (var i = 0; i < els.length; i++) if (k < els[i].offsetLeft + els[i].offsetWidth) return i;
      return els.length - 1;
    }
    R.useLayoutEffect(function () { if (!drag.current || !drag.current.on) place(cur); }, [cur, p.tabs.length]);
    R.useEffect(function () {
      function fit() { if (!drag.current || !drag.current.on) place(cur, true); }
      var ro = window.ResizeObserver ? new ResizeObserver(fit) : null; if (ro && bar.current) ro.observe(bar.current);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      return function () { if (ro) ro.disconnect(); };
    }, [cur]);
    function down(e) { if (e.button) return; drag.current = { id: e.pointerId, x0: e.clientX, on: false }; }
    function move(e) {
      var d = drag.current; if (!d || d.id !== e.pointerId) return;
      if (!d.on) { if (Math.abs(e.clientX - d.x0) < 8) return; d.on = true; try { bar.current.setPointerCapture(e.pointerId); } catch (_) {} }
      var r = bar.current.getBoundingClientRect(), pw = w.get(), inner = bar.current.clientWidth;
      x.set(Math.max(0, Math.min(inner - pw, e.clientX - r.left - bar.current.clientLeft - pw / 2)));   /* the pill's middle under the finger */
    }
    function up(e) {
      var d = drag.current; drag.current = null; if (!d || !d.on) return;
      var i = under(e.clientX), t = p.tabs[i]; place(i);
      drag.current = { swallow: true };   /* the click that follows the slide isn't a tap */
      setTimeout(function () { if (drag.current && drag.current.swallow) drag.current = null; }, 0);
      if (t && t.id !== p.value && p.onChange) p.onChange(t.id);
    }
    function cancel() { drag.current = null; place(cur); }
    return h('nav', { className: 'ps-nav', 'aria-label': 'Main' }, h(PS.Bands, { pos: 'bot' }),
      h('div', { ref: bar, className: 'ps-nav__bar', onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: cancel },
        h(m.span, { className: 'ps-nav__pill', style: { x: x, width: w }, 'aria-hidden': true }, h('i')),
        p.tabs.map(function (t) {
          var on = t.id === p.value;
          return h(NavTab, { key: t.id, t: t, on: on, x: x, w: w, onClick: function () { if (drag.current && drag.current.swallow) { drag.current = null; return; } if (!on && p.onChange) p.onChange(t.id); } });
        })));
  };
  /* one tab of the Navigator: its icon and label in Fg/Default, and over them the same in Fg/Accent clipped to where the pill is (Figma .NavTab
     State=Active: icon + label Fg/Accent). The copy sits inside the button, so a press scales both together. */
  function NavTab(p) {
    var el = R.useRef(null), t = p.t;
    var clip = M.useTransform([p.x, p.w], function (v) {
      var b = el.current; if (!b) return 'inset(0 100% 0 0)';
      var l = Math.max(0, v[0] - b.offsetLeft), r = Math.max(0, b.offsetLeft + b.offsetWidth - v[0] - v[1]);
      return 'inset(0px ' + Math.min(b.offsetWidth, r) + 'px 0px ' + Math.min(b.offsetWidth, l) + 'px round 999px)';
    });
    return h(m.button, Object.assign({ ref: el, type: 'button', className: 'ps-nav__tab', 'aria-current': p.on ? 'page' : undefined, onClick: p.onClick }, PS.press()),
      h(PS.Icon, { name: t.icon, size: 18 }), h('span', { className: 'ps-nav__label' }, t.label),
      h(m.span, { className: 'ps-nav__lit', style: { clipPath: clip, WebkitClipPath: clip }, 'aria-hidden': true }, h(PS.Icon, { name: t.icon, size: 18 }), h('span', { className: 'ps-nav__label' }, t.label)));
  }

  /* Screen: one page of the app. Owns its scroller. The bars have no colour while they cover nothing: the header's veil (and blur)
     comes in as content scrolls under it, the bottom bar's goes as the scroll reaches the end (CLAUDE.md → "Header and bottom bars").
     top: TopBar props · bottom: node (a BottomBar or a Navigator) · tint: true, the green top glow (loan pages), or a colour for it · colTop / colBottom (px)
     scrollRef: gets the scroller · className: on the column · rise: the content rises in piece by piece when the page first shows · children: the page content
     secondary: a secondary page (二级页面: every page but the app's tabs — owner): the header is solid, in the page's own colour, and the bottom
     bar's veil is the secondary-page colour (CLAUDE.md) */
  PS.Screen = function Screen(p) {
    var sc = R.useRef(null), bot = R.useRef(null), col = R.useRef(null), fade = R.useRef({}), ls = R.useState(false), live = ls[0], setLive = ls[1], liveRef = R.useRef(false);
    var update = R.useCallback(function () {
      var s = sc.current; if (!s) return;
      /* every scroll frame (Android Chrome, owner 2026-12-11): all layout reads first, then the writes — a read after a write forces a style
         and layout pass — and the fades go on the bands themselves, not on the screen or page (an inherited variable changed there restyles
         everything under it) */
      var root = s.parentNode, host = PS.pageOf(root), f = fade.current;
      var b = (bot.current && bot.current.firstElementChild) || host.querySelector('.ps-nav'), own = bot.current && bot.current.firstElementChild;
      var top = s.scrollTop, left = s.scrollHeight - s.clientHeight - top, bh = (b && b.offsetHeight) || 108, oh = own ? own.offsetHeight : 0;
      if (s.scrollHeight - s.clientHeight <= 1) top = left = 0;   /* a page no taller than the screen (the column's 1 px that lets every page bounce: ps-ui.css .ps-col) */
      var on = top > 0;
      if (on !== liveRef.current) { liveRef.current = on; setLive(on); }
      /* the bars have no colour while they cover nothing (owner): the header's fades in over the first 24 px of scroll, the bottom one
         (this page's bar, or the tab bar around it) fades out over the last stretch of scroll, as tall as the bar — both follow the scroll */
      var t = Math.max(0, Math.min(1, top / 24)).toFixed(3), o = Math.max(0, Math.min(1, left / bh)).toFixed(3);
      function band(box, sel, k, v) { var l = box.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (l[i].style.getPropertyValue(k) !== v) l[i].style.setProperty(k, v); }
      band(root, '.ps-pb--top', '--ps-top-fade', t);
      band(host, '.ps-pb--bot', '--ps-bot-fade', o);
      /* room under the content for this page's own bar, however tall large text makes it (never less than colBottom) */
      var room = own ? oh + 16 + 'px' : '0px';
      if (room !== f.r && col.current) { f.r = room; col.current.style.setProperty('--ps-bot-room', room); }
      if (p.onScroll) p.onScroll(s);
    }, [p.onScroll]);
    R.useEffect(function () {
      update();
      var ro = window.ResizeObserver ? new ResizeObserver(update) : null;
      if (ro && col.current) ro.observe(col.current);
      if (ro && bot.current && bot.current.firstElementChild) ro.observe(bot.current.firstElementChild);
      window.addEventListener('ps-viewport', update);
      return function () { if (ro) ro.disconnect(); window.removeEventListener('ps-viewport', update); };
    }, [update]);
    R.useEffect(function () { if (p.scrollRef) p.scrollRef.current = sc.current; });
    R.useLayoutEffect(function () { if (p.rise) PS.rise(col.current, { delay: 120 }); }, []);
    var es = R.useState(null), colStyle = {};
    if (p.colTop != null) colStyle['--ps-col-top'] = PS.y(p.colTop);
    if (p.colBottom != null) colStyle['--ps-col-bottom'] = PS.rem(p.colBottom);
    var tone = typeof p.tint === 'string' ? p.tint : null;   /* a colour: the glow in that colour (a platform's page takes its logo's: PS.useBillTone) */
    return h('div', { className: PS.cx('ps-screen', p.secondary && 'ps-screen--secondary', p.tint && 'ps-screen--tint'), ref: es[1], style: tone ? { '--ps-tint': tone } : null },
      p.tint ? h('div', { className: 'ps-screen__tint' }) : null,
      h(ScreenCtx.Provider, { value: es[0] }, h('div', { className: 'ps-scroll', ref: sc, onScroll: update },
        h('div', { className: PS.cx('ps-col', p.className), ref: col, style: colStyle }, p.children))),
      p.top ? h(PS.TopBar, Object.assign({}, p.top, { live: live }, p.secondary ? { solid: true } : null)) : null,
      p.bottom ? h('div', { ref: bot, style: { display: 'contents' } }, p.bottom) : null,
      p.overlay || null);
  };
  /* Cover: a layer over the page it is used in — a page that is still loading, or that failed. Use it anywhere inside a PS.Screen.
     Loading (default) is the whole screen and nothing else (owner): it covers the header, the bottom bar and the tab bar too.
     chrome: keep the header and the tab bar (a failed page: the way back stays) — it then covers the content and the bottom bar only.
     open · tone page | white (the fallback page) · chrome · children. It is there at once and leaves on LEAVE. */
  var ScreenCtx = R.createContext(null);
  PS.Cover = function Cover(p) {
    var el = R.useContext(ScreenCtx), host = el && !p.chrome ? PS.pageOf(el) : el;
    R.useLayoutEffect(function () {
      if (!el) return;
      el.classList.toggle('is-covered', !!p.open);
      return function () { el.classList.remove('is-covered'); };
    }, [el, p.open]);
    if (!host) return null;
    return window.ReactDOM.createPortal(h(AP, { initial: false }, p.open ? h(m.div, { key: 'cover', className: PS.cx('ps-cover', !p.chrome && 'ps-cover--full', p.tone === 'white' && 'ps-cover--white'),
      exit: { opacity: 0, transition: PS.MT.LEAVE } }, p.children) : null), host);
  };

  /* Pages: one page at a time, pushed in from the right (dir 1), popped back (dir -1) or swapped in place (dir 0);
     dir 2: the new page rises from the bottom over the old one — the Withdraw demo's loan screen: in on the Smooth spring;
     dir -2: it goes back down in 0.3 s on (0.4, 0, 1, 1), as there.
     Push / pop ride the PeraSure Smooth spring (the page underneath moves a quarter as far); a swap crossfades on
     ENTER / LEAVE. A page that is leaving no longer takes taps. id: the page's key · dir · children: the page */
  /* page changes crossfade, as home's tabs do (owner: no sideways slide) — the new page fades in on ENTER, the old one out on LEAVE;
     dir 2 / -2: a page that rises from the bottom like a sheet / goes back down (withdraw's sheet exit) */
  var PAGE = {
    enter: function (d) {
      if (d === 2) return { x: '0%', y: '100%', opacity: 1, zIndex: 2 };
      if (d === -2) return { x: '0%', y: '0%', opacity: 1, zIndex: 0 };
      return { x: '0%', y: '0%', opacity: 0, zIndex: 1 };
    },
    center: function (d) { return d === 2 || d === -2 ? { x: '0%', y: '0%', opacity: 1, zIndex: 1, transition: PS.MT.SPRING_PCT } : { x: '0%', y: '0%', opacity: 1, zIndex: 1, transition: { opacity: PS.MT.ENTER } }; },
    exit: function (d) {
      if (d === 2) return { opacity: 0.999, zIndex: 0, transition: { duration: 0.56 } };          /* stays where it is while the new page covers it */
      if (d === -2) return { y: '100%', zIndex: 2, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } };   /* withdraw's sheet exit */
      return { opacity: 0, zIndex: 0, transition: PS.MT.LEAVE };
    }
  };
  function PageBox(p) {
    var present = M.useIsPresent();
    return h(m.div, { className: 'ps-page', custom: p.dir, variants: PAGE, initial: 'enter', animate: 'center', exit: 'exit',
      style: { pointerEvents: present ? 'auto' : 'none' } }, p.children);
  }
  PS.Pages = function Pages(p) {
    return h(AP, { initial: false, custom: p.dir || 0 }, h(PageBox, { key: p.id, dir: p.dir || 0 }, p.children));
  };

  /* PageSheet: a page that rises over the one it came from as a sheet (owner, 2026-12-11 — a platform's page, Monzo's bill page): a card with
     rounded top corners from just under the status bar to the bottom, with room above it for its shadow, the page behind under the scrim as
     it is (no shrink). The page inside keeps its own back button; its header isn't a solid band but a veil in the page's glow colour, fading
     down (owner, 2026-12-11), so what scrolls under it fades out. A slide down on it (its content at the top) closes it, as every
     sheet with a handle bar (PS.useSheetPull). In on the Smooth spring, out as the Withdraw sheet.
     open · base: the page behind (always rendered, so it never reloads) · onClose · children: the page in the sheet (kept while it leaves) */
  PS.PageSheet = function PageSheet(p) {
    var keep = R.useRef(null); if (p.open) keep.current = p.children;
    PS.useScrollLock(p.open);   /* the page behind doesn't scroll under the scrim */
    return h(R.Fragment, null,
      h('div', { className: 'ps-psheet__base', 'aria-hidden': p.open ? true : undefined }, p.base),   /* stays as it is: no shrink (owner, 2026-12-11) */
      h(AP, { initial: false }, p.open ? h(m.div, { key: 'scrim', className: 'ps-psheet__scrim', onClick: p.onClose,
        initial: { opacity: 0 }, animate: { opacity: 1, transition: PS.MT.ENTER }, exit: { opacity: 0, transition: PS.MT.LEAVE } }) : null),
      h(AP, { initial: false }, p.open ? h(PageSheetCard, { key: 'card', onClose: p.onClose }, keep.current) : null));
  };
  function PageSheetCard(p) {
    var box = R.useRef(null), controls = M.useDragControls();
    var pull = PS.useSheetPull(box, { grow: function () { return false; }, start: function (e) { controls.start(e); } });
    /* pushed up past the end of its content (or with nothing to scroll), the card stays where it is and only its content over-scrolls: it
       follows the finger with a rubber band from the point the content ran out (also in the middle of a scroll) and springs back (owner,
       2026-12-11). iOS's own bounce is off on sheets (useSheetPull), so this is the bounce; on CSS `translate`. Same curve and spring back as
       the Bills card's over-drag (bills.js rubber: iOS's (1 - 1/(x·0.55/d + 1))·d with d = the card's height; PS.MT.SPRING). It moves the
       scroller, held on its own GPU layer (ps-ui.css), so a frame is only a move, never a repaint of the page (iOS dropped frames, 2026-12-11) */
    R.useEffect(function () {
      var el = box.current; if (!el) return; var t = null, back = null;
      function scrollerOf(n) {
        for (; n && n !== el; n = n.parentElement) { var oy = getComputedStyle(n).overflowY; if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n; }
        return null;
      }
      function put(c, r) { c.style.translate = r ? '0 ' + (-r) + 'px' : ''; }
      function settle() {
        var s = t; t = null; if (!s || !s.on || !s.r) { if (s) put(s.c, 0); return; }
        if (PS.reduce || !M.animate) { put(s.c, 0); return; }
        back = M.animate(s.r, 0, Object.assign({}, PS.MT.SPRING, { onUpdate: function (v) { put(s.c, v); }, onComplete: function () { put(s.c, 0); back = null; } }));
      }
      function ts(e) {
        if (e.touches.length !== 1) { settle(); return; }
        if (back) { back.stop(); back = null; }
        var sc = scrollerOf(e.target), c = sc || el.querySelector('.ps-col');   /* the scroller itself moves (already its own layer), not its long content */
        if (c) put(c, 0);
        t = c ? { sc: sc, c: c, base: null, on: false, r: 0 } : null;
      }
      function tm(e) {
        if (!t || !e.touches[0]) return;
        /* a native scroll owns this slide (its moves can't be cancelled): Android Chrome then sends them only every ~200 ms, so a bounce
           would stutter — it starts only on a slide begun at the end, which the sheet keeps (useSheetPull) */
        if (!e.cancelable) { if (t.on) settle(); return; }
        var y = e.touches[0].clientY, sc = t.sc;
        if (sc && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) { t.base = null; return; }   /* its content still scrolls */
        if (t.base == null || y > t.base) t.base = y;   /* where the content ran out (moving back down resets it) */
        var d = el.clientHeight || 600, x = t.base - y, r = (1 - 1 / (x * 0.55 / d + 1)) * d;
        if (!t.on && x > 0) t.on = true;
        if (t.on) { t.r = r; put(t.c, r); }
      }
      el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: true });
      el.addEventListener('touchend', settle); el.addEventListener('touchcancel', settle);
      return function () { el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', settle); el.removeEventListener('touchcancel', settle); };
    }, []);
    return h(m.section, Object.assign({ ref: box, 'data-ps-own': '', className: 'ps-psheet__card', role: 'dialog', 'aria-modal': true,
      initial: { y: '100%' }, animate: { y: '0%', transition: PS.MT.SPRING_PCT }, exit: { y: '100%', transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } },
      drag: 'y', dragListener: false, dragControls: controls, dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0, bottom: 0.6 },
      onDragEnd: function (e, i) { if (i.offset.y > 120 || i.velocity.y > 640) p.onClose(); } }, pull),
      h('div', { className: 'ps-psheet__body' }, p.children));
  }

  /* useScrollLock: while a scrim shows, nothing behind it scrolls (owner, 2026-12-15 — the whole app): a slide that starts anywhere but on the
     sheet itself (the scrim, the header or tab bar still showing over it) moves nothing — not the page under the scrim, not the whole
     document (iOS Safari's edge mode lets it scroll). Only the sheet takes slides: mark its element data-ps-own (it handles them itself,
     PS.useSheetPull). on: whether the scrim shows. Every scrim in ps-ui uses it (Sheet, PageSheet, BillsSheet); a new one must too. */
  var locks = 0;
  function holdScroll(e) {
    var t = e.target; if (t && t.closest && t.closest('[data-ps-own]')) return;
    if (e.cancelable) e.preventDefault();
  }
  PS.useScrollLock = function (on) {
    R.useEffect(function () {
      if (!on) return;
      if (!locks++) {
        document.addEventListener('touchmove', holdScroll, { passive: false, capture: true });
        document.addEventListener('wheel', holdScroll, { passive: false, capture: true });
      }
      return function () {
        if (--locks) return;
        document.removeEventListener('touchmove', holdScroll, { capture: true });
        document.removeEventListener('wheel', holdScroll, { capture: true });
      };
    }, [!!on]);
  };

  /* useSheetPull: how every sheet with a handle bar takes a touch (owner, 2026-12-11). A vertical slide anywhere on the sheet is the sheet's,
     never the page's behind it (that doesn't scroll while a finger is on the sheet), unless it scrolls the sheet's own content: pulling down
     while that content is at its top moves the sheet (closes or docks it), and pushing up while it is at its bottom (or can't scroll) moves it
     when o.grow() says so — a docked card grows, an open one over-drags and springs back. o.start(pointerEvent) runs once, when the slide
     turns out to be the sheet's; the sheet drives the rest.
     One slide, no stop (owner, 2026-12-14): a touch slide that scrolls the content is scrolled here, not by the browser (a browser scroll can't
     be handed back mid-slide, so it used to stop at the end and only a second slide moved the sheet or over-dragged). When the content runs
     out under the finger the same slide carries on: down at the top it becomes the sheet's (o.start), up at the end it grows the sheet or is
     held for the sheet's own bounce ('lock'), and moving back the other way scrolls the content again. Let go mid-scroll and it glides on
     (iOS's deceleration, 0.998 per ms) and stops at the end. Sideways slides and the mouse stay the browser's.
     ref: the sheet's element · returns onPointerDown / onPointerMove / onPointerUp / onPointerCancel to put on it */
  PS.useSheetPull = function (ref, o) {
    var g = R.useRef(null), oo = R.useRef(o), glide = R.useRef(0); oo.current = o;
    function scrollerOf(t) {
      for (var n = t; n && n !== ref.current; n = n.parentElement) {
        var oy = getComputedStyle(n).overflowY; if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
      }
      return null;
    }
    function stopGlide() { if (glide.current) cancelAnimationFrame(glide.current); glide.current = 0; }
    R.useEffect(function () { return stopGlide; }, []);
    R.useEffect(function () {   /* touchmove must be cancelable to keep the page (and iOS) from scrolling: React's are passive */
      var el = ref.current; if (!el) return;
      function tm(e) {
        var s = g.current; if (!s || !e.cancelable || !e.touches[0] || s.mode === 'free') return;
        if (!s.mode && s.touch) {   /* before the 6 px decision: hold every slide that isn't plainly sideways, so the browser never starts a scroll */
          var dx = e.touches[0].clientX - s.x, dy = e.touches[0].clientY - s.y;
          if (Math.abs(dx) > Math.abs(dy)) return;
        }
        if (s.mode || s.touch || !s.sc) { e.preventDefault(); return; }
        var d = e.touches[0].clientY - s.y, sc = s.sc;   /* the mouse never gets here; kept for a touch without pointer type */
        if (d > 0 ? sc.scrollTop <= 0 : d < 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) e.preventDefault();
      }
      el.addEventListener('touchmove', tm, { passive: false });
      return function () { el.removeEventListener('touchmove', tm); };
    });
    function maxOf(sc) { return Math.max(0, sc.scrollHeight - sc.clientHeight); }
    function sheet(s, e) { s.mode = 'sheet'; oo.current.start(e); }
    /* the content runs out under the finger (or the slide starts at its end): who takes the rest of this slide */
    function atEnd(s, e, down) {
      if (down || (oo.current.grow && oo.current.grow())) sheet(s, e);
      else { s.mode = 'lock'; s.ly = e.clientY; }   /* up, a sheet that doesn't grow: held for its own bounce */
    }
    var api = {
      onPointerDown: function (e) {
        if (e.button) return;
        stopGlide();   /* a touch catches a gliding list where it is */
        var sc = scrollerOf(e.target); if (sc) sc.style.overscrollBehavior = 'none';   /* its own scroll never runs on into the page, and doesn't rubber-band (iOS) */
        g.current = { x: e.clientX, y: e.clientY, sc: sc, mode: null, touch: e.pointerType === 'touch', pts: [{ y: e.clientY, t: e.timeStamp }] };
      },
      onPointerMove: function (e) {
        var s = g.current; if (!s) return;
        if (s.mode === 'scroll' || s.mode === 'lock') { s.pts.push({ y: e.clientY, t: e.timeStamp }); if (s.pts.length > 6) s.pts.shift(); }
        if (s.mode === 'scroll') {
          var sc = s.sc, want = s.top - (e.clientY - s.oy), max = maxOf(sc);
          if (want < 0) { sc.scrollTop = 0; atEnd(s, e, true); }
          else if (want > max) { sc.scrollTop = max; atEnd(s, e, false); }
          else sc.scrollTop = want;
          return;
        }
        if (s.mode === 'lock') {   /* held at the end: moving back down scrolls the content again, from there */
          if (s.sc && e.clientY > s.ly) { s.mode = 'scroll'; s.oy = s.ly; s.top = maxOf(s.sc); api.onPointerMove(e); }
          return;
        }
        if (s.mode) return;
        var dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) { s.mode = 'free'; return; }   /* sideways: a swipe inside the sheet */
        var sc2 = s.sc, edge = sc2 && (dy > 0 ? sc2.scrollTop <= 0 : sc2.scrollTop + sc2.clientHeight >= sc2.scrollHeight - 2);   /* its content can't go further that way */
        /* pushing up at the end of a sheet that doesn't grow (the page sheet, whose content bounces instead): the slide stays held ('lock'),
           or the browser would take it as a scroll after 6 px and cut the bounce off (owner, 2026-12-11) */
        if (!sc2 || edge) atEnd(s, e, dy > 0);
        else if (s.touch) { s.mode = 'scroll'; s.oy = e.clientY; s.top = sc2.scrollTop; s.pts = [{ y: e.clientY, t: e.timeStamp }]; }
        else s.mode = 'free';   /* the mouse: the browser's own scroll (wheel, scrollbar) */
      },
      onPointerUp: function (e) {
        var s = g.current; g.current = null;
        if (!s || s.mode !== 'scroll' || PS.reduce) return;
        var pts = s.pts, a = pts[0], b = pts[pts.length - 1];
        for (var i = pts.length - 1; i >= 0 && b.t - pts[i].t <= 100; i--) a = pts[i];   /* the speed of the last 0.1 s */
        var v = b.t > a.t ? -(b.y - a.y) / (b.t - a.t) : 0, sc = s.sc, last = 0;   /* px per ms, + = towards the end */
        if (Math.abs(v) < 0.05) return;
        function step(now) {
          var dt = last ? Math.min(32, now - last) : 16; last = now;
          var max = maxOf(sc), y = sc.scrollTop + v * dt;
          v *= Math.pow(0.998, dt);
          if (y <= 0 || y >= max) { sc.scrollTop = Math.max(0, Math.min(max, y)); glide.current = 0; return; }
          sc.scrollTop = y;
          glide.current = Math.abs(v) > 0.01 ? requestAnimationFrame(step) : 0;
        }
        glide.current = requestAnimationFrame(step);
      },
      onPointerCancel: function () { g.current = null; }
    };
    return api;
  };

  /* Sheet: open · kind page (fills below the header: coupon picker) | card (floating, scrim: decisions) | plain (bottom, white: plans)
     onClose · label (aria) · scrim (default: on; false = none) · children. Slides on the Smooth spring; the scrim fades in 0.2 s and
     out on LEAVE. Pull it down to close: from anywhere on it, or with its content at the top (PS.useSheetPull). While it closes it no longer blocks the page.
     A page sheet takes the Flat scrim (Overlay/Scrim, navy 40 %): only the header strip above it shows, where the Gradient one is still
     clear (owner 2026-11-24: the coupon picker had no scrim). While the scrim shows, nothing behind it scrolls (PS.useScrollLock). */
  function SheetBody(p) {
    var kind = p.kind || 'plain', controls = M.useDragControls(), scrim = p.scrim != null ? p.scrim : true, present = M.useIsPresent(), box = R.useRef(null);
    var pull = PS.useSheetPull(box, { grow: function () { return true; }, start: function (e) { controls.start(e); } });   /* up: the small stretch */
    PS.useScrollLock(scrim && present);   /* a scrim shows: the page behind doesn't scroll (a clear one keeps today's behaviour) */
    R.useLayoutEffect(function () { PS.rise(box.current, { skip: 2, delay: 110, y: PS.MT.Y.text }); }, []);   /* what is in the sheet rises in piece by piece while it slides up */
    return h('div', { className: 'ps-layer', role: 'dialog', 'aria-modal': true, 'aria-label': p.label, style: present ? null : { pointerEvents: 'none' } },
      scrim ? h(m.div, { className: PS.cx('ps-scrim', kind === 'page' && 'ps-scrim--flat'), initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.2 } }, exit: { opacity: 0, transition: PS.MT.LEAVE }, onClick: p.onClose })
            : h('div', { className: 'ps-scrim ps-scrim--clear', onClick: p.onClose }),
      h(m.div, Object.assign({ ref: box, 'data-ps-own': '', className: PS.cx('ps-sheet', 'ps-sheet--' + kind, p.className), initial: { y: '100%' }, animate: { y: '0%' }, exit: { y: '100%' }, transition: PS.MT.SPRING_PCT,
        drag: 'y', dragListener: false, dragControls: controls, dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0.12, bottom: 0.6 },   /* a little stretch upward too (owner, 2026-12-11: it may be over-dragged) */
        dragTransition: { bounceStiffness: 240, bounceDamping: 30 },
        onDragEnd: function (e, i) { if (i.offset.y > 96 || i.velocity.y > 640) p.onClose(); } }, pull),
        h('span', { className: 'ps-sheet__grab', 'aria-hidden': true }),
        p.children));
  }
  PS.Sheet = function Sheet(p) { return h(AP, null, p.open ? h(SheetBody, Object.assign({ key: 'sheet' }, p)) : null); };
  /* SheetTitle: title + close button row of a plain sheet */
  PS.SheetTitle = function SheetTitle(p) {
    return h('div', { className: 'ps-sheet__titlebar' }, h('p', { className: 'ps-t-title-sm' }, p.children), h(PS.Close, { onClick: p.onClose }));
  };
  /* SheetHead: a card or plain sheet's title row with the close button in the 40 px corner (Figma payment detail · DS 5908:11000)
     title · type (the title's text style, 'ps-t-title-sm') · align center | left · bottom (the title at the bottom of the 40 px row)
     icon + iconColor (a 16 px mark before the title) · onClose · children (in place of title: e.g. a PS.Swap) */
  PS.SheetHead = function SheetHead(p) {
    return h('div', { className: PS.cx('ps-shead', p.align === 'left' && 'ps-shead--left', p.bottom && 'ps-shead--bottom', p.className) },
      p.title != null ? h('p', { className: PS.cx(p.type || 'ps-t-title-sm', p.icon && 'ps-shead__title') }, p.icon ? h(PS.Icon, { name: p.icon, size: 16, color: p.iconColor }) : null, p.title) : p.children,
      p.onClose ? h(PS.Close, { onClick: p.onClose }) : null);
  };
  /* ButtonRow: two buttons side by side, 10 apart (no token), as wide as each other; large text wraps inside them instead of running out */
  PS.ButtonRow = function ButtonRow(p) { return h('div', { className: PS.cx('ps-btnrow', p.className) }, p.children); };
  /* Confirm: a card sheet that asks before something happens (log out, delete the account) — title + close, the text, Cancel and the action.
     Put the sheet in className 'ps-confirm' (24 between the text and the buttons). title · body · cancel (label; none: one button) · ok · onOk
     · onClose (also what Cancel does, unless onCancel) */
  PS.Confirm = function Confirm(p) {
    return h(R.Fragment, null, h('div', { className: 'ps-confirm__text' }, h(PS.SheetHead, { align: 'left', title: p.title, onClose: p.onClose }), h('p', { className: 'ps-t-body-md' }, p.body)),
      h(PS.ButtonRow, null, p.cancel ? h(PS.Button, { variant: 'neutral', size: 'md', onClick: p.onCancel || p.onClose }, p.cancel) : null, h(PS.Button, { size: 'md', onClick: p.onOk }, p.ok)));
  };

  /* Tooltip: a frosted bubble that places itself · open · text (string or node) · onClose (any tap closes it) · width (250)
     icon: that icon bare before the text (20, Fg/Default — 'pending' is Figma's clock) and a grey × after it (Figma Tooltip Simple, Tone=Light on
     the rebrand screens: Icon / Pending + Icon / Close Palette/Navy/400) · big: the roomy one (16 padding, radius 24:
     the penalty explainer, Figma 10545:38381)
     anchor { left, top, right, bottom } (frame px, PS.frameRect(el)): one corner covers what was tapped and reaches 12 px past it on both
     sides (owner) — the top-right corner for something in the right third of the screen, the top-left in the left third, centred over it in
     the middle; when there is no room below it covers it with a bottom corner instead and opens upwards; always inside the 16 px screen
     margins. at { x, y } (older calls): a top-left corner, kept on screen. Grows from the anchor on ENTER, goes on LEAVE. */
  function TipBody(p) {
    var ref = R.useRef(null);
    R.useLayoutEffect(function () {
      var el = ref.current, f = el && el.offsetParent; if (!el || !f) return;
      var w = el.offsetWidth, hh = el.offsetHeight, FW = f.clientWidth, FH = f.clientHeight, M = PS.px(16), O = PS.px(12), x, y, oy = 0;
      var bottomSafe = M + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb')) || 0);
      if (p.anchor) {
        var a = p.anchor, cx = (a.left + a.right) / 2;
        x = cx > FW * 2 / 3 ? a.right + O - w : cx < FW / 3 ? a.left - O : cx - w / 2;
        y = a.top - O;
        if (y + hh > FH - bottomSafe) { y = a.bottom + O - hh; oy = 1; }
      } else { x = p.at.x; y = p.at.y; }
      x = Math.max(M, Math.min(FW - w - M, x)); y = Math.max(M, Math.min(FH - hh - bottomSafe, y));
      el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px';
      if (p.anchor) el.style.transformOrigin = Math.round((p.anchor.left + p.anchor.right) / 2 - x) + 'px ' + Math.round((p.anchor.top + p.anchor.bottom) / 2 - y) + 'px';   /* grows from what was tapped */
    });
    var body = p.icon ? h(R.Fragment, null,
        h(PS.Icon, { name: p.icon, size: 20, color: 'primary', className: 'ps-tip__icon' }),
        h('span', { className: 'ps-tip__text' }, p.text),
        h('span', { className: 'ps-tip__x', 'aria-hidden': true }, h(PS.Icon, { name: 'close-thin', size: 18, color: 'placeholder' })))
      : p.text;
    return h(m.div, Object.assign({ ref: ref, className: PS.cx('ps-tip ps-bubble ps-t-body-md', p.icon && 'ps-tip--icon', p.big && 'ps-tip--big'), role: 'tooltip', style: { left: 0, top: 0, width: p.width ? PS.rem(p.width) : undefined }, onClick: p.onClose },
      { initial: { opacity: 0, scale: 0.96, filter: 'blur(' + PS.MT.BLUR + 'px)' }, animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: PS.MT.ENTER }, exit: { opacity: 0, scale: 0.98, transition: PS.MT.LEAVE } }), body);
  }
  PS.Tooltip = function Tooltip(p) {
    return h(AP, null, p.open ? h(R.Fragment, { key: 'tip' },
      h('div', { className: 'ps-tip-catch', onClick: p.onClose }), h(TipBody, p)) : null);
  };

  /* TuneButton: opens the prototype's Tune panel (tune.js); nothing when the page has none */
  PS.TuneButton = function TuneButton() {
    if (!window.PSTune) return null;
    return h(m.button, Object.assign({ type: 'button', className: 'ps-tune-btn', onClick: window.PSTune.open }, PS.press()), 'Tune');
  };

  /* Toast place (owner 2026-11-24): every toast 8 px under the top nav bar (116), on every page. A primary page's bar is in the webview;
     a secondary page's bar is the app's own, above the webview, so tabs or anything else under the bar stay under the toast too.
     Toast: a short message at the top, under the header's bar, like an iPhone notification (owner) · msg (null hides) · top (px, 104)
     It drops in from above on the Smooth spring, coming into focus from the 3 px blur; it leaves upwards on LEAVE. */
  /* Toasts: the app's notices, stacked like iPhone notifications (owner) — every call shows a new one (a repeat is not merged or held back):
     the newest sits on top, the ones before it slip a little lower behind it, smaller and fainter (two show behind at most), each goes
     after its own time, and a swipe to the left closes one at once. items [{ id, text, action }] (oldest first; action { label, onClick }: a button
     at the toast's end, e.g. Undo — tapping it does the action and closes the toast) · onClose(id) · top (frame px) */
  var STACK = [{ y: 0, s: 1, o: 1 }, { y: 10, s: 0.94, o: 0.55 }, { y: 18, s: 0.88, o: 0.3 }];
  PS.Toasts = function Toasts(p) {
    var items = (p.items || []).slice(-3), n = items.length, MT = PS.MT, b = 'blur(' + MT.BLUR + 'px)', sw = R.useState({}), swiped = sw[0];
    var spring = Object.assign({}, MT.SPRING, { restDelta: 0.01, restSpeed: 0.1 });
    function swipe(id) { sw[1](function (o) { var x = Object.assign({}, o); x[id] = true; return x; }); setTimeout(function () { p.onClose(id, 'swipe'); }, 0); }
    return h('div', { className: 'ps-toasts', style: p.top ? { '--ps-toast-top': PS.y(p.top) } : null },
      h(AP, { initial: false }, items.map(function (t, i) {
        var d = n - 1 - i, k = STACK[Math.min(d, 2)], top = d === 0;
        return h(m.div, { key: t.id, className: 'ps-toast ps-bubble ps-t-body-md', role: 'status', style: { zIndex: 10 - d, pointerEvents: top ? 'auto' : 'none' },
          initial: { opacity: 0, y: -16, scale: 0.97, filter: b },
          animate: { opacity: k.o, y: PS.px(k.y), scale: k.s, x: 0, filter: 'blur(0px)', transition: { default: spring, opacity: d ? { duration: 0.2 } : MT.ENTER, filter: MT.ENTER } },
          exit: swiped[t.id] ? { x: '-110%', opacity: 0, transition: { x: spring, opacity: MT.LEAVE } } : { opacity: 0, y: -10, scale: 0.98, filter: b, transition: MT.LEAVE },
          drag: top ? 'x' : false, dragConstraints: { left: 0, right: 0 }, dragElastic: { left: 0.9, right: 0.08 },
          onDragEnd: function (e, info) { if (info.offset.x < -56 || info.velocity.x < -320) swipe(t.id); } },
          t.action ? [h('span', { key: 't', className: 'ps-toast__text' }, t.text),
            h('button', { key: 'a', type: 'button', className: 'ps-toast__act ps-t-label-md', onPointerDownCapture: function (e) { e.stopPropagation(); },
              onClick: function () { t.action.onClick(); p.onClose(t.id, 'action'); } }, t.action.label)] : t.text);
      })));
  };
  PS.Toast = function Toast(p) {
    var MT = PS.MT, b = 'blur(' + MT.BLUR + 'px)';
    return h(AP, null, p.msg ? h(m.div, { key: p.msg, className: 'ps-toast ps-bubble ps-t-body-md', role: 'status', style: p.top ? { '--ps-toast-top': PS.y(p.top) } : null,
      initial: { opacity: 0, y: -16, scale: 0.97, filter: b }, animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
        transition: { default: Object.assign({}, MT.SPRING, { restDelta: 0.01, restSpeed: 0.1 }), opacity: MT.ENTER, filter: MT.ENTER } },   /* fade on the clock, the drop on the spring */
      exit: { opacity: 0, y: -10, scale: 0.98, filter: b, transition: MT.LEAVE } }, p.msg) : null);
  };
  /* useToast: [msg, show(text, ms)] */
  PS.useToast = function () {
    var s = R.useState(null), t = R.useRef(0);
    var show = R.useCallback(function (text, ms) { clearTimeout(t.current); s[1](text); t.current = setTimeout(function () { s[1](null); }, ms || 2600); }, []);
    return [s[0], show];
  };
})();
