/* PeraSure Dev Mode — scenarios: every way into every app page, drawn as UX steps (checked by tools/check-scenarios.mjs).
   window.DM_SCENARIOS = {
     ticketUrl: 'https://kylith.atlassian.net/browse/',   the Jira address; a ticket key (PHL-1699) becomes a link by adding it on
     exceptions: [ { id, name: { zh, en } } ],            the exception types a scenario should answer for (fail, empty, timeout, offline, declined)
     groups:    [ { id, name: { zh, en }, subs: [ { id, name: { zh, en } } ] } ],   subs optional: sub-groups, small headings inside the group
     (a scenario's `sub` names one; Dev Mode lists each sub's scenarios under it, then any without one)
     scenarios: [ { id, group, title: { zh, en }, who: { zh, en }, goal: { zh, en },
                    na: [ { exception, why: { zh, en } } ],   exceptions that cannot happen in this scenario, with the reason (see below)
                    steps: [ { id,                 unique inside the scenario
                               page,               a page id of devmode/data/pages.js
                               state,              that page's state `en` name; none = the default state (the first)
                               from,               id of an EARLIER step in this scenario; none = the step before it
                               action: { zh, en }, what the user does to get here (every step but the first)
                               cost: { inputs, wait },   what this screen asks of the user (counting rule below)
                               exception,          an exception id: this step shows that exception
                               notes: [ { kind: 'question' | 'dev' | 'pain' | 'opportunity', text: { zh, en },
                                          severity,   required on pain and opportunity, 1 | 2 | 3 (Low, Medium, High); never anything else on any note
                                          owner,      who owns it (pain, opportunity and question), a name as text
                                          ticket,     question only, a ticket key (PHL-1699); becomes a link by adding ticketUrl
                                          evidence: [ { label: { zh, en }, url } ],   where the note comes from (a ticket, a recording, a doc); a plain string label is also accepted
                                          status,     question only, 'open' | 'decided'; none = open
                                          decided: { date: 'YYYY-MM-DD', text: { zh, en } } } ] } ] } ],   decided is required when status is 'decided'
     unreachable: [ { page, state?, why: { zh, en } } ]   page states no user can reach on their own; state none = the default state
   }
   The first step of a scenario is its entry (no action). Two steps with the same `from` are a fork.
   Steps only reference pages and states that exist in pages.js: a new state goes into pages.js first.
   Actions use the control's own label from the app code (prototypes/app). Notes: `dev` = FOR DEVELOPERS comments, handoff rules and
   production rules (PHL-1699) in the code, and where the demo differs from the real app; `question` = a decision still open (or, with
   status 'decided', answered); `pain` = where the user struggles; `opportunity` = a chance to do better.
   All the new fields are optional: a scenario without them looks as before.
   Only what cannot be computed is written. Steps, sheets (a state `kind`, else a page `kind`, of 'sheet') and page heat come from the
   data; the path, its length and its sheets are never typed in. Only `cost`, `exception` / `na` and the notes are written.
   Counting rule for `cost` (written per step; the scenario's cost is its longest path, the one with the most steps):
     inputs = each field or choice the user must act on to continue on that screen: a text field, a pick, an agreement to tick, a photo
       to take or upload. A verification code counts 1. Prefilled and untouched, or only tapping a button, counts 0.
     wait: true = the user waits for the system to go on: sending a code, review, payout, upload, a "processing" page such as `sending`.
       An automatic hand-off, like the opening screen, is not a wait.
     Unsure: write no `cost` (a scenario with no cost on any step shows "—", never 0; `cost: { inputs: 0 }` is a real 0).
   `na` only when the code shows the exception cannot happen in that scenario, with the reason; unsure: leave it missing.
   A declared exception that a scenario neither draws (a step with that `exception`) nor lists in `na` is a gap:
   `node tools/check-scenarios.mjs` prints gaps as hints (the 5 scenarios with the most; `--gaps` lists all), never as errors. */
window.DM_SCENARIOS = (function () {
  function t(zh, en) { return { zh: zh, en: en }; }
  function dev(zh, en) { return { kind: 'dev', text: t(zh, en) }; }
  function ask(zh, en) { return { kind: 'question', text: t(zh, en) }; }
  function tap(label, zhMore, enMore) { return t('点 "' + label + '"' + (zhMore || ''), 'Tap "' + label + '"' + (enMore || '')); }
  function tab(label) { return t('点底部 "' + label + '" 标签', 'Tap the "' + label + '" tab'); }

  /* notes used on more than one step */
  var N = {
    welcome: dev('只播一次：信封 320 px 宽（最多屏宽 86%）全屏落下并打开（4.5 秒），停 0.3 秒，用 PeraSure 的 Smooth 弹簧 0.75 秒缩到页面顶部（160 px），其余内容依次淡入。全屏时页面固定、不能滚动；缩小后可以滚动。点屏幕任意处跳到结尾。减少动态效果或 1 秒内没加载好：直接显示整页。',
      'Plays once: the envelope, 320 px wide (at most 86% of the screen), drops in full screen and opens (4.5 s), holds 0.3 s, shrinks into the top of the page in 0.75 s on PeraSure’s Smooth spring (160 px), and the rest fades in. While it is full screen the page doesn’t scroll; after the shrink it does. A tap anywhere skips to the end. Reduced motion, or not loaded within 1 s: the page whole.'),
    opening: dev('这一帧显示的是首页：启动页约 1 秒后自动进入首页，预览画出来时已经过去了。',
      'This frame shows Home: the opening screen hands over to Home after about a second, before the preview is drawn.'),
    borrowStart: dev('所有借款入口都从输入金额开始（负责人规则）：首页额度卡和额度中心的 Withdraw、优惠券的 Use、消息里的 Go to borrow，都调用 APP.borrow()。',
      'Every way into ordering starts at the amount entry (owner’s rule): Withdraw on the home card and in the credit limit hub, a coupon’s Use, Go to borrow in a message — all APP.borrow().'),
    agree: dev('没勾协议时 Confirm 仍可点，点了弹出 Notice 请用户先同意协议（正式规则 PHL-1699）。',
      'Confirm stays enabled before the agreement is ticked; tapping it opens a Notice asking to accept the agreements (production rule, PHL-1699).'),
    method: dev('选好电子钱包或银行、并填了账号之前，Continue 不能点（正式规则 PHL-1699）。',
      'Continue stays off until a wallet or bank is picked and an account number is typed (production rule, PHL-1699).'),
    openRequest: dev('同一时间只能有一笔借款申请（开发规则 PHL-1699）：审核中，额度卡换成 “Application in progress”；放款失败，额度卡保留但 Withdraw 不能点并写明原因，“You have updates on your loan” 条进入这笔申请。',
      'One open loan request at a time (dev rule, PHL-1699): in review, the credit card gives way to “Application in progress”; transfer failed, the card stays with Withdraw off and a note why, and the “You have updates on your loan” strip opens the request.'),
    histNames: dev('借款记录的状态名按正式规则（PHL-1699）：放款中仍叫 “Under review”，被拒或已取消叫 “Failed”。',
      'Loan history uses the production names (PHL-1699): a loan being paid out is still “Under review”; a refused or cancelled one is “Failed”.'),
    whole: dev('要还的金额取整到比索（₱1,331.25 → ₱1,331），取整改变了金额时旁边划掉显示精确金额（正式规则 PHL-1699）。默认只勾第一笔能还的（正式规则 PHL-1699），有还款券时再按券多勾。',
      'The amount to pay is cut to whole pesos (₱1,331.25 → ₱1,331), with the exact amount struck beside it when that changes it (production rule, PHL-1699). By default the first payable payment is ticked (production rule, PHL-1699), then more as repayment coupons allow.'),
    detailRows: dev('还款明细里本金、利息、服务费各占一行（正式规则 PHL-1699）。', 'Payment detail shows principal, interest and service fee each on its own row (production rule, PHL-1699).'),
    demoForm: dev('演示：填了且格式对就算通过；照片只显示，不上传也不保存（负责人给测试 App 定的规则）。正式 App 按后端的校验结果。',
      'Demo: whatever is filled in and in the right format passes; photos are only shown, never uploaded or kept (owner’s rule for the test app). The real app follows the server’s checks.'),
    loginOtp: dev('演示会自动输入验证码（122436）；Tune → Verification code 可以让第一次输错。',
      'The demo types the code for you (122436); Tune → Verification code can make the first try wrong.'),
    demoOtp: dev('演示会自动输入验证码（122436）；Tune → Verification code 可以让第一次输错或短信发送失败。',
      'The demo types the code for you (122436); Tune → Verification code can make the first try wrong or the SMS fail.'),
    hubFail: dev('额度加载失败时，额度中心照常显示，所有数字显示 “--”，没有错误页也没有重试（正式规则 PHL-1699）。',
      'When the credit can’t be loaded the hub still shows, with -- for every number: no error page, no retry (production rule, PHL-1699).'),
    reminder: dev('每条消息都标 “Reminder”（正式规则 PHL-1699）。', 'Every message is labelled “Reminder” (production rule, PHL-1699).'),
    demoUpload: dev('演示：文件只在本机显示，“上传”是假的计时，不会发出也不会保存（负责人给测试 App 定的规则）。', 'Demo: files are only shown on the phone; the “upload” is a made-up timer, nothing is sent or kept (owner’s rule for the test app).'),
    fillApp: t('按顺序填完申请：基本信息 → 证件 → 核对信息 → 自拍（每一步见「新用户申请额度」）', 'Fill in the application: basic information → ID → check the details → selfie (each step in “Apply for credit”)')
  };

  var groups = [
    { id: 'new', name: t('新用户（还没申请）', 'New users') },
    { id: 'applying', name: t('申请中', 'Applying') },
    { id: 'express', name: t('Express 用户', 'Express users') },
    { id: 'plus', name: t('Plus 用户', 'Plus users') },
    /* Bills: everything about bills, whoever the user is, in sub-groups (owner, 2026-12-17): the welcome and the choice of mode, Bills only,
       the Bills tab, repaying in Bills. A scenario's `sub` names one of its group's `subs`. */
    { id: 'bills', name: t('账单', 'Bills'), subs: [
      { id: 'welcome', name: t('欢迎页与选择模式', 'Welcome and choosing a mode') },
      { id: 'bills-only', name: t('只管账单', 'Bills only') },
      { id: 'manage', name: t('查看和管理账单', 'See and manage bills') },
      { id: 'repay', name: t('在 Bills 里还款', 'Repay in Bills') },
      { id: 'archive', name: t('存档', 'Archive') }] },
    { id: 'declined', name: t('被拒', 'Declined') },
    { id: 'repay', name: t('还款中 / 逾期', 'Repaying / overdue') },
    { id: 'account', name: t('账户与帮助', 'Account & help') }];

  var scenarios = [
    /* ================= New users ================= */
    { id: 'first-log-in', group: 'new',
      title: t('第一次登录', 'Log in for the first time'),
      who: t('还没登录的人', 'Someone who isn’t logged in'),
      goal: t('用手机号登录，进入首页', 'Log in with a phone number and reach home'),
      steps: [
        { id: 'open', page: 'opening', notes: [N.opening] },
        { id: 'perm', page: 'permission', action: t('自动：第一次打开 App 时，启动页后先到权限说明', 'Automatic: the first time the app opens, Permissions come after the opening'),
          notes: [dev('权限在登录前问，只问一次（owner, 2026-12-17）。演示里每次重新打开都算第一次；?auto=0 时不会自动进入。',
            'Permissions are asked once, before log in (owner, 2026-12-17). In the demo every fresh load counts as the first open; not with ?auto=0.')] },
        { id: 'home', page: 'home', state: 'Logged out', action: tap('Agree and continue') },
        { id: 'home-later', page: 'home', state: 'Logged out', from: 'perm', action: tap('Not now') },
        { id: 'login', page: 'login', from: 'home', action: tap('Check your limit') },
        { id: 'old', page: 'phone-old', from: 'login', action: tap('No longer have access to old number?') },
        { id: 'sending', page: 'sending', from: 'login', action: t('输入手机号，保持同意条款的勾，点 "Log in"', 'Type the number, keep the terms ticked, tap "Log in"') },
        { id: 'otp', page: 'otp', action: t('自动：验证码发出后进入', 'Automatic: once the code is sent'),
          notes: [dev('演示里发送页 1.4–2.4 秒后自动进入（?auto=0 时不会）；正式 App 在短信发出后进入。', 'In the demo the sending page moves on by itself after 1.4–2.4 s (not with ?auto=0); the real app moves on once the SMS is sent.')] },
        { id: 'home-new', page: 'home', state: 'New user', action: t('输入 6 位验证码（已选好产品）', 'Type the 6-digit code (product already picked)'),
          notes: [N.loginOtp, dev('演示里每次登录都变成新用户（user=new）；正式 App 按这个账号自己的状态进入（有账号的人进自己的首页）。',
            'In the demo every log in becomes a new user (user=new); the real app opens the account’s own state (someone with an account lands on their own home).')] },
        { id: 'welcome', page: 'choose', state: 'Welcome intro', from: 'otp', action: t('输入 6 位验证码（还没选产品）', 'Type the 6-digit code (product not picked yet)'),
          notes: [N.welcome] },
        { id: 'choose', page: 'choose', action: t('自动：欢迎动画播完', 'Automatic: when the welcome ends'),
          notes: [dev('选择产品页替换整个页面栈，所以返回不会回到验证码页；从 Plus 申请返回时整页直接显示，不再播动画。', 'The product choice replaces the whole page stack, so Back can’t return to the code page; coming back from the Plus application shows the page whole, with no replay.')] }] },

    { id: 'log-in-from-tabs', group: 'new',
      title: t('从还款页或我的页登录', 'Log in from Payment or Account'),
      who: t('还没登录、在看其他标签页的人', 'Someone not logged in, looking at the other tabs'),
      goal: t('登录后看到自己的还款和账户', 'Log in to see their repayments and account'),
      steps: [
        { id: 'home', page: 'home', state: 'Logged out' },
        { id: 'pay', page: 'payment', state: 'Logged out', action: tab('Payment') },
        { id: 'login-pay', page: 'login', action: tap('Sign up or log in'),
          notes: [ask('从还款页或我的页登录，验证完成后都回到首页，而不是用户点登录的那一页。要不要回到原来的页？',
            'Logging in from Payment or Account always ends on Home, not on the tab where the user tapped log in. Should it return there?')] },
        { id: 'back-home', page: 'home', state: 'Logged out', from: 'pay', action: tab('Home') },
        { id: 'acc', page: 'account', state: 'Logged out', from: 'home', action: tab('Account'),
          notes: [dev('登录前 Inbox 不显示 “New” 标记（正式规则 PHL-1699）。', 'No “New” badge on Inbox before login (production rule, PHL-1699).')] },
        { id: 'login-acc', page: 'login', action: t('点 "Sign up or log in"（或额度卡、Inbox、Coupons、Loan history、Manage account、Documents，未登录时都进登录页）',
          'Tap "Sign up or log in" (or the credit card, Inbox, Coupons, Loan history, Manage account, Documents: all open log in while logged out)') }] },

    { id: 'welcome-page', group: 'bills', sub: 'welcome',
      title: t('欢迎页：验证码后的欢迎动画', 'The welcome page: the welcome after the code'),
      who: t('刚注册、还没选产品的新用户', 'A new user who has just signed up and not picked a product'),
      goal: t('看到欢迎，然后来到选择模式的页面', 'Get the welcome, then reach the page where they pick a mode'),
      steps: [
        { id: 'otp', page: 'otp' },
        { id: 'intro', page: 'choose', state: 'Welcome intro', action: t('输入 6 位验证码（还没选产品）', 'Type the 6-digit code (product not picked yet)'), notes: [N.welcome] },
        { id: 'choose', page: 'choose', action: t('自动：信封缩进页面顶部，页面内容淡入', 'Automatic: the envelope shrinks into the top of the page and the page fades in') }] },

    { id: 'choose-product', group: 'bills', sub: 'welcome',
      title: t('在欢迎页选择模式：Express、Plus 或只管账单', 'On the welcome page, choose a mode: Express, Plus or Bills only'),
      who: t('刚验证完手机号的新用户', 'A new user who has just confirmed their number'),
      goal: t('在 Express、Plus 和只管账单之间选一个', 'Pick Express, Plus or only tracking bills'),
      steps: [
        { id: 'choose', page: 'choose' },
        { id: 'express', page: 'kyc-estimate', action: tap('Choose Express', '，直接开始申请', ', the application starts straight away') },
        { id: 'skip', page: 'home', state: 'New user', from: 'choose', action: t('点右上角 "Skip"（用 Express，先去首页）', 'Tap "Skip" at the top (Express, to home first)') },
        { id: 'plus', page: 'plus-upload', state: 'From the product choice', from: 'choose', action: tap('Choose Plus', '，先加账单，再申请（见「选 Plus 申请」）', ', bills first, then the application (see “Apply with Plus”)') },
        { id: 'plus-apply', page: 'kyc-estimate', action: t('至少加一份信用卡或网贷账单，点 "Continue"：进入正常的申请（见「选 Plus 申请并上传账单」）', 'Add at least one credit card or loan app bill, tap "Continue": the usual application follows (see “Apply with Plus and add bills”)') },
        { id: 'back', page: 'choose', from: 'plus', action: t('返回：每个选择都盖在选择页上，可以重新选', 'Back: each choice opens over the page, so they can pick again') },
        { id: 'bills', page: 'bill-upload', from: 'choose', action: tap('Only track my bills', '，直接上传账单，不能跳过', ', straight to uploading a bill, no way round it') },
        { id: 'sent', page: 'bill-sent', action: t('选类型，加照片或文件，点 "Send for checking"', 'Pick the kind, add a photo or file, tap "Send for checking"') }] },

    /* ================= Applying ================= */
    { id: 'apply-express', group: 'applying',
      title: t('新用户申请额度', 'Apply for credit'),
      who: t('登录了、还没申请的新用户（Express）', 'A new user, logged in, not applied yet (Express)'),
      goal: t('填完申请，提交审核', 'Fill in the application and send it for review'),
      steps: [
        { id: 'home', page: 'home', state: 'New user' },
        { id: 'est', page: 'kyc-estimate', action: tap('Check your limit'),
          notes: [dev('这页的 "View payment schedule" 只提示 “Your payment schedule shows once you apply.”，不打开还款计划。', 'Here "View payment schedule" only says “Your payment schedule shows once you apply.”; no schedule opens.')] },
        { id: 'basic', page: 'kyc-basic', action: tap('Continue to apply'), notes: [N.demoForm] },
        { id: 'payday', page: 'date', from: 'basic', action: tap('Next payday', ' 栏', ' field') },
        { id: 'work-city', page: 'city', from: 'basic', action: tap('Work city / province', ' 栏', ' field') },
        { id: 'id', page: 'kyc-id', state: 'Not chosen', from: 'basic', action: t('填完，点 "Next"', 'Fill it in, tap "Next"') },
        { id: 'camera', page: 'camera', from: 'id', action: t('选好证件类型，在 "Upload front side of ID" 上点 "Camera"', 'Pick the ID type, tap "Camera" on "Upload front side of ID"') },
        { id: 'id-done', page: 'kyc-id', state: 'Uploaded', from: 'id', action: t('选证件类型（"ID type"），正反面各用 "Camera" 拍或从 "Album" 选', 'Pick the "ID type", add both sides with "Camera" or "Album"') },
        { id: 'check', page: 'kyc-check', action: tap('Next'),
          notes: [dev('这页的 Next 一直可点，缺了的栏位在点了之后标红（正式规则 PHL-1699）。', 'Next is always enabled here; a tap with a field missing marks it (production rule, PHL-1699).')] },
        { id: 'city', page: 'city', from: 'check', action: tap('City / province', ' 栏', ' field') },
        { id: 'dob', page: 'date', from: 'check', action: tap('Date of birth', ' 栏', ' field') },
        { id: 'selfie', page: 'kyc-selfie', from: 'check', action: t('核对、补全后点 "Next"', 'Check and complete the details, tap "Next"'),
          notes: [dev('演示：Tune → Selfie check 可以让第一次自拍不通过（按钮变 Try again）。', 'Demo: Tune → Selfie check can fail the first selfie (the button becomes Try again).')] },
        { id: 'contact', page: 'kyc-contact', action: t('点 "Next" 拍照，通过后自动进入', 'Tap "Next" to take the photo; once it passes, the next page opens') },
        { id: 'sent', page: 'home', state: 'Application in review', action: t('填联系人，点 "Submit"', 'Add the contact, tap "Submit"'),
          notes: [dev('第一次申请提交后还没有要还的借款；重新申请的人保留正在还的那笔。', 'A first application has no loan to repay yet; someone reapplying keeps the loan they are repaying.')] }] },

    { id: 'apply-id-problems', group: 'applying',
      title: t('证件识别不过或已被使用', 'ID check failed or ID already in use'),
      who: t('申请到证件这一步的新用户', 'A new user at the ID step of the application'),
      goal: t('换个方式通过证件这一步', 'Get past the ID step another way'),
      steps: [
        { id: 'id', page: 'kyc-id', state: 'Uploaded' },
        { id: 'failed', page: 'id-failed', action: tap('Next', '（证件识别失败）', ' (the ID check fails)'),
          notes: [dev('演示：Tune → ID check 选结果，只在第一次失败。', 'Demo: Tune → ID check picks the outcome; it fails only on the first try.')] },
        { id: 'manual', page: 'kyc-check', action: tap('Enter manually', '（栏位空着，自己填）', ' (the fields start empty)') },
        { id: 'retry', page: 'kyc-id', from: 'failed', action: tap('Try again', '（清掉正反面照片）', ' (both photos are cleared)') },
        { id: 'inuse', page: 'id-inuse', from: 'id', action: tap('Next', '（证件已被别的账号使用）', ' (the ID is used by another account)') },
        { id: 'login', page: 'login', action: tap('Log in to your existing account') },
        { id: 'recover', page: 'phone-old', from: 'inuse', action: tap('Can’t access that number') },
        { id: 'other', page: 'kyc-id', state: 'Not chosen', from: 'inuse', action: tap('Use a different ID') }] },

    { id: 'apply-plus', group: 'bills', sub: 'welcome',
      title: t('选 Plus 申请并上传账单', 'Apply with Plus and add bills'),
      who: t('注册后选了 Plus 的新用户', 'A new user who picked Plus after sign-up'),
      goal: t('提交申请和账单，等 Plus 审核', 'Send the application and bills for the Plus check'),
      steps: [
        { id: 'choose', page: 'choose' },
        { id: 'upload', page: 'plus-upload', state: 'From the product choice', action: tap('Choose Plus', '（先加账单，不能跳过）', ' (bills first, no Skip)') },
        { id: 'est', page: 'kyc-estimate', action: t('至少加一份信用卡或网贷账单，点 "Continue"', 'Add at least one credit card or loan app bill, tap "Continue"') },
        { id: 'contact', page: 'kyc-contact', action: N.fillApp },
        { id: 'review', page: 'home', state: 'Plus · bills in review', action: tap('Submit', '（账单已经加过，直接提交）', ' (the bills are in already, so it sends)') },
        { id: 'bills', page: 'bills', state: 'Plus · applied, bills in review', cost: { inputs: 0, wait: true }, action: tab('Bills') }] },

    { id: 'upgrade-before-applying', group: 'applying',
      title: t('还没申请的 Express 用户在账单页升级 Plus', 'Upgrade to Plus before applying'),
      who: t('选了 Express、还没填完申请的新用户', 'A new Express user who hasn’t finished applying'),
      goal: t('从账单页开始申请，最后加账单', 'Apply from the Bills tab, adding bills at the end'),
      steps: [
        { id: 'home', page: 'home', state: 'New user' },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (application not finished)', action: tab('Bills') },
        { id: 'est', page: 'kyc-estimate', action: tap('Upgrade to Plus') },
        { id: 'contact', page: 'kyc-contact', action: N.fillApp },
        { id: 'upload', page: 'plus-upload', state: 'From the application', action: tap('Submit', '（账单放在申请最后一步）', ' (the bills are the application’s last step)') },
        { id: 'skip', page: 'plus-skip', from: 'upload', action: t('点右上角 "Skip"', 'Tap "Skip" at the top') },
        { id: 'express', page: 'home', state: 'Application in review', action: tap('Skip for now', '（用 Express 提交申请）', ' (the application goes with Express)') },
        { id: 'add', page: 'plus-upload', state: 'From the application', from: 'skip', action: tap('Add a bill', '（关掉提示，留在上传页）', ' (closes, back to the bills page)') },
        { id: 'login', page: 'login', from: 'bills', action: tap('Upgrade to Plus', '（还没登录时）', ' (when not logged in)') }] },

    { id: 'documents-needed', group: 'applying',
      title: t('补充收入证明', 'Add proof of income'),
      who: t('申请需要补材料的人', 'Someone whose application needs documents'),
      goal: t('上传收入证明，让申请继续审核', 'Send proof of income so the review goes on'),
      steps: [
        { id: 'home', page: 'home', state: 'Documents needed' },
        { id: 'docs', page: 'docs', action: tap('Add documents') },
        { id: 'sent', page: 'home', state: 'Application in review', action: t('至少上传一个文件，点 "Next"', 'Upload at least one file, tap "Next"') },
        { id: 'later', page: 'home', state: 'Documents needed', from: 'docs', action: tap('Not now') },
        { id: 'chat', page: 'support', from: 'home', action: tap('Have a question about your application? Chat with support!') }] },

    /* ================= Express users ================= */
    { id: 'open-app-credit-increase', group: 'express',
      title: t('打开 App 看到额度提升', 'Open the app to a credit limit increase'),
      who: t('刚加了临时额度的用户', 'A user who has just been given temporary credit'),
      goal: t('知道额度提升了多少、到什么时候', 'See how much credit was added and until when'),
      na: [{ exception: 'declined', why: t('只是播放额度提升动画，不提交任何需要批准的申请，不会被拒。', 'The screen only plays the credit increase animation and sends nothing for approval, so nothing can be declined.') }],
      steps: [
        { id: 'open', page: 'opening', cost: { inputs: 0 }, notes: [N.opening] },
        { id: 'intro', page: 'home', state: 'Credit limit increase', cost: { inputs: 0 }, action: t('自动：打开 App 时播放', 'Automatic: plays as the app opens'),
          notes: [dev('演示：Tune 打开 Credit limit increase 时才在启动时播放；没有临时额度时没有可宣布的，不播放。',
            'Demo: plays on open when Tune turns it on; with no temporary credit there is nothing to announce, so no intro.')] },
        { id: 'home', page: 'home', state: 'Credit ready · repaying', cost: { inputs: 0 }, action: t('自动：动画收进首页额度卡', 'Automatic: the animation closes into the home card') }] },

    { id: 'borrow', group: 'express',
      title: t('借一笔钱', 'Borrow'),
      who: t('有额度、没有借款的 Express 用户', 'An Express user with credit and no loan'),
      goal: t('选金额和期数，提交借款', 'Pick an amount and a term, send the loan'),
      na: [{ exception: 'empty', why: t('没有优惠券时，借款页直接不显示优惠券区，这条路径上也没有别的列表，所以不会出现空状态。', 'With no coupons the order page leaves the coupons block out, and nothing else on this path is a list, so there is no empty state to show.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 } },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Withdraw'), notes: [N.borrowStart] },
        { id: 'order', page: 'withdraw', state: 'Order page', cost: { inputs: 1 }, action: t('输入金额，点期数 "4 Term" / "6 Term" / "8 Term"', 'Type an amount, tap a term: "4 Term" / "6 Term" / "8 Term"') },
        { id: 'notice', page: 'agreenotice', from: 'order', cost: { inputs: 0 }, action: tap('Confirm', '（还没勾协议）', ' (agreement not ticked)'), notes: [N.agree] },
        { id: 'otp', page: 'loan-otp', from: 'order', cost: { inputs: 1, wait: true }, action: t('勾选协议，点 "Confirm"', 'Tick the agreement, tap "Confirm"') },
        { id: 'sent', page: 'home', state: 'Loan in review', cost: { inputs: 0, wait: true }, action: t('点 "Get verification code"，输入验证码；播放 Order submit 后回到首页', 'Tap "Get verification code", type the code; Order submit plays, then home'),
          notes: [N.demoOtp, dev('订单一提交，这笔金额就算已用额度：首页额度卡、额度中心和额度记录都跟着变。', 'Once the order is sent its amount counts as used credit: the home card, the hub and credit history follow.')] },
        { id: 'rating', page: 'rating', from: 'otp', cost: { inputs: 0 }, action: t('输入验证码后回到首页，约 1 秒后弹出评分', 'After the code, home, then the rating sheet about a second later'),
          notes: [dev('演示：只在 Tune → Ask for a rating 打开时出现。', 'Demo: only when Tune → Ask for a rating is on.')] },
        { id: 'change', page: 'phone-old', from: 'otp', cost: { inputs: 1 }, action: t('点号码旁的 "Change"', 'Tap "Change" next to the number') },
        { id: 'rating-help', page: 'support', from: 'rating', cost: { inputs: 0 }, action: t('点 "Not satisfied"，再点 "Contact customer support"', 'Tap "Not satisfied", then "Contact customer support"') }] },

    { id: 'borrow-coupons', group: 'express',
      title: t('借款时用优惠券', 'Use a coupon on a loan'),
      who: t('有优惠券、正在借款的用户', 'A user with coupons, ordering a loan'),
      goal: t('选一张合适的券，看清还款计划', 'Pick a coupon that fits and see the repayment plan'),
      na: [{ exception: 'empty', why: t('“See all” 只在有优惠券时才显示，所以选券页不会是空的；没有券时整个优惠券区都不显示。', '“See all” only shows when there are coupons, so the coupon picker is never empty; with none, the whole coupons block is left out.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 } },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Withdraw') },
        { id: 'order', page: 'withdraw', state: 'Order page', cost: { inputs: 1 }, action: t('输入金额，点期数', 'Type an amount, tap a term') },
        { id: 'picker', page: 'picker', from: 'order', cost: { inputs: 1 }, action: t('点优惠券区的 "See all 3"', 'Tap "See all 3" in the coupons') },
        { id: 'picked', page: 'withdraw', state: 'Order page', cost: { inputs: 0 }, action: t('选一张券，点 "Confirm"（金额或期数按券的要求调整）', 'Pick a coupon, tap "Confirm" (the amount or term moves to what it needs)') },
        { id: 'picker-never', page: 'nocoupon', from: 'picker', cost: { inputs: 0 }, action: t('选一张要求借款额高于可借额度的券，点 "Confirm"（券不用上，说明原因）', 'Pick a coupon that needs more than can be borrowed now, tap "Confirm" (it stays off, and says why)') },
        { id: 'keep', page: 'keep', from: 'order', cost: { inputs: 1 }, action: t('拖动金额，或点一个这张券不支持的期数', 'Drag the amount, or tap a term the coupon doesn’t take') },
        { id: 'never', page: 'nocoupon', from: 'order', cost: { inputs: 0 }, action: t('勾选一张要求借款额高于现在可借额度的券', 'Tick a coupon that needs more than can be borrowed now') },
        { id: 'plan', page: 'plan', from: 'order', cost: { inputs: 0 }, action: tap('View payment schedule') }] },

    { id: 'borrow-other-ways', group: 'express',
      title: t('从其他地方开始借款', 'Other ways to start a loan'),
      who: t('有额度的 Express 用户', 'An Express user with credit'),
      goal: t('从消息、额度中心或优惠券开始借款', 'Start a loan from a message, the credit limit hub or a coupon'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying', cost: { inputs: 0 } },
        { id: 'coupons', page: 'coupons', state: 'Three', cost: { inputs: 0 }, action: tap('Coupons for your next loan', ' 卡片', ' card') },
        { id: 'use', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Use', '（某张券上）', ' on a coupon'),
          notes: [dev('点 Use 的券在选好金额和期数后自动用上；不满足条件时借款会调到券要求的金额 / 期数。', 'The coupon tapped is put on the loan once the amount and term are chosen; if it doesn’t fit, the loan moves to what it needs.')] },
        { id: 'never', page: 'nocoupon', cost: { inputs: 0 }, action: t('点期数（这张券要求的借款额高于可借额度）', 'Tap a term (this coupon needs more than can be borrowed now)') },
        { id: 'inbox', page: 'inbox', state: 'Unread', from: 'home', cost: { inputs: 0 }, action: t('点右上角 "Inbox"', 'Tap "Inbox" at the top'),
          notes: [N.reminder] },
        { id: 'msg', page: 'message', state: 'Credit limit ready', cost: { inputs: 0 }, action: tap('Your credit limit is ready') },
        { id: 'go', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Go to borrow'),
          notes: [dev('只有额度可用的用户点了进入借款，其他状态点了回首页。', 'Only a user with credit ready goes to ordering; anyone else goes home.')] },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hub', page: 'hub', cost: { inputs: 0 }, action: t('点额度卡（"Available credit"）', 'Tap the credit card ("Available credit")'), notes: [N.hubFail] },
        { id: 'hub-wd', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Withdraw'), notes: [N.borrowStart] }] },

    { id: 'coupon-centre', group: 'express',
      title: t('查看优惠券', 'Look at coupons'),
      who: t('有额度的 Express 用户', 'An Express user with credit'),
      goal: t('看有哪些券、用过哪些、过期哪些', 'See coupons to use, used and expired'),
      na: [{ exception: 'declined', why: t('只是查看优惠券，没有任何需要系统批准的步骤，不会被拒。', 'Looking at coupons asks the system to approve nothing, so nothing can be declined.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying', cost: { inputs: 0 } },
        { id: 'three', page: 'coupons', state: 'Three', cost: { inputs: 0 }, action: tap('Coupons for your next loan', ' 卡片（两张以上：并排）', ' card (two or more: side by side)') },
        { id: 'one', page: 'coupons', state: 'One', from: 'home', cost: { inputs: 0 }, action: tap('Coupons for your next loan', ' 卡片（只有一张：宽卡片）', ' card (just one: the wide card)') },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'none', page: 'coupons', state: 'None', cost: { inputs: 0 }, exception: 'empty', action: tap('Coupons', '（没有券时首页不显示券卡片，只能从这里进）', ' (with none, Home hides the coupons card: this is the only way in)') },
        { id: 'acc-three', page: 'coupons', state: 'Three', from: 'acc', cost: { inputs: 0 }, action: tap('Coupons') },
        { id: 'back-home', page: 'home', state: 'Credit ready · repaying', from: 'acc', cost: { inputs: 0 }, action: tab('Home') }] },

    { id: 'withdrawal-method', group: 'express',
      title: t('更换收款方式', 'Change where the money goes'),
      who: t('正在借款的用户', 'A user ordering a loan'),
      goal: t('换成另一个电子钱包或银行卡', 'Switch to another e-wallet or bank'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 } },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Withdraw') },
        { id: 'order', page: 'withdraw', state: 'Order page', cost: { inputs: 1 }, action: t('输入金额，点期数', 'Type an amount, tap a term') },
        { id: 'method', page: 'method', cost: { inputs: 2 }, action: t('点收款方式卡片（GCash · Ending in 4057）', 'Tap the withdrawal method card (GCash · Ending in 4057)'), notes: [N.method] },
        { id: 'wallet', page: 'withdraw', state: 'Order page', cost: { inputs: 0 }, action: t('选电子钱包，输入账号，点 "Continue"', 'Pick an e-wallet, type the account number, tap "Continue"') },
        { id: 'banks', page: 'banks', from: 'method', cost: { inputs: 1 }, action: t('点 "Online bank"，再点 "Bank name"', 'Tap "Online bank", then "Bank name"') },
        { id: 'rebind', page: 'rebind', cost: { inputs: 0, wait: true }, action: t('选银行（回到收款方式页），输入账号，点 "Continue"', 'Pick the bank (back on the method page), type the account number, tap "Continue"') },
        { id: 'back', page: 'withdraw', state: 'Order page', cost: { inputs: 0 }, action: t('自动：对勾之后回到订单页', 'Automatic: back to the order page after the tick') }] },

    { id: 'transfer-failed', group: 'express',
      title: t('放款失败，换收款方式', 'Transfer failed: change the method'),
      who: t('借款没打到账户里的用户', 'A user whose loan didn’t reach their account'),
      goal: t('换一个收款方式，让借款重新发放', 'Change the withdrawal method so the loan is sent again'),
      steps: [
        { id: 'home', page: 'home', state: 'Transfer failed', cost: { inputs: 0 }, exception: 'fail', notes: [N.openRequest] },
        { id: 'order', page: 'order', state: 'Transfer failed', cost: { inputs: 0 }, exception: 'fail', action: tap('You have updates on your loan') },
        { id: 'method', page: 'method', cost: { inputs: 2 }, action: tap('Change withdrawal method'), notes: [N.method] },
        { id: 'review', page: 'order', state: 'In review', cost: { inputs: 0, wait: true }, action: t('选好方式，输入账号，点 "Continue"（申请回到审核中）', 'Pick a method, type the account number, tap "Continue" (the request is back in review)') },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', cost: { inputs: 0 }, action: tap('Loan history'), notes: [N.histNames] },
        { id: 'action', page: 'order', state: 'Transfer failed', cost: { inputs: 0 }, exception: 'fail', action: t('点标着 "Action needed" 的那一笔', 'Tap the loan marked "Action needed"') }] },

    { id: 'loan-in-review', group: 'express',
      title: t('借款审核中，查看申请', 'Loan in review: check the request'),
      who: t('刚提交借款的用户', 'A user who has just sent a loan'),
      goal: t('看这笔借款审核到哪了', 'See where the loan request is'),
      steps: [
        { id: 'home', page: 'home', state: 'Loan in review', cost: { inputs: 0, wait: true },
          notes: [N.openRequest, ask('首页的 “Application in progress” 卡片不能点，要看这笔借款只能去 我的 → Loan history。首页卡片要不要能点开借款申请页（像放款失败的提示条那样）？',
            'Home’s “Application in progress” card can’t be tapped; the request is only in Account → Loan history. Should the card open the loan application page, as the transfer-failed strip does?')] },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'hist', page: 'history', cost: { inputs: 0 }, action: tap('Loan history'), notes: [N.histNames] },
        { id: 'order', page: 'order', state: 'In review', cost: { inputs: 0 }, action: t('点标着 "Under review" 的那一笔', 'Tap a loan marked "Under review"') }] },

    { id: 'borrow-fallback', group: 'express',
      title: t('Withdraw 加载不出来时借款', 'Borrow when the Withdraw screen can’t load'),
      who: t('有额度、网络或加载出问题的用户', 'A user with credit whose Withdraw screen didn’t load'),
      goal: t('用备用页照样借款', 'Order the loan on the fallback pages'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan', cost: { inputs: 0 },
          notes: [dev('备用页只在 Withdraw demo 的代码加载失败时出现（screens-withdraw.js → APP.borrow）。', 'The fallback pages show only when the Withdraw demo’s code can’t load (screens-withdraw.js → APP.borrow).')] },
        { id: 'amount', page: 'amount', cost: { inputs: 2 }, exception: 'fail', action: tap('Withdraw', '（Withdraw 页面没加载出来）', ' (the Withdraw screen didn’t load)') },
        { id: 'loan', page: 'loan', cost: { inputs: 1 }, action: t('输入金额，点期数', 'Type an amount, tap a term'),
          notes: [dev('这里没勾协议点 Confirm 会滚到协议处提示，而 Withdraw 订单页弹 Notice；正式规则（PHL-1699）是 Notice。', 'Here Confirm before the agreement scrolls down to it and nudges, while the Withdraw order page opens a Notice; the production rule (PHL-1699) is the Notice.')] },
        { id: 'edit', page: 'amount', from: 'loan', cost: { inputs: 1 }, action: t('点金额旁的铅笔', 'Tap the pencil next to the amount') },
        { id: 'picker', page: 'picker', from: 'loan', cost: { inputs: 1 }, action: t('点优惠券区的 "See all"', 'Tap "See all" in the coupons') },
        { id: 'keep', page: 'keep', from: 'loan', cost: { inputs: 1 }, action: t('拖动金额，或点一个券不支持的期数', 'Drag the amount, or tap a term the coupon doesn’t take') },
        { id: 'plan', page: 'plan', from: 'loan', cost: { inputs: 0 }, action: tap('View payment schedule') },
        { id: 'method', page: 'method', from: 'loan', cost: { inputs: 2 }, action: t('点收款方式卡片', 'Tap the withdrawal method card'), notes: [N.method] },
        { id: 'otp', page: 'loan-otp', from: 'loan', cost: { inputs: 1, wait: true }, action: t('勾选协议，点 "Confirm"', 'Tick the agreement, tap "Confirm"') },
        { id: 'coupons', page: 'coupons', state: 'Three', from: 'home', cost: { inputs: 0 }, action: tap('Coupons for your next loan', ' 卡片', ' card') },
        { id: 'use', page: 'loan', cost: { inputs: 1 }, action: tap('Use', '（Withdraw 没加载出来时直接进借款详情）', ' (with Withdraw not loaded, the loan details open directly)') },
        { id: 'use-never', page: 'nocoupon', from: 'coupons', cost: { inputs: 0 }, action: tap('Use', '（这张券要求的借款额高于可借额度：借款详情打开后弹出）', ' on a coupon that needs more than can be borrowed now (it shows once the loan details open)') }] },

    { id: 'sent-back-borrow', group: 'express',
      title: t('Plus 账单被退回，照常借款', 'Plus bills sent back: borrow as usual'),
      who: t('申请 Plus 但账单被退回的 Express 用户', 'An Express user whose bills for Plus were sent back'),
      goal: t('照常借款，或换账单再申请 Plus', 'Borrow as usual, or send other bills for Plus'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · bills sent back', cost: { inputs: 0 }, exception: 'declined',
          notes: [dev('FOR DEVELOPERS：演示里这个状态隐藏了 Next payment 和优惠券卡片，只是为了让画面聚焦在退回提示上，不是规则。正式 App 按业务逻辑：有待还款 / 有券就照常显示（pages.js → home → handoff）。',
            'FOR DEVELOPERS: the demo hides Next payment and the coupons card here only to keep the screen on the strip; it is not a rule. In the real app both follow the business logic: show them whenever there is a payment due or coupons (pages.js → home → handoff).'),
            dev('额度主卡照常显示、可以借款；主卡下方的提示条 “We couldn’t use your bills for Plus” 只显示到第一次点击为止，之后不再出现（按账号记住，例如后端记已读标记）；再次提交账单后按新的审核结果显示（handoff）。',
              'The credit card shows as usual and they can borrow; the strip under it, “We couldn’t use your bills for Plus”, shows until it is tapped once, then never again (remember it per account, e.g. a seen flag on the server); new bills sent: show by the new result (handoff).')] },
        { id: 'borrow', page: 'withdraw', state: 'Amount entry', cost: { inputs: 1 }, action: tap('Withdraw') },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home', cost: { inputs: 0 }, action: tap('We couldn’t use your bills for Plus', ' 提示条', ' strip') },
        { id: 'upload', page: 'plus-upload', state: 'After bills were sent back', cost: { inputs: 1 }, action: tap('Upload a bill'),
          notes: [dev('这里的 “Upload a bill” 直接打开 Plus 上传账单页（Add your bills for Plus），不是 Bills 记账用的单张上传页（handoff）。',
            'This “Upload a bill” opens the Plus bills page (Add your bills for Plus), not the bill tool’s single upload (handoff).')] }] },

    { id: 'express-bills-card', group: 'bills', sub: 'manage',
      title: t('首页的账单卡片', 'The bills card on Home'),
      who: t('还没加过账单的 Express 用户', 'An Express user who hasn’t added a bill'),
      goal: t('了解账单功能和升级 Plus', 'Find out about bills and moving up to Plus'),
      na: [{ exception: 'declined', why: t('只是看账单介绍页，不提交任何需要批准的申请，不会被拒。', 'The screens only introduce bills and send nothing for approval, so nothing can be declined.') }],
      steps: [
        { id: 'home', page: 'home', state: 'Express · Bills card', cost: { inputs: 0 } },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (no bills yet)', cost: { inputs: 0 }, action: tap('See all your bills in one place', ' 卡片', ' card') },
        { id: 'tab', page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home', cost: { inputs: 0 }, action: tab('Bills') },
        { id: 'back-home', page: 'home', state: 'Express · Bills card', from: 'tab', cost: { inputs: 0 }, action: tab('Home') },
        { id: 'support', page: 'support', from: 'home', cost: { inputs: 0 }, action: t('点右上角 "Contact us"', 'Tap "Contact us" at the top') }] },

    { id: 'credit-on-hold', group: 'express',
      title: t('额度被冻结', 'Credit on hold'),
      who: t('额度暂停使用的用户', 'A user whose limit is paused'),
      goal: t('了解原因，照常还款', 'Find out why, and keep repaying'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit on hold', cost: { inputs: 0 } },
        { id: 'chat', page: 'support', cost: { inputs: 0 }, action: tap('Have a question about the hold? Chat with support!') },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', cost: { inputs: 0 }, action: tap('Pay now') }] },

    { id: 'limit-expired', group: 'express',
      title: t('额度过期，重新申请', 'Limit expired: reapply'),
      who: t('额度已过期的用户', 'A user whose limit has expired'),
      goal: t('重新申请拿到新额度', 'Apply again for a new limit'),
      steps: [
        { id: 'home', page: 'home', state: 'Limit expired', cost: { inputs: 0 } },
        { id: 'est', page: 'kyc-estimate', cost: { inputs: 0 }, action: tap('Reapply now') },
        /* one step for the whole application: cost = basic information 11 + ID 3 + check the details 3 + selfie 1 (and its wait) + trusted contact 2 */
        { id: 'contact', page: 'kyc-contact', cost: { inputs: 20, wait: true }, action: N.fillApp },
        { id: 'sent', page: 'home', state: 'Application in review', cost: { inputs: 0, wait: true }, action: tap('Submit'),
          notes: [dev('重新申请的人保留正在还的那笔借款（首页仍显示 Next payment）。', 'Someone reapplying keeps the loan they are repaying (Home still shows Next payment).')] },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', cost: { inputs: 0 }, action: tap('Pay now', '（还有借款在还时）', ' (with a loan still being repaid)') }] },
    { id: 'move-up-to-plus', group: 'express',
      title: t('Express 用户加账单升级 Plus', 'Express: add bills to move up to Plus'),
      who: t('已经有额度、还没交过 Plus 账单的 Express 用户', 'An Express user with credit who hasn’t sent bills for Plus'),
      goal: t('交账单，换 Plus 和更高的额度', 'Send bills for Plus and a higher limit'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying', cost: { inputs: 0 } },
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 }, action: tab('Account') },
        { id: 'upgrade', page: 'plus-upload', state: 'First time', cost: { inputs: 1 }, action: tap('Upgrade to Plus'),
          notes: [dev('“Upgrade to Plus” 这一行只给登录了、选了 Express、还没交过 Plus 账单的用户（S.plus = none）。', 'The “Upgrade to Plus” row shows only for a logged-in Express user who hasn’t sent bills for Plus (S.plus = none).'),
            dev('每种账单一行清单：点 +，再选拍照或文件，只有一个菜单，不会弹两次（负责人，2026-12-16）。', 'One checklist row per kind: tap +, then the photo or file, in one menu, never two (owner, 2026-12-16).'), N.demoUpload] },
        { id: 'sent', page: 'account', state: 'Express · Plus bills in review', cost: { inputs: 0, wait: true }, action: t('至少加一份信用卡或网贷账单，点 "Submit"（回到我的页，提示照常可以用 Express 借款；“Upgrade to Plus” 这一行不再显示）', 'Add at least one credit card or loan app bill, tap "Submit" (back on Account; a note says they can still borrow with Express; the "Upgrade to Plus" row is gone)') },
        { id: 'hub', page: 'hub', from: 'acc', cost: { inputs: 0 }, action: t('点额度卡（"Available credit"）', 'Tap the credit card ("Available credit")'), notes: [N.hubFail] },
        { id: 'nudge', page: 'plus-upload', state: 'First time', cost: { inputs: 1 }, action: tap('Add a bill to raise your limit'),
          notes: [dev('这张卡同样只给还没交过 Plus 账单的 Express 用户。', 'This card too shows only for Express users who haven’t sent bills for Plus.')] },
        { id: 'hub-back', page: 'hub', state: 'Express · Plus bills in review', cost: { inputs: 0, wait: true }, action: t('加账单，点 "Submit"（回到额度中心，这张卡不再显示）', 'Add a bill, tap "Submit" (back on the hub, the card is gone)') },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home', cost: { inputs: 0 }, action: tab('Bills') },
        { id: 'one', page: 'bill-upload', cost: { inputs: 2, wait: true }, action: tap('Upload a bill'),
          notes: [ask('Express 用户（还没交过 Plus 账单）在 Bills 的 Plus 介绍页点 “Upload a bill”，现在打开 Bills 记账用的单张上传页（Upload a bill），而不是 Plus 上传账单页（Add your bills for Plus）。账单被退回的人点同一个按钮会去 Plus 上传页。要不要也去 Plus 上传页？',
            'An Express user who hasn’t sent bills for Plus taps “Upload a bill” on the Plus pitch in Bills: it opens the bill tool’s single upload (Upload a bill), not the Plus page (Add your bills for Plus). Someone whose bills were sent back goes to the Plus page from the same button. Should this one go to the Plus page too?')] },
        { id: 'hand', page: 'bill-manual', from: 'bills', cost: { inputs: 3 }, action: tap('Add one by hand'),
          notes: [dev('手动添加的账单马上出现在日历上，但不算 Plus 的账单（页面上写着 “Only bills you upload count toward Plus.”）。', 'A bill typed in shows on the calendar at once but doesn’t count toward Plus (the page says “Only bills you upload count toward Plus.”).')] }] },

    { id: 'plus-sent-back', group: 'express',
      title: t('Plus 账单被退回：从消息重新上传', 'Plus bills sent back: try again from the message'),
      who: t('申请 Plus 但账单被退回的 Express 用户', 'An Express user whose bills for Plus were sent back'),
      goal: t('看清退回的原因，换一份账单再交', 'See why the bills were sent back and send others'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · bills sent back', cost: { inputs: 0 }, exception: 'declined',
          notes: [dev('演示里账单被退回时首页隐藏了 Next payment 和优惠券卡片。这只是演示、不是规则（pages.js 的 handoff）：正式 App 按业务逻辑照常显示。',
            'The demo hides Next payment and the coupons card on Home when bills are sent back. That’s demo only, not a rule (the pages.js handoff): the real app shows them by the business logic.')] },
        { id: 'inbox', page: 'inbox', state: 'Unread · bills sent back', cost: { inputs: 0 }, action: t('点右上角 "Inbox"', 'Tap "Inbox" at the top'), notes: [N.reminder] },
        { id: 'msg', page: 'message', state: 'Bills sent back', cost: { inputs: 0 }, exception: 'declined', action: tap('We couldn’t use your bills') },
        { id: 'upload', page: 'plus-upload', state: 'After bills were sent back', cost: { inputs: 1 }, action: tap('Upload other bills'),
          notes: [dev('上传页最上面先说明上次为什么不行（和消息里的原因一样），让这次不再被退回。', 'The page opens with why the last bills didn’t work (the same reason the message gives), so the next ones don’t go the same way.')] },
        { id: 'sent', page: 'inbox', state: 'Unread · bills sent back', cost: { inputs: 0, wait: true }, action: t('加账单，点 "Submit"（消息页已被上传页替换，回到消息中心）', 'Add a bill, tap "Submit" (the upload replaced the message, so it goes back to the Inbox)') }] },

    { id: 'credit-history', group: 'express',
      title: t('查看额度记录', 'Look at credit history'),
      who: t('有额度的 Express 用户', 'An Express user with credit'),
      goal: t('看额度怎么变的、每次借还款用了多少', 'See how the limit changed and what each loan and repayment did'),
      na: [{ exception: 'declined', why: t('只是查看额度记录，不提交任何需要批准的申请，不会被拒。', 'The screens only show history and send nothing for approval, so nothing can be declined.') }],
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in', cost: { inputs: 0 } },
        { id: 'hub', page: 'hub', cost: { inputs: 0 }, action: t('点额度卡（"Available credit"）', 'Tap the credit card ("Available credit")'), notes: [N.hubFail] },
        { id: 'adj', page: 'credit', cost: { inputs: 0 }, action: tap('Credit adjustments'),
          notes: [dev('记录加载失败时，显示这个标签的空状态，没有重试（正式规则 PHL-1699）。', 'When the history can’t be loaded, the tab shows its empty state, with no retry (production rule, PHL-1699).')] },
        { id: 'act', page: 'credit', from: 'hub', cost: { inputs: 0 }, action: tap('Borrowing activity', '（打开同一页的另一个标签）', ' (the same page, its other tab)') }] },

    /* ================= Plus users ================= */
    { id: 'plus-home', group: 'plus',
      title: t('Plus 用户的首页', 'Home for a Plus user'),
      who: t('Plus 审核通过的用户', 'A user approved for Plus'),
      goal: t('看本周要还的账单，借款或还款', 'See the bills due this week, borrow or repay'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'bills', page: 'bills', state: 'List', action: t('点 "… bills due this week" 卡片', 'Tap the "… bills due this week" card') },
        { id: 'borrow', page: 'withdraw', state: 'Amount entry', from: 'home', action: tap('Withdraw') },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', action: tap('Pay now') },
        { id: 'acc', page: 'account', state: 'Plus', from: 'home', action: tab('Account'),
          notes: [dev('Plus 用户的头像下写 “Plus since …”，并带 Plus 标；没有 “Upgrade to Plus” 这一行（只给还没申请 Plus 的 Express 用户）。', 'A Plus user’s profile shows the Plus badge and “Plus since …”; there is no “Upgrade to Plus” row (only Express users who haven’t sent bills get it).')] }] },
    { id: 'bills-checked', group: 'bills', sub: 'manage',
      title: t('Plus 审核通过的消息', 'The message that bills are checked'),
      who: t('刚通过 Plus 账单审核的用户', 'A user whose bills for Plus have just been checked'),
      goal: t('从消息去看账单日历', 'Go from the message to their bills'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'inbox', page: 'inbox', state: 'Unread · bills checked', action: t('点右上角 "Inbox"', 'Tap "Inbox" at the top'), notes: [N.reminder] },
        { id: 'msg', page: 'message', state: 'Bills checked', action: tap('Your bills are checked') },
        { id: 'bills', page: 'bills', state: 'List', action: tap('See your bills') }] },

    { id: 'see-bills', group: 'bills', sub: 'manage',
      title: t('查看账单：列表、日历、分析', 'Look at bills: List, Calendar, Insights'),
      who: t('有账单的 Plus 用户', 'A Plus user with bills'),
      goal: t('看哪天要还什么、还了多少', 'See what is due when, and what has been paid'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'list', page: 'bills', state: 'List', action: tab('Bills'),
          notes: [dev('Bills 打开时在 List（S.billsView 默认 list）；List · Calendar · Insights 三个小标签跟着页面滚动，不在顶栏里（负责人，2026-12-11）。', 'Bills opens on List (S.billsView defaults to list); the List · Calendar · Insights tabs scroll with the page, not part of the header (owner, 2026-12-11).')] },
        { id: 'bill', page: 'bill', state: 'Credit card (full / minimum)', action: t('点 "Bills and loan apps" 里的一行（例如 BPI）', 'Tap a row under "Bills and loan apps" (e.g. BPI)'),
          notes: [dev('账单页像 sheet 一样从下面升起，盖在 Bills 上（负责人，2026-12-11）。信用卡点 "Mark as paid" 先选 Full / Minimum / Other。', 'A bill’s page rises like a sheet over Bills (owner, 2026-12-11). For a card, "Mark as paid" first asks Full / Minimum / Other.')] },
        { id: 'product', page: 'bill-product', action: t('点 "BPI history" 旁的 "See all"', 'Tap "See all" next to "BPI history"') },
        { id: 'product-bill', page: 'bill', state: 'Credit card (full / minimum)', action: t('在 "Payments to come" 或 "Paid" 里点一期', 'Tap a payment under "Payments to come" or "Paid"') },
        { id: 'cal', page: 'bills', state: 'Calendar', from: 'list', action: tap('Calendar') },
        { id: 'day', page: 'bill', state: 'Credit card (full / minimum)', action: t('点某一天，再点下面卡片里的账单', 'Tap a day, then a bill in the card under the calendar') },
        { id: 'ins', page: 'bills', state: 'Insights', from: 'list', action: tap('Insights') },
        { id: 'paid', page: 'paid-bills', action: tap('See paid bills') },
        { id: 'paid-bill', page: 'bill', state: 'Credit card (full / minimum)', action: t('点一笔已付的账单', 'Tap a paid bill') }] },

    { id: 'bills-more-menu', group: 'bills', sub: 'manage',
      title: t('账单页的 ⋯ 菜单', 'The ⋯ menu in Bills'),
      who: t('有账单的 Plus 用户', 'A Plus user with bills'),
      goal: t('看所有借款、已付账单和文件', 'See every loan, the paid bills and their documents'),
      steps: [
        { id: 'list', page: 'bills', state: 'List' },
        { id: 'loans', page: 'bills-loans', action: t('点左上角 ⋯（"More"），选 "Your loans"', 'Tap ⋯ ("More") at the top left, pick "Your loans"'),
          notes: [dev('Your loans 从右上角移进了 ⋯ 菜单（负责人，2026-12-14）。水电等月账单不算借款，不在这页。', 'Your loans moved from the top right into the ⋯ menu (owner, 2026-12-14). Monthly bills (utilities) aren’t loans and aren’t on this page.')] },
        { id: 'product', page: 'bill-product', action: t('点一个借款或信用卡', 'Tap a loan or a card') },
        { id: 'product-bill', page: 'bill', state: 'Credit card (full / minimum)', action: t('在 "Payments to come" 或 "Paid" 里点一期', 'Tap a payment under "Payments to come" or "Paid"') },
        { id: 'own', page: 'bill-product', state: 'PeraSure loan', from: 'loans', action: t('点 "PeraSure" 下的 PeraSure 借款', 'Tap the PeraSure loan under "PeraSure"') },
        { id: 'own-pay', page: 'payment', state: 'Repaying', action: tap('Repay', '（转到还款页，勾上最早没还的一期和它之前的）', ' (to the Payment tab, the earliest unpaid payment ticked)'),
          notes: [dev('从账单页还款会勾上这一期和它之前所有没还的期（BD.ticksFor）。', 'Paying from Bills ticks this payment and every unpaid one before it (BD.ticksFor).')] },
        { id: 'own-b', page: 'bills', state: 'Version B · repay in Bills', from: 'own', action: tap('Repay', '（版本 B：没有 Payment 标签，回到 Bills，还款列表在最上面）', ' (version B: no Payment tab, back on Bills with the repay list on top)') },
        { id: 'paid', page: 'paid-bills', from: 'list', action: t('点 ⋯，选 "Paid bills"', 'Tap ⋯, pick "Paid bills"'),
          notes: [dev('这里只有其他平台的账单；PeraSure 自己的借款记录在 我的 → Loan history。', 'Only bills from other platforms; the PeraSure loan history stays in Account → Loan history.')] },
        { id: 'docs', page: 'documents', from: 'list', action: t('点 ⋯，选 "Documents"', 'Tap ⋯, pick "Documents"'),
          notes: [dev('文件（工资单、银行流水）帮助申请，但不是账单，不上日历。这页的 "Add a document" 在演示里还没做。', 'Documents (payslips, bank statements) help an application but aren’t bills, so they aren’t on the calendar. "Add a document" isn’t in the test app yet.')] }] },

    { id: 'add-bill', group: 'bills', sub: 'manage',
      title: t('添加一份账单', 'Add a bill'),
      who: t('用账单工具的 Plus 用户', 'A Plus user using the bill tool'),
      goal: t('上传账单等我们审核，或手动加到日历上', 'Upload a bill for us to check, or type one in for the calendar'),
      steps: [
        { id: 'list', page: 'bills', state: 'List' },
        { id: 'add', page: 'bill-add', action: t('点右上角 "+"（"Add a bill"），或列表最下面的 "Add a bill"', 'Tap "+" ("Add a bill") at the top right, or "Add a bill" at the end of the list') },
        { id: 'upload', page: 'bill-upload', action: tap('Upload a bill'),
          notes: [ask('账单要不要限定时间（例如最近 3 个月内的）？现在这页和 Plus 上传页只写 “Your latest statement”，没有期限。',
            'Does a bill need to be from a set period (e.g. the last 3 months)? This page and the Plus page only say “Your latest statement”, with no limit.'),
            dev('没选账单类型就点 "Send for checking"：在 "What kind of bill" 下面标红一行，不用横幅；选了类型就消失（负责人，2026-12-16）。', 'Send for checking with no kind chosen: a red line under "What kind of bill", not a banner; it goes once a kind is picked (owner, 2026-12-16).'),
            dev('演示：Tune → Network “First try fails” 让第一次发送失败，文件保留。', 'Demo: Tune → Network “First try fails” makes the first send fail; the files stay.'), N.demoUpload] },
        { id: 'sent', page: 'bill-sent', action: t('选类型，加照片或文件，点 "Send for checking"', 'Pick the kind, add a photo or file, tap "Send for checking"'),
          notes: [dev('整页按 Order submit 的动效：硬币转着显示 “Sending your bill…”，落到对勾和标题，再出文字和 Done（负责人，2026-12-16）。', 'The whole page plays like Order submit: the coin turns with “Sending your bill…”, lands on the tick and the title, then the text and Done come in (owner, 2026-12-16).')] },
        { id: 'review', page: 'bills', state: 'Bills in review', action: tap('Done'),
          notes: [dev('审核中的账单不上日历，审核通过后才出现（通常 2–12 小时）。', 'Bills still in our check aren’t on the calendar; they show once checked (usually 2–12 hours).')] },
        { id: 'review-list', page: 'bills-review', action: tap('1 bill in review', ' 提示条（数字是审核中的份数）', ' strip (the number is how many are in review)') },
        { id: 'hand', page: 'bill-manual', from: 'add', action: tap('Add one by hand') },
        { id: 'due', page: 'date', state: 'Bill due date', action: tap('Due date', ' 栏', ' field') },
        { id: 'cal', page: 'bills', state: 'Calendar', from: 'hand', action: t('填好，点 "Add to calendar"（信用卡、网贷）', 'Fill it in, tap "Add to calendar" (credit card, loan app)'),
          notes: [dev('保存后回到 Bills 的日历，停在新账单的第一次还款那天。', 'Saved: back on Bills’ calendar, on the new bill’s first payment.')] },
        { id: 'repeat', page: 'bill-repeat', from: 'hand', action: t('类型选 Utility 或 Other，点 "Continue"', 'Type Utility or Other, tap "Continue"') },
        { id: 'cal-2', page: 'bills', state: 'Calendar', action: t('选 "Every month" 或 "Just once"，点 "Add to calendar"', 'Pick "Every month" or "Just once", tap "Add to calendar"') },
        { id: 'leave', page: 'bill-leave', from: 'hand', action: t('填了东西后点返回', 'Tap Back after typing something') }] },

    { id: 'plus-first-bill', group: 'bills', sub: 'archive',
      title: t('存档 · Plus 宣传页方案 B（功能性介绍）', 'Archive · Plus pitch plan B (features)'),
      who: t('现在没有用户会看到：Plus 用户一定有账单', 'No user sees this now: Plus users always have bills'),
      goal: t('留作 Plus 宣传页的方案 B：用功能介绍（一个日历、到期提醒）带用户加第一份账单', 'Kept as plan B of the Plus pitch: lead with what Bills does (one calendar, reminders) to get a first bill added'),
      steps: [
        { id: 'bills', page: 'bills', state: 'Archive · Plus pitch plan B (features)',
          notes: [{ kind: 'question', status: 'decided', text: t('Plus 用户还没有账单时，Bills 显示什么？', 'What does Bills show a Plus user with no bills yet?'),
            decided: { date: '2026-12-17', text: t('Plus 用户一定有账单（申请时就上传了），这一页不会出现。存档，当作 Plus 宣传页方案 B（功能性介绍方向）；方案 A 是现在 Express 用户看到的 Plus 介绍页（PlusPitch）。',
              'Plus users always have bills (they upload one when they apply), so this page never shows. Archived as plan B of the Plus pitch (the features direction); plan A is the Plus pitch Express users see now (PlusPitch).') } },
            dev('这一页是 BillsPromo：模糊的样例日历、Bills 能做的三件事、Upload a bill 和 Add one by hand。', 'This page is BillsPromo: a blurred sample month, three things Bills does, Upload a bill and Add one by hand.')] },
        { id: 'upload', page: 'bill-upload', action: tap('Upload a bill'), notes: [N.demoUpload] },
        { id: 'hand', page: 'bill-manual', from: 'bills', action: tap('Add one by hand') }] },

    { id: 'edit-or-delete-bill', group: 'bills', sub: 'manage',
      title: t('修改或删除账单', 'Edit or delete a bill'),
      who: t('有账单的 Plus 用户', 'A Plus user with bills'),
      goal: t('改正手填的账单，或删掉不要的', 'Fix a bill typed in by hand, or remove one'),
      steps: [
        { id: 'list', page: 'bills', state: 'List' },
        { id: 'bill', page: 'bill', state: 'Added by hand', action: t('点手填的账单（例如 Meralco）', 'Tap a bill typed in by hand (e.g. Meralco)') },
        { id: 'edit', page: 'bill-manual', action: tap('Edit this bill', '（只有手填的账单有）', ' (only bills typed in by hand)') },
        { id: 'saved', page: 'bills', state: 'Calendar', action: tap('Save changes') },
        { id: 'leave', page: 'bill-leave', from: 'edit', action: t('改了东西后点返回', 'Tap Back after changing something') },
        { id: 'delete', page: 'bill-delete', from: 'bill', action: tap('Delete this bill') },
        { id: 'gone', page: 'bills', state: 'List', action: tap('Delete', '（回到 Bills）', ' (back on Bills)'),
          notes: [dev('上传的账单删掉后要重新上传、重新审核（确认文字里会说）。', 'An uploaded bill that is deleted has to be uploaded and checked again (the confirm text says so).')] }] },

    /* ================= Bills only ================= */
    { id: 'bills-only-check-limit', group: 'bills', sub: 'bills-only',
      title: t('只管账单的人申请额度', 'Bills only: check a limit'),
      who: t('选了只管账单的用户', 'A user who only tracks bills'),
      goal: t('申请借款额度（带账单就是 Plus）', 'Apply for credit (with bills, that is Plus)'),
      steps: [
        { id: 'home', page: 'home', state: 'Bills only' },
        { id: 'est', page: 'kyc-estimate', action: tap('Check your limit') },
        { id: 'contact', page: 'kyc-contact', action: N.fillApp },
        { id: 'upload', page: 'plus-upload', state: 'From the application', action: tap('Submit', '（只管账单的人申请时要加账单）', ' (Bills only adds bills to apply)'),
          notes: [dev('账单已经审核过的只管账单用户跳过这一步：申请直接提交，变成 Plus（screens-kyc.js → submitApplication）。', 'A Bills-only user whose bills we have already checked skips this step: the application is sent at once and they become Plus (screens-kyc.js → submitApplication).')] },
        { id: 'review', page: 'home', state: 'Plus · bills in review', action: t('加账单，点 "Submit"（变成 Plus）', 'Add bills, tap "Submit" (they move to Plus)') },
        { id: 'bills', page: 'bills', state: 'Plus · applied, bills in review', cost: { inputs: 0, wait: true }, action: tab('Bills') },
        { id: 'skip', page: 'plus-skip', from: 'upload', action: t('点右上角 "Skip"', 'Tap "Skip" at the top') },
        { id: 'express', page: 'home', state: 'Application in review', action: tap('Skip for now', '（用 Express 提交）', ' (sent with Express)') },
        { id: 'acc', page: 'account', state: 'Bills only', from: 'home', action: tab('Account') },
        { id: 'acc-est', page: 'kyc-estimate', action: tap('Check your limit') }] },
    { id: 'bills-only-add-bills', group: 'bills', sub: 'bills-only',
      title: t('只管账单：加第一份账单', 'Bills only: add the first bill'),
      who: t('选了只管账单、还没有账单的用户', 'A Bills-only user with no bills yet'),
      goal: t('上传或手动加一份账单', 'Upload a bill or type one in'),
      steps: [
        { id: 'bills', page: 'bills', state: 'Bills only · empty' },
        { id: 'upload', page: 'bill-upload', action: tap('Upload a bill'), notes: [N.demoUpload] },
        { id: 'sent', page: 'bill-sent', action: t('选类型，加照片或文件，点 "Send for checking"', 'Pick the kind, add a photo or file, tap "Send for checking"') },
        { id: 'hand', page: 'bill-manual', from: 'bills', action: tap('Add one by hand') },
        { id: 'acc', page: 'account', state: 'Bills only', from: 'bills', action: tab('Account') },
        { id: 'docs', page: 'documents', action: tap('Documents') }] },

    /* ================= Declined ================= */
    { id: 'declined-home', group: 'declined',
      title: t('申请没通过', 'Application not approved'),
      who: t('申请被拒的用户', 'A user whose application wasn’t approved'),
      goal: t('问清原因，或加账单为下次申请做准备', 'Ask why, or add a bill for next time'),
      steps: [
        { id: 'home', page: 'home', state: 'Not approved' },
        { id: 'chat', page: 'support', action: tap('Have a question about the result? Chat with support!') },
        { id: 'bill', page: 'plus-upload', state: 'From Not approved', from: 'home', action: tap('Add a bill', '（页面标题是 Add a bill，不提升级）', ' (titled Add a bill: no upgrade promised)') },
        { id: 'back', page: 'home', state: 'Not approved', action: t('加账单，点 "Submit"（回到首页）', 'Add a bill, tap "Submit" (back home)') }] },

    /* ================= Repaying / overdue ================= */
    { id: 'repay-on-time', group: 'repay',
      title: t('按时还款', 'Repay on time'),
      who: t('正在还款的用户', 'A user repaying a loan'),
      goal: t('选一种方式付这一期', 'Pay this payment one way or another'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying' },
        { id: 'pay', page: 'payment', state: 'Repaying', action: tap('Pay now'), notes: [N.whole] },
        { id: 'tab', page: 'payment', state: 'Repaying', from: 'home', action: tab('Payment') },
        { id: 'scams', page: 'scams', from: 'pay', action: tap('Repay', '（第一次付款先看防诈骗提示）', ' (the first time, the anti-scam tips come first)') },
        { id: 'methods', page: 'paymethods', action: t('点两次 "Next"，再点 "I understand"', 'Tap "Next" twice, then "I understand"') },
        { id: 'app', page: 'pay', state: 'App', action: t('在 "Direct App Pay" 下点 GCash', 'Tap GCash under "Direct App Pay"') },
        { id: 'qr', page: 'pay', state: 'QR code', from: 'methods', action: t('在 "QR Code" 下点 GCash、Maya 或 BPI', 'Tap GCash, Maya or BPI under "QR Code"') },
        { id: 'transfer', page: 'pay', state: 'Transfer', from: 'methods', action: t('在 "Bill Payment"、"Online Transfer"、"Bank Transfer" 或 "Offline Payment" 里选一个', 'Pick one in "Bill Payment", "Online Transfer", "Bank Transfer" or "Offline Payment"') },
        { id: 'again', page: 'paymethods', from: 'pay', action: tap('Repay', '（已经看过防诈骗提示）', ' (anti-scam tips already seen)') },
        { id: 'strip', page: 'scams', from: 'pay', action: tap('Beware of scams…', ' 提示条', ' strip') },
        { id: 'detail', page: 'paydetail', from: 'pay', action: t('点某一期的 "Detail"', 'Tap "Detail" on a payment'), notes: [N.detailRows] }] },

    { id: 'repay-overdue', group: 'repay',
      title: t('逾期还款', 'Repay an overdue payment'),
      who: t('有一期逾期的用户', 'A user with an overdue payment'),
      goal: t('在加罚息前（或加了之后）尽快还上', 'Pay before the penalty (or once it is added)'),
      steps: [
        { id: 'home', page: 'home', state: 'Overdue',
          notes: [dev('卡片金额取整到比索；罚息前提示怎么避免罚息，加了罚息后说明已包含、怎么避免下一次（正式规则 PHL-1699）。', 'The card’s amount is cut to whole pesos; before the penalty the notice says how to avoid it, once charged that it is included and how to avoid another (production rule, PHL-1699).')] },
        { id: 'pay', page: 'payment', state: 'Overdue', action: tap('Pay now'), notes: [N.whole] },
        { id: 'detail', page: 'paydetail', action: t('点逾期那期的 "Detail"', 'Tap "Detail" on the overdue payment'), notes: [N.detailRows] },
        { id: 'penalty', page: 'payment', state: 'Overdue with penalty', from: 'home', action: tap('Pay now', '（第 4 天起已加罚息）', ' (from day 4 the penalty is added)') }] },

    { id: 'repay-coupons', group: 'repay',
      title: t('还款时用还款券', 'Use a repayment coupon'),
      who: t('有还款券、要还款的用户', 'A user with repayment coupons and a payment to make'),
      goal: t('给要还的那期选一张券，少付一点', 'Put a coupon on a payment and pay less'),
      steps: [
        { id: 'home', page: 'home', state: 'Overdue' },
        { id: 'six', page: 'payment', state: 'Repayment coupons · six', action: tap('Pay now', '（有还款券）', ' (with repayment coupons)') },
        { id: 'pick', page: 'repaycoupon', action: t('点已勾选那一期上的 "Choose a coupon"（或已用上的券）', 'Tap "Choose a coupon" (or the coupon already on it) on a ticked payment') },
        { id: 'none', page: 'payment', state: 'No repayment coupons', from: 'home', action: tap('Pay now', '（没有还款券：没有券这一行）', ' (no repayment coupons: no coupon line)') }] },

    { id: 'nothing-to-repay', group: 'repay',
      title: t('没有要还的', 'Nothing to repay'),
      who: t('有额度、没有借款的用户', 'A user with credit and no loan'),
      goal: t('确认没有待还款', 'Check that nothing is due'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan' },
        { id: 'pay', page: 'payment', state: 'Nothing to repay', action: tab('Payment') }] },

    { id: 'repay-version-b', group: 'bills', sub: 'repay',
      title: t('版本 B：在账单页还款', 'Version B: repay in Bills'),
      who: t('用三个标签版本（Home · Bills · Account）的还款用户', 'A user repaying, on the three-tab version (Home · Bills · Account)'),
      goal: t('没有 Payment 标签时照样还款', 'Repay without a Payment tab'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying' },
        { id: 'bills', page: 'bills', state: 'Version B · repay in Bills', action: tap('Pay now', '（版本 B 没有 Payment 标签：打开 Bills，还款列表在最上面）', ' (version B has no Payment tab: Bills opens, the repay list on top)'),
          notes: [N.whole] },
        { id: 'tab', page: 'bills', state: 'Version B · repay in Bills', from: 'home', action: tab('Bills') },
        { id: 'scams', page: 'scams', from: 'bills', action: tap('Repay', '（第一次付款先看防诈骗提示）', ' (the first time, the anti-scam tips come first)') },
        { id: 'methods', page: 'paymethods', action: t('点两次 "Next"，再点 "I understand"', 'Tap "Next" twice, then "I understand"') },
        { id: 'app', page: 'pay', state: 'App', action: t('选一种付款方式（例如 "Direct App Pay" 下的 GCash）', 'Pick a way to pay (e.g. GCash under "Direct App Pay")') },
        { id: 'again', page: 'paymethods', from: 'bills', action: tap('Repay', '（已经看过防诈骗提示）', ' (anti-scam tips already seen)') }] },

    { id: 'repay-from-bills', group: 'bills', sub: 'repay',
      title: t('从账单页还 PeraSure 借款', 'Repay the PeraSure loan from Bills'),
      who: t('在账单页看到 PeraSure 借款的 Plus 用户', 'A Plus user seeing the PeraSure loan in Bills'),
      goal: t('从账单直接去还款', 'Go from the bill straight to repaying'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'bills', page: 'bills', state: 'List', action: tab('Bills') },
        { id: 'bill', page: 'bill', state: 'PeraSure loan', action: t('点 "Your PeraSure loan" 里的那一行', 'Tap the row under "Your PeraSure loan"') },
        { id: 'pay', page: 'payment', state: 'Repaying', action: tap('Repay', '（转到还款页）', ' (to the Payment tab)'),
          notes: [dev('从账单页还款会勾上这一期和它之前所有没还的期（BD.ticksFor）。', 'Paying from Bills ticks this payment and every unpaid one before it (BD.ticksFor).')] },
        { id: 'b', page: 'bills', state: 'Version B · repay in Bills', from: 'bill', action: tap('Repay', '（版本 B：没有 Payment 标签，还款列表在 Bills 顶部）', ' (version B: no Payment tab, the repay list is at the top of Bills)') }] },

    { id: 'cancel-loan', group: 'repay',
      title: t('取消借款（还回本金）', 'Cancel a loan (repay the principal)'),
      who: t('借款后 24 小时内改变主意的用户', 'A user who changes their mind within 24 hours of the loan'),
      goal: t('选原因，还回本金取消借款', 'Give a reason and repay the principal to cancel'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying' },
        { id: 'acc', page: 'account', state: 'Logged in', action: tab('Account') },
        { id: 'hist', page: 'history', action: tap('Loan history'), notes: [N.histNames] },
        { id: 'record', page: 'loan-record', action: t('点一笔没有状态标签的借款', 'Tap a loan with no status label') },
        { id: 'cancel', page: 'cancel', action: tap('Cancel my loan') },
        { id: 'pay', page: 'pay', state: 'App', action: t('选一个原因，点 "Confirm"', 'Pick a reason, tap "Confirm"') },
        { id: 'stay', page: 'loan-record', from: 'cancel', action: tap('I changed my mind') }] },

    /* ================= Account & help ================= */
    { id: 'inbox-messages', group: 'account',
      title: t('看消息', 'Read messages'),
      who: t('登录了的用户', 'A logged-in user'),
      goal: t('看新消息，按消息里的按钮去下一步', 'Read new messages and follow their button'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'inbox', page: 'inbox', state: 'Unread', action: tap('Inbox', '（有未读时旁边标 “New”）', ' (marked “New” when there are unread ones)'), notes: [N.reminder] },
        { id: 'msg', page: 'message', state: 'New coupon', action: tap('You have a new coupon', '（打开就算已读）', ' (opening it marks it read)') },
        { id: 'read', page: 'inbox', state: 'All read', from: 'inbox', action: tap('Mark all read') },
        { id: 'limit', page: 'message', state: 'Credit limit ready', from: 'inbox', action: tap('Your credit limit is ready') },
        { id: 'not-ready', page: 'home', state: 'Application in review', action: tap('Go to borrow', '（额度还没就绪：回首页）', ' (credit not ready: back to Home)'),
          notes: [dev('只有额度可用（user = approved）的用户进入借款，其他人回首页。演示里每个人的消息中心都有这条 “Your credit limit is ready”。', 'Only a user with credit ready (user = approved) goes to ordering; anyone else goes home. In the demo every inbox has “Your credit limit is ready”.')] },
        { id: 'empty', page: 'inbox', state: 'Empty', from: 'acc', action: tap('Inbox', '（还没有任何消息的账号）', ' (an account with no messages yet)') }] },

    { id: 'help-centre', group: 'account',
      title: t('在帮助中心找答案', 'Find an answer in the help centre'),
      who: t('有疑问的用户（登录与否都可以）', 'Anyone with a question, logged in or not'),
      goal: t('找到相关的帮助文章，找不到就联系客服', 'Find the right help article, or contact us'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'faqs', page: 'faqs', action: tap('FAQs', '（未登录也能进）', ' (works logged out too)') },
        { id: 'topic', page: 'faq-topic', action: t('在 "Explore all topics" 里点一个分类', 'Tap a topic under "Explore all topics"') },
        { id: 'article', page: 'faq', action: t('点一个问题', 'Tap a question') },
        { id: 'related', page: 'faq', action: t('在 "Related articles" 里点另一篇（替换当前文章）', 'Tap another under "Related articles" (it replaces this one)'),
          notes: [dev('点 “Was this article helpful?” 的 No，会提示可以联系客服。', 'Answering No to “Was this article helpful?” says they can contact us.')] },
        { id: 'search', page: 'faq', from: 'faqs', action: t('在 "Search help articles" 输入，点一个结果', 'Type in "Search help articles", tap a result') },
        { id: 'support', page: 'support', from: 'faqs', action: tap('Contact us') }] },

    { id: 'contact-us', group: 'account',
      title: t('联系客服', 'Contact us'),
      who: t('需要帮助的用户', 'A user who needs help'),
      goal: t('找到客服的联系方式', 'Find a way to reach customer service'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'top', page: 'support', action: t('点右上角耳机图标（"Contact us"）', 'Tap the headset at the top ("Contact us")'),
          notes: [dev('演示：在线客服、电话、邮件、WhatsApp 都只给提示，不会真的打开。', 'Demo: live chat, the hotline, email and WhatsApp only show a note; nothing opens.')] },
        { id: 'row', page: 'support', from: 'acc', action: tap('Contact us', '（菜单里的那一行）', ' (the row in the menu)') },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'acc', action: tab('Payment') },
        { id: 'pay-top', page: 'support', action: t('点右上角耳机图标（"Contact us"）', 'Tap the headset at the top ("Contact us")') }] },

    { id: 'about-perasure', group: 'account',
      title: t('关于 PeraSure 和协议', 'About PeraSure and the agreements'),
      who: t('想看公司信息或协议的用户', 'A user who wants the company details or an agreement'),
      goal: t('看协议全文、SEC 和 BIR 注册信息', 'Read an agreement, the SEC and BIR registration'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'about', page: 'about', action: tap('About PeraSure') },
        { id: 'doc', page: 'doc', action: t('在 "Legal" 里点一份（例如 "Terms of Service"）', 'Tap one under "Legal" (e.g. "Terms of Service")'),
          notes: [dev('协议全文由后端给；演示只显示一句占位说明。', 'The full text comes from the backend; the test app shows a note instead.')] },
        { id: 'sec', page: 'sec', from: 'about', action: tap('SEC Registration') },
        { id: 'bir', page: 'bir', from: 'about', action: tap('BIR Registration') },
        { id: 'hist', page: 'history', from: 'acc', action: tap('Loan history') },
        { id: 'record', page: 'loan-record', action: t('点一笔没有状态标签的借款', 'Tap a loan with no status label') },
        { id: 'contract', page: 'doc', action: t('点 "Loan contract"、"Loan disclosure statement" 或 "Borrower protection plan"', 'Tap "Loan contract", "Loan disclosure statement" or "Borrower protection plan"') }] },

    { id: 'documents-sent', group: 'account',
      title: t('看交过的文件', 'See the documents sent'),
      who: t('登录了的用户', 'A logged-in user'),
      goal: t('看交给我们的工资单和银行流水', 'See the payslips and bank statements they sent us'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'docs', page: 'documents', action: tap('Documents'),
          notes: [dev('每个人的我的页都有 Documents（Bills 的 ⋯ 菜单里也有）；未登录时点了进登录页。', 'Everyone’s Account has Documents (so does the ⋯ menu in Bills); logged out, it opens log in.')] }] },

    { id: 'log-out', group: 'account',
      title: t('退出登录', 'Log out'),
      who: t('登录了的用户', 'A logged-in user'),
      goal: t('退出这个账号', 'Log out of the account'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'sheet', page: 'logout', action: tap('Log out', '（页面最下面）', ' (at the end of the page)') },
        { id: 'home', page: 'home', state: 'Logged out', action: tap('Log out', '（回到首页，提示 “You’re logged out.”）', ' (Home, with “You’re logged out.”)') },
        { id: 'stay', page: 'account', state: 'Logged in', from: 'sheet', action: tap('Cancel') },
        { id: 'guest', page: 'account', state: 'Logged out', from: 'home', action: tab('Account') },
        { id: 'guest-top', page: 'support', action: t('点右上角 "Contact us"（未登录时右上角是 Rewards 和 Contact us）', 'Tap "Contact us" at the top (logged out, the top has Rewards and Contact us)') }] },

    { id: 'change-number', group: 'account',
      title: t('更换手机号', 'Change the phone number'),
      who: t('换了手机号的用户', 'A user with a new phone number'),
      goal: t('把账号换到新号码上', 'Move the account to the new number'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'manage', page: 'manage', action: tap('Manage account') },
        { id: 'old', page: 'phone-old', action: tap('Change phone number') },
        { id: 'new', page: 'phone-new', action: t('输入以前的号码，点 "Next"', 'Type the previous number, tap "Next"') },
        { id: 'sending', page: 'sending', action: t('输入新号码，点 "Send code"', 'Type the new number, tap "Send code"'),
          notes: [dev('新号码和以前的一样时不发送，提示 “This is your previous number. Enter the new one.”', 'A new number that matches the previous one isn’t sent: “This is your previous number. Enter the new one.”')] },
        { id: 'otp', page: 'otp', action: t('自动：验证码发出后进入', 'Automatic: once the code is sent') },
        { id: 'selfie', page: 'phone-selfie', action: t('输入 6 位验证码（替换验证码页）', 'Type the 6-digit code (it replaces the code page)'), notes: [N.loginOtp] },
        { id: 'face', page: 'face', action: tap('Next') },
        { id: 'done', page: 'manage', action: t('拍照，点 "Next"（回到开始换号的那一页，提示新号码）', 'Take the photo, tap "Next" (back where the change started, with the new number)'),
          notes: [N.demoForm, dev('从登录页的 “No longer have access to old number?” 开始的换号，结束后回到登录页。', 'A change started from “No longer have access to old number?” on log in ends back on log in.')] }] },

    { id: 'delete-account', group: 'account',
      title: t('注销账户', 'Delete the account'),
      who: t('不想再用 PeraSure 的用户', 'A user who no longer wants PeraSure'),
      goal: t('说明原因，注销账户', 'Give a reason and delete the account'),
      steps: [
        { id: 'acc', page: 'account', state: 'Logged in' },
        { id: 'manage', page: 'manage', action: tap('Manage account') },
        { id: 'why', page: 'delete', action: tap('Delete my account') },
        { id: 'ok', page: 'delete-ok', action: t('选一个原因，点 "Continue"（没有借款时）', 'Pick a reason, tap "Continue" (with no loan)') },
        { id: 'otp', page: 'loan-otp', action: tap('Continue', '（再用验证码确认）', ' (confirm with a code)') },
        { id: 'gone', page: 'home', state: 'Logged out', action: t('输入验证码（回到首页，提示 “We’ve deleted your account.”）', 'Type the code (Home, with “We’ve deleted your account.”)') },
        { id: 'no', page: 'delete-no', from: 'why', action: tap('Continue', '（还有借款在还或申请中）', ' (with a loan to repay or an application in progress)'),
          notes: [dev('演示只看有没有借款（S.loan = none）；弹窗说申请中也不能注销，正式 App 两种情况都要拦。', 'The demo checks only for a loan (S.loan = none); the sheet says an application in progress blocks it too, so the real app checks both.')] },
        { id: 'stay', page: 'manage', from: 'why', action: tap('I changed my mind') }] }];

  /* page states no user can reach on their own: nothing in the app opens them */
  var unreachable = [
    { page: 'bills-month', why: t('screens-bills.js 定义了这个 sheet（本月按平台），但 App 里没有任何按钮打开它（没有 APP.open(\'bills-month\')）。要用的话，先定从哪里打开。',
      'screens-bills.js defines this sheet (the month by platform), but nothing in the app opens it (no APP.open(\'bills-month\')). To use it, decide where it opens from first.') },
    { page: 'missing', why: t('占位页：只在页面栈里出现一个不存在的页面名时显示（app.js）。App 里每个打开页面的地方都指向已有的页面（bills-review、bill-add、bill-upload、bill-manual 打开前还会先检查），所以用户走不到。',
      'Placeholder: shows only when the page stack names a page that doesn’t exist (app.js). Every way to open a page in the app points to a real one (bills-review, bill-add, bill-upload and bill-manual are checked first), so no user gets here.') }];

  var exceptions = [
    { id: 'fail', name: t('失败', 'Failure') },
    { id: 'empty', name: t('空状态', 'Empty') },
    { id: 'timeout', name: t('超时', 'Timeout') },
    { id: 'offline', name: t('断网', 'Offline') },
    { id: 'declined', name: t('被拒', 'Declined') }];

  return { ticketUrl: 'https://kylith.atlassian.net/browse/', exceptions: exceptions, groups: groups, scenarios: scenarios, unreachable: unreachable };
})();
