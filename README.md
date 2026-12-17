# PeraSure Playground

Phone-first motion prototypes. The repo is private; it is served at samge.studio behind a password (the Worker is in the repo `devmode-platform`).

**Open on your phone:** https://samge.studio/perasure/playground/ — a picker page with two tabs:
**Prototypes** (interactive flows) and **Animations** (illustration animations, played one at a time as Lottie or GSAP).

`main` is the **rebrand v3** (navy + green). The old blue version is **legacy**: branch `legacy/blue`, tag `legacy-blue`;
its token names and values are kept in `tokens/legacy/2026.11.17.css`.

## Prototypes

| Demo | Variants |
| --- | --- |
| SMS landing page (白名单卖点落地页 / 导流落地页) | [Standard](prototypes/sms-landing/index.html) (for selected users who open the SMS link: slogan and facts, the loan calculator with the app's numbers, trust card, Get it on Google Play; components in `shared/ps-ui/landing.js`) |
| First application | [Standard](prototypes/first-application/index.html) (log in → code → home before a limit → the application → Submit → credit limit ready, on the app's own screens; Tune: forms empty / filled in, after Submit, code / ID / selfie outcomes) · [guide](prototypes/first-application/README.md) |
| PeraSure app | [Test app](prototypes/app/index.html) (the whole app as a test environment: every account and loan state in Tune, made-up loading; in progress) · [guide](prototypes/app/README.md) |
| Coupon system | [Standard](prototypes/coupon-system/index.html) (home / account → coupon centre → apply a loan with coupons; Tune: blur, six / one / no coupons) · [guide](prototypes/coupon-system/README.md) |
| PeraSure Dev Mode | [Desktop](https://samge.studio/devmode/?app=perasure) (every page and shared component, inspected like Figma Dev Mode: specs, tokens, code, iterations, version compare; platform repo `devmode-platform`) · [guide](devmode/README.md) · [component docs](shared/README.md) |
| Change co-maker | [Standard](prototypes/co-maker-change/index.html) (Change → card morphs into the form; Cancel / Save morph back) · [guide](prototypes/co-maker-change/README.md) |
| Credit limit increase | [Baked heap](prototypes/credit-limit-coins/baked/baked-heap.html) (deliverable) · [Baked heap + shockwave](prototypes/credit-limit-coins/baked/baked-shockwave.html) (variant) · [Physics tuner](prototypes/credit-limit-coins/physics-tuner/physics-tuner.html) (engineering file for tuning, not shipped) · [integration guide](prototypes/credit-limit-coins/README.md) |
| Withdraw fund flow | [Standard](prototypes/withdraw-fund-flow/index.html) (Tune: gradient blur, card amounts, motion feel) · [Credit limit increase · credit unused](prototypes/withdraw-fund-flow/with-credit-limit.html) (the Credit limit animation first, closing in to the home card; the available amount carries over) · [Credit limit increase · credit partly used](prototypes/withdraw-fund-flow/with-credit-limit-used.html) (the total credit goes up and lands on "Total credit"; the available amount counts up) · [guide](prototypes/withdraw-fund-flow/README.md) |
| Order submit | [Standard](prototypes/order-submit/index.html) |
| OTP sheet morph | [Standard](prototypes/otp-sheet-morph/index.html) |
| Loading page | [Standard](prototypes/loading-page/index.html) |
| Landing page (website) | [Standard](prototypes/landing-page/index.html) |

## Animations

Open the **Animations** tab on the picker, tap an animation, and it plays in the player
(`animations/player.html?a=<name>`): intro once → seamless loop, as specified in each hand-off README.
The player has replay, play/pause, a frame scrubber, speed (1× / 0.5× / 0.25× / 2×), background
swatches, prev / next (or swipe on the animation), and a menu button (top right) that lists every animation. Only one animation plays at a time; the list
shows still thumbnails.

| Animation | Playback |
| --- | --- |
| Coupon · percentage discount | GSAP only · intro 0–66 → loop 66–210 (60 fps) |
| Coupon · amount discount | GSAP only · intro 0–66 → loop 66–210 (60 fps) |
| Welcome envelope | GSAP only · intro 0–270 → loop 270–750 (60 fps) |
| Customer service chat | intro 0–36 → loop 36–96 |
| Customer service | intro 0–45 → loop 45–105 |
| App opening | Lottie only · plays once, holds (the app's opening, `PS.Splash`) |
| Empty box | plays once, holds |
| Loading state OTP | intro 0–36 → loop 36–96 |
| Safe transaction | intro 0–54 → loop 54–114 |
| Verification code | intro 0–56 → loop 56–116 |
| Doc verify | intro 0–36 → loop 36–96 |
| Coins loading | loading loops → "Show success" finishes the turn → success once |

Every animation also has a **GSAP version** (`animations/<name>/gsap/*.js`: inline SVG + one GSAP timeline,
pixel-matched to the Lottie). The **Lottie / GSAP** switch in the animation's top-left corner changes renderer (background swatches sit top-right); the
controls work the same for both and the current frame is kept when you switch.
The coupon icons are GSAP only: animated straight from the Figma SVGs (Figma file `5nVoWWFTfqPDWrABYG6BsW`), with no
Lottie file, so the player opens them in GSAP and greys out Lottie. Each badge is drawn as a flat-coloured object with real
thickness (coin edge, recess, raised ₱ / % / arrow) and one light from the right — the side Figma's shadow on the ticket
comes from — so every hard shadow and tone agrees with it while the badge turns. Like Figma, the recess is white on one
side (its lit lip) and shadow on the other, and the ₱ / % / arrow are white with their shadow on one side. No SVG filters,
no gradients.

To add one: put the `.json` (plus `.lottie` and a `preview.png`) in `animations/<name>/`, the GSAP module (if
any) in `animations/<name>/gsap/`, and add an entry to `animations/animations.js`. Rendered with
[lottie-web](https://github.com/airbnb/lottie-web) (SVG renderer) and GSAP 3.15.

## Design tokens

`tokens/` holds the PeraSure design system's tokens from Figma, versioned: `tokens.css` (CSS variables, shadow /
gradient variables, `.ps-text-*` type classes), `tokens.json` (W3C Design Tokens format) and `CHANGELOG.md` (what
changed in each version, dated, with the impact on code). Each version is tagged `tokens-v<version>`. To update:
export with the Figma plugin and upload into `tokens/inbox`, or ask Claude. Not shown on the picker. See
[tokens/README.md](tokens/README.md).

## Shared components

`shared/ps-ui/` holds the PeraSure screens' building blocks as configurable React components — header and bottom
bars, tab bar, sheets, home cards, coupon tickets, the loan page cards, account rows and more — styled only with the
design tokens. A prototype puts them together with its own data; change a component once and every prototype built on
it changes with it. Live, with every state: [PeraSure Dev Mode → Components](https://samge.studio/devmode/?app=perasure#v=components) · docs and props:
[`shared/README.md`](shared/README.md). The Coupon system demo is the first one built this way; older demos keep
their own code for now.

## Shared libraries

`vendor/` holds pinned copies so demos don't depend on a CDN: lottie-web 5.12.2, GSAP 3.15.0 (core +
all plugins, as browser scripts and as ES modules in `esm/`), React 18.3.1, ReactDOM 18.3.1 and
Material UI 5.18.0 (used by the Playground pages; theme in `assets/playground-ui.js`) and Matter.js 0.19.0.

`assets/fonts/` holds the app's fonts. The rebrand uses **Hanken Grotesk for everything**, amounts included (tokens
`--font-family-*`); Inter, Reddit Sans and Satoshi stay for older pages. `fonts-2026.11.17.css` loads them (`fonts.css` is the frozen
older version that old Dev Mode snapshots link).

Motion 14.4.0 (formerly Framer Motion) in `vendor/motion@14.4.0/`, two browser builds — load one per page,
both define `window.Motion`:

- `motion-react.js` — the React API (`motion` / `m` components, `LazyMotion`, `AnimatePresence`, …); load after
  React and ReactDOM: `const { LazyMotion, domAnimation, m } = Motion;`
- `motion.js` — the plain JavaScript API, no React: `const { animate, scroll, inView, stagger } = Motion;` Load them from a demo with a relative path, e.g.
`<script src="../../vendor/gsap@3.15.0/gsap.min.js"></script>`, or for code that does `import { gsap } from "gsap"`
an import map: `{"imports":{"gsap":"../../vendor/gsap@3.15.0/esm/index.js","gsap/":"../../vendor/gsap@3.15.0/esm/"}}`
(see `animations/player.html`).

## Adding a demo

Easiest: give the demo's HTML file to Claude and say "add this to the motion demo repo" — the agent guide in
[`CLAUDE.md`](CLAUDE.md) tells it where the file goes and how to list it on the picker.

By hand:

1. Copy `prototypes/_template/` to `prototypes/<name>/` (it already links the fonts and libraries), with the main version as `index.html`.
   For a PeraSure app screen, start from `prototypes/coupon-system/index.html` instead and build it from the shared
   components (`shared/ps-ui/`).
2. Open the root `index.html`, find the `DEMOS` list near the bottom and copy an entry:
   title, a one-line description, and one line per variant (the first one is shown as recommended).
3. Add a row to the table above, commit to `main` and push. The live site updates in about a minute.

There is nothing to build. New prototypes link the shared fonts (`assets/fonts/fonts-2026.11.17.css`) and libraries
(`vendor/`) instead of packing them into the page, as the app already has them; the page itself then holds only
the prototype's own code and data. Older demos are single self-contained files and keep working as they are.

## Skills

PeraSure skills for AI assistants live in [`.claude/skills/`](.claude/skills/):

| Skill | What it is |
| --- | --- |
| [perasure-tone-of-voice](.claude/skills/perasure-tone-of-voice/SKILL.md) | the tone of voice: every piece of PeraSure copy follows it |
| [perasure-card-morph](.claude/skills/perasure-card-morph/SKILL.md) | the card morph motion of the withdraw fund flow and Change co-maker — core rules, references per kind of morph (card → form, page → card, checks), engine and a working example |

