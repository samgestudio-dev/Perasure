# Dev Mode：按 UX 场景看页面（场景地图）— 设计

日期：2026-12-16 · 提出：项目负责人（设计师）· 涉及两个仓库：`Perasure`（数据、检查脚本）和 `devmode-platform`（Dev Mode 界面）

## 为什么要做

- **找不到入口：** 负责人在 Dev Mode 和 App 里看不出一个页面要从哪里点进来，也看不出新功能牵涉哪些页面、页面之间怎么连。
  例子：同一个"Add your bills for Plus"页，从 6 个地方进来，表现各不相同（从填资进来有 Skip，被退回时显示退回原因）。另一个长得很像的页面"Upload a bill"，用途却完全不同。
- **迭代记录跟不上：** Dev Mode 最后一条迭代记录是 2026-12-11，之后 `insights` 分支上还有 83 次提交没记进去。
- **问题和规则太分散：** 待决定的问题和"给开发的说明"散在代码注释、`pages.js` 的 `handoff` 和对话里，没有一个地方能原地看到。

负责人选的做法是 **UX 调研里的"场景"**：用"谁、在什么情况下、想做成什么"来组织，每个场景从用户在 App 里摸得到的入口开始，一步步走到结果。

## 目标

1. **场景地图（新视图）：** Dev Mode 新增"场景 / Scenarios"标签页，每个场景显示：
   - 谁、目标；
   - 从入口开始的一串**实时预览小图**：用当前代码渲染，不能点，不是截图；
   - 小图之间的箭头写"点了什么"，分叉画成两条路。

   点一张小图，跳到 Dev Mode 里那个页面状态。
2. **场景 ↔ 迭代：**
   - 迭代记录里的每条改动写上它改了哪些场景；
   - 场景里被最新迭代改过的步骤打"有改动"标记；
   - 迭代页列出相关场景，可以点过去。
3. **补记积压的迭代：** 12-12 → 12-16 的改动按场景归类，记进 Dev Mode。
4. **入口检查脚本：** `tools/check-scenarios.mjs`，每次推送前必须通过：
   - 每个页面状态至少出现在一个场景里，或在"无入口"名单里并写明原因；
   - 场景里引用的页面和状态都存在。
5. **问题和说明挂在步骤上：** 每一步可以挂"待决定"（问题）和"给开发"（说明）两类注释，在小图下面原地显示。

## 不做（这一版）

- **不做：** 可交互的小图。
- **不做：** 按场景汇总开发状态（之前的机会点 5，等用过第一版再说）。
- **不做：** 给开发 AI 的 MCP 新工具 `get_scenarios`（之后可以加；加的时候要按 `docs/agents/devmode.md` 的要求改平台的 `mcp/core.mjs` 并重新部署 Worker）。
- **不做：** App 里 Tune → Pages 按场景分组。
- **不动：** Figma。

## 反目标（做成这样就算失败）

- **截图：** 小图是截图，代码一改就过时。
- **第二份页面清单：** 场景里另存一份页面清单，和 `pages.js` 各说各的。场景的每一步**只能引用** `pages.js` 里已有的页面和状态，要新状态就先加进 `pages.js`。
- **页面卡顿：** 一打开场景页就同时加载二十几个 App。
- **样式混用：** Dev Mode 界面用了 PeraSure 的 token 或样式（平台规则：PeraSure 的东西只作为数据出现）。
- **只换形式：** 场景地图只是把页面列表换了个排法，没有回答"从哪里进来"。

## 约束（已有的规则）

- **数据和界面分仓库：** 数据在 app 仓库的 `devmode/data/`，界面在 `devmode-platform`。平台通过 `index.html` 里的 `data` 列表加载 app 的数据文件。
  - 新文件 `devmode/data/scenarios.js` 要加进这个列表。
  - 加载失败时要跳过，不能报错，因为 CashSaya 等 app 没有这个文件。
  - 没有场景的 app 不显示"场景"标签。
- **双语：** 界面文字都放 `js/i18n.js`（中 / EN）；数据里的文字写成 `{ zh, en }`。浅色和深色主题都要对。
- **两个仓库都不用部署：** 推送后约 20 秒生效（Worker 直接从 GitHub 读）。
  - `devmode-platform` 推的是 `main`，会立刻影响所有 app 的 Dev Mode。
  - `Perasure` 的改动在 `insights` 分支，用 Dev Mode 右上角的分支菜单查看。
- **每次推送都要负责人单独同意。** 两个仓库的推送分开问。
- **迭代记录规则见 skill `perasure-iteration-log`：** 一个需求一条迭代、一个快照、一个标签；快照不能改。
- **改了数据格式要同步更新：** `docs/agents/devmode.md`、`devmode/README.md`、`AGENTS.md`（"Checking before you push"）。

## 做法（考虑过的三种，负责人选了 A）

- **A. 场景地图（选这个）：** 按用户路径排实时小图，箭头写操作。它直接回答"从哪进来、和谁连着"。代价是场景要手写，并且要靠检查脚本保持更新。
- **B. 按功能的页面网格：** 最简单，但看不出入口，没解决主要问题。
- **C. 每个页面写"从哪进来"：** 改动小，但要一页页点开看，看不到一个功能的全貌。

## 已定的部分

### 数据：`Perasure/devmode/data/scenarios.js`

```js
window.DM_SCENARIOS = {
  groups: [ { id: 'express', name: { zh: 'Express 用户', en: 'Express users' } }, … ],
  scenarios: [
    { id: 'plus-sent-back',
      group: 'express',
      title: { zh: 'Plus 账单被退回，重新上传', en: 'Plus bills sent back: try again' },
      who:   { zh: '已借款的 Express 用户', en: 'An Express user with a loan' },
      goal:  { zh: '换一份账单重新申请 Plus', en: 'Send other bills to move up to Plus' },
      steps: [
        { id: 'home',   page: 'home', state: 'Plus · bills sent back' },
        { id: 'bills',  page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home',
          action: { zh: '点提示条', en: 'Tap the strip' } },
        { id: 'upload', page: 'plus-upload', state: 'After bills were sent back', from: 'bills',
          action: { zh: '点 Upload a bill', en: 'Tap Upload a bill' },
          notes: [ { kind: 'question', text: { zh: '…', en: '…' } },
                   { kind: 'dev', text: { zh: '…', en: '…' } } ] },
        { id: 'review', page: 'home', state: 'Plus · in review', from: 'upload', action: { zh: '点 Submit', en: 'Tap Submit' } },
        { id: 'back',   page: 'bills', state: '…', from: 'upload', action: { zh: '返回', en: 'Back' } } ] } ],
  /* page states no user can reach on their own (Tune-only error simulations, for example): each with why */
  unreachable: [ { page: 'missing', why: { zh: '占位页', en: 'Placeholder' } } ]
};
```

- `page` 是 `pages.js` 的页面 id。`state` 是它某个状态的英文名 `en`；不写表示默认状态。
- `from` 指向上一步的 id，不写就接在前一步后面。
- 同一个 `from` 有两条以上的路，就是分叉。
- `notes.kind` 只有两种：`question`（待决定）和 `dev`（给开发）。
- 第一步是入口，没有 `action`。

### 场景分组（按用户身份）

新用户（还没申请）· 申请中 · Express · Plus · 只管账单 · 被拒 · 还款中 / 逾期 · 账户与帮助。具体分哪几组，以负责人看过第一版后的意见为准。

### 界面：`devmode-platform` 的新视图 `v=scenarios`

- **标签：** 左侧标签栏多一个"场景"标签（排在页面和组件之后）。
- **左侧列表：** 按组列出场景。
- **中间主区：**
  - 场景标题，下面是"谁 / 目标"；
  - 然后是路径：小图从左往右排，箭头上写操作；
  - 分叉另起一行，从分叉那一步往下画；
  - 小图下面写页面名 · 状态名，有"有改动"标记和开发状态时一起显示；
  - 再下面是注释：待决定和给开发用两种颜色。
- **小图的画法：**
  - 和画布一样，地址用 `DM_PAGES.url(page, state, root)` 加 `DM.screenSrc`；状态的 `js` 在加载完成后运行；手机尺寸用当前选的设备和屏幕适配。
  - 整体缩小显示，`pointer-events: none`。
  - **滚到才加载：** 进入视口才加载 iframe，同时最多加载 3 个，其余排队；离开视口太远的可以卸载。
  - 点小图（点的是外面的透明层）打开 `v=pages&p=<id>&s=<状态序号>`。
- **版本（我的决定）：** 场景视图始终用最新的 `scenarios.js` 和最新代码画小图，不跟着顶部版本菜单回到旧快照。旧快照里没有 `devmode/data/`，硬跟版本只会画出坏图。版本菜单只决定"有改动"标记看哪一条迭代。

### 场景 ↔ 迭代

- **数据：** `iterations.js` 的每条 change 增加可选字段 `scenarios: ['plus-sent-back', …]`。旧记录不补。
- **"有改动"标记（我的决定）：** 只按页面判断太宽：首页几乎是每个场景的第一步，几乎每条迭代都会动到它。所以要两个条件同时满足：
  - 迭代某条 change 的 `scenarios` 里有这个场景；
  - 这一步的页面在这条 change 的 `pages` 里。

  看的是当前所选版本那条迭代，没选版本时用最新一条。鼠标移上去显示迭代名和这条改动的标题。
- **迭代页（IterView）：** 每条改动下列出它的场景链接，点了打开场景视图。

### 检查脚本：`Perasure/tools/check-scenarios.mjs`

- **运行方式：** Node，不装依赖；用 `vm` 和一个假的 `window` 载入 `pages.js` 和 `scenarios.js`。
- **报错并以 1 退出，任一种情况都算：**
  - 引用了不存在的页面或状态；
  - `from` 指向不存在的步骤；
  - 页面状态既不在任何场景里，也不在 `unreachable` 里；
  - 迭代 change 里的 `scenarios` 指向不存在的场景。
- **全部通过时：** 打印一行，内容是覆盖了多少个页面状态。
- **写进流程：** `AGENTS.md`"Checking before you push"；`docs/agents/devmode.md`；skill `perasure-iteration-log`（记录迭代时，新的页面状态要放进场景，change 要写 `scenarios`）。

### 注释的来源（我的决定）

- **第一版要填内容，不只是做出功能：**
  - 待决定：本次对话里还没定的问题，比如没申请过 Plus 的 Express 用户点 Upload a bill 该去哪、账单要不要写期限；
  - 给开发：代码里写了 "FOR DEVELOPERS" 的说明，以及演示和正式规则不同的地方。
- **`pages.js` 的 `handoff` 原地不动：** 平台的 `panels.js` 和 MCP 的 `get_page` 都读它。场景注释是新增的一层，不搬它。

### 补记积压的迭代

**负责人定（2026-12-16）：合成一条"补记"迭代。**
- 用今天的代码出**一个**快照，id 按 skill 规则取 `v1-20261216-n1`；
- 12-12 → 12-16 的改动按场景 / 需求分成多条 change，每条写上 `scenarios`；
- 不回头改 12-11 那条迭代，也不改它的快照；
- 不重建历史版本，所以这几天中间的版本不能逐个回看；
- 页面和组件的状态在 `status.js` 里标为 changed，since 写这条迭代。

### 内容：第一版要画出每个真实入口

**负责人定（2026-12-16）：每个真实入口都画出来**，不只是"每个状态出现一次"。比如"Add your bills for Plus"的 6 个入口都要在场景里。

- 做法：读 App 代码里每个打开页面的地方（`APP.go`、`APP.open`、`APP.swap`、tab 切换），把每一条"从 X 点什么到 Y"放进某个场景。
- 覆盖范围：`insights` 上现在的 117 个页面状态都要覆盖，放不进的进 `unreachable` 并写明原因。
- 操作文字以代码为准：按钮叫什么就写什么。
- 检查脚本只自动保证"每个状态至少出现一次"；入口是否画全，靠写场景时逐个核对代码。
- 预计内容量是"每个状态一次"的两到三倍。

## 留给实现者的

- 视图的具体样式和间距（用平台自己的样式变量）、加载占位、空状态文案（写进 i18n）。
- 分叉的画法细节，同一行放几张、能不能横向滚动等。
- 并发加载数和卸载距离。
- 检查脚本的输出格式。

## 负责人已定的问题（读者检查后，2026-12-16）

1. 积压的改动：合成一条补记迭代，见上文"补记积压的迭代"。
2. 覆盖范围：每个真实入口都画出来，见上文"内容"。

## 我替负责人做的决定（请读时核对）

- 场景视图始终用最新代码，不跟顶部版本菜单回到旧快照。
- "有改动"标记要同时满足两个条件：change 写了这个场景，并且改到了这一步的页面。
- 注释第一版就填内容；`pages.js` 的 `handoff` 原地不动。
- MCP 的 `get_scenarios` 这版不做。
- 两个仓库分开推送，每次推送单独问负责人。
