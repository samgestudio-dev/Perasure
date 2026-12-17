/* PeraSure Dev Mode — the app's pages: how each one is opened in the canvas, grouped like Figma sections.
   q: Tune / URL settings for the app (added to BASE) · page: a screen opened by ?page= · tab: home | payment | account
   js: run in the app once it has started (opens a page with params, a sheet, a state) · states: other states of the same page.
   The component list, file, lines and Figma nodes of each page come from devmode/data/index.js (tools/devmode-index.py). */
window.DM_PAGES = (function () {
  var BASE = 'fast=1&auto=0&blur=0&intro=0&temp=1&coupons=6&net=normal&otp=ok&kyc=pass&selfie=pass&inbox=unread&rating=0';
  var A = 'user=approved&loan=active';
  var P = A + '&mode=plus&plus=approved';   /* the bill tool with the sample bills: Plus (Express hasn't added a bill, so its Bills tab is the intro page) */
  function sheet(name, params) { return "APP.open('" + name + "'" + (params ? ', ' + params : '') + ')'; }
  function bill(occId) { return "APP.go('bill-detail', { occId: " + occId + " }, 'sheet')"; }
  var SECTIONS = [
    { id: 'start', name: '启动与登录', en: 'Start & log in', pages: [
      { id: 'login', name: '登录', en: 'Log in', q: 'user=guest', page: 'login' },
      { id: 'sending', name: '发送验证码', en: 'Sending code', q: 'user=guest', page: 'sending' },
      { id: 'otp', name: '输入验证码', en: 'Verification code', q: 'user=guest', page: 'otp' },
      { id: 'permission', name: '权限说明', en: 'Permissions', q: 'user=guest', page: 'permission', note: '第一次打开 App 时（登录前）', noteEn: 'The first time the app opens, before log in' },
      { id: 'opening', name: '启动页', en: 'Opening', q: A, js: "APP.set({ stack: [{ name: 'opening', key: 'dm' + Date.now(), params: {} }] })", note: '开屏动画（深蓝底，标志和 PeraSure 组合）播完后自动进入首页（约 1.6 秒）；第一次打开（未登录）先到权限说明', noteEn: 'The opening animation (the PeraSure lockup on navy) plays, then home (about 1.6 s); the first time (logged out), Permissions come first' }] },
    { id: 'home', name: '首页', en: 'Home', pages: [
      { id: 'home', name: '首页', en: 'Home', q: A, tab: 'home', states: [
        { name: '额度可用 · 还款中', en: 'Credit ready · repaying', q: A },
        { name: '额度可用 · 未借款', en: 'Credit ready · no loan', q: 'user=approved&loan=none' },
        { name: '逾期', en: 'Overdue', q: 'user=approved&loan=overdue' },
        { name: '借款审核中', en: 'Loan in review', q: 'user=approved&loan=reviewing' },
        { name: '放款失败', en: 'Transfer failed', q: 'user=approved&loan=failed' },
        { name: '未登录', en: 'Logged out', q: 'user=guest' },
        { name: '新用户', en: 'New user', q: 'user=new' },
        { name: '申请审核中', en: 'Application in review', q: 'user=review' },
        { name: '需补充材料', en: 'Documents needed', q: 'user=docs' },
        { name: '申请未通过', en: 'Not approved', q: 'user=declined' },
        { name: '额度已过期', en: 'Limit expired', q: 'user=expired' },
        { name: '额度冻结', en: 'Credit on hold', q: 'user=hold' },
        { name: '额度提升动画', en: 'Credit limit increase', q: A + '&intro=1' },
        { name: 'Express · 账单卡', en: 'Express · Bills card', q: A + '&mode=express' },
        { name: 'Plus · 本周到期', en: 'Plus · due this week', q: A + '&mode=plus&plus=approved' },
        { name: 'Plus · 账单审核中', en: 'Plus · bills in review', q: 'user=review&mode=plus&plus=review' },
        { name: 'Plus · 账单被退回', en: 'Plus · bills sent back', q: A + '&mode=express&plus=rejected' },   /* Express credit as usual, a strip under the card (owner, 2026-12-16) */
        { name: '只管账单', en: 'Bills only', q: 'user=new&mode=bills' }],
        handoff: {   /* owner, 2026-12-16 */
          rules: [
            ['Plus · 账单被退回 / Plus · bills sent back', { zh: '额度主卡照常显示、可以借款；主卡下方一张通知卡 “We couldn’t use your bills for Plus”，点击进入 Bills 首页（Express 用户在这里看到升级 Plus 的页面）；那里的 “Upload a bill” 直接打开 Plus 上传账单页（Add your bills for Plus），不是 Bills 记账用的单张上传页。',
              en: 'The credit card shows as usual and they can borrow; under it a strip, “We couldn’t use your bills for Plus”, opens the Bills tab (for Express, the page about moving up to Plus); its “Upload a bill” opens the Plus bills page (Add your bills for Plus), not the bill tool’s single upload.' }],
            { zh: '退回通知卡只出现到第一次点击为止：点过一次就不再显示（按账号记住，例如后端记一个已读标记）。再次提交账单后按新的审核结果显示。',
              en: 'The sent-back strip shows until it is tapped once, then never again (remember it per account, e.g. a seen flag on the server). New bills sent: show by the new result.' }],
          deviation: [{ zh: 'Next payment 和优惠券卡片按业务逻辑来：用户有待还款 / 有券就照常显示。demo 的 “账单被退回” 状态里把它们隐藏了，只是为了让画面聚焦在退回通知上，不是规则。',
            en: 'Next payment and the coupons card follow the business rules: show them whenever the user has a payment due or coupons. The demo hides them in “Plus · bills sent back” only to keep the screen on the strip; it is not a rule.' }] } }] },
    { id: 'loan', name: '借款', en: 'Borrow', pages: [
      { id: 'withdraw', name: '借款金额（Withdraw）', en: 'Amount (Withdraw)', q: A + '&loan=none', tab: 'home', js: 'APP.borrow()', host: true, note: '这一段运行的是 Withdraw demo 自己的代码（prototypes/withdraw-fund-flow/withdraw.js）', noteEn: 'This part runs the Withdraw demo’s own code (prototypes/withdraw-fund-flow/withdraw.js)', states: [
        { name: '输入金额', en: 'Amount entry', q: A + '&loan=none' },
        /* the order page: the amount entry with ₱5,000 typed and 6 terms picked (the sheet's own pickTerm, as a tap does) */
        { name: '订单页（选了期数后）', en: 'Order page', q: A + '&loan=none', js: "(function t() { var s = APP.wd && APP.wd.sheet(); if (!s || !s.ready()) return setTimeout(t, 80); if (s.state.screen !== 'loan') APP.wd.open(); (function u() { if (s.state.screen === 'loan' && s.state.phase === 'enter') setTimeout(function () { s.setState({ amt: '50' }); s.pickTerm(6); }, 500); else setTimeout(u, 80); })(); })()" }] },
      { id: 'amount', name: '输入金额（备用页）', en: 'Amount (fallback)', q: A, page: 'amount', note: 'Withdraw 加载失败时才出现', noteEn: 'Shows only when the Withdraw demo can’t load' },
      { id: 'loan', name: '借款详情（备用页）', en: 'Loan details (fallback)', q: A, page: 'loan' },
      { id: 'method', name: '收款方式', en: 'Withdrawal method', q: A, page: 'method' },
      { id: 'order', name: '借款申请状态', en: 'Loan application', q: 'user=approved&loan=reviewing', page: 'order', states: [
        { name: '审核中', en: 'In review', q: 'user=approved&loan=reviewing' }, { name: '放款失败', en: 'Transfer failed', q: 'user=approved&loan=failed' }] },
      { id: 'coupons', name: '优惠券中心', en: 'Coupon centre', q: A, page: 'coupons', states: [{ name: '3 张', en: 'Three', q: A + '&coupons=all' }, { name: '1 张', en: 'One', q: A + '&coupons=1' }, { name: '没有', en: 'None', q: A + '&coupons=0' }] },
      { id: 'picker', name: '选择优惠券', en: 'Choose coupons', kind: 'sheet', q: A + '&loan=none', page: 'loan', js: "APP.set({ draft: null }); APP.open('picker')", note: '在借款页点优惠券的 See all 打开', noteEn: 'Opened from “See all” in the loan page’s coupons' },
      { id: 'keep', name: '保留优惠券？', en: 'Keep your coupon?', kind: 'sheet', q: A, page: 'loan', js: "APP.loanCheck({ amount: 3000, term: 6, disc: 'd20' })",
        note: '借款页把金额改成 ₱3,000 后打开（券不再满足条件）', noteEn: 'Opens after the loan page’s amount changes to ₱3,000 (the coupon no longer fits)' },
      { id: 'plan', name: '还款计划', en: 'Repayment plan', kind: 'sheet', q: A, page: 'loan', js: sheet('plan'), note: '借款页点 View payment schedule 打开（没有正在下的单时用借款页显示的那笔）', noteEn: 'Opens from View payment schedule on the loan page (with no order under way, the loan the page shows)' },
      { id: 'banks', name: '选择银行', en: 'Choose your bank', kind: 'sheet', q: A, page: 'method', js: sheet('banks') },
      { id: 'rebind', name: '换绑卡成功', en: 'New card linked', q: A, page: 'method', js: "APP.set({ rebinding: { then: function () { APP.back(); } } })",
        note: '收款方式选 Online bank → Continue 后播放：三行文字（各约 2 秒）→ 对勾，然后回到借款页', noteEn: 'Plays after Online bank → Continue: three lines (about 2 s each) → the tick, then back to the loan page' },
      { id: 'agreenotice', name: '请先同意协议', en: 'Notice: accept the agreements', kind: 'sheet', q: A, page: 'loan', js: sheet('agreenotice'),
        note: '订单页没勾协议就点 Confirm 时打开', noteEn: 'Opens when Confirm is tapped on the order page before the agreement is ticked' },
      { id: 'nocoupon', name: '无法使用优惠券', en: 'Can’t use this coupon', kind: 'sheet', q: A + '&credit=low', page: 'loan', js: sheet('nocoupon', "{ id: 'a300' }"),
        note: '优惠券要求的借款额高于现在能借的额度时打开（Tune → Coupon you can’t use）', noteEn: 'Opens when a coupon needs a bigger loan than can be borrowed now (Tune → Coupon you can’t use)' },
      { id: 'loan-otp', name: '借款验证码', en: 'Verify it’s you', kind: 'sheet', q: A, page: 'loan', js: 'APP.set({ otp: { then: null } })',
        note: '勾了协议再点 Confirm 时打开；验证通过后播放 Order submit，然后回到首页（注销账户也用它）', noteEn: 'Opens on Confirm once the agreement is ticked; once the code is right Order submit plays, then home (deleting the account uses it too)' }] },
    { id: 'repay', name: '还款', en: 'Repay', pages: [
      { id: 'payment', name: '还款', en: 'Repay', q: A, tab: 'payment', states: [
        { name: '还款中', en: 'Repaying', q: A }, { name: '逾期', en: 'Overdue', q: 'user=approved&loan=overdue' }, { name: '逾期已罚息', en: 'Overdue with penalty', q: 'user=approved&loan=penalty' },
        { name: '还款券 · 6 张', en: 'Repayment coupons · six', q: 'user=approved&loan=penalty&repayCoupons=6' }, { name: '没有还款券', en: 'No repayment coupons', q: 'user=approved&repayCoupons=0' },
        { name: '没有待还', en: 'Nothing to repay', q: 'user=approved&loan=none' }, { name: '未登录', en: 'Logged out', q: 'user=guest' }] },
      { id: 'repaycoupon', name: '选择还款券（单期）', en: 'Choose a coupon (one payment)', kind: 'sheet', q: 'user=approved&loan=penalty&repayCoupons=6', tab: 'payment',
        js: "(function t() { var e = document.querySelector('.ps-instc:not(.is-none)'); if (e) e.click(); else setTimeout(t, 50); })()",
        note: '点期次卡片上的券行打开', noteEn: 'Opens from a payment’s coupon line' },
      { id: 'pay', name: '支付页', en: 'Pay', q: A, page: 'pay', states: [
        { name: 'App 支付', en: 'App', q: A, js: "APP.go('pay', { total: 2000, method: { name: 'GCash', kind: 'app' } })" },
        { name: '二维码', en: 'QR code', q: A, js: "APP.go('pay', { total: 2000, method: { name: 'GCash', kind: 'qr' } })" },
        { name: '转账', en: 'Transfer', q: A, js: "APP.go('pay', { total: 2000, method: { name: 'BPI', kind: 'transfer' } })" }] },
      { id: 'paydetail', name: '还款明细', en: 'Payment detail', kind: 'sheet', q: 'user=approved&loan=overdue', tab: 'payment', js: sheet('paydetail', '{}') },
      { id: 'scams', name: '防诈骗提示', en: 'Anti-scam tips', kind: 'sheet', q: A, tab: 'payment', js: sheet('scams', '{}') },
      { id: 'paymethods', name: '选择还款方式', en: 'Choose how to pay', kind: 'sheet', q: A, tab: 'payment', js: sheet('paymethods', '{ total: 2000 }') }] },
    { id: 'apply', name: '申请额度', en: 'Apply for credit', pages: [
      { id: 'kyc-estimate', name: '借款估算', en: 'Loan estimate', q: 'user=new', page: 'kyc-estimate' },
      { id: 'kyc-basic', name: '基本信息', en: 'Basic information', q: 'user=new', page: 'kyc-basic' },
      { id: 'kyc-id', name: '身份证件', en: 'ID', q: 'user=new', page: 'kyc-id', states: [
        { name: '未选择', en: 'Not chosen', q: 'user=new' },
        { name: '已上传', en: 'Uploaded', q: 'user=new', js: "APP.set({ kyc: { type: 'UMID', front: PS.asset('art/id-front.png'), back: PS.asset('art/id-back.png') } })" }] },
      { id: 'camera', name: '证件拍照', en: 'ID camera', q: 'user=new', page: 'camera' },
      { id: 'kyc-check', name: '核对信息', en: 'Check the details', q: 'user=new', page: 'kyc-check' },
      { id: 'kyc-selfie', name: '自拍', en: 'Selfie', q: 'user=new', page: 'kyc-selfie' },
      { id: 'kyc-contact', name: '紧急联系人', en: 'Trusted contact', q: 'user=new', page: 'kyc-contact' },
      { id: 'docs', name: '补充收入证明', en: 'Proof of income', q: 'user=docs', page: 'docs' },
      { id: 'id-inuse', name: '证件已被使用', en: 'ID already in use', kind: 'sheet', q: 'user=new', page: 'kyc-id', js: sheet('id-inuse') },
      { id: 'id-failed', name: '证件识别失败', en: 'ID check failed', kind: 'sheet', q: 'user=new', page: 'kyc-id', js: sheet('id-failed') },
      { id: 'date', name: '选择日期', en: 'Select date', kind: 'sheet', q: 'user=new', page: 'kyc-check', js: sheet('date', '{ value: { y: 1995, m: 0, d: 1 }, min: { y: 1940, m: 0, d: 1 }, max: { y: 2008, m: 10, d: 12 } }'), states: [
        { name: '申请里的日期', en: 'In the application', q: 'user=new' },
        /* the same sheet over Add a bill by hand (its Due date field) */
        { name: '账单到期日', en: 'Bill due date', q: A, js: "APP.swap('bill-manual', {}); " + sheet('date', '{ value: { y: 2026, m: 10, d: 12 }, min: { y: 2026, m: 0, d: 1 }, max: { y: 2028, m: 11, d: 31 } }') }] },
      { id: 'city', name: '选择城市', en: 'Select city', kind: 'sheet', q: 'user=new', page: 'kyc-check', js: sheet('city', '{}') }] },
    { id: 'account', name: '账户', en: 'Account', pages: [
      { id: 'account', name: '我的', en: 'Account', q: A, tab: 'account', states: [{ name: '已登录', en: 'Logged in', q: A }, { name: '未登录', en: 'Logged out', q: 'user=guest' }, { name: 'Plus', en: 'Plus', q: A + '&mode=plus&plus=approved' }, { name: '只管账单', en: 'Bills only', q: 'user=new&mode=bills' },
        /* Express with bills sent for Plus: no Upgrade to Plus row any more (it shows only while S.plus is none) */
        { name: 'Express · Plus 账单审核中', en: 'Express · Plus bills in review', q: A + '&mode=express&plus=review' }] },
      { id: 'hub', name: '额度中心', en: 'Credit limit hub', q: A, page: 'hub', states: [
        { name: '额度可用', en: 'Credit ready', q: A },
        /* bills sent for Plus: the "Add a bill to raise your limit" card is gone (it shows only while S.plus is none) */
        { name: 'Express · Plus 账单审核中', en: 'Express · Plus bills in review', q: A + '&mode=express&plus=review' }] },
      { id: 'credit', name: '额度记录', en: 'Credit history', q: A, page: 'credit' },
      { id: 'inbox', name: '消息中心', en: 'Inbox', q: A, page: 'inbox', states: [{ name: '有未读', en: 'Unread', q: A + '&inbox=unread' }, { name: '全部已读', en: 'All read', q: A + '&inbox=read' }, { name: '没有消息', en: 'Empty', q: A + '&inbox=empty' },
        /* the Plus check's message on top (screens-account.js INBOX: S.plus approved / rejected) */
        { name: '有未读 · 账单审核通过', en: 'Unread · bills checked', q: P + '&inbox=unread' },
        { name: '有未读 · 账单被退回', en: 'Unread · bills sent back', q: A + '&mode=express&plus=rejected&inbox=unread' }] },
      { id: 'message', name: '消息详情', en: 'Message', q: A, js: "APP.go('message', { msg: { kind: 'Reminder', time: '5d ago', title: 'You have a new coupon', body: '25% off first-payment interest on your next loan. Use it before Nov 13, 2026.' } })", states: [
        { name: '新优惠券', en: 'New coupon', q: A },
        /* the inbox's own messages (screens-account.js INBOX), each with its button: Go to borrow · See your bills · Upload other bills */
        { name: '额度已就绪（Go to borrow）', en: 'Credit limit ready', q: A, js: "APP.go('message', { msg: { kind: 'Reminder', time: '49d ago', title: 'Your credit limit is ready', body: 'You’ve been approved for a revolving credit limit of ' + PS.money(CS.credit.limit, 0) + '. You can choose how much to borrow based on your available credit. As you repay on time, your available credit goes up.', cta: 'Go to borrow' } })" },
        { name: '账单审核通过（See your bills）', en: 'Bills checked', q: P, js: "APP.go('message', { msg: { kind: 'Reminder', time: '1h ago', title: 'Your bills are checked', body: 'You’re on Plus now. Your bills are on your calendar, and we’ll remind you before each due date.', cta: 'See your bills', go: 'bills' } })" },
        { name: '账单被退回（Upload other bills）', en: 'Bills sent back', q: A + '&mode=express&plus=rejected', js: "APP.go('message', { msg: { kind: 'Reminder', time: '1h ago', title: 'We couldn’t use your bills', body: 'We couldn’t read the due date on your credit card bill. Upload other bills to move to Plus, or keep borrowing with Express.', cta: 'Upload other bills', go: 'plus-upload' } })" }] },
      { id: 'history', name: '借款记录', en: 'Loan history', q: A, page: 'history' },
      { id: 'loan-record', name: '借款详情', en: 'Loan record', q: A, js: "APP.go('loan-record', { item: { id: 'h0', date: 'JULY 5, 2026', amount: 2000, state: 'none' } })" },
      { id: 'cancel', name: '取消借款', en: 'Cancel a loan', q: A, page: 'cancel' },
      { id: 'manage', name: '账户管理', en: 'Manage account', q: A, page: 'manage' },
      { id: 'delete', name: '注销账户', en: 'Delete account', q: A, page: 'delete' },
      { id: 'about', name: '关于 PeraSure', en: 'About PeraSure', q: A, page: 'about' },
      { id: 'sec', name: 'SEC 注册信息', en: 'SEC registration', q: A, page: 'sec' },
      { id: 'bir', name: 'BIR 注册信息', en: 'BIR registration', q: A, page: 'bir' },
      { id: 'doc', name: '协议文本', en: 'Legal text', q: A, js: "APP.go('doc', { title: 'Terms of Service' })" },
      { id: 'support', name: '联系我们', en: 'Contact us', q: A, page: 'support' },
      { id: 'logout', name: '退出登录', en: 'Log out', kind: 'sheet', q: A, tab: 'account', js: sheet('logout') },
      { id: 'delete-ok', name: '确认注销', en: 'Delete your account?', kind: 'sheet', q: 'user=approved&loan=none', page: 'delete', js: sheet('delete-ok') },
      { id: 'delete-no', name: '暂时无法注销', en: 'Can’t delete yet', kind: 'sheet', q: A, page: 'delete', js: sheet('delete-no') },
      { id: 'rating', name: '评分', en: 'Rating', kind: 'sheet', q: A, tab: 'home', js: sheet('rating') }] },
    { id: 'help', name: '帮助与安全', en: 'Help & security', pages: [
      { id: 'faqs', name: '帮助中心', en: 'Help centre', q: A, page: 'faqs' },
      { id: 'faq-topic', name: '帮助分类', en: 'Help topic', q: A, js: "APP.go('faq-topic', { id: 'apply' })" },
      { id: 'faq', name: '帮助文章', en: 'Help article', q: A, js: "APP.go('faq', { id: 'eligible' })" },
      { id: 'phone-old', name: '更换手机号 · 旧号码', en: 'Change number · old', q: A, page: 'phone-old' },
      { id: 'phone-new', name: '更换手机号 · 新号码', en: 'Change number · new', q: A, page: 'phone-new' },
      { id: 'phone-selfie', name: '更换手机号 · 自拍', en: 'Change number · selfie', q: A, page: 'phone-selfie' },
      { id: 'face', name: '人脸确认', en: 'Confirm your identity', q: A, js: "APP.go('face', { phone: '9171234567' })" }] },
    { id: 'bills', name: '账单', en: 'Bills', pages: [
      { id: 'choose', name: '选择产品（注册后）', en: 'Choose a product (after sign-up)', q: 'user=new&mode=choose', page: 'choose', note: '只出现一次：验证码之后（还没选产品）。之前信封全屏播放，再缩小到页面顶部', noteEn: 'Shows once, after the code (product not picked yet). The welcome envelope plays full screen first, then shrinks into the top of the page',
        states: [{ name: '选择页', en: 'The choice', q: 'user=new&mode=choose', js: "APP.choose()" },   /* the page after the welcome (the default) */
          { name: '欢迎动画', en: 'Welcome intro', q: 'user=new&mode=choose', js: "APP.choose({ intro: true })" }] },
      { id: 'bills', name: '账单', en: 'Bills', q: P, tab: 'bills', states: [
        /* the tab opens on List (S.billsView || 'list'); Calendar and Insights are its other two view tabs */
        { name: '列表（样例账单）', en: 'List', q: P },
        { name: '日历', en: 'Calendar', q: P, js: "APP.set({ billsView: 'calendar' })" },
        { name: '分析', en: 'Insights', q: P, js: "APP.set({ billsView: 'insights' })" },
        { name: '审核中', en: 'Bills in review', q: P + '&bills=review' },
        /* a first Plus application sent with its bills: nothing on the calendar yet, so the tab shows what we're checking (PS.BillsInReview) */
        { name: 'Plus · 申请后账单审核中', en: 'Plus · applied, bills in review', q: 'user=review&mode=plus&plus=review&bills=none', js: 'APP.set({ repay: null })' },
        { name: 'Express · Plus 介绍页（还没有账单）', en: 'Express · Plus pitch (no bills yet)', q: A },
        { name: 'Express · Plus 介绍页（没填完资料：Upgrade to Plus）', en: 'Express · Plus pitch (application not finished)', q: 'mode=express&user=new&loan=none' },
        { name: '只管账单 · 空', en: 'Bills only · empty', q: 'user=new&mode=bills&bills=none' },
        /* archived (owner 2026-12-17): Plus users always have bills, so no one sees this; kept as plan B of the Plus pitch,
           the features direction (PS.BillsPromo: blurred month, what Bills gives, Upload a bill · Add one by hand). Plan A is PS.PlusPitch above */
        { name: '存档 · Plus 宣传页方案 B（功能性介绍）', en: 'Archive · Plus pitch plan B (features)', q: P + '&bills=none' },
        { name: '版本 B · 在账单里还款', en: 'Version B · repay in Bills', q: P + '&nav=b&repayCoupons=3' }] },
      /* a bill opens the screen bill-detail, rising as a sheet over Bills (APP.go('bill-detail', { occId }, 'sheet')) */
      { id: 'bill', name: '账单详情', en: 'Bill detail', code: 'bill-detail', q: P, tab: 'bills', js: bill("'bpi-2'"), states: [
        { name: '信用卡（全额 / 最低）', en: 'Credit card (full / minimum)', q: P, js: bill("'bpi-2'") },
        { name: '手填的账单', en: 'Added by hand', q: P, js: bill("'meralco-1'") },
        { name: 'PeraSure 借款（Repay）', en: 'PeraSure loan', q: P, js: bill('BD.nextPeraSure(APP.billOccs()).id') }] },
      { id: 'bill-delete', name: '删除账单', en: 'Delete a bill', kind: 'sheet', q: P, tab: 'bills', js: bill("'bpi-2'") + '; ' + sheet('bill-delete', "{ seriesId: 'bpi', back: true }") },   /* opened from the bill's own page */
      { id: 'bills-month', name: '本月按平台', en: 'This month by platform', kind: 'sheet', q: P, tab: 'bills', js: sheet('bills-month', '{ y: 2026, m: 10 }') },
      { id: 'bill-add', name: '添加账单', en: 'Add a bill', q: A, page: 'bill-add' },
      { id: 'bill-manual', name: '手动添加账单', en: 'Add a bill by hand', q: A, page: 'bill-manual' },
      { id: 'bill-repeat', name: '账单多久一次', en: 'How often it repeats', q: A, page: 'bill-manual', js: "APP.go('bill-repeat', { done: function () {} })",
        note: '手动添加 Utility / Other 账单时点 Continue 打开', noteEn: 'Opens from Continue on Add a bill by hand, for a Utility or Other bill' },
      { id: 'bill-leave', name: '不保存就离开？', en: 'Leave without saving?', kind: 'sheet', q: A, page: 'bill-manual', js: sheet('bill-leave'),
        note: '手动添加 / 编辑账单时填了东西再点返回', noteEn: 'Opens from Back on Add a bill by hand (or Edit bill) once something is typed' },
      { id: 'bill-upload', name: '上传账单', en: 'Upload a bill', q: A, page: 'bill-upload' },
      { id: 'bill-sent', name: '账单已提交', en: 'Bill sent', q: A, page: 'bill-sent' },
      { id: 'bills-review', name: '审核中的账单', en: 'Bills in review', q: P + '&bills=review', page: 'bills-review' },
      { id: 'paid-bills', name: '已付账单', en: 'Paid bills', q: P, page: 'paid-bills' },
      { id: 'bills-loans', name: '你的借款', en: 'Your loans', q: P, page: 'bills-loans' },
      { id: 'bill-product', name: '一个借款产品', en: 'One loan product', q: P, tab: 'bills', js: "APP.go('bill-product', { seriesId: 'bpi' }, 'sheet')", states: [
        { name: '网贷 / 信用卡', en: 'Loan app or card', q: P },
        { name: 'PeraSure 借款（Repay）', en: 'PeraSure loan', q: P, js: "APP.go('bill-product', { seriesId: 'perasure' }, 'sheet')" }] },
      { id: 'documents', name: '文件', en: 'Documents', q: A, page: 'documents' },
      { id: 'plus-upload', name: 'Plus：上传账单', en: 'Plus: add your bills', q: A, page: 'plus-upload', states: [
        { name: '首次上传', en: 'First time', q: A + '&mode=express' },
        { name: '被退回后重传', en: 'After bills were sent back', q: A + '&mode=express&plus=rejected' },
        /* the application's last step (Plus path / Bills only): Skip at the top; the Not approved home's Add a bill: titled Add a bill, no upgrade */
        /* Choose Plus on the product choice (owner, 2026-12-17): the bills come first, no Skip, Continue opens the application */
        { name: '选择产品后（先加账单，没有 Skip）', en: 'From the product choice', q: 'user=new&mode=choose', js: "APP.set({ mode: 'plus', path: 'plus', plus: 'none', fresh: true }); APP.go('plus-upload', { from: 'choose' })" },
        { name: '申请的最后一步（有 Skip）', en: 'From the application', q: 'user=new&mode=express', js: "APP.swap('plus-upload', { from: 'apply' })" },
        { name: '申请未通过后加账单', en: 'From Not approved', q: 'user=declined', js: "APP.swap('plus-upload', { from: 'declined' })" }] },
      { id: 'plus-skip', name: '跳过 Plus？', en: 'Skip Plus for now?', kind: 'sheet', q: 'user=new&mode=express', page: 'plus-upload', js: "APP.swap('plus-upload', { from: 'apply' }); APP.open('plus-skip')",
        note: '申请最后一步（Plus 上传账单）点 Skip 时打开', noteEn: 'Opens from Skip on the application’s last step (the Plus bills page)' }] },
    { id: 'other', name: '其他', en: 'Other', pages: [
      { id: 'missing', name: '未上线页面', en: 'Not built yet', q: A, page: 'missing' }] }];
  var BY = {};
  SECTIONS.forEach(function (s) { s.pages.forEach(function (p) { p.section = s.id; p.kind = p.kind || (p.tab && !p.js ? 'tab' : 'screen'); p.code = p.code || (p.tab && !p.js ? p.tab : p.id); BY[p.id] = p; }); });
  /* url(page, state, root): the app's address for a page (root: '' for the live app, a snapshot's folder for an old version) */
  function url(p, st, root) {
    /* a page's settings override BASE (the app reads the first value of a repeated key, so each key is written once) */
    var q = new URLSearchParams(BASE);
    new URLSearchParams((st && st.q) || p.q || '').forEach(function (v, k) { q.set(k, v); });
    if (p.page) q.set('page', p.page); else if (p.tab && p.tab !== 'home') q.set('page', p.tab);
    /* the deploy stamp (stamp.py) makes phones and browsers fetch a fresh app after an update, as the picker's links do */
    var me = (document.querySelector('script[src*="data/pages.js"]') || {}).src, v = me && /[?&]v=(\w+)/.exec(me);
    var top = window.DM_ROOT || '../';   /* the app repo's top folder as Dev Mode serves it (devmode-platform index.html) */
    if (v && (!root || root === top)) q.set('v', v[1]);
    return (root || top) + 'prototypes/app/index.html?' + q.toString();
  }
  return { BASE: BASE, sections: SECTIONS, byId: BY, url: url, js: function (p, st) { return (st && st.js) || p.js || ''; } };
})();
