# Mobbin research: PeraSure Planner (bill manager) tab, onboarding product choice, upgrade prompts

Date: 2026-12-11. Source: Mobbin, through its MCP connector. Read and search only: no collections, saves or comments were made in the Mobbin account.

**How to read this**
- Each reference gives: App (platform), the screen or flow, the Mobbin link, the image link, and what to borrow or avoid.
- **Mobbin** links are the canonical, permanent links. **img** links are high-res images that **expire after 30 days** (around 2027-01-10). Download any you want to keep.
- **Platform coverage:** this Mobbin connector only searches **iOS and Web**, so Android could not be searched. Every reference below is iOS. On Mobbin's own website, Android collections of the same apps (Shopee, Grab, Gojek, Tabby, CRED…) are worth a manual check.
- In total, about 29 screen searches and 2 flow searches; roughly 230 candidates were looked at and the useful ones kept. Searches stopped once new ones returned only screens already seen.
- Starred (**★**) references are the strongest matches for PeraSure.

---

## 1. Calendar and bill list

**Month calendar with per-platform marks**

- ★ **Rocket Money** (iOS) — Bills calendar. [Mobbin](https://mobbin.com/screens/0fe3af19-4929-4cff-b324-2929d7ddc5a2) · [img](https://mobbin.com/api/mcp/short/SD2beaDQ)
  Each day shows the merchant logo with an amount pill underneath, and a footer sums totals by category. Borrow the logo-instead-of-dot idea for platforms that have a logo. Watch density: two or more bills on one day get cramped.
- ★ **Monzo** (iOS) — Calendar with summary cards. [Mobbin](https://mobbin.com/screens/24c65fbd-9687-4275-8daf-7209aa53771c) · [img](https://mobbin.com/api/mcp/short/c2gNc6fy)
  Two stat cards sit above the grid: "£115.13 total this month · 4 payments" and "£3.39 still to pay · next in 2 days". The selected day is outlined. This is the best model for the month-total plus remaining header.
- **Monzo** (iOS) — Day bottom sheet. [Mobbin](https://mobbin.com/screens/40b01e85-8f52-4f5c-88d7-576a1a7ea3df) · [img](https://mobbin.com/api/mcp/short/fBYNGBPB)
  Tapping a day opens a sheet, and an empty day reads "None scheduled". It's an alternative to the calendar-top, list-below layout and is good for a calendar-only mode.
- ★ **Orbit** (iOS) — Subscriptions calendar, dark. [Mobbin](https://mobbin.com/screens/d57b8c72-7773-4efb-bbb4-96035998625d) · [img](https://mobbin.com/api/mcp/short/XZanrFcr)
  Header reads "$40.40 Total · $40.40 Upcoming", with a **Today** pill top right and brand-coloured dots per day. Also see the today-cell highlight ([Mobbin](https://mobbin.com/screens/954dab6c-e3ed-4104-aae0-e5039bd5012f)) and the empty month at "$0.00" ([Mobbin](https://mobbin.com/screens/97df9397-6397-4724-a075-25db1848245e)).
- ★ **Binance** (iOS) — Events calendar. [Mobbin](https://mobbin.com/screens/58844abc-3595-41b2-b1b0-35f6f4c13c6d) · [img](https://mobbin.com/api/mcp/short/P0OoqVPM)
  Several small coloured category icons per day with a **"+4" overflow count**, past days greyed out, today as a filled square, and a Today pill in the header. The agenda below runs by day and empty days say "No more events today". This is the answer for several platforms due on the same day.
- **Todoist** (iOS) — Upcoming. [Mobbin](https://mobbin.com/screens/a62d6a9f-94af-4e57-b0df-444edf90996f) · [img](https://mobbin.com/api/mcp/short/TjWZlCf1)
  The month grid has dots and a **drag handle that collapses it to a week strip**. Below, the agenda is grouped "Feb 5 · Tomorrow · Thursday". This is exactly the calendar-on-top plus list-below combination.
- **Microsoft Outlook** (iOS) — Calendar. [Mobbin](https://mobbin.com/screens/3a21d1a0-0bec-472b-9c07-8a33dddf45cf) · [img](https://mobbin.com/api/mcp/short/BNphr08V)
  A collapsible week strip with a handle, agenda headers "Today Thu 26 Feb / Tomorrow", and coloured dots per event.
- **pliability** (iOS) — Month and selected day. [Mobbin](https://mobbin.com/screens/96689827-2e5e-4359-9da1-8fe38e1f2071) · [img](https://mobbin.com/api/mcp/short/3Qsrxju4)
  A "Day selected / Total" summary row under the grid, and a **floating "→ Today" pill** that appears once you scroll away.
- **Asana** (iOS) — Project calendar ([Mobbin](https://mobbin.com/screens/74725910-5a3c-4ec9-917d-728e9b882bbd)) and **Joi** — month sheet with "< Today >" ([Mobbin](https://mobbin.com/screens/1b6724ed-7524-4e8e-897f-a24590c52306)). Both are simpler variants of the same pattern.

**Switching between list and calendar, and the Today control**

- ★ **Quicken** (iOS) — Bills & Payments. [Mobbin](https://mobbin.com/screens/f8776143-92ee-4bd5-a60e-c7738fe7982d) · [img](https://mobbin.com/api/mcp/short/fchQ5LrH)
  Month navigation, a **Today** link, and **list/calendar toggle icons** in the header. The list is grouped Past / Next with Paid tags. This is the closest single-screen match to the Planner header.
- **Quicken** (iOS) — Overview. [Mobbin](https://mobbin.com/screens/c429c39b-27e4-47a8-af54-137455250240) · [img](https://mobbin.com/api/mcp/short/IKcOYVh4)
  "Next 30 days" with the same toggle, a Summary card, and a Reminders list sorted "By due date".
- **Amazon Alexa** (iOS) — Calendar. [Mobbin](https://mobbin.com/screens/870f7413-2d77-45ad-8e88-525e802b4aa8) · [img](https://mobbin.com/api/mcp/short/wdIvt7VB)
  List/calendar toggle plus Today, and a one-time tooltip "swipe to change months".

**Bill list rows and due and overdue status**

- ★ **Revolut Business** (iOS) — Bills list ([Mobbin](https://mobbin.com/screens/99318770-c0d8-4209-a2a4-00a28d75725f) · [img](https://mobbin.com/api/mcp/short/29dYSqw6)) and the Adding-a-bill flow ([Mobbin flow](https://mobbin.com/flows/f9a8717f-f563-458a-a1ae-28471b2428d9)).
  The **status sits as a small badge on the avatar**: orange "!" means due today, a clock means ready to pay, a check means paid. Orange "Due on Today" text sits under the name. This is a compact way to show status per row.
- **Origin** (iOS) — Recurring. [Mobbin](https://mobbin.com/screens/3441dd7a-d41e-4406-950a-299684f6dc02) · [img](https://mobbin.com/api/mcp/short/8rjOaK1R)
  The nearest bill reads "Due in 2 days" in amber; the others read "Due on May 20". Use relative wording only for near dates.
- **Up** (iOS) — 2Up Upcoming. [Mobbin](https://mobbin.com/screens/f74de08d-881e-46b4-bb44-1715b802d238) · [img](https://mobbin.com/api/mcp/short/waIQsgDj)
  A vertical timeline with day labels on the left, "Due" in red, and a month total.
- **Lloyds** (iOS) — Upcoming payments. [Mobbin](https://mobbin.com/screens/47b235d0-26b9-4871-8e91-d7404eed4a95) · [img](https://mobbin.com/api/mcp/short/R5EwaJ5Z)
  A Today marker on the timeline and "Estimated total £1,945 · 15 payments due by 30 Aug". Also see the direct-debit rows showing "Paid: 1 Jul / Due: 1 Aug" ([Mobbin](https://mobbin.com/screens/ffe798a7-47ac-4f07-9adc-40efc427198d)).
- **Copilot** (iOS) — Recurrings tile grid. [Mobbin](https://mobbin.com/screens/2b94e085-ab6f-4794-b898-f52a065e4c91) · [img](https://mobbin.com/api/mcp/short/22x3FRH0)
  One tile per bill, with a check in the corner once it's paid this month. An "In the future" section follows, then a + tile.
- **Apple App Store** (iOS) — Subscriptions. [Mobbin](https://mobbin.com/screens/cfcc867b-fe05-4d8d-bd25-e273e591e6ef) · [img](https://mobbin.com/api/mcp/short/EO7mDUIN)
  "Expires on…" in red. This is about as loud as Apple makes an urgent date.

**Credit-card bills: statement balance vs minimum due**

- ★ **Neo Financial** (iOS) — Current statement. [Mobbin](https://mobbin.com/screens/44fedaf0-82d4-4a63-b281-cbe936f74774) · [img](https://mobbin.com/api/mcp/short/XpcpuNGy)
  - "$22.66 Remaining due" with a progress bar.
  - Rows: Statement balance / Payment due Aug 28 (in 16 days) / **Minimum payment $17.99** / Statement date / Statement period.
  - A "View statement PDF" chip and a Pay button.
  - Hint text: "Pay at least the minimum payment to avoid impacting your credit score."
  This is **the reference** for the credit-card bill detail. The PDF chip maps to "view uploaded statement".
- **Neo Financial** (iOS) — Card home. [Mobbin](https://mobbin.com/screens/e3f73273-f6b2-4ad4-a4a1-1c57f4fca61e) · [img](https://mobbin.com/api/mcp/short/4dc4k0JH)
  The compact version of the same data, plus an Auto-Pay row reading "Never miss a payment".
- **Origin** (iOS) — Credit card bills card. [Mobbin](https://mobbin.com/screens/daa3a327-0378-463f-a810-8ef6efdb7005) · [img](https://mobbin.com/api/mcp/short/UhGvQEZj)
  One row per card with Payment due date plus Min. payment due. Good for a list row that shows both values.
- **CRED** (iOS) — Manage cards. [Mobbin](https://mobbin.com/screens/8d2ba255-bf24-4641-810b-2a4f8538e092) · [img](https://mobbin.com/api/mcp/short/P8gtXWAW)
  - Orange "DUE ON 4 APR" tag with Pay now, or green "FULLY PAID" with Pay more.
  - A separate **"Statement unavailable"** section prompting the user to get the statement. This maps to "bill added but no statement uploaded yet".
- **Zip** (iOS) — Periodic statement. [Mobbin](https://mobbin.com/screens/d3fed15d-3ef3-4ec2-a6e9-9400a65db6b5) · [img](https://mobbin.com/api/mcp/short/Kkv40Gzr)
  New Balance / Payment Due / Due Date, plus a "Late fee warning" callout.

**The app's own loan pinned at the top**

- ★ **Afterpay** (iOS) — My Afterpay. [Mobbin](https://mobbin.com/screens/115f6997-c972-44b9-ae4d-2800edae99b2) · [img](https://mobbin.com/api/mcp/short/Ar6hL25t)
  A "Your total owed $38.28 · Upcoming Mar 22 $12.76" card with a green **Make a payment** button. This is the pinned PeraSure loan card.
- **Tabby** (iOS) — Pay later purchases. [Mobbin](https://mobbin.com/screens/ee58132c-f75f-4160-8364-ad928009f746) · [img](https://mobbin.com/api/mcp/short/1cbMbV0H)
  Stats for "Due in 7 days / Due in 30 days / Total", and rows with **inline Pay** and Extend buttons. This is the quick-pay-from-the-row reference.
- **Shopee SPayLater** (iOS) — Home. [Mobbin](https://mobbin.com/screens/f1412336-4a5b-4037-aef2-06c655b11d23) · [img](https://mobbin.com/api/mcp/short/eS5qGi2o)
  The all-paid state reads "You've paid all upcoming bills · Rp0 · Due date falls on 25th of each month". Borrow this all-clear copy.

**Takeaways**
1. **Layout:** put the month grid on top, with a drag handle that collapses it to a week strip, and the selected-day or upcoming list below (Todoist, Outlook). The list/calendar toggle and the Today control belong in the header (Quicken, Orbit). Show a floating "Today" only once the user has scrolled away (pliability).
2. **Day cells:** show a maximum of 2–3 coloured platform dots or logos per day, then "+N" (Binance). The PeraSure loan gets its own brand-colour mark. Grey out past days, but keep a red mark on any past day that has an unpaid bill.
3. **Status:** show it on the row itself (avatar badge or coloured due text, as in Revolut Business and Origin). Use relative wording only within about 3 days ("Due in 2 days", "Due today"), then real dates. Mobbin had almost no true "Overdue" examples (see the gaps section), so our overdue label will be our own design: red tag plus "X days overdue".
4. **Credit-card detail:** follow Neo. Show the statement balance and minimum due as two separate rows, plus "in N days", plus "View statement" (our uploaded image). The pinned PeraSure card follows Afterpay or Tabby: amount, due date, Pay.

---

## 2. Add or upload a bill

**Manual entry**

- ★ **Ubank** (iOS) — Track bill form. [Mobbin](https://mobbin.com/screens/55159261-5d57-4058-b4cb-8e865f902fe3) · [img](https://mobbin.com/api/mcp/short/HxAJf5b5)
  - Amount field with the hint "if it changes, enter the highest potential amount".
  - Frequency row with Change, then Next due date.
  - **Toggle "Remind me a day before it's due"** inside the form.
  - Footnote: "These details are for Bill Planner only. This won't affect what you've agreed to pay the biller."
  This is the best manual form. The footnote is the honest framing we need.
- **Ubank** (iOS) — flows:
  - Manual tracking, 9 screens, including the Frequency sheet from Daily to Yearly: [Mobbin flow](https://mobbin.com/flows/a9553516-6741-4e4f-a47c-9a82bd51e25c)
  - Tracking from a transaction, ending in a "Bill tracked" modal: [Mobbin flow](https://mobbin.com/flows/97637134-2b26-491b-b87c-696dc4920263)
  - About Bill Planner FAQ: [Mobbin flow](https://mobbin.com/flows/f6a60372-c014-47c8-9a3c-762c1ff5b66f)
- **Cleo** (iOS) — Bill details. [Mobbin](https://mobbin.com/screens/6bdbd003-43a8-4a39-84b1-4f4f50c407d8) · [img](https://mobbin.com/api/mcp/short/LyaAIiWN)
  Only three fields: Amount, Frequency, "When is this next paid?". The minimum viable form. A newer Cleo AI version is [here](https://mobbin.com/screens/614add32-c46e-4e7d-b131-b02154ec1f8d).
- **Rocket Money** (iOS) — Add bill. [Mobbin](https://mobbin.com/screens/c22b3e04-e863-4a8d-895f-f24f9d5d85df) · [img](https://mobbin.com/api/mcp/short/l8LTO3bw)
  Name (with merchant logo), Next bill due, Schedule, Amount.
- **Quicken** (iOS) — Adding a bill flow. [Mobbin flow](https://mobbin.com/flows/a638fe6c-b9ff-4c0c-a525-4ad10bd385ce)
  "Couldn't find? Add Manually" pill, then a **"Series Created · Every month · Edit Series"** success screen. Use this for "recurring instalments generate future periods".
- **Monarch** (iOS) — Debt-type picker. [Mobbin](https://mobbin.com/screens/c760438e-b87f-45d1-9b7f-a2513f7c6b1a) · [img](https://mobbin.com/api/mcp/short/KccJRH5k)
  Tiles (Credit cards / Loans / …) each get a −1+ stepper once selected. Good for a quick "which platforms do you owe?" first step.
- **Buddy** (iOS) — "How much is left to pay?" [Mobbin](https://mobbin.com/screens/28e3eba0-1668-46db-9b16-4ebbaa96fc67) · [img](https://mobbin.com/api/mcp/short/IkhDBRRh)
  One question per screen with a big numpad. An option if the form feels heavy on small phones.

**Upload a bill photo or screenshot**

All the expense apps found OCR the image. We only attach it, so borrow the pickers and file states, not the "we'll read it for you" promise.

- ★ **Starling** (iOS) — Add an attachment sheet. [Mobbin](https://mobbin.com/screens/2b9071e0-54cd-45a3-a56d-89828d9d81cd) · [img](https://mobbin.com/api/mcp/short/SJpY38xh)
  Three plain rows: Take a photo / Add a photo from your library / Add a PDF. This is our source picker.
- ★ **Fi** (iOS) — Add documents sheet. [Mobbin](https://mobbin.com/screens/85873190-10ce-4079-8267-c09316bfb393) · [img](https://mobbin.com/api/mcp/short/HMghSu5d)
  Two side-by-side tiles, Upload files / Add photos, with a line listing accepted document types above them.
- ★ **Revolut Business** (iOS) — My receipts. [Mobbin](https://mobbin.com/screens/06fddf49-fce7-4440-a537-e9502a702803) · [img](https://mobbin.com/api/mcp/short/GEhx2YoE)
  - A dashed slot reading "Tap to scan a receipt · Max file size 6MB".
  - Each uploaded file gets a row: thumbnail, time, status ("Scanning…"), trash.
  Swap "Scanning…" for "Uploaded" or "In review".
- **Expensify** (iOS) — Create expense. [Mobbin](https://mobbin.com/screens/5e55c687-e11a-4a4d-9797-c0a31b6e5460) · [img](https://mobbin.com/api/mcp/short/HLhAnP2x)
  A segmented **Manual / Scan** control on the add screen, a clean way to offer both entry routes.
- **Mercury** (iOS) — Expense details. [Mobbin](https://mobbin.com/screens/ede3cc07-012f-4e55-a5c7-7cbe8b7f5907) · [img](https://mobbin.com/api/mcp/short/rgva2o6l)
  An attached file chip with ×, a dashed "Upload" button, and the form fields below. This is attach-plus-type in one screen.
- **Airwallex** (iOS) — Uploading receipts. [Mobbin](https://mobbin.com/screens/ddd41094-fba1-4dac-af60-83a5821958d9) · [img](https://mobbin.com/api/mcp/short/jB1PoJnT)
  A progress bar per file and "you can upload more while…".
- **Jobber** (iOS) — New expense ([Mobbin](https://mobbin.com/screens/7f8a7d6c-bfcb-4347-abe3-b0a9b26603d1)) has an "Attach receipt" slot under the form. **Splitwise** (iOS) has an action sheet: Take a picture / Choose from Library / Import from Files ([Mobbin](https://mobbin.com/screens/80642174-05d9-4c9c-b05f-bf22778e8f5c)).

**Takeaways**
1. **Entry choice:** use two equal routes, "Upload a photo or screenshot" and "Type it in" (Expensify segmented control, or Fi's two tiles). Both lead to the same bill form. Upload simply attaches the image and the user still confirms amount and due date, because we don't do OCR.
2. **The form:** keep it to Cleo's three fields (Amount, Next due date, Repeats) plus Platform name. Credit cards add Minimum due. Put the reminder toggle inside the form (Ubank).
3. **Framing:** reuse Ubank's honesty line in PeraSure tone, roughly: "This is just for your planner. It doesn't change what you owe [platform]."
4. **Instalments:** after saving a repeating bill, confirm the series ("6 payments added, May–Oct", as in Quicken "Series Created") so the user sees that future periods now exist.

---

## 3. Reminders

- ★ **Ubank** (iOS) — Bill reminders. [Mobbin](https://mobbin.com/screens/f44914b4-e2c7-4a4b-ba70-85398394cd50) · [img](https://mobbin.com/api/mcp/short/DPZwsLWz)
  A list of tracked bills, each row reading "Every four weeks · $500" with its own switch. This is per-platform reminder control.
- ★ **Monarch** (iOS) — Personalize notifications, during onboarding. [Mobbin](https://mobbin.com/screens/493637ce-47c2-4a59-929f-e598f12ff3f9) · [img](https://mobbin.com/api/mcp/short/KTe9KXuV)
  "Recurring account alert — notification **3 days before your due date**", with a toggle, Continue and Skip.
- **pillowtalk** (iOS, not finance) — Reminders. [Mobbin](https://mobbin.com/screens/a5a4cdb0-0400-4314-a6b8-bd37c673fb9f) · [img](https://mobbin.com/api/mcp/short/Ph8VYLv7)
  Three side-by-side columns, each with a time and a toggle. This maps directly to **3 days before / 1 day before / On the day** chips or toggles.
- **Whering** (iOS, not finance) — Set reminder. [Mobbin](https://mobbin.com/screens/7bd14b82-6a82-4bfc-a3fe-665ddf14b8c4) · [img](https://mobbin.com/api/mcp/short/N43oIGmF)
  A multi-select list with checkmarks plus a master "Reminders on" toggle.
- **Shopee** (iOS) — Choose Reminder Date sheet. [Mobbin](https://mobbin.com/screens/3788ef03-6a1f-492a-ab4e-0cd2f1c33c24) · [img](https://mobbin.com/api/mcp/short/8zHtrQ6c)
  A day-of-month grid with **"Popular"** labels under the common choices. A Southeast Asian app; the social default is useful.
- **Buddy** (iOS) — Reminders. [Mobbin](https://mobbin.com/screens/905ca8c9-796d-4ca4-b106-f0163fa06eba) · [img](https://mobbin.com/api/mcp/short/EkNC7uWl)
  A stat-backed nudge ("2x more likely…") and "Missing the due date can be both frustrating and costly".
- **Nutmeg** (iOS) — Set a reminder ([Mobbin](https://mobbin.com/screens/b1f61d71-4f1c-4d9c-aa37-ac9269ca30ea)) and Edit with Delete ([Mobbin](https://mobbin.com/screens/8c50a0ec-21e1-49b4-a944-a75a86e85db9)). "We'll send a push notification" explains the channel.
- **BitePal** (iOS) — Reminder timing cards plus "Set up later" ([Mobbin](https://mobbin.com/screens/35aa1210-024f-4255-a4e9-2115e9ff509d)).

**Takeaways**
1. Have one global setting and a per-platform override. Planner settings show the three timings (3 days / 1 day / On the day) as **toggles with all on by default**; each platform's detail has a single switch, as in Ubank's list.
2. Never show a time picker per bill. Fixed timings keep it simple, and the finance apps here offer at most one timing per bill.
3. Ask for push permission in context, right after the first bill is saved, with one line on why (Monarch, Buddy). Don't ask during onboarding before any bill exists.

---

## 4. Mark as paid and history

- ★ **CRED** (iOS) — "How much have you already paid?" sheet. [Mobbin](https://mobbin.com/screens/7ef44b74-00e1-41f0-b179-67bcec31f7d9) · [img](https://mobbin.com/api/mcp/short/kZjiBdKQ)
  Three tiles: **PENDING DUE / MIN DUE / CUSTOM AMOUNT**. This is exactly the mark-paid step for a credit-card bill: full statement, minimum, or another amount.
- ★ **Venmo** (iOS) — "Already been paid?" sheet. [Mobbin](https://mobbin.com/screens/580bfdef-4eab-437f-a1f8-8c7f4ed591d3) · [img](https://mobbin.com/api/mcp/short/gBTf4amk)
  "If you've already been paid outside Venmo, you can check that off your list." It has the same meaning as our mark-paid: the money moved elsewhere.
- **Splitwise** (iOS) — Recorded payment. [Mobbin](https://mobbin.com/screens/fc8f407c-af7f-4f83-a480-c7c83b351f62) · [img](https://mobbin.com/api/mcp/short/BwfzXhS8)
  "No money has been moved." An honest label on manually marked items.
- **PayPal** (iOS) — Record payment form. [Mobbin](https://mobbin.com/screens/f3c8f6aa-8bf4-442f-acbe-ac57527d33c4) · [img](https://mobbin.com/api/mcp/short/AiBs05sC)
  Amount / Date / Method / Note. This is the long version; ours should be shorter.
- **Revolut Business** (iOS) — Bill detail. [Mobbin](https://mobbin.com/screens/ef78b340-6893-4314-973a-96a757d46812) · [img](https://mobbin.com/api/mcp/short/W5yZwUje)
  A pair of top actions: "Create transfer" and **"✓ Mark as paid"**. Also a warning row reading "Bill due today. Don't forget to make the payment". The invoice version with a toast is [here](https://mobbin.com/screens/145cc26c-97c4-4e4d-a8f0-64ca06cb23e5).
- **Tabby** (iOS) — "You're all paid up!" [Mobbin](https://mobbin.com/screens/3bff7a0f-e682-470f-ad03-cf879a14e549) · [img](https://mobbin.com/api/mcp/short/1EGap7FT)
  A PAID tag and "Payment 4 of 4". The last instalment gets a small celebration.
- **Afterpay** (iOS) — Payment schedule. [Mobbin](https://mobbin.com/screens/896a8f02-33b2-45e2-8d85-2d30cba028b8) · [img](https://mobbin.com/api/mcp/short/eDpzGgzc)
  A vertical stepper: filled dot means paid, hollow means "Next payment · 3 of 4". This is the history and future-periods view of one instalment bill. **Tabby Pay in 6** works the same way ([Mobbin](https://mobbin.com/screens/653ed80e-a0dc-49fb-868a-c574a00089c4)).
- **Shopee** (iOS) — My Bills. The Unpaid/Paid tabs are [here](https://mobbin.com/screens/3df0b8a8-489c-4227-8cbf-0b8e6d28856e). The Paid-tab month history ([Mobbin](https://mobbin.com/screens/32ce2a76-7723-403d-be85-c2498b42ffdc) · [img](https://mobbin.com/api/mcp/short/BTx8nZ3X)) and the "paid in full" detail ([Mobbin](https://mobbin.com/screens/d2ccea6b-219a-4a65-9d7d-d2c1f919d4d7)) complete the set.
- **Shopify** (iOS) — Billing. [Mobbin](https://mobbin.com/screens/04916ea4-ad09-4a15-bf25-f54cbe98563e) · [img](https://mobbin.com/api/mcp/short/JQOI6HST)
  Past bills with All / Paid / Unpaid filter chips.
- **Mercury** (iOS) — Scheduled. [Mobbin](https://mobbin.com/screens/7cc96da8-f0a8-4c9c-8ab5-cd2d49531a74) · [img](https://mobbin.com/api/mcp/short/57KHUkCQ)
  A "Pay monthly on the 28th · 1 of ∞" period counter.

**Takeaways**
1. **Other platforms:** marking paid is a sheet, not a page. For a credit card the sheet offers Full statement / Minimum / Other amount (CRED); for other bills it's a single confirm. The row then flips to a "Paid" tag with a check, with undo available through a toast.
2. **PeraSure's own loan** is never marked paid by hand. Its row only offers **Pay**, and it turns Paid when the real payment posts. Say this in the UI so the two kinds of row don't get confused.
3. **Instalment bills:** use Afterpay's stepper ("3 of 6"). Past periods are checked, the next one is highlighted, and future ones are hollow. Marking one period paid moves the highlight to the next.
4. **History:** Unpaid / Paid filter chips per month (Shopee, Shopify). Keep mark-paid items honest with a small "Marked by you" label (Splitwise).

---

## 5. Totals and insights

- ★ **Copilot** (iOS) — Recurrings header. [Mobbin](https://mobbin.com/screens/9b90fb9b-60eb-4a4c-9755-56c0ae9e2893) · [img](https://mobbin.com/api/mcp/short/pL6fXRoh)
  "$135 left to pay" on one side and "$105 paid so far" on the other, around a ring. This is the best paid-progress header.
- ★ **Monzo** (iOS) — Two stat cards, total vs still to pay (see section 1). [Mobbin](https://mobbin.com/screens/24c65fbd-9687-4275-8daf-7209aa53771c)
- **Plum** (iOS) — Bill tracker ring. [Mobbin](https://mobbin.com/screens/71b2faf5-4eb7-4909-a59b-5e2e4bf1d5f4) · [img](https://mobbin.com/api/mcp/short/suisunGv)
  "April payments overview" splitting Upcoming vs Paid.
- **Ubank** (iOS) — Bill Planner. [Mobbin](https://mobbin.com/screens/12867b23-263d-4343-a54d-440411ed31ab) · [img](https://mobbin.com/api/mcp/short/wQxKtG3b)
  "Estimated left to pay", "1 coming up · Due in 23 days", and a Next month estimate.
- **Vivid** (iOS) — Planned payments. [Mobbin](https://mobbin.com/screens/816ec148-d895-4626-a5c9-e9b2bb52b786) · [img](https://mobbin.com/api/mcp/short/dBBuHI54)
  A two-stat header: "Estimated total for Nov / Left to pay in Nov".
- **YNAB** (iOS) — Plan. [Mobbin](https://mobbin.com/screens/15747c12-b670-42aa-81b9-d9b4d1998c5a) · [img](https://mobbin.com/api/mcp/short/GBI375cM)
  A progress bar per bill with "$60 more needed by the 30th". The loan payoff ring is [here](https://mobbin.com/screens/b283439d-dcd4-4187-9f9e-f7b0a1ad6b71).
- **Cleo** (iOS) — February's breakdown. [Mobbin](https://mobbin.com/screens/a822a300-6318-4db7-8e54-a4a42ab91626) · [img](https://mobbin.com/api/mcp/short/HY2fDY9k)
  An "11 days left" bar and a horizontal BILLS DUE carousel that ends in an "Add a bill" tile. A good **home-card** format.
- **Monarch** (iOS) — Month scroller. [Mobbin](https://mobbin.com/screens/b00a6ecc-5e8e-4d63-968e-279012067c1c) · [img](https://mobbin.com/api/mcp/short/PIdxl1sI)
  A month pill strip (MAY JUN [JUL] AUG). An alternative to arrows for month navigation in list view.
- **Lloyds** (iOS) — Bills category. [Mobbin](https://mobbin.com/screens/15d4667c-5533-489b-97cd-ae7508acd56b) · [img](https://mobbin.com/api/mcp/short/oWplTsQj)
  "↑ £10 more than this time in June" month-over-month line. Optional, for later.
- **Rocket Money** (iOS) — Debt tab. [Mobbin](https://mobbin.com/screens/6bf5c16b-9aef-48ee-b436-c262ac34f360) · [img](https://mobbin.com/api/mcp/short/uFZIZAQN)
  Total debt across accounts, and "Missing something? Add it manually" with "+ Add Debt" ([Mobbin](https://mobbin.com/screens/3c6be2fd-5877-443e-9a25-e45f70f42463)).
- **Zopa** (iOS) — "Your total debt is £2,000", followed by a consolidation-loan offer. [Mobbin](https://mobbin.com/screens/c5633c8f-fa8e-4218-ba28-419ad7cb378e)
  This is a lender using bill data to cross-sell. Relevant to PeraSure's business model, but handle it carefully.

**Takeaways**
1. The month header has two numbers: **"₱X due this month"** and **"₱Y left to pay"**, with a thin progress bar or ring showing the paid share (Copilot, Monzo, Vivid). Add an overdue count only when it's above zero, in red: "2 overdue".
2. The totals follow the month on screen, in both calendar and list view.
3. Keep insights to one line at most. A month-over-month comparison is a later phase.

---

## 6. Onboarding choice and plan comparison

There is no exact match on Mobbin for "instant loan vs reviewed higher-limit tier". The references below are the nearest patterns.

**Choice cards after sign-up**

- ★ **Klarna** (iOS) — "Choose how to get started". [Mobbin](https://mobbin.com/screens/36cc0a64-52e3-4871-8e24-7b4e427bfda9) · [img](https://mobbin.com/api/mcp/short/MZEey3GM)
  - Two radio cards, each with an icon, title, one-line value, and a **value chip** ("Purchase power $1,000").
  - Continue, plus an outlined **"Skip for now"**.
  This is the closest fintech match. The value chip maps to "Limit up to ₱X".
- ★ **Wise** (iOS) — "What would you like to do first? … You can do everything else later". [Mobbin](https://mobbin.com/screens/6d1da650-099b-49e3-9d36-548586081ca3) · [img](https://mobbin.com/api/mcp/short/S6FeTIaB)
  Two big tappable cards with no Continue button, and an underlined text link, **"Take a look around first"**. This is exactly the "Just manage my bills" text button pattern.
- **Thumbtack** (iOS) — Two cards; the selected one gets a tinted background and blue border; plus "Skip >". [Mobbin](https://mobbin.com/screens/bcfa024c-f67f-4859-8c87-2356ae96c52b)
- **Uxcel** (iOS) — "I'm just looking around" as the low-commitment third option. [Mobbin](https://mobbin.com/screens/13c08cdb-49ac-42bd-96dd-337dbac0020f)
- **Rocket Money** (iOS):
  - "Recommended For You" group with a reason ("Based off your…"): [Mobbin](https://mobbin.com/screens/0e7651e4-c4f0-42c0-86bb-1f64f21e5717) · [img](https://mobbin.com/api/mcp/short/VoRFVtyF)
  - Stacked method cards with three check bullets each: [Mobbin](https://mobbin.com/screens/ec0260b8-c469-4f28-97e0-2df565cf33e3)
- **Oportun** (iOS) — Two cards, one tagged **NEW**, with "Learn about Smart bills". [Mobbin](https://mobbin.com/screens/d7ac35c1-a337-4dab-9174-0fefd5624096)
- **Chime** (iOS, "Not sure yet" plus Skip, [Mobbin](https://mobbin.com/screens/f3314d89-4ea8-4a63-9c12-370e2773ad06)) and **Origin** (iOS, "I'm not sure" plus SKIP, [Mobbin](https://mobbin.com/screens/f8f0c860-4775-4e5d-938c-27389a294167)).

**Side-by-side cards with a recommended tag and highlight**

- ★ **Tiimo** (iOS) — Two side-by-side cards with a **"MOST POPULAR" pill straddling the top border** of the selected card. [Mobbin](https://mobbin.com/screens/af16b031-b00b-4220-9a50-1c9df0b5d1b1) · [img](https://mobbin.com/api/mcp/short/LDH5LjQB)
- ★ **Brainly** (iOS) — Side-by-side: the plain card lists ✓/✗ (missing items struck through), the highlighted gold card has a corner check, and "NO THANKS" is the skip. [Mobbin](https://mobbin.com/screens/ce0e5f24-2e8d-431e-8143-8eb94c3ac95d) · [img](https://mobbin.com/api/mcp/short/GPFiEfmc)
- **Duolingo Super** (iOS) — A gradient or glow border on the selected card, the nearest to our **shimmer**. [Mobbin](https://mobbin.com/screens/413876ac-478b-4788-a6e6-d6950029cf14) · [img](https://mobbin.com/api/mcp/short/YYXPUyMR)
- **Me+** (iOS) — A floating highlighted column with sparkle and a "76% users' choice" bubble. [Mobbin](https://mobbin.com/screens/a5da95c9-41db-40a5-952b-e64cec74cda8)
- **SCMP** (iOS) — A "RECOMMENDED" strip across the top of the card. [Mobbin](https://mobbin.com/screens/4aa29086-319d-44de-ba79-ae4ba77ce55c)
- **Ro** (iOS) — Side-by-side cards; the selected one has a black border. [Mobbin](https://mobbin.com/screens/e9bb6720-9cca-4505-b04a-bc595ab909de)

**Comparing tiers by limit and effort**

- ★ **GoPay** (iOS, Southeast Asia) — Basic vs PLUS. [Mobbin](https://mobbin.com/screens/9f6969fd-335a-40cf-9dc1-67c6f705ce1d) · [img](https://mobbin.com/api/mcp/short/hQ8XeZ8E)
  - A **3-step strip** across the top showing the extra effort ("Take e-KTP photo > selfie > Submit").
  - A table with the highlighted column: "Balance limit 2M vs 20M".
  - A regulator trust line.
  This is the closest regional analogue: more effort in exchange for a higher limit.
- ★ **Cleo AI** (iOS) — Plus vs Builder. [Mobbin](https://mobbin.com/screens/c330c3f7-92f0-4323-8260-19342d065716) · [img](https://mobbin.com/api/mcp/short/f4ar9h49)
  "Up to $250 vs Up to $500 **(if you're eligible)**", with Continue and "Not right now". The eligibility hedge is what we need, since approval isn't guaranteed.
- **Cleo** (iOS) — Builder vs Plus illustrated cards, "Choose your fighter". The tone is too playful for us. [Mobbin](https://mobbin.com/screens/2711bef3-fac7-4ddf-8801-1b103a857f9e)
- **Brilliant** (iOS, "Remind me later", [Mobbin](https://mobbin.com/screens/9ff9cfa3-8209-4275-a972-11a892f7d0a5)) and **Coinbase** (iOS, "CURRENT" chip on the current tier, [Mobbin](https://mobbin.com/screens/9842ac30-2842-47ad-85c5-71a54930dc94)).
- **Neo Financial** (iOS) — Loan options, each with "Eligibility: Excellent/Good" and "Why am I eligible?". [Mobbin](https://mobbin.com/screens/80fb07cf-b1b2-4eab-a76f-6ffa04c841a7)

**Takeaways**
1. **Layout:** two side-by-side cards (Tiimo, Brainly) with **"Recommended" straddling the Good payer card's top border**. Each card shows three facts in the same order so they compare line by line: limit ("Up to ₱X"), time ("15 min" vs "2–12 h review"), and what you need ("ID only" vs "ID + your bills"). Use GoPay's step strip, or Brainly's ✓/✗, for the effort difference.
2. **Shimmer:** Duolingo and Me+ use a gradient border or glow; none of the Mobbin examples animate it. Keep ours a slow, single sweep across the border, not a looping full-card shine, so Quick loan doesn't look disabled.
3. **Hedges:** say "higher chance of approval" and "up to", following Cleo's "if you're eligible". Never imply a guarantee.
4. **The way out:** "Just manage my bills" is a plain underlined text link below the cards (Wise "Take a look around first"). The step is also skippable from the top right (Brainly "NO THANKS", Klarna "Skip for now"). Don't also add a third card for it.

---

## 7. Upsell pages, benefits pages and home cards

**Benefits page or empty Planner tab for users who haven't uploaded**

- ★ **Chime** (iOS) — "Move bills to Chime, help boost your credit". [Mobbin](https://mobbin.com/screens/61867328-6097-42ca-846c-03cbc9d63d3c) · [img](https://mobbin.com/api/mcp/short/ZZYZy4Kc)
  An illustration, three icon rows (pick a bill / move it / get credit for paying on time), and an "Add a bill" button. This ties **bills to credit**, exactly the Good payer story.
- ★ **Cash App** (iOS) — "Manage bills and subscriptions". [Mobbin](https://mobbin.com/screens/f5bf301d-ded1-4ee0-ab6f-87b8db24fb4b) · [img](https://mobbin.com/api/mcp/short/zFqk96nu)
  A 3D brand-logo coin hero (we could use our platform logos) and three benefit rows.
- **N26** (iOS) — "Move your bills… all your bills in one place". [Mobbin](https://mobbin.com/screens/87cc47e2-8978-4a6c-bc67-7d8f1ee064f0)
- **Lloyds** (iOS) — Rewards intro: big icon, title, three ✓ benefits in a card, "Explore →". [Mobbin](https://mobbin.com/screens/10f40d4d-953c-49e4-84ee-6446a500cda3)
- **Zopa** (iOS) — Benefit rows with icons and an "Open an account now" button. [Mobbin](https://mobbin.com/screens/cfdf82b5-b2aa-4abd-adee-cdfa41d975b1)
- **Cleo AI** (iOS) — Debt-tab upsell. [Mobbin](https://mobbin.com/screens/752f37a2-d526-4d3c-883f-19f0bce3e9c0) · [img](https://mobbin.com/api/mcp/short/83PLAIRL)
  - A **blurred preview** of the feature.
  - "Get started in seconds" and "Your credit score won't be affected".
  The blurred calendar preview is a strong idea for the empty Planner tab.
- **Rocket Money** (iOS) — ✓ benefits plus a live social-proof ticker. [Mobbin](https://mobbin.com/screens/4b33ebd9-c7e5-4336-a3cf-7dcf850e42c2)
- **Empty states:**
  - Ubank "0 bills tracked · + Track new bill" (good): [Mobbin](https://mobbin.com/screens/0f38d793-9dc5-4c87-b22f-c4c0290797fa)
  - Neo (good): [Mobbin](https://mobbin.com/screens/69ab4cf3-32a2-4fda-a8aa-2d526cbf3f15)
  - Cleo AI "No bills to show" with Add a bill (good): [Mobbin](https://mobbin.com/screens/440f077a-0907-4e74-b57f-ffa5a0ccf8f8)
  - **Avoid** Shopee "No Bills", which has no action: [Mobbin](https://mobbin.com/screens/2cfa6255-0bfa-4d57-984e-e8f284409619)
  - **Avoid** Grab "Pay your first bill to start…", a dead end: [Mobbin](https://mobbin.com/screens/2ab00f5e-8579-4d27-a38a-6da014a74328)
- **Cleo** (iOS) — "TRACK YOUR BILLS / Bills suck…". A tone reference only; too cheeky for a lender. [Mobbin](https://mobbin.com/screens/128e50f9-a737-42f1-8556-30d46b498eef)

**Home cards**

- ★ **Wealthsimple** (iOS) — A compact dismissible promo: one line of value, then × and →. [Mobbin](https://mobbin.com/screens/84f21c08-4eee-46a7-bf3d-5bd8e46a8a3c) · [img](https://mobbin.com/api/mcp/short/jQP5lhY5)
- **Neo Financial** (iOS) — A "New …" section label, an illustrated card, and a black button. [Mobbin](https://mobbin.com/screens/4ddec1ca-e89a-4913-9c06-6838389d4b54)
- **Dave** (iOS) — NEW tag card ([Mobbin](https://mobbin.com/screens/67f7a6cd-6583-4fd3-ab27-d847500b9063)). **Vivid** (iOS) — gradient banner with × ([Mobbin](https://mobbin.com/screens/2732c8ac-4710-455f-b1fc-6b6a3039695a)). **Gojek** (iOS, Southeast Asia) — "New!" hero banner ([Mobbin](https://mobbin.com/screens/fa7945b7-98f0-4191-8844-ea8e1254a1bc)).
- **N26** (iOS) — A promo card inside the Scheduled list, with "Maybe later / Check it out". [Mobbin](https://mobbin.com/screens/5f449269-cc4c-4f9c-acc9-d7acc17f7755)
- **State Farm** (iOS) — An "Upcoming bills" home card ($ · Due Jan 28 · last paid) with "Missing a bill?". [Mobbin](https://mobbin.com/screens/bad0a329-b955-4b23-9540-eac7fff49707)
  The model for the home card once bills exist.
- **Avoid:** **KOHO**'s full-screen modal upsell. [Mobbin](https://mobbin.com/screens/30fa209d-c2b9-4fd7-9e31-9fdbcc83ca8d)

**Upgrade entry on the rejection page**

- ★ **KOHO** (iOS) — "You're not eligible for Pay Later yet, but here's some other suggestions". [Mobbin](https://mobbin.com/screens/97416436-95bf-4d43-97eb-3b183a33fc45) · [img](https://mobbin.com/api/mcp/short/XXELxhXm)
  It suggests a smaller product, then "Tips to become eligible — **We can't guarantee this, but…**" action rows. Put "Upload your bills" here.
- ★ **Cleo AI** (iOS) — "More income needed", then the choice "Add income documents". [Mobbin](https://mobbin.com/screens/80be4d78-974d-414e-8576-3b44801d325c) · [img](https://mobbin.com/api/mcp/short/LhPE2Rzr)
  A rejection that leads straight into a document upload.
- **Dave** (iOS) — "Get notified when you're eligible" plus a "What affects my eligibility?" FAQ. [Mobbin](https://mobbin.com/screens/3256b9e0-7a9f-4655-b635-22cd42265d57)
- **Lloyds** (iOS) — A "Help to improve" tab with action cards. [Mobbin](https://mobbin.com/screens/41771af3-84ab-4c19-b252-dd92974049fa)
- **Avoid:** N26 "Sorry, we can't make you an offer", which only has "Got it". [Mobbin](https://mobbin.com/screens/f9c28d0d-c06e-4456-b36f-0b7898b9a987)

**Upgrade entry on the credit-limit page**

- ★ **KOHO** (iOS) — Cover limit ladder. [Mobbin](https://mobbin.com/screens/b89b6b59-7a02-425f-8e28-63bc6c903be6) · [img](https://mobbin.com/api/mcp/short/bJqO91Yl)
  Tiles read "$20 Current / $50 Locked / $100 Locked". "Build towards your next limit · 1 of 7 items completed" sits above recommended actions. This is the best place for "Upload bills to unlock a higher limit".
- **Neo** (iOS) — "Request a higher credit limit" with "What to expect" and "won't affect your credit score". [Mobbin](https://mobbin.com/screens/4d757e20-bc55-4cd1-8086-107e70617a54)
- **Afterpay** (iOS) — "This amount is an estimate and is not guaranteed". [Mobbin](https://mobbin.com/screens/5a4b3366-a97e-4e15-a34f-d6a8172f89a3)
- **Shopee** (iOS, Southeast Asia) — Limit Xtra marketing page. **Avoid:** too busy. [Mobbin](https://mobbin.com/screens/e37e2dfe-3351-48f0-ad57-3d8fc3dd1da0)

**Takeaways**
1. **Planner tab before any upload:** show a benefits page with a blurred preview of the calendar (Cleo AI), three benefit rows tying bills to getting a better loan (Chime), and one CTA, "Upload bills". Add a secondary "Add a bill by hand" so the tab is never a dead end (avoid Shopee and Grab).
2. **Home card:** use a compact, dismissible card (Wealthsimple). Once bills exist it becomes a live "Next bill" card (State Farm, Cleo). Never a modal (KOHO).
3. **Rejection page:** the upgrade is a suggestion with an honest hedge (KOHO "We can't guarantee this, but…"), not a promise.
4. **Credit-limit page:** show the next limit as a locked step with "Upload bills" as the action that unlocks it (KOHO ladder). The account page gets a single row.

---

## 8. Upload and review states (no OCR)

- ★ **Cleo AI** (iOS) — "Time to upload". [Mobbin](https://mobbin.com/screens/79bc88c8-16d5-4d07-b2ff-3df2811fb272) · [img](https://mobbin.com/api/mcp/short/qXHQWeSz)
  - An **"Add up to 10 documents · 0 of 10" counter** and the accepted types.
  - A dashed add tile with the popover Take a photo / Choose from gallery / Upload a file.
  - A "Make sure: name clearly stated, easy to read" checklist, then "Confirm and upload".
  The best single upload reference.
- ★ **Cleo AI** (iOS) — Eligibility flow, 11 screens. [Mobbin flow](https://mobbin.com/flows/e6cbd0b0-75b1-4d70-9f2d-2833e50c8c47) · [checklist img](https://mobbin.com/api/mcp/short/Owap4ZPO)
  "Builder is almost yours — check these off and you're in". A numbered checklist (done / current / future), with a stat nudge ("24% more likely to be eligible").
- **Wise** (iOS) — Proof of address flow, 14 screens. [Mobbin flow](https://mobbin.com/flows/bff3b711-efdd-4744-b606-7c94e1ad6952)
  Numbered rules, an upload box reading "JPEG, PNG or PDF – less than 10MB", an uploaded state (green check, filename, trash), and "Pick a different document type".
- **Lightyear** (iOS) — Document-type list (Source of funds / Proof of payment / Proof of address). [Mobbin flow](https://mobbin.com/flows/3b1a7c80-353f-4461-b401-5fee93a4b26d)
  The model for Required (credit card, loan app) vs Optional (payslip, bank statement, utility).
- **Deel** (iOS) — A dashed "Click here to upload" zone with format and size, then an uploaded row with trash. [Mobbin flow](https://mobbin.com/flows/87675c4c-6935-4d21-9249-f51d95c0b0a5)
- **Binance** (iOS) — Take Pictures / Upload Photos cards with "copies or screenshots are not accepted" ([Mobbin](https://mobbin.com/screens/f64fa10a-926f-49d0-a36d-d3a300b9daf6)). Note that we must say the **opposite**: screenshots *are* accepted.
- **OKX** (iOS) — "Upload payment proof" sheet: max 8MB JPG/PNG, + tile, Submit. [Mobbin](https://mobbin.com/screens/19b8dffd-21d6-4526-8b18-85940c51e267)
- **QuestMobile** (iOS) — "We'll need a few more details", deferring the upload to later. [Mobbin](https://mobbin.com/screens/2c55f5d3-416b-46c1-b74c-a65dfbc89624)

**In review**

- ★ **Mercury** (iOS) — "Your application is in review". [Mobbin](https://mobbin.com/screens/ec7b66ef-59c2-495b-9872-7f17f40c5c52) · [img](https://mobbin.com/api/mcp/short/De6GgvO8)
  A stepper reading Sent (date) → **In review (Approximately 2–4 days)** → Ready, then "To expedite your review, complete the steps below". Put the ETA inside the step, and give the user things to do while they wait.
- ★ **Revolut Business** (iOS) — Home review card. [Mobbin](https://mobbin.com/screens/785cad2b-1c55-4a83-adfb-cafb61d01340) · [img](https://mobbin.com/api/mcp/short/pQPRUVDP)
  "Reviews usually take 24 hours" and a collapsible stepper with "Outcome Est. 04 Dec". This is the in-review card for Home and Planner.
- **Binance** (iOS) — Under Review: "You will receive a notification… Estimated time 15 minutes". [Mobbin flow](https://mobbin.com/flows/751cb937-9513-4233-bf22-09024607475b) · [img](https://mobbin.com/api/mcp/short/WHdG5ZAB)
- **Grab Driver** (iOS, Southeast Asia) — "We'll get back to you within 1-2 working days via the App and SMS". [Mobbin](https://mobbin.com/screens/094b300e-f89e-480f-a72a-762788d331f9)
  Names the channel. SMS matters in the Philippines.
- **Alan** (iOS) — Received / Being processed / Estimate, with warm copy. [Mobbin](https://mobbin.com/screens/2380e885-e813-45b1-889e-c613332e8fc5)
- **Cash App** (iOS) — "We'll get back to you by Aug 21" ([Mobbin](https://mobbin.com/screens/bae4b8ae-c9f3-419f-a980-6b093639b4aa)). **MoonPay** (iOS) — "You can safely close this screen" ([Mobbin](https://mobbin.com/screens/f5692db8-3524-4280-a7d7-cc85875837de)).
- **Upwork** (iOS) — A rejected-status banner in place, with Resubmit. [Mobbin](https://mobbin.com/screens/b4f66861-4add-4eb5-8c9c-56dc0bd9d813)
  The model for "a document was rejected, please upload again".

**Takeaways**
1. Split uploads into two groups, **Required** (credit-card statements, loan-app bills) and **Optional** (payslip, bank statement, utility) (Lightyear, Cleo). Each group has a counter ("2 added") and a dashed add tile. The picker offers Take a photo / Choose from gallery / Upload a file. Say "Screenshots are fine".
2. Each file gets a row with a thumbnail, name, ✓ "Added", and trash (Revolut Business, Wise). Removing is allowed until Submit.
3. **In-review state:** a three-step stepper, Sent → In review ("usually 2–12 hours") → Done. Name the channel ("We'll notify you in the app and by SMS", as Grab does) and say "You can close the app" (MoonPay). The same card appears on Home and at the top of Planner (Revolut Business).
4. While in review, Planner already works with the uploaded bills (give the user something to do, as Mercury does). If a document is rejected, show an in-place banner with "Upload again" (Upwork).

---

## 9. Badges for upgraded users

- ★ **Plum** (iOS) — A "PREMIUM" pill under the name, "Plumster since April 2024", and a Manage row. [Mobbin](https://mobbin.com/screens/274e1571-429c-4aa9-ad5d-6d2532db2200) · [img](https://mobbin.com/api/mcp/short/KvsIrTlg)
- ★ **foodpanda** (iOS, Southeast Asia) — A "👑 PRO" pill inline to the right of the name on the header, then a perks list. [Mobbin](https://mobbin.com/screens/a4d687dc-8538-414d-b4a9-e87c5a2501a9) · [img](https://mobbin.com/api/mcp/short/dhIAWbie)
- **Locket** (iOS) — A small gold badge on the avatar corner and a member card with a gold gradient border. [Mobbin](https://mobbin.com/screens/107aece0-2f81-4237-a4c8-e8a7d0079010) · [img](https://mobbin.com/api/mcp/short/hbVi5blS)
  Ties into the shimmer visual language.
- **Fiverr** (iOS) — A "Vetted Pro" chip: "selected by the team". [Mobbin](https://mobbin.com/screens/78d6e600-7316-4af5-83f2-c246c30dc198)
  The meaning matches ours: earned through manual review, not bought.
- **LinkedIn** (iOS) — "Display your new Premium status". A badge reveal moment with a toggle. [Mobbin](https://mobbin.com/screens/fe39bb99-ccb9-440d-b910-be84964afa3c)
- **Shopee SPayLater** (iOS) — Level tiers Starter → Priority, with a "Your Current Level" marker and benefits (credit limit). [Mobbin](https://mobbin.com/screens/1eb3221b-f160-4212-a452-5e32b82e25bd) · [img](https://mobbin.com/api/mcp/short/tnxuZDSi)
  The "Priority" pill on the SPayLater home ([Mobbin](https://mobbin.com/screens/f1412336-4a5b-4037-aef2-06c655b11d23)) is a regional precedent for a status badge next to a product name.
- **Vivino** (Premium pill, [Mobbin](https://mobbin.com/screens/2e3af618-1666-435e-bf03-c41e4e7c585a)), **Cal AI** (eyebrow label, [Mobbin](https://mobbin.com/screens/a038952d-b542-490f-87d1-a903cc801e14)), **Hinge** (verified check on avatar plus a "member · benefits" card, [Mobbin](https://mobbin.com/screens/e341f5d7-d9df-4ecf-aa2f-d2fd524edbaf)), **Public** (member since, [Mobbin](https://mobbin.com/screens/65ea0691-1a75-4c8c-b49f-2098dd17f9a0)), **adidas** (level card with progress, [Mobbin](https://mobbin.com/screens/2b12d4a6-52df-4387-aab2-4bb5fda8ebc8)), **Runna** (lapsed-premium re-upsell, [Mobbin](https://mobbin.com/screens/27e968a9-ce87-4e7b-ac11-742fc3febb26)).

**Takeaways**
1. A small pill next to the name (foodpanda, Plum), reading "Good payer", in the premium colour. Add a subtle avatar-corner mark only if the account header has an avatar (Locket, Hinge).
2. Add "Good payer since Dec 2026" plus a "Your benefits" row on the Account page (Plum, Public).
3. Show the badge once, the first time, with a short reveal (LinkedIn) after review passes. Phrase it as earned ("verified"), like Fiverr Vetted, not as bought.

---

## 10. Four-tab navigation

- ★ **Affirm** (iOS) — Home / Deals / Card / **Manage** (payments and plans). [Mobbin](https://mobbin.com/screens/a824546f-dd54-4a03-8445-2dd6abef872f) · [img](https://mobbin.com/api/mcp/short/y62uS56Z)
  A lending-app precedent for a dedicated payments tab.
- ★ **Klarna** (iOS) — A floating 4-tab bar: Home / **Payments** / Wallet / More. [Mobbin](https://mobbin.com/screens/facfcf00-108f-4a41-b5f3-1d04c59cdd41) · [img](https://mobbin.com/api/mcp/short/zj7xvuzJ)
- **Zopa** (iOS) — Home / Payments / Apply / Help ([Mobbin](https://mobbin.com/screens/5c791208-3edd-45e6-8ad6-92e2acdd325d)). Its home shows **Linked accounts** (other credit cards) next to "Borrowing Power 6/10" ([Mobbin](https://mobbin.com/screens/b645b735-388a-4e6a-b930-35693d666964)): a lender showing outside debts on its own home.
- **KOHO** (iOS) — Home / Accounts / Payments / Explore. [Mobbin](https://mobbin.com/screens/65b492d6-58b5-4b8d-aeb2-a0a6faced13c)
- **Dave** (iOS) — Home / Accounts / ExtraCash / Grow. A tab named after a product. [Mobbin](https://mobbin.com/screens/8ca96c33-da36-4db9-8566-8504c4348aa9)
- **Lloyds** (iOS) — Five tabs, with dashed "Looking for a loan? / You're highly likely to be approved" add cards. [Mobbin](https://mobbin.com/screens/ba63a6f4-e9f3-41fb-b279-640303193216)
- **Avoid:** **One** (iOS), with four icon-only tabs and no labels. [Mobbin](https://mobbin.com/screens/110ba36c-d6f9-4693-a5a5-872d3e1b4871)
- Also seen: Orbit (3 floating tabs, Subscriptions / Calendar / Settings), Todoist (4 floating tabs incl. "Upcoming"), Rocket Money (5 tabs incl. "Recurring"), Monzo (5 floating tabs incl. "Payments").

**Takeaways**
1. Peers name this tab **Payments** (Klarna, Zopa, KOHO) or **Manage** (Affirm). "Planner" is unusual but clear. Always label it, with an icon that reads as calendar or checklist rather than wallet, so it doesn't compete with the loan.
2. Four labelled tabs is the norm among lenders. Put Planner third, between the loan-centric tabs and Account (as Affirm and Zopa do).
3. A dot on the Planner tab icon is a cheap way to flag "bill due today" or "overdue". None of the references show it, but it's standard iOS behaviour.

---

## Searched, nothing good on Mobbin

- **Android:** the connector only searches iOS and Web. Nothing on Android could be searched.
- **Philippine and Southeast Asian lenders:** GCash, Maya, Atome, Kredivo, Tala, Bobby, Prism and Truebill did not show up. The regional coverage was Shopee SPayLater, GoPay/Gojek, Grab, foodpanda and CRED (India).
- **Instant loan vs a reviewed premium tier as two products:** no direct match. The patterns are combined from Klarna, Wise, GoPay, Cleo AI, Tiimo and Brainly.
- **Overdue states:** very few explicit "Overdue" labels. The closest are Revolut Business "Due on Today" with "!", App Store red "Expires", CRED "DUE ON", and Up's red "Due". One search for overdue banners returned only 2 screens.
- **Reminder timing pickers (3 days / 1 day / on the day):** none in finance apps. Only non-finance ones (pillowtalk, Whering, BitePal). Monarch's "3 days before" is a single fixed timing.
- **Upload a bill screenshot to track it, without OCR:** every expense or receipt app scans or matches the image. Only the pickers and file-state UI carry over.
- **An animated shimmer on a recommended card:** Mobbin shows only static images. Duolingo, Me+ and Locket show the static gradient and glow treatment.
- **Klarna** appeared, but no overdue or upcoming-bill list from it showed up.

## Raw notes

All candidates, with one-line notes, are in `/private/tmp/claude-825295145/s/825875706222/scratchpad/notes.md` (S1–S29, F1–F2).
