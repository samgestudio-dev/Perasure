/* PeraSure Dev Mode — scenarios: every way into every app page, drawn as UX steps (checked by tools/check-scenarios.mjs).
   window.DM_SCENARIOS = {
     groups:    [ { id, name: { zh, en } } ],
     scenarios: [ { id, group, title: { zh, en }, who: { zh, en }, goal: { zh, en },
                    steps: [ { id,                 unique inside the scenario
                               page,               a page id of devmode/data/pages.js
                               state,              that page's state `en` name; none = the default state (the first)
                               from,               id of an EARLIER step in this scenario; none = the step before it
                               action: { zh, en }, what the user does to get here (every step but the first)
                               notes: [ { kind: 'question' | 'dev', text: { zh, en } } ] } ] } ],
     unreachable: [ { page, state?, why: { zh, en } } ]   page states no user can reach on their own; state none = the default state
   }
   The first step of a scenario is its entry (no action). Two steps with the same `from` are a fork.
   Steps only reference pages and states that exist in pages.js: a new state goes into pages.js first.
   Actions use the control's own label from the app code (prototypes/app). Notes: `dev` = FOR DEVELOPERS comments, handoff rules and
   production rules (PHL-1699) in the code, and where the demo differs from the real app; `question` = a decision still open. */
window.DM_SCENARIOS = (function () {
  function t(zh, en) { return { zh: zh, en: en }; }
  function dev(zh, en) { return { kind: 'dev', text: t(zh, en) }; }
  function ask(zh, en) { return { kind: 'question', text: t(zh, en) }; }
  function tap(label, zhMore, enMore) { return t('点 "' + label + '"' + (zhMore || ''), 'Tap "' + label + '"' + (enMore || '')); }
  function tab(label) { return t('点底部 "' + label + '" 标签', 'Tap the "' + label + '" tab'); }

  /* notes used on more than one step */
  var N = {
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
    fillApp: t('按顺序填完申请：基本信息 → 证件 → 核对信息 → 自拍（每一步见「新用户申请额度」）', 'Fill in the application: basic information → ID → check the details → selfie (each step in “Apply for credit”)')
  };

  var groups = [
    { id: 'new', name: t('新用户（还没申请）', 'New users') },
    { id: 'applying', name: t('申请中', 'Applying') },
    { id: 'express', name: t('Express 用户', 'Express users') },
    { id: 'plus', name: t('Plus 用户', 'Plus users') },
    { id: 'bills-only', name: t('只管账单', 'Bills only') },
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
        { id: 'open', page: 'opening' },
        { id: 'home', page: 'home', state: 'Logged out', action: t('自动：启动页约 1 秒后进入首页', 'Automatic: home after about a second') },
        { id: 'login', page: 'login', action: tap('Check your limit') },
        { id: 'old', page: 'phone-old', from: 'login', action: tap('No longer have access to old number?') },
        { id: 'sending', page: 'sending', from: 'login', action: t('输入手机号，保持同意条款的勾，点 "Log in"', 'Type the number, keep the terms ticked, tap "Log in"') },
        { id: 'otp', page: 'otp', action: t('自动：验证码发出后进入', 'Automatic: once the code is sent'),
          notes: [dev('演示里发送页 1.4–2.4 秒后自动进入（?auto=0 时不会）；正式 App 在短信发出后进入。', 'In the demo the sending page moves on by itself after 1.4–2.4 s (not with ?auto=0); the real app moves on once the SMS is sent.')] },
        { id: 'perm', page: 'permission', action: t('输入 6 位验证码', 'Type the 6-digit code'),
          notes: [N.loginOtp, dev('演示里每次登录都变成新用户（user=new）；正式 App 按这个账号自己的状态进入（有账号的人进自己的首页）。',
            'In the demo every log in becomes a new user (user=new); the real app opens the account’s own state (someone with an account lands on their own home).')] },
        { id: 'home-new', page: 'home', state: 'New user', action: tap('Agree and continue') },
        { id: 'home-later', page: 'home', state: 'New user', from: 'perm', action: tap('Not now') },
        { id: 'choose', page: 'choose', from: 'perm', action: tap('Agree and continue', '（还没选产品时）', ' (product not picked yet)'),
          notes: [dev('选择产品页只出现一次（验证码和权限之后），它替换整个页面栈，所以返回不会回到验证码页。', 'The product choice shows once, after the code and permissions; it replaces the whole page stack, so Back can’t return to the code page.')] },
        { id: 'choose-later', page: 'choose', from: 'perm', action: tap('Not now', '（还没选产品时）', ' (product not picked yet)') }] },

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

    { id: 'choose-product', group: 'new',
      title: t('注册后选择产品', 'Choose a product after sign-up'),
      who: t('刚验证完手机号的新用户', 'A new user who has just confirmed their number'),
      goal: t('在 Express、Plus 和只管账单之间选一个', 'Pick Express, Plus or only tracking bills'),
      steps: [
        { id: 'choose', page: 'choose' },
        { id: 'express', page: 'home', state: 'New user', action: tap('Choose Express') },
        { id: 'skip', page: 'home', state: 'New user', from: 'choose', action: t('点右上角 "Skip"（等于选 Express）', 'Tap "Skip" at the top (same as Express)') },
        { id: 'plus', page: 'kyc-estimate', from: 'choose', action: tap('Choose Plus', '，开始申请（见「选 Plus 申请」）', ', the application starts (see “Apply with Plus”)') },
        { id: 'back', page: 'choose', action: t('返回：申请盖在选择页上，可以重新选', 'Back: the application opens over the choice, so they can pick again') },
        { id: 'bills', page: 'bills', state: 'Bills only · empty', from: 'choose', action: tap('Only track my bills') }] },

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

    { id: 'apply-plus', group: 'applying',
      title: t('选 Plus 申请并上传账单', 'Apply with Plus and add bills'),
      who: t('注册后选了 Plus 的新用户', 'A new user who picked Plus after sign-up'),
      goal: t('提交申请和账单，等 Plus 审核', 'Send the application and bills for the Plus check'),
      steps: [
        { id: 'choose', page: 'choose' },
        { id: 'est', page: 'kyc-estimate', action: tap('Choose Plus') },
        { id: 'contact', page: 'kyc-contact', action: N.fillApp },
        { id: 'upload', page: 'plus-upload', state: 'From the application', action: tap('Submit', '（选了 Plus：先加账单）', ' (Plus: bills come first)') },
        { id: 'review', page: 'home', state: 'Plus · bills in review', action: t('至少加一份信用卡或网贷账单，点 "Submit"', 'Add at least one credit card or loan app bill, tap "Submit"') },
        { id: 'skip', page: 'plus-skip', from: 'upload', action: t('点右上角 "Skip"', 'Tap "Skip" at the top') },
        { id: 'express', page: 'home', state: 'Application in review', action: tap('Skip for now', '（用 Express 提交申请）', ' (the application goes with Express)') },
        { id: 'add', page: 'plus-upload', state: 'From the application', from: 'skip', action: tap('Add a bill', '（关掉提示，留在上传页）', ' (closes, back to the bills page)') }] },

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
      steps: [
        { id: 'open', page: 'opening' },
        { id: 'intro', page: 'home', state: 'Credit limit increase', action: t('自动：打开 App 时播放', 'Automatic: plays as the app opens'),
          notes: [dev('演示：Tune 打开 Credit limit increase 时才在启动时播放；没有临时额度时没有可宣布的，不播放。',
            'Demo: plays on open when Tune turns it on; with no temporary credit there is nothing to announce, so no intro.')] },
        { id: 'home', page: 'home', state: 'Credit ready · repaying', action: t('自动：动画收进首页额度卡', 'Automatic: the animation closes into the home card') }] },

    { id: 'borrow', group: 'express',
      title: t('借一笔钱', 'Borrow'),
      who: t('有额度、没有借款的 Express 用户', 'An Express user with credit and no loan'),
      goal: t('选金额和期数，提交借款', 'Pick an amount and a term, send the loan'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan' },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', action: tap('Withdraw'), notes: [N.borrowStart] },
        { id: 'order', page: 'withdraw', state: 'Order page', action: t('输入金额，点期数 "4 Term" / "6 Term" / "8 Term"', 'Type an amount, tap a term: "4 Term" / "6 Term" / "8 Term"') },
        { id: 'notice', page: 'agreenotice', from: 'order', action: tap('Confirm', '（还没勾协议）', ' (agreement not ticked)'), notes: [N.agree] },
        { id: 'otp', page: 'loan-otp', from: 'order', action: t('勾选协议，点 "Confirm"', 'Tick the agreement, tap "Confirm"') },
        { id: 'sent', page: 'home', state: 'Loan in review', action: t('点 "Get verification code"，输入验证码；播放 Order submit 后回到首页', 'Tap "Get verification code", type the code; Order submit plays, then home'),
          notes: [N.demoOtp, dev('订单一提交，这笔金额就算已用额度：首页额度卡、额度中心和额度记录都跟着变。', 'Once the order is sent its amount counts as used credit: the home card, the hub and credit history follow.')] },
        { id: 'rating', page: 'rating', from: 'otp', action: t('输入验证码后回到首页，约 1 秒后弹出评分', 'After the code, home, then the rating sheet about a second later'),
          notes: [dev('演示：只在 Tune → Ask for a rating 打开时出现。', 'Demo: only when Tune → Ask for a rating is on.')] },
        { id: 'change', page: 'phone-old', from: 'otp', action: t('点号码旁的 "Change"', 'Tap "Change" next to the number') }] },

    { id: 'borrow-coupons', group: 'express',
      title: t('借款时用优惠券', 'Use a coupon on a loan'),
      who: t('有优惠券、正在借款的用户', 'A user with coupons, ordering a loan'),
      goal: t('选一张合适的券，看清还款计划', 'Pick a coupon that fits and see the repayment plan'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan' },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', action: tap('Withdraw') },
        { id: 'order', page: 'withdraw', state: 'Order page', action: t('输入金额，点期数', 'Type an amount, tap a term') },
        { id: 'picker', page: 'picker', from: 'order', action: t('点优惠券区的 "See all 3"', 'Tap "See all 3" in the coupons') },
        { id: 'picked', page: 'withdraw', state: 'Order page', action: t('选一张券，点 "Confirm"（金额或期数按券的要求调整）', 'Pick a coupon, tap "Confirm" (the amount or term moves to what it needs)') },
        { id: 'picker-never', page: 'nocoupon', from: 'picker', action: t('选一张要求借款额高于可借额度的券，点 "Confirm"（券不用上，说明原因）', 'Pick a coupon that needs more than can be borrowed now, tap "Confirm" (it stays off, and says why)') },
        { id: 'keep', page: 'keep', from: 'order', action: t('拖动金额，或点一个这张券不支持的期数', 'Drag the amount, or tap a term the coupon doesn’t take') },
        { id: 'never', page: 'nocoupon', from: 'order', action: t('勾选一张要求借款额高于现在可借额度的券', 'Tick a coupon that needs more than can be borrowed now') },
        { id: 'plan', page: 'plan', from: 'order', action: tap('View payment schedule') }] },

    { id: 'borrow-other-ways', group: 'express',
      title: t('从其他地方开始借款', 'Other ways to start a loan'),
      who: t('有额度的 Express 用户', 'An Express user with credit'),
      goal: t('从消息、额度中心或优惠券开始借款', 'Start a loan from a message, the credit limit hub or a coupon'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying' },
        { id: 'coupons', page: 'coupons', state: 'Three', action: tap('Coupons for your next loan', ' 卡片', ' card') },
        { id: 'use', page: 'withdraw', state: 'Amount entry', action: tap('Use', '（某张券上）', ' on a coupon'),
          notes: [dev('点 Use 的券在选好金额和期数后自动用上；不满足条件时借款会调到券要求的金额 / 期数。', 'The coupon tapped is put on the loan once the amount and term are chosen; if it doesn’t fit, the loan moves to what it needs.')] },
        { id: 'never', page: 'nocoupon', action: t('点期数（这张券要求的借款额高于可借额度）', 'Tap a term (this coupon needs more than can be borrowed now)') },
        { id: 'inbox', page: 'inbox', state: 'Unread', from: 'home', action: t('点右上角 "Inbox"', 'Tap "Inbox" at the top'),
          notes: [dev('每条消息都标 “Reminder”（正式规则 PHL-1699）。', 'Every message is labelled “Reminder” (production rule, PHL-1699).')] },
        { id: 'msg', page: 'message', action: tap('Your credit limit is ready') },
        { id: 'go', page: 'withdraw', state: 'Amount entry', action: tap('Go to borrow'),
          notes: [dev('只有额度可用的用户点了进入借款，其他状态点了回首页。', 'Only a user with credit ready goes to ordering; anyone else goes home.')] },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', action: tab('Account') },
        { id: 'hub', page: 'hub', action: t('点额度卡（"Available credit"）', 'Tap the credit card ("Available credit")'), notes: [N.hubFail] },
        { id: 'hub-wd', page: 'withdraw', state: 'Amount entry', action: tap('Withdraw'), notes: [N.borrowStart] }] },

    { id: 'coupon-centre', group: 'express',
      title: t('查看优惠券', 'Look at coupons'),
      who: t('有额度的 Express 用户', 'An Express user with credit'),
      goal: t('看有哪些券、用过哪些、过期哪些', 'See coupons to use, used and expired'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · repaying' },
        { id: 'three', page: 'coupons', state: 'Three', action: tap('Coupons for your next loan', ' 卡片（两张以上：并排）', ' card (two or more: side by side)') },
        { id: 'one', page: 'coupons', state: 'One', from: 'home', action: tap('Coupons for your next loan', ' 卡片（只有一张：宽卡片）', ' card (just one: the wide card)') },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', action: tab('Account') },
        { id: 'none', page: 'coupons', state: 'None', action: tap('Coupons', '（没有券时首页不显示券卡片，只能从这里进）', ' (with none, Home hides the coupons card: this is the only way in)') },
        { id: 'acc-three', page: 'coupons', state: 'Three', from: 'acc', action: tap('Coupons') },
        { id: 'back-home', page: 'home', state: 'Credit ready · repaying', from: 'acc', action: tab('Home') }] },

    { id: 'withdrawal-method', group: 'express',
      title: t('更换收款方式', 'Change where the money goes'),
      who: t('正在借款的用户', 'A user ordering a loan'),
      goal: t('换成另一个电子钱包或银行卡', 'Switch to another e-wallet or bank'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan' },
        { id: 'amount', page: 'withdraw', state: 'Amount entry', action: tap('Withdraw') },
        { id: 'order', page: 'withdraw', state: 'Order page', action: t('输入金额，点期数', 'Type an amount, tap a term') },
        { id: 'method', page: 'method', action: t('点收款方式卡片（GCash · Ending in 4057）', 'Tap the withdrawal method card (GCash · Ending in 4057)'), notes: [N.method] },
        { id: 'wallet', page: 'withdraw', state: 'Order page', action: t('选电子钱包，输入账号，点 "Continue"', 'Pick an e-wallet, type the account number, tap "Continue"') },
        { id: 'banks', page: 'banks', from: 'method', action: t('点 "Online bank"，再点 "Bank name"', 'Tap "Online bank", then "Bank name"') },
        { id: 'rebind', page: 'rebind', action: t('选银行（回到收款方式页），输入账号，点 "Continue"', 'Pick the bank (back on the method page), type the account number, tap "Continue"') },
        { id: 'back', page: 'withdraw', state: 'Order page', action: t('自动：对勾之后回到订单页', 'Automatic: back to the order page after the tick') }] },

    { id: 'transfer-failed', group: 'express',
      title: t('放款失败，换收款方式', 'Transfer failed: change the method'),
      who: t('借款没打到账户里的用户', 'A user whose loan didn’t reach their account'),
      goal: t('换一个收款方式，让借款重新发放', 'Change the withdrawal method so the loan is sent again'),
      steps: [
        { id: 'home', page: 'home', state: 'Transfer failed', notes: [N.openRequest] },
        { id: 'order', page: 'order', state: 'Transfer failed', action: tap('You have updates on your loan') },
        { id: 'method', page: 'method', action: tap('Change withdrawal method'), notes: [N.method] },
        { id: 'review', page: 'order', state: 'In review', action: t('选好方式，输入账号，点 "Continue"（申请回到审核中）', 'Pick a method, type the account number, tap "Continue" (the request is back in review)') },
        { id: 'acc', page: 'account', state: 'Logged in', from: 'home', action: tab('Account') },
        { id: 'hist', page: 'history', action: tap('Loan history'), notes: [N.histNames] },
        { id: 'action', page: 'order', state: 'Transfer failed', action: t('点标着 "Action needed" 的那一笔', 'Tap the loan marked "Action needed"') }] },

    { id: 'loan-in-review', group: 'express',
      title: t('借款审核中，查看申请', 'Loan in review: check the request'),
      who: t('刚提交借款的用户', 'A user who has just sent a loan'),
      goal: t('看这笔借款审核到哪了', 'See where the loan request is'),
      steps: [
        { id: 'home', page: 'home', state: 'Loan in review',
          notes: [N.openRequest, ask('首页的 “Application in progress” 卡片不能点，要看这笔借款只能去 我的 → Loan history。首页卡片要不要能点开借款申请页（像放款失败的提示条那样）？',
            'Home’s “Application in progress” card can’t be tapped; the request is only in Account → Loan history. Should the card open the loan application page, as the transfer-failed strip does?')] },
        { id: 'acc', page: 'account', state: 'Logged in', action: tab('Account') },
        { id: 'hist', page: 'history', action: tap('Loan history'), notes: [N.histNames] },
        { id: 'order', page: 'order', state: 'In review', action: t('点标着 "Under review" 的那一笔', 'Tap a loan marked "Under review"') }] },

    { id: 'borrow-fallback', group: 'express',
      title: t('Withdraw 加载不出来时借款', 'Borrow when the Withdraw screen can’t load'),
      who: t('有额度、网络或加载出问题的用户', 'A user with credit whose Withdraw screen didn’t load'),
      goal: t('用备用页照样借款', 'Order the loan on the fallback pages'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit ready · no loan',
          notes: [dev('备用页只在 Withdraw demo 的代码加载失败时出现（screens-withdraw.js → APP.borrow）。', 'The fallback pages show only when the Withdraw demo’s code can’t load (screens-withdraw.js → APP.borrow).')] },
        { id: 'amount', page: 'amount', action: tap('Withdraw', '（Withdraw 页面没加载出来）', ' (the Withdraw screen didn’t load)') },
        { id: 'loan', page: 'loan', action: t('输入金额，点期数', 'Type an amount, tap a term'),
          notes: [dev('这里没勾协议点 Confirm 会滚到协议处提示，而 Withdraw 订单页弹 Notice；正式规则（PHL-1699）是 Notice。', 'Here Confirm before the agreement scrolls down to it and nudges, while the Withdraw order page opens a Notice; the production rule (PHL-1699) is the Notice.')] },
        { id: 'edit', page: 'amount', from: 'loan', action: t('点金额旁的铅笔', 'Tap the pencil next to the amount') },
        { id: 'picker', page: 'picker', from: 'loan', action: t('点优惠券区的 "See all"', 'Tap "See all" in the coupons') },
        { id: 'keep', page: 'keep', from: 'loan', action: t('拖动金额，或点一个券不支持的期数', 'Drag the amount, or tap a term the coupon doesn’t take') },
        { id: 'plan', page: 'plan', from: 'loan', action: tap('View payment schedule') },
        { id: 'method', page: 'method', from: 'loan', action: t('点收款方式卡片', 'Tap the withdrawal method card'), notes: [N.method] },
        { id: 'otp', page: 'loan-otp', from: 'loan', action: t('勾选协议，点 "Confirm"', 'Tick the agreement, tap "Confirm"') },
        { id: 'coupons', page: 'coupons', state: 'Three', from: 'home', action: tap('Coupons for your next loan', ' 卡片', ' card') },
        { id: 'use', page: 'loan', action: tap('Use', '（Withdraw 没加载出来时直接进借款详情）', ' (with Withdraw not loaded, the loan details open directly)') },
        { id: 'use-never', page: 'nocoupon', from: 'coupons', action: tap('Use', '（这张券要求的借款额高于可借额度：借款详情打开后弹出）', ' on a coupon that needs more than can be borrowed now (it shows once the loan details open)') }] },

    { id: 'sent-back-borrow', group: 'express',
      title: t('Plus 账单被退回，照常借款', 'Plus bills sent back: borrow as usual'),
      who: t('申请 Plus 但账单被退回的 Express 用户', 'An Express user whose bills for Plus were sent back'),
      goal: t('照常借款，或换账单再申请 Plus', 'Borrow as usual, or send other bills for Plus'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · bills sent back',
          notes: [dev('FOR DEVELOPERS：演示里这个状态隐藏了 Next payment 和优惠券卡片，只是为了让画面聚焦在退回提示上，不是规则。正式 App 按业务逻辑：有待还款 / 有券就照常显示（pages.js → home → handoff）。',
            'FOR DEVELOPERS: the demo hides Next payment and the coupons card here only to keep the screen on the strip; it is not a rule. In the real app both follow the business logic: show them whenever there is a payment due or coupons (pages.js → home → handoff).'),
            dev('额度主卡照常显示、可以借款；主卡下方的提示条 “We couldn’t use your bills for Plus” 只显示到第一次点击为止，之后不再出现（按账号记住，例如后端记已读标记）；再次提交账单后按新的审核结果显示（handoff）。',
              'The credit card shows as usual and they can borrow; the strip under it, “We couldn’t use your bills for Plus”, shows until it is tapped once, then never again (remember it per account, e.g. a seen flag on the server); new bills sent: show by the new result (handoff).')] },
        { id: 'borrow', page: 'withdraw', state: 'Amount entry', action: tap('Withdraw') },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home', action: tap('We couldn’t use your bills for Plus', ' 提示条', ' strip') },
        { id: 'upload', page: 'plus-upload', state: 'After bills were sent back', action: tap('Upload a bill'),
          notes: [dev('这里的 “Upload a bill” 直接打开 Plus 上传账单页（Add your bills for Plus），不是 Bills 记账用的单张上传页（handoff）。',
            'This “Upload a bill” opens the Plus bills page (Add your bills for Plus), not the bill tool’s single upload (handoff).')] }] },

    { id: 'express-bills-card', group: 'express',
      title: t('首页的账单卡片', 'The bills card on Home'),
      who: t('还没加过账单的 Express 用户', 'An Express user who hasn’t added a bill'),
      goal: t('了解账单功能和升级 Plus', 'Find out about bills and moving up to Plus'),
      steps: [
        { id: 'home', page: 'home', state: 'Express · Bills card' },
        { id: 'bills', page: 'bills', state: 'Express · Plus pitch (no bills yet)', action: tap('See all your bills in one place', ' 卡片', ' card') },
        { id: 'tab', page: 'bills', state: 'Express · Plus pitch (no bills yet)', from: 'home', action: tab('Bills') },
        { id: 'back-home', page: 'home', state: 'Express · Bills card', from: 'tab', action: tab('Home') },
        { id: 'support', page: 'support', from: 'home', action: t('点右上角 "Contact us"', 'Tap "Contact us" at the top') }] },

    { id: 'credit-on-hold', group: 'express',
      title: t('额度被冻结', 'Credit on hold'),
      who: t('额度暂停使用的用户', 'A user whose limit is paused'),
      goal: t('了解原因，照常还款', 'Find out why, and keep repaying'),
      steps: [
        { id: 'home', page: 'home', state: 'Credit on hold' },
        { id: 'chat', page: 'support', action: tap('Have a question about the hold? Chat with support!') },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', action: tap('Pay now') }] },

    { id: 'limit-expired', group: 'express',
      title: t('额度过期，重新申请', 'Limit expired: reapply'),
      who: t('额度已过期的用户', 'A user whose limit has expired'),
      goal: t('重新申请拿到新额度', 'Apply again for a new limit'),
      steps: [
        { id: 'home', page: 'home', state: 'Limit expired' },
        { id: 'est', page: 'kyc-estimate', action: tap('Reapply now') },
        { id: 'contact', page: 'kyc-contact', action: N.fillApp },
        { id: 'sent', page: 'home', state: 'Application in review', action: tap('Submit'),
          notes: [dev('重新申请的人保留正在还的那笔借款（首页仍显示 Next payment）。', 'Someone reapplying keeps the loan they are repaying (Home still shows Next payment).')] },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', action: tap('Pay now', '（还有借款在还时）', ' (with a loan still being repaid)') }] },

    /* ================= Plus users ================= */
    { id: 'plus-home', group: 'plus',
      title: t('Plus 用户的首页', 'Home for a Plus user'),
      who: t('Plus 审核通过的用户', 'A user approved for Plus'),
      goal: t('看本周要还的账单，借款或还款', 'See the bills due this week, borrow or repay'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'bills', page: 'bills', state: 'List', action: t('点 "… bills due this week" 卡片', 'Tap the "… bills due this week" card') },
        { id: 'borrow', page: 'withdraw', state: 'Amount entry', from: 'home', action: tap('Withdraw') },
        { id: 'pay', page: 'payment', state: 'Repaying', from: 'home', action: tap('Pay now') }] },

    /* ================= Bills only ================= */
    { id: 'bills-only-check-limit', group: 'bills-only',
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
        { id: 'skip', page: 'plus-skip', from: 'upload', action: t('点右上角 "Skip"', 'Tap "Skip" at the top') },
        { id: 'express', page: 'home', state: 'Application in review', action: tap('Skip for now', '（用 Express 提交）', ' (sent with Express)') },
        { id: 'acc', page: 'account', state: 'Bills only', from: 'home', action: tab('Account') },
        { id: 'acc-est', page: 'kyc-estimate', action: tap('Check your limit') }] },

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

    { id: 'repay-version-b', group: 'repay',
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

    { id: 'repay-from-bills', group: 'repay',
      title: t('从账单页还 PeraSure 借款', 'Repay the PeraSure loan from Bills'),
      who: t('在账单页看到 PeraSure 借款的 Plus 用户', 'A Plus user seeing the PeraSure loan in Bills'),
      goal: t('从账单直接去还款', 'Go from the bill straight to repaying'),
      steps: [
        { id: 'home', page: 'home', state: 'Plus · due this week' },
        { id: 'bills', page: 'bills', state: 'List', action: tab('Bills') },
        { id: 'bill', page: 'bill', action: t('点 "Your PeraSure loan" 里的那一行', 'Tap the row under "Your PeraSure loan"') },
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
        { id: 'stay', page: 'loan-record', from: 'cancel', action: tap('I changed my mind') }] }];

  return { groups: groups, scenarios: scenarios, unreachable: [] };
})();
