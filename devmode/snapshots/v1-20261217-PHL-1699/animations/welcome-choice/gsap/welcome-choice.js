// welcome-choice.js — PeraSure "Welcome" envelope, animated in GSAP (owner, 2026-12-17).
// The picture on top of the product choice after sign-up, which is also the welcome page: a navy envelope, crisp corners, one
// navy all over, folded like a real envelope seen from the back (top flap hinged on the top edge; side flaps and the bottom
// flap folded over the front, meeting under the seal); one dark-gold line on the bottom flap's edges; a cream landscape letter
// with a thin gold frame, "Welcome" in a script (Great Vibes, OFL, as shapes) and a small gold rule with a diamond; a gold wax seal (nine soft, uneven lobes, like poured wax) with the
// PeraSure mark pressed in (a darker edge up-left and a lighter edge down-right of every shape read as a dent; no shadow).
// Flat: no SVG filters or gradients. Source still: ../welcome-choice.svg (the resting frame; preview.png is drawn from it).
// The seal is on the envelope the whole time, holding the closed flap's tip under its wax (owner, 2026-12-17: a real envelope,
// physically right). Intro: the envelope drops in closed; the flap turns open on its hinge (ease in-out) while its tip is
// drawn out from under the wax, the paper bowing a little and flattening again before the flap stands up (one motion, owner
// 2026-12-17), the seal tilts a touch as the tip slips free; the letter inside is drawn up partway while the
// flap lands; "Welcome" is written with a pen, letter by letter, the rule grows, then a few gold stars come in. Loop (8 s, calm):
// the letter floats twice, one fine glint crosses the seal, two sparkles dim once each.
// The flap is real paper, drawn each frame by flapRenderer below: a 3D sheet (a buckle, a turn on the hinge), seen through a
// camera in front, lit from above.
// Same module format as the other GSAP animations: create…(container, { autoplay }) →
// { svg, timeline, player, play, pause, seekFrame, hold, finishIntro, destroy }. Needs gsap 3.13+.
// Options (owner, 2026-12-17, the welcome intro): drop 'default' (8 down, 0.5 s) | 'table' (onto the table: 17 down, i.e. 40 px at
// 280 px wide, 0.6 s); from 'intro' | 'loop' (start resting on the loop); onIntroEnd() once, when the intro reaches the loop.
// hold(true) keeps it on the loop's first frame (while the page moves it), hold(false) lets the loop play; finishIntro() jumps there.
// The serif is the system's for now (Didot on Apple devices, then Georgia); the final outlines an OFL serif into paths.
import { gsap } from "gsap";

export const FPS = 60;
export const FRAMES = 750;
export const MARKERS = {"intro":0,"loop":270}; // frame numbers: intro plays once, loop → end repeats
const F = 1 / FPS;
const L = MARKERS.loop * F; // loop start, seconds (4.5)
const END = FRAMES * F;     // 12.5: an 8 s loop, calm

function cubicBezier(x1, y1, x2, y2) {
  const ax = 1 - 3 * x2 + 3 * x1, bx = 3 * x2 - 6 * x1, cx = 3 * x1;
  const ay = 1 - 3 * y2 + 3 * y1, by = 3 * y2 - 6 * y1, cy = 3 * y1;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  return (p) => {
    if (p <= 0 || p >= 1) return p <= 0 ? 0 : 1;
    let lo = 0, hi = 1, t = p;
    for (let i = 0; i < 30; i++) { if (X(t) > p) hi = t; else lo = t; t = (lo + hi) / 2; }
    return ((ay * t + by) * t + cy) * t;
  };
}
// the repo's two curves plus an ease-in
const E = {
  out: cubicBezier(0.22, 1, 0.36, 1),
  io: cubicBezier(0.37, 0, 0.63, 1),
  in: cubicBezier(0.55, 0, 0.85, 0.35),
};
const FLAP_EASE = cubicBezier(0.35, 0, 0.35, 1); // soft at both ends, no snap in the middle (owner: gentler, longer)
const LETTER_EASE = cubicBezier(0.16, 1, 0.3, 1); // drawn out of the envelope: quick, then easing into place
const GLINT_EASE = cubicBezier(0.45, 0, 0.2, 1);

// ---- the flap: a sheet of paper, drawn each frame ----
// The flap is a triangle of paper hinged on the envelope's top edge (y 58, x 18 → 102), FLAP deep, tip at x 60. A point of it
// is (s, w): s along the flap from the hinge (0 → FLAP), w across (the triangle's half width at s is HALF·(1 − s/FLAP)).
// Its centre line can buckle: while the tip is pinned under the wax and pulled towards the hinge, a sheet held at both ends
// takes the first buckling mode of a pinned–pinned strip, z = h·sin(π s / FLAP) out of its plane, with its length kept: the
// gap between hinge and tip (the chord) is ∫ √(1 − z′²) ds. Then the whole sheet turns about the hinge by θ (0 closed, lying
// on the envelope, → π open, standing behind the letter). Seen by a camera CAM in front of the art's centre, so what comes
// towards us grows a little. Lit from above and in front: each strip of the sheet takes a darker or lighter navy by how its
// face turns to the light (flat tones, no gradients); flat and facing us it is the envelope's navy.
const NAVY = [0x1f, 0x1f, 0x42], LIGHTER = [0x2e, 0x2f, 0x5c], DARKER = [0x0e, 0x0e, 0x2c];
const HINGE = 58, MID = 60, HALF = 42, FLAP = 17, CAM = 320, STRIPS = 18;
const WAX_TOP = 70.1;                        // the seal's top edge on the centre line
const CHORD_FREE = WAX_TOP - 0.8 - HINGE;    // hinge → tip once the tip is just clear of the wax
const LY = -Math.SQRT1_2, LZ = Math.SQRT1_2; // towards the light: up and towards us
const LUM0 = LZ;                             // a flat face looking at us
const mix = (a, b, t) => "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
function shade(ny, nz) { // the face's normal (towards us) → its navy
  const lum = ny * LY + nz * LZ;
  return lum >= LUM0 ? mix(NAVY, LIGHTER, Math.min(1, (lum - LUM0) / (1 - LUM0)))
    : mix(NAVY, DARKER, Math.min(1, (LUM0 - lum) / (LUM0 + 1)));
}
const STEPS = 72; // integration steps along the flap
function centreLine(h) { // → points [a, b] at each strip edge: a in the flap's plane from the hinge, b out of it
  const out = [[0, 0]], k = Math.PI / FLAP, ds = FLAP / STEPS;
  let a = 0;
  for (let i = 0; i < STEPS; i++) {
    const m = h * k * Math.cos(k * (i + 0.5) * ds);
    a += Math.sqrt(Math.max(0, 1 - m * m)) * ds;
    if ((i + 1) % (STEPS / STRIPS) === 0) out.push([a, h * Math.sin(k * (i + 1) * ds)]);
  }
  return out;
}
const chordOf = (h) => centreLine(h)[STRIPS][0];
function buckleFor(chord) { // the buckle height that brings the tip this close to the hinge
  let lo = 0, hi = FLAP / Math.PI;
  for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (chordOf(mid) > chord) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const ff = (v) => Math.round(v * 100) / 100;
/** draws the flap into two layers: front (θ ≤ 90°: over the envelope, under the seal) and back (behind the letter) */
function flapRenderer(front, back, gloom) {
  const NSV = "http://www.w3.org/2000/svg";
  const mk = (parent, n, attrs) => Array.from({ length: n }, () => {
    const e = document.createElementNS(NSV, "path");
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e); return e;
  });
  back.textContent = "";
  const layers = [front, back].map((g) => ({ g, strips: mk(g, STRIPS, { "stroke-width": "0.2", "stroke-linejoin": "round" }) }));
  const edge = mk(front, 1, { fill: "none", stroke: "#6B5530", "stroke-width": "0.7", "stroke-linejoin": "round" })[0];
  return function draw(bend, theta) {
    // the opening is dark inside while the flap is over it (the envelope's navy, never a grey wash); as the flap turns away
    // (about 50° → 90°) the shadow recedes from the top edge down into the V, staying dark, as a real shadow does
    const open = Math.max(0, Math.cos(theta)), u = Math.min(1, open / 0.65), t = u * u * (3 - 2 * u);
    const dep = 16.5 * t, w = 42 * (1 - t);
    gloom.setAttribute("opacity", dep > 0.05 ? "0.92" : "0");
    gloom.setAttribute("d", `M18 58L60 74.5L102 58L${ff(60 + w)} 58L60 ${ff(74.5 - dep)}L${ff(60 - w)} 58Z`);
    const h = bend > 0 ? buckleFor(FLAP - bend * (FLAP - CHORD_FREE)) : 0;
    const line = centreLine(h), c = Math.cos(theta), sn = Math.sin(theta);
    const pt = line.map(([a, b], i) => {
      const y = HINGE + a * c - b * sn, z = a * sn + b * c, k = CAM / (CAM - z), w = HALF * (1 - i / STRIPS) * k;
      return { y: MID + (y - MID) * k, l: MID - w, r: MID + w, Y: y, Z: z };
    });
    const isFront = theta <= Math.PI / 2, lay = layers[isFront ? 0 : 1];
    layers[isFront ? 1 : 0].g.style.display = "none";
    lay.g.style.display = "";
    for (let i = 0; i < STRIPS; i++) {
      const p = pt[i], q = pt[i + 1];
      const d = i === STRIPS - 1
        ? `M${ff(p.l)} ${ff(p.y)}L${ff(q.l)} ${ff(q.y)}L${ff(p.r)} ${ff(p.y)}Z`
        : `M${ff(p.l)} ${ff(p.y)}L${ff(q.l)} ${ff(q.y)}L${ff(q.r)} ${ff(q.y)}L${ff(p.r)} ${ff(p.y)}Z`;
      let ty = q.Y - p.Y, tz = q.Z - p.Z; const len = Math.hypot(ty, tz) || 1; ty /= len; tz /= len;
      let ny = -tz, nz = ty; if (nz < 0) { ny = -ny; nz = -nz; } // the face we see
      const fill = shade(ny, nz);
      lay.strips[i].setAttribute("d", d); lay.strips[i].setAttribute("fill", fill); lay.strips[i].setAttribute("stroke", fill);
    }
    // the closed flap's edges: the envelope's dark-gold line (owner, 2026-12-17)
    // it fades out as the flap stands up (from about 70°), rather than vanishing at 90° (owner, 2026-12-17)
    edge.style.display = isFront ? "" : "none";
    edge.setAttribute("opacity", ff(Math.min(1, open / 0.35)));
    if (isFront) edge.setAttribute("d", "M" + pt.map((p) => ff(p.l) + " " + ff(p.y)).join("L") + "L" + pt.slice().reverse().map((p) => ff(p.r) + " " + ff(p.y)).join("L"));
  };
}

const MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%" style="display:block;overflow:visible"><defs><g id="__P__mark" transform="scale(0.36) translate(-30 -38)"><path d="M28.3487 40.1774C28.2278 40.0892 28.1159 39.9986 28.0053 39.902C26.0432 38.1257 25.8442 35.4022 26.2111 33.2219C26.2348 33.1049 26.2617 32.9882 26.2921 32.8858C26.3941 32.4072 26.2935 31.9477 25.9543 31.6083C25.6184 31.2688 25.0716 31.0773 24.4922 31.0758C23.9129 31.0744 23.3651 31.2632 23.0276 31.6009C22.6866 31.9387 22.5837 32.3976 22.6834 32.8767C22.713 33.057 22.7485 33.2365 22.7878 33.4065C23.5109 36.3266 25.2447 39.1789 27.917 40.0594C28.0615 40.106 28.2029 40.144 28.3487 40.1774Z"/><path d="M26.3268 32.5728C26.3244 32.6755 26.3142 32.7807 26.2917 32.8863C26.2614 32.9886 26.2353 33.1054 26.2116 33.2222C25.8448 35.4025 26.0435 38.1257 28.0055 39.9019C28.116 39.9984 28.2276 40.0892 28.3483 40.1773C28.2027 40.1439 28.061 40.1057 27.9167 40.0591C27.1845 39.8178 26.523 39.4284 25.9333 38.9302C25.1815 37.0878 25.4802 35.0002 26.0788 33.3238C26.1227 33.2129 26.1696 33.1028 26.2174 33.0074C26.276 32.8633 26.3109 32.7173 26.3268 32.5728ZM22.6667 32.3648C22.6647 32.5139 22.6669 32.6635 22.6725 32.8082C22.6433 32.6347 22.6411 32.4653 22.6676 32.3033C22.6675 32.3237 22.6661 32.3442 22.6667 32.3648Z"/><path d="M27.8292 38.0742C27.8123 37.9255 27.8032 37.7816 27.7995 37.6348C27.7792 34.9873 29.6488 32.998 31.5015 31.7932C31.6037 31.7315 31.7077 31.6724 31.8037 31.6255C32.2249 31.3769 32.495 30.9919 32.5153 30.5123C32.5379 30.0351 32.3089 29.5026 31.918 29.0747C31.527 28.6468 31.0175 28.371 30.5405 28.3508C30.0614 28.3281 29.654 28.5628 29.3688 28.9603C29.2562 29.1041 29.1481 29.2517 29.0496 29.3957C27.3898 31.9042 26.4639 35.1115 27.6238 37.6763C27.6873 37.8142 27.7551 37.9441 27.8292 38.0742Z"/><path d="M31.5014 31.7931C29.6487 32.9979 27.779 34.9874 27.7993 37.6349C27.803 37.7817 27.8126 37.9256 27.8295 38.0743C27.7555 37.9443 27.6869 37.8139 27.6235 37.6759C27.3542 37.0803 27.1984 36.4499 27.1371 35.8019C27.9017 33.9108 29.6382 32.6248 31.2875 31.8624C31.3818 31.8227 31.4775 31.7865 31.5668 31.756C31.5453 31.7686 31.5229 31.7801 31.5014 31.7931ZM32.351 29.7335C32.4665 29.993 32.5269 30.2596 32.5151 30.5118C32.5071 30.6999 32.4591 30.873 32.3803 31.0294C32.4209 30.939 32.4537 30.8434 32.4731 30.7404C32.5334 30.428 32.4851 30.0759 32.351 29.7335ZM29.9418 28.4698C29.8129 28.5438 29.6919 28.6392 29.5815 28.754C29.5026 28.8295 29.4249 28.9063 29.35 28.9835C29.3561 28.9757 29.3625 28.9679 29.3686 28.9601C29.5252 28.7417 29.7198 28.5743 29.9418 28.4698Z"/><path d="M29.0254 36.2684C29.1234 36.1553 29.2231 36.0513 29.3286 35.9492C31.2632 34.1431 33.9921 34.1748 36.1323 34.7248C36.2468 34.7584 36.3607 34.795 36.4601 34.8339C36.9281 34.9761 37.3942 34.9146 37.7608 34.6051C38.1272 34.2989 38.3642 33.7699 38.4146 33.1924C38.465 32.6148 38.3233 32.0527 38.0154 31.6876C37.7079 31.3192 37.2596 31.1778 36.7741 31.2367C36.5921 31.251 36.4103 31.2712 36.2377 31.296C33.2688 31.7702 30.282 33.2579 29.1793 35.8479C29.1207 35.988 29.071 36.1258 29.0254 36.2684Z"/><path d="M30.6368 33.8059C32.5033 33.3213 34.4814 33.8329 36.0421 34.5852C36.1477 34.6406 36.252 34.6994 36.3419 34.7571C36.4329 34.806 36.5265 34.8438 36.6202 34.8743C36.567 34.8634 36.5134 34.8504 36.46 34.8342C36.3606 34.7953 36.2464 34.7584 36.1319 34.7249C33.9918 34.175 31.2627 34.1434 29.3282 35.9495C29.2228 36.0515 29.1234 36.1559 29.0255 36.2688C29.071 36.1263 29.1212 35.988 29.1797 35.8479C29.5118 35.068 30.0149 34.3883 30.6368 33.8059ZM36.7745 31.2366C37.0203 31.2068 37.2565 31.2286 37.4698 31.3049C37.4322 31.2996 37.3942 31.2942 37.3555 31.2913C37.1745 31.2696 36.9924 31.254 36.8184 31.2444C36.7838 31.243 36.7486 31.2426 36.7139 31.2415C36.734 31.2397 36.7544 31.2382 36.7745 31.2366Z"/><path d="M32.22 36.5568C33.1615 36.5568 34.5806 36.7132 34.5843 36.7136C36.3314 36.9953 37.4722 37.799 37.4722 39.6179C37.4722 41.4221 36.0889 43.366 33.434 43.5724L30.4697 43.8561L29.4549 47.1944C29.4285 47.2813 29.3484 47.3407 29.2576 47.3407H27.2448C27.1095 47.3407 27.0109 47.2125 27.0455 47.0816L28.482 41.5348C28.5332 41.5519 28.5875 41.5609 28.6415 41.5615C31.0415 41.5887 32.495 41.4626 33.3963 41.2772C33.852 41.1835 34.1551 41.0777 34.3437 40.9749C34.438 40.9235 34.5099 40.8743 34.5523 40.8255C34.5562 40.821 34.5652 40.8126 34.5652 40.8126C34.9139 40.5128 35.0241 40.0735 35.0241 39.838C35.0241 39.2952 34.7895 38.8698 34.1592 38.8698L31.7276 38.8191C31.6312 38.8171 31.5463 38.8821 31.5232 38.9757L31.2293 40.1629C31.2103 40.2396 31.1493 40.2989 31.0719 40.3142C30.7727 40.3734 30.4629 40.4181 30.1858 40.4257C29.7166 40.4386 29.2658 40.3837 28.9231 40.3225C28.8761 40.3141 28.8468 40.2658 28.859 40.2196L29.7712 36.768C29.7943 36.6807 29.8708 36.6187 29.961 36.615C30.3594 36.5987 31.4602 36.5568 32.22 36.5568Z"/><path d="M22.2037 38.5254C22.6584 38.5102 23.075 38.7035 23.3778 39.0453C23.4901 39.1901 23.6494 39.3497 23.8316 39.5023C25.8285 41.0389 28.5547 41.607 31.4427 41.5131C31.4431 41.516 31.4435 41.5189 31.4439 41.5218C31.5514 42.2755 33.6675 42.6075 36.3163 42.3334C32.0705 44.1845 27.2921 44.6928 22.0538 42.2332C21.712 42.0436 21.3753 41.8291 21.0329 41.5484C20.6724 41.2681 20.4527 40.8651 20.4385 40.41C20.4233 39.9559 20.6147 39.4867 20.9544 39.124C21.2942 38.7613 21.7498 38.5396 22.2037 38.5254Z"/></g><clipPath id="__P__pocket"><rect x="0" y="-20" width="120" height="122"/></clipPath><mask id="__P__pen" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><g transform="matrix(0.14 0 0 0.14 37.27 51.8)" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path data-n="pen" d="M29.0 -44.5C30.3 -44.8 34.7 -46.6 37.0 -46.0C39.3 -45.4 42.0 -42.8 43.0 -41.0C44.0 -39.2 43.8 -37.7 43.0 -35.0C42.2 -32.3 40.2 -28.2 38.0 -25.0C35.8 -21.8 33.3 -18.2 30.0 -16.0C26.7 -13.8 22.3 -11.7 18.3 -12.0C14.3 -12.3 8.8 -14.8 6.0 -18.0C3.2 -21.2 1.5 -26.0 1.3 -31.0C1.1 -36.0 2.9 -42.7 5.0 -48.0C7.1 -53.3 9.8 -58.5 14.0 -63.0C18.2 -67.5 24.0 -72.2 30.0 -75.0C36.0 -77.8 44.5 -79.5 50.0 -80.0C55.5 -80.5 59.8 -79.7 63.0 -78.0C66.2 -76.3 67.8 -73.0 69.0 -70.0C70.2 -67.0 70.5 -63.8 70.0 -60.0C69.5 -56.2 67.8 -52.0 66.0 -47.0C64.2 -42.0 61.2 -35.8 59.0 -30.0C56.8 -24.2 54.1 -17.0 52.5 -12.0C50.9 -7.0 49.8 -3.5 49.5 0.0C49.2 3.5 49.9 7.7 51.0 9.0C52.1 10.3 53.7 9.5 56.0 8.0C58.3 6.5 61.8 3.5 65.0 0.0C68.2 -3.5 71.7 -8.5 75.0 -13.0C78.3 -17.5 81.4 -22.1 85.0 -27.0C88.6 -31.9 95.1 -41.3 96.6 -42.6C98.1 -43.9 95.3 -38.4 94.0 -35.0C92.7 -31.6 90.5 -26.5 89.0 -22.0C87.5 -17.5 85.5 -12.0 85.0 -8.0C84.5 -4.0 85.0 -0.3 86.0 2.0C87.0 4.3 89.0 5.2 91.0 6.0C93.0 6.8 94.5 7.5 98.0 6.5C101.5 5.5 107.7 3.1 112.0 0.0C116.3 -3.1 120.7 -7.8 124.0 -12.0C127.3 -16.2 130.0 -20.7 132.0 -25.0C134.0 -29.3 135.5 -33.5 136.0 -38.0C136.5 -42.5 136.3 -48.3 135.0 -52.0C133.7 -55.7 130.3 -58.4 128.0 -60.0C125.7 -61.6 123.1 -61.5 121.0 -61.5C118.9 -61.5 116.9 -60.5 115.5 -60.0C114.1 -59.5 113.0 -58.8 112.5 -58.5"/><path data-n="pen" d="M146.0 -16.0C147.5 -17.0 151.9 -19.6 155.0 -22.0C158.1 -24.4 163.5 -28.3 164.4 -30.5C165.3 -32.7 163.1 -35.0 160.5 -35.0C157.9 -35.0 152.1 -33.9 148.8 -30.5C145.4 -27.1 141.2 -19.4 140.2 -14.8C139.2 -10.2 141.5 -5.5 143.0 -3.0C144.5 -0.5 146.8 -0.2 149.0 0.0C151.2 0.2 153.8 -0.3 156.0 -2.0C158.2 -3.7 160.1 -7.3 162.0 -10.0C163.9 -12.7 166.6 -16.7 167.5 -18.0"/><path data-n="pen" d="M167.5 -18.0C169.1 -20.1 173.8 -25.6 176.9 -30.5C180.0 -35.5 183.7 -42.5 186.2 -47.7C188.8 -52.9 191.3 -59.1 192.5 -61.5C193.7 -63.9 193.8 -62.4 193.5 -62.0C193.2 -61.6 191.7 -60.8 190.5 -59.0C189.3 -57.2 187.9 -54.0 186.5 -51.0C185.1 -48.0 183.6 -44.5 182.0 -41.0C180.4 -37.5 178.6 -33.7 177.0 -30.0C175.4 -26.3 173.7 -22.5 172.5 -19.0C171.3 -15.5 170.1 -11.9 169.8 -9.0C169.6 -6.1 170.1 -3.0 171.0 -1.5C171.9 0.0 173.3 0.7 175.3 0.0C177.3 -0.7 180.8 -2.5 183.0 -5.5C185.2 -8.5 187.7 -15.9 188.6 -18.0"/><path data-n="pen" d="M188.6 -18.0C189.8 -20.0 193.3 -27.2 196.0 -30.0C198.7 -32.8 202.5 -34.8 205.0 -35.0C207.5 -35.2 210.4 -32.8 211.0 -31.0C211.6 -29.2 208.6 -24.8 208.5 -24.5C208.4 -24.2 211.2 -27.8 210.5 -29.5C209.8 -31.2 206.8 -34.4 204.0 -34.5C201.2 -34.6 196.8 -33.2 194.0 -30.0C191.2 -26.8 188.1 -19.4 187.5 -15.0C186.9 -10.6 188.9 -6.0 190.5 -3.5C192.1 -1.0 194.4 -0.1 197.0 0.0C199.6 0.1 203.0 0.0 206.0 -3.0C209.0 -6.0 213.5 -15.5 215.0 -18.0"/><path data-n="pen" d="M215.0 -18.0C216.2 -20.0 219.3 -27.2 222.0 -30.0C224.7 -32.8 231.0 -34.5 231.0 -34.8C231.0 -35.1 224.8 -34.1 222.0 -32.0C219.2 -29.9 215.8 -25.8 214.5 -22.0C213.2 -18.2 213.2 -12.4 214.0 -9.0C214.8 -5.6 217.0 -2.8 219.0 -1.5C221.0 -0.2 223.5 0.1 226.0 -1.0C228.5 -2.1 231.9 -4.8 234.0 -8.0C236.1 -11.2 237.9 -16.2 238.4 -20.0C238.9 -23.8 238.1 -28.1 237.0 -30.5C235.9 -32.9 232.1 -34.6 232.0 -34.2C231.9 -33.8 236.2 -29.9 236.5 -28.0C236.8 -26.1 234.8 -23.8 234.0 -22.5C233.2 -21.2 231.9 -21.3 231.8 -20.5C231.7 -19.7 232.7 -18.2 233.5 -17.5C234.3 -16.8 235.4 -16.8 236.5 -16.0C237.6 -15.2 238.8 -13.2 240.0 -12.5C241.2 -11.8 242.4 -10.8 244.0 -11.5C245.6 -12.2 248.6 -15.6 249.5 -16.4"/><path data-n="pen" d="M249.5 -16.4C250.6 -17.8 253.8 -22.3 256.0 -25.0C258.2 -27.7 262.5 -33.0 262.5 -32.5C262.5 -32.0 258.4 -25.8 256.0 -22.0C253.6 -18.2 250.6 -13.6 248.0 -10.0C245.4 -6.4 240.8 -0.7 240.5 -0.5C240.2 -0.3 243.4 -5.6 246.0 -9.0C248.6 -12.4 252.7 -17.6 256.0 -21.0C259.3 -24.4 262.9 -27.6 266.0 -29.5C269.1 -31.4 273.6 -33.1 274.5 -32.5C275.4 -31.9 272.7 -28.8 271.5 -26.0C270.3 -23.2 268.8 -20.2 267.5 -16.0C266.2 -11.8 264.2 -2.0 264.0 -1.0C263.8 0.0 265.0 -7.0 266.5 -10.0C268.0 -13.0 270.1 -16.0 273.0 -19.0C275.9 -22.0 280.2 -25.8 284.0 -28.0C287.8 -30.2 294.4 -32.8 295.5 -32.5C296.6 -32.2 292.2 -28.8 290.5 -26.0C288.8 -23.2 286.8 -19.7 285.5 -16.0C284.2 -12.3 282.6 -6.7 282.5 -4.0C282.4 -1.3 283.3 0.5 285.0 0.3C286.7 0.1 290.2 -2.3 292.5 -5.0C294.8 -7.7 297.9 -14.2 299.0 -16.0"/><path data-n="pen" d="M299.0 -16.0C300.3 -16.7 304.4 -18.6 307.0 -20.0C309.6 -21.4 311.9 -22.2 314.4 -24.2C316.9 -26.2 321.5 -30.2 322.0 -32.0C322.5 -33.8 320.1 -35.0 317.5 -34.8C314.9 -34.5 309.6 -33.6 306.5 -30.5C303.4 -27.4 299.8 -20.6 298.8 -16.4C297.7 -12.1 299.1 -7.6 300.0 -5.0C300.9 -2.4 302.2 -1.6 304.0 -0.8C305.8 0.0 308.2 1.3 311.0 0.0C313.8 -1.3 318.2 -5.5 320.6 -8.6C323.0 -11.7 324.5 -16.2 325.6 -18.3C326.7 -20.4 326.8 -20.6 327.0 -21.0"/></g></mask><clipPath id="__P__wax"><path d="M60.00 70.10C61.05 70.11 62.22 71.00 63.39 71.39C64.56 71.79 66.23 71.80 67.02 72.47C67.82 73.13 67.75 74.46 68.18 75.37C68.61 76.29 69.45 76.90 69.59 77.96C69.72 79.02 69.18 80.47 68.98 81.75C68.78 83.03 68.88 84.74 68.37 85.65C67.87 86.56 66.65 86.53 65.95 87.21C65.24 87.90 65.12 89.41 64.14 89.76C63.16 90.10 61.39 89.40 60.08 89.30C58.77 89.20 57.25 89.56 56.29 89.18C55.33 88.80 55.10 87.61 54.30 87.03C53.51 86.45 52.12 86.57 51.54 85.70C50.97 84.84 51.06 83.13 50.84 81.86C50.61 80.60 49.96 79.22 50.18 78.09C50.41 76.97 51.61 76.19 52.20 75.12C52.79 74.06 52.92 72.33 53.74 71.69C54.56 71.06 56.05 71.59 57.10 71.32C58.14 71.06 58.95 70.09 60.00 70.10Z"/></clipPath></defs><g data-n="stars"><path data-n="star" d="M104 16q0 4 4 4q-4 0-4 4q0-4-4-4q4 0 4-4z" fill="#C9A35A"/><circle data-n="dot" cx="30" cy="14" r="1.5" fill="#C9A35A"/><path data-n="star" d="M14 26q0 5.5 5.5 5.5q-5.5 0-5.5 5.5q0-5.5-5.5-5.5q5.5 0 5.5-5.5z" fill="#C9A35A"/><circle data-n="dot" cx="92" cy="9" r="1.2" fill="#C9A35A"/><path data-n="star" d="M110 41q0 3 3 3q-3 0-3 3q0-3-3-3q3 0 3-3z" fill="#C9A35A"/><circle data-n="dot" cx="8" cy="48" r="1.3" fill="#C9A35A"/></g><g data-n="drop"><g data-n="env"><g data-n="flapBack"><path d="M18 58 L59 41.7 Q60 41.2 61 41.7 L102 58 Z" fill="#1F1F42"/></g><rect x="18" y="58" width="84" height="44" rx="1.5" fill="#1F1F42"/><g clip-path="url(#__P__pocket)"><g data-n="letter"><rect x="27" y="31" width="66" height="44" rx="1.5" fill="#F6EFE3"/><rect data-n="frame" x="30" y="34" width="60" height="38" rx="0.5" fill="none" stroke="#C9A35A" stroke-opacity="0.6" stroke-width="0.7"/><g data-n="script" mask="url(#__P__pen)"><path transform="matrix(0.14 0 0 0.14 37.27 51.8)" fill="#1F1F42" d="M51.8 12.5Q48.8 12.5 46.9 10.3Q44.9 8.1 45.3 2.0Q45.7 -4.3 49.2 -14.2Q52.7 -24.1 58.3 -37.5Q60.1 -41.8 62.0 -47.1Q63.8 -52.4 65.1 -57.8Q66.4 -63.1 66.4 -67.4Q66.4 -70.4 65.7 -72.7Q64.9 -74.9 63.0 -76.0Q60.8 -77.4 58.3 -78.0Q55.8 -78.6 53.0 -78.6Q46.7 -78.6 39.8 -75.7Q32.8 -72.8 26.4 -67.8Q19.9 -62.7 14.8 -56.3Q9.8 -49.9 7.2 -43.0Q5.7 -38.9 5.0 -35.3Q4.3 -31.7 4.3 -28.8Q4.3 -23.3 6.3 -19.6Q8.4 -16.0 11.8 -14.2Q15.1 -12.5 19.0 -12.5Q22.7 -12.5 26.0 -13.8Q30.3 -15.4 33.7 -19.2Q37.1 -23.0 39.1 -27.6Q41.1 -32.3 41.1 -36.2Q41.1 -39.6 39.4 -41.9Q37.6 -44.2 33.6 -44.2Q33.0 -44.2 32.5 -44.2Q31.9 -44.2 31.2 -44.0Q30.8 -43.9 30.5 -43.9Q30.2 -43.9 30.0 -43.9Q29.1 -43.9 29.1 -44.3Q29.1 -44.9 31.0 -45.6Q34.1 -46.6 36.8 -46.6Q41.5 -46.6 43.8 -43.9Q46.1 -41.1 46.1 -36.9Q46.1 -32.7 43.8 -27.9Q41.5 -23.0 37.0 -18.6Q32.6 -14.2 25.9 -11.4Q22.3 -9.9 18.5 -9.9Q13.3 -9.9 8.7 -12.6Q4.1 -15.3 1.2 -20.3Q-1.7 -25.3 -1.7 -32.1Q-1.7 -35.4 -0.9 -39.0Q-0.1 -42.6 1.6 -46.6Q4.9 -54.3 10.6 -60.6Q16.3 -67.0 23.4 -71.7Q30.4 -76.3 37.8 -78.8Q45.2 -81.3 51.9 -81.3Q57.8 -81.3 62.6 -79.2Q67.9 -76.9 70.0 -72.7Q72.2 -68.4 72.2 -63.1Q72.2 -57.3 70.2 -50.8Q68.3 -44.2 65.5 -37.9Q62.4 -30.8 59.4 -23.1Q56.4 -15.4 54.2 -8.5Q52.0 -1.6 51.1 3.0Q50.9 4.1 50.8 5.0Q50.7 5.8 50.7 6.4Q50.7 9.9 53.0 9.9Q54.4 9.9 56.3 8.7Q60.0 6.5 63.8 2.1Q67.6 -2.3 71.3 -8.0Q75.1 -13.6 78.6 -19.6Q82.1 -25.5 85.3 -30.8Q88.5 -36.1 91.1 -39.8Q92.7 -42.0 94.1 -43.0Q95.5 -44.1 96.5 -44.1Q98.6 -44.1 98.6 -40.9Q98.6 -39.0 97.7 -36.3Q96.4 -32.5 94.2 -27.6Q92.0 -22.8 90.1 -17.9Q88.2 -12.9 87.6 -8.6Q87.5 -7.5 87.5 -6.7Q87.4 -5.8 87.4 -4.9Q87.4 0.3 89.5 2.5Q91.6 4.8 95.0 4.8Q98.9 4.8 103.8 2.3Q108.8 -0.2 113.8 -4.3Q118.8 -8.5 122.8 -13.5Q126.9 -18.5 129.0 -23.5Q131.3 -29.0 132.5 -34.2Q133.7 -39.4 133.7 -43.7Q133.7 -50.6 130.7 -55.0Q127.7 -59.3 121.3 -59.3Q120.8 -59.3 120.2 -59.2Q119.6 -59.2 118.9 -59.1Q116.5 -58.5 115.4 -58.5Q114.1 -58.5 114.1 -59.1Q114.1 -59.9 116.1 -60.9Q118.1 -61.9 120.3 -61.5Q125.1 -61.9 129.3 -59.4Q133.6 -56.8 136.2 -51.8Q138.8 -46.7 138.8 -39.5Q138.8 -35.8 138.0 -31.5Q137.2 -27.2 135.3 -22.5Q132.8 -16.2 128.3 -10.8Q123.8 -5.4 118.2 -1.3Q112.7 2.8 107.0 5.0Q101.2 7.3 96.2 7.3Q90.5 7.3 86.7 3.8Q82.8 0.2 82.8 -7.7Q82.8 -11.0 83.4 -14.4Q84.0 -17.8 84.8 -20.4Q83.1 -17.6 80.3 -13.4Q77.5 -9.3 74.0 -4.8Q70.4 -0.3 66.6 3.6Q62.8 7.6 59.0 10.1Q55.2 12.5 51.8 12.5ZM148.9 0.4Q145.2 0.4 142.2 -2.0Q139.3 -4.4 139.3 -9.3Q139.3 -13.4 141.2 -18.0Q143.0 -22.6 146.1 -26.6Q149.1 -30.7 152.8 -33.2Q156.6 -35.8 160.4 -35.8Q162.3 -35.8 164.1 -34.7Q165.9 -33.6 165.9 -30.9Q165.9 -28.4 164.0 -25.4Q162.1 -22.4 158.6 -19.8Q157.1 -18.7 154.8 -17.7Q152.5 -16.7 150.2 -16.1Q147.9 -15.4 146.4 -15.4Q145.9 -14.2 145.4 -12.2Q145.0 -10.2 145.0 -8.1Q145.0 -5.6 146.0 -3.6Q147.0 -1.6 149.7 -1.6Q153.0 -1.6 155.8 -3.5Q158.7 -5.4 160.9 -8.3Q163.2 -11.2 164.8 -14.2Q166.4 -17.2 167.3 -19.3Q168.5 -19.3 168.5 -18.4Q167.2 -15.6 165.6 -12.3Q163.9 -9.0 161.7 -6.2Q159.4 -3.3 156.2 -1.4Q153.1 0.4 148.9 0.4ZM147.1 -17.2Q148.5 -17.2 151.8 -18.2Q155.1 -19.3 157.8 -21.6Q160.4 -23.9 161.8 -26.6Q163.2 -29.4 163.2 -31.3Q163.2 -33.5 161.6 -33.5Q160.4 -33.5 158.3 -31.9Q156.2 -30.3 153.1 -26.5Q151.2 -24.1 149.5 -21.3Q147.8 -18.5 147.1 -17.2ZM172.0 0.3Q168.3 0.3 166.6 -1.9Q164.8 -4.2 164.8 -7.3Q164.8 -10.5 165.7 -13.9Q166.6 -17.3 167.3 -19.6Q168.9 -25.2 171.3 -31.6Q173.8 -37.9 176.8 -44.0Q179.7 -50.2 182.6 -55.1Q184.9 -59.0 187.6 -61.0Q190.2 -62.9 192.2 -62.9Q193.8 -62.9 194.8 -61.8Q195.7 -60.6 195.7 -58.3Q195.7 -56.7 195.2 -54.5Q194.6 -52.3 193.3 -49.5Q189.8 -41.7 184.9 -33.9Q180.1 -26.1 172.7 -19.3Q171.5 -16.5 170.7 -13.3Q169.9 -10.1 169.9 -8.1Q169.9 -1.9 174.1 -1.9Q177.3 -1.9 181.2 -6.5Q185.1 -11.2 188.6 -19.3Q189.0 -19.3 189.4 -19.1Q189.8 -19.0 189.8 -18.4Q188.7 -15.7 187.1 -12.4Q185.4 -9.2 183.2 -6.3Q181.1 -3.4 178.3 -1.6Q175.5 0.3 172.0 0.3ZM173.5 -22.5Q177.1 -26.2 180.5 -31.1Q183.9 -35.9 186.8 -41.1Q189.8 -46.4 191.8 -51.1Q192.5 -52.6 192.9 -54.4Q193.4 -56.2 193.4 -57.4Q193.4 -58.8 192.7 -58.8Q192.3 -58.8 191.5 -58.0Q190.7 -57.3 189.4 -55.5Q187.5 -53.0 185.2 -48.7Q183.0 -44.4 180.7 -39.5Q178.4 -34.6 176.5 -30.1Q174.6 -25.5 173.5 -22.5ZM197.2 0.4Q191.7 0.4 189.1 -2.5Q186.4 -5.4 186.4 -10.3Q186.4 -12.6 187.3 -15.6Q188.2 -18.6 189.7 -21.7Q191.2 -24.8 193.0 -27.2Q195.9 -31.1 199.4 -33.2Q202.9 -35.4 206.5 -35.4Q210.3 -35.4 211.9 -33.8Q213.6 -32.1 213.6 -29.9Q213.6 -27.8 212.6 -26.1Q211.6 -24.5 210.3 -23.5Q209.1 -22.5 208.2 -22.5Q207.4 -22.5 206.8 -23.1Q207.6 -24.1 208.5 -25.5Q209.4 -26.9 209.8 -28.2Q210.2 -29.4 210.2 -30.6Q210.2 -33.2 207.8 -33.2Q204.9 -33.2 202.2 -30.8Q199.4 -28.4 197.2 -24.6Q194.9 -20.9 193.6 -16.8Q192.2 -12.6 192.2 -9.1Q192.2 -5.9 193.6 -3.8Q194.9 -1.7 198.0 -1.7Q202.1 -1.7 205.2 -4.3Q208.3 -7.0 210.7 -11.1Q213.1 -15.1 214.9 -19.3Q215.3 -19.3 215.7 -19.1Q216.1 -19.0 216.1 -18.4Q214.1 -13.4 211.4 -9.1Q208.7 -4.8 205.2 -2.2Q201.8 0.4 197.2 0.4ZM220.9 0.0Q216.8 0.0 214.8 -3.0Q212.9 -5.9 212.9 -10.1Q212.9 -14.0 214.4 -18.2Q216.0 -22.8 218.8 -26.6Q221.7 -30.4 225.2 -32.8Q228.6 -35.1 232.0 -35.1Q236.1 -35.1 238.1 -32.3Q240.0 -29.5 240.0 -25.2Q240.0 -22.2 239.0 -18.9Q238.0 -15.6 236.3 -12.4Q237.6 -11.1 240.0 -11.1Q242.8 -11.1 244.8 -12.9Q246.8 -14.7 248.7 -19.3Q249.9 -19.3 249.9 -18.4Q248.0 -13.8 245.6 -11.7Q243.1 -9.5 239.3 -9.6Q237.0 -9.6 235.5 -10.9Q232.7 -6.3 228.8 -3.1Q225.0 0.0 220.9 0.0ZM222.3 -2.2Q224.6 -2.2 226.9 -4.2Q229.2 -6.1 231.1 -8.6Q233.0 -11.1 233.8 -12.9Q232.2 -15.8 231.9 -17.2Q231.7 -18.7 231.7 -19.4Q231.7 -21.3 232.7 -22.3Q233.7 -23.3 234.7 -23.3Q236.1 -23.3 237.1 -22.1Q237.3 -23.2 237.4 -24.1Q237.5 -25.1 237.5 -26.0Q237.5 -28.6 236.6 -30.2Q235.6 -31.9 233.6 -31.9Q231.5 -31.9 229.2 -30.1Q226.9 -28.3 224.8 -25.3Q222.8 -22.3 221.3 -18.6Q220.0 -15.5 219.3 -12.8Q218.6 -10.0 218.6 -7.7Q218.6 -5.2 219.5 -3.7Q220.4 -2.2 222.3 -2.2ZM239.0 0.5Q242.7 -6.6 246.0 -13.8Q249.3 -20.9 252.7 -27.3Q254.7 -30.9 256.1 -32.4Q257.4 -33.8 259.7 -33.8Q260.5 -33.8 261.4 -33.5Q262.3 -33.3 263.2 -33.3Q263.8 -33.3 264.1 -33.4Q262.7 -32.6 260.5 -29.4Q258.3 -26.3 256.0 -22.2Q253.7 -18.1 251.9 -14.5Q253.8 -16.8 255.8 -19.1Q257.9 -21.4 260.4 -23.5Q262.6 -25.4 265.1 -27.6Q267.5 -29.9 269.9 -31.5Q272.3 -33.1 274.1 -33.1Q274.8 -33.1 275.0 -33.0Q276.9 -32.2 276.9 -30.4Q276.9 -29.8 276.4 -28.6Q275.1 -25.2 273.1 -21.6Q271.0 -18.1 269.2 -14.5Q270.7 -16.3 272.9 -18.9Q275.2 -21.5 277.5 -23.5Q279.7 -25.5 283.1 -27.7Q286.5 -29.9 289.8 -31.5Q293.1 -33.1 295.1 -33.1Q295.8 -33.1 296.1 -33.0Q296.1 -33.0 295.0 -31.1Q293.9 -29.1 292.2 -25.9Q290.6 -22.8 288.9 -19.2Q287.2 -15.7 285.9 -12.4Q284.5 -9.2 284.1 -7.0Q283.8 -5.7 283.8 -4.6Q283.8 -3.0 284.4 -2.5Q285.0 -2.0 285.7 -2.0Q287.7 -2.0 289.6 -3.7Q291.6 -5.4 293.5 -8.1Q295.4 -10.7 296.9 -13.7Q298.5 -16.7 299.6 -19.3Q300.8 -19.3 300.8 -18.4Q299.7 -15.7 298.1 -12.4Q296.4 -9.2 294.3 -6.3Q292.2 -3.4 289.7 -1.5Q287.2 0.4 284.3 0.4Q282.2 0.4 280.4 -1.0Q278.5 -2.4 278.5 -6.2Q278.5 -10.3 280.4 -14.4Q282.4 -18.5 284.5 -21.9Q285.5 -23.6 285.5 -24.6Q285.5 -25.8 284.3 -25.8Q283.3 -25.8 281.6 -24.8Q279.8 -23.8 277.2 -21.3Q275.6 -19.8 273.4 -17.1Q271.3 -14.5 269.1 -11.4Q266.9 -8.3 265.3 -5.3Q263.7 -2.3 263.2 0.0Q261.7 0.0 260.8 -1.2Q259.9 -2.5 259.9 -4.2Q259.9 -4.5 259.9 -4.8Q259.9 -5.1 260.0 -5.5Q260.5 -8.6 261.6 -10.8Q262.7 -12.9 264.1 -15.8Q264.8 -17.1 265.7 -18.9Q266.6 -20.6 267.3 -22.2Q268.0 -23.9 268.0 -25.0Q268.0 -26.0 267.2 -26.0Q266.3 -26.0 264.9 -25.1Q263.4 -24.2 262.1 -23.1Q260.8 -21.9 260.1 -21.3Q257.6 -18.9 254.1 -14.4Q250.5 -9.9 246.3 -1.6Q245.7 -0.5 244.9 -0.2Q244.1 0.0 242.4 0.0Q241.3 0.0 240.6 0.1Q239.8 0.1 239.0 0.5ZM306.8 0.4Q303.1 0.4 300.1 -2.0Q297.2 -4.4 297.2 -9.3Q297.2 -13.4 299.1 -18.0Q300.9 -22.6 303.9 -26.6Q307.0 -30.7 310.8 -33.2Q314.5 -35.8 318.3 -35.8Q320.2 -35.8 322.0 -34.7Q323.8 -33.6 323.8 -30.9Q323.8 -28.4 321.9 -25.4Q320.0 -22.4 316.5 -19.8Q315.0 -18.7 312.7 -17.7Q310.4 -16.7 308.1 -16.1Q305.8 -15.4 304.3 -15.4Q303.8 -14.2 303.4 -12.2Q302.9 -10.2 302.9 -8.1Q302.9 -5.6 303.9 -3.6Q304.9 -1.6 307.6 -1.6Q310.9 -1.6 313.8 -3.5Q316.6 -5.4 318.9 -8.3Q321.1 -11.2 322.7 -14.2Q324.3 -17.2 325.2 -19.3Q326.4 -19.3 326.4 -18.4Q325.1 -15.6 323.4 -12.3Q321.8 -9.0 319.6 -6.2Q317.3 -3.3 314.1 -1.4Q311.0 0.4 306.8 0.4ZM305.0 -17.2Q306.4 -17.2 309.7 -18.2Q313.0 -19.3 315.7 -21.6Q318.3 -23.9 319.7 -26.6Q321.1 -29.4 321.1 -31.3Q321.1 -33.5 319.5 -33.5Q318.3 -33.5 316.2 -31.9Q314.1 -30.3 311.0 -26.5Q309.1 -24.1 307.4 -21.3Q305.7 -18.5 305.0 -17.2Z"/></g><path data-n="rule" d="M48 60 H57 M63 60 H72" stroke="#C9A35A" stroke-width="0.5" stroke-linecap="round"/><path data-n="gem" d="M60 58.5 L61.5 60 L60 61.5 L58.5 60 Z" fill="#C9A35A"/></g></g><path data-n="shade" d="M18 58 L60 74.5 L102 58 Z" fill="#1F1F42" opacity="0"/><path d="M18 58 L60 74.5 L60 80 L18 100.5 Z" fill="#1F1F42"/><path d="M102 58 L60 74.5 L60 80 L102 100.5 Z" fill="#1F1F42"/><path d="M18 100.5 Q18 102 19.5 102 H100.5 Q102 102 102 100.5 L60 76 Z" fill="#1F1F42"/><path d="M18.6 101.4 L60 76 L101.4 101.4" fill="none" stroke="#6B5530" stroke-width="0.7" stroke-linejoin="round"/><path d="M18.6 58.25 L60 74.5 L101.4 58.25" fill="none" stroke="#6B5530" stroke-width="0.7" stroke-linejoin="round"/><g data-n="flapFront"></g></g><g data-n="seal"><path d="M60.00 70.10C61.05 70.11 62.22 71.00 63.39 71.39C64.56 71.79 66.23 71.80 67.02 72.47C67.82 73.13 67.75 74.46 68.18 75.37C68.61 76.29 69.45 76.90 69.59 77.96C69.72 79.02 69.18 80.47 68.98 81.75C68.78 83.03 68.88 84.74 68.37 85.65C67.87 86.56 66.65 86.53 65.95 87.21C65.24 87.90 65.12 89.41 64.14 89.76C63.16 90.10 61.39 89.40 60.08 89.30C58.77 89.20 57.25 89.56 56.29 89.18C55.33 88.80 55.10 87.61 54.30 87.03C53.51 86.45 52.12 86.57 51.54 85.70C50.97 84.84 51.06 83.13 50.84 81.86C50.61 80.60 49.96 79.22 50.18 78.09C50.41 76.97 51.61 76.19 52.20 75.12C52.79 74.06 52.92 72.33 53.74 71.69C54.56 71.06 56.05 71.59 57.10 71.32C58.14 71.06 58.95 70.09 60.00 70.10Z" fill="#E8B03A"/><circle cx="60" cy="80" r="7" fill="#DDA22C"/><g data-n="press"><circle cx="60.35" cy="80.35" r="7" fill="none" stroke="#FBDF97" stroke-width="0.6"/><circle cx="59.65" cy="79.65" r="7" fill="none" stroke="#A8720C" stroke-width="0.6"/><use href="#__P__mark" fill="#A8720C" transform="translate(59.65 79.65)"/><use href="#__P__mark" fill="#FBDF97" transform="translate(60.35 80.35)"/><use href="#__P__mark" fill="#D49A22" transform="translate(60 80)"/></g><g clip-path="url(#__P__wax)"><path data-n="glint" d="M57 68 L58.4 68 L52.4 92 L51 92 Z M59.2 68 L59.8 68 L53.8 92 L53.2 92 Z" fill="#FFF4CC" opacity="0.5"/></g></g></g></svg>`;

let count = 0;
/**
 * @param {Element} container
 * @param {{ autoplay?: boolean }} [options]
 */
export function createWelcomeChoice(container, { autoplay = true, drop: dropStyle = "default", from = "intro", onIntroEnd } = {}) {
  const prefix = "welcome-choice-" + ++count + "-";
  container.insertAdjacentHTML("beforeend", MARKUP.replaceAll("__P__", prefix));
  const svg = container.lastElementChild;
  let tl;
  const ctx = gsap.context(() => {
    const q = gsap.utils.selector(svg);
    const $ = (id) => q(`[data-n="${id}"]`);
    tl = gsap.timeline({ paused: true });
    const drop = $("drop"), letter = $("letter"), pens = $("pen"), seal = $("seal");
    const rule = $("rule"), gem = $("gem"), glint = $("glint");
    const stars = $("star"), dots = $("dot");
    const draw = flapRenderer($("flapFront")[0], $("flapBack")[0], $("shade")[0]);
    // the sheet's state; setting either part redraws it (GSAP sets these even when the timeline is seeked, where onUpdate is skipped)
    let bend = 0, theta = 0;
    const redraw = () => draw(bend, theta);
    const paper = {
      get bend() { return bend; }, set bend(v) { bend = v; redraw(); },
      get theta() { return theta; }, set theta(v) { theta = v; redraw(); },
    };

    // ---- intro (0 → 4.5 s) ----
    // the envelope drops in, closed and sealed: the flap's tip lies under the wax. It lands (a short drop, eased out) rather
    // than fading in: the fade is quick, so the navy is never a washed-out lavender
    const table = dropStyle === "table"; // onto the table (the full-screen welcome): a longer drop that settles
    tl.fromTo(drop, { y: table ? -17 : -8 }, { y: 0, duration: table ? 0.6 : 0.5, ease: E.out }, 0);
    tl.fromTo(drop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: "none" }, 0);
    // the flap bends and opens in one motion (owner, 2026-12-17): it turns on its hinge while its tip is drawn out from under
    // the wax. Gentle and unhurried (owner, 2026-12-17): it eases out of rest, turns at an even pace and settles softly,
    // cubic-bezier(0.35, 0, 0.35, 1) over 1.6 s (at most 236° a second)
    tl.fromTo(paper, { theta: 0 }, { theta: Math.PI, duration: 1.6, ease: FLAP_EASE }, 0.55);
    // a gentle bow (bend 0.3: the sheet 10% shorter end to end) while the tip slides out, flat again by 1.05 s (the flap at
    // about 57°), so the bowed sheet is never seen edge-on
    tl.fromTo(paper, { bend: 0 }, { bend: 0.3, duration: 0.3, ease: E.out }, 0.55);
    tl.to(paper, { bend: 0, duration: 0.2, ease: E.io }, 0.85);
    // the seal answers as the tip slips free: a small tilt and lift, settling back
    tl.to(seal, { rotation: -2, y: -0.3, svgOrigin: "60 80", duration: 0.12, ease: E.out }, 0.83);
    tl.to(seal, { rotation: 0, y: 0, svgOrigin: "60 80", duration: 0.6, ease: E.out }, 0.95);
    // the letter is in the envelope all along, its top edge just under the envelope's: it shows through the opening as the flap
    // turns (owner, 2026-12-17), then is drawn up partway, starting while the flap is landing (about 80% open), eased out
    tl.fromTo(letter, { y: 27.5 }, { y: 0, duration: 0.8, ease: LETTER_EASE }, 1.5);
    // "Welcome" is written with a pen (owner, 2026-12-17): a wide stroke along each letter's centre line, in writing order, uncovers
    // the script (its thick and thin parts stay the font's). The W first, a pen lift (0.15 s), then "elcome" in one joined line
    // whose speed swells and settles like a hand's. Then the rule grows from its diamond.
    const lens = pens.map((p) => p.getTotalLength());
    // the gap is longer than the line and the start offset sits inside it, so an unwritten line shows no round pen tip
    pens.forEach((p, i) => p.setAttribute("stroke-dasharray", ff(lens[i]) + " " + ff(lens[i] + 20)));
    const hide = (i) => lens[i] + 10;
    tl.fromTo(pens[0], { attr: { "stroke-dashoffset": hide(0) } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.5, ease: "sine.inOut" }, 1.95);
    const run = gsap.timeline({ paused: true });
    const runLen = lens.slice(1).reduce((a, b) => a + b, 0);
    let pos = 0;
    pens.slice(1).forEach((p, i) => {
      const d = lens[i + 1] / runLen;
      run.fromTo(p, { attr: { "stroke-dashoffset": hide(i + 1) } }, { attr: { "stroke-dashoffset": 0 }, duration: d, ease: "none" }, pos);
      pos += d;
    });
    tl.fromTo(run, { progress: 0 }, { progress: 1, duration: 0.95, ease: "sine.inOut" }, 2.6);
    tl.fromTo(gem, { scale: 0, svgOrigin: "60 60" }, { scale: 1, svgOrigin: "60 60", duration: 0.25, ease: E.out }, 3.5);
    tl.fromTo(rule, { scaleX: 0, svgOrigin: "60 60" }, { scaleX: 1, svgOrigin: "60 60", duration: 0.35, ease: E.out }, 3.54);
    // the stars come in last, as one small burst once the letter is written (so they never pull the eye from the flap or the
    // pen), 0.07 s apart from the centre outwards, each drifting a little outwards as it grows
    const all = [stars[0], dots[0], stars[1], dots[1], stars[2], dots[2]];
    const centres = [[104, 20], [30, 14], [14, 31.5], [92, 9], [110, 44], [8, 48]]; // each one's centre, in the order of all
    all.forEach((s, i) => {
      const dx = centres[i][0] - 60, dy = centres[i][1] - 50, k = 1.5 / Math.hypot(dx, dy);
      tl.fromTo(s, { autoAlpha: 0, scale: 0.4, x: -dx * k, y: -dy * k, transformOrigin: "50% 50%" },
        { autoAlpha: 1, scale: 1, x: 0, y: 0, transformOrigin: "50% 50%", duration: 0.45, ease: E.out }, 3.57 + 0.07 * i);
    });
    gsap.set(glint, { x: -14 });

    // ---- loop (4.5 → 12.5 s), ends where it starts: calm, so the picture mostly rests ----
    tl.addLabel("loop", L);
    // the letter floats up a little and back, twice
    [0, 4].forEach((o) => {
      tl.to(letter, { y: -1.6, duration: 2, ease: E.io }, L + o);
      tl.to(letter, { y: 0, duration: 2, ease: E.io }, L + o + 2);
    });
    // one fine glint (two thin bands) crosses the wax once per loop
    tl.fromTo(glint, { x: -14 }, { x: 18, duration: 0.6, ease: GLINT_EASE }, L + 1.5);
    tl.set(glint, { x: -14 }, L + 2.2);
    // two sparkles dim and come back, each once, far apart
    [[0, 3.2], [1, 6.4]].forEach(([i, o]) => {
      tl.to(stars[i], { scale: 0.8, autoAlpha: 0.7, transformOrigin: "50% 50%", duration: 0.7, ease: E.io }, L + o);
      tl.to(stars[i], { scale: 1, autoAlpha: 1, transformOrigin: "50% 50%", duration: 0.7, ease: E.io }, L + o + 0.7);
    });
    tl.set({}, {}, END); // timeline length
    tl.progress(1).progress(0); // initialise every tween now, so the first loop has no set-up hitches
    redraw();
  }, svg);
  const player = gsap.timeline({ paused: true });
  // Only tick while the animation is wanted AND on screen: off-screen instances cost nothing.
  let wanted = false, onScreen = true, held = false, ended = false, introLen = 0;
  // held and past the intro: wait on the loop's first frame
  const sync = () => (wanted && onScreen && !(held && ended) ? player.play() : player.pause());
  const introEnd = () => {
    if (ended) return;
    ended = true;
    if (held) player.pause().seek(introLen);
    if (onIntroEnd) onIntroEnd();
  };
  const io = typeof IntersectionObserver === "function" &&
    new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync(); });
  if (io) io.observe(svg);
  const api = {
    svg,
    timeline: tl, // the raw animation: seek/scrub it with tl.seek(frame * F)
    player, // the playback sequence built below
    play() { wanted = true; sync(); },
    pause() { wanted = false; player.pause(); },
    seekFrame(frame) { api.pause(); tl.seek(frame * F); },
    hold(on) { held = !!on; if (held && ended) player.pause().seek(introLen); sync(); },
    finishIntro() { player.seek(introLen); introEnd(); sync(); },
    destroy() { if (io) io.disconnect(); mm.revert(); player.kill(); ctx.revert(); svg.remove(); },
  };
  // intro plays once, then "loop" → end repeats seamlessly
  const intro = tl.tweenFromTo(0, "loop", { onComplete: introEnd });
  introLen = intro.duration();
  player.add(intro).add(tl.tweenFromTo("loop", tl.duration(), { repeat: -1 }));
  if (from === "loop") { ended = true; player.seek(introLen); } // resting already: no intro, no onIntroEnd
  // Respect prefers-reduced-motion: show the finished still instead of playing
  const mm = gsap.matchMedia();
  mm.add({ reduce: "(prefers-reduced-motion: reduce)", motion: "(prefers-reduced-motion: no-preference)" }, (c) => {
    if (c.conditions.reduce) api.seekFrame(MARKERS.loop);
    else if (autoplay) api.play();
  });
  return api;
}
