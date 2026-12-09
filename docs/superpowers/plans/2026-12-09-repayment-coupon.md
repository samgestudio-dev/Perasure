# Repayment coupon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add repayment coupons to the app prototype's Payment tab: coupons auto-pick instalments and bind one-per-instalment for the biggest saving, the user can change them in two switchable UIs, and the totals, payment detail and pay page show the discounted amounts.

**Architecture:** A pure data/rules module (`window.RC`, no React) holds the coupons, eligibility, saving, best assignment and default selection, tested with `node --test`. New look pieces go into `shared/ps-ui/pay.js` (+ `ps-ui.css`, + gallery entries) first; `screens-pay.js` only holds the flow and state. Tune switches the UI variant, the coupon set, and a new app-wide loan state with a charged penalty.

**Tech Stack:** React 18 UMD (no build), `PS.*` components, Motion (`PS.MT`), plain JS IIFEs on `window`, Node 24 `node:test` + `node:vm` for the rules.

**Spec:** `docs/superpowers/specs/2026-12-09-repayment-coupon-design.md` (Chinese; read it with this plan).

## Global Constraints

- Components first (AGENTS.md, skill `perasure-components`): every new look is a `PS.*` component with all states as props and a gallery entry in `shared/gallery-app.js`, added in the same commit; `app.css` / `screens-pay.js` never style a component.
- Tokens only, sizes in rem (`PS.rem`), motion from `PS.MT`; selection changes colour only (150 ms). Check at default text size and at 130 % / 150 % (Tune → Text size).
- All copy follows skill `perasure-tone-of-voice` (load it before writing strings). Strings proposed below are drafts to run through it.
- One set of numbers (docs/agents/app.md): loan amounts and dates come from `CS.current` in `coupons-data.js`, never typed into a screen.
- Repayment coupons never reduce principal. Amount / percent coupons reduce **interest + service fee** of one instalment, to 0 at most. Penalty coupons touch only the penalty.
- One coupon per instalment; one instalment per coupon. Instalments are repaid in order (selection is always a prefix of the list).
- Coupons are used up only on payment success.
- The repo has unrelated uncommitted work (`prototypes/sms-landing/page.js`, `shared/ps-ui/landing.js`, `shared/ps-ui/ps-ui.css` hunks for the landing page). Stage files with `git add -p` / explicit paths and never commit the SMS landing changes. Commit locally per task; **do not push** until the owner has seen the result (a push publishes to samge.studio).
- Local preview: start `python3 -m http.server 8731 --bind 127.0.0.1` from `Perasure/` in a shell, then use the `perasure-rebrand` preview config (http://127.0.0.1:8731). App: `/prototypes/app/?page=payment`. One gallery state: `/shared/stage.html?entry=<entry name>&state=<n>`.

## Review Focus

1. A coupon that would save ₱0 on an instalment (penalty coupon where penalty is 0; amount coupon where interest + fee is already 0) must count as unavailable there, never as "applied −₱0.00" — tested in Task 2 (`why returns reason when saving is zero`).
2. Unticking an earlier instalment unticks every later one and frees all their coupons; PayBar's struck-through `was` disappears when nothing is saved — tested in Task 2 (`release drops bindings of unticked dues`) and checked in Task 4 step 6.
3. Picking a coupon that is on another instalment moves it, leaving that instalment empty (then shows "Select coupon" if a free usable coupon exists) — tested in Task 2 (`bind moves a coupon`), checked in Task 4.
4. More coupons than remaining instalments: every instalment is ticked, extra coupons stay free and still appear (pickable as a swap) in the pickers — tested in Task 2 (`defaultSelection caps at all dues`).
5. No loan / signed out / zero coupons: the Payment tab looks exactly as today (no coupon row, no bar) — checked in Task 4 step 6 and Task 5 step 4.

---

### Task 1: Loan state "Overdue with penalty"

**Files:**
- Modify: `prototypes/app/coupons-data.js` (the `current` IIFE, `ago`)
- Modify: `prototypes/app/app.js:17` (`repay` mapping)
- Modify: `prototypes/app/data.js` (`overdue` notice)
- Modify: `prototypes/app/index.html:25` (Tune → Loan)
- Modify: `prototypes/app/README.md` ("One set of numbers" table, the current-loan row)
- Create: `tools/tests/load.mjs` (test helper), `tools/tests/loan-penalty.test.mjs`

**Interfaces:**
- Produces: `PS_TUNE.loan === 'penalty'` → `CS.current.state === 'penalty'`, `ago === 33`; `APP.S.repay === 'overdue'` for it.
- Produces: `tools/tests/load.mjs` exporting `load(files: string[], tune?: object) => window` — runs the given repo files in one `vm` context whose `window` has `PS.money(n, d)` (₱ + `toLocaleString('en-US', {minimumFractionDigits: d ?? 2, maximumFractionDigits: d ?? 2})`) and `PS_TUNE = tune`.

- [ ] **Step 1: Write the failing test** `tools/tests/loan-penalty.test.mjs`

```js
test('penalty state: first payment 18 days late with penalty, second in grace', () => {
  const w = load(['prototypes/app/coupons-data.js'], { loan: 'penalty' });
  const d = w.CS.current.dues;
  assert.equal(w.CS.current.state, 'penalty');
  assert.equal(d[0].late, 18); assert.equal(d[0].penalty, 62.5);
  assert.equal(d[1].late, 3);  assert.equal(d[1].penalty, 0);
  assert.equal(d[2].late, 0);
});
test('overdue state unchanged', () => {
  const d = load(['prototypes/app/coupons-data.js'], { loan: 'overdue' }).CS.current.dues;
  assert.equal(d[0].late, 3); assert.equal(d[0].penalty, 0);
});
```

- [ ] **Step 2: Run** `node --test tools/tests/` — Expected: FAIL (state 'penalty' gives `ago` 0).
- [ ] **Step 3: Implement** — `ago` = 33 for `'penalty'`; `app.js` repay regex accepts `penalty` and maps it to `'overdue'`; `data.js` `overdue.notice` = `null` when `d0.penalty > 0` (the "last day without a penalty" notice is wrong once charged); Tune option `['penalty', 'Overdue with penalty']` after `'overdue'`; README row: add "33 days ago (overdue with penalty: first payment 18 days late with its ₱62.50 penalty, second 3 days late)".
- [ ] **Step 4: Run** `node --test tools/tests/` — Expected: PASS. Open `/prototypes/app/?loan=penalty` (Tune link override): home overdue card shows amount incl. penalty and no notice; Payment tab shows two OVERDUE cards, the first "Includes ₱62.50 penalty". No console errors.
- [ ] **Step 5: Commit** — `git add` the files above; `git commit -m "app: Tune loan state Overdue with penalty"`.

### Task 2: Repayment coupon rules (`window.RC`)

**Files:**
- Create: `prototypes/app/repay-coupons-data.js`
- Modify: `prototypes/app/index.html` (script tag after `coupons-data.js`; Tune `repayCoupons`)
- Test: `tools/tests/repay-coupons.test.mjs`

**Interfaces:**
- Consumes: a due from `CS.current.dues`: `{ id, amount, interest, fee, penalty, late, today, dueShort }`; `PS.money`.
- Produces (all pure, amounts rounded to cents):
  - Coupon: `{ id, type: 'amount'|'percent'|'penaltyCut'|'penaltyWaive', off?: number, pct?: number, value: string ('₱50 OFF'), label: string, min?: number, when?: 'late'|'onTime', loan?: string, until: string, expiresAt: number(ms) }`. `min` compares to the instalment's amount + penalty; `when: 'late'` = `due.late > 0`; `loan` compares to `CS.current.date`.
  - `RC.coupons(set: '0'|'1'|'3'|'6'|'bad') => Coupon[]` (Tune `repayCoupons`, default `'3'`)
  - `RC.save(c, due) => number` — amount: `min(off, interest+fee)`; percent: `(interest+fee)*pct/100`; penaltyCut: `min(off, penalty)`; penaltyWaive: `penalty`.
  - `RC.why(c, due) => string|null` — first failing reason in this order: `when`, penalty needed (penalty types with `penalty === 0`), `min`, `loan`, zero saving.
  - `RC.assign(dues, coupons) => { [dueId]: couponId }` — the best one-to-one assignment (max total `save`).
  - `RC.defaultSelection(dues, coupons) => number` — how many dues (from the first) to tick.
  - `RC.release(binding, count, dues) => binding` — drops bindings of dues at index ≥ count.
  - `RC.fill(binding, count, dues, coupons) => binding` — each ticked due without a coupon, in order, gets the free usable coupon with the biggest saving (tie: earlier `expiresAt`); existing bindings untouched.
  - `RC.bind(binding, dueId, couponId|null) => { binding, movedFrom: dueId|null }` — sets/clears one due; a coupon bound elsewhere moves (that due becomes empty).
  - `RC.totals(dues, count, binding, coupons) => { total, was, saved, count: number of coupons applied }` — `total` = Σ(amount + penalty − save) of ticked dues, `was` = Σ(amount + penalty).
  - `RC.redeem(ids: string[])` — marks coupons used; `RC.coupons` leaves them out afterwards.

- [ ] **Step 1: Write the failing tests** `tools/tests/repay-coupons.test.mjs` with own fixtures (not the sample list):

```js
const due = (id, o) => ({ id, amount: 1350, interest: 75, fee: 25, penalty: 0, late: 0, ...o });
const D = [due('p1', { late: 18, penalty: 62.5 }), due('p2', { late: 3 }), due('p3'), due('p4')];
const c = (id, o) => ({ id, value: id, label: '', until: '', expiresAt: 1000, ...o });
test('amount coupon caps at interest + fee', () => assert.equal(RC.save(c('a', { type: 'amount', off: 300 }), D[2]), 100));
test('percent coupon uses interest + fee', () => assert.equal(RC.save(c('b', { type: 'percent', pct: 20 }), D[2]), 20));
test('penalty waive takes the whole penalty', () => assert.equal(RC.save(c('w', { type: 'penaltyWaive' }), D[0]), 62.5));
test('why: penalty coupon on a due without penalty', () => assert.ok(RC.why(c('w', { type: 'penaltyWaive' }), D[1])));
test('why returns reason when saving is zero', () => assert.ok(RC.why(c('a', { type: 'amount', off: 50 }), due('z', { interest: 0, fee: 0 }))));
test('why: late-only coupon on an on-time due', () => assert.ok(RC.why(c('l', { type: 'amount', off: 50, when: 'late' }), D[2])));
test('assign maximises total and keeps one-to-one', () => {
  const C = [c('w', { type: 'penaltyWaive' }), c('a', { type: 'amount', off: 50 })];
  assert.deepEqual(RC.assign(D.slice(0, 2), C), { p1: 'w', p2: 'a' });
});
test('assign tie: earlier due first, then sooner expiry', () => {
  const C = [c('x', { type: 'amount', off: 50, expiresAt: 2000 }), c('y', { type: 'amount', off: 50, expiresAt: 1000 })];
  assert.deepEqual(RC.assign(D.slice(2, 3), C), { p3: 'y' });
});
test('defaultSelection: no coupons keeps old default (all late, at least 1)', () => assert.equal(RC.defaultSelection(D, []), 2));
test('defaultSelection: late-only coupons do not tick extra dues', () => {
  const C = ['l1', 'l2', 'l3'].map(id => c(id, { type: 'amount', off: 50, when: 'late' }));
  assert.equal(RC.defaultSelection(D, C), 2);
});
test('defaultSelection: extends while each added due gets a coupon', () => {
  const C = ['g1', 'g2', 'g3', 'g4'].map(id => c(id, { type: 'amount', off: 50 }));
  assert.equal(RC.defaultSelection(D, C), 4);
});
test('defaultSelection caps at all dues', () => {
  const C = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map(id => c(id, { type: 'amount', off: 50 }));
  assert.equal(RC.defaultSelection(D, C), 4);
});
test('release drops bindings of unticked dues', () => assert.deepEqual(RC.release({ p1: 'a', p3: 'b' }, 2, D), { p1: 'a' }));
test('fill gives new dues the best free coupon only', () => {
  const C = [c('a', { type: 'amount', off: 30 }), c('b', { type: 'amount', off: 60 }), c('k', { type: 'amount', off: 90 })];
  assert.deepEqual(RC.fill({ p1: 'k' }, 2, D, C), { p1: 'k', p2: 'b' });
});
test('bind moves a coupon', () => {
  const r = RC.bind({ p1: 'a', p2: 'b' }, 'p2', 'a');
  assert.deepEqual(r, { binding: { p2: 'a' }, movedFrom: 'p1' });
});
test('totals', () => {
  const C = [c('a', { type: 'amount', off: 50 })];
  assert.deepEqual(RC.totals(D, 2, { p2: 'a' }, C), { total: 2712.5, was: 2762.5, saved: 50, count: 1 });
});
test('redeem removes coupons from the list', () => {
  const id = RC.coupons('6')[0].id; RC.redeem([id]);
  assert.ok(!RC.coupons('6').some(x => x.id === id));
});
```

Load with `const { RC } = load(['prototypes/app/repay-coupons-data.js'])` (fresh `load` per test file; `redeem` mutates module state, so keep that test last).

- [ ] **Step 2: Run** `node --test tools/tests/` — Expected: FAIL (`RC` undefined).
- [ ] **Step 3: Implement** `prototypes/app/repay-coupons-data.js` as an IIFE setting `window.RC`, with the header comment style of `coupons-data.js`. It must not read `window.CS` or `window.PS` at load time (only inside functions), so the tests can load it alone. `assign`: depth-first over dues in list order; at each due try its usable coupons sorted by `expiresAt` ascending, then "none"; keep a candidate only if its total is strictly greater (this realises the tie rule). Default old count = `max(1, number of dues with late > 0)`; then while `count < dues.length` and `assign(dues.slice(0, count + 1), coupons)` binds `dues[count]`, `count++`. Sample coupons (`'6'`): at least one of each type; one `when: 'onTime'` percent with `expiresAt` < 24 h; one `min` above some instalments; `'3'` = first three, `'1'` = an amount coupon, `'bad'` = coupons none of the current dues can use (`when: 'late'` + penalty types in Repaying state). Reasons (draft, tone skill): "Only for overdue payments", "Only for payments that aren’t overdue", "Only for payments with a penalty", "Needs a payment of ₱1,400.00 or more", "Only for your loan from Oct 24, 2026", "Nothing to take off this payment". Tune setting `{ key: 'repayCoupons', label: 'Repayment coupons', options: [['3','Three'],['1','One'],['6','Six'],['0','None'],['bad','Only ones you can’t use']], def: '3' }` in "Account and loan".
- [ ] **Step 4: Run** `node --test tools/tests/` — Expected: all PASS.
- [ ] **Step 5: Commit** — `git commit -m "app: repayment coupon rules (RC) with tests"`.

### Task 3: Components

**Files:**
- Modify: `shared/ps-ui/coupon.js` (`PS.CouponOption`: two optional props)
- Modify: `shared/ps-ui/pay.js` (`PS.Installment` `coupon` prop; new `PS.RepayCouponBar`, `PS.RepayCouponSheet`, `PS.RepayCouponPlan`)
- Modify: `shared/ps-ui/ps-ui.css`
- Modify: `shared/gallery-app.js` (entries next to "Installment · PayBar · PayDock · ScamStrip")
- Modify: `shared/README.md` (component table)

**Interfaces (Produces):**
- `PS.CouponOption` + `save` (string, e.g. '−₱50.00', positive colour, before the mark; hidden when unavailable) + `note` (caption line under the label, e.g. 'On your Jan 30 payment'). Unchanged when not passed — the loan picker must look pixel-identical.
- `PS.Installment` + `coupon: { state: 'applied'|'pick'|'none', value?: string, saved?: number, onClick } | null` — a row between the top and the divider (coupon art 20–24 px, text, amount/chevron); `none` not tappable, muted; `null` = no row (exactly as today). When `applied`, the card's big amount is the discounted one (the page passes it).
- `PS.RepayCouponBar: { state: 'applied'|'available'|'none', count?: number, saved?: number, onClick }` — one line above `PS.PayBar` inside `PS.PayDock` ("Coupons · 2 applied · −₱120.00 ›" / "Coupons · 3 available ›" / "No coupons available").
- `PS.RepayCouponSheet: { title, sub?, onClose, onBack?, none: { on: boolean, onPick }, children }` — sheet content: head (title, back arrow when `onBack`), a "Don’t use a coupon" option, then the list (children = `PS.CouponOption`s). Uses the sheet veil rule.
- `PS.RepayCouponPlan: { rows: [{ id, month, day, tone, value?: string, saved?: number }], saved: number, onRow(id), onBest, bestOn: boolean, onDone, onClose }` — one row per ticked instalment (date chip like `PS.Installment`, coupon value or "No coupon", saving), "Use best" text button (disabled when `bestOn`), "Done" block button in the foot.

- [ ] **Step 1: Gallery entries first** — add entries with every state: Installment with coupon applied / pick / none (overdue and upcoming tones); RepayCouponBar three states; RepayCouponSheet with a selected, an available-with-note, an unavailable option and "Don’t use" on; RepayCouponPlan with 3 rows (one without coupon) and `bestOn` true/false; CouponOption with `save` and `note`.
- [ ] **Step 2: Check they fail** — open `/shared/stage.html?entry=<new entry>&state=0`: Expected: error / blank (components missing).
- [ ] **Step 3: Implement the components** with the props above; styles in `ps-ui.css` from tokens, rem only; selection colour change 150 ms; amounts via `PS.Amount`.
- [ ] **Step 4: Verify** — every new state renders in `stage.html` with no console errors, at 100 % and 150 % text (no overflow; long values ellipsis). Existing "Coupon picker" and "Installment" gallery states look unchanged (screenshot compare against before).
- [ ] **Step 5: Commit** — `git commit -m "ps-ui: repayment coupon pieces + gallery"`.

### Task 4: Payment tab — per-instalment UI (default)

**Files:**
- Modify: `prototypes/app/screens-pay.js` (Payment tab, `paydetail`, new sheet `repaycoupon`)
- Modify: `prototypes/app/index.html` (Tune `repayUi`)

**Interfaces:**
- Consumes: `RC.*` (Task 2), components (Task 3), `CS.current.dues`.
- Produces: page state `{ count: number, binding: {dueId: couponId} }` held in the Payment tab; sheet `APP.sheet('repaycoupon', …)` with params `{ dueId, count, binding, onChange(binding, movedFrom) }`; `APP.open('paydetail', { id, coupon: Coupon|null, save: number })`.

- [ ] **Step 1: Tune** — `{ key: 'repayUi', label: 'Repayment coupon UI', options: [['row','Per instalment'],['sheet','One sheet']], def: 'row' }` in "Account and loan".
- [ ] **Step 2: Selection** — replace the free `sel` array with `count` (initial `RC.defaultSelection(dues, coupons)`) and `binding` (initial `RC.assign(dues.slice(0, count), coupons)`). Tapping due i: ticked → `count = i`; not ticked → `count = i + 1`; then `binding = RC.fill(RC.release(binding, count, dues), count, dues, coupons)`.
- [ ] **Step 3: Cards & totals** — ticked cards get `coupon` (applied / pick when a free usable coupon exists / none); amount shown = amount + penalty − save. `PS.PayBar{ total, was }` from `RC.totals` (`was` only when `saved > 0`); `startPay(total)` passes the discounted total so `pay` shows it. Payment detail adds `{ label: 'Repayment coupon', value: '-' + money(save), tone: 'positive' }` after the existing Coupon row, only when bound.
- [ ] **Step 4: Per-instalment sheet** — `repaycoupon` renders `PS.RepayCouponSheet` titled for that payment (draft: "Coupon for your Jan 15 payment"), listing every coupon from `RC.coupons(set)`: selected if bound here; available with `save` for this due and `note` when bound to another due; unavailable with `RC.why` as `rule`. Picking calls `RC.bind`, closes, and when `movedFrom` shows `APP.say` (draft: "Moved the coupon from your Jan 30 payment.").
- [ ] **Step 5: Run** `node --test tools/tests/` — Expected: PASS (nothing in RC changed).
- [ ] **Step 6: Verify in the preview** (390×664 mobile viewport) for Tune Loan Repaying / Overdue / Overdue with penalty × Repayment coupons 0 / 1 / 3 / 6 / bad: default ticks match `RC.defaultSelection`; unticking the 2nd unticks 3rd–4th and frees their coupons; moving a coupon between payments shows the toast and empties the source; PayBar `was` disappears at zero saving; penalty coupons only apply to the penalised payment; 0 coupons / no loan / signed out look exactly as before (screenshot compare). No console errors.
- [ ] **Step 7: Commit** — `git commit -m "app: repayment coupons on the Payment tab (per instalment)"`.

### Task 5: Payment tab — one-sheet UI

**Files:**
- Modify: `prototypes/app/screens-pay.js` (new sheet `repaycoupons`; dock content by `repayUi`)

**Interfaces:**
- Consumes: Task 4 state and `repaycoupon` list logic (extract the list builder into a local function both sheets call).

- [ ] **Step 1: Implement** — with `repayUi === 'sheet'`: no `coupon` row on cards; `PS.PayDock` holds `PS.RepayCouponBar` above `PS.PayBar` (state from totals and free usable coupons). Tapping it opens `repaycoupons`: `PS.RepayCouponPlan` for the ticked dues; a row switches the same sheet to `PS.RepayCouponSheet` with `onBack` (crossfade, `PS.Crossfade`); "Use best" sets `binding = RC.assign(dues.slice(0, count), coupons)`, disabled when equal to it; "Done" closes. Edits apply live to the tab.
- [ ] **Step 2: Verify** — the Task 4 step 6 matrix with Tune UI = One sheet; also: after a manual swap "Use best" becomes active and restores the best assignment. No console errors; 150 % text OK.
- [ ] **Step 3: Commit** — `git commit -m "app: repayment coupons one-sheet variant"`.

### Task 6: Docs, stamps, iteration

**Files:**
- Modify: `prototypes/app/README.md` (screens-pay row, Tune list, new data file), `docs/agents/layout.md` (new `repay-coupons-data.js`, `tools/tests/`), `docs/agents/app.md` (one line: repayment coupons are `RC`, separate from loan coupons; rules in the spec)
- Modify: `devmode/data/iterations.js` and snapshot/tag (skill `perasure-iteration-log`)

- [ ] **Step 1:** Update the docs above; run `python3 tools/check-agent-docs.py` — Expected: no missing links.
- [ ] **Step 2:** `python3 tools/stamp.py` — Expected: stamps updated, `devmode/data/index.js` remade.
- [ ] **Step 3:** Record the iteration with `perasure-iteration-log` (pages: Payment tab, payment detail, pay page; components: CouponOption, Installment, RepayCouponBar, RepayCouponSheet, RepayCouponPlan; Tune additions).
- [ ] **Step 4:** Final pass in the preview at 390×664: picker page and app load with no console errors; tap through Payment → coupon → Repay → method → pay page shows the discounted total. `node --test tools/tests/` passes.
- [ ] **Step 5: Commit** (only the files of this feature) — `git commit -m "docs + iteration: repayment coupons"`. Ask the owner before `git push`.
