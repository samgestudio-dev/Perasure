/* PeraSure Dev Mode — the iteration record (written with every requirement; the rules are in .claude/skills/perasure-iteration-log).
   One entry per iteration, newest first:
   { id            folder of its runnable snapshot in devmode/snapshots/ and the git tag devmode-<id>
     label         'v1.0' for a major version; 'v1 · 2026-11-20 · PHL-123' for an iteration ('无 Jira 单号' when there is none)
     major         1, 2 … (only a large redesign starts a new one)
     date          'YYYY-MM-DD'
     jira          { key, title, url } or null
     title         one line: what this iteration is — { zh, en } (the platform switches language)
     summary       a few sentences for designers and developers — { zh, en }
     changes: [ { type: 'ui' | 'motion', action: 'add' | 'edit' | 'remove', pages: [page ids], components: [names],
                  title: { zh, en }, detail: { zh, en } (values before → after where it helps), figma: ['10842:29606'] } ] }
   A global iteration (tokens / global components, owner 2026-11-17) adds: overview 'iterations/<id>/' (its folder in devmode/: visual/report.json +
   before | after | difference pictures, shown on the iteration's page), doc 'devmode/iterations/<id>/README.md' (the brief for developers' AI,
   returned by the MCP get_iteration) and tokens '<token version>'.
   The page ids are devmode/data/pages.js's; the component names are PS.<Name> without "PS.". */
window.DM_ITERATIONS = [
  {
    id: 'v1-20261211-n1', label: 'v1 · 2026-12-11 · 无 Jira 单号', major: 1, date: '2026-12-11', jira: null,
    title: { zh: '账单管理：Bills tab、注册后选择产品（Express / Plus / 只管账单）、Plus 升级（原型）', en: 'Bill management: a Bills tab, a product choice after sign-up (Express / Plus / Bills only) and the move to Plus (prototype)' },
    summary: { zh: '新增第 4 个 tab「Bills」：像 Apple Calendar 一样按月看所有账单（外部上传 / 手填 + PeraSure 借款），可标记已付（可撤销）、设提醒、删除；PeraSure 的期次可以直接点 Pay，进入还款页时勾到这一期为止。注册后选一次产品：Express（直接借）、Plus（上传信用卡或借款 App 账单，人工审核 2–12 小时，额度通常更高）、Only track my bills（只用账单工具）。Express 可以从首页、Account、额度页上传账单升级；只管账单的用户申请借款时上传账单进入 Plus。版本 B（Tune → Navigation）把还款放进 Bills、只有 3 个 tab。Tune 默认值下原有页面不变。',
      en: 'A fourth tab, Bills: every bill on one month calendar, like Apple Calendar — bills you upload or type in, plus your PeraSure loan. Mark a bill as paid (with Undo), set its reminders, or delete it; Pay on a PeraSure payment opens Payment with every payment up to that one ticked. After sign-up you choose once: Express (borrow now), Plus (add a credit card or loan app bill, checked by hand in 2–12 hours, usually a higher limit) or Only track my bills. Express can move up to Plus by adding a bill from Home, Account or the credit limit page; Bills only moves up by applying for a loan. Version B (Tune → Navigation) puts repaying inside Bills with three tabs. With Tune’s defaults every existing page stays as it was.' },
    changes: [
      { type: 'ui', action: 'add', pages: ['bills', 'bill', 'bill-delete', 'bills-month'], components: ['BillsCalendar', 'BillDot', 'BillRow', 'BillsSummary', 'BillsDay', 'BillsPromo', 'Switch'],
        title: { zh: '新 tab：Bills（日历 / 列表、详情、删除）', en: 'New tab: Bills (calendar / list, detail, delete)' },
        detail: { zh: '日历照 Apple Calendar：月份、Today、‹ ›、左右滑；每天最多 3 个平台色圆点；今天绿字、选中深蓝圆（今天被选中为绿圆）。下方固定显示 PeraSure 下一期，再是选中日的账单。列表：逾期在前，再按日期。详情 sheet：类型、期数、金额（信用卡分 Statement / Minimum）、到期日、状态、来源、3 个提醒开关、Mark as paid（信用卡可选全额 / 最低 / 其他金额）、手填账单可编辑、Delete 先确认。未知金额显示「Amount not set」，不算 0。',
          en: 'The calendar follows Apple Calendar: month, Today, ‹ ›, swipe sideways; up to 3 platform-coloured dots a day; today in green text, the selected day on a navy circle (green when it is today). Under it the next PeraSure payment, then the selected day’s bills. List: overdue first, then by date. Detail sheet: type, payment n of N, amount (Statement / Minimum for cards), due date, status, where it came from, 3 reminder switches, Mark as paid (cards: full / minimum / other amount), Edit for bills typed in, Delete after a confirm. An unknown amount reads “Amount not set” and never counts as 0.' } },
      { type: 'ui', action: 'add', pages: ['bill-add', 'bill-manual', 'bill-upload', 'bill-sent', 'bills-review', 'paid-bills', 'documents'], components: ['ReviewSteps'],
        title: { zh: '添加账单：手填、上传、审核中、已付、文件', en: 'Adding bills: by hand, upload, in review, paid bills, documents' },
        detail: { zh: '手填：平台、类型、金额（信用卡加最低还款）、到期日、借款 App 的期数、提醒；保存后回到 Bills 并选中第一期，toast「3 payments added」。上传：选类型、拍照 / 相册 / 文件（截图也行）→「We’ve got your bill」；审核中的账单不进日历，状态用 ReviewSteps（Sent → In review → On your calendar）。',
          en: 'By hand: platform, type, amount (plus minimum for cards), due date, number of payments for loan apps, reminders; saving returns to Bills on the first payment with “3 payments added”. Upload: pick the kind, then camera / photos / files (screenshots are fine) → “We’ve got your bill”; bills in review stay off the calendar, with ReviewSteps (Sent → In review → On your calendar).' } },
      { type: 'ui', action: 'edit', pages: ['payment', 'bills'], components: ['Toasts'],
        title: { zh: '从 Bills 还款：勾到点的那一期', en: 'Paying from Bills ticks up to the payment you tapped' },
        detail: { zh: '之前：只能在 Payment tab 还款，默认勾选按券数。之后：Bills 里 PeraSure 期次的 Pay → Payment，勾选这一期和它之前所有未还的期次，每期配最省的券；直接打开 Payment tab 仍是原来的默认勾选。版本 B：Bills 顶部就是还款列表。Toast 支持一个操作按钮（Undo）。',
          en: 'Before: repaying only from the Payment tab, ticks by coupon count. After: Pay on a PeraSure payment in Bills opens Payment with that payment and every unpaid one before it ticked, each with its best coupon; opening the Payment tab yourself keeps the old default. Version B: the repay list sits at the top of Bills. Toasts can carry one action (Undo).' } },
      { type: 'ui', action: 'add', pages: ['choose', 'permission'], components: ['ProductChoice'],
        title: { zh: '注册后选择产品', en: 'Choosing a product after sign-up' },
        detail: { zh: '权限页之后（Tune → Product: Not chosen yet）：Express 和 Plus 两张卡左右对比，三项同样顺序（额度 / 时间 / 要准备什么），Plus 卡上边框压 Recommended、边框流光扫一次（减少动态时不动）；下面文字链接 Only track my bills；右上 Skip = Express；返回键不回到验证码。',
          en: 'After permissions (Tune → Product: Not chosen yet): Express and Plus side by side with the same three facts in the same order (limit / time / what you need); “Recommended” sits on Plus’s top edge and a light runs round its border once (still with reduced motion); “Only track my bills” under them; Skip (top right) = Express; Back can’t return to the code page.' } },
      { type: 'ui', action: 'add', pages: ['plus-upload', 'home', 'account', 'inbox', 'kyc-contact'], components: ['PlusBadge', 'StateCard', 'Profile'],
        title: { zh: 'Plus：上传账单、审核三种结果、Skip、Plus 标签', en: 'Plus: adding bills, the three check results, Skip, the Plus mark' },
        detail: { zh: '申请最后一步提交后（选了 Plus / 只管账单）：上传页「Required · add at least one」信用卡或借款 App 账单，「Optional」工资单 / 银行流水 / 水电账单。首页：审核中「We’re checking your bills」+ ReviewSteps；被退回「We couldn’t use these bills」+ Upload other bills + Skip（回到 Express，toast「You’re on Express now」）；通过：Logo 和 Account 名字旁 Plus 标签，「Plus since Nov 12, 2026」，Inbox 两条新消息。StateCard 加可选次按钮 second，Profile 加可选 badge / sub（默认关）。',
          en: 'After the application’s last step (Plus or Bills only): the upload page, “Required · add at least one” credit card or loan app bill, “Optional” payslip / bank statement / utility bill. Home: in review “We’re checking your bills” + ReviewSteps; sent back “We couldn’t use these bills” + Upload other bills + Skip (back to Express, “You’re on Express now”); approved: the Plus mark beside the logo and the Account name, “Plus since Nov 12, 2026”, two new Inbox messages. StateCard gets an optional second button, Profile an optional badge / sub (off by default).' } },
      { type: 'ui', action: 'add', pages: ['home', 'account', 'hub'], components: ['BillsNudge'],
        title: { zh: '各产品首页和升级入口', en: 'Home by product and the ways to move up' },
        detail: { zh: 'Express 首页：可关掉的 Bills 卡。Plus 首页：「N bills due this week」（7 天内，没有就不显示）。只管账单首页：只有 Check your limit。Account：Express 加 Upgrade to Plus，只管账单加 Check your limit，所有人加 Documents。额度页（Express）：「Add a bill to raise your limit · Plus usually comes with a higher limit」。申请未通过：StateCard 加一句和次按钮 Add a bill，不写升级和额度。',
          en: 'Express Home: a Bills card you can close. Plus Home: “N bills due this week” (next 7 days; none, no card). Bills only Home: just Check your limit. Account: Upgrade to Plus (Express), Check your limit (Bills only), Documents (everyone). Credit limit page (Express): “Add a bill to raise your limit · Plus usually comes with a higher limit”. Not approved: one more sentence and a quiet Add a bill button — no upgrade, no limit promised.' } }
    ] },
  {
    id: 'v1-20261210-n1', label: 'v1 · 2026-12-10 · 无 Jira 单号', major: 1, date: '2026-12-10', jira: null,
    title: { zh: '首页还款卡：有还款券时显示「Coupon available · Save up to 25%」', en: 'Home payment card: a “Coupon available · Save up to 25%” pill when you have repayment coupons' },
    summary: { zh: '用户有还款券时，首页还款卡多一条绿色胶囊提示：Coupon available · Save up to 25%。显示的是所有还款券里面值最大的那张（券标题上的面值：百分比券显示 25%，固定金额券显示 ₱50）；只比数字大小，不看使用条件。没有还款券时不显示。胶囊和卡片内容一样宽、内容居中，所有样式都来自 token。Figma：新组件 CouponHint，PaymentCard 加了 Coupon 开关。',
      en: 'When you have repayment coupons, home’s payment card now says so: a green pill, “Coupon available · Save up to 25%”. It shows the biggest face value among all your repayment coupons, as the coupon’s title shows it (25% for a percent coupon, ₱50 for a fixed amount); the numbers alone are compared, not the conditions. With no repayment coupons, the pill isn’t there. It is as wide as the card’s content, centred, styled from tokens only. Figma: new component CouponHint; PaymentCard has a Coupon switch.' },
    changes: [
      { type: 'ui', action: 'add', pages: [], components: ['CouponHint'], figma: ['15498:10206'],
        title: { zh: '新组件 CouponHint', en: 'New component: CouponHint' },
        detail: { zh: '绿色胶囊，撑满容器、内容居中：券图标 16 · Coupon available（Caption/sm）· · · Save up to 25%（Label/sm-bold）。底色 bg/success-subtle，文字 fg/success-strong，圆角 Radius/full，上下 Spacing/Padding/xs、左右 Spacing/Padding/sm，间距 Spacing/Gap/xs；字放大时换行。不能点。',
          en: 'A green pill as wide as its container, content centred: coupon icon 16 · Coupon available (Caption/sm) · · · Save up to 25% (Label/sm-bold). Fill bg/success-subtle, text fg/success-strong, radius Radius/full, padding Spacing/Padding/xs × Spacing/Padding/sm, gap Spacing/Gap/xs; wraps at big text sizes. Not tappable.' } },
      { type: 'ui', action: 'edit', pages: ['home'], components: ['PaymentCard'], figma: ['11093:2765'],
        title: { zh: 'PaymentCard 新属性 coupon', en: 'PaymentCard: new coupon prop' },
        detail: { zh: '之前：没有还款券提示。之后：coupon（面值文字，如 25% / ₱50）有值时显示 CouponHint——普通布局在金额下面、分隔线上面；逾期带提示的布局在到期日下面、罚息提示上面。首页取 Tune → Repayment coupons 里所有券的最大面值（RC.top：纯数字比较，₱50 > 25%，免滞纳金券算 100%，同数字时显示 ₱ 金额；例：三张券 ₱50 / 20% / ₱100 → ₱100；None → 不显示）。',
          en: 'Before: no repayment coupon hint. After: with coupon (a face value such as 25% or ₱50) set, CouponHint shows — under the amount, above the divider; in the overdue layout with a notice, under the due date, above the penalty box. Home takes the biggest face value of the coupons in Tune → Repayment coupons (RC.top: plain numbers, ₱50 beats 25%, a late-fee waive counts as 100%, a tie shows the ₱ amount; e.g. ₱50 / 20% / ₱100 → ₱100; None → hidden).' } }
    ] },
  {
    id: 'v1-20261210-PHL-1699', label: 'v1 · 2026-12-10 · PHL-1699', major: 1, date: '2026-12-10',
    jira: { key: 'PHL-1699', title: '【025】品牌规范更新 - 配色调整', url: 'https://kylith.atlassian.net/browse/PHL-1699' },
    title: { zh: '业务逻辑按线上走（首页、借款、还款、账户）；提额动画换成 rebrand 配色', en: 'The business logic follows production (Home, Borrow, Repay, Account); the credit increase uses the rebrand colours' },
    summary: { zh: '对照 PHL-1699 开发分支，业务逻辑以开发（线上）为准，样式以 rebrand 为准。首页：借款审核中显示「Application in progress」卡片（不再显示额度卡）；放款失败时额度卡上的 Withdraw 置灰，上方说明原因。还款：金额抹去分位（₱1,331.25 → ₱1,331），旁边划掉精确金额；还款页默认只勾第一期。提额动画：背景 navy、提额标签文字绿色、全部文字 Hanken Grotesk。另外：借款确认未勾协议时 Confirm 可点并弹 Notice；收款方式未填完时 Continue 置灰；核对信息页 Next 始终可点；首页罚息已收时提示「Includes a ₱62.50 penalty」；还款明细多出本金和服务费；未登录不显示消息 New；消息类型都叫 Reminder；借款记录放款中显示 Under review、被拒显示 Failed；额度接口失败时显示空状态或 --，不再显示错误页。',
      en: 'Checked against the PHL-1699 dev branch: the business logic follows production (dev), the look follows the rebrand. Home: while a loan is in review you see “Application in progress” instead of the credit card; when a transfer failed, Withdraw on the card is off with a line saying why. Repay: amounts are cut to whole pesos (₱1,331.25 → ₱1,331) with the exact one struck beside it, and the Payment tab ticks only the first payment. Credit increase: a navy page, the increase in green and every text in Hanken Grotesk. Also: Confirm on the loan request works before the agreements are ticked and opens a Notice; Continue on Withdrawal methods is off until the method is complete; Next on Check the details is always on; once a penalty is charged, Home says “Includes a ₱62.50 penalty”; Payment detail lists principal and service fee; no New badge on Inbox before login; every message is a Reminder; Loan history calls a loan being paid out “Under review” and a refused one “Failed”; when the credit can’t be loaded you see the empty state or --, not an error page.' },
    changes: [
      { type: 'ui', action: 'edit', pages: ['home'], components: ['CreditCard', 'StateCard'],
        title: { zh: '借款审核中：额度卡 → Application in progress', en: 'Loan in review: credit card → Application in progress' },
        detail: { zh: '之前：额度卡 + 「You have updates on your loan」条。之后：StateCard（history 图标）「Application in progress」，没有更新条（和 user=review 的卡片一样）。',
          en: 'Before: the credit card + the “You have updates on your loan” strip. After: StateCard (history icon) “Application in progress”, no strip (the same card as user=review).' } },
      { type: 'ui', action: 'add', pages: ['home'], components: ['CreditCard'],
        title: { zh: 'CreditCard 新状态：申请未完成时 Withdraw 置灰', en: 'CreditCard: Withdraw off while a request is open' },
        detail: { zh: '新属性 disabled（Withdraw 用主按钮禁用样式 #EBEBEE / #8A8A9C）和 note（按钮上方说明，Caption/sm 12/16 白色，上下各 16）。放款失败：disabled + 「Change the withdrawal method for your current request before applying again.」；这时用共享卡片，不用 Withdraw 演示卡。更新条不变。',
          en: 'New props disabled (Withdraw in the primary disabled look, #EBEBEE / #8A8A9C) and note (a line above it, Caption/sm 12/16 white, 16 above and below). Transfer failed: disabled + “Change the withdrawal method for your current request before applying again.”; the shared card is used then, not the Withdraw demo’s card. The updates strip stays.' } },
      { type: 'ui', action: 'edit', pages: ['home', 'payment'], components: ['PaymentCard', 'PayBar'],
        title: { zh: '还款金额抹去分位，划掉精确金额', en: 'Amounts to pay cut to whole pesos, the exact one struck' },
        detail: { zh: '首页还款卡和还款页合计：₱1,331.25 → ₱1,331.00，旁边划掉 ₱1,331.25（抹零没改变金额时不划）。有还款券时仍划掉用券前金额。点 Repay 付的是抹零后的金额。',
          en: 'Home’s payment card and the Payment tab total: ₱1,331.25 → ₱1,331.00 with ₱1,331.25 struck beside it (nothing struck when the amount is already whole). With a repayment coupon the total before coupons is still the struck one. Repay pays the whole-peso amount.' } },
      { type: 'ui', action: 'edit', pages: ['payment'], components: ['Installment'],
        title: { zh: '还款页默认只勾第一期', en: 'Payment tab ticks the first payment only' },
        detail: { zh: '默认勾选：所有逾期期数（至少一期）→ 第一期（还款券多出的期数规则不变）。',
          en: 'Default ticks: every overdue payment (at least one) → the first one (the extra ones for repayment coupons are unchanged).' } },
      { type: 'motion', action: 'edit', pages: ['home'], components: ['CreditLimitIntro'],
        title: { zh: '提额动画：rebrand 配色和字体', en: 'Credit increase: rebrand colours and fonts' },
        detail: { zh: '背景和硬币阴影 #0D1620 → #000128；提额标签文字 #6FB8F5 → #8DE2A6（底色 #16304A 不变，和线上一致）；大金额 Reddit Sans、其余 Inter → 全部 Hanken Grotesk。动画本身不变。',
          en: 'Page and coin shadows #0D1620 → #000128; the increase text #6FB8F5 → #8DE2A6 (its pill stays #16304A, as in production); the big amount Reddit Sans and the rest Inter → all Hanken Grotesk. The motion itself is unchanged.' } },
      { type: 'ui', action: 'edit', pages: ['withdraw', 'loan'], components: [],
        title: { zh: '借款确认：未勾协议时 Confirm 可点，弹 Notice', en: 'Loan request: Confirm before the agreements are ticked opens a Notice' },
        detail: { zh: '之前：Confirm 置灰，点它滚到协议并抖动提示。之后：Confirm 是可点的绿色，点它弹出卡片「Notice — Please review and accept the loan agreements before confirming your withdrawal.」+ Okay（PS.Confirm 单按钮）。Withdraw demo 本身不变：宿主给 onUnagreed 时才这样。',
          en: 'Before: Confirm was off; a tap scrolled to the agreements and nudged them. After: Confirm is the green enabled button; a tap opens a card “Notice — Please review and accept the loan agreements before confirming your withdrawal.” with Okay (PS.Confirm, one button). The Withdraw demo itself is unchanged: this happens only when the host passes onUnagreed.' } },
      { type: 'ui', action: 'edit', pages: ['method'], components: ['Button'],
        title: { zh: '收款方式：没选完、没填账号时 Continue 置灰', en: 'Withdrawal methods: Continue off until it is complete' },
        detail: { zh: '之前：Continue 一直可点，点了才提示账号格式。之后：没选钱包 / 银行或账号为空时禁用（#EBEBEE / #8A8A9C）；格式检查不变。',
          en: 'Before: Continue was always on and checked the number when tapped. After: off (#EBEBEE / #8A8A9C) until a wallet or bank is picked and an account number is typed; the format check stays.' } },
      { type: 'ui', action: 'edit', pages: ['kyc-check'], components: ['Button'],
        title: { zh: '核对信息：Next 始终可点', en: 'Check the details: Next always on' },
        detail: { zh: '之前：有必填项为空时 Next 显示为灰（inactive），点了标出缺的项。之后：始终是绿色可点，点了照样标出缺的项。',
          en: 'Before: Next looked off (inactive) while a field was empty, and a tap marked what was missing. After: it is always the green button; a tap still marks what is missing.' } },
      { type: 'ui', action: 'edit', pages: ['home'], components: ['PaymentCard'],
        title: { zh: '首页逾期卡：罚息已收时说明已包含罚息', en: 'Home overdue card: says the penalty is included once charged' },
        detail: { zh: '之前：罚息收取后不显示提示，按钮在右下角。之后：红色提示「Includes a ₱62.50 penalty / We added it on Oct 29. Pay now to avoid another penalty.」带问号，按钮整宽（和未收罚息前的提示同一个样式）。',
          en: 'Before: no notice once the penalty was charged, and the button sat bottom right. After: the red notice “Includes a ₱62.50 penalty / We added it on Oct 29. Pay now to avoid another penalty.” with its help icon, and a full-width button (the same look as the notice before the penalty).' } },
      { type: 'ui', action: 'edit', pages: ['payment'], components: ['Rows'],
        title: { zh: '还款明细：多出本金和服务费两行', en: 'Payment detail: Principal and Service fee rows' },
        detail: { zh: '之前：Interest、Late payment fee。之后：Principal、Interest、Service fee、Late payment fee（弹层高出两行）。',
          en: 'Before: Interest, Late payment fee. After: Principal, Interest, Service fee, Late payment fee (the sheet is two rows taller).' } },
      { type: 'ui', action: 'edit', pages: ['account', 'inbox'], components: ['Menu', 'InboxItem'],
        title: { zh: '账户：未登录不显示消息 New；消息类型都叫 Reminder', en: 'Account: no Inbox New before login; every message is a Reminder' },
        detail: { zh: '之前：未登录时消息入口显示 New；额度消息标签是 System notification。之后：只有登录且有未读时显示 New；所有消息标签都是 Reminder。',
          en: 'Before: the Inbox row said New before login; the credit message was labelled System notification. After: New only when signed in with something unread; every message is labelled Reminder.' } },
      { type: 'ui', action: 'edit', pages: ['history'], components: ['HistoryRow'],
        title: { zh: '借款记录：放款中 → Under review，被拒 → Failed', en: 'Loan history: paying out → Under review, refused → Failed' },
        detail: { zh: '之前：Disbursing（绿）、Not approved（灰）。之后：Under review（和审核中同一个标签）、Failed（灰，rebrand 样式不变）。',
          en: 'Before: Disbursing (green), Not approved (grey). After: Under review (the same tag as in review), Failed (grey, the rebrand look kept).' } },
      { type: 'ui', action: 'add', pages: ['hub', 'credit', 'account'], components: ['HubCard', 'CreditLimitCard'],
        title: { zh: '额度加载失败：显示 -- 或空状态，不再显示错误页', en: 'Credit couldn’t load: -- or the empty state, no error page' },
        detail: { zh: '之前（Tune → 网络失败）：错误页 + Try again。之后：额度中心照常显示，卡片数字都是 --（新属性 HubCard unknown，环为空）；账户页额度卡 --（CreditLimitCard unknown）；额度记录显示该 tab 的空状态（No credit adjustments yet / No borrowing activity yet）。都没有重试。',
          en: 'Before (Tune → network error): the error page with Try again. After: the hub as usual with -- for every number (new HubCard unknown, an empty ring); the Account card shows -- (CreditLimitCard unknown); Credit history shows the tab’s empty state (No credit adjustments yet / No borrowing activity yet). No retry.' } }
    ] },
  {
    id: 'v1-20261209-n4', label: 'v1 · 2026-12-09 · 无 Jira 单号', major: 1, date: '2026-12-09', jira: null,
    title: { zh: '借款估算：提示卡片改成自动轮播，金额旁去掉编辑笔', en: 'Loan estimate: the reminder card now rotates by itself, and the amount has no pencil' },
    summary: { zh: '借款估算页的「A friendly reminder」不再是可展开 / 收起的卡片，改成固定高度的轮播卡：两条提示每 5 秒自动切换（最后一条后回到第一条），也可以左右滑动，下面的圆点跟随。新增第二条提示「Your choice. Your control.」，说明额度批下来后不会强制放款，由用户自己决定何时下单。金额旁的编辑笔去掉，金额只用滑块调。',
      en: 'On the loan estimate, “A friendly reminder” is no longer a card that opens and closes. It’s now one fixed-height card that shows two notes in turn: it moves on every 5 s (back to the first after the last), can be swiped, and has dots underneath. The new second note, “Your choice. Your control.”, says there’s no forced disbursement: you place your order when you’re ready. The pencil next to the amount is gone, so the amount is set with the slider.' },
    changes: [
      { type: 'ui', action: 'add', pages: ['kyc-estimate'], components: ['ReminderCarousel'], figma: ['11163:23146'],
        title: { zh: '新组件 ReminderCarousel：提示卡片轮播', en: 'New ReminderCarousel: the reminders rotate' },
        detail: { zh: '之前：Accordion small（可展开 / 收起，标题 Neutral/600）。之后：ReminderCarousel —— 卡片 328 × 146 固定高度（以最长一条为准），内边距 12 / 16；每条：28 px 品牌色图标块 + 标题（Medium 14/20，Fg/Default），12 px 下为正文（Body/sm 12/16，Fg/Subtle），正文到圆点 12 px；圆点：当前 24×6 #000128 40%，其余 6×6 #000128 8%，间距 4。每 5 秒切换（Smooth 弹簧），可滑动，按住 / 悬停 / 聚焦时暂停。第一条：heart「A friendly reminder」，第二条：shield「Your choice. Your control.」。Figma 组件 ReminderCarousel（Slide=1 / Slide=2，原型 5 秒自动切换）。',
          en: 'Before: Accordion small (opens and closes, title in Neutral/600). After: ReminderCarousel — one card, 328 × 146 fixed (the tallest note), padding 12 / 16; each note: a 28 px brand tile + its title (Medium 14/20, Fg/Default), the text 12 under it (Body/sm 12/16, Fg/Subtle), 12 from the text to the dots; dots: current 24×6 #000128 40 %, others 6×6 #000128 8 %, 4 apart. Moves on every 5 s (Smooth spring), swipeable, holds still while pressed, hovered or focused. Note 1: heart, “A friendly reminder”; note 2: shield, “Your choice. Your control.”. Figma component ReminderCarousel (Slide=1 / Slide=2, prototype moves on after 5 s).' } },
      { type: 'ui', action: 'remove', pages: ['kyc-estimate'], components: ['EstimateCard'], figma: ['11168:28858'],
        title: { zh: '金额旁的编辑笔去掉', en: 'No pencil next to the amount' },
        detail: { zh: '估算额度金额右侧的编辑笔 → 去掉。EstimateCard 新增 edit 属性（false = 不显示笔，传给 AmountCard），借款估算页传 edit: false；其他用到 AmountCard 的页面不变。',
          en: 'The pencil to the right of the estimated limit → removed. EstimateCard gains an edit prop (false = no pencil, passed on to AmountCard); the loan estimate passes edit: false. Other pages using AmountCard are unchanged.' } }
    ] },
  {
    id: 'v1-20261209-n3', label: 'v1 · 2026-12-09 · 无 Jira 单号', major: 1, date: '2026-12-09', jira: null,
    title: { zh: '选券弹窗：标题到第一张券的间距和 Figma 对齐', en: 'Coupon picker: the gap under the title matches Figma' },
    summary: { zh: '借款选券弹窗没有规则说明和借款信息时，标题下面多出 16 px 空白（空的 intro 区仍带着下边距）。现在 intro 只在有内容时出现，第一张券从弹窗顶部 80 px 开始，和 Figma 一致。',
      en: 'With no rule line and no loan summary, the loan coupon picker had 16 px too much space under its title (the empty intro still kept its bottom gap). The intro now appears only when it has something in it, so the first coupon starts 80 px from the top of the sheet, as in Figma.' },
    changes: [
      { type: 'ui', action: 'edit', pages: ['picker'], components: ['CouponPicker'], figma: ['11273:30212'],
        title: { zh: '标题到第一张券：96 px → 80 px', en: 'Title to the first coupon: 96 px → 80 px' },
        detail: { zh: '第一张券距弹窗顶部：96 px（空 .ps-picker__intro 的 margin-bottom gap-lg 16 px）→ 80 px。CouponPicker 只在传了 intro 或 loan 时才渲染 .ps-picker__intro；带 intro / loan 的用法不变。',
          en: 'First coupon from the top of the sheet: 96 px (the empty .ps-picker__intro kept its gap-lg 16 px margin-bottom) → 80 px. CouponPicker renders .ps-picker__intro only when intro or loan is passed; with them it is unchanged.' } }
    ] },
  {
    id: 'v1-20261209-n2', label: 'v1 · 2026-12-09 · 无 Jira 单号', major: 1, date: '2026-12-09', jira: null,
    title: { zh: '下单优惠券去掉提额券：只剩利息折扣券，一笔借款用一张', en: 'Loan coupons without limit increases: interest discounts only, one per loan' },
    summary: { zh: '下单（借款）时不再有提额券：优惠券中心、首页「Coupons for your next loan」、借款页优惠券行、选券弹窗、「保留优惠券？」和「不能使用」弹窗里都只剩利息折扣券，每笔借款最多用一张。借款金额上限始终是可用额度，任何券都不会再抬高。保留提额券的旧版本在分支 coupons/with-limit。',
      en: 'Ordering a loan no longer has limit-increase coupons. The coupon centre, home’s “Coupons for your next loan”, the loan page’s coupon row, the coupon picker, “Keep your coupon?” and “Can’t use this coupon” now show interest discounts only, one per loan. The most you can borrow is always your available credit; no coupon raises it. The version with limit coupons is kept on the branch coupons/with-limit.' },
    changes: [
      { type: 'ui', action: 'remove', pages: ['coupons', 'home', 'loan', 'withdraw', 'amount'], components: ['HomeCoupons', 'CouponsSection', 'CouponArt'],
        title: { zh: '去掉提额券', en: 'Limit-increase coupons removed' },
        detail: { zh: '券：3 张利息折扣 + 3 张提额（+₱5,000 / +₱3,000 / +₱2,000）→ 只剩 3 张利息折扣（25% / 20% / ₱300）；已使用、已过期里的提额券也去掉。首页两张券：最佳折扣 + 最佳提额 → 最佳折扣 + 下一张。借款页券行：折扣 + 提额两行 → 一行。提额券图（coupon-limit.svg / -sm.svg）删除。Tune「Coupons you have」：Six → Three。',
          en: 'Coupons: 3 interest discounts + 3 limit increases (+₱5,000 / +₱3,000 / +₱2,000) → the 3 discounts only (25% / 20% / ₱300); the limit coupons in Used and Expired are gone too. Home’s two coupons: best discount + best limit increase → best discount + the next one. Loan page coupons: a discount row and a limit row → one row. The limit coupon pictures (coupon-limit.svg / -sm.svg) are deleted. Tune “Coupons you have”: Six → Three.' } },
      { type: 'ui', action: 'edit', pages: ['picker'], components: ['CouponPicker', 'Summary'],
        title: { zh: '选券弹窗：去掉 Discount / Limit increase 页签', en: 'Coupon picker: no Discount / Limit increase tabs' },
        detail: { zh: '弹窗头部：Discount / Limit increase 页签 → 标题「Coupons」（和还款选券一样）；每笔借款折扣 + 提额各一张 → 一张。底部汇总：Saved + New limit 两个标签 → 只有 Saved。CouponPicker 不传 tabs 时显示 title；Summary 去掉 newLimit。',
          en: 'Sheet head: Discount / Limit increase tabs → the title “Coupons” (as in the repayment coupon sheet); one discount and one limit increase per loan → one coupon. Summary: Saved and New limit chips → Saved only. CouponPicker shows title when no tabs are passed; Summary loses newLimit.' } },
      { type: 'ui', action: 'edit', pages: ['loan', 'withdraw'], components: ['AmountCard', 'Slider'],
        title: { zh: '金额滑条：去掉提额状态', en: 'Amount slider: no raised-limit state' },
        detail: { zh: '滑条右端：有提额券时变绿并带券图标（boost）→ 始终是灰色的可用额度。AmountCard / Slider 去掉 boost；Withdraw 订单页的最大值 = 可用额度。',
          en: 'Slider’s right end: green with the coupon mark when a limit coupon was on (boost) → always the available credit in grey. AmountCard / Slider lose boost; the Withdraw order page’s maximum is the available credit.' } },
      { type: 'ui', action: 'edit', pages: ['keep'], components: ['Decision'],
        title: { zh: '保留优惠券？：只问一张券', en: 'Keep your coupon?: one coupon at a time' },
        detail: { zh: '一次改动最多带走一张券 → 不再有两张券左右滑的情况；事实行只剩「Your loan / You’d save」（去掉「Your credit limit with it」）。「不能使用」弹窗：可借上限不再算提额券。',
          en: 'A change takes off one coupon at most → no more two coupons side by side; facts are Your loan / You’d save only (no “Your credit limit with it”). “Can’t use this coupon”: what you can borrow no longer counts a limit coupon.' } },
      { type: 'motion', action: 'remove', pages: ['keep'], components: ['CouponArt'],
        title: { zh: '删除提额券动画', en: 'Limit coupon animation removed' },
        detail: { zh: 'animations/coupon-credit-limit（票落下、徽章箭头上冲）删除，动画列表里也去掉。折扣券的 coupon-percentage / coupon-amount 不变。',
          en: 'animations/coupon-credit-limit (the ticket lands, the badge arrow shoots up) is deleted, and taken off the animation list. The discount animations coupon-percentage / coupon-amount are unchanged.' } }
    ] },
  {
    id: 'v1-20261209-n1', label: 'v1 · 2026-12-09 · 无 Jira 单号', major: 1, date: '2026-12-09', jira: null,
    title: { zh: '还款页新增还款券：按券数自动勾期次并最优分配，每期单独改券；优惠券图标统一', en: 'Repayment coupons on the Payment tab: coupons tick payments and go where they save most, changed per payment; one coupon icon everywhere' },
    summary: { zh: '还款时可以用还款券：一张券绑一期、一期最多一张；固定减免和百分比券只减利息 + 服务费（减到 0 为止，不碰本金），减罚息 / 免罚息券只减已产生的罚息；支付成功才核销。进入还款页时先勾原默认期次（全部逾期 + 第一期），再按券数往后多勾——每多勾的一期都必须真的分到券；券按总抵扣最大分配。取消勾选会连带取消之后的期次并释放券（必须按顺序还）。每期卡片上一行券，点它为这一期换券。所有优惠券图标换成同一个（我的 → Coupons、借款金额滑条、还款券）；选券弹窗选中卡片的描边改为品牌绿浅一阶（green-400）。Tune 新增 Repayment coupons（0 / 1 / 3 / 6 / 都不能用）和 Loan → Overdue with penalty（第 1 期逾期 18 天已罚息）。',
      en: 'You can now use repayment coupons when you pay: one coupon per payment. Amount and percent coupons come off interest and service fee only (never below 0, never the principal); late-fee coupons come off a charged penalty. A coupon is used up only when the payment goes through. The Payment tab ticks the usual payments (every overdue one, at least the first), then one more for each coupon that would land on it, and puts each coupon where it saves the most. Payments are paid in order: unticking one unticks the later ones and frees their coupons. Each ticked payment has a coupon line that changes its coupon. Every coupon icon is now the same one (Me → Coupons, the loan amount slider, repayment coupons), and a picked coupon in the coupon pickers is outlined a step lighter than the brand green (green-400). Tune also gains Repayment coupons (0 / 1 / 3 / 6 / none usable) and Loan → Overdue with penalty.' },
    changes: [
      { type: 'ui', action: 'edit', pages: ['payment'], components: ['Installment'],
        title: { zh: '还款页：按顺序勾选 + 自动分配还款券', en: 'Payment tab: payments in order, coupons placed for you' },
        detail: { zh: '勾选：以前可任意勾任意期 → 现在只能从第一期连续勾（勾第 k 期带上前面，取消第 k 期连带后面）。默认勾选：全部逾期 + 第一期 → 再按券数往后多勾（多勾的每期都能分到券）。卡片金额 = 期次金额 + 罚息 − 券抵扣；总额旁显示原价划线。Installment 新增 coupon 属性（券行文字统一 Caption/sm；applied / pick / none 三态，绿色 bg/success-subtle、品牌色、禁用色；none = 有券但这一期都用不了，完全没有券则不显示券行）；PayDock 新增 tall（多一行 2.75rem）。',
          en: 'Ticking: any payment before → now only from the first, in order (ticking one ticks the earlier ones, unticking one unticks the later ones). Default: every overdue payment and the first → then one more per coupon that lands on it. A card shows its amount + penalty − coupon; the total shows the old total struck through. Installment gains coupon (its text Caption/sm in every state; applied / pick / none: bg/success-subtle green, accent, disabled; none = you have coupons but none fits this payment, and with no coupons at all there is no line); PayDock gains tall (one more 2.75rem line).' } },
      { type: 'ui', action: 'add', pages: ['repaycoupon'], components: ['RepayCouponSheet', 'CouponOption'],
        title: { zh: '单期选券', en: 'Choosing a payment’s coupon' },
        detail: { zh: '每期一行券：点券行 → 单期选券页（能用的在前，显示这一期能减多少；已在别的期次上的写明「On your … payment」，选了就挪过来（不弹 toast，还款券相关都不弹）；不能用的置灰写原因；最下方是弱一档的「Don’t use a coupon」：14 px 中粗、fg/muted、卡片高 52）。（试过的「底部统一入口」方式已去掉，只保留每期选券。）CouponOption 新增 save、note、quiet，label 可省略；借款券选择页不变。',
          en: 'Per instalment: tap the coupon line → that payment’s coupons (usable first, with what each takes off; one on another payment says “On your … payment” and moves here (no toast: repayment coupons show none); unusable ones greyed with why; and last, one step quieter, “Don’t use a coupon”: 14 px medium in fg/muted on a 52 px card). (The “one sheet” way that was tried is gone: coupons are changed per payment only.) CouponOption gains save, note and quiet, label is optional; the loan coupon picker is unchanged.' } },
      { type: 'ui', action: 'edit', pages: ['account', 'withdraw', 'payment'], components: ['Slider', 'Installment'],
        title: { zh: '优惠券图标统一为 Figma Icon/ Coupon', en: 'One coupon icon: Figma’s Icon/ Coupon' },
        detail: { zh: '图标 coupon.svg：旧的 20 px 票券形 → Figma Icon/ Coupon（8885:28670，双层标签形）。我的 → Coupons 行（20 px）、借款金额滑条有券提额时的标记（14 px，原 coupon-tag.svg，已删除）、还款券行（16 px）都用它；颜色仍随 token。优惠券插图（CouponArt）不变。',
          en: 'Icon coupon.svg: the old 20 px ticket → Figma’s Icon/ Coupon (8885:28670, a double tag). Used by Me → Coupons (20 px), the loan amount slider’s mark when a coupon raises the limit (14 px; was coupon-tag.svg, now removed) and the repayment coupon line (16 px); colours still come from tokens. The coupon pictures (CouponArt) are unchanged.' },
        figma: ['8885:28670'] },
      { type: 'ui', action: 'edit', pages: ['picker', 'repaycoupon'], components: ['CouponOption'],
        title: { zh: '选券弹窗：选中描边改为浅一阶的品牌绿', en: 'Coupon pickers: the picked outline is a lighter brand green' },
        detail: { zh: '选中卡片描边：navy（check/on-border）→ border/success（green-400 #76DC93，比品牌绿 green-500 浅一阶）。借款选券和还款选券都用 CouponOption，一起生效；勾选圆点不变。',
          en: 'Picked card outline: navy (check/on-border) → border/success (green-400 #76DC93, a step lighter than the brand green-500). Both the loan and the repayment coupon pickers use CouponOption; the tick itself is unchanged.' } },
      { type: 'ui', action: 'edit', pages: ['paydetail', 'home'], components: [],
        title: { zh: '还款明细多一行 Repayment coupon；新增「逾期已罚息」状态', en: 'Payment detail gains Repayment coupon; new Overdue with penalty state' },
        detail: { zh: '还款明细：Payment amount 为抵扣后金额，多一行 Repayment coupon −₱xx（和借款券的 Coupon 行分开）。Tune → Loan 新增 Overdue with penalty：借款 33 天前，第 1 期逾期 18 天、罚息 ₱62.50，第 2 期逾期 3 天；首页逾期卡片在已罚息时不再显示「Last day to pay without a penalty」提示。',
          en: 'Payment detail: Payment amount is after the coupon, and a Repayment coupon −₱xx row joins (apart from the loan’s Coupon row). Tune → Loan gains Overdue with penalty: taken 33 days ago, first payment 18 days late with a ₱62.50 penalty, second 3 days late; once the penalty is charged, home’s overdue card drops the “Last day to pay without a penalty” notice.' } }
    ]
  },
  {
    id: 'v1-20261130-n1', label: 'v1 · 2026-11-30 · 无 Jira 单号', major: 1, date: '2026-11-30', jira: null,
    title: { zh: '换绑卡成功页：沿用 Submitting loan 动画，换文案，结束后回到借款页', en: 'Change bank card: Submitting loan’s animation with its own lines, then back to the loan page' },
    summary: { zh: '换绑银行卡（自拍上传通过后）新增一个成功页动画：直接用 Submitting loan 的金币和逐字文字动画，只换三行文案并加快前两步（各约 2 秒），对勾出现后自动回到借款页继续下单，顶部 toast 提示新的收款账户。新组件 CardRebind；OrderSubmit 多一个 lastHoldMs（最后一行单独的停留时长），默认行为不变。',
      en: 'Changing your bank card (after the selfie) now ends with a success animation: Submitting loan’s coin and letter-by-letter lines, with its own three lines and quicker first two steps (about 2 s each). After the tick it goes straight back to the loan page to carry on, and a toast names the new account. New component CardRebind; OrderSubmit gains lastHoldMs (the last line’s own hold) and otherwise works as before.' },
    changes: [
      { type: 'motion', action: 'add', pages: ['rebind', 'method'], components: ['CardRebind'],
        title: { zh: '新增 CardRebind：三行文案 + 金币 → 对勾', en: 'New CardRebind: three lines + the coin landing on the tick' },
        detail: { zh: '文案：Checking your details… → Almost there...（三个点循环）→ Your new card is all set.；第 1 行停留 1500 → 300 ms、第 2 行 3000 → 450 ms（进出场仍是 560 / 400 ms、每字 16 ms），每步约 2 s；最后一行停留 1500 ms 且对勾播完后 onDone。布局、字号（Title/md-medium 20/28）、颜色（fg/accent）、背景（bg/page-subtle）与 Submitting loan 相同。',
          en: 'Lines: Checking your details… → Almost there... (the three dots keep counting) → Your new card is all set. Line 1 held 1500 → 300 ms, line 2 3000 → 450 ms (in / out still 560 / 400 ms, 16 ms a letter), about 2 s a step; onDone once the last line has held 1500 ms and the tick has played. Layout, type (Title/md-medium 20/28), colour (fg/accent) and background (bg/page-subtle) as Submitting loan.' },
        figma: ['11203:17057', '15390:24461', '15395:24670', '15390:24485'] },
      { type: 'ui', action: 'edit', pages: ['method', 'loan'], components: [],
        title: { zh: '收款方式：选银行卡后播放换绑动画，再回到借款页', en: 'Withdrawal method: a bank card plays the animation, then the loan page' },
        detail: { zh: 'Online bank → Continue：以前直接返回并弹 toast；现在先全屏播放 CardRebind，在遮罩下返回借款页，再淡出遮罩并弹 toast（不会闪回收款方式页）。E-Wallet 不变。',
          en: 'Online bank → Continue: before, it went straight back with a toast; now CardRebind plays over the whole screen, the loan page comes back under it, then it fades out and the toast shows (the method page never flashes back). E-wallets work as before.' } },
      { type: 'motion', action: 'edit', pages: [], components: ['OrderSubmit'],
        title: { zh: 'OrderSubmit：新增 lastHoldMs', en: 'OrderSubmit: new lastHoldMs' },
        detail: { zh: '最后一行的停留时长可单独设置（默认 = holdMs，即 1500 ms）；逐字动画抽成共用函数，Submitting loan 的效果和时长不变。',
          en: 'The last line’s hold can be set on its own (default = holdMs, 1500 ms); the letter motion moved into a shared helper, and Submitting loan looks and times the same.' } }
    ]
  },
  {
    id: 'v1-20261117-n1', label: 'v1 · 2026-11-17 · 无 Jira 单号', major: 1, date: '2026-11-17', jira: null,
    overview: 'iterations/v1-20261117-n1/', doc: 'devmode/iterations/v1-20261117-n1/README.md', tokens: '2026.11.17',
    title: { zh: '全局组件：数字字体换 Reddit Sans，导航栏去掉渐进模糊、按页面层级换色', en: 'Global components: Reddit Sans numbers, bars without progressive blur, coloured by page level' },
    summary: { zh: 'Token 更新到 2026.11.17（旧版本 2026.11.12 的 CSS 名和值保留在 tokens/legacy/2026.11.12.css）。数字字体从 Satoshi 换成 Reddit Sans（自带 ₱），只用于强调金额，并统一挂 6 个 Number 字号样式（xs 16 / sm 18 / md 24 / lg 32 / xl 36 / xxl 48，全部 Bold）；金额旁的小字标注用 Inter，标题里只有 ₱ 用数字字体。顶栏、底栏、Tab 栏去掉渐进模糊，每条栏只用一个 token 渐变：一级页顶栏 Top-nav-filled（改成 Ambient 色）、Tab 栏 Bottom-primary-nav-filled；二级页顶栏实色页面底色、底栏 Bottom-secondary-nav-filled；借款金额页和借款详情页顶栏 Top-nav-filled、底栏 secondary；优惠券选择 sheet 底部也用 secondary。Withdraw 的金额 morph 和额度提升动画已逐帧检查。本页下方是所有改动页面和组件的旧 | 新 | 差异对比，开发说明见 README.md。',
      en: 'Tokens update to 2026.11.17 (the old CSS names and values of 2026.11.12 stay in tokens/legacy/2026.11.12.css). The number font is Reddit Sans instead of Satoshi (it has its own ₱), used only for emphasised amounts and always in one of six Number styles (xs 16 / sm 18 / md 24 / lg 32 / xl 36 / xxl 48, all Bold); small notes beside an amount are Inter, and a title draws only its ₱ in the number font. The header, bottom and tab bars lose their progressive blur and each is one token gradient: tab pages get Top-nav-filled (now the Ambient colour) and a Bottom-primary-nav-filled tab bar; secondary pages a solid header and Bottom-secondary-nav-filled; the amount entry and the order page Top-nav-filled with the secondary bottom; the coupon picker sheet’s foot is secondary too. The Withdraw amount morph and the Credit limit increase were checked frame by frame. Below: before | after | difference of every changed page and component; the developer brief is README.md.' },
    changes: [
      { type: 'ui', action: 'edit', pages: [], components: [],
        title: { zh: 'Token 2026.11.12 → 2026.11.17（旧值保留）', en: 'Tokens 2026.11.12 → 2026.11.17 (old values kept)' },
        detail: { zh: 'Font/Family/Number：Satoshi → Reddit Sans（--font-family-satoshi → --font-family-reddit-sans）；新增文字样式 Number/xs·sm·md·lg·xl·xxl；新增 Color/Gradient/Ambient/0·20·40·60·80（#F0F5F4 × 透明度）；Gradient/Top-nav-filled：Default 灰 80→40→0 → Ambient 80→40→0；Gradient/Bottom-nav-filled 改名 Bottom-primary-nav-filled（值不变）；新增 Bottom-secondary-nav-filled（Ambient 0→60→80）；Top/Bottom-nav-effect（渐进模糊）关闭。旧 CSS 名和值：tokens/legacy/2026.11.12.css。',
          en: 'Font/Family/Number: Satoshi → Reddit Sans (--font-family-satoshi → --font-family-reddit-sans); new text styles Number/xs·sm·md·lg·xl·xxl; new Color/Gradient/Ambient/0·20·40·60·80 (#F0F5F4 at an opacity); Gradient/Top-nav-filled: Default grey 80→40→0 → Ambient 80→40→0; Gradient/Bottom-nav-filled renamed Bottom-primary-nav-filled (same value); new Bottom-secondary-nav-filled (Ambient 0→60→80); Top/Bottom-nav-effect (progressive blur) off. Old CSS names and values: tokens/legacy/2026.11.12.css.' },
        figma: ['13736:15112'] },
      { type: 'ui', action: 'edit', pages: ['home', 'payment', 'account', 'withdraw', 'amount', 'loan', 'picker', 'method', 'order', 'coupons', 'pay', 'kyc-estimate', 'hub', 'credit', 'history', 'loan-record', 'login', 'permission'],
        components: ['Bands', 'TopBar', 'BottomBar', 'Navigator', 'Screen', 'Sheet', 'APP.WdHero'],
        title: { zh: '顶栏 / 底栏 / Tab 栏：去掉渐进模糊，按页面层级用 token 渐变', en: 'Header / bottom / tab bars: no progressive blur, a token gradient by page level' },
        detail: { zh: '以前：5 层遮罩的 backdrop-blur + veil；关模糊时顶栏 Subtle 白 80→40→0、底栏 Default 灰 0→60→80、二级页底栏 #EBF0EF。现在只有 veil：一级页顶栏 --gradient-top-nav-filled、Tab 栏 --gradient-bottom-primary-nav-filled；二级页顶栏实色（不变）、底栏 --gradient-bottom-secondary-nav-filled；借款金额 / 借款详情页顶栏 top-nav-filled、底栏 BottomBar{secondary}；page sheet 底部 secondary（Figma 13732:12513）。Tune 的渐进模糊开关去掉。Withdraw demo（withdraw.js BLUR = false）和 Change co-maker 同样处理。',
          en: 'Before: five masked backdrop-blur layers + the veil; with blur off, header Subtle white 80→40→0, bottom Default grey 0→60→80, secondary bottom #EBF0EF. Now the veil only: tab pages header --gradient-top-nav-filled, tab bar --gradient-bottom-primary-nav-filled; secondary pages solid header (unchanged), bottom --gradient-bottom-secondary-nav-filled; amount entry / order page header top-nav-filled, bottom BottomBar{secondary}; a page sheet’s foot secondary (Figma 13732:12513). The Tune blur setting is gone. The Withdraw demo (withdraw.js BLUR = false) and Change co-maker likewise.' },
        figma: ['13736:15137', '13736:15163', '13736:15182', '13732:12513'] },
      { type: 'ui', action: 'edit', pages: ['home', 'withdraw', 'amount', 'loan', 'picker', 'kyc-estimate', 'payment', 'pay', 'order', 'account', 'hub', 'credit', 'history', 'loan-record', 'coupons'],
        components: ['Amount', 'Peso', 'CreditCard', 'PaymentCard', 'HomeCoupons', 'Summary', 'AmountCard', 'EstimateCard', 'AmountEntry', 'CreditLimitCard', 'HubCard', 'Tips', 'RepayCard', 'OrderHead', 'Installment', 'PayBar', 'HistoryRow', 'ActivityItem', 'Hero', 'OfferCard', 'CouponTicket', 'CouponOption', 'APP.WdHero'],
        title: { zh: '数字字体 Reddit Sans：只用于强调金额，统一 Number 样式', en: 'Reddit Sans numbers: emphasised amounts only, in the Number styles' },
        detail: { zh: '首页额度卡 Number/xl + .00 Number/xs（字距 +3% → +4%）；还款卡 Number/md（₱ 从 Inter Medium → Bold）；优惠券选择合计 20/28 → Number/md 24/32；借款金额卡 / 估算卡 Number/lg（₱ 从 Inter → Reddit Sans，字距 −0.5% → +2%）；输入金额 ₱ Inter 28 → Number/lg、数字 Number/xxl、.00 18 → Number/xs；「我的」额度卡 Inter SemiBold 16 → Number/xs；额度中心卡 28 → Number/lg + .00 Number/xs，Used / Available → Inter 12；支付页 Inter 32 → Number/lg；借款申请状态 / 借款详情 Number/lg；还款 tab 每期 Number/sm、合计 Inter Bold 28 → Number/md；借款记录 Inter SemiBold 18 → Number/sm；额度记录 Inter Bold 16 → Number/xs；未登录首页大额度 Number/xl；More for you 28 → Number/lg 32；首页优惠券面值改回标题字体（Hanken），只有 ₱ 用 Reddit Sans（PS.Peso，券中心和券选择同理）；Tips 序号 Satoshi → Hanken；额度卡 Total credit → Inter SemiBold 14。',
          en: 'Home credit card Number/xl + ".00" Number/xs (+3 % → +4 %); payment card Number/md (₱ Inter Medium → Bold); coupon picker total 20/28 → Number/md 24/32; amount card / estimate Number/lg (₱ Inter → Reddit Sans, −0.5 % → +2 %); amount entry ₱ Inter 28 → Number/lg, digits Number/xxl, ".00" 18 → Number/xs; account credit card Inter SemiBold 16 → Number/xs; hub card 28 → Number/lg + ".00" Number/xs, Used / Available → Inter 12; pay page Inter 32 → Number/lg; loan application / record Number/lg; payment tab instalments Number/sm, total Inter Bold 28 → Number/md; loan history Inter SemiBold 18 → Number/sm; credit history Inter Bold 16 → Number/xs; guest hero Number/xl; More for you 28 → Number/lg 32; home coupon values back to the title font (Hanken), only ₱ in Reddit Sans (PS.Peso; coupon centre and picker alike); Tips numbers Satoshi → Hanken; credit card “Total credit” → Inter SemiBold 14.' },
        figma: ['13732:12232', '13732:12513', '13732:12950', '13732:13606', '13732:13892', '13733:14774', '13748:15869'] },
      { type: 'motion', action: 'edit', pages: ['withdraw', 'home'], components: ['APP.WdHero'],
        title: { zh: '金额 morph 和额度提升动画换字体后重调并逐帧检查', en: 'Amount morph and Credit limit increase re-tuned for the new font, checked frame by frame' },
        detail: { zh: '输入金额 → 借款卡 morph：₱ 28→32 改为 32→32（Bold 700，不再从 Inter 500 过渡到 700），数字字距 1.44→−0.16 改为 1.44→0.64，.00 18→32 改为 16→32；每个字形盒子带上 Reddit Sans 的字偶距（Component.KERN），尾部「0」与「.」在卡片里相互字偶。逐帧（60 fps）对比旧快照：路径单调、曲线一致、最后一帧 = 静止帧，静止时字形与整段文字位置误差 ≤ 0.03 px。额度提升 → 首页卡 FLIP：起始缩放 1.778、平滑收敛，交接时宽度差与旧版一致。',
          en: 'Amount entry → loan card morph: ₱ 28→32 is now 32→32 (Bold 700, no longer riding Inter 500 → 700), digit spacing 1.44→−0.16 is now 1.44→0.64, ".00" 18→32 is now 16→32; every glyph box carries Reddit Sans’s pair kerning (Component.KERN), the tail’s “0” kerns into “.” in the card. Frame by frame (60 fps) against the old snapshot: monotonic paths, the same curve, last frame = settled frame, settled glyphs within 0.03 px of the unsplit text. Credit limit increase → home card FLIP: starts at scale 1.778 and settles smoothly; the hand-off width step is as before.' } }
    ]
  },
  {
    id: 'v1-20261116-n4', label: 'v1 · 2026-11-16 · 无 Jira 单号', major: 1, date: '2026-11-16', jira: null,
    title: { zh: '订单页优惠券列表：说明文字超出用「…」', en: 'Order page coupons: a long line ends in …' },
    summary: { zh: '订单页优惠券列表里，券的说明（如「Borrow ₱10,000 or more · 4 / 6 terms · One per account」）太长时会超出卡片。现在超出部分用「…」截断。顺带修正行高：标题 20 + 间距 4 + 说明 16 = 40（以前 44，比 Figma 多 4）。',
      en: 'In the order page’s coupons, a coupon’s line (like “Borrow ₱10,000 or more · 4 / 6 terms · One per account”) ran past the card when it was long. It now ends in … instead. The text block is also back to Figma’s height: title 20 + gap 4 + line 16 = 40 (it was 44).' },
    changes: [
      { type: 'ui', action: 'edit', pages: ['loan', 'plan', 'withdraw'], components: ['CouponRow', 'Swap'],
        title: { zh: '说明文字一行，超出用「…」', en: 'The line stays on one line and ends in …' },
        detail: { zh: 'Swap{block}：网格列宽随内容变宽 → grid-template-columns: minmax(0, 1fr)（列不超过容器，里面的文字才能截断）。.ps-crow__sub：行内 → display: block（ps-ellipsis 生效；行高由 44 → 40，与 Figma 一致）。文件 shared/ps-ui/core.js、ps-ui.css。',
          en: 'Swap{block}: the grid column grew with its content → grid-template-columns: minmax(0, 1fr) (the column never passes the box, so the text inside can be cut). .ps-crow__sub: inline → display: block (ps-ellipsis works; the text block 44 → 40, as in Figma). Files: shared/ps-ui/core.js, ps-ui.css.' } }
    ]
  },
  {
    id: 'v1-20261116-n3', label: 'v1 · 2026-11-16 · 无 Jira 单号', major: 1, date: '2026-11-16', jira: null,
    title: { zh: '「保留优惠券？」：多张券放进同一张卡，左右滑', en: 'Keep your coupon?: more than one coupon in one card, swiped' },
    summary: { zh: '一次改动让两张券都不满足条件时，以前会连续弹两个卡片，要点两次。现在两张券左右并排放在同一张卡里，像防诈骗提示（scams）那样左右滑，下面的圆点跟着手指走，卡片按最高的那页定高；只有当前这页的券在播动画，滑回来从头播。Keep / Don’t use 作用于当前这张，然后滑到下一张还没回答的；全部回答完卡片收起，借款一次改好，只弹一条提示。点关闭：已回答的生效，没回答的保持取消。布局按 Figma 10893:29050：圆点在 facts 下 12、按钮上 20；图片到标题从 28 改为 16（一张券时也一样）。Coupon system demo 和 app 都已更新。',
      en: 'When one change took off two coupons, the app showed two cards, one after the other. Now the coupons sit side by side in one card and are swiped like the anti-scam tips: the dots follow the finger, the card keeps the height of its tallest page, and only the coupon on show plays its animation (from the start each time it comes back). Keep and Don’t use answer the coupon on show and move on to the next one not yet answered. Once every coupon is answered the card closes and the loan changes once, with one toast. Closing the card keeps the answers given so far; the rest stay off. Layout from Figma 10893:29050: the dots 12 under the facts and 20 above the buttons; picture → title is 16 instead of 28, with one coupon too. Updated in the Coupon system demo and the app.' },
    changes: [
      { type: 'ui', action: 'add', pages: ['keep'], components: ['Decision'],
        title: { zh: 'Decision 新增 pages / index / onIndex', en: 'New Decision props: pages, index, onIndex' },
        detail: { zh: '一次只显示一张券（art · title · body · facts）→ 再加 pages [{ art, title, body, facts }] · index · onIndex：多于一张时放进 PS.Carousel（dots、gap md），关闭按钮和两个按钮不动、作用于当前页；一张时和以前一样。文件 shared/ps-ui/coupon.js、ps-ui.css（.ps-decide__pages padding-bottom: --spacing-padding-xl）。',
          en: 'One coupon at a time (art · title · body · facts) → plus pages [{ art, title, body, facts }] · index · onIndex: more than one goes into a PS.Carousel (dots, gap md); the close button and the buttons stay put and act on the page on show; one coupon looks as before. Files: shared/ps-ui/coupon.js, ps-ui.css (.ps-decide__pages padding-bottom: --spacing-padding-xl).' },
        figma: ['10893:29050'] },
      { type: 'ui', action: 'edit', pages: ['keep'], components: ['Decision'],
        title: { zh: '图片到标题 28 → 16', en: 'Picture → title 28 → 16' },
        detail: { zh: '.ps-decide__text margin-top：--spacing-gap-lg（16，加上 body gap 12 = 28）→ --spacing-gap-xs（4，合计 16），按 Figma 10893:29050。一张券和多张券都适用。',
          en: '.ps-decide__text margin-top: --spacing-gap-lg (16, with the body gap of 12 = 28) → --spacing-gap-xs (4, 16 in all), from Figma 10893:29050. One coupon and several alike.' },
        figma: ['10893:29050'] },
      { type: 'motion', action: 'add', pages: ['keep'], components: ['Carousel', 'CouponArt'],
        title: { zh: '翻页沿用 scams 的 Carousel；券动画只在当前页播放', en: 'Paging uses the anti-scam Carousel; only the coupon on show animates' },
        detail: { zh: 'Carousel 新增 gap（页面 → 圆点，间距 token；默认 2xl 不变，Decision 用 md）。翻页、拖动、圆点跟手都是 Carousel 原样（Smooth spring 240/30/1）。CouponArt 新增 active：false 停在票券落定的那一帧（loop 标记），true 再次从头播放。',
          en: 'Carousel: new prop gap (pages → dots, a gap token; default 2xl unchanged, Decision uses md). Swiping, dragging and the dots following are the Carousel’s own (Smooth spring 240/30/1). CouponArt: new prop active — false holds the frame where the ticket has landed (the loop marker), true plays it again from the start.' } },
      { type: 'ui', action: 'edit', pages: ['keep'], components: [],
        title: { zh: '回答逻辑：一起回答，一次改借款', en: 'Answering: all together, the loan changes once' },
        detail: { zh: '以前：每张券单独弹卡片，点 Keep 立刻改借款并弹提示。现在：点完一张滑到下一张未回答的；全部回答完（或点关闭）才一次性改借款，只弹一条提示。app（prototypes/app/screens-loan.js）和 Coupon system（prototypes/coupon-system/coupon-system.js，新加载 pay.js）一致。Dev Mode「保留优惠券？」页现在真正打开这张卡，分一张券 / 两张券两个状态。',
          en: 'Before: one card per coupon, and Keep changed the loan and showed a toast at once. Now: answering a coupon moves on to the next one not yet answered; the loan changes once, with one toast, when all are answered (or the card is closed). The app (prototypes/app/screens-loan.js) and Coupon system (prototypes/coupon-system/coupon-system.js, which now loads pay.js) match. Dev Mode’s Keep your coupon? page now opens the card, with One coupon and Two coupons states.' } }
    ]
  },
  {
    id: 'v1-20261116-n2', label: 'v1 · 2026-11-16 · 无 Jira 单号', major: 1, date: '2026-11-16', jira: null,
    title: { zh: '「保留优惠券？」弹窗：优惠券插图换成动画', en: 'Keep your coupon?: the coupon picture is now an animation' },
    summary: { zh: '「保留优惠券？」弹窗里的优惠券插图改为播放新的 GSAP 动画（Playground → Animations 里的三个 Coupon 动画）：票券落下、印刷内容出现、徽章弹出，之后循环——百分比印章轻晃、₱ 硬币带厚度转一圈、箭头从凹槽飞出再回来。徽章按扁平风格绘制：一个右侧光源，硬阴影、单侧白边，没有渐变和 SVG 滤镜。其他地方（优惠券中心、首页、借款页的优惠券行）仍是静态插图。',
      en: 'The coupon picture in the Keep your coupon? sheet now plays the new GSAP animations (the three Coupon animations in Playground → Animations): the ticket lands, its print fills in and the badge pops on, then it loops — the % seal rocks, the ₱ coin turns a full circle with its thickness showing, the arrow shoots up out of its recess and back. The badges are drawn flat: one light from the right, hard shadows, a white rim on one side, no gradients or SVG filters. Everywhere else (coupon centre, home, the loan page’s coupon rows) keeps the still pictures.' },
    changes: [
      { type: 'motion', action: 'add', pages: ['keep'], components: ['CouponArt', 'Decision'],
        title: { zh: 'CouponArt 新增 animate；Decision 使用动画', en: 'New CouponArt prop animate; Decision uses it' },
        detail: { zh: 'CouponArt：静态 SVG（≥ 40 px 带白描边，< 40 px 简版）→ 再加 animate（布尔，≥ 40 px）：播放 animations/coupon-percentage | coupon-amount | coupon-credit-limit 的 GSAP 模块（60 fps，intro 0–66 帧，loop 66–210 帧，减少动态效果时显示静止帧）。Decision：CouponArt { size: 80 } → { size: 80, animate: true }。新增 PS.loadGsapModule：页面没有 import map 时也能加载这些模块（vendor/gsap@3.15.0 + Blob URL）。文件 shared/ps-ui/coupon.js、core.js、ps-ui.css（.ps-cart__anim）。',
          en: 'CouponArt: still SVG (40 px up with the white outline, below 40 px the plain one) → plus animate (boolean, 40 px up): plays the GSAP module of animations/coupon-percentage | coupon-amount | coupon-credit-limit (60 fps, intro frames 0–66, loop 66–210; reduced motion shows the resting frame). Decision: CouponArt { size: 80 } → { size: 80, animate: true }. New PS.loadGsapModule loads these modules on pages with no import map (vendor/gsap@3.15.0 + a Blob URL). Files: shared/ps-ui/coupon.js, core.js, ps-ui.css (.ps-cart__anim).' } }
    ]
  },
  {
    id: 'v1-20261116-n1', label: 'v1 · 2026-11-16 · 无 Jira 单号', major: 1, date: '2026-11-16', jira: null,
    title: { zh: '卡片：白环和阴影可以一起用', en: 'Card: the white ring and the shadow together' },
    summary: { zh: '首页的还款卡是「白环 + 阴影」，但 PS.Card 的 variant 只能选一个，所以 PaymentCard 一直往 className 里塞 ps-card--raised，绕开了 Card 的接口；首页优惠券卡更是自己写了 Card 的类名。现在 Card 多了一个 raised 属性，任何样式都能加阴影；其他属性（role、aria、按压动效）会传给元素，as 可以用 m.div。PaymentCard 和 HomeCoupons 改为通过接口使用 Card。外观没有变化：首页 16 个状态和这两个组件的像素比对完全一致。',
      en: 'Home’s payment card has the white ring and the shadow, but PS.Card’s variant takes one value, so PaymentCard added ps-card--raised by hand and the home coupons card wrote Card’s classes itself. Card now has a raised prop that adds the shadow to any variant, passes other props (role, aria-*, press motion) to its element, and takes as: m.div. PaymentCard and HomeCoupons use Card through its props. Nothing looks different: the 16 Home states and both components match pixel for pixel.' },
    changes: [
      { type: 'ui', action: 'add', pages: [], components: ['Card'],
        title: { zh: 'Card 新增 raised 属性', en: 'New Card prop: raised' },
        detail: { zh: 'variant plain | outline | raised（只能选一个）→ 再加 raised（布尔）：任何 variant 都能加默认阴影（--shadow-default）。variant: \'raised\' 照旧等于 plain + 阴影。其他属性传给元素，as 可传 m.div。组件库「Cards」状态多了一张 outline + raised。文件 shared/ps-ui/core.js。',
          en: 'variant plain | outline | raised (one value) → plus raised (boolean): the default shadow (--shadow-default) on any variant. variant: \'raised\' still means plain + shadow. Other props go to the element; as takes m.div. The gallery’s Cards state adds outline + raised. File: shared/ps-ui/core.js.' } },
      { type: 'ui', action: 'edit', pages: ['home'], components: ['PaymentCard', 'HomeCoupons'],
        title: { zh: '首页卡片改为通过接口使用 Card', en: 'Home cards use Card through its props' },
        detail: { zh: 'PaymentCard：className 里的 ps-card--raised → raised: true。HomeCoupons：自己写的 ps-card ps-card--outline → PS.Card { as: m.div, variant: \'outline\' }。外观不变。文件 shared/ps-ui/home.js。',
          en: 'PaymentCard: ps-card--raised in className → raised: true. HomeCoupons: its own ps-card ps-card--outline classes → PS.Card { as: m.div, variant: \'outline\' }. Looks the same. File: shared/ps-ui/home.js.' } }
    ]
  },
  {
    id: 'v1-20261113-n1', label: 'v1 · 2026-11-13 · 无 Jira 单号', major: 1, date: '2026-11-13', jira: null,
    title: { zh: '首页额度卡：大字号下不再多出空白', en: 'Home credit card: no gap under it at larger text sizes' },
    summary: { zh: '文字大小调到 130% 及以上（或用「等比放大 · rem」）时，首页蓝色额度卡下面会多出一段空白：130% 时多 59 px，430 宽的 rem 模式多 29 px。原因是给卡片留的位置用 rem 写，会跟着字号变大，而卡片是 Withdraw demo 自己的，用 px，不跟字号变。现在留的位置和卡片一样用 px，任何字号下卡片下面的间距都和默认一样；默认字号下画面不变。',
      en: 'At text sizes of 130 % and above (or with Capped zoom · rem), a gap appeared under the blue credit card on Home: 59 px at 130 %, 29 px on a 430 phone in rem. The space kept for the card was set in rem, so it grew with the text, but the card is the Withdraw demo’s own and stays the same size. The space is now set in px like the card, so the gap under it is the same at every text size. Nothing changes at the default text size.' },
    changes: [
      { type: 'ui', action: 'edit', pages: ['home'], components: ['APP.WdHero'],
        title: { zh: '额度卡的占位高度', en: 'Space kept for the credit card' },
        detail: { zh: '.app-wdhero 的 min-height：12.25rem（跟字号变，130% 时 254.8 px）→ 196px（和卡片一样高，任何字号都不变）。文件 prototypes/app/app.css。',
          en: '.app-wdhero min-height: 12.25rem (grew with the text: 254.8 px at 130 %) → 196px (the card’s own height, at every text size). File: prototypes/app/app.css.' } }
    ]
  },
  {
    id: 'v1.0', label: 'v1.0', major: 1, date: '2026-11-13', jira: null, baseline: true,
    title: { zh: 'v1.0 基线', en: 'v1.0 baseline' },
    summary: { zh: 'PeraSure app demo 的第一个完整版本：60 个页面和弹窗、169 个共享组件。之后的组件和动效迭代都以这一版为起点记录。',
      en: 'The first complete version of the PeraSure app demo: 60 pages and sheets, 169 shared components. Every component and motion iteration after it is recorded from here.' },
    changes: []
  }
];
