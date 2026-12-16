# Dev Mode Insights (scenario analysis, phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pain / opportunity notes, decided questions, scenario cost, exception coverage and page heat on top of the Dev Mode scenario map, summed up in a new Insights view; and the Pages canvas's zoom and pan on the scenario map (owner, 2026-12-16).

**Architecture:** Data stays in the app repo (`Perasure/devmode/data/scenarios.js`, new optional fields, checked by `tools/check-scenarios.mjs`). The platform (`devmode-platform`) gets the pure logic in `js/scenarios.js` (tested with `node:test` + `vm`), the scenario-map changes in `js/scenarioview.js`, a new `js/insightsview.js`, and one section in the Pages inspector (`js/panels.js`). React without a build step (`DM.h`), as the rest of the platform.

**Tech Stack:** plain JS + React 18 UMD (platform), Node 24 `node:test`, Python 3 (snapshot tool).

**Spec:** `Perasure/docs/superpowers/specs/2026-12-16-devmode-insights-design.md` (Chinese). Requirements behind it: `PeraSure Project/docs/devmode-scenarios-ux-requirements.md` (R1–R12; phase 1 only).

## Global Constraints

- Every new field is optional. A scenario with none of them, and an app with no `scenarios.js` (CashSaya, Legacy), look and behave exactly as before, with no errors. The platform `main` is live for every app.
- The platform knows no app: exception types and the Jira prefix (`ticketUrl`) are the app's data.
- What can be computed is never typed in: steps, sheets and page heat come from the data; only `cost`, `exception` / `na` and the notes are written.
- Every text field is `{ zh, en }`; every UI string goes through `js/i18n.js` (both languages).
- Dev Mode's own UI never uses PeraSure tokens (its own CSS variables in `devmode.css`).
- Insights and the scenario map always use the newest `scenarios.js` / `pages.js`, whatever version is chosen; the version only picks the "updated" marks.
- Deep link: `#v=scenarios&sc=<scenario id>&st=<step id>`. Insights: `#v=insights&ins=opps|cost|exceptions|pages`.
- Severity shows as 低 / 中 / 高 · Low / Medium / High (1 / 2 / 3). A question with no `status` is open.
- Cost: per root-to-leaf path; the scenario shows its path with the most steps (first on a tie). A sheet = the step's state `kind`, else its page `kind`, is `'sheet'`. Inputs / waits show "—" when no step of the scenario has `cost` (never 0).
- Counting rule for `cost` (data): `inputs` = each field or choice the user must act on to continue on that screen (a text field, a pick, an agreement to tick, a photo to take or upload; a verification code counts 1; prefilled and untouched, or only tapping a button, counts 0). `wait: true` = the user waits for the system to go on (sending a code, review, payout, upload, a "processing" page such as `sending`); an automatic hand-off like the opening screen is not a wait. Unsure → no `cost`.
- `na` only when the code shows the exception cannot happen in that scenario, with the reason; unsure → leave it missing.
- Repos and branches: Perasure on `insights` (never merged into `main`, owner's rule); platform on a new branch `insights-view` from `main`. Never push, merge or tag without the owner's yes, asked per repo.
- Perasure: never stage `shared/ps-ui/ps-ui.css` (a foreign uncommitted change); stage by path; `python3 tools/stamp.py` before every commit; snapshots are never edited.
- Platform: bump `STAMP` in `index.html` and `devmode.css?v=` once, in the last platform task, to `202612162100`.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Tests: platform `node --test tests/scenarios.test.mjs` (file form; the directory form fails on Node 24); Perasure `node --test tools/check-scenarios.test.mjs` and `node tools/check-scenarios.mjs`.

## Review Focus

1. An app with no `scenarios.js`, or a `scenarios.js` with no `exceptions` / no new fields: no Insights tab or an empty-state that says how to write the data; nothing throws.
2. A step on a branch row (not the main row): the deep link and a click from Insights scroll to it and flash it.
3. A scenario with no `cost` at all vs one with `cost: { inputs: 0 }` on a step: "—" vs 0.
4. Copy as Markdown copies exactly the rows the table shows after filter and sort, in the current language, with full deep links.
5. The sidebar with 6 tabs in English at the narrowest left column: no clipped label.
6. Zoomed out to fit or in to 200 % on the scenario map: branch lines stay on their steps, far previews still load, and a click after Space + drag doesn't open Pages. The Pages canvas zoom is unchanged.

---

### Task 1: Data format and the check (Perasure)

**Files:**
- Modify: `Perasure/tools/check-scenarios.mjs`, `Perasure/tools/check-scenarios.test.mjs`
- Modify: `Perasure/devmode/data/scenarios.js` (header comment: the new fields and the counting rule; top level: `ticketUrl: 'https://kylith.atlassian.net/browse/'` and `exceptions` with ids `fail` 失败/Failure, `empty` 空状态/Empty, `timeout` 超时/Timeout, `offline` 断网/Offline, `declined` 被拒/Declined)
- Modify: `Perasure/tools/devmode-snapshot.py` (also copy `devmode/data/scenarios.js` to `<snapshot>/scenarios.js` when it exists)
- Modify: `Perasure/docs/agents/devmode.md`, `Perasure/devmode/README.md` (one short paragraph each: the new fields, the gaps hint, `--gaps`)

**Interfaces:**
- Produces: `check(data, { partial, gaps }) → { errors: string[], hints: string[], covered, total }` (hints never fail the run). CLI prints hints after the result line: by default the count and the 5 scenarios with the most gaps; with `--gaps` every gap. Exit 1 only on errors.

- [ ] **Step 1: Write failing tests** in `tools/check-scenarios.test.mjs`, one per rule:
  - `rejects an unknown note kind` (`kind: 'idea'`), `accepts pain and opportunity`.
  - `pain needs severity 1-3` (missing → error; `4` → error; `2` → ok).
  - `evidence items need label and url`.
  - `question status must be open or decided`; `decided needs decided.date YYYY-MM-DD and decided.text` (`{ status: 'decided' }` alone → error).
  - `cost.inputs is a non-negative integer and cost.wait a boolean` (`-1`, `1.5`, `'2'`, `wait: 'yes'` → errors).
  - `exception must be a declared type`; `na needs a declared exception and why`; `an exception both drawn and in na is an error`.
  - `ticketUrl must be a string when present`.
  - `a missing exception is a hint, not an error` (scenario with no step for `fail` and no `na` → `hints.length === 1`, `errors.length === 0`); `no exceptions declared → no hints`.
- [ ] **Step 2: Run** `node --test tools/check-scenarios.test.mjs` → the new tests FAIL.
- [ ] **Step 3: Implement** the rules in `check()`; add the `--gaps` flag to the CLI.
- [ ] **Step 4: Run** the tests → all pass; `node tools/check-scenarios.mjs` → `Scenarios: 140 of 140 page states covered, every reference fine.` plus a hint line (every scenario lacks every exception at this point; that is expected).
- [ ] **Step 5: Snapshot tool:** add the copy; check it by reading the code (do not make a snapshot: ids are permanent).
- [ ] **Step 6:** `python3 tools/check-agent-docs.py`, `python3 tools/stamp.py`; commit by path.

### Task 2: Express data — cost, exception, na (Perasure)

**Files:**
- Modify: `Perasure/devmode/data/scenarios.js` (the 16 scenarios with `group: 'express'` only)

**Interfaces:**
- Consumes: the format and the counting rule of Task 1 (in the file header and Global Constraints).

- [ ] **Step 1:** For each Express scenario, read each step's screen in `prototypes/app/` and `shared/ps-ui/` and add `cost` by the counting rule (unsure → none). Mark already-drawn exception steps with `exception` (e.g. a transfer-failed branch → `fail`; an empty coupon list → `empty`). Add `na` with a `why` only where the code shows the exception can't happen in that scenario.
- [ ] **Step 2:** `node tools/check-scenarios.mjs` → passes; note the hint count before and after in the report.
- [ ] **Step 3:** In the report, list per scenario: the cost of its longest path (steps · inputs · waits), every `exception` you set and every `na` with its reason, and every step you left without `cost` and why.
- [ ] **Step 4:** `python3 tools/stamp.py`; commit by path.

### Task 3: Insights logic (platform)

**Files:**
- Modify: `devmode-platform/js/scenarios.js`
- Test: `devmode-platform/tests/scenarios.test.mjs`

**Interfaces:**
- Consumes: `DM.scenarioRows(sc)`, `DM.stepState(step, pages)`.
- Produces (all pure, no DOM):
  - `DM.scenarioPaths(sc) → step[][]` — every root-to-leaf path, main path first, then in row order.
  - `DM.stepIsSheet(step, pages) → boolean` — the step's state `kind`, else its page `kind`, is `'sheet'`.
  - `DM.scenarioCost(sc, pages) → { paths: [{ steps: number, sheets: number, inputs: number|null, waits: number|null }], max: <one of paths> }` — `inputs` / `waits` are `null` on every path when no step of the scenario has `cost`; otherwise sums (a step without `cost` adds 0). `max` = most steps, first on a tie. Empty scenario → `{ paths: [], max: null }`.
  - `DM.noteCounts(sc) → { pain, opportunity, open }` — `open` = questions whose `status` is not `'decided'`.
  - `DM.noteRows(data, pages) → [{ kind, severity, text, owner, status, decided, ticket, evidence, sc, step, group, page, idx }]` — pain, opportunity and question notes only (`dev` left out), in scenario then step order; `status` defaults to `'open'` for questions.
  - `DM.exceptionMatrix(data) → { types: [{ id, name }], rows: [{ sc, cells: { [typeId]: { step } | { na: why } | null } }], coverage: { [typeId]: { have, na, missing } } }` — no `exceptions` declared → `types: []`.
  - `DM.pageHeat(data, pages) → [{ page, count, scenarios: [scId], states: [{ idx, scenarios: [scId] }], pain }]` — distinct scenarios per page, sorted by `count` desc then page order; `pain` = pain notes on steps of that page.
  - `DM.stepLink(scId, stepId) → '#v=scenarios&sc=<id>&st=<id>'` (ids URI-encoded).
  - `DM.notesMarkdown(rows, lang, base) → string` — a Markdown table (type, severity, text, scenario, step, owner, status) of exactly `rows` in their order, text in `lang`, each row's link `base + DM.stepLink(...)`; pipes in text escaped.

- [ ] **Step 1: Write failing tests:** `paths: linear` (one path), `paths: one fork` (`a-b-c`, `d` from `b` → `[a,b,c]`, `[a,b,d]`), `paths: two forks` (three paths), `cost: no cost anywhere gives null, not 0`, `cost: cost on one step counts 0 for the others`, `cost: sheets counted by state kind, else page kind`, `cost: max is the longest, first on a tie`, `noteCounts: decided questions are not open`, `noteRows: dev notes left out, question status defaults to open`, `exceptionMatrix: drawn, na and missing cells and coverage`, `exceptionMatrix: no exceptions declared`, `pageHeat: a page in two steps of one scenario counts once`, `stepLink encodes ids`, `notesMarkdown: keeps order, escapes pipes, uses the language`.
- [ ] **Step 2: Run** `node --test tests/scenarios.test.mjs` → new tests FAIL.
- [ ] **Step 3: Implement** in `js/scenarios.js` (keep its header comment current).
- [ ] **Step 4: Run** → all pass (12 old + new).
- [ ] **Step 5:** Commit on branch `insights-view` (create it from `main` first: `git checkout -b insights-view main`).

### Task 4: Zoom and pan on the scenario map (platform)

The owner wants the Pages canvas's zoom interaction on the scenario map too ("在 scenario 里面沿用放大缩小的交互").

**Files:**
- Modify: `devmode-platform/js/canvas.js` (move the zoom / pan input handling into a shared helper, behaviour unchanged), `js/scenarioview.js`, `js/i18n.js` (reuse the canvas's zoom strings), `devmode.css`

**Interfaces:**
- Produces: a shared helper used by both `DM.Canvas` and `DM.ScenarioView` (name and shape are the implementer's call, e.g. `DM.useZoomPan({ areaRef, innerRef, zoom, onZoom })`), with the canvas's exact inputs and numbers: the − / % / + buttons (the % resets to 100 %), ⌘ / Ctrl + = − 0, Shift 1 (fit) / Shift 0 (100 %), ⌘ / Ctrl + wheel and a trackpad pinch (Chrome / Firefox: wheel with ctrlKey; Safari: gesture events) zooming around the pointer (the spot under it stays put), a plain wheel / two-finger swipe panning (Shift + wheel sideways), Space + drag panning. Steps: ×1.25 per button or key, a wheel notch capped to about the same.
- The scenario map's "fit" = the whole scenario (all rows) fits the view. Default zoom 100 % (today's size). The zoom stays when another scenario is picked; the pan resets to the top-left.

- [ ] **Step 1:** Extract the helper from `canvas.js` without changing the Pages canvas (same keys, numbers, anchor, Safari gestures, the states line keeping its sideways scroll, no zoom keys while a `.dm-modal` is open).
- [ ] **Step 2:** Use it in `DM.ScenarioView`: the rows sit in a moved and scaled layer (transform), with the zoom controls in a corner like the canvas's. The previews stay non-interactive; clicking one still opens it in Pages (a Space + drag must not count as a click).
- [ ] **Step 3: Keep what the map already does working under zoom and pan:**
  - the load queue's "in view" test (IntersectionObserver root and `sweep`) uses the visible area after transform;
  - the measured branch lines (`branchLines`) are drawn in the layer's own (unscaled) coordinates, so they stay on their steps at every zoom;
  - a deep link / click from Insights pans the step into view instead of scrolling.
- [ ] **Step 4: Check in the browser:** every input above on the scenario map (zoom 25 % → 200 %, the spot under the pointer stays), branch lines at 50 % and 150 %, previews load after panning to far steps, fit on the longest scenario, and the Pages canvas still zooms and pans exactly as before (buttons, keys, ⌘ + wheel, Space + drag). `node --test tests/scenarios.test.mjs` passes.
- [ ] **Step 5:** Commit.

### Task 5: Notes, cost and deep links on the scenario map (platform)

**Files:**
- Modify: `devmode-platform/js/scenarioview.js`, `js/app.js` (route key `st`), `js/i18n.js`, `devmode.css`

**Interfaces:**
- Consumes: Task 3's `DM.scenarioCost`, `DM.noteCounts`, `DM.stepLink`.
- Produces: `DM.ScenarioView` accepts `step` (the `st` hash key) and brings that step into view (Task 4's pan) and flashes it once (also on a branch row, also after its frame has not loaded yet). `DM.ScenarioList` items show pain / opportunity count badges (none when 0).

- [ ] **Step 1:** Notes: four kinds with their own colour and icon (pain, opportunity, question, dev). Pain / opportunity show severity (低/中/高); with `evidence`, a link icon opens a small list of labelled links (`target="_blank" rel="noopener"`). Question: owner; `decided` → collapsed "已决定 · 日期 / Decided · date", expands to the conclusion, the question struck through; `ticket` → link `ticketUrl + ticket` (plain text when no `ticketUrl`). Old notes (question / dev, no new fields) look as now.
- [ ] **Step 2:** Scenario header: counts (pain, opportunity, open questions; a zero count hidden) and the cost line `7 步 · 4 项输入 · 1 次等待 · 2 个弹层` (`—` for null), with an expander listing every path's cost when there is more than one path.
- [ ] **Step 3:** `st` deep link: `app.js` reads and writes `st`; picking another scenario clears it.
- [ ] **Step 4:** List badges.
- [ ] **Step 5: Check in the browser** (local server serving both repos, as last time): a scenario with notes of all kinds (add a temporary pain / opportunity / decided question in the Perasure working tree to see them, then `git checkout -- devmode/data/scenarios.js`), zh/en, light/dark, desktop width; a deep link to a branch-row step; an app without the new fields unchanged. `node --test tests/scenarios.test.mjs` passes.
- [ ] **Step 6:** Commit.

### Task 6: The Insights view (platform)

**Files:**
- Create: `devmode-platform/js/insightsview.js` (`DM.InsightsList`, `DM.InsightsView`)
- Modify: `js/sidebar.js` (tab after Scenarios, only when `DM.scenariosOn()`; 6 tabs fit in zh and en without clipping), `js/app.js` (`v=insights`, key `ins`; an app without scenarios falls back to Pages), `js/i18n.js`, `devmode.css`, `index.html` (load `insightsview` before `app`; bump `STAMP` and `devmode.css?v=` to `202612162100`), `README.md` (the view, the routes, the data fields)

**Interfaces:**
- Consumes: Task 3's functions; Task 5's `st` deep link (row clicks go to `DM.stepLink`).

- [ ] **Step 1:** Left list: four sub-pages (机会点 Opportunities, 场景成本 Scenario cost, 异常覆盖 Exception coverage, 热点页面 Hot pages) with a count each.
- [ ] **Step 2: Opportunities:** table per the spec (columns, filters: type, severity, group, status; default sort severity desc); click a row → the step; "复制为 Markdown / Copy as Markdown" uses `DM.notesMarkdown(visibleRows, DM.lang, location.origin + location.pathname + location.search)` and confirms it copied. Empty: says how to write a pain note (points to the data format in the app's `scenarios.js` header).
- [ ] **Step 3: Scenario cost:** one row per scenario (its `max` path), sortable by each column, filter by group, a small bar per row scaled within its group, rows grouped by group; expand → every path.
- [ ] **Step 4: Exception coverage:** matrix rows = scenarios by group, columns = types; ✓ (click → step), N/A (hover → why), missing (warning colour); header shows coverage per type; a toggle "只看有缺失 / Gaps only". No `exceptions` declared: says how to declare them.
- [ ] **Step 5: Hot pages:** pages by count, expand → states with their scenarios (click → that scenario's first step on that page), pain count per page.
- [ ] **Step 6: Check in the browser:** all four sub-pages, zh/en, light/dark, desktop and a narrow window (tables scroll sideways, nothing overlaps), copy result pasted into the report, the tab bar measured in English. `node --test tests/scenarios.test.mjs` passes.
- [ ] **Step 7:** Commit.

### Task 7: "Appears in N scenarios" in the Pages inspector (platform)

**Files:**
- Modify: `devmode-platform/js/panels.js` (`PageInspect`), `js/i18n.js`, `devmode.css` if needed

**Interfaces:**
- Consumes: `DM.pageHeat` or `DM.stepState` over `window.DM_SCENARIOS` (newest data).

- [ ] **Step 1:** In `PageInspect`, when `DM.scenariosOn()`, a section "出现在 N 个场景 / In N scenarios" listing the scenarios that show this page, those with the current state first; each opens `DM.stepLink(sc, first step on this page and state)`. None → the section says the page is in no scenario. An app without scenarios: no section.
- [ ] **Step 2: Check in the browser** (a page in many scenarios, one in none, a sheet page). Commit.

### Task 8: Push and check live (both repos — owner's yes for each)

- [ ] **Step 1:** Final whole-branch review first (subagent-driven-development's final review), fixes, re-review.
- [ ] **Step 2:** Ask the owner, then push Perasure `insights` (`git push origin insights`). It must go first: the live platform reads the data from it.
- [ ] **Step 3:** Ask the owner, then merge `insights-view` into platform `main` (`--no-ff`), run the tests, push.
- [ ] **Step 4:** Check live: https://samge.studio/devmode/?app=perasure#v=insights with the branch menu on `insights`: four sub-pages load, a row opens its step, no console errors; PeraSure `main` and CashSaya show no Insights tab.
