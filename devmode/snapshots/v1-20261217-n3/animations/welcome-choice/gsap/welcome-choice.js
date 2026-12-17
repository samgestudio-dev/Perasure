// welcome-choice.js — PeraSure "Welcome" envelope, animated in GSAP (owner, 2026-12-17).
// The picture on top of the product choice after sign-up, which is also the welcome page: a navy envelope, crisp corners, one
// navy all over, folded like a real envelope seen from the back (top flap hinged on the top edge; side flaps and the bottom
// flap folded over the front, meeting under the seal); one dark-gold line on the bottom flap's edges; a cream landscape letter
// with a thin gold frame, "Welcome" in a serif italic and a small gold rule with a diamond; a bright gold wax seal with the
// PeraSure mark pressed in (a darker edge up-left and a lighter edge down-right of every shape read as a dent; no shadow).
// Flat: no SVG filters or gradients. Source still: ../welcome-choice.svg (the resting frame; preview.png is drawn from it).
// The seal is on the envelope the whole time, holding the closed flap's tip under its wax (owner, 2026-12-17: a real envelope,
// physically right). Intro: the envelope drops in closed; the flap is pulled up — its top edge stays on the hinge, its tip
// stays pressed under the wax and slides up, so the paper buckles out towards us; once the tip is clear of the seal, the paper
// springs flat and the flap turns open on its hinge (ease in-out) showing the letter inside, which then slides up partway; "Welcome" is written in from
// the left, the rule grows, the stars come in one by one. Loop: the letter floats, a glint crosses the seal, the stars twinkle.
// The flap is real paper, drawn each frame by flapRenderer below: a 3D sheet (a buckle, a turn on the hinge), seen through a
// camera in front, lit from above.
// Same module format as the other GSAP animations: create…(container, { autoplay }) →
// { svg, timeline, player, play, pause, seekFrame, destroy }. Needs gsap 3.13+.
// The serif is the system's for now (Didot on Apple devices, then Georgia); the final outlines an OFL serif into paths.
import { gsap } from "gsap";

export const FPS = 60;
export const FRAMES = 432;
export const MARKERS = {"intro":0,"loop":192}; // frame numbers: intro plays once, loop → end repeats
const F = 1 / FPS;
const L = MARKERS.loop * F; // loop start, seconds (3.2)
const END = FRAMES * F;     // 7.2: a 4 s loop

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
const WAX_TOP = 70.19;                       // the seal's top edge on the centre line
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
    // little light gets into the opening while the flap is over it: the letter there is in shadow, lit as the flap turns away
    gloom.setAttribute("opacity", ff(0.8 * Math.max(0, Math.cos(theta))));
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
    edge.style.display = isFront ? "" : "none";
    if (isFront) edge.setAttribute("d", "M" + pt.map((p) => ff(p.l) + " " + ff(p.y)).join("L") + "L" + pt.slice().reverse().map((p) => ff(p.r) + " " + ff(p.y)).join("L"));
  };
}

const MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%" style="display:block;overflow:visible"><defs><g id="__P__mark" transform="scale(0.36) translate(-30 -38)"><path d="M28.3487 40.1774C28.2278 40.0892 28.1159 39.9986 28.0053 39.902C26.0432 38.1257 25.8442 35.4022 26.2111 33.2219C26.2348 33.1049 26.2617 32.9882 26.2921 32.8858C26.3941 32.4072 26.2935 31.9477 25.9543 31.6083C25.6184 31.2688 25.0716 31.0773 24.4922 31.0758C23.9129 31.0744 23.3651 31.2632 23.0276 31.6009C22.6866 31.9387 22.5837 32.3976 22.6834 32.8767C22.713 33.057 22.7485 33.2365 22.7878 33.4065C23.5109 36.3266 25.2447 39.1789 27.917 40.0594C28.0615 40.106 28.2029 40.144 28.3487 40.1774Z"/><path d="M26.3268 32.5728C26.3244 32.6755 26.3142 32.7807 26.2917 32.8863C26.2614 32.9886 26.2353 33.1054 26.2116 33.2222C25.8448 35.4025 26.0435 38.1257 28.0055 39.9019C28.116 39.9984 28.2276 40.0892 28.3483 40.1773C28.2027 40.1439 28.061 40.1057 27.9167 40.0591C27.1845 39.8178 26.523 39.4284 25.9333 38.9302C25.1815 37.0878 25.4802 35.0002 26.0788 33.3238C26.1227 33.2129 26.1696 33.1028 26.2174 33.0074C26.276 32.8633 26.3109 32.7173 26.3268 32.5728ZM22.6667 32.3648C22.6647 32.5139 22.6669 32.6635 22.6725 32.8082C22.6433 32.6347 22.6411 32.4653 22.6676 32.3033C22.6675 32.3237 22.6661 32.3442 22.6667 32.3648Z"/><path d="M27.8292 38.0742C27.8123 37.9255 27.8032 37.7816 27.7995 37.6348C27.7792 34.9873 29.6488 32.998 31.5015 31.7932C31.6037 31.7315 31.7077 31.6724 31.8037 31.6255C32.2249 31.3769 32.495 30.9919 32.5153 30.5123C32.5379 30.0351 32.3089 29.5026 31.918 29.0747C31.527 28.6468 31.0175 28.371 30.5405 28.3508C30.0614 28.3281 29.654 28.5628 29.3688 28.9603C29.2562 29.1041 29.1481 29.2517 29.0496 29.3957C27.3898 31.9042 26.4639 35.1115 27.6238 37.6763C27.6873 37.8142 27.7551 37.9441 27.8292 38.0742Z"/><path d="M31.5014 31.7931C29.6487 32.9979 27.779 34.9874 27.7993 37.6349C27.803 37.7817 27.8126 37.9256 27.8295 38.0743C27.7555 37.9443 27.6869 37.8139 27.6235 37.6759C27.3542 37.0803 27.1984 36.4499 27.1371 35.8019C27.9017 33.9108 29.6382 32.6248 31.2875 31.8624C31.3818 31.8227 31.4775 31.7865 31.5668 31.756C31.5453 31.7686 31.5229 31.7801 31.5014 31.7931ZM32.351 29.7335C32.4665 29.993 32.5269 30.2596 32.5151 30.5118C32.5071 30.6999 32.4591 30.873 32.3803 31.0294C32.4209 30.939 32.4537 30.8434 32.4731 30.7404C32.5334 30.428 32.4851 30.0759 32.351 29.7335ZM29.9418 28.4698C29.8129 28.5438 29.6919 28.6392 29.5815 28.754C29.5026 28.8295 29.4249 28.9063 29.35 28.9835C29.3561 28.9757 29.3625 28.9679 29.3686 28.9601C29.5252 28.7417 29.7198 28.5743 29.9418 28.4698Z"/><path d="M29.0254 36.2684C29.1234 36.1553 29.2231 36.0513 29.3286 35.9492C31.2632 34.1431 33.9921 34.1748 36.1323 34.7248C36.2468 34.7584 36.3607 34.795 36.4601 34.8339C36.9281 34.9761 37.3942 34.9146 37.7608 34.6051C38.1272 34.2989 38.3642 33.7699 38.4146 33.1924C38.465 32.6148 38.3233 32.0527 38.0154 31.6876C37.7079 31.3192 37.2596 31.1778 36.7741 31.2367C36.5921 31.251 36.4103 31.2712 36.2377 31.296C33.2688 31.7702 30.282 33.2579 29.1793 35.8479C29.1207 35.988 29.071 36.1258 29.0254 36.2684Z"/><path d="M30.6368 33.8059C32.5033 33.3213 34.4814 33.8329 36.0421 34.5852C36.1477 34.6406 36.252 34.6994 36.3419 34.7571C36.4329 34.806 36.5265 34.8438 36.6202 34.8743C36.567 34.8634 36.5134 34.8504 36.46 34.8342C36.3606 34.7953 36.2464 34.7584 36.1319 34.7249C33.9918 34.175 31.2627 34.1434 29.3282 35.9495C29.2228 36.0515 29.1234 36.1559 29.0255 36.2688C29.071 36.1263 29.1212 35.988 29.1797 35.8479C29.5118 35.068 30.0149 34.3883 30.6368 33.8059ZM36.7745 31.2366C37.0203 31.2068 37.2565 31.2286 37.4698 31.3049C37.4322 31.2996 37.3942 31.2942 37.3555 31.2913C37.1745 31.2696 36.9924 31.254 36.8184 31.2444C36.7838 31.243 36.7486 31.2426 36.7139 31.2415C36.734 31.2397 36.7544 31.2382 36.7745 31.2366Z"/><path d="M32.22 36.5568C33.1615 36.5568 34.5806 36.7132 34.5843 36.7136C36.3314 36.9953 37.4722 37.799 37.4722 39.6179C37.4722 41.4221 36.0889 43.366 33.434 43.5724L30.4697 43.8561L29.4549 47.1944C29.4285 47.2813 29.3484 47.3407 29.2576 47.3407H27.2448C27.1095 47.3407 27.0109 47.2125 27.0455 47.0816L28.482 41.5348C28.5332 41.5519 28.5875 41.5609 28.6415 41.5615C31.0415 41.5887 32.495 41.4626 33.3963 41.2772C33.852 41.1835 34.1551 41.0777 34.3437 40.9749C34.438 40.9235 34.5099 40.8743 34.5523 40.8255C34.5562 40.821 34.5652 40.8126 34.5652 40.8126C34.9139 40.5128 35.0241 40.0735 35.0241 39.838C35.0241 39.2952 34.7895 38.8698 34.1592 38.8698L31.7276 38.8191C31.6312 38.8171 31.5463 38.8821 31.5232 38.9757L31.2293 40.1629C31.2103 40.2396 31.1493 40.2989 31.0719 40.3142C30.7727 40.3734 30.4629 40.4181 30.1858 40.4257C29.7166 40.4386 29.2658 40.3837 28.9231 40.3225C28.8761 40.3141 28.8468 40.2658 28.859 40.2196L29.7712 36.768C29.7943 36.6807 29.8708 36.6187 29.961 36.615C30.3594 36.5987 31.4602 36.5568 32.22 36.5568Z"/><path d="M22.2037 38.5254C22.6584 38.5102 23.075 38.7035 23.3778 39.0453C23.4901 39.1901 23.6494 39.3497 23.8316 39.5023C25.8285 41.0389 28.5547 41.607 31.4427 41.5131C31.4431 41.516 31.4435 41.5189 31.4439 41.5218C31.5514 42.2755 33.6675 42.6075 36.3163 42.3334C32.0705 44.1845 27.2921 44.6928 22.0538 42.2332C21.712 42.0436 21.3753 41.8291 21.0329 41.5484C20.6724 41.2681 20.4527 40.8651 20.4385 40.41C20.4233 39.9559 20.6147 39.4867 20.9544 39.124C21.2942 38.7613 21.7498 38.5396 22.2037 38.5254Z"/></g><clipPath id="__P__pocket"><rect x="0" y="-20" width="120" height="122"/></clipPath><clipPath id="__P__ink"><rect data-n="ink" x="33" y="40" width="54" height="17"/></clipPath><clipPath id="__P__wax"><path d="M69.71 80.00 L70.08 80.88 L70.01 81.76 L69.47 82.54 L68.75 83.18 L68.19 83.82 L67.93 84.58 L67.78 85.44 L67.43 86.23 L66.77 86.77 L65.93 87.07 L65.15 87.35 L64.55 87.88 L64.04 88.66 L63.43 89.42 L62.63 89.83 L61.72 89.75 L60.82 89.42 L60.00 89.19 L59.19 89.24 L58.34 89.43 L57.47 89.43 L56.71 89.03 L56.11 88.35 L55.56 87.70 L54.87 87.32 L53.98 87.18 L53.02 86.98 L52.27 86.49 L51.88 85.69 L51.75 84.76 L51.59 83.92 L51.19 83.21 L50.64 82.51 L50.26 81.72 L50.30 80.85 L50.71 80.00 L51.15 79.23 L51.30 78.47 L51.11 77.62 L50.89 76.68 L50.97 75.79 L51.48 75.08 L52.21 74.55 L52.88 74.02 L53.33 73.33 L53.72 72.51 L54.25 71.79 L55.05 71.43 L56.01 71.44 L56.93 71.57 L57.72 71.47 L58.42 71.04 L59.17 70.49 L60.00 70.19 L60.85 70.31 L61.64 70.72 L62.39 71.08 L63.21 71.18 L64.14 71.13 L65.06 71.24 L65.77 71.76 L66.19 72.62 L66.45 73.55 L66.82 74.28 L67.44 74.79 L68.21 75.26 L68.81 75.89 L69.04 76.71 L68.99 77.59 L68.97 78.42 L69.23 79.19 Z"/></clipPath></defs><g data-n="stars"><path data-n="star" d="M12 28q0 5.5 5.5 5.5q-5.5 0-5.5 5.5q0-5.5-5.5-5.5q5.5 0 5.5-5.5z" fill="#E0B25A"/><path data-n="star" d="M106 12q0 4 4 4q-4 0-4 4q0-4-4-4q4 0 4-4z" fill="#8FB8A8"/><path data-n="star" d="M10 86q0 3.5 3.5 3.5q-3.5 0-3.5 3.5q0-3.5-3.5-3.5q3.5 0 3.5-3.5z" fill="#8FB8A8"/><path data-n="star" d="M111 68q0 3 3 3q-3 0-3 3q0-3-3-3q3 0 3-3z" fill="#E0B25A"/><circle data-n="dot" cx="34" cy="12" r="1.6" fill="#B2B3BE"/><circle data-n="dot" cx="98" cy="30" r="1.6" fill="#E0B25A"/><circle data-n="dot" cx="10" cy="56" r="1.4" fill="#B2B3BE"/><circle data-n="dot" cx="80" cy="6" r="1.4" fill="#8FB8A8"/><circle data-n="dot" cx="106" cy="104" r="1.6" fill="#B2B3BE"/></g><g data-n="drop"><g data-n="env"><g data-n="flapBack"><path d="M18 58 L59 41.7 Q60 41.2 61 41.7 L102 58 Z" fill="#1F1F42"/></g><rect x="18" y="58" width="84" height="44" rx="1.5" fill="#1F1F42"/><g clip-path="url(#__P__pocket)"><g data-n="letter"><rect x="27" y="31" width="66" height="44" rx="1" fill="#F6EFE3"/><rect data-n="frame" x="30" y="34" width="60" height="38" rx="2" fill="none" stroke="#C9A35A" stroke-opacity="0.6" stroke-width="0.7"/><text clip-path="url(#__P__ink)" x="60" y="54" text-anchor="middle" fill="#1F1F42" font-family="Didot, 'Bodoni 72', 'Playfair Display', Georgia, serif" font-style="italic" font-size="13">Welcome</text><path data-n="rule" d="M48 60 H57 M63 60 H72" stroke="#C9A35A" stroke-width="0.5" stroke-linecap="round"/><path data-n="gem" d="M60 58.5 L61.5 60 L60 61.5 L58.5 60 Z" fill="#C9A35A"/></g></g><path data-n="shade" d="M18 58 L60 74.5 L102 58 Z" fill="#000128" opacity="0"/><path d="M18 58 L60 74.5 L60 80 L18 100.5 Z" fill="#1F1F42"/><path d="M102 58 L60 74.5 L60 80 L102 100.5 Z" fill="#1F1F42"/><path d="M18 100.5 Q18 102 19.5 102 H100.5 Q102 102 102 100.5 L60 76 Z" fill="#1F1F42"/><path d="M18.6 101.4 L60 76 L101.4 101.4" fill="none" stroke="#6B5530" stroke-width="0.7" stroke-linejoin="round"/><path d="M18.6 58.25 L60 74.5 L101.4 58.25" fill="none" stroke="#6B5530" stroke-width="0.7" stroke-linejoin="round"/><g data-n="flapFront"></g></g><g data-n="seal"><path d="M69.71 80.00 L70.08 80.88 L70.01 81.76 L69.47 82.54 L68.75 83.18 L68.19 83.82 L67.93 84.58 L67.78 85.44 L67.43 86.23 L66.77 86.77 L65.93 87.07 L65.15 87.35 L64.55 87.88 L64.04 88.66 L63.43 89.42 L62.63 89.83 L61.72 89.75 L60.82 89.42 L60.00 89.19 L59.19 89.24 L58.34 89.43 L57.47 89.43 L56.71 89.03 L56.11 88.35 L55.56 87.70 L54.87 87.32 L53.98 87.18 L53.02 86.98 L52.27 86.49 L51.88 85.69 L51.75 84.76 L51.59 83.92 L51.19 83.21 L50.64 82.51 L50.26 81.72 L50.30 80.85 L50.71 80.00 L51.15 79.23 L51.30 78.47 L51.11 77.62 L50.89 76.68 L50.97 75.79 L51.48 75.08 L52.21 74.55 L52.88 74.02 L53.33 73.33 L53.72 72.51 L54.25 71.79 L55.05 71.43 L56.01 71.44 L56.93 71.57 L57.72 71.47 L58.42 71.04 L59.17 70.49 L60.00 70.19 L60.85 70.31 L61.64 70.72 L62.39 71.08 L63.21 71.18 L64.14 71.13 L65.06 71.24 L65.77 71.76 L66.19 72.62 L66.45 73.55 L66.82 74.28 L67.44 74.79 L68.21 75.26 L68.81 75.89 L69.04 76.71 L68.99 77.59 L68.97 78.42 L69.23 79.19 Z" fill="#F5BC2F"/><circle cx="60" cy="80" r="7" fill="#EBAE24"/><g data-n="press"><circle cx="60.35" cy="80.35" r="7" fill="none" stroke="#FFE28E" stroke-width="0.6"/><circle cx="59.65" cy="79.65" r="7" fill="none" stroke="#B67F12" stroke-width="0.6"/><use href="#__P__mark" fill="#A8720C" transform="translate(59.65 79.65)"/><use href="#__P__mark" fill="#FFE7A0" transform="translate(60.35 80.35)"/><use href="#__P__mark" fill="#E3A41C" transform="translate(60 80)"/></g><g clip-path="url(#__P__wax)"><path data-n="glint" d="M56 68 L60 68 L54 92 L50 92 Z" fill="#FFFFFF" opacity="0.45"/></g></g></g></svg>`;

let count = 0;
/**
 * @param {Element} container
 * @param {{ autoplay?: boolean }} [options]
 */
export function createWelcomeChoice(container, { autoplay = true } = {}) {
  const prefix = "welcome-choice-" + ++count + "-";
  container.insertAdjacentHTML("beforeend", MARKUP.replaceAll("__P__", prefix));
  const svg = container.lastElementChild;
  let tl;
  const ctx = gsap.context(() => {
    const q = gsap.utils.selector(svg);
    const $ = (id) => q(`[data-n="${id}"]`);
    tl = gsap.timeline({ paused: true });
    const drop = $("drop"), letter = $("letter"), ink = $("ink");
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

    // ---- intro (0 → 3.2 s) ----
    // the envelope drops in, closed and sealed: the flap's tip lies under the wax
    tl.fromTo(drop, { y: -16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: E.out }, 0);
    // the flap is pulled up: its top edge stays on the hinge, its tip stays under the wax and slides up, the paper buckles out
    tl.fromTo(paper, { bend: 0 }, { bend: 1, duration: 0.55, ease: E.io }, 0.6);
    // the tip is clear of the seal: the paper springs flat as the flap turns open on its hinge (ease in-out)
    tl.fromTo(paper, { theta: 0 }, { theta: Math.PI, duration: 0.75, ease: E.io }, 1.15);
    tl.to(paper, { bend: 0, duration: 0.4, ease: E.out }, 1.15);
    // the letter is in the envelope all along, its top edge just under the envelope's: it shows through the opening as the flap
    // turns (owner, 2026-12-17), then slides up partway
    tl.fromTo(letter, { y: 27.5 }, { y: 0, duration: 0.6, ease: E.io }, 1.9);
    // "Welcome" is written in from the left, then the rule grows from its diamond
    tl.fromTo(ink, { attr: { width: 0 } }, { attr: { width: 54 }, duration: 0.6, ease: E.io }, 2.35);
    tl.fromTo(gem, { scale: 0, svgOrigin: "60 60" }, { scale: 1, svgOrigin: "60 60", duration: 0.25, ease: E.out }, 2.78);
    tl.fromTo(rule, { scaleX: 0, svgOrigin: "60 60" }, { scaleX: 1, svgOrigin: "60 60", duration: 0.35, ease: E.out }, 2.82);
    // the stars come in one by one, at uneven gaps
    const all = [stars[0], dots[1], stars[3], dots[0], stars[1], dots[4], stars[2], dots[2], dots[3]];
    const at = [0.6, 0.8, 0.95, 1.2, 1.4, 1.62, 1.85, 2.1, 2.35];
    all.forEach((s, i) => tl.fromTo(s, { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" },
      { autoAlpha: 1, scale: 1, transformOrigin: "50% 50%", duration: 0.4, ease: E.out }, at[i]));
    gsap.set(glint, { x: -14 });

    // ---- loop (3.2 → 7.2 s), ends where it starts ----
    tl.addLabel("loop", L);
    // the letter floats up a little and back
    tl.to(letter, { y: -1.6, duration: 2, ease: E.io }, L);
    tl.to(letter, { y: 0, duration: 2, ease: E.io }, L + 2);
    // a glint crosses the seal once per loop
    tl.fromTo(glint, { x: -14 }, { x: 18, duration: 0.8, ease: E.io }, L + 0.7);
    tl.set(glint, { x: -14 }, L + 1.6);
    // the four sparkles twinkle, each on its own beat
    [[0, 0.2], [3, 1.1], [1, 1.9], [2, 2.7]].forEach(([i, o]) => {
      tl.to(stars[i], { scale: 0.55, autoAlpha: 0.55, transformOrigin: "50% 50%", duration: 0.6, ease: E.io }, L + o);
      tl.to(stars[i], { scale: 1, autoAlpha: 1, transformOrigin: "50% 50%", duration: 0.6, ease: E.io }, L + o + 0.6);
    });
    tl.set({}, {}, END); // timeline length
    tl.progress(1).progress(0); // initialise every tween now, so the first loop has no set-up hitches
    redraw();
  }, svg);
  const player = gsap.timeline({ paused: true });
  // Only tick while the animation is wanted AND on screen: off-screen instances cost nothing.
  let wanted = false, onScreen = true;
  const sync = () => (wanted && onScreen ? player.play() : player.pause());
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
    destroy() { if (io) io.disconnect(); mm.revert(); player.kill(); ctx.revert(); svg.remove(); },
  };
  // intro plays once, then "loop" → end repeats seamlessly
  player.add(tl.tweenFromTo(0, "loop")).add(tl.tweenFromTo("loop", tl.duration(), { repeat: -1 }));
  // Respect prefers-reduced-motion: show the finished still instead of playing
  const mm = gsap.matchMedia();
  mm.add({ reduce: "(prefers-reduced-motion: reduce)", motion: "(prefers-reduced-motion: no-preference)" }, (c) => {
    if (c.conditions.reduce) api.seekFrame(MARKERS.loop);
    else if (autoplay) api.play();
  });
  return api;
}
