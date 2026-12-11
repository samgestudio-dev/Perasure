# 账单管理（Bills）与三种产品模式 · 信息架构

日期：2026-12-11 · 状态：已确认（IA 稿，2026-12-11 owner 回复了全部待确认项；先于 Figma 和原型） · 范围：onboarding 选择页、底部导航、Bills tab、升级路径、快速还款

> 标 **（owner）** 的是你已经确认的；标 **（我的默认）** 的是我定的、你还可以改的；文末「已确认」记录了 2026-12-11 你对 8 个问题的回复。

## 为什么做

PeraSure 加一个工具属性的账单管理：用户把信用卡账单、其他借款 App 的账单传上来（或手填），在一个日历里看所有该还的钱，到期前收到提醒。产品目标是**让尽可能多的用户上传账单**：上传过、审核通过的用户成为高一档的借款用户（额度更高、通过率更高），PeraSure 也拿到风控需要的外部负债信息。（owner）

## 目标

- 注册后让用户在三种产品里选一次；选完之后只能往上升级，不会降。（owner）
- 多数人选高一档的产品：选择页把它做成推荐项。（owner）
- 账单管理既能单独用（不借款），也是借款用户升级的入口。
- PeraSure 自己的借款在账单里置顶，能一键去还。

## 不做（这一轮）

- OCR 识别：只上传，人工核对。（owner）
- 隐私授权页、数据用途说明、法务对提醒文案的限制：暂时不管。（owner）
- 外部平台 API 同步、代扣、代还、置换：不做。
- 升级动画、身份标识的动效：后续补。（owner）

## 反目标（做出来也算失败）

- 用户以为上传了就马上能看到账单 / 马上升级，结果等了几个小时没反馈，也不知道在等什么。
- 一笔 PeraSure 借款在 Payment tab 和 Bills tab 显示的金额、期次、状态对不上。
- 只想管账单的用户被借款内容淹没（首页、tab 全是借款）。
- 借款被拒的用户在拒绝页被推销（见语气规则：难过的时候不推销）。

---

## 1. 名字（owner 选了方案 1）

现在的工作名「快速借款」直译 Quick loan，但语气规范禁用 quick / easy 这类空形容词；「守信者专享」直译 Good payer 有评判意味。建议三组：

| | 方案 1（推荐） | 方案 2 | 方案 3 |
|---|---|---|---|
| a 快速借款 | **Express** | Fast track | Go |
| a+b 守信者专享 | **Plus** | Track record | PeraSure+ |
| b 账单管理（选择页的文字按钮） | **Only track my bills** | Just manage my bills | I'm here for bills |
| 第四个 tab | **Bills** | Dues | Planner |
| 身份标识 | **Plus** 徽标 | Proven 徽标 | + 徽标 |

- 方案 1 的理由：Express / Plus 一听就是同一产品的两档，Plus 比 Express 高一档不用解释；tab 叫 **Bills** 最直白，和现在的 **Payment**（还 PeraSure 的钱）一眼能分开。Planner 的问题是用户不知道里面是什么。
- 方案 2 的 **Dues**：菲律宾英语里常用（monthly dues），而且比 Bills 更贴近「到期要还的钱」。可以作为 Bills 的备选。
- 下文都用方案 1 的名字。

选择页卡片文案草稿（左右对比）：

| Express | Plus（Recommended，流光） |
|---|---|
| Money in about 15 minutes | A higher limit and a better chance of approval |
| Fill in your details. Nothing to upload. | Add a credit card or loan app bill |
| — | We check it by hand, usually within 2–12 hours |
| **Choose Express** | **Choose Plus** |

下方文字按钮：**Only track my bills**；右上角 **Skip**（= Express）。

---

## 2. 用户模式与升级（owner 规则 + 我的补充）

三种模式，注册后选一次：

| 模式 | 是谁 | 怎么来 |
|---|---|---|
| **Express** | 走现在的填资 → 借款流程 | 选 Express；跳过选择页；**所有老用户**（owner） |
| **Plus** | 填资 + 至少一份信用卡账单或其他借款 App 账单审核通过 | 选 Plus；Express 升级；Bills only 申请借款 |
| **Bills only** | 只用账单工具，不借款 | 选 Only track my bills |

```mermaid
stateDiagram-v2
    direction LR
    [*] --> 选择页: 注册完成
    [*] --> Express: 老用户
    选择页 --> Express: Choose Express / Skip
    选择页 --> Plus审核: Choose Plus → 填资 → 上传
    选择页 --> BillsOnly: Only track my bills
    Express --> Plus审核: 上传账单（升级入口）
    BillsOnly --> Plus审核: 申请借款 → 填资 →（缺必传账单时）上传
    Plus审核 --> Plus: 人工审核通过（2–12 h）
    Plus审核 --> 被退回: 审核不通过
    被退回 --> Plus审核: 换一批账单再传（默认）
    被退回 --> Express: Skip（放弃 Plus，按 Express 借）
    Plus --> Plus: 删账单也不降级
```

- **只升不降**（owner）：Plus 删掉账单也还是 Plus，因为账单已经人工审核过。唯一的例外是还没成为 Plus 的申请人：账单被退回时可以 Skip 变成 Express（owner）。
- **Plus 身份何时生效**（我的默认）：至少一份**必传类**账单（信用卡账单 / 其他借款 App 账单）审核通过时生效，和借款是否批下来是两件事。生效后：首页和 Account 显示 Plus 徽标（owner），额度重新评估。
- **额度提升的表现**（我的默认）：Plus 提的是长期额度，现有的 Credit limit increase 动画是按临时额度做的（有到期日），而且已有动画不改。所以这一轮升级后只更新额度页和首页卡上的数字，加一条 Inbox 消息；提额动画和升级动画后续一起补（owner：动画后续补）。
- **被退回**（owner）：默认引导换一批账单再传；页面上另有一个 **Skip**，点了就变成 Express，按 Express 的填资结果继续借款（不用重新填资）。之后仍可从升级入口再传账单升 Plus。退回原因显示在上传结果页和 Inbox。
- **Bills only 申请借款**（owner）：走现有填资流程。我的默认：如果他在 Bills 里已经有审核通过的必传类账单，填资后直接提交，不再上传；没有就在填资后插上传步骤。提交后变成 Plus 申请人，出现 Payment tab。

---

## 3. 注册后的流程

```mermaid
flowchart TD
    R[注册完成] --> C{选择页}
    C -->|Choose Express / Skip| E1[现有流程：Your loan estimate → Basic info → ID → Check the details → Selfie → Trusted contact]
    E1 --> E2[Submit → 审核约 15 分钟 → 出额 → 下单 → 放款]
    C -->|Choose Plus| P1[同一套填资：estimate → … → Trusted contact]
    P1 --> P2[上传账单<br/>必传：信用卡账单 或 其他借款 App 账单（至少 1 份）<br/>选传：工资单、银行流水、水电话费]
    P2 --> P3[Submit → 人工审核 2–12 h<br/>首页显示 审核中 状态]
    P3 -->|通过| P4[Plus 徽标 + 出额 → 下单 → 放款<br/>账单进入 Bills 日历]
    P3 -->|不通过| P5[退回原因 → 换一批再传]
    P5 --> P2
    P5 -->|Skip| E2
    C -->|Only track my bills| B1[Bills tab 空状态：上传 或 手填第一笔账单]
```

- 选 Plus 时顺序是**先填资、再上传**（owner），所以 Express 和 Plus 共用一条填资主流程，Plus 只多最后一步。
- 选择页只出现一次；注册后中途退出再回来，停在上次的步骤，不再看选择页（我的默认）。

---

## 4. 底部导航：两版都做（owner）

### 版本 A：四个 tab，Payment 保留

| 模式 | Tab（从左到右） |
|---|---|
| Express / Plus | Home · Payment · **Bills** · Account（Bills 在第三位，owner） |
| Bills only | Home · **Bills** · Account（去掉 Payment，owner） |

- Payment 不变：期次勾选、还款券、pay page。
- Bills 里的 PeraSure 借款只是一行（置顶），点 **Pay** 跳到 Payment tab（见第 7 节）。

### 版本 B：三个 tab，Payment 并进 Bills

| 模式 | Tab |
|---|---|
| 所有模式 | Home · **Bills** · Account |

- Bills 顶部是 PeraSure 借款区（有借款时）：现有 Payment tab 的期次列表、还款券、Pay 按钮整块搬进来；下面是日历和外部账单。
- 好处：还钱的地方只有一个，Bills only 和借款用户的导航一样。代价：Bills 页更长，还 PeraSure 的钱多一层滚动；Payment 现有的进入路径（首页还款卡、Inbox、Push）都要改指向。

```mermaid
flowchart LR
    subgraph A[版本 A]
      A1[Home] --- A2[Payment] --- A3[Bills] --- A4[Account]
    end
    subgraph B[版本 B]
      B1[Home] --- B2[Bills<br/>PeraSure 借款区 + 日历] --- B3[Account]
    end
    subgraph C[Bills only（两版相同）]
      C1[Home<br/>只有 Check my limit] --- C2[Bills] --- C3[Account]
    end
```

- 新 tab 图标我先画一个临时的（日历 + 账单），后续你单独设计替换（owner）。
- 原型里用 Tune 切换 A / B。

---

## 5. Bills tab 的结构

### 5.1 不同模式进来看到什么

| 谁 | 第一次进 Bills |
|---|---|
| Express，还没传过账单 | **好处介绍页**（owner）：标题讲用户得到什么（所有账单在一个日历里、到期前提醒、传账单可以升级 Plus），主按钮 **Upload a bill**；次按钮 **Add one by hand**（我的默认：手填也能用工具，但不算升级） |
| Plus | 日历 + 列表（他的账单在审核通过后就在里面） |
| Bills only | 空状态：**Upload a bill** / **Add one by hand** |
| 任何人，有账单在审核中 | 顶部一条：**2 bills in review · usually within 2–12 hours**；审核中的账单不进日历（owner：审核完才出现） |

### 5.2 主页面（有账单时）

```
┌───────────────────────────────┐
│ Bills                  [+]    │  标题 + 添加
│ December 2026      Today  ▦/☰ │  月份 · Today · 切换（位置照 Apple Calendar）
│ Due this month ₱18,450        │  本月汇总：应还 / 已还进度条
│ ██████████░░░░  Paid ₱6,200   │
│ 2 bills in review ›           │  （有审核中时）
├───────────────────────────────┤
│ S  M  T  W  T  F  S           │  月视图，照 Apple Calendar 做
│ 1  2  3  4• 5  6  7           │  每个平台一种颜色的圆点
│ 8  9 10 11 ⓬•• 13 14          │  选中、今天、切月都按 Apple Calendar
├───────────────────────────────┤
│ Thu, Dec 12                   │  选中日期的账单（上下同屏，owner）
│ ▌PeraSure  2/4   ₱1,575  Pay  │  PeraSure 借款置顶，只在列表里（owner）
│ ▌BPI Visa  Statement ₱8,200   │  信用卡：本期应还、最低还款分开（owner）
│             Minimum ₱850      │
│ ▌GLoan     3/6   ₱2,100 Overdue│  逾期用文字标签（owner）
└───────────────────────────────┘
```

- **日历直接照 Apple Calendar 做**（owner）：iPhone 自带「日历」App 的月视图和「月视图 + 当天列表」模式。切月的手势、Today 按钮、选中日和今天的样子、日期下的圆点、列表和日历的切换方式，都按它来，以 iPhone 实机为准。不套 UI UX Pro Max 的规则（owner），也不用 Mobbin 里的其他日历参考。
- 和 Apple Calendar 不同的只有这些（owner）：圆点用平台颜色，PeraSure 也只是一个圆点；可以看的月份从最早一期账单到最后一期账单。
- `PS.DatePicker` 的日期格可以复用一部分（owner），但交互以 Apple Calendar 为准。
- **列表视图**（owner：可切换）：按日期从近到远分组，逾期的放最上面（我的默认）。
- **本月汇总**（owner：要）：本月应还、已还、进度；点开看按平台分的金额（我的默认）。
- **周期账单**（owner）：分期账单传一次，后面的期次自动生成；信用卡按月一期。

### 5.3 账单详情

- 平台、类型、第几期 / 共几期、金额（信用卡：本期应还 + 最低还款）、到期日、来源（**Uploaded · checked by us** / **Added by you**）。
- **Mark as paid** / **Undo**（owner：用户手动标记）。信用卡标记时选「全额 / 最低还款 / 其他金额」，其他账单一步确认；标记后 toast 给 Undo（我的默认）。PeraSure 借款不能手动标记，只能真的还（我的默认）。
- **Edit**：只有手填的账单能改（owner）。上传的账单只能删、标记已付。
- **Delete**（owner：可以删）。
- **Reminders**：开关，3 天前 / 1 天前 / 当天（owner）；每个平台单独一条提醒，不和 PeraSure 的还款提醒合并（owner）；渠道：Push、SMS、Inbox（owner）。
- PeraSure 借款的详情：就是现有 payment detail，不另做（我的默认）。

### 5.4 添加账单

```mermaid
flowchart TD
    A[+ 添加] --> B{怎么加}
    B -->|Upload| U1[选类型：信用卡账单 / 借款 App 账单 / 水电话费 / 其他]
    U1 --> U2[拍照 / 相册 / PDF，可多张]
    U2 --> U3[Submit → 审核中 2–12 h]
    U3 -->|通过| U4[进入日历；Push：Your bill is in your calendar]
    U3 -->|不通过| U5[原因 + 重新上传]
    B -->|Add by hand| H1[平台、类型、金额、到期日<br/>分期：共几期、每月几号<br/>信用卡：本期应还 + 最低还款]
    H1 --> H2[马上进入日历，标 Added by you]
```

- 手填可以用，但**不算升级材料**（owner）。
- **工资单、银行流水**（我的默认）：它们没有到期日，不进日历；作为升级材料存在 **Documents** 里（Bills 页右上角菜单或 Account 里能看到），只有水电话费这类有到期日的进日历。

### 5.5 已付账单的历史

- 已付账单不放进现在 Account 里的 Loan history（owner），在 Bills 里新开一个 **Paid bills**（owner：第三方历史）。入口：列表视图底部和右上角菜单（我的默认）。
- PeraSure 自己的已还期次仍在现有 Loan history 里。

```mermaid
flowchart TD
    T[Bills tab] --> S[本月汇总 → 按平台明细]
    T --> V[日历 / 列表]
    V --> D[账单详情]
    D --> D1[Mark as paid / Undo]
    D --> D2[Edit（仅手填）]
    D --> D3[Delete]
    D --> D4[Reminders]
    V --> PS[PeraSure 借款行 → Pay]
    T --> ADD[+ 添加：Upload / Add by hand]
    T --> REV[In review 列表]
    T --> HIS[Paid bills]
    T --> DOC[Documents：工资单、银行流水]
```

---

## 6. 首页和升级入口

| 位置 | Express | Plus | Bills only |
|---|---|---|---|
| Home | 现有内容 + **Bills 宣传卡**（owner）→ Bills 好处介绍页 | 现有内容 + Plus 徽标 + **近期到期卡**（例：2 bills due this week）→ Bills（我的默认） | 只有未填资的 **Check my limit**（owner） |
| Account | **Upgrade to Plus** 入口（owner） | Plus 徽标（owner） | 填资入口 |
| 额度页（credit limit hub） | 升级入口（owner） | — | — |
| 借款被拒页 | 升级入口（owner），**措辞见下** | 换一批账单 | — |
| Bills tab | 本身就是入口（owner） | — | — |

- **被拒页的措辞**（我的默认）：语气规范要求难过的时候不推销。所以被拒页不写「升级拿更高额度」，而是一句事实：「Adding a credit card or loan app bill gives us more to go on when you apply again.」按钮 **Add a bill**，放在 **Got it** 下面做次按钮。
- Express 升级时上传的页面和 Plus 流程里的上传页是**同一个**（owner）。上传后 Express 用户照常借款，不用等审核。

```mermaid
flowchart LR
    H[Home 宣传卡] --> I[Bills 好处介绍页]
    AC[Account] --> UP
    CL[额度页] --> UP
    RJ[被拒页] --> UP
    I --> UP[上传账单页（和 Plus 流程同一页）]
    UP --> RV[审核中 2–12 h]
    RV -->|通过| PL[Plus 徽标 + 额度重新评估<br/>（动画后续补）]
    RV -->|不通过| UP
```

---

## 7. 快速还款（PeraSure 借款）

版本 A（owner：选 c）：

```mermaid
flowchart LR
    B[Bills 列表里的 PeraSure 行] -->|Pay| P[跳到 Payment tab]
    P --> T{从哪一期点进来}
    T -->|最近一期| T1[只勾第 1 期（最早未还）]
    T -->|第 k 期（日历里点后面的期）| T2[自动勾第 1…k 期]
    T1 --> C[还款券自动分配到已勾的期次]
    T2 --> C
    C --> PAY[现有 pay page]
```

- 默认**只勾第一笔**（owner）。注意：这和 Payment tab 现在的默认勾选不同（`RC.defaultSelection` 会为了用掉券多勾几期）。从 Bills 跳过来时不多勾，只在已勾的期次上自动用券（`RC.assign`）（owner：自动应用）。
- 点第 k 期时连带勾前面的期次（owner），和现有「不能跳着还」的规则一致。
- 可能有多笔 PeraSure 借款（owner）：每笔一行，都置顶，各自有 Pay。（我的默认）原型保持现在的一笔借款（「一套数字」只有 `CS.current`，改成多笔会牵动 Payment tab 和所有读它的页面）；多笔的样子只在 Figma 里画一个状态。
- **PeraSure 行在哪里出现**（owner 已确认）：日历上只是一个圆点；日期列表最上面固定一行「下一期要还的 PeraSure」（不管选的是哪天）；选中的日期正好有 PeraSure 后面的某一期时，这一期也出现在当天列表第一行，点 Pay 勾 1…k 期。列表视图里 PeraSure 每期按日期分组，和其他账单一样。
- 版本 B：PeraSure 借款区就在 Bills 里，Pay 直接打开 pay page，勾选规则相同。

---

## 8. 原型里要加的（Tune）

| Tune 项 | 值 |
|---|---|
| Mode | Express / Plus / Bills only / 未选（看选择页） |
| Plus review | 审核中 / 通过 / 被退回 |
| Bills | 没有 / 有（含逾期、信用卡、分期、手填） / 有审核中 |
| Nav | 版本 A（4 tab）/ 版本 B（3 tab） |

和现有 Tune 的组合（我的默认）：

- Plus 审核中是**新的首页状态**（讲的是「我们在看你的账单」），不是现有借款的 in review 换文案；Plus 被退回也是新状态（「换一批账单」，带 Skip），和现有借款 not approved 分开。
- Mode = Bills only 时，Account 状态固定为「未填资」，Loan 固定为「无借款」，Tune 里这两项变灰。
- Mode = Express / Plus 时，现有 Account / Loan 状态照常可切。

账单样例数据和现有「一套数字」一样放在一个数据文件里（例如 `prototypes/app/bills-data.js`），屏幕上不写死金额。PeraSure 借款的数字仍来自 `coupons-data.js`。

---

## 9. 对照 UI UX Pro Max 规则（ui-ux-pro-max-skill 的 UX 规则库与移动端检查表）

只取和这次 IA 有关的；颜色、字体沿用 PeraSure token，不用它推荐的配色。

| 规则 | 落到这里 |
|---|---|
| 日历 | **不适用**：日历直接照 Apple Calendar（owner），不按这些规则改 |
| 状态不能只靠颜色（Color only / Compact label semantics，High） | 账单列表每行写平台名；逾期用文字标签（owner 已定） |
| 底部导航 ≤ 5 项、当前项要明显（Navigation） | 版本 A 4 项、版本 B 3 项，都符合；Bills only 少一个 tab 时选中态位置会变，切模式后回到 Home |
| Onboarding 要能跳过和返回（User freedom） | 选择页有 Skip（= Express）；Plus 流程每步能返回，返回到选择页时可以改选（注册后还没提交时） |
| 多步流程显示进度（Progress indicators） | Plus 流程在现有填资的步骤条上多一步「Bills」，用户看得到比 Express 多了哪一步 |
| 等待提示要和等待时长相称（Loading indicators） | 2–12 小时的人工审核不用转圈：审核中用状态卡 + 预计时间，审核完发 Push / SMS / Inbox，用户可以离开 |
| 提交要有反馈、失败要说怎么办（Submit feedback / Actionable errors / Persistent errors） | 上传失败留在原页、保留已选文件、写清原因（文件太大、看不清）；审核退回的原因一直显示到重新上传 |
| 可撤销的操作给 Undo，不弹确认（Undo for reversible actions） | Mark as paid 直接生效，toast 里给 Undo |
| 删除要确认并写出删的是什么（Confirmation dialogs，High） | 删除账单弹确认，写平台名和期次；上传的账单删了要重新上传、重新审核，要在确认里说明 |
| 表单：可见标签、逐项报错、失败不清空、离开前提醒（Forms） | 手填账单表单按这些做；中途离开提示「放弃这笔账单？」 |
| 空状态要讲清楚并给动作（Empty states） | Bills only 空状态、Express 好处介绍页、某天没账单（「Nothing due this day」+ 回到 Today） |
| 固定栏不遮内容、安全区（Safe-area / Scroll and fixed element） | 账单列表能滚到 tab bar 上面 |
| 大字号、减少动效（Pre-delivery checklist） | 账单列表、上传页、表单沿用 app 现有的文字缩放规则 |

## 10. Mobbin 参考（全文：[2026-12-11-bills-planner-mobbin.md](2026-12-11-bills-planner-mobbin.md)）

Mobbin 连接器只能搜 iOS 和 Web，所以参考都是 iOS；img 链接 2027-01-10 前后失效，Mobbin 链接长期有效。从参考里拿来、已经写进上面各节或在这里补充的（都是我的默认）：

| 主题 | 参考 | 拿来做什么 |
|---|---|---|
| 日历 | — | 不用 Mobbin 参考，直接照 Apple Calendar（owner）。报告第 1 节的日历参考（Todoist、Binance 等）作废 |
| 账单列表 | [Quicken](https://mobbin.com/screens/f8776143-92ee-4bd5-a60e-c7738fe7982d) | 列表视图按「已过期 / 接下来」分组，已付的带 Paid 标签 |
| 本月汇总 | [Monzo](https://mobbin.com/screens/24c65fbd-9687-4275-8daf-7209aa53771c)、[Copilot](https://mobbin.com/screens/9b90fb9b-60eb-4a4c-9755-56c0ae9e2893) | 两个数：本月应还、还剩多少；细进度条；有逾期时才出现红色的逾期笔数 |
| 信用卡详情 | [Neo Financial](https://mobbin.com/screens/44fedaf0-82d4-4a63-b281-cbe936f74774)、[CRED](https://mobbin.com/screens/7ef44b74-00e1-41f0-b179-67bcec31f7d9) | 本期应还、最低还款、到期日分三行；标记已付时选「全额 / 最低 / 其他金额」 |
| 自己的借款置顶 | [Afterpay](https://mobbin.com/screens/115f6997-c972-44b9-ae4d-2800edae99b2)、[Afterpay 分期](https://mobbin.com/screens/896a8f02-33b2-45e2-8d85-2d30cba028b8) | PeraSure 行：金额、到期日、Pay；分期写「2 of 4」。**PeraSure 借款不能手动标记已付**，只能真的还 |
| 添加 / 提醒 | [Ubank 表单](https://mobbin.com/screens/55159261-5d57-4058-b4cb-8e865f902fe3)、[Ubank 提醒](https://mobbin.com/screens/f44914b4-e2c7-4a4b-ba70-85398394cd50) | 提醒开关放在添加表单里；每个账单一个开关；三个时间点默认全开；第一笔账单保存后再请求通知权限；分期保存后提示「6 payments added」 |
| 选择页 | [Klarna](https://mobbin.com/screens/36cc0a64-52e3-4871-8e24-7b4e427bfda9)、[Wise](https://mobbin.com/screens/6d1da650-099b-49e3-9d36-548586081ca3)、[GoPay Basic vs PLUS](https://mobbin.com/screens/9f6969fd-335a-40cf-9dc1-67c6f705ce1d)、[Tiimo](https://mobbin.com/screens/af16b031-b00b-4220-9a50-1c9df0b5d1b1) | 两张卡同样三项、同样顺序：额度 / 时间 / 要准备什么；Recommended 压在 Plus 卡的上边框；流光是边框上慢慢扫一次；Only track my bills 是卡片下的文字链接；右上角 Skip |
| 好处介绍页 / 首页卡 | [Chime](https://mobbin.com/screens/61867328-6097-42ca-846c-03cbc9d63d3c) | Express 用户的 Bills 好处页：模糊的日历预览 + 三条好处 + Upload a bill + Add one by hand；首页宣传卡可以关掉，不弹窗 |
| 上传 | [Cleo AI](https://mobbin.com/screens/79bc88c8-16d5-4d07-b2ff-3df2811fb272) | 必传、选传分两组；虚线添加格；每个文件一行（勾 + 删除）；写明「Screenshots are fine」 |
| 审核中 | [Mercury](https://mobbin.com/screens/ec7b66ef-59c2-495b-9872-7f17f40c5c52)、[Revolut Business](https://mobbin.com/screens/785cad2b-1c55-4a83-adfb-cafb61d01340) | 三步状态：Sent → In review（usually 2–12 hours）→ Done，写明结果通过 App 和 SMS 通知；首页和 Bills 都显示；退回时原地出现 Upload again |
| 升级入口 | [KOHO 额度阶梯](https://mobbin.com/screens/b89b6b59-7a02-425f-8e28-63bc6c903be6)、[KOHO 被拒页](https://mobbin.com/screens/97416436-95bf-4d43-97eb-3b183a33fc45)、[Cleo AI](https://mobbin.com/screens/c330c3f7-92f0-4323-8260-19342d065716) | 额度页把 Plus 画成「下一档」；被拒页给一条可做的事 + 不承诺结果（「we can't guarantee this」），和第 6 节被拒页措辞一致 |
| 身份标识 | [foodpanda PRO](https://mobbin.com/screens/a4d687dc-8538-414d-b4a9-e87c5a2501a9) | 名字旁边的 Plus 小标签；Account 里写「Plus since <date>」+ 一行权益 |
| 4 个 tab | [Affirm](https://mobbin.com/screens/a824546f-dd54-4a03-8445-2dd6abef872f) | 同类产品把这个 tab 叫 Payments / Manage；有到期或逾期时 tab 图标上加小红点 |

Mobbin 没有的：Android；GCash、Maya、Atome、Tala 等本地产品；「即时借款 vs 人工审核高一档」的选择页；只上传、不识别的账单上传（参考里都是扫描识别）；流光动效（Mobbin 只有静态图）。

## 11. 之后的顺序（owner：a → b/c 都做）

1. 这份 IA 确认。
2. Figma（*Design - Rebranding*）：选择页、Bills 各状态、上传与审核、首页卡片、Account 徽标；新组件先做组件，所有值绑 token。两版导航（我的默认）：只有两版不同的页面画两套（tab bar、Bills 主页、Pay 跳转、版本 B 的 PeraSure 借款区），其他页只画版本 A。
3. 原型：`prototypes/app` 加选择页、Bills tab、两版导航、Tune 项；新组件先进 `shared/ps-ui` 和 gallery。

---

## 已确认（owner，2026-12-11）

1. 名字用方案 1：**Express / Plus / Bills**，选择页文字按钮 **Only track my bills**，身份标识 **Plus**。
2. Plus 账单被退回：默认换一批账单重传，也可以 **Skip** 变成 Express（见第 2、3 节）。
3. Express 用户可以在 Bills 里手填账单，手填后 Bills 变成日历页，身份仍是 Express。
4. 工资单、银行流水不进日历，放在 Documents。
5. 被拒页的升级入口用一句事实 + 次按钮 **Add a bill**。
6. Bills only 用户上传的账单也走 2–12 小时人工审核。
7. PeraSure 置顶行固定显示「下一期」，不管选的是哪天。
8. 版本 B 里 PeraSure 借款区放在日历上面。

## 2026-12-11 · Bills as a tool: List · Calendar · Insights (branch `feat/bills-monzo`)

Owner's ask: make the Bills page like Monzo Trends — tabs at the top to pick List, Calendar or Insights; Insights shows what's left to
repay (the repayment pressure) the way Monzo shows a balance. Approved plan (owner: "Go ahead"):

- **Why:** Bills is a tool. The list, the calendar and the totals were spread over a tab and two pages; one page with three views makes
  each a tap away.
- **List** = the old Bills tab without "View calendar". **Calendar** = the old calendar page's month and day sheet (the sheet docks above
  the tab bar); the page `bills-calendar` is gone. The two `BillsStats` cards move out of the calendar; their numbers live in Insights.
- **Insights** = Month | Year. Month: a line of what's left to repay at the end of each day (solid to today, dashed estimate after,
  an overdue payment stays in the line), touch a day to read it. Year: a bar per month (paid / still to pay). Then a breakdown: due,
  paid, coming up, overdue, the heaviest week (or month). No "Left to spend": we don't know income or balance.
- **Kept as they were:** the header (⋯, the wallet + add pill), Your loans and the product pages.
- **Approaches weighed:** the calendar staying its own page with Insights as another page (rejected: three places again); tabs with
  the charts drawn by a library (rejected: no chart library in `vendor/`, and the two charts are small enough to draw in SVG).
- **Left to the builder:** the chart's exact look within tokens (`--border-accent-emphasis` line, `--bg-accent-muted` bars).
- **Follow-up (owner, same day):** the tabs are a new small component (`ViewTabs`, Monzo's icon pills) that scrolls with the page,
  not part of the header; the picked Year bar has a brand-green ring.
