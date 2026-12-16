# The full app (`prototypes/app`) and the Withdraw demo

> Part of the PeraSure agent guide — entry: [AGENTS.md](../../AGENTS.md). **Read this when** you work on any app screen or flow, the numbers, the Withdraw demo or its Credit limit intro.

## The full app (`prototypes/app`)

One prototype that holds the whole app, like a test environment (owner's rule): every screen and motion piece in the repo plus the
rest of the app from Figma (pre-rebrand app file `barda5NcnFzxG7CHtISKsW`, page `38:1137`; the rebrand look: `kYyNV2MgxvH1w9bJ46A3yx`, *Design - Rebranding*), built on the shared components. Guide: `prototypes/app/README.md`.

- **New work goes in here too.** When a new screen, flow or motion piece is added to the repo, add it to the app as well (a screen in
  `screens-*.js`, its states in Tune), so the app stays complete. Change co-maker and the landing page are not part of it.
- **The gallery keeps up with the app** (owner): a card, sheet content or other piece of the app's look is a shared component (`shared/ps-ui`)
  with its states in the gallery entries (`shared/gallery*.js`, shown in Dev Mode), added in the same commit as the screen that uses it — `app.css` / `screens-*.js` only place
  shared pieces and hold the flow. A visual change to a piece is made in the component, so the gallery shows it too.
- **Tune opens on Pages** (owner, 2026-12-16: picking the right mix of settings for one state was too hard): every page and state
  from `devmode/data/pages.js`, by feature; a page with states first shows them as choices (Default + its `states`; only real
  states, none made up), and a tap on one sets all it needs and opens it. On top, **Latest changes** from
  `prototypes/app/latest.js`: **when you change an app page, put it at the top of `latest.js` in the same commit** (5 shown). A new
  page or state goes into `pages.js` (it then shows in Tune and Dev Mode). Settings holds the single settings.
- States that can't be reached by tapping are switched in Tune → Settings (account, loan, coupons, network, code / ID / selfie outcomes, inbox,
  rating). Also in Tune: Screen fit (default capped zoom 1.15×; "Capped zoom · rem" gives the same factor through the root font size), Text size
  (default: the phone's setting). (No progressive-blur setting any more: the bars have none since tokens v2026.11.17.)
- **Text size follows the phone** (owner asked for rem): `<meta name="text-scale" content="scale">` (Chrome / Android WebView) and
  Dynamic Type (iOS, read through `-apple-system-body`) set the root size in `phone-fit.js` (`PS_FIT.text`). Up to 130 % the whole layout
  follows; above that only text grows (`--ps-tx`); the phone's setting is capped at 150 % until every component holds 200 %. The hosted
  Withdraw demo is px (its own code) and follows only the screen fit. Loading is made up: `APP.useLoad` (a page's first data: random time, sometimes slow) and
  `APP.run` (an action); Tune → Network makes the first try fail (the "Something went wrong" state).
- Order submit plays only after Confirm on apply-a-loan (after the code).
- **Existing animations are never re-imagined** (owner): a motion that already exists in the repo (Withdraw: credit limit increase → home,
  home → amount entry, amount entry → order details; Order submit; OTP sheet…) is brought into the app as it is — the demo's code and values,
  the same timing and rules (Order submit: home only after the last line has held and the tick has finished). Read the demo before touching it.
  Ordering runs the Withdraw demo's own page code (`shared/ps-ui/withdraw-host.js` loads `prototypes/withdraw-fund-flow/withdraw.js`), so
  that file is used by the app too: keep its class, method names and the few lines listed in `PATCHES` there working when you change it.
- **Every way into ordering starts at the amount entry** (owner): `APP.borrow(couponId?)` — never straight to the order details.
- **Loading is the whole screen and nothing else** (owner): while a page loads, the Loading page covers everything (`PS.Cover`: no header, no
  bottom bar, no tab bar), never just the content area; Order submit likewise. A failed load shows the fallback page under the header. What
  was waited for then rises in piece by piece (`PS.Rise`).
- **Where things sit** (owner): the loader (a 72 px coin + dots) is in the very middle of the screen; Order submit's coin (72 px, the same) and text sit a little above the middle (`.ps-stage`);
  full-page empty states (`PS.EmptyState{page}`) centre their whole group (picture, text, buttons) a little above the middle, at the same height under a heading and search too (Help);
  in a page sheet (a search with no match, an empty picker) `PS.EmptyState{sheet}` centres it a little above the sheet's middle (owner 2026-12-15); the fallback puts its picture at Order submit's height.
- **Toasts sit at the top** (owner): under the header bar, like an iPhone notification (`PS.Toasts`). Every tap shows a new one at once (never
  queued or merged); the new one covers the old, which moves down a little, shrinks and fades (a stack of 3, not a list); a swipe left closes one.
- **Secondary pages** (owner): every page except the Home / Payment / Account tabs has a solid header in the page colour (`PS.Screen{secondary}`)
  and the secondary bottom (`Gradient/Nav-bottom-mist`); the immersive amount entry and the order page are not secondary pages
  (header `Gradient/Nav-top`) but take the secondary bottom too (owner, 2026-11-17). Full rule: "Header and bottom bars" in [demo-pages.md](demo-pages.md).
- **Lists in the application are popovers** (owner, DS 7201:12032 — the bottom-sheet lists are retired): `PS.FormField{menu}` / `PS.Popover`.
  Like an iPhone menu they open centred on where the finger tapped, kept 8 px from the page's sides, and grow out of that point on a
  light-bounce spring (`PS.MT.MENU`, the one thing that bounces), rows following one after another; a picked row lights up, then it folds away.
  **Dates** use `PS.DatePicker` (DS 7628:14113); its month / year wheel is react-wheel-picker (`PS.Wheel`), not a hand-made one. The month wheel lists
  only the months of the year on show that can be picked, by name, no year (owner); it sits in the middle of the space between the month / year
  line and its buttons. The ‹ › arrows switch at once (a step past the range lands on its end; greyed out at the very end), a sideways swipe on
  the days changes the month. The days are always six rows; the weekday row never moves (owner).
- **Payment logos are 24 px** (owner) in the withdrawal method and bank lists.
- **The coupon picker** (owner, DS 10836:28988): tabs without counts; each coupon a white card (`PS.CouponOption`) — picking gives it a 1 px
  brand line inside (DS 10842:29606, over the strip too), the default shadow and the mark; the "Expires in" strip shows only with less than a day left, and only as the strip under the card (owner). Used by the app and
  the Coupon system demo. The coupon centre keeps its tickets (`PS.CouponTicket`).
- **Number font** (owner, rebrand 2026-11-24, tokens v2026.11.23): **Hanken Grotesk, like all text** — one typeface for everything,
  amounts included (`--font-family-number` and `--font-family-amount` are Hanken; `--ps-font-num` follows them). Emphasised amounts still
  use the amount text styles: `.ps-t-number-*` in `ps-ui.css` (`PS.Amount{num, decNum}`), = Figma `Amount/*` (tokens `.ps-text-amount-*`);
  a ₱ inside a title uses `PS.Peso`. An amount at a size with no amount style: ask the owner. No pair kerning any more (`PS.kern` returns 0;
  `PS.KERN` is Reddit Sans's old table). Before the rebrand it was Reddit Sans (Satoshi before 2026.11.17): branch `legacy/blue`.
  Details: `shared/README.md` → "Number font".
- **Applying** (owner): Your loan estimate → Basic info → ID type + both sides → Check the details → selfie → trusted contact → Submit
  (`APP.apply()`). Addresses are the Philippines' real Region → Province → City list (`prototypes/app/ph-places.js`, PSA PSGC).
- **Carousels of animations** (owner): only the card on screen plays, and it plays again from the start each time it is swiped to
  (`PS.Anim{active}`), e.g. "Protect yourself from scams".
- **One set of numbers** (owner): every amount and date that matters comes from `prototypes/app/coupons-data.js` (`NUM` → `CS.credit`: limit,
  used, temporary + its end date, total, available; `CS.current`: the loan being repaid, whose principal is the used credit) — never a number
  typed into a screen. Temporary credit is not a limit-increase coupon (that raises what one loan may borrow). Not in Tune, except the
  Temporary credit on / off switch (and Loan "No loan" → nothing used). Ordering takes the amount out of the available credit (`CS.take`).
  Table: `prototypes/app/README.md` → "One set of numbers".
- **Repayment coupons** (owner, 2026-12-09; spec `docs/superpowers/specs/2026-12-09-repayment-coupon-design.md`): the rules live in
  `prototypes/app/repay-coupons-data.js` (`RC`, tested by `tools/tests/repay-coupons.test.mjs`) — never in a screen. One coupon per payment,
  as many coupons as ticked payments at most; amount and percent coupons come off interest + service fee only (never the principal), late-fee
  coupons off a charged penalty; a coupon is used up only when the payment goes through (`RC.redeem`). Payments are paid in order: what is
  ticked is always the first N. The Payment tab ticks as many as `RC.defaultSelection` gives and places coupons with `RC.assign`; ticking more
  fills the new ones (`RC.fill`), unticking frees theirs (`RC.release`). Tune → Repayment coupon UI switches between a line on each payment
  and one line in the dock; both use the same `RC` calls.
- **What the Withdraw demo covers is the demo as on GitHub** (owner) — home card, sheet, amount entry, morph, the order page's blocks
  (order details, borrower protection and its Protected / Add button, withdrawal method, agreement + nudge), look and copy — apart from new
  features (the coupons section, its Discount row) and the numbers. Host it, never re-make it: `withdraw-host.js` patches only sample data
  and sizes (`PATCHES` / `WIDE`) and gives hooks (`host.blocks`, `order`, `extraRows`, `method…`, `on…`). Home's credit card is the demo's
  own (`APP.WdHero`) when there is temporary credit left (and no `?card=ps`); otherwise it is `PS.CreditCard` (`screens-home.js`). With `APP.WdHero`, the Credit limit increase closes into it with the demo's `introExit` in both credit states.
- **Same size on every page** (owner): nothing is scaled — the demo is laid out as wide as the frame (`host.width`). Its wrappers carry
  `.ps-wd` (ps-ui.css: what the demo's withdraw.css gives its elements — instant taps on iOS, caret blink, content-box).
- **Page changes crossfade** (owner), like home's tabs — never a sideways slide (`PS.Pages`).
- **Temporary credit is used first** (owner): the card's temporary amount is what is left of it (`CS.credit.temporaryLeft`). The amount entry's
  maximum is the available credit (no coupon raises it).
- **Default shadow** on home's credit card, payment card and updates strip (owner). Coupon pictures are Figma's SVG exports (`PS.CouponArt`).
- **Sheets** (owner): every sheet whose content scrolls has the coupon picker's veil at its top (the sheet's own colour, 80 % → 0, behind
  the search / tabs), so what scrolls up fades out; the drag handle is always the top layer.
- **Bars have no colour while they cover nothing** (owner): the header's veil appears as content scrolls under it, the bottom / tab bar's goes
  when the scroll reaches the end; both fade with the scroll (`PS.Screen`).
- **Tooltips place themselves** (owner, DS 9137:25806): `APP.tipAt(element, text)` / `PS.Tooltip{anchor}` — a corner covers what was tapped and
  reaches 12 px past it on both sides; never off screen.
- **Icons come from Figma** (owner): export the icon (`download_assets` on its node) into `shared/ps-ui/assets/icons`; don't redraw one.
- **Animations replace stills** (owner): wherever Figma shows a still that has an animation in `animations/`, the app plays the
  animation (`PS.Anim`, core.js): anti-scam cards, rating, sending code, every empty state and the fallback, loaders, order submit.
- **Spacing is checked against Figma, not judged by eye** (owner): positions and sizes come from the Figma node geometry, and each page
  is laid over its frame (Figma | app | difference) and corrected before it counts as done. `prototypes/app/README.md` lists what has
  been compared.
- Links: `?page=<screen>` opens a screen directly, `?auto=0` stops the app typing codes and moving on by itself.
- **Demos that run the app's screens** (owner: "the app has the content, give me the flow"): a flow demo loads `prototypes/app/*.js` as they are and
  sets only its path in its own `flow.js` (wrapping `APP.go` / `swap` / `set`) — e.g. `prototypes/first-application/`. The names it relies on are
  listed at the top of its `flow.js`; when you rename an app screen, a user state or a form key, update those demos in the same commit.

### Bills, the product choice and Plus (spec `docs/superpowers/specs/2026-12-11-bills-planner-design.md`)

- **Three products, picked once after sign-up** (`S.mode`; Tune → Product): **Express** (borrow now, tabs Home · Payment · Bills ·
  Account), **Plus** (Express plus bills we check by hand, usually within 2–12 hours; the "Plus" mark once approved), **Bills only**
  (the bill tool, no loan: Home · Bills · Account). Express moves up by uploading a bill (Account, credit limit page, Home); Bills only by
  applying for a loan (the application ends with the Plus upload). Tune "Not chosen yet" opens on the choice page (a new account, no loan).
  Express hasn't added a bill: the sample bills are for Plus and Bills only, so Express's Bills tab is the case for Plus (`PlusPitch`:
  hero card whose picture moves (the `coupon-amount` GSAP with options `paper` — doc-verify's bill paper
  instead of the ticket — and `glyph: 'arrow'` — an up arrow on the coin; twinkling sparkles) over a breathing glow, two benefits, With Plus vs Express, About Plus; owner, 2026-12-14, spec
  `docs/superpowers/specs/2026-12-14-express-plus-pitch-design.md`) until it adds one. Plus with nothing added keeps `BillsPromo`.
  Express that hasn't finished the application (user new) sees it with **Upgrade to Plus** (step 'apply'): it carries on with the
  application (path 'plus'), whose last step asks for the bill (`plus-upload`, from 'apply'); that step has **Skip**, which asks
  first (`PlusSkip` sheet `plus-skip`: what they'd miss) and then sends the application with Express (owner, 2026-12-14).
- **Plus bills sent back** (Tune → Plus bills check: Sent back; owner, 2026-12-16): Home is the Express credit card as usual (they can
  borrow) with a `PS.Strip` under it, "We couldn’t use your bills for Plus", leading to the Bills tab (for Express: the Plus pitch,
  whose Upload a bill then opens `plus-upload` from 'upgrade', not the bill tool's `bill-upload`); the strip goes away once tapped (`S.plusSeen`). The demo shows no Next payment or coupons card here, but that is not a rule: the real
  app shows them by the business logic (written for developers in `pages.js` → home → `handoff`).
  The bills page (`plus-upload`) opens on two `PS.KindUpload` groups, Required (credit card / loan app) and Optional (payslip, bank
  statement, utility bill), each a checklist card with a fixed row per kind (its name and what counts, a +): tapping + opens the photo /
  file menu, and the row opens in place to show its files with a green "1 file uploaded" (owner, 2026-12-16, after Mobbin: nothing moves
  when a file goes in, never two menus in a row). Under the groups, "Make sure the bill shows" (`PS.Bullets`); when the bills were sent
  back (`S.plus` 'rejected') the page opens on why (`PS.Strip` note, the inbox message's reason).
  After a bill is sent, `bill-sent` is a whole-screen `PS.CoinResult` laid out as the loan's Order submit (owner, 2026-12-16): the 72 coin and "Sending your bill…" letter by letter, then "We’ve got your bill." as it lands on the tick, the text and Done.
  New art in that flat style comes from the existing GSAP animations or is drawn in code, never generated (owner).
- **Defaults change nothing that was there before:** Tune's defaults are Express, no Plus check, sample bills and navigation A, so every
  older page and demo (first-application included) looks and behaves as before; the Bills tab is the only addition (for Express, the
  intro page). Dev Mode's Bills states use Plus to show the tool with the sample bills.
- **Bills' numbers** come from `bills-data.js` (`BD`): the sample bills (README → "One set of numbers") plus the PeraSure loan's own payments
  from `coupons-data.js`. An unknown amount is never 0. Paid payments keep their calendar dot.
- **The calendar follows Apple Calendar** (owner, over UI UX Pro Max): month grid, Today and ‹ ›, sideways swipe, up to 3 dots under a day,
  the selected day on a circle; the day's bills under it. List view: overdue first, then the month's dates.
- **Branch `feat/bills-monzo` copies Monzo's bills flow instead** (owner, 2026-12-11; Mobbin: Monzo iOS "Activity (calendar view)",
  "Adding a repeating payment", Trends): the Bills tab is a tool with three views (owner, 2026-12-11: Monzo Trends' tabs): small `PS.ViewTabs` (`even`: each as wide as the average of the three, not filling the row; icon + label, a white
  pill on the picked one) at the top of the content, scrolling with the page (not in the header); `S.billsView` = `list` | `calendar` |
  `insights`; no tabs on the promo or the empty page.
  **List** is Monzo's Scheduled list (the PeraSure loan, every bill by its next payment, Add a bill; no See paid bills under it: Insights links to paid bills). **Calendar** (`useCalendar`
  in `screens-bills.js`; there is no `bills-calendar` page any more) is `BillsMonth` with each day's logo and total and `BillsSheet` (`nav`)
  for the picked day, a floating card docked above the tab bar on a light, low fade: drag the bar up for the later days of the month,
  down to dock (open, it covers the tabs, its ground the page colour); an empty day shows the next payment still to pay. The card is Monzo's
  dated list (owner, 2026-12-11): each day in capitals over a white card, rows of logo (28), name and amount only (`BillItem` `chevron: false`,
  `logoSize: 'md'`, `amountSize: 'sm'`, no `sub` or minimum), several bills on one day in one card. **Insights** is Monzo Trends' Balance for repayments: Month | Year
  (`Segmented`); Month is `BillsTrend` (what's left to repay each day, `BD.trend`: solid to today, the estimate dashed after, an overdue
  payment stays; touch a day to read it), Year is `BillsYear` (bars per month, paid in green, `BD.year`; the picked bar has a brand-green ring); then a BREAKDOWN card (due, paid,
  coming up, overdue in red (`KV` tone negative), heaviest week / month) and links to the List tab and paid bills. A bill typed in lands on the
  Calendar tab on its day; bills show their real logo when `PS.billLogo` knows the lender, wallet or bank (GCash, Shopee, Maya, the bank cards, Meralco: `assets/logos/bill-meralco.png` from meralco.com.ph),
  else a coloured letter tile; Add a bill is Monzo's "Add a payment" (`BillsHero` + `BillsOptions`); a utility added by hand
  asks "How often does this bill repeat?" (`bill-repeat`: Every month = 3 payments, Just once = 1, `BD.expand({ once })`) and lands on the
  calendar on its day. Tapping a bill (list or calendar) opens its own page `bill-detail` as a page sheet (`APP.go(…, 'sheet')`), Monzo's "Payment detail" (the date in the
  header; `BillHead`; one button under it: Mark as paid / Mark as not paid, never a row with a chevron; the PeraSure loan has no Pay in the lists
  (a chevron like every bill) and its page has Repay in a `BottomBar`, which goes to Payment (`APP.payFromBills`) and no REMINDERS (PeraSure sends its own); the page's top glow takes its logo's colour (`PS.useBillTone` → `Page` `tint`; colours stored in `LOGO_COLOURS` in `shared/ps-ui/bills.js`, fixed there by hand); REMINDERS, SCHEDULE and HISTORY
  are the demo's `Section` + `Card.ps-details` + `Rows` (`KV` `sub` / `strong`, `Switch` `row`); Edit / Delete a `LinkList` (`tone: 'danger'`)). Calendar day numbers use `.ps-t-calendar-day` (11 px semi-bold: `--ps-bill-cal-day-*` in ps-ui.css, no text
  style has that pair). Spacing follows the Payment tab (owner, 2026-12-11): each group is `PS.Section` (the uppercase label above) +
  `PS.Card` + `PS.Rows` with the rows as nodes (16 and a line between rows; `BillItem` has no padding of its own), 12 between cards,
  20 between groups (`app-stack-20`); View calendar is a `BillsNudge`, as on Home. The Bills header: ⋯ on the left (a `Popover`: Your loans · Paid bills · Documents), Tune and + (a `Glass`) on the right; Your loans opens
  `bills-loans` (owner, 2026-12-11): every loan app, card and the PeraSure loan (no monthly bills) with `BillsStats` totals
  (`totalLabel` 'Total to repay'), grouped PeraSure / Credit cards / Loan apps (every platform is named by its app — GCash, Shopee, BPI — never a product inside it like GLoan, SPayLater or BPI Visa; owner, 2026-12-11); a product opens `bill-product` as a page sheet (`APP.go(…, 'sheet')` → `PS.PageSheet`: it rises over the page it came from, which stays behind it; pages opened from inside stay inside; a slide down or the back button closes it), with the logo-colour glow (`BillHead` with what's
  left, a Summary card, Payments to come, Paid — their rows are `BillItem` `logo: false` with the date as `title` and "Payment 2 of 4" under it, as the platform is known; the PeraSure loan has Repay at the bottom); a bill page's history label links there
  (See all, the same sheet). The month title in `BillsMonth` is a `Swap` `block` filling the space between the arrows, so it doesn't jump. The Apple-style pieces (`BillsCalendar`, `BillRow`, `BillsSummary`) stay in the library but the app doesn't use them there.
- **Pay from Bills ticks in order:** Pay on a PeraSure payment ticks it and every unpaid one before it (`BD.ticksFor` → `S.payTicks`), each
  with the coupon that takes off the most, then opens Payment (version A) or the repay list at the top of Bills (version B, `APP.RepayList`).
  Opening the Payment tab yourself keeps its usual default ticks.
- Components: `shared/ps-ui/bills.js` (`BillsCalendar`, `BillRow`, `BillsSummary`, `BillsDay`, Monzo's `BillsMonth`, `BillsStats`, `BillLogo`,
  `BillItem`, `BillsSheet`, `BillsOptions`, `BillsHero`, `BillHead`, `BillsPromo`, `PlusPitch`, `BillsNudge`, `ReviewSteps`,
  `PlusBadge`, `ProductChoice`, `BillDot`) and `PS.Switch` (form.js); screens in `screens-bills.js`.

## Withdraw: the two credit states of the Credit limit intro

The Withdraw demo can open with the Credit limit increase animation. Every number in it, and on the home card it lands on,
comes from the backend: the values in the demo pages are samples. The **state** follows from those numbers (`intro.js`),
never from which page is open, and decides what the animation shows and whether its big number carries over:

| State | When | Credit limit screen shows | Into the home card |
|---|---|---|---|
| **Credit unused** (额度未使用) | available = total | the limit going up: available − increase → available | the home card's **big number** (the available amount): the same element, FLIPped in |
| **Credit partly used** (额度部分已使用) | available < total | the **total credit** going up: total − increase → total | **nothing carries over**: the whole block (big number, increase pill, date, "Previous limit") leaves with the closing box, and every line of the card comes in like the other details. The available amount enters at available − increase and counts up to the available amount while the green bar slides out |

- The increase is the temporary credit (until its end date).
- `with-credit-limit.html` and `with-credit-limit-used.html` differ only in their sample numbers (`window.WD_PRESET`, each
  with its own Tune storage). Changing the numbers in Tune can switch the state.
- Both states run through `introExit()` in `withdraw.js`; the partly-used branch is its `used` flag (`o.mode === 'total'`).
- Details are in `prototypes/withdraw-fund-flow/README.md`.
