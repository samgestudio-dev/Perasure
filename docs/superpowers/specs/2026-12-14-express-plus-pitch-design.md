# Express Bills tab: the Plus pitch — short design (2026-12-14)

## Intent
An Express customer who opens Bills sees a page that makes the case for moving up to Plus, laid out like the owner's reference
(SmartQarza "My Benefits": hero card with art, two headline benefits between laurels, a "with / without" comparison, an "about"
section, a pinned action). It replaces the current intro page (`PS.BillsPromo`) for Express only.

## Goals · non-goals · anti-goals
- Goal: one glance says what Plus gives (a higher limit, a better chance of approval, a check by hand in 2–12 hours) and what it
  takes (one credit card or loan app bill). Main action: **Upload a bill**; second: **Add one by hand**.
- Non-goal: Plus customers or Bills only (they keep their pages); new numbers in the data.
- Anti-goals: promising an amount or approval (tone of voice §5); anything that reads as a paid service; hard-sell copy.

## Approaches (owner picked A, then changed how the picture is made)
- **A — one new hero picture, everything else from the library** (sparkles, the card glow, tokens).
  Chosen. The owner turned down the Figma-generated pictures (not PeraSure's style) and asked for it drawn in code, pure flat like
  the GSAP illustrations: `shared/ps-ui/assets/art/plus-pitch.svg` (a pink bill and a mint coin with an up arrow, sparkles).
- B — design the whole page in Figma Make first, then code: an extra round, and Make's output doesn't use our components or variables.
- C — no new art, only existing pieces: safest, but no hero image.

## Decided
- **Lead: the Plus upgrade** (owner). The bill calendar is a supporting benefit.
- **No amounts** in the headline benefits: short phrases instead (my call — no approved figure exists; the owner can give one later).
- **Comparison columns:** "With Plus" (white card, in front) vs "Express" (grey card, behind), as in the reference.
- **Built as a shared component first**: `PS.PlusPitch` in `shared/ps-ui/bills.js` (+ ps-ui.css), gallery entry with its states,
  then `screens-bills.js` shows it for Express with no bills yet (Plus with no bills keeps `BillsPromo`).
- **Art:** first drawn in code as a flat SVG; then replaced by the moving picture below (the still was removed).
- **No pinned button over the tab bar** (my call): Upload a bill sits in the hero card and again, with Add one by hand, at the end.

## Page, top to bottom (copy follows perasure-tone-of-voice)
1. **Hero card** (navy brand ground with the green glow, as Home's credit card), the picture on the right:
   "Move up to Plus" · "Add one credit card or loan app bill. We check it by hand, and your limit can go higher."
2. **Two benefits** (no laurels: owner took them out): "A higher limit" | "A better chance of approval"; under them, between sparkles,
   "Usually checked in 2–12 hours".
3. **With Plus vs Express** (rows): Limit — "A higher limit" / "Our standard limit" · Approval — "A better chance of approval" /
   "Standard review" · What you add — "One credit card or loan app bill" / "Nothing to upload" · Your bills — "On one calendar, with
   reminders" / "Add them yourself".
4. **About Plus:** How we check (by hand, usually 2–12 hours; you keep borrowing on Express meanwhile) · What to upload (a recent
   credit card statement or loan app bill that shows its due date) · If we can't use it (we tell you why; upload another, or stay
   on Express).
5. **At the end:** Upload a bill (primary) · Add one by hand (text button); Upload a bill is also in the hero card.

## Left to the builder
Exact spacing and type styles (tokens only), the hero's art size, how the comparison cards overlap, the gallery states' names.

## Added the same day: Express that hasn't finished applying (owner)
- The Bills tab shows the same page, but its way in is **Upgrade to Plus** (no Add one by hand); the hero text says to finish the
  application first. Upgrade carries on with the application; its last step asks for the bill.
- That bill step can be skipped: **Skip** (top right) opens a card sheet, `PS.PlusSkip` — "Skip Plus for now?", what they'd miss
  (a higher limit once we've checked the bill, a better chance of approval, bills on one calendar), "You can add a bill later from
  Bills.", **Skip for now** (sends the application with Express) / **Add a bill** (stays).
- Once the application is in, the page is as above (Upload a bill).

## Motion (owner, same day)
The hero picture moves; the design was reported to the owner and approved with an added arrow.
- **Picture:** the `coupon-amount` GSAP module as it is (ticket lands, print fills in, the ₱ coin pops on turning, ~1.1 s; then a
  seamless 2.4 s loop: it floats, the coin turns a full circle with a hop). Not re-imagined.
- **Arrow:** a flat green up arrow (coin green with its shadow green offset) rises off the coin each time it hops (+0.45 s into the
  loop): 20 up over 1.2 s, ease-out, fading in then out. It reads the coupon's own timeline, so it pauses with it off screen.
- **Sparkles** behind the coupon (the old still's stars and dots, same colours) fade in at 0.4 s, then each twinkles on its own beat
  (2.4–3.4 s): 60 %↔100 % size, 40 %↔100 % opacity, ±12° turn, sine in-out.
- **Glow** at the card's foot breathes: 4.8 s, in 2.2 s (70 %→100 % opacity, 4 % bigger from its foot), out 2.6 s, no hold. Only this card.
- **Reduced motion:** the coupon's resting frame, no arrow, still sparkles and glow.

## Motion, revised (owner, same day)
- The coupon became the **bill paper** of `doc-verify` (its paper, print lines and folded corner at rest), and the coin carries an
  **up arrow** instead of the ₱: both are options of the `coupon-amount` module (`paper: true`, `glyph: 'arrow'`); its default (the
  coupon in "Keep your coupon?") is unchanged. The separate rising arrow is gone.
- The glow breathes more: 35 %→100 % opacity, 90 %→115 % size, same 4.8 s beat.
- **The hero button shines**, take two (owner: the halo and sweep looked cheap; after Magic UI's Border Beam / React Bits' Star
  Border): a light top edge (no green glow under it, owner), and one beam of light running round its edge every 3.2 s. Reduced
  motion: no beam.
- **The card comes in, and keeps a little life** (owner: find more places for motion): the title, its line, the perks, the time note
  and the button rise into place one after another (0.5 s each, 0.07–0.6 s in) while the paper lands; the rule between the perks
  grows from its middle; a gleam crosses "Higher limit" and "Better chance" (1.2 s, every 5 s, first at 1.4 s); the sparkles by the
  time note twinkle out of step. Reduced motion: all still.
- **"Usually checked in 2–12 hours" sits under the button** (owner), and it comes in last.
- **Specks rise from the card's foot and fade** (owner: not too strong): ten 2–4 px dots, white or green, up about 9 rem over
  5–7 s with a little drift, at most 55 % visible, behind the text and the button. Reduced motion: none.
- **A light runs round the card's edge** (owner: "the same as React Bits' SpecularButton", no pointer, clockwise): `PS.SpecularEdge`
  wraps the card and draws with SpecularButton's own shader, ported (WebGL2 canvas 24 px past the card, so the glow spills out), its
  place on the edge a Motion value turning clockwise, 12 s a turn. Turned up to read on a big card on a light page: shine 14°, fade
  40°, line 2 px, glow 0.9, brightness 1.8 (theirs 10°, 34°, 1.2 px, 1, 1); the soft pool inside kept the size it has on their
  button (24 px half-height) instead of growing with the card, which greyed the whole card (owner). Off screen it stops; reduced motion: it rests top-left.
- **The button's edge beam is off for now** (owner, 2026-12-15); its light top edge stays.
- The jelly view tabs tried on Bills the same day were rolled back (owner); Bills keeps `PS.ViewTabs`.
