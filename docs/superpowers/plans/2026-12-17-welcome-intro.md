# Welcome intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** After the code, a new user who hasn't picked a product sees the envelope play full screen, shrink into the top of
the product choice (160 px), and the page build around it; permissions move to the first app open, before log in.

**Architecture:** The GSAP module gains create options (drop style, start at the loop, intro-end callback) and two controls
(hold the loop, finish the intro). `PS.WelcomeArt` passes them through; `PS.ProductChoice` gets an `intro` prop that lays the
envelope over the page, fixed in the middle, then flies it (move + scale) into the art slot's measured box and staggers the
rest in. The app reorders sign-up and passes `intro` once.

**Tech Stack:** React UMD (`PS.*`, no build), GSAP 3.15 ESM module, Motion (`PS.m`) for the page pieces, plain CSS with tokens.

**Spec:** `docs/superpowers/specs/2026-12-17-welcome-intro-design.md`

## Global Constraints

- Envelope full screen: 280 px wide, at most 72% of the screen width, centre at about 45% of the screen height.
- Entrance "落到桌上": from 40 px above, 0.6 s ease out (`cubic-bezier(0.22, 1, 0.36, 1)`), fade in 0.15 s linear.
- Hold 0.3 s after the intro; move into place 0.7 s, ease out; final size 160 px wide; the loop waits until it lands.
- The rest of the page starts when the move is about 60% done: title + line fade up 12 px over 0.4 s; then the cards 0.06 s apart; then note, "Only track my bills", top bar.
- Code page → intro: a 0.25 s fade to the page background, not a push.
- Tap anywhere during the full-screen part: finished frame, then move at once. No skip button.
- Only once, straight after the code, product not picked. Reduced motion: no full screen. Not loaded within 1 s: page whole.
- Components first: props off by default, gallery state in the same commit; 4 px spacing tokens only; copy unchanged.
- The module is generated: edit `module.tpl.js` + `gen.py` (scratchpad `/private/tmp/claude-825295145/s/825875706222/scratchpad/`), never `welcome-choice.js` by hand. Copy both into the scratchpad of this session first if that folder is gone (they're the source of the committed module; the module's MARKUP is the gen output).

## Review Focus

- Back from the Plus application to the product choice: the intro must not replay (envelope resting, page whole).
- A second tap while the envelope is already moving: nothing restarts or jumps.
- Reduced motion on: no full screen, no move; the still in the slot.
- Animation slow or failing to load: the page shows whole within 1 s, nothing stays hidden.
- 390×664: after landing, both Choose buttons are on the first screen.

---

### Task 1: Module options and controls

**Files:**
- Modify: scratchpad `module.tpl.js` (then `python3 gen.py`) → `animations/welcome-choice/gsap/welcome-choice.js`

**Interfaces:**
- Produces: `createWelcomeChoice(container, { autoplay = true, drop = 'default' | 'table', from = 'intro' | 'loop', onIntroEnd })`
  → api adds `hold(on: boolean)` (pause/resume the loop; while held, playback stops at the loop's first frame) and
  `finishIntro()` (seek to frame `MARKERS.loop`, fire `onIntroEnd` once). `onIntroEnd` fires once when the intro reaches the loop marker.
- `drop: 'table'`: the drop tween starts at y −17 (40 px at 280 px wide) over 0.6 s with `E.out`, fade 0.15 s linear. `'default'` keeps today's values.
- `from: 'loop'`: no intro; start on the loop.

- [ ] **Step 1: Check in the browser first** (temporary `frames.html` page, as before): create with `{ autoplay: false, from: 'loop' }` → current frame is 270; `{ drop: 'table' }` seeked to frame 0 has drop y −17; `finishIntro()` → frame 270 and `onIntroEnd` called exactly once even if called twice. All fail before the change.
- [ ] **Step 2: Implement** in the template; regenerate with `gen.py`; `node --check` the module.
- [ ] **Step 3: Re-run the Step 1 checks:** all pass; frames 0–270 unchanged with the default options (compare a few frames).
- [ ] **Step 4: Commit** (module + nothing else).

### Task 2: WelcomeArt and ProductChoice intro (component + gallery)

**Files:**
- Modify: `shared/ps-ui/bills.js` (`PS.WelcomeArt`, `PS.ProductChoice`), `shared/ps-ui/ps-ui.css` (`.ps-pchoice--intro` and its overlay), `shared/gallery-app.js` (state "Welcome intro")

**Interfaces:**
- Consumes: Task 1 options and controls.
- Produces: `PS.WelcomeArt({ size = 120, drop, from, onIntroEnd, apiRef })` (`apiRef.current` = the module api once loaded);
  `PS.ProductChoice({ …existing, intro = false, onIntroDone, artSize = 120 })`. With `intro`, the page renders with its pieces
  hidden, the envelope fixed over the page (Global Constraints sizes), then hold → move into the slot's `getBoundingClientRect()`
  (measured at move time) → `hold(false)` → stagger in → `onIntroDone()`. A tap during the full-screen part calls `finishIntro()`.
  Fallback: no `apiRef.current` after 1 s → page whole, envelope in the slot, `onIntroDone()`.
- `artSize` 160 is passed by the app; other uses keep 120.

- [ ] **Step 1:** In Dev Mode → Components, ProductChoice has no "Welcome intro" state (fails).
- [ ] **Step 2:** Implement the props, CSS (tokens only; overlay background = the page background token) and the gallery state.
- [ ] **Step 3:** The gallery state plays: centred 280 px, drop, intro, hold, move to 160 px slot, page in; tap mid-intro skips; with reduced motion emulated the page shows whole. `python3 tools/check-spacing.py` passes.
- [ ] **Step 4: Commit** (component, CSS, gallery entry together).

### Task 3: The app's sign-up order

**Files:**
- Modify: `prototypes/app/screens-auth.js` (Opening, Permission, Otp), `prototypes/app/screens-bills.js` (`APP.choose`, `choose` screen)

**Interfaces:**
- Consumes: Task 2 props.
- Opening: logged out and `!APP.S.permsAsked` → home, then `APP.go('permission')`. Permission: both buttons → `APP.set({ permsAsked: true })` → back to home.
- Otp success (no `then`): `user: new`; `mode === 'choose'` → `APP.choose({ intro: true })` with the 0.25 s fade; else `APP.home('home', 1)`.
- `APP.choose(opts)` stores `intro` in params; the screen passes `intro: params.intro && !APP.S.welcomed && !PS.reduce`, `artSize: 160`, and `onIntroDone` sets `APP.S.welcomed = true`.

- [ ] **Step 1:** At 390×664, `?user=guest&mode=choose`: Opening goes to home with no permissions (fails today); log in → code → permissions (fails: should be the intro).
- [ ] **Step 2:** Implement.
- [ ] **Step 3:** Tap through: Opening → Permissions → home → log in → code → full-screen envelope → product choice; Choose Plus → Back → page whole, no replay; Choose buttons on the first screen; no console errors. Tune → Pages → choose shows the page whole.
- [ ] **Step 4: Commit.**

### Task 4: Records, snapshot, merge

**Files:**
- Modify: `devmode/data/pages.js` (notes on `choose`, `permission`, `opening`), `devmode/data/scenarios.js` (`first-log-in` steps in the new order), `prototypes/app/latest.js`, `devmode/data/iterations.js` (n3: a motion change for the intro, a UI change for the flow, both languages, before → after), `devmode/data/status.js` (if a page is new to the iteration), `animations/animations.js` + `README.md` (only if the registry's ranges changed)

- [ ] **Step 1:** `node tools/check-scenarios.mjs` passes; `python3 tools/check-agent-docs.py` passes.
- [ ] **Step 2:** `python3 tools/stamp.py`; redo the n3 snapshot (`rm -r devmode/snapshots/v1-20261217-n3`, `python3 tools/devmode-snapshot.py v1-20261217-n3`).
- [ ] **Step 3: Commit**, then fast-forward `insights` in the main checkout with the tagged-stash procedure (never commit its `shared/ps-ui/ps-ui.css` change). No push.
