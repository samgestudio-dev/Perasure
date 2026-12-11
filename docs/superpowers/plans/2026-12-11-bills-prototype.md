# Bills（账单管理）与三种产品模式 · 原型实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `prototypes/app` 里做出可点击的三种模式（Express / Plus / Bills only）、onboarding 选择页、Bills tab（照 Apple Calendar 的月历 + 当天列表）、上传与审核、升级入口、快速还款，以及两版导航（A：4 tab / B：3 tab），全部可用 Tune 切换。

**Architecture:** 账单的规则和样例数据放在一个纯数据文件 `prototypes/app/bills-data.js`（`window.BD`，和 `RC` 一样只在函数里读 `CS` / `PS`，可单独用 node 测）。新 UI 件先进 `shared/ps-ui/bills.js` + `ps-ui.css` + gallery 的 `bills` 分组（components first），页面在 `prototypes/app/screens-bills.js`，模式相关的改动落到现有 `screens-*.js`。默认 Tune 值让现有 app 和 first-application 演示完全不变。

**Tech Stack:** React 18（`h = React.createElement`，无 JSX）、Motion 14（`PS.m`）、仓库自带 `vendor/` 库、tokens CSS 变量（rem）、`node --test` 测数据规则。

**Spec:** `docs/superpowers/specs/2026-12-11-bills-planner-design.md`（以它为准；Mobbin 参考：`docs/superpowers/specs/2026-12-11-bills-planner-mobbin.md`）

## Global Constraints

- 名字（owner 已定）：**Express**、**Plus**、tab **Bills**、选择页文字链接 **Only track my bills**、身份标签 **Plus**。
- Tab 顺序：版本 A Express / Plus = Home · Payment · Bills · Account；Bills only = Home · Bills · Account；版本 B 所有模式 = Home · Bills · Account。
- 日历**直接照 Apple Calendar**（iPhone 自带「日历」App 的月视图和「月视图 + 当天列表」模式），以 iPhone 实机为准；不同处只有：圆点用平台颜色、PeraSure 也只是一个圆点、可看月份从最早一期到最后一期。不套 UI UX Pro Max 规则。
- 审核时长文案：**usually within 2–12 hours**；Express 卡片：**Money in about 15 minutes**。
- 上传的账单审核通过后才进日历；手填马上进日历、标 **Added by you**、不算升级材料；工资单和银行流水不进日历，放 **Documents**。
- 只升不降；唯一例外：Plus 申请人账单被退回时可 **Skip** 变成 Express，沿用已填资料。
- 快速还款：从 Bills 点 Pay → 跳 Payment tab，默认只勾第一期；点第 k 期勾 1…k 期；还款券只在已勾期次上自动分配（`RC.assign`），不用 `RC.defaultSelection` 多勾。PeraSure 借款不能手动标记已付。
- 每个平台单独一条提醒，3 天前 / 1 天前 / 当天，默认全开；不和 PeraSure 还款提醒合并。
- 一套数字：PeraSure 金额和日期只来自 `coupons-data.js`（`CS.current`）；外部账单只来自 `bills-data.js`；屏幕上不写死金额。App 里的今天是 **Nov 12, 2026**。
- Components first：新件进 `shared/ps-ui/bills.js`（或通用件进对应文件），每个状态一个 prop + gallery 条目，同一提交；页面 CSS 不碰组件类名。
- 尺寸 rem（`PS.rem/PS.y/PS.px`），颜色只用 token；没有 token 的值进 `ps-ui.css` `:root` 的 `--ps-*` 并写注释。
- 文案按 `perasure-tone-of-voice`（sentence case、不用 quick/easy/just/simply、不承诺审批或时效、难过时不推销）。
- 图标：Bills tab 暂用现有 `calendar.svg` 复制为 `nav-bills.svg`（owner：后续单独设计替换）；其他图标用 `shared/ps-ui/assets/icons` 现有的。
- 新 `shared/ps-ui/*.js` 要加进 `shared/stage.html`、`prototypes/app/index.html`、`prototypes/first-application/index.html`。
- 默认值不改变现有行为：`mode` 默认 `express`、`nav` 默认 `a`、`bills` 默认 `some`；`?mode=choose` 才出现选择页。

## Review Focus

1. **从 Bills 跳 Payment 时勾选数被 `RC.defaultSelection` 覆盖**：用户点第 2 期 Pay，Payment 必须正好勾 2 期、券只在这 2 期上 → Task 7 的手动检查步骤逐项核对，并在 Task 1 测 `BD.ticksFor`。
2. **切 Tune / 切模式后 `S.tab` 停在不存在的 tab**（Bills only 没有 Payment，版本 B 没有 Payment）→ Task 2：`S.tab` 不在 `BD.tabs()` 里时回到 `home`。
3. **跨月和月末日期**：每月 31 号的手填账单、1 月翻年、Apple 式切月越过可看范围 → Task 1 测 `BD.expand` 的月末裁剪（Jan 31 → Feb 28）和 `BD.range` 跨年。
4. **金额缺项被当成 0**：信用卡没有最低还款、未来月份没有账单金额时，汇总不能把未知算成 0 → Task 1 测 `BD.summary` 只加有金额的期次，`minimum` 缺省为 `null`。
5. **Undo / Skip 后状态没回滚**：标记已付后 Undo、Plus 被退回点 Skip 后，首页、Bills 汇总、日历圆点都要回到对应状态 → Task 5、Task 9 的手动检查步骤。

---

## 文件结构

| 文件 | 作用 |
|---|---|
| Create `prototypes/app/bills-data.js` | `window.BD`：样例账单、日期展开、当天列表、圆点、月汇总、可看范围、状态文案、tab 列表、快速还款勾选数、手填账单展开 |
| Create `tools/tests/bills-data.test.mjs` | `BD` 的单元测试 |
| Create `shared/ps-ui/bills.js` | `PS.BillsCalendar`、`PS.BillRow`、`PS.BillsSummary`、`PS.BillsPromo`、`PS.ProductChoice`、`PS.ReviewSteps`、`PS.PlusBadge`、`PS.Switch` |
| Modify `shared/ps-ui/ps-ui.css` | 上面组件的样式 + `--ps-bill-dot-*` |
| Modify `shared/ps-ui/layout.js:250-262` | `PS.Toasts` 支持 `t.action {label, onClick}`（Undo） |
| Modify `shared/gallery-app.js` | 新分组 `bills`；`shared/gallery.js:85-91` Navigator 加 4 tab 状态 |
| Create `shared/ps-ui/assets/icons/nav-bills.svg` | 复制 `calendar.svg` |
| Create `prototypes/app/screens-bills.js` | `APP.tabs.bills`、`choose`、`bill-add`、`bill-manual`、`bill-upload`、`plus-upload`、`paid-bills`、`documents` 屏；`bill` 详情 sheet |
| Modify `prototypes/app/index.html` | Tune 新分组 + 脚本 |
| Modify `prototypes/app/app.js` | `S` 新字段：`mode`、`plus`、`added`、`paid`、`pending`、`payTicks`、`path` |
| Modify `prototypes/app/screens-home.js` | `PS.Navigator` tabs 来自 `BD.tabs`；各模式首页卡片 |
| Modify `prototypes/app/screens-pay.js` | 抽出 `APP.RepayList`；读 `S.payTicks` |
| Modify `prototypes/app/screens-auth.js` | 注册后进 `choose`；深链接受 `bills` |
| Modify `prototypes/app/screens-kyc.js` | Plus / Bills only 提交前插 `plus-upload` |
| Modify `prototypes/app/screens-account.js` | Plus 标签、升级入口、Documents 入口、Inbox 消息、额度页入口 |
| Modify `prototypes/first-application/index.html` | 加载新脚本 |
| Modify docs | `prototypes/app/README.md`、`docs/agents/app.md`、`docs/agents/layout.md`、`AGENTS.md` 文件索引、`shared/README.md` 文件表 |

### 数据形状（Task 1 定义，后面所有任务用）

```js
// Series：一笔账单（一张信用卡 / 一笔分期 / 一项水电费 / PeraSure 借款）
{ id:'gloan', platform:'GLoan', kind:'card'|'loan'|'utility'|'perasure', source:'upload'|'manual'|'perasure',
  dot:1..5 | 'brand', periods:[{ n:4, of:6, dueISO:'2026-11-08', amount:2100, minimum:null|850, paid:false|'full'|'min'|number }] }
// Occ：展开后的一期
{ id:'gloan-4', seriesId:'gloan', platform, kind, source, dot, n, of, dueISO, amount, minimum, paid, pinned:false }
```

样例（`BD.sample()`，金额为 PHP；今天 2026-11-12）：

| id | platform | kind | source | dot | 期次 |
|---|---|---|---|---|---|
| `bpi` | BPI Visa | card | upload | 1 | 2026-10-25 ₱6,900 / 最低 ₱700 已付 `'full'`；2026-11-25 ₱8,200 / 最低 ₱850 未付（`of:null`，信用卡不写第几期） |
| `gloan` | GLoan | loan | upload | 2 | 6 期 × ₱2,100，每月 8 号，2026-08-08 起；1–3 期已付 `'full'`，第 4 期 2026-11-08 未付（逾期 4 天） |
| `spay` | SPayLater | loan | upload | 3 | 4 期 × ₱1,240，每月 15 号，2026-10-15 起；第 1 期已付 |
| `meralco` | Meralco | utility | manual | 4 | ₱2,450，每月 20 号，2026-11-20、12-20、2027-01-20（`of:null`） |

PeraSure：`BD.perasure(CS.current)` 把 `CS.current.dues` 变成一笔 `kind:'perasure'`、`dot:'brand'`、`source:'perasure'` 的 Series（`dueISO` 由 `due` 文本解析，`amount` = `due.amount + due.penalty`，`paid:false`）；`CS.current` 为 null 时返回 null。

---

### Task 1: 账单数据规则 `BD`

**Files:**
- Create: `prototypes/app/bills-data.js`
- Test: `tools/tests/bills-data.test.mjs`

**Interfaces:**
- Produces（`window.BD`，全部纯函数，`CS` 只在 `perasure()` / `TODAY` 里读）：
  - `BD.TODAY: string` — `'2026-11-12'`
  - `BD.sample(): Series[]` — 上表
  - `BD.perasure(current: object|null): Series|null`
  - `BD.occurrences(series: Series[], paid?: {[occId]: false|'full'|'min'|number}): Occ[]` — 按 `dueISO` 升序；`paid` 覆盖期次自带的 `paid`；PeraSure 的期次 `pinned:true`
  - `BD.onDay(occs: Occ[], iso: string): Occ[]` — 当天的期次，PeraSure 在最前
  - `BD.marks(occs: Occ[], y: number, m: number): {[day: number]: Array<number|'brand'>}` — m 从 0 起；每天按平台去重，最多 3 个，PeraSure 在最前
  - `BD.summary(occs: Occ[], y: number, m: number, today?: string): {due:number, paid:number, left:number, overdue:number}` — `due` = 当月所有有金额的期次之和；已付按 `'full'`→amount、`'min'`→minimum、数字→该数计入 `paid`；`left = due - paid`；`overdue` = 当月及以前未付且 `dueISO < today` 的笔数
  - `BD.range(occs: Occ[]): {min:{y,m}, max:{y,m}}|null`
  - `BD.byPlatform(occs: Occ[], y: number, m: number): Array<{platform, dot, due, paid}>` — 当月按平台汇总，按 `due` 从大到小
  - `BD.status(occ: Occ, today?: string): {key:'paid'|'overdue'|'today'|'soon'|'later', label:string}` — `'Paid'` / `'Overdue · N days'` / `'Due today'` / `'Due in N days'`（1–7 天，1 天写 `'Due tomorrow'`）/ `later` 的 label 为 `'Due ' + 'Nov 25'`
  - `BD.nextPeraSure(occs: Occ[]): Occ|null` — 最早未付的 PeraSure 期次
  - `BD.ticksFor(occ: Occ, occs: Occ[]): number` — 这一期是同一 Series 里第几个未付期次（1 起）
  - `BD.tabs(mode: 'express'|'plus'|'bills'|'choose', nav: 'a'|'b'): Array<{id,label,icon}>`
  - `BD.expand(form: {platform, kind, amount, minimum?, dueISO, count?}): Series` — `source:'manual'`；`loan` 生成 `count` 期（每月同一天，月末裁剪）；`card` 生成 1 期；`utility` 生成 3 个月；`dot` 取 1–5 里未被样例占用的下一个（样例占 1–4 → 5）

- [ ] **Step 1: 写失败的测试** `tools/tests/bills-data.test.mjs`（照 `repay-coupons.test.mjs` 用 `load()` 和 `plain()`）：

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';
const plain = (x) => JSON.parse(JSON.stringify(x));
const files = ['prototypes/app/coupons-data.js', 'prototypes/app/bills-data.js'];

test('sample occurrences are sorted and GLoan period 4 is 4 days overdue', () => {
  const { BD } = load(files, { loan: 'active' });
  const occ = BD.occurrences(BD.sample());
  assert.deepEqual(occ.map(o => o.dueISO), [...occ.map(o => o.dueISO)].sort());
  const g4 = occ.find(o => o.id === 'gloan-4');
  assert.deepEqual(plain(BD.status(g4)), { key: 'overdue', label: 'Overdue · 4 days' });
  assert.deepEqual(plain(BD.status(occ.find(o => o.id === 'spay-2'))), { key: 'soon', label: 'Due in 3 days' });
});

test('PeraSure series comes from CS.current and sits first on its day', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const ps = BD.perasure(CS.current);
  assert.equal(ps.periods.length, CS.current.dues.length);
  const occ = BD.occurrences([...BD.sample(), ps]);
  const day = BD.onDay(occ, occ.find(o => o.kind === 'perasure').dueISO);
  assert.equal(day[0].kind, 'perasure');
  assert.equal(BD.perasure(null), null);
});

test('November summary counts known amounts only, includes PeraSure, counts one overdue', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const ps = BD.perasure(CS.current);
  const occ = BD.occurrences([...BD.sample(), ps]);
  const psNov = ps.periods.filter(p => p.dueISO.startsWith('2026-11')).reduce((a, p) => a + p.amount, 0);
  const s = plain(BD.summary(occ, 2026, 10));
  assert.equal(s.due, 8200 + 2100 + 1240 + 2450 + psNov);
  assert.equal(s.paid, 0);
  assert.equal(s.overdue, 1);
});

test('marking paid moves money from left to paid; minimum counts the minimum', () => {
  const { BD } = load(files, { loan: 'none' });
  const occ = BD.occurrences(BD.sample(), { 'bpi-2': 'min', 'gloan-4': 'full' });
  const s = plain(BD.summary(occ, 2026, 10));
  assert.equal(s.paid, 850 + 2100);
  assert.equal(s.left, s.due - 850 - 2100);
  assert.equal(s.overdue, 0);
});

test('marks: one dot per platform, max 3, PeraSure first', () => {
  const { BD } = load(files, { loan: 'none' });
  const occ = BD.occurrences(BD.sample());
  const mk = plain(BD.marks(occ, 2026, 10));
  assert.deepEqual(mk[8], [2]); assert.deepEqual(mk[25], [1]); assert.equal(mk[12], undefined);
});

test('byPlatform sorts November totals by amount', () => {
  const { BD } = load(files, { loan: 'none' });
  const rows = plain(BD.byPlatform(BD.occurrences(BD.sample()), 2026, 10));
  assert.deepEqual(rows.map(r => [r.platform, r.due]), [['BPI Visa', 8200], ['Meralco', 2450], ['GLoan', 2100], ['SPayLater', 1240]]);
});

test('range spans Aug 2026 to Jan 2027', () => {
  const { BD } = load(files, { loan: 'none' });
  assert.deepEqual(plain(BD.range(BD.occurrences(BD.sample()))), { min: { y: 2026, m: 7 }, max: { y: 2027, m: 0 } });
  assert.equal(BD.range([]), null);
});

test('ticksFor counts unpaid periods up to this one', () => {
  const { BD, CS } = load(files, { loan: 'active' });
  const occ = BD.occurrences([BD.perasure(CS.current)]);
  const ps = occ.filter(o => o.kind === 'perasure');
  assert.equal(BD.ticksFor(ps[0], occ), 1);
  assert.equal(BD.ticksFor(ps[2], occ), 3);
  assert.equal(BD.nextPeraSure(occ).id, ps[0].id);
});

test('tabs per mode and nav version', () => {
  const { BD } = load(files, {});
  const ids = (m, n) => BD.tabs(m, n).map(t => t.id);
  assert.deepEqual(ids('express', 'a'), ['home', 'payment', 'bills', 'account']);
  assert.deepEqual(ids('plus', 'a'), ['home', 'payment', 'bills', 'account']);
  assert.deepEqual(ids('bills', 'a'), ['home', 'bills', 'account']);
  assert.deepEqual(ids('express', 'b'), ['home', 'bills', 'account']);
  assert.equal(BD.tabs('express', 'a')[2].label, 'Bills');
  assert.equal(BD.tabs('express', 'a')[2].icon, 'nav-bills');
});

test('expand: instalments keep the day, clip month ends; utility makes 3 months', () => {
  const { BD } = load(files, {});
  const s = BD.expand({ platform: 'Atome', kind: 'loan', amount: 990, dueISO: '2027-01-31', count: 3 });
  assert.deepEqual(s.periods.map(p => p.dueISO), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.equal(s.source, 'manual'); assert.equal(s.dot, 5);
  assert.equal(BD.expand({ platform: 'PLDT', kind: 'utility', amount: 1699, dueISO: '2026-12-05' }).periods.length, 3);
  assert.equal(BD.expand({ platform: 'BDO', kind: 'card', amount: 5000, dueISO: '2026-12-01' }).periods[0].minimum, null);
});
```

- [ ] **Step 2: 运行，确认失败**

Run: `node --test tools/tests/bills-data.test.mjs`
Expected: FAIL（`prototypes/app/bills-data.js` 不存在 / `BD` 未定义）

- [ ] **Step 3: 实现 `prototypes/app/bills-data.js`**：IIFE，`window.BD = {…}`，结构照 `repay-coupons-data.js`（顶部注释写来源 spec 和「owner 规则」），日期一律用 `'YYYY-MM-DD'` 字符串和 `Date.UTC` 计算，避免时区。`perasure()` 用 `CS.current.dues[i]` 的 `due`（'November 17, 2026'）解析成 ISO。

- [ ] **Step 4: 运行，确认通过**

Run: `node --test tools/tests/`
Expected: 全部 PASS（含原有 `loan-penalty`、`repay-coupons`）

- [ ] **Step 5: Commit**

```bash
git add prototypes/app/bills-data.js tools/tests/bills-data.test.mjs
git commit -m "app: bills data rules (BD) with tests"
```

---

### Task 2: Tune、模式和导航

**Files:**
- Modify: `prototypes/app/index.html:16-44`（Tune）、`:80-92`（脚本）
- Modify: `prototypes/app/app.js:13-21`（`S`）
- Modify: `prototypes/app/screens-home.js:9-15`（Navigator）
- Modify: `prototypes/app/screens-auth.js:13`（深链）
- Modify: `shared/gallery.js:85-91`（Navigator 4 tab 状态）、`prototypes/app/app.css:3-4`（如有 3 tab 假设）
- Create: `shared/ps-ui/assets/icons/nav-bills.svg`（`cp calendar.svg nav-bills.svg`）
- Create: `prototypes/app/screens-bills.js`（此任务只放 `APP.tabs.bills` 占位：`PS.Screen` + 标题 Bills）
- Modify: `prototypes/first-application/index.html`、`shared/stage.html`（加载 `bills-data.js`；`screens-bills.js` 只加到两个 app 页）

**Interfaces:**
- Consumes: `BD.tabs(mode, nav)`
- Produces:
  - Tune 新分组 `{ heading:'Bills' }`，键：`mode`（`[['express','Express'],['plus','Plus'],['bills','Bills only'],['choose','Not chosen yet (shows the choice page)']]`，def `'express'`）、`plus`（`[['none','—'],['review','Bills in review'],['approved','Approved'],['rejected','Sent back']]`，def `'none'`）、`bills`（`[['some','Sample bills'],['none','No bills'],['review','Sample + 2 in review']]`，def `'some'`）、`nav`（`[['a','A · 4 tabs'],['b','B · 3 tabs']]`，def `'a'`）
  - `S.mode`（初值 `T.mode`）、`S.plus`（初值 `T.plus`）、`S.added: Series[]`、`S.paid: {}`、`S.pending: Array<{id, kind, files:number}>`（`T.bills==='review'` 时 2 条）、`S.payTicks: number|null`、`S.path: 'express'|'plus'|null`
  - `APP.modeTabs(): tabs` = `BD.tabs(S.mode === 'choose' ? 'express' : S.mode, T.nav)`；Navigator 用它；`S.tab` 不在其中时 `APP.set({tab:'home'})`

- [ ] **Step 1: 加 Tune 分组、`S` 字段、脚本**（`bills-data.js` 在 `coupons-data.js` 之后；`screens-bills.js` 在 `screens-home.js` 之后）。
- [ ] **Step 2: Navigator 改用 `APP.modeTabs()`**，加回落 home；深链接受 `'bills'`。
- [ ] **Step 3: gallery Navigator 加一个 4 tab 状态**（Home · Payment · Bills · Account）。
- [ ] **Step 4: 验证**：用 `.claude/launch.json` 起 `python3 tools/dev-server.py --port 9000`（没有就新建配置 `playground`），打开 `/prototypes/app/` 和 `?mode=bills`、`?nav=b`、`?mode=plus&nav=a`，390×664：tab 数分别 4 / 3 / 3 / 4，点 Bills 显示占位，切到没有 Payment 的模式时停在 Home；console 无错误；`/prototypes/first-application/` 照常走完。
- [ ] **Step 5: Commit**

```bash
git add prototypes/app shared/gallery.js shared/stage.html shared/ps-ui/assets/icons/nav-bills.svg prototypes/first-application/index.html
git commit -m "app: Bills tab, modes and nav versions in Tune"
```

---

### Task 3: 日历、账单行、月汇总组件

**Files:**
- Create: `shared/ps-ui/bills.js`
- Modify: `shared/ps-ui/ps-ui.css`（新段 `/* Bills */`；`:root` 加 `--ps-bill-dot-1..5`，取 `--palette-*-500` 一类的 token，注释「平台颜色，tokens 里没有分类色」；PeraSure 用 `--bg-brand`）
- Modify: `shared/gallery-app.js`（新分组 `{ id:'bills', title:'Bills', items:[…] }`）

**Interfaces:**
- Produces:
  - `PS.BillsCalendar{ month:{y,m}, marks:{[day]:dot[]}, selected:'YYYY-MM-DD', today:'YYYY-MM-DD', min:{y,m}, max:{y,m}, onSelect(iso), onMonth({y,m}) }` — 照 Apple Calendar 月视图：星期行、日期格、今天和选中的样子、日期下圆点、切月方式（实现前先在 iPhone「日历」App 对照；`PS.DatePicker` 的格子计算和 `.ps-date__*` 基础样式可以复用，但不改 `PS.DatePicker` 本身）；越过 `min`/`max` 不切
  - `PS.BillRow{ platform, dot, period:'2 of 4'|null, amount, minimum:number|null, status:{key,label}, source:'upload'|'manual'|'perasure', pinned:bool, onPay?, onClick }` — 信用卡两行金额（Statement / Minimum）；逾期用文字标签（`PS.Tag{tone:'negative'}`）；`pinned` 时右侧 `Pay` 按钮
  - `PS.BillsSummary{ due, left, overdue }` — 「Due this month」「Left to pay」两个数 + 细进度条；`overdue>0` 才显示红色「N overdue」

- [ ] **Step 1: 写三个组件 + CSS**，props 注释写在组件上方（skill `perasure-components`）。
- [ ] **Step 2: gallery 条目**：BillsCalendar（11 月样例 / 选中 25 号 / 在可看范围边界）、BillRow（PeraSure 置顶 / 信用卡 / 逾期 / 已付 / 手填）、BillsSummary（有逾期 / 无逾期 / 全部已付）。数据用 `BD.sample()`。
- [ ] **Step 3: 验证**：Dev Mode Components（`shared/stage.html?entry=BillsCalendar&state=0` 等）每个状态渲染，Tune → Text size 150% 不溢出；console 无错误。
- [ ] **Step 4: Commit** `git commit -m "ps-ui: BillsCalendar, BillRow, BillsSummary with gallery"`

---

### Task 4: Bills tab 主页

**Files:**
- Modify: `prototypes/app/screens-bills.js`
- Modify: `shared/ps-ui/bills.js`（加 `PS.BillsPromo`）、`ps-ui.css`、`shared/gallery-app.js`

**Interfaces:**
- Consumes: `BD.*`（Task 1）、`PS.BillsCalendar/BillRow/BillsSummary`（Task 3）、`S.added/paid/pending/mode`（Task 2）
- Produces:
  - `APP.billSeries(): Series[]` = `(T.bills === 'none' ? [] : BD.sample())` + `S.added` + `(S.mode !== 'bills' ? [BD.perasure(CS.current)] : [])`（去掉 null）
  - `PS.BillsPromo{ onUpload, onManual }` — 模糊的日历预览 + 三条好处（所有账单在一个日历里 / 到期前提醒 / 传账单可以升级 Plus）+ **Upload a bill** + **Add one by hand**
  - `APP.tabs.bills`：
    - Express 且没有外部账单（`APP.billSeries()` 只有 PeraSure 或为空）→ `PS.BillsPromo`
    - Bills only 且没有账单 → `PS.EmptyState{page}` + 两个按钮
    - 其他 → 页头（Bills、+）、`PS.BillsSummary`（当前月；点开 sheet 列 `BD.byPlatform`）、有 `S.pending` 时 `PS.Strip`「N bills in review · usually within 2–12 hours」、`PS.BillsCalendar`、日历/列表切换
    - 日历模式：固定一行 `BD.nextPeraSure` 的 PeraSure 行（有借款时），下面是选中日期的 `BD.onDay` 列表；没有账单的日子写「Nothing due this day」
    - 列表模式：按日期分组，逾期组在最上面，已付带 Paid
    - 点行 → `APP.open('bill', {occId})`；PeraSure 行的 Pay → Task 7

- [ ] **Step 1: 写 `PS.BillsPromo` + gallery 条目**
- [ ] **Step 2: 写 `APP.billSeries` 和 `APP.tabs.bills`**（选中日期默认 `BD.TODAY`，月份默认当前月；Today 回到今天）
- [ ] **Step 3: 验证**：`?mode=express&bills=none` 看到好处页；`?mode=bills&bills=none` 空状态；默认看到 11 月：25 号蓝点、8 号有逾期、17 号 PeraSure；切到 12 月、1 月，再往后切不动；`?bills=review` 出现审核中条；列表模式逾期在最上；console 无错误。
- [ ] **Step 4: Commit** `git commit -m "app: Bills tab with calendar, day list and list view"`

---

### Task 5: 账单详情、标记已付、编辑、删除、提醒

**Files:**
- Modify: `prototypes/app/screens-bills.js`（`APP.sheet('bill', …)`）
- Modify: `shared/ps-ui/layout.js:250-262`（`PS.Toasts` 支持 `t.action`）
- Modify: `prototypes/app/app.js:38-46`（`say(text, ms, action?)` 把 `action` 放进 toast）
- Modify: `shared/ps-ui/bills.js`（`PS.Switch{on, onChange, label}`）、`ps-ui.css`、gallery（Switch；Toasts 带 Undo 状态）

**Interfaces:**
- Consumes: `S.paid`、`S.added`、`BD.status`
- Produces:
  - `APP.say(text: string, ms?: number, action?: {label: string, onClick: () => void})`
  - `bill` sheet：平台、类型、第几期、金额（信用卡 Statement / Minimum / 到期日三行）、来源（**Uploaded · checked by us** / **Added by you**）、Reminders（3 个 `PS.Switch`：3 days before / 1 day before / On the day，默认开，存 `S.reminders[seriesId]`）、按钮：
    - **Mark as paid**：信用卡先选 Full / Minimum / Other amount（`PS.Popover` 或 `PS.Segmented`），其他一步；写 `S.paid[occId]`，toast「Marked as paid」+ **Undo**（删掉 `S.paid[occId]`）
    - **Edit**：只有 `source:'manual'` 显示 → `bill-manual` 预填
    - **Delete**：`PS.Confirm` 写平台名和期次；上传的账单额外一句「You'll need to upload it again and wait for us to check it.」；删除整笔 Series（`S.added` 里删，样例账单记到 `S.removed`，`APP.billSeries()` 过滤）
  - PeraSure 期次不开这个 sheet：点 PeraSure 行打开现有 `paydetail` sheet

- [ ] **Step 1: `PS.Toasts` 加 action、`APP.say` 加参数、gallery 状态**
- [ ] **Step 2: `PS.Switch` + gallery**
- [ ] **Step 3: `bill` sheet**
- [ ] **Step 4: 验证**：标记 GLoan 第 4 期已付 → 8 号逾期消失、汇总逾期数变 0、Left to pay 减 ₱2,100；Undo 全部回来；信用卡选 Minimum 记 ₱850；删除 Meralco 有确认、日历 20 号圆点消失；上传的账单没有 Edit；console 无错误。
- [ ] **Step 5: Commit** `git commit -m "app: bill detail, mark paid with undo, reminders, delete"`

---

### Task 6: 添加账单、上传、审核中、Paid bills、Documents

**Files:**
- Modify: `prototypes/app/screens-bills.js`（屏 `bill-add`、`bill-manual`、`bill-upload`、`paid-bills`、`documents`）

**Interfaces:**
- Consumes: `BD.expand`、`PS.FormField`、`PS.FileList` / `PS.UploadTile`、`APP.pickFile`、`PS.Result`
- Produces:
  - `bill-add`：两项 **Upload a bill** / **Add one by hand**（`PS.ChoiceList`）
  - `bill-manual{series?}`：Platform、Type（Credit card / Loan app / Utility / Other，`FormField{menu}`）、Amount、Minimum due（只信用卡）、Due date（`PS.DatePicker` sheet）、Number of payments（只 Loan app）、Reminders 开关；保存 → `S.added.push(BD.expand(form))`，toast「6 payments added」（期数按实际），回 Bills 并选中第一期日期；离开前有未存内容时 `PS.Confirm`「Leave without saving?」
  - `bill-upload`：选类型 → 拍照 / 相册 / 文件，可多张，写「Screenshots are fine」→ Submit → `S.pending.push(...)`，`PS.Result`「We've got your bill」+「We'll check it, usually within 2–12 hours. We'll let you know in the app and by SMS.」；失败（Tune → Network 首次失败）留在原页、文件保留、写原因
  - Tune `bills=review` 时 Bills 审核中条点开 → 列表：每条 `PS.ReviewSteps`（Task 9 定义；此任务先用文字状态，Task 9 替换）
  - `paid-bills`：所有 `paid` 的外部账单按月份分组；入口：列表模式底部 + 页头菜单
  - `documents`：工资单、银行流水列表（样例 1 份工资单，状态 Checked）；入口：页头菜单、Account

- [ ] **Step 1: `bill-add`、`bill-manual`**
- [ ] **Step 2: `bill-upload` + 审核中列表**
- [ ] **Step 3: `paid-bills`、`documents`、页头菜单（`PS.Popover`）**
- [ ] **Step 4: 验证**：手填 Atome 3 期、首期 2027-01-31 → toast「3 payments added」，日历 1/31、2/28、3/31 出现第 5 种颜色圆点（可看范围延到 3 月）；手填信用卡显示 Minimum；上传后审核中条数 +1，账单不进日历；Paid bills 能看到 Task 5 标记的；console 无错误。
- [ ] **Step 5: Commit** `git commit -m "app: add bill by hand or upload, in review, paid bills, documents"`

---

### Task 7: 快速还款和版本 B

**Files:**
- Modify: `prototypes/app/screens-pay.js:35-90`
- Modify: `prototypes/app/screens-bills.js`

**Interfaces:**
- Consumes: `BD.ticksFor`、`BD.nextPeraSure`、`RC.assign`、`S.payTicks`
- Produces:
  - `APP.RepayList(props)`：把 `APP.tabs.payment` 里的期次列表 + `PS.PayDock` 抽成组件，`APP.tabs.payment` 改为用它（外观不变）
  - 初始勾选：`S.payTicks != null` 时 `count = S.payTicks`、`binding = RC.assign(list.slice(0, count), coupons)`，用完 `APP.set({payTicks:null})`；否则保持 `RC.defaultSelection`
  - `APP.payFromBills(occ)`：`APP.set({payTicks: BD.ticksFor(occ, occs)})`；版本 A → `APP.set({tab:'payment'})`；版本 B → 滚到 Bills 顶部的还款区并应用同样的勾选
  - 版本 B（`T.nav==='b'`）：Bills 顶部（日历上面）放 `APP.RepayList`（有借款时），下面是日历；固定的 PeraSure 行不再显示

- [ ] **Step 1: 抽出 `APP.RepayList`，确认 Payment tab 外观和行为不变**（`?repayCoupons=3` 默认勾选和改前一致）
- [ ] **Step 2: `S.payTicks` 和 `APP.payFromBills`**
- [ ] **Step 3: 版本 B 布局**
- [ ] **Step 4: 验证（Review Focus 1）**：`?repayCoupons=3&loan=active`：Bills 固定行 Pay → Payment 只勾第 1 期、券只在第 1 期；日历选 12 月 17 日（第 3 期）点 Pay → 勾 1–3 期，券在这 3 期上，不多勾第 4 期；直接点 Payment tab 仍是原默认勾选；`?nav=b` 同样两种情况在 Bills 内成立；`?loan=overdue` 时第一期是逾期期；console 无错误。
- [ ] **Step 5: Commit** `git commit -m "app: pay from Bills ticks up to the tapped payment; nav B repay in Bills"`

---

### Task 8: Onboarding 选择页

**Files:**
- Modify: `shared/ps-ui/bills.js`（`PS.ProductChoice`）、`ps-ui.css`、`shared/gallery-app.js`
- Modify: `prototypes/app/screens-bills.js`（屏 `choose`）
- Modify: `prototypes/app/screens-auth.js:83-87`（`permission` 之后）

**Interfaces:**
- Produces:
  - `PS.ProductChoice{ onExpress, onPlus, onBillsOnly }` — 左右两张卡，同样三项同样顺序：额度 / 时间 / 要准备什么。Express：「Money in about 15 minutes」「Fill in your details. Nothing to upload.」按钮 **Choose Express**。Plus：**Recommended** 标签压在卡片上边框，边框流光（慢慢扫一次，`prefers-reduced-motion` 时不动），「A higher limit and a better chance of approval」「Add a credit card or loan app bill」「We check it by hand, usually within 2–12 hours」按钮 **Choose Plus**。卡片下文字链接 **Only track my bills**
  - 屏 `choose`：右上 **Skip**（= Express）；Express → `S.mode='express'`、`S.path='express'`、`APP.home('home',1)`；Plus → `S.mode='plus'`、`S.plus='none'`、`S.path='plus'`、`APP.apply()`；Bills only → `S.mode='bills'`、`APP.home('bills',1)`
  - `permission` 完成时：`S.mode === 'choose'` → `APP.swap('choose', null, 1)`，否则照旧 `APP.home('home',1)`（first-application 不受影响，因为它的 `mode` 是默认 `express`）

- [ ] **Step 1: `PS.ProductChoice` + gallery（默认 / 流光关闭 / 150% 字号）**
- [ ] **Step 2: 屏 `choose` 和 `permission` 分支**
- [ ] **Step 3: 验证**：`?mode=choose&user=guest` 走注册 → 选择页；三个出口各自进对应模式（Bills only 落在 Bills tab，3 个 tab）；Skip = Express；返回键不回到 OTP；first-application 照常；console 无错误。
- [ ] **Step 4: Commit** `git commit -m "app: product choice after sign-up"`

---

### Task 9: Plus 上传、审核状态、Skip、Plus 标签

**Files:**
- Modify: `shared/ps-ui/bills.js`（`PS.ReviewSteps`、`PS.PlusBadge`）、`ps-ui.css`、gallery
- Modify: `prototypes/app/screens-bills.js`（屏 `plus-upload`）
- Modify: `prototypes/app/screens-kyc.js:46-49, 174`（提交前分支）
- Modify: `prototypes/app/screens-home.js:48-106`（Plus 状态卡）
- Modify: `prototypes/app/screens-account.js:12, 155-184`（标签、Inbox）

**Interfaces:**
- Produces:
  - `PS.ReviewSteps{ step:'sent'|'review'|'done'|'back', note }` — 三步 Sent → In review（「usually within 2–12 hours」）→ Done；`back` 显示退回原因
  - `PS.PlusBadge{ size:'sm'|'md' }` — 名字旁的「Plus」小标签
  - 屏 `plus-upload{from:'apply'|'upgrade'|'bills'}`：两组 **Required · add at least one**（Credit card bill / Loan app bill）、**Optional**（Payslip / Bank statement / Utility bill），每组 `PS.FileList`，「Screenshots are fine」；至少一份必传才可 Submit。Submit：
    - `from:'apply'` → `S.plus='review'`，再走 `sendApplication()`（`user:'review'`）
    - `from:'upgrade'` → `S.plus='review'`，Express 照常可借，回到来源页 + toast
  - `kyc-contact` 提交：`S.path==='plus'` 或 `S.mode==='bills'` → `APP.go('plus-upload',{from:'apply'})`（Bills only 已有审核通过的必传类账单时直接 `sendApplication()`，并把 `S.mode` 设为 `'plus'`）；否则照旧
  - 首页（`S.plus`）：`review` → `PS.StateCard` 标题「We're checking your bills」+ `PS.ReviewSteps{step:'review'}`；`rejected` → StateCard「We couldn't use these bills」+ 原因 + **Upload other bills**（→ `plus-upload`）+ 次按钮 **Skip**（→ `S.mode='express'`、`S.plus='none'`，`user` 保持 `review`，toast「You're on Express now」）；`approved` → 首页标题和 Account 头部显示 `PS.PlusBadge`，Account 写「Plus since Nov 12, 2026」
  - Inbox（`INBOX()`）：`S.plus==='approved'` 加「Your bills are checked」，CTA「See your bills」→ Bills tab（`message` 屏加这个分支）；`rejected` 加「We couldn't use your bills」，CTA「Upload other bills」

- [ ] **Step 1: `PS.ReviewSteps`、`PS.PlusBadge` + gallery**
- [ ] **Step 2: 屏 `plus-upload`**
- [ ] **Step 3: kyc 分支、首页三种状态、Account、Inbox**
- [ ] **Step 4: 验证（Review Focus 5）**：选择页 → Plus → 填资 → 上传 1 份信用卡账单 → 首页「We're checking your bills」；`?plus=rejected` → 点 Skip → 首页回到 Express 的审核中状态、Bills 顶部不再有审核中条、Tune 不变；`?plus=approved` 首页和 Account 有 Plus 标签；不传必传类时 Submit 不可点；console 无错误。
- [ ] **Step 5: Commit** `git commit -m "app: Plus upload, review states, skip to Express, Plus badge"`

---

### Task 10: 各模式首页和升级入口

**Files:**
- Modify: `prototypes/app/screens-home.js:48-106`
- Modify: `prototypes/app/screens-account.js`（Account、credit limit hub）
- Modify: `shared/ps-ui/bills.js` 或复用 `PS.OfferCard` / `PS.Strip`（首页卡；能复用就不新做）

**Interfaces:**
- Consumes: `APP.billSeries()`、`BD.occurrences`、`BD.status`
- Produces:
  - Bills only 首页：只有 `PS.Hero`（Check your limit）→ `APP.apply()`；没有 Payment tab
  - Express 首页：现有内容 + Bills 宣传卡（可关掉，`S.promoClosed`）→ Bills tab 好处页
  - Plus 首页：现有内容 + 近期到期卡（未来 7 天内的外部账单笔数，例「2 bills due this week」）→ Bills tab
  - Account：Express 显示 **Upgrade to Plus** 行 → `plus-upload{from:'upgrade'}`；Bills only 显示填资入口；所有模式显示 **Documents** 行
  - Credit limit hub：Express 显示一张「Add a bill to raise your limit」卡 → `plus-upload{from:'upgrade'}`（文案不承诺提额：「Plus usually comes with a higher limit」）
  - 被拒（`user==='declined'`）首页：在 StateCard 的 Got it / support 下加次按钮 **Add a bill**，正文一句「Adding a credit card or loan app bill gives us more to go on when you apply again.」（不写升级、不写额度）

- [ ] **Step 1: 三种模式首页**
- [ ] **Step 2: Account、额度页、被拒页入口**
- [ ] **Step 3: 验证**：`?mode=bills` 首页只有 Check your limit，走完填资 + 上传后出现 Payment tab（4 个 tab）；`?mode=express` 宣传卡可关、关后刷新前不再出现；`?mode=plus` 有近期到期卡；`?user=declined` 有 Add a bill 次按钮且没有推销文案；console 无错误。
- [ ] **Step 4: Commit** `git commit -m "app: mode home cards and upgrade entries"`

---

### Task 11: 文档、Dev Mode、发布前检查

**Files:**
- Modify: `prototypes/app/README.md`（文件表加 `bills-data.js`、`screens-bills.js`；「One set of numbers」加外部账单样例表；Tune 说明）
- Modify: `docs/agents/app.md`（新规则：三种模式、Bills 数字来源、日历照 Apple Calendar、快速还款勾选规则、默认值不改行为）
- Modify: `docs/agents/layout.md`、`AGENTS.md` 文件索引、`shared/README.md` 文件表（`bills.js`）
- Modify: `devmode/data/pages.js`、`devmode/data/iterations.js`、`devmode/data/status.js`（按 skill `perasure-iteration-log`，id `v1-20261211-n1`，label `v1 · 2026-12-11 · 无 Jira 单号`；changes 列出每个新页和组件，`type:'ui'`）

- [ ] **Step 1: 文档**；Run: `python3 tools/check-agent-docs.py` Expected: 无缺失链接
- [ ] **Step 2: Dev Mode 页和迭代**（skill 步骤 2–5）；Run: `node tools/devmode-visual.mjs diff --filter bills` 两次，Expected: 新页稳定
- [ ] **Step 3: `python3 tools/stamp.py`、`node --test tools/tests/`**，Expected: 全 PASS
- [ ] **Step 4: 整体走查**（390×664 touch DPR 3）：选择页三条路径、Bills 日历和列表、标记已付 + Undo、手填和上传、Pay 跳转（A / B）、Plus 审核三种结果 + Skip、升级入口、first-application；console 无错误
- [ ] **Step 5: `python3 tools/devmode-snapshot.py v1-20261211-n1`，Commit（push 由 owner 决定）**

```bash
git add -A prototypes shared tools/tests docs devmode AGENTS.md
git commit -m "Iteration v1-20261211-n1: Bills tab, product choice, Plus upgrade (prototype)"
```
