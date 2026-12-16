# Dev Mode scenario map — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Scenarios view in PeraSure Dev Mode that lays out every way into every page as UX scenarios with live, non-clickable previews, linked to iterations, kept complete by a check script, with the 12-12 → 12-16 backlog recorded as one catch-up iteration.

**Architecture:** Data and the check live in the app repo (`Perasure`, branch `insights`): `devmode/data/scenarios.js` plus `tools/check-scenarios.mjs`. The view lives in the platform repo (`devmode-platform`, branch `main`): pure layout and lookup logic in `js/scenarios.js` (tested in Node), the React view and list in `js/scenarioview.js`. Frames reuse the canvas's way of opening a page state (`DM_PAGES.url` + `DM.screenSrc`, then run the state's `js` once the app is up).

**Tech Stack:** Plain browser JS (React 18 via `h`, no build), Node 18+ built-ins only (`node:test`, `node:vm`, `node:assert`), Python 3 for the existing tools.

**Spec:** `Perasure/docs/superpowers/specs/2026-12-16-devmode-scenarios-design.md`

## Global Constraints

- Steps only reference pages and states that exist in `devmode/data/pages.js` (`page` = page id, `state` = the state's `en` name, omitted = default state). Need a new state → add it to `pages.js` first.
- Every text in data is `{ zh, en }`; every text in the platform UI goes in `js/i18n.js` (both languages). Light and dark themes both work.
- The platform UI never uses PeraSure tokens or styles; it uses `devmode.css`'s own variables.
- An app without `devmode/data/scenarios.js` (CashSaya) loads without error and shows no Scenarios tab.
- Frames: live (current code), `pointer-events: none`, loaded only when in view, at most 3 loading at once.
- The view always uses the newest `scenarios.js` and the newest code; the version menu only picks which iteration the "changed" marks read.
- "Changed" mark on a step = some change in the chosen iteration lists this scenario in `scenarios` AND has the step's page in `pages`.
- Notes have two kinds only: `question` (待决定) and `dev` (给开发). `pages.js` `handoff` stays where it is.
- Coverage: every one of the page states (117 on `insights` today) appears in a scenario or in `unreachable` with a reason; every real way into a page that the app code has (`APP.go`, `APP.open`, `APP.swap`, tab changes, `APP.home`) is drawn as a step.
- Backlog: ONE catch-up iteration `v1-20261216-n1`, one snapshot from today's code; 12-11's iteration and snapshot untouched.
- No push without the owner's yes, asked separately for each repo. `Perasure` changes stay on `insights`; never commit the foreign `.ps-hero__body` change in `shared/ps-ui/ps-ui.css` (stage files by path, never `git add -A`).
- `Perasure` commits: run `python3 tools/stamp.py` first; message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A step whose page has `js` (a sheet, a page opened with params) — the frame must run that script after the app is up, exactly as the canvas does, or the preview shows the wrong screen.
2. Scrolling a long scenario fast — frames that left the view must not keep the load queue full; the visible ones load first.
3. A scenario whose `from` makes a cycle or points forward — layout must not loop forever; the check script rejects it.
4. The app language is EN and a text has only `zh` (or the reverse) — show the one that exists, as `DM.tx` does, never `undefined`.
5. Switching app to CashSaya after looking at a scenario — no stale `DM_SCENARIOS` from PeraSure (data is loaded per app on page load; the tab must hide).

---

### Task 1: The entry check (`Perasure/tools/check-scenarios.mjs`)

**Files:**
- Create: `Perasure/tools/check-scenarios.mjs`
- Create: `Perasure/tools/check-scenarios.test.mjs`
- Create: `Perasure/devmode/data/scenarios.js` (skeleton: `window.DM_SCENARIOS = { groups: [], scenarios: [], unreachable: [] };` with the format comment from the spec at the top)

**Interfaces:**
- Produces: `export function check({ pages, scenarios, iterations }, { partial = false } = {}) → { errors: string[], covered: number, total: number }`; `export function loadData(root) → { pages, scenarios, iterations }` (runs the three data files in `node:vm` with `window = {}` and `document = { querySelector: () => null }`). CLI: `node tools/check-scenarios.mjs [--partial]` prints errors one per line and exits 1, or prints `Scenarios: <covered> of <total> page states covered, every reference fine.` and exits 0. `--partial` skips the coverage rule only (used while content is being written).

- [ ] **Step 1: Write the failing tests** in `check-scenarios.test.mjs` with `node:test`, on small fixtures built in the test (2 pages, one with 2 states):
  - `passes when every state is covered` → `errors.length === 0`, `covered === total === 3`.
  - `reports an unknown page` → an error containing the step id and `unknown page`.
  - `reports an unknown state name` → error contains the state name.
  - `reports a from that points nowhere` and `reports a from cycle` (a→b→a).
  - `reports an uncovered state` (and not with `partial: true`).
  - `accepts a state listed in unreachable`.
  - `reports an iteration change naming an unknown scenario`.
  - `rejects a step with no action unless it is the first`.
- [ ] **Step 2:** Run `node --test tools/check-scenarios.test.mjs` — expect failures (module missing).
- [ ] **Step 3:** Implement `check` and `loadData`, and the CLI (run only when `import.meta.url` is the entry). Page states: page with no `states` = one state (index 0); with `states` = `states.length`, the first being the default (a step with no `state` means index 0).
- [ ] **Step 4:** Run the tests — expect all pass; run `node tools/check-scenarios.mjs --partial` on the real repo — expect exit 0.
- [ ] **Step 5:** `python3 tools/stamp.py`, then commit the three files by path: `Dev Mode scenarios: the data file and its check`.

### Task 2: Scenario logic in the platform (`devmode-platform/js/scenarios.js`)

**Files:**
- Create: `devmode-platform/js/scenarios.js`
- Create: `devmode-platform/tests/scenarios.test.mjs`

**Interfaces:**
- Consumes: data shape of Task 1.
- Produces (attached to `window.DM`):
  - `DM.scenarioRows(sc) → [{ from: stepId | null, steps: Step[] }]` — the first row is the main path (each step's `from` is the step before it, or omitted); every branch (a second or later step with the same `from`) starts a new row whose `from` is that step id, continuing while each next step follows the previous one. Cycles and unknown `from` are dropped, never looped.
  - `DM.stepState(step, pages) → { page, idx } | null` — `pages` is `DM_PAGES`; `idx` is the index of the state whose `en` equals `step.state` (0 when absent), `null` when not found.
  - `DM.stepChange(scId, step, iteration) → change | null` — the first change of `iteration` whose `scenarios` includes `scId` and whose `pages` includes `step.page`.
  - `DM.scenariosOn() → boolean` — `!!(window.DM_SCENARIOS && window.DM_SCENARIOS.scenarios.length)`.

- [ ] **Step 1: Write the failing tests** (`node:test`, load the file in `node:vm` with `window = { DM: {} }`): `main path keeps order`, `a branch starts its own row from the shared step`, `a from cycle does not hang` (finishes, returns rows), `stepState finds a state by en name`, `stepState returns null for a missing state`, `stepChange needs both the scenario and the page`, `scenariosOn is false without data`.
- [ ] **Step 2:** Run `node --test tests/` — expect failures.
- [ ] **Step 3:** Implement the four functions in an IIFE like the other `js/*.js` files.
- [ ] **Step 4:** Run `node --test tests/` — expect pass.
- [ ] **Step 5:** Commit: `Scenarios: layout and lookups (tested)`.

### Task 3: The Scenarios view (platform)

**Files:**
- Create: `devmode-platform/js/scenarioview.js` (`DM.ScenarioList`, `DM.ScenarioView`, the lazy frame)
- Modify: `devmode-platform/index.html` (data list adds `devmode/data/scenarios.js`, allowed to fail like `status`/`iterations`; `js` list adds `scenarios`, `scenarioview` before `app`; raise `STAMP`)
- Modify: `devmode-platform/js/sidebar.js:124-127` (tab `scenarios` after `components`, only when `DM.scenariosOn()`; list → `DM.ScenarioList`)
- Modify: `devmode-platform/js/app.js` (view `scenarios`: center = `DM.ScenarioView`, crumbs, hash keys `sc` (scenario id); clicking a frame calls `setH({ v: 'pages', p: id, s: idx || null, sel: null, c: null, cs: null, tab: null })`)
- Modify: `devmode-platform/js/i18n.js` (both languages: `nav.scenarios`, `sc.who`, `sc.goal`, `sc.question`, `sc.dev`, `sc.changed`, `sc.none`, `sc.missing` — a step whose page/state no longer exists)
- Modify: `devmode-platform/devmode.css` (the view; platform variables only)

**Interfaces:**
- Consumes: Task 2's four functions; `DM_PAGES.url(page, state, DM.root())`, `DM_PAGES.js(page, state)`, `DM.screenSrc(src, true, prefs)`, `DM.screenOf(dev, fit)`; the canvas's ready test (`I.ready(win)` and `win.APP && win.APP.S`) and its "wait for the opening screen, then `win.eval(js)`" sequence (`js/canvas.js:418-440`) — copy it into a shared `DM.runPageScript(win, js, done)` in `js/canvas.js` and use it from both places.
- Produces: `DM.ScenarioView({ id, iteration, onPage(pageId, idx) })`, `DM.ScenarioList({ value, onPick(id) })`.

- [ ] **Step 1:** Extract `DM.runPageScript` from `canvas.js` `onLoad` without changing its behaviour; open a page with a sheet (`bill`) and one with params in the canvas — it must look the same as before.
- [ ] **Step 2:** Build the list (groups → scenarios) and the view: header (title, who, goal), rows from `DM.scenarioRows` (a branch row starts under its `from` step), each step = frame + caption (`page name · state name`, changed chip with the iteration label and change title in its tooltip) + notes (two colours: question / dev) + the arrow's `action` before it. Every data text goes through `DM.tx` (shows whichever of zh / en exists).
- [ ] **Step 3:** The frame: an `IntersectionObserver` per step; a queue allowing 3 loading at once; a frame that leaves the view by more than one screen height while still loading is dropped from the queue; the iframe sits at the chosen device's size, scaled down, with `pointer-events: none` and a transparent button over it that calls `onPage`.
- [ ] **Step 4: Verify locally.** Serve both repos the way samge.studio lays them out: in the scratchpad make `site/devmode → devmode-platform` and `site/perasure/playground → Perasure` (symlinks), run `python3 -m http.server 8740` there, open `http://127.0.0.1:8740/devmode/?app=perasure#v=scenarios` with a throw-away two-scenario `scenarios.js` (not committed). Check: frames show the right screens (including a sheet step), no console errors, only ~3 iframes load at once while scrolling, click opens the page state, EN/中 and dark theme, `?app=cashsaya` shows no tab.
- [ ] **Step 5:** `node --test tests/`, then commit: `Scenarios view: live previews by UX scenario`.

### Task 4: Iterations ↔ scenarios (platform)

**Files:**
- Modify: `devmode-platform/js/views.js` (`DM.IterView`: under each change, chips for its `scenarios`, each opening `v=scenarios&sc=<id>`)
- Modify: `devmode-platform/js/scenarioview.js` (changed chips use `DM.stepChange(sc.id, step, DM.iteration(ver) || DM.latest())`)
- Modify: `devmode-platform/README.md` ("How an app plugs in": `data/scenarios.js`, its format, `changes[].scenarios`)

- [ ] **Step 1:** Add a test to `tests/scenarios.test.mjs`: `stepChange ignores home when the change lists home but not this scenario` → `null`; run `node --test tests/` — it passes only if Task 2's rule holds.
- [ ] **Step 2:** Implement the chips and marks; check locally (Task 3's server) with a throw-away change that names a scenario.
- [ ] **Step 3:** `node --test tests/`; commit: `Iterations link to scenarios; changed marks on steps`.

### Task 5: Scenario content — start, apply, home and loans (Perasure)

**Files:**
- Modify: `Perasure/devmode/data/scenarios.js`
- Modify (only if a reachable state is missing): `Perasure/devmode/data/pages.js`

- [ ] **Step 1:** List every way in, from the code: `git grep -n "APP\.\(go\|open\|swap\|home\)\|APP\.tabs" -- prototypes/app` → for each target page, every source page and the control that leads there (its visible label). Keep the list in the task's scratch notes, not the repo.
- [ ] **Step 2:** Write groups and scenarios for: Start & log in, the application (new user → Express / Plus / Bills only, Skip), Home states, Withdraw / loans, Repay / overdue. Steps use the button's own label in `action`. Notes: every `FOR DEVELOPERS` comment and every handoff rule that is about that step → `dev`; open questions from the spec's list → `question`.
- [ ] **Step 3:** `node tools/check-scenarios.mjs --partial` → exit 0.
- [ ] **Step 4:** Commit by path: `Scenarios: start, apply, home, loans`.

### Task 6: Scenario content — Bills, Plus, account, help; full coverage (Perasure)

**Files:** as Task 5.

- [ ] **Step 1:** Same method for Bills (Express pitch, Plus, Bills only), Plus upload (all 6 ways in, sent back), Account, Inbox, Help, Documents; open questions here include: Express user with `plus: 'none'` — Upload a bill from the Plus pitch goes to `bill-upload`, should it go to `plus-upload`?; does a bill need to be from a set period?; demo hides Next payment and coupons when bills are sent back (demo only).
- [ ] **Step 2:** Put every state no user can reach (Tune-only simulations, `missing`) in `unreachable` with a reason.
- [ ] **Step 3:** `node tools/check-scenarios.mjs` (no flag) → `117 of 117` (or the current total), exit 0.
- [ ] **Step 4:** Look at it in the local Dev Mode (Task 3's server) end to end: every group, a few frames per scenario, no `sc.missing` steps.
- [ ] **Step 5:** Commit by path: `Scenarios: bills, Plus, account, help — every page state covered`.

### Task 7: The catch-up iteration and the rules (Perasure)

**Files:**
- Modify: `Perasure/devmode/data/iterations.js` (new top entry `v1-20261216-n1`, label `v1 · 2026-12-16 · 无 Jira 单号`)
- Modify: `Perasure/devmode/data/status.js`
- Create: `Perasure/devmode/snapshots/v1-20261216-n1/` (by `tools/devmode-snapshot.py`)
- Modify: `Perasure/AGENTS.md` ("Checking before you push": `node tools/check-scenarios.mjs` must pass; tools row), `Perasure/docs/agents/devmode.md` (scenarios: data, rules, the check), `Perasure/devmode/README.md`, `Perasure/docs/agents/layout.md` (the two new tools files), `Perasure/.claude/skills/perasure-iteration-log/SKILL.md` (a new page state goes into a scenario; each change lists `scenarios`)

- [ ] **Step 1:** From `git log --since=2026-12-12` group the 12-12 → 12-16 commits into changes by requirement (at least: Plus bills sent back; Plus bills page as a checklist; Upload a bill error under the field; Bills Express Plus card and comparison; Bill sent as Order submit; empty states; scrims lock the page; Tune opens on Pages; 4 px spacing). Each change: `type`, `action`, `pages`, `components`, `scenarios`, `title`/`detail` `{ zh, en }` with before → after from the code. Title and summary per the iteration-log skill.
- [ ] **Step 2:** `status.js`: every page and component those changes touch → `{ status: 'changed', since: 'v1-20261216-n1' }`.
- [ ] **Step 3:** Update the docs and the skill listed above; `python3 tools/check-agent-docs.py` → all links fine.
- [ ] **Step 4:** `node tools/check-scenarios.mjs`, `python3 tools/check-spacing.py`, `node --test tools/check-scenarios.test.mjs` → all pass.
- [ ] **Step 5:** `python3 tools/stamp.py`, then `python3 tools/devmode-snapshot.py v1-20261216-n1` (after the code is final).
- [ ] **Step 6:** Commit by path (never the `ps-ui.css` hero change): `Dev Mode: catch-up iteration 12-12 → 12-16, scenarios in the rules`.

### Task 8: Push and check live (both repos — owner's yes for each)

- [ ] **Step 1:** Ask the owner: push `devmode-platform` `main`? (live for every app at once). On yes: `git push origin main`.
- [ ] **Step 2:** Ask the owner: push `Perasure` `insights`? On yes: `git push origin insights`.
- [ ] **Step 3:** On samge.studio Dev Mode, branch menu → `insights`: Scenarios tab, a few scenarios, frames live, click to page, iteration `v1-20261216-n1` shows its scenarios; no console errors. A minute after the push: `git ls-remote --tags origin devmode-v1-20261216-n1` lists the tag (made by the workflow).
- [ ] **Step 4:** Give the owner the link `https://samge.studio/devmode/?app=perasure#v=scenarios`.
