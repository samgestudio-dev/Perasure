# Bills（账单管理）与三种产品模式 · Figma 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Every `use_figma` call needs the `figma:figma-use` skill loaded first; screens also use `figma:figma-generate-design`. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 PeraSure Figma 文件里做出 Bills 相关的组件和页面，和原型一致，所有值绑 token。

**Architecture:** 原型先行（和还款券一样「demo 为准」）：每个 Figma 任务在对应原型任务完成后做，照原型截图和 `shared/ps-ui/bills.js` 的 props 建组件。组件进 *Component - Rebranding*（`10982:15`），页面进 *Design - Rebranding*（`10977:32417`）新建的 **Bills** 区。

**Tech Stack:** Figma MCP（`create_session`、`use_figma`、`get_screenshot`、`search_design_system`），文件 `kYyNV2MgxvH1w9bJ46A3yx`。

**Spec:** `docs/superpowers/specs/2026-12-11-bills-planner-design.md`；原型计划：`docs/superpowers/plans/2026-12-11-bills-prototype.md`

## Global Constraints

- `docs/agents/figma.md` 全部规则：颜色绑语义变量（`bg/*`、`fg/*`、`border/*`、`tag/*`），padding / gap / radius / stroke 绑 `Spacing/*`、`Radius/*`、`Stroke/Width/*`，文字用 text style，阴影用 effect style；同名变量有两套，从已用同一 token 的组件（`Tag`、`.InstCoupon`、`PaymentCard`）取变量 id。
- 新件是 component / component set，状态是 variant 或 boolean，文字是 TEXT property；描述里写状态、props 和代码名 `shared/ps-ui/bills.js PS.<Name>`。
- 给现有组件加可选部分：boolean property 默认关（例如 Navigator 加第 4 个 tab）。
- 每个组件的 `<Name> · states` 展示框同一次更新。
- 文案照原型（`perasure-tone-of-voice`）。
- 日历照 Apple Calendar（owner）；平台圆点颜色没有语义 token 时用最近的 token 并写进组件描述，或问 owner。
- 两版导航：只有不同的页面画两套（tab bar、Bills 主页、Pay 跳转、版本 B 的还款区），其他页只画版本 A。
- 每个任务结束跑 `figma.md` 里的未绑定值检查，结果必须是 `[]`，并截图给 owner。

## Review Focus

1. 从原型抄过来的数值没绑 token（尤其日历格尺寸、圆点颜色、流光边框）→ 每个任务最后的检查脚本。
2. Navigator 加第 4 个 tab 后，现有 3 tab 实例变样 → Task 1 用 boolean 默认关，检查 Home / Payment / Account 页现有实例不变。
3. 150% 字号下日历格放不下 → Task 2 在展示框加一个大字号示例（照原型 Tune → Text size）。
4. 两套同名变量取错集合 → 从 `PaymentCard` 等组件读 `boundVariables` 拿 id，不按名字找。
5. 页面放进新区后压到旁边的区 → 每个任务结束检查所在区和页面邻居不重叠。

---

### Task 1: Navigator 第 4 个 tab（原型 Task 2 之后）

**Files（Figma 节点）:** Navigator set `11037:1403`、`.NavTab` `11037:1351`、`.Icon/*`（`11037:1327` 等）、showcase `11037:1404`

- [ ] **Step 1:** 新建 `.Icon/Bills`（暂用 calendar 图标，描述写「临时，owner 后续替换」），Navigator 加 boolean `Show bills` 默认关 + `Active` 新值 `Bills`；位置第三。
- [ ] **Step 2:** showcase 加 4 tab 状态和 Bills 选中态；Bills only 的 3 tab（无 Payment）用 boolean `Show payment`，默认开。
- [ ] **Step 3:** 跑未绑定值检查，结果是 `[]`；截图现有 Home / Payment / Account 页的 tab bar，和改之前一致。

### Task 2: BillsCalendar、BillRow、BillsSummary（原型 Task 3 之后）

**Files:** *Component - Rebranding* 新 section「08 · Bills」（放在 07 Icons `11210:62554` 后面）

- [ ] **Step 1:** `BillsCalendar`：照 Apple Calendar 月视图；日期格是 `.BillDay` component（variants：default / today / selected / outside，boolean dot1–dot3）；复用 `.DateCell` `11166:4410`、`.Weekday` `11166:4411` 的绑定。
- [ ] **Step 2:** `BillRow`（variants：perasure-pinned / card / loan / utility-manual；boolean overdue、paid）、`BillsSummary`（boolean overdue）。
- [ ] **Step 3:** 各自 `· states` 展示框（含 150% 字号示例）；未绑定值检查 `[]`；截图。

### Task 3: Bills tab 页面（原型 Task 4–6 之后）

**Files:** *Design - Rebranding* 新 section「Bills」（放在 Payment `11109:5009` 后面）

- [ ] **Step 1:** 页面：Express 好处页、Bills only 空状态、日历模式（11 月样例，选中 25 号）、列表模式、某天没账单、审核中条。
- [ ] **Step 2:** 账单详情（信用卡 / 分期 / 手填）、标记已付（选金额）+ Undo toast、删除确认、提醒开关。
- [ ] **Step 3:** 添加账单、手填表单、上传、上传成功、Paid bills、Documents。
- [ ] **Step 4:** 所有新组件实例的父层未绑定值检查 `[]`；每帧截图对照原型同一状态。

### Task 4: 快速还款和版本 B（原型 Task 7 之后）

- [ ] **Step 1:** 版本 A：Bills 固定行 Pay → Payment tab（勾 1 期）、日历第 3 期 Pay → Payment（勾 1–3 期），两帧加原型箭头。
- [ ] **Step 2:** 版本 B：Bills 顶部还款区 + 日历（3 tab），同样两种勾选。
- [ ] **Step 3:** 检查 `[]`；截图。

### Task 5: 选择页（原型 Task 8 之后）

- [ ] **Step 1:** `ProductChoice` 组件（Express 卡、Plus 卡带 Recommended 和流光边框的静态表现，描述里写流光动效规则）+ 展示框。
- [ ] **Step 2:** 选择页帧（注册后），放进 Onboarding section `11187:15612` 旁或 Register `11051:15` 后。
- [ ] **Step 3:** 检查 `[]`；截图。

### Task 6: Plus 上传、审核、标签、首页和入口（原型 Task 9–10 之后）

- [ ] **Step 1:** 组件 `ReviewSteps`（sent / review / done / back）、`PlusBadge`（sm / md）+ 展示框。
- [ ] **Step 2:** 帧：Plus 上传页、首页审核中 / 被退回（Upload other bills + Skip）/ Plus 标签、Account（Upgrade to Plus、Documents、Plus since）、额度页卡片、被拒页次按钮、Express 首页宣传卡、Plus 首页近期到期卡、Bills only 首页。
- [ ] **Step 3:** 检查 `[]`；截图；在 `rebrand/figma/ledger.json` 记下新组件和 section 的节点 id；提醒 owner：组件改动不会自动同步代码（原型已先做）。
