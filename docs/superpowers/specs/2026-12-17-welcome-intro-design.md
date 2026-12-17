# Welcome intro: the envelope full screen, then the product choice (design)

Owner, 2026-12-17. Short design (a change to an existing page and the sign-up flow).

## Why

A new user who has just typed the verification code lands on the product choice. The page is also the welcome, so the
envelope should get a moment of its own: played big, in the middle of an empty screen, before the page builds around it.

## What the user sees

1. **The code is accepted.** The code page fades to the page background in 0.25 s (no page push to the left).
2. **Full screen, 0–4.5 s.** Only the background; no top bar (Skip, Tune hidden). The envelope, 280 px wide (at most 72% of
   the screen width), centred at about 45% of the screen height.
   - **Entrance (owner's pick: "落到桌上")**: from 40 px above, it drops into place over 0.6 s, easing out, fading in over 0.15 s.
   - Then the animation as it is now: the flap opens slowly and softly, the letter is drawn up, "Welcome" is written, the rule
     and the stars come in.
3. **Hold 0.3 s** on the finished letter.
4. **Into place, 0.7 s.** The same envelope (not restarted) moves and shrinks from the centre to the top of the product
   choice, **160 px wide** (owner: 120 was too small), easing out. Its loop (float, glint) waits until it lands.
5. **The rest of the page, about 1 s.** When the move is about 60% done: title and line fade up 12 px (0.4 s), then the Plus
   and Express cards one after the other (0.06 s apart), then the note and "Only track my bills", then the top bar. Each
   piece can be tapped as soon as it shows.

## Rules

- **Tap to skip:** a tap anywhere during the full-screen part jumps the letter to its finished frame and moves it into place
  at once. No button: "Skip" on this page already means "skip the choice, use Express".
- **Once:** only straight after the code, for someone who hasn't picked a product. Coming back to the page (Back from the Plus
  application, Tune → Pages) shows it whole, the envelope already resting in its loop.
- **Reduced motion:** no full screen; the page whole, the envelope as its still.
- **Slow load:** if the animation hasn't loaded within 1 s, the page shows whole.
- **Fit:** at 160 px the page grows 40 px; on a 390×664 screen the Plus and Express buttons stay on the first screen. If they
  don't, the space above the title shrinks (4 px spacing tokens only).

## The flow changes too (owner)

Permissions are asked the first time the app opens, before log in, not after the code. In the demo:

- Opening (logged out, first open this session) → **Permissions** → home (logged out). "Agree and continue" and "Not now" both go home.
- Log in → code → product not picked yet: **the welcome intro, then the product choice**; otherwise home.
- Dev Mode: the "Log in for the first time" scenario, the page notes (`choose`, `permission`) and the latest-changes list follow.

## Approaches (how the envelope gets from the middle to its place)

1. **One envelope that moves (chosen).** The product choice renders with its art slot; the envelope sits on top, fixed in the
   middle, and flies into the slot's measured box (move + scale), then hands over to the slot. One animation instance, so
   nothing restarts or jumps. Costs a measuring step.
2. Two envelopes, cross-fade: a big one plays full screen, a small one in the slot fades in. Simple, but the hand-over shows
   (the loop and the glint restart) and two GSAP instances run at once.
3. A separate welcome page, then the product choice slides in. No shrink: loses the "the page builds around the letter" feel the owner asked for.

## How it is built (components first)

- `PS.WelcomeArt` (`shared/ps-ui/bills.js`): `size` (px; default 120 → the product choice passes 160), and `onIntroEnd`.
- The animation module: create options `{ dropIn: 'table' }` for the 40 px drop, a way to tell when the intro ends, and a way to
  hold the loop (`api.hold(true/false)`) while it moves.
- `PS.ProductChoice`: a new `intro` prop (off by default, so every existing use is unchanged) that runs the sequence above.
- Gallery: a "Welcome intro" state for ProductChoice, in the same commit.
- `prototypes/app`: the new order (Opening → Permissions; code → intro + choice).
- Recorded in the n3 iteration (the latest, unpushed one), its snapshot redone.

## Left to the builder

The exact stagger order inside the cards, and the fallback timer's wording in code.
