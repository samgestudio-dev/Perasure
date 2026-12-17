// coupon-amount.js — PeraSure coupon icon "Amount discount", animated in GSAP.
// Art: Figma file 5nVoWWFTfqPDWrABYG6BsW, node 1:69. The ticket is Figma's SVG as drawn. The badge is drawn as a
// real object by the small renderer below: Figma's down-right drop shadow is read as the badge's thickness, its inner
// shadow as a recess, the glyph's shadow as the glyph's height — and one light, placed where the badge's shadow on the
// ticket says it is (to the right, a little above), shades every surface and throws every shadow. No SVG filters.
// Hand-made in the same module format as the lottie2gsap modules (no Lottie source): inline SVG + one GSAP
// timeline, create…(container, { autoplay }) → { svg, timeline, player, play, pause, seekFrame, destroy }.
// Needs gsap 3.13+.
import { gsap } from "gsap";

export const FPS = 60;
export const FRAMES = 210;
export const MARKERS = {"intro":0,"loop":66}; // frame numbers: intro plays once, loop → end repeats
const F = 1 / FPS;
const L = MARKERS.loop * F; // loop start, seconds
const END = FRAMES * F;

// The repo's two curves (the Lottie animations use the same pair) plus an ease-in for exits.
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
const E = {
  out: cubicBezier(0.22, 1, 0.36, 1),   // entrances, landings
  io: cubicBezier(0.37, 0, 0.63, 1),    // settles, floats
  in: cubicBezier(0.55, 0, 0.85, 0.35), // exits
};

// ---- the scene ----
const K = 0.34859;                // view slant: depth z shows at (x − K·z, y − K·z)
const LIGHT_DIR = [1.3931, -0.0733, 1];    // towards the light (right, a touch above, in front)
const SHADOW = "#1F9158", GREEN = "#58E09A"; // Figma's badge green and its shadow green
const WHITE_DARK = "#5AA592"; // the ₱'s top when the face is away from the light
const BADGE_X = 62.336, BADGE_Y = 55.556, THICK = 3.4; // badge centre (Figma) and thickness
const BADGE = BADGE_X + " " + BADGE_Y;
const SPEC = {"body":{"c":[[-17.778,-0.0,-17.757,-0.861,-17.696,-1.712,-17.596,-2.551,-17.457,-3.378,-17.281,-4.192,-17.068,-4.991,-16.819,-5.775,-16.535,-6.542,-16.218,-7.293,-15.867,-8.026,-15.485,-8.739,-15.072,-9.433,-14.628,-10.106,-14.155,-10.757,-13.654,-11.386,-13.126,-11.99,-12.571,-12.571,-11.99,-13.126,-11.386,-13.654,-10.757,-14.155,-10.106,-14.628,-9.433,-15.072,-8.739,-15.485,-8.026,-15.867,-7.293,-16.218,-6.542,-16.535,-5.775,-16.819,-4.991,-17.068,-4.192,-17.281,-3.378,-17.457,-2.551,-17.596,-1.712,-17.696,-0.861,-17.757,0.0,-17.778,0.861,-17.757,1.712,-17.696,2.551,-17.596,3.378,-17.457,4.192,-17.281,4.991,-17.068,5.775,-16.819,6.542,-16.535,7.293,-16.218,8.026,-15.867,8.739,-15.485,9.433,-15.072,10.106,-14.628,10.757,-14.155,11.386,-13.654,11.99,-13.126,12.571,-12.571,13.126,-11.99,13.654,-11.386,14.155,-10.757,14.628,-10.106,15.072,-9.433,15.485,-8.739,15.867,-8.026,16.218,-7.293,16.535,-6.542,16.819,-5.775,17.068,-4.991,17.281,-4.192,17.457,-3.378,17.596,-2.551,17.696,-1.712,17.757,-0.861,17.778,-0.0,17.757,0.861,17.696,1.712,17.596,2.551,17.457,3.378,17.281,4.192,17.068,4.991,16.819,5.775,16.535,6.542,16.218,7.293,15.867,8.026,15.485,8.739,15.072,9.433,14.628,10.106,14.155,10.757,13.654,11.386,13.126,11.99,12.571,12.571,11.99,13.126,11.386,13.654,10.757,14.155,10.106,14.628,9.433,15.072,8.739,15.485,8.026,15.867,7.293,16.218,6.542,16.535,5.775,16.819,4.991,17.068,4.192,17.281,3.378,17.457,2.551,17.596,1.712,17.696,0.861,17.757,0.0,17.778,-0.861,17.757,-1.712,17.696,-2.551,17.596,-3.378,17.457,-4.192,17.281,-4.991,17.068,-5.775,16.819,-6.542,16.535,-7.293,16.218,-8.026,15.867,-8.739,15.485,-9.433,15.072,-10.106,14.628,-10.757,14.155,-11.386,13.654,-11.99,13.126,-12.571,12.571,-13.126,11.99,-13.654,11.386,-14.155,10.757,-14.628,10.106,-15.072,9.433,-15.485,8.739,-15.867,8.026,-16.218,7.293,-16.535,6.542,-16.819,5.775,-17.068,4.991,-17.281,4.192,-17.457,3.378,-17.596,2.551,-17.696,1.712,-17.757,0.861]],"sgn":1,"T":3.4},"recess":{"c":[[-13.039,0.0,-13.022,-0.671,-12.971,-1.333,-12.888,-1.985,-12.774,-2.627,-12.628,-3.258,-12.453,-3.877,-12.248,-4.482,-12.014,-5.074,-11.753,-5.652,-11.465,-6.214,-11.151,-6.76,-10.812,-7.289,-10.449,-7.8,-10.062,-8.293,-9.652,-8.766,-9.22,-9.218,-8.767,-9.65,-8.294,-10.06,-7.802,-10.447,-7.291,-10.81,-6.762,-11.149,-6.216,-11.463,-5.654,-11.751,-5.076,-12.012,-4.484,-12.246,-3.879,-12.451,-3.26,-12.626,-2.629,-12.772,-1.987,-12.887,-1.335,-12.97,-0.673,-13.02,-0.002,-13.037,0.669,-13.02,1.331,-12.97,1.984,-12.887,2.626,-12.772,3.256,-12.626,3.875,-12.451,4.481,-12.246,5.073,-12.012,5.65,-11.751,6.213,-11.463,6.758,-11.149,7.287,-10.81,7.799,-10.447,8.291,-10.06,8.764,-9.65,9.217,-9.218,9.649,-8.766,10.058,-8.293,10.445,-7.8,10.809,-7.289,11.148,-6.76,11.462,-6.214,11.75,-5.652,12.011,-5.074,12.244,-4.482,12.449,-3.877,12.625,-3.258,12.77,-2.627,12.885,-1.985,12.968,-1.333,13.018,-0.671,13.035,0.0,13.018,0.671,12.968,1.333,12.885,1.986,12.77,2.628,12.625,3.258,12.449,3.877,12.244,4.483,12.011,5.075,11.75,5.652,11.462,6.214,11.148,6.76,10.809,7.289,10.445,7.8,10.058,8.293,9.649,8.766,9.217,9.219,8.764,9.65,8.291,10.06,7.799,10.447,7.287,10.811,6.758,11.15,6.213,11.464,5.65,11.752,5.073,12.013,4.481,12.246,3.875,12.451,3.256,12.627,2.626,12.772,1.984,12.887,1.331,12.97,0.669,13.02,-0.002,13.037,-0.673,13.02,-1.335,12.97,-1.987,12.887,-2.629,12.772,-3.26,12.627,-3.879,12.451,-4.484,12.246,-5.076,12.013,-5.654,11.752,-6.216,11.464,-6.762,11.15,-7.291,10.811,-7.802,10.447,-8.294,10.06,-8.767,9.65,-9.22,9.219,-9.652,8.766,-10.062,8.293,-10.449,7.8,-10.812,7.289,-11.151,6.76,-11.465,6.214,-11.753,5.652,-12.014,5.075,-12.248,4.483,-12.453,3.877,-12.628,3.258,-12.774,2.628,-12.888,1.986,-12.971,1.333,-13.022,0.671]],"sgn":1,"depth":1.201},"parts":[{"c":[[-2.942,8.292,-3.411,8.248,-3.804,8.116,-4.121,7.896,-4.339,7.578,-4.47,7.182,-4.514,6.709,-4.514,0.007,-5.619,0.007,-6.123,-0.057,-6.503,-0.249,-6.724,-0.581,-6.798,-1.017,-6.724,-1.448,-6.503,-1.762,-6.123,-1.971,-5.619,-2.041,-4.514,-2.041,-4.514,-3.623,-5.619,-3.623,-6.123,-3.687,-6.503,-3.879,-6.724,-4.211,-6.798,-4.647,-6.724,-5.078,-6.503,-5.392,-6.123,-5.601,-5.619,-5.671,-4.514,-5.671,-4.514,-6.812,-4.47,-7.254,-4.339,-7.618,-4.121,-7.905,-3.804,-8.125,-3.411,-8.257,-2.942,-8.301,-0.191,-8.301,0.28,-8.29,0.732,-8.256,1.167,-8.2,1.584,-8.121,1.984,-8.019,2.366,-7.895,2.73,-7.749,3.076,-7.58,3.452,-7.356,3.797,-7.094,4.111,-6.795,4.395,-6.458,4.647,-6.083,4.869,-5.671,6.245,-5.671,6.742,-5.601,7.105,-5.392,7.344,-5.078,7.424,-4.647,7.344,-4.211,7.105,-3.879,6.742,-3.687,6.245,-3.623,5.438,-3.623,5.472,-3.236,5.484,-2.832,5.469,-2.431,5.424,-2.041,6.245,-2.041,6.742,-1.971,7.105,-1.762,7.344,-1.448,7.424,-1.017,7.344,-0.581,7.105,-0.249,6.742,-0.057,6.245,0.007,4.824,0.007,4.608,0.414,4.36,0.785,4.08,1.121,3.769,1.421,3.426,1.686,3.052,1.915,2.7,2.084,2.333,2.231,1.951,2.355,1.553,2.456,1.14,2.535,0.712,2.592,0.269,2.625,-0.191,2.637,-1.37,2.637,-1.37,6.709,-1.413,7.182,-1.544,7.578,-1.763,7.896,-2.068,8.116,-2.461,8.248],[-1.37,0.123,0.055,0.123,0.632,0.083,1.136,-0.04,1.59,-0.249,1.971,-0.552,2.272,-0.953,2.487,-1.459,2.596,-1.87,2.662,-2.328,2.683,-2.832,2.663,-3.341,2.604,-3.798,2.504,-4.202,2.364,-4.554,2.121,-4.947,1.818,-5.258,1.455,-5.485,1.049,-5.653,0.582,-5.754,0.055,-5.788,-1.37,-5.788]],"sgn":1,"holes":[1],"pc":[0.313,-0.005]}],"gc":[0.313,-0.005],"glyphH":1.201,"cast":"#442339","castOff":[-5.223,2.109],"rim":0.67,"zt":-5.0};

// ---- relief: a small renderer for the badge as a real object, seen in this oblique view and lit by one light ----
// The view: a point at depth z (towards us = +z) shows at (x − K·z, y − K·z), so depth reads down-right, as in Figma.
// The light: one direction, set so the badge's shadow on the ticket lands where Figma draws it (left, a little down).
// Flat look: hard shadows and a few flat tones, never a gradient.
// Drawn each time the state changes: the body's sides (only those facing us, far ones first), the face, the recess
// (floor, the part of the floor the light reaches, the glyph's shadow on it, the walls we can see), the glyph's sides
// and top, and the whole badge's shadow on the ticket.
const NSV = "http://www.w3.org/2000/svg";
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const VIEW = unit([K, K, 1]);   // towards the viewer: moving along it leaves a point where it is on screen
const LIGHT = unit(LIGHT_DIR);  // towards the light
const F0 = LIGHT[2];            // light on a face looking straight at us
// Flat colours, no gradients: each surface takes one of a few tones by whether the light reaches it.
//   top    a face turned to the light (Figma's green / white)
//   side   a side turned to the light (the badge's edge is always the shadow colour: one colour, never split)
//   white  a glyph side turned squarely to the light
//   shadow a surface turned away from the light, or in another shape's shadow (Figma's shadow green)
// plus Figma's white rim on the lit lip of the recess: one side white, the other side shadow.
const TONES = {
  green: { top: GREEN, side: GREEN, shadow: SHADOW, topDark: SHADOW },
  edge: { side: SHADOW, shadow: SHADOW },   // the badge's edge: one shadow colour all round, never split
  wall: { side: GREEN, shadow: SHADOW },    // recess walls: a lit wall reads as the face, a wall in shade as shadow
  white: { top: "#FFFFFF", side: "#FFFFFF", shadow: SHADOW, topDark: WHITE_DARK }, // the ₱: white or shadow, nothing between
};
const tone = (m, role, isLit) => (isLit ? TONES[m][role] : role === "top" ? TONES[m].topDark : TONES[m].shadow);
const HIGHLIGHT = 1.32; // a side lit this much more than the face turns white (only sides facing the light squarely)
const sideTone = (m, t) => (t > HIGHLIGHT ? "#FFFFFF" : tone(m, "side", t > 0));
const lit = (n) => dot(n, LIGHT) / F0;
const scr = (p) => [p[0] - K * p[2], p[1] - K * p[2]];
const ff = (v) => Math.round(v * 100) / 100;
function polyD(pts) { // pts: [[x,y],…] on screen
  let d = "";
  for (let i = 0; i < pts.length; i++) d += (i ? "L" : "M") + ff(pts[i][0]) + " " + ff(pts[i][1]);
  return d + "Z";
}
function area(pts) { let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1]; return a; }
const unionD = (polys) => polys.map((p) => polyD(area(p) < 0 ? p.slice().reverse() : p)).join(""); // same winding: copies add up
// the area a shape sweeps between two positions (a and b: the same outline, point for point): both outlines plus the
// band each edge sweeps — exact, so the swept shadow's edge stays clean
function sweepD(a, b) {
  const polys = [];
  for (let k = 0; k < a.length; k++) {
    const p = a[k], q = b[k];
    polys.push(p, q);
    for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; polys.push([p[i], p[j], q[j], q[i]]); }
  }
  return unionD(polys.filter((x) => Math.abs(area(x)) > 1e-4));
}

// the part of polygon `sub` inside the convex polygon `clip` (Sutherland–Hodgman)
function clipConvex(sub, clip) {
  const sg = area(clip) > 0 ? 1 : -1;
  let out = sub;
  for (let i = 0; i < clip.length && out.length; i++) {
    const a = clip[i], b = clip[(i + 1) % clip.length], inp = out;
    const side = (p) => sg * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    out = [];
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
  }
  return out;
}
function pool(parent, seam) { // seam: also stroke each piece in its own colour, so neighbouring quads leave no hairline

  const els = [];
  let i = 0;
  return {
    begin() { i = 0; },
    put(d, fill) {
      let e = els[i];
      if (!e) { e = document.createElementNS(NSV, "path"); parent.appendChild(e); els.push(e); }
      e.setAttribute("d", d); e.setAttribute("fill", fill);
      if (seam) { e.setAttribute("stroke", fill); e.setAttribute("stroke-width", "0.15"); e.setAttribute("stroke-linejoin", "round"); }
      e.style.display = ""; i++;
    },
    end() { for (let j = i; j < els.length; j++) els[j].style.display = "none"; },
  };
}
// far-to-near pieces → one path per run of the same colour (fewer elements, no hairlines between neighbours)
function putRuns(p, list) {
  p.begin();
  for (let i = 0; i < list.length;) {
    let d = "", j = i;
    while (j < list.length && list[j].fill === list[i].fill) d += list[j++].d;
    p.put(d, list[i].fill);
    i = j;
  }
  p.end();
}
const el = (parent, tag, attrs = {}) => {
  const e = document.createElementNS(NSV, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
};

/** spec: { body: {c, sgn, T}, recess: {c, sgn, depth}, parts: [{c, sgn, pc}], gc, glyphH, cast, zt } — contours are flat
 *  [x0,y0,x1,y1,…] around the badge centre; sgn turns an edge into its outward normal. */
function createRelief(svg, host, castHost, spec, id) {
  const defs = svg.querySelector("defs") || el(svg, "defs");
  const openClip = el(el(defs, "clipPath", { id: id + "open" }), "path");
  const floorClip = el(el(defs, "clipPath", { id: id + "floor" }), "path");
  const sides = pool(el(host, "g"), true);
  const cap = el(host, "path");
  const rim = el(host, "path", { fill: "#FFFFFF" });
  const recess = el(host, "g", { "clip-path": `url(#${id}open)` });
  const floorBase = el(recess, "path");
  const onFloor = el(recess, "g", { "clip-path": `url(#${id}floor)` });
  const floorLit = el(onFloor, "path");
  const glyphShadow = el(onFloor, "path");
  const holeLit = el(onFloor, "path", { fill: GREEN });
  const inner = pool(el(recess, "g"), true);
  const tops = pool(el(recess, "g"));
  const cast = el(castHost, "path", { fill: spec.cast });
  const P = (c) => { const out = []; for (let i = 0; i < c.length; i += 2) out.push([c[i], c[i + 1]]); return out; };
  const body = spec.body.c.map(P), hole = spec.recess.c.map(P);
  const parts = spec.parts.map((p) => ({ c: p.c.map(P), sgn: p.sgn, pc: p.pc, holes: p.holes || [] }));
  const T = spec.body.T, DR = spec.recess.depth, H = spec.glyphH;

  // local (x, y) at height z along the frame's normal → 3D
  const at = (f, x, y, z) => [
    f.o[0] + x * f.u[0] + y * f.v[0] + z * f.n[0],
    f.o[1] + x * f.u[1] + y * f.v[1] + z * f.n[1],
    f.o[2] + x * f.u[2] + y * f.v[2] + z * f.n[2],
  ];
  const n3 = (f, nx, ny) => [nx * f.u[0] + ny * f.v[0], nx * f.u[1] + ny * f.v[1], nx * f.u[2] + ny * f.v[2]];
  const ring = (f, pts, z, dx = 0, dy = 0) => pts.map(([x, y]) => scr(at(f, x + dx, y + dy, z)));
  // the sides of a contour between heights z0 and z1, those facing us; sign −1 = walls of a hole (seen from inside)
  function walls(out, f, contours, sgn, z0, z1, pal, inward, white = true) {
    for (const pts of contours) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        let nx = sgn * (b[1] - a[1]), ny = -sgn * (b[0] - a[0]);
        const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        if (inward) { nx = -nx; ny = -ny; }
        const N = n3(f, nx, ny);
        if (dot(N, VIEW) <= 0) continue;
        const A0 = at(f, a[0], a[1], z0), B0 = at(f, b[0], b[1], z0), B1 = at(f, b[0], b[1], z1), A1 = at(f, a[0], a[1], z1);
        const key = dot([(A0[0] + B1[0]) / 2, (A0[1] + B1[1]) / 2, (A0[2] + B1[2]) / 2], VIEW);
        out.push({ key, d: polyD([scr(A0), scr(B0), scr(B1), scr(A1)]), fill: white ? sideTone(pal, lit(N)) : tone(pal, "side", lit(N) > 0) });
      }
    }
  }

  /** f: front-face frame { o, u, v, n } (o = badge centre on the front face); g: glyph { gs, parts: [{ s, dx, dy }] } */
  function render(f, g) {
    // body: its sides between the front face (0) and the back face (−T), then the face that looks at us
    const sideList = [];
    // (no white on the outer edge: against a white page it would read as a bite out of the badge)
    walls(sideList, f, body, spec.body.sgn, 0, -T, "edge", false, false);
    sideList.sort((a, b) => a.key - b.key);
    putRuns(sides, sideList);
    const front = dot(f.n, VIEW) > 0;
    // the face we see, in its own axes (the back face mirrored so its ₱ reads the right way round)
    const c = front ? f : { o: at(f, 0, 0, -T), u: f.u.map((x) => -x), v: f.v, n: f.n.map((x) => -x) };
    const tc = lit(c.n), faceLit = tc > 0;
    cap.setAttribute("d", body.map((p) => polyD(ring(c, p, 0))).join(""));
    cap.setAttribute("fill", tone("green", "top", faceLit));
    // Figma's white rim: one side of the recess's lip catches the light. A white copy of the opening, moved away from
    // the light, drawn under the recess: only its sliver outside the opening shows — white on the lit lip, opposite
    // the floor's shadow
    const lu = dot(LIGHT, c.u), lv = dot(LIGHT, c.v), ll = Math.hypot(lu, lv);
    if (faceLit && ll > 1e-3) {
      const wx = (-lu / ll) * spec.rim, wy = (-lv / ll) * spec.rim;
      rim.setAttribute("d", hole.map((p) => polyD(ring(c, p, 0, wx, wy))).join(""));
      rim.style.display = "";
    } else rim.style.display = "none";
    // recess: opening on the face, floor DR below it
    openClip.setAttribute("d", hole.map((p) => polyD(ring(c, p, 0))).join(""));
    floorClip.setAttribute("d", hole.map((p) => polyD(ring(c, p, -DR))).join(""));
    floorBase.setAttribute("d", hole.map((p) => polyD(ring(c, p, -DR))).join(""));
    floorBase.setAttribute("fill", SHADOW);
    const ln = dot(LIGHT, c.n);
    const gx = (x, y, q, p) => {
      // glyph part transform: part scale about its centre, glyph scale about the glyph centre, then a move
      const sx = p.pc[0] + q.s * (x - p.pc[0]), sy = p.pc[1] + q.s * (y - p.pc[1]);
      return [spec.gc[0] + g.gs * (sx - spec.gc[0]) + q.dx, spec.gc[1] + g.gs * (sy - spec.gc[1]) + q.dy];
    };
    const glyph = parts.map((p, i) => ({ sgn: p.sgn, holes: p.holes, c: p.c.map((pts) => pts.map(([x, y]) => gx(x, y, g.parts[i], p))) }))
      .filter((p, i) => g.parts[i].s * g.gs > 0.01);
    if (ln > 0.02) {
      // where the light reaches the floor: through the opening, so the opening moved along the light down to the floor
      const px = dot(LIGHT, c.u) / ln, py = dot(LIGHT, c.v) / ln;
      floorLit.setAttribute("d", hole.map((p) => polyD(ring(c, p, -DR, -px * DR, -py * DR))).join(""));
      floorLit.setAttribute("fill", GREEN);
      // the glyph's shadow on the floor: the glyph swept along the light from its foot to its top's shadow. A hole
      // (the ₱'s bowl, the % rings) stays lit where the light still gets in: the hole and the hole moved along the
      // light, overlapped — so only the strip by its lit-side wall is dark
      const foot = [], tip = [], lit = [];
      for (const p of glyph) p.c.forEach((pts, k) => {
        if (p.holes.includes(k)) {
          const moved = pts.map(([x, y]) => [x - px * H, y - py * H]);
          const both = clipConvex(pts, moved);
          if (both.length > 2) lit.push(ring(c, both, -DR));
        } else { foot.push(ring(c, pts, -DR)); tip.push(ring(c, pts, -DR, -px * H, -py * H)); }
      });
      glyphShadow.setAttribute("d", sweepD(foot, tip));
      glyphShadow.setAttribute("fill", SHADOW);
      holeLit.setAttribute("d", unionD(lit));
      floorLit.style.display = glyphShadow.style.display = holeLit.style.display = "";
    } else floorLit.style.display = glyphShadow.style.display = holeLit.style.display = "none";
    // the recess walls we can see and the glyph's sides, far ones first; then the glyph's top
    const list = [];
    walls(list, c, hole, spec.recess.sgn, 0, -DR, "wall", true, false);
    for (const p of glyph) walls(list, c, p.c, p.sgn, -DR, -DR + H, "white", false);
    list.sort((a, b) => a.key - b.key);
    putRuns(inner, list);
    tops.begin(); for (const p of glyph) tops.put(p.c.map((pts) => polyD(ring(c, pts, -DR + H))).join(""), tone("white", "top", faceLit)); tops.end();
    // the badge's shadow on the ticket: the badge's outline as we see it (front face swept to the back face), moved by
    // Figma's shadow offset — the same shape as the badge at every moment, so it narrows to a line with the coin
    const outline = (z) => body.map((pts) => pts.map(([x, y]) => { const q = scr(at(f, x, y, z)); return [q[0] + spec.castOff[0], q[1] + spec.castOff[1]]; }));
    cast.setAttribute("d", sweepD(outline(0), outline(-T)));
  }
  return render;
}

// State that redraws when GSAP changes it (in play, seek and scrub alike): setters mark it dirty, one redraw per batch.
function liveState(init, draw) {
  const v = { ...init }, o = {};
  let queued = false;
  const flush = () => { queued = false; draw(v); };
  for (const k in v) Object.defineProperty(o, k, {
    get: () => v[k],
    set: (x) => { if (v[k] === x) return; v[k] = x; if (!queued) { queued = true; queueMicrotask(flush); } },
  });
  draw(v);
  return o;
}

const MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible;transform:translate3d(0,0,0)"><defs><clipPath id="__P__ticket"><path d="M17.2661 21.3038C17.7164 23.4222 19.7983 24.7749 21.9168 24.3247C23.9689 23.8885 25.3026 21.9204 24.9748 19.8719L24.9375 19.6732L57.5431 12.7426C61.7801 11.842 65.9447 14.5474 66.8453 18.7844L72.5525 45.6347C73.4531 49.8717 70.7489 54.0371 66.5119 54.9377L33.9044 61.8686L33.9042 61.8676C33.4539 59.7493 31.372 58.3965 29.2536 58.8467C27.1352 59.297 25.7826 61.3798 26.2328 63.4982L26.2331 63.4992L16.6455 65.5371C12.4087 66.4376 8.24429 63.733 7.34349 59.4963L1.63607 32.645C0.735479 28.4081 3.43972 24.2427 7.67665 23.3421L17.2661 21.3038Z"/></clipPath></defs><g data-n="coupon"><path d="M17.2661 21.3038C17.7164 23.4222 19.7983 24.7749 21.9168 24.3247C23.9689 23.8885 25.3026 21.9204 24.9748 19.8719L24.9375 19.6732L57.5431 12.7426C61.7801 11.842 65.9447 14.5474 66.8453 18.7844L72.5525 45.6347C73.4531 49.8717 70.7489 54.0371 66.5119 54.9377L33.9044 61.8686L33.9042 61.8676C33.4539 59.7493 31.372 58.3965 29.2536 58.8467C27.1352 59.297 25.7826 61.3798 26.2328 63.4982L26.2331 63.4992L16.6455 65.5371C12.4087 66.4376 8.24429 63.733 7.34349 59.4963L1.63607 32.645C0.735479 28.4081 3.43972 24.2427 7.67665 23.3421L17.2661 21.3038Z" fill="#FFC7EC"/><g opacity="0.6"><circle data-n="dot" cx="22.8123" cy="28.5433" r="1.37255" fill="#FF96DD"/><circle data-n="dot" cx="23.9201" cy="33.7605" r="1.37255" fill="#FF96DD"/><circle data-n="dot" cx="25.0295" cy="38.9761" r="1.37255" fill="#FF96DD"/><circle data-n="dot" cx="26.1373" cy="44.1933" r="1.37255" fill="#FF96DD"/><circle data-n="dot" cx="27.2482" cy="49.4105" r="1.37255" fill="#FF96DD"/><circle data-n="dot" cx="28.356" cy="54.6273" r="1.37255" fill="#FF96DD"/></g><g transform="rotate(-12 9.71484 32.9311)"><rect data-n="stub" x="9.71484" y="32.9311" width="5.88235" height="23.5294" rx="2.94118" fill="#FF96DD"/></g><g transform="rotate(-12 32.7258 28.0393)"><rect data-n="line1" x="32.7258" y="28.0393" width="27.451" height="5.88235" rx="2.94118" fill="#FF96DD"/></g><g transform="rotate(-12 34.7648 37.6279)"><rect data-n="line2" x="34.7648" y="37.6279" width="15.6863" height="5.88235" rx="2.94118" fill="#FF96DD"/></g><g clip-path="url(#__P__ticket)"><g data-n="shadeMove"><g data-n="shadeHop"><g data-n="shadeTurn"></g></g></g></g></g><g data-n="badge"><g data-n="spin"><g data-n="relief"></g></g></g></svg>`;

// Options for other pages (owner, 2026-12-14 — Bills, the Plus card): paper swaps the ticket for the bill paper of animations/doc-verify
// (its paper, print lines and folded corner, set close under the coin, coming in the way doc-verify's intro brings them in — see FOLD below —
// and the coin's shadow falls on the paper), glyph 'arrow' puts an up arrow on the coin in place of the ₱. Defaults: the coupon as it was.
const PAPER_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible;transform:translate3d(0,0,0)"><defs><clipPath id="__P__ticket"><path transform="matrix(0.7 0 0 0.7 0.98 -1.28)" d="M30.5206,15.6719 C31.6848,11.9633 35.5695,9.9259 39.4159,10.4864 C39.4159,10.4864 64.5827,13.8892 64.5827,13.8892 C66.4314,14.3451 67.8109,15.9006 69.4438,17.7781 C72.2886,21.0489 75.455,25.862 79.9994,31.5975 C81.5,33.5 84.09,36.25 83.6105,37.7781 C83.6105,37.7781 68.9886,84.2522 68.9886,84.2522 C68.8756,84.6116 68.741,84.965 68.5614,85.2962 C66.8372,88.4754 63.7629,90.4351 59.2075,89.4448 C59.2075,89.4448 19.3737,78.2776 19.3737,78.2776 C14.5547,77.0836 12.6674,72.5419 14.0004,68.2958 C14.0004,68.2958 30.5206,15.6719 30.5206,15.6719z"/></clipPath><clipPath id="__P__paper"><path d="M30.5206,15.6719 C31.6848,11.9633 35.5695,9.9259 39.4159,10.4864 C39.4159,10.4864 64.5827,13.8892 64.5827,13.8892 C66.4314,14.3451 67.8109,15.9006 69.4438,17.7781 C72.2886,21.0489 75.455,25.862 79.9994,31.5975 C81.5,33.5 84.09,36.25 83.6105,37.7781 C83.6105,37.7781 68.9886,84.2522 68.9886,84.2522 C68.8756,84.6116 68.741,84.965 68.5614,85.2962 C66.8372,88.4754 63.7629,90.4351 59.2075,89.4448 C59.2075,89.4448 19.3737,78.2776 19.3737,78.2776 C14.5547,77.0836 12.6674,72.5419 14.0004,68.2958 C14.0004,68.2958 30.5206,15.6719 30.5206,15.6719z"/></clipPath></defs><g data-n="coupon"><g data-n="rig"><g transform="matrix(0.7 0 0 0.7 0.98 -1.28)"><path d="M30.5206,15.6719 C31.6848,11.9633 35.5695,9.9259 39.4159,10.4864 C39.4159,10.4864 64.5827,13.8892 64.5827,13.8892 C66.4314,14.3451 67.8109,15.9006 69.4438,17.7781 C72.2886,21.0489 75.455,25.862 79.9994,31.5975 C81.5,33.5 84.09,36.25 83.6105,37.7781 C83.6105,37.7781 68.9886,84.2522 68.9886,84.2522 C68.8756,84.6116 68.741,84.965 68.5614,85.2962 C66.8372,88.4754 63.7629,90.4351 59.2075,89.4448 C59.2075,89.4448 19.3737,78.2776 19.3737,78.2776 C14.5547,77.0836 12.6674,72.5419 14.0004,68.2958 C14.0004,68.2958 30.5206,15.6719 30.5206,15.6719z" fill="#FFCFEF"/><path data-n="line1" d="M36.1578,26.2514 C36.5945,24.345 38.629,23.2434 40.564,23.5275 C40.564,23.5275 55.6843,25.6283 55.6843,25.6283 C57.8171,25.9414 59.1752,27.7472 58.6906,30.055 C58.6906,30.055 57.9562,33.2736 57.9562,33.2736 C57.5539,35.2263 55.165,36.8953 53.1937,36.5972 C53.1937,36.5972 38.5403,33.9056 38.5403,33.9056 C36.383,33.5794 34.5153,32.3988 35.3255,29.3863 C35.3255,29.3863 36.1578,26.2514 36.1578,26.2514z" fill="#FF9DDE"/><path data-n="line2" d="M35.108,38.529 C35.108,38.529 62.469,44.088 62.469,44.088 C64.122,44.424 65.19,46.036 64.854,47.689 C64.854,47.689 64.854,47.689 64.854,47.689 C64.518,49.342 62.906,50.409 61.253,50.073 C61.253,50.073 33.892,44.514 33.892,44.514 C32.239,44.178 31.171,42.566 31.507,40.913 C31.507,40.913 31.507,40.913 31.507,40.913 C31.843,39.26 33.455,38.193 35.108,38.529z" fill="#FF9DDE"/><path data-n="line2" d="M31.362,50.047 C31.362,50.047 54.987,55.128 54.987,55.128 C56.636,55.483 57.686,57.107 57.331,58.756 C57.331,58.756 57.331,58.756 57.331,58.756 C56.976,60.405 55.352,61.454 53.703,61.099 C53.703,61.099 30.078,56.018 30.078,56.018 C28.429,55.663 27.38,54.04 27.735,52.391 C27.735,52.391 27.735,52.391 27.735,52.391 C28.09,50.742 29.713,49.692 31.362,50.047z" fill="#FF9DDE"/><path data-n="line2" d="M23.9039,64.8624 C24.3406,63.3658 25.8709,62.4714 27.3891,62.8255 C27.3891,62.8255 42.0979,66.2562 42.0979,66.2562 C43.824,66.6588 44.867,68.4184 44.3918,70.1259 C43.9364,71.762 42.2546,72.7321 40.6104,72.307 C40.6104,72.307 25.9875,68.5271 25.9875,68.5271 C24.3833,68.1124 23.4399,66.4531 23.9039,64.8624z" fill="#FF9DDE"/><path data-n="foldShade" clip-path="url(#__P__paper)" fill="#D87BBE" d="M67.41,17.78 C69.26,18.23 70.64,19.79 72.27,21.67 C75.12,24.94 78.28,29.75 82.83,35.49 C84.33,37.39 86.92,40.14 86.44,41.67 L86.44,41.2 86.43,39.81 86.42,37.96 86.06,37.75 85.61,37.63 85.16,37.53 80.57,36.85 75.09,35.94 73.72,35.73 72.34,35.52 71.44,35.34 70.55,35.07 68.91,34.22 67.56,32.96 66.9,31.75 66.68,30.38 66.76,28.07 67.61,23.04 68.19,19.85 68.16,18.95 67.41,17.78z"/><path data-n="foldEar" fill="#FFCFEF" opacity="0" d="M62.601,13.621 C62.601,13.621 85.485,16.715 85.485,16.715 C88.003,17.055 89.425,19.297 88.663,21.72 C88.663,21.72 83.01,39.686 83.01,39.686 C83.01,39.686 62.601,13.621 62.601,13.621z"/><path data-n="fold" fill="#FF9DDE" d="M64.58,13.89 C66.43,14.34 67.81,15.9 69.44,17.78 C72.29,21.05 75.45,25.86 80,31.6 C81.5,33.5 84.09,36.25 83.61,37.78 L83.61,37.31 83.6,35.92 83.59,34.07 83.23,33.86 76.83,32.83 72.26,32.05 70.89,31.84 69.51,31.63 68.61,31.45 67.72,31.18 66.08,30.33 64.73,29.07 64.07,27.86 63.85,26.49 63.93,24.18 64.78,19.15 65.36,15.96 65.33,15.06 64.58,13.89z"/></g><g clip-path="url(#__P__ticket)"><g data-n="shadeMove"><g data-n="shadeHop"><g data-n="shadeTurn"></g></g></g></g></g></g><g data-n="badge"><g data-n="spin"><g data-n="relief"></g></g></g></svg>`;
// The paper's entrance is doc-verify's (owner, 2026-12-15: the paper comes in as it does there, folding its corner): the paper grows
// from its foot with a slight turn, its corner stands up and then folds down over it, its print lines grow in one after another.
// FOLD: the folded corner's shadow and flap from doc-verify (its frames 8–22, every half frame), each as [M, 3 curves, then the
// fold line as points]; the points are thinned to within 0.08 of the original, so the paths stay small.
const DV = 1 / 29.97; // one doc-verify frame, in seconds
const FOLD = {"shade":[[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.24,35.77,84.88,33.76,85.03,33.26,85.19,32.76,85.35,32.25,86.93,27.23,88.79,21.2,88.79,19.63,88.14,18.2,87.39,17.46,86.47,16.96,84.41,16.57,82.32,16.29,80.76,16.08,79.19,15.86,76.58,15.51,70.84,14.74,67.19,14.24,66.15,14.1,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.24,35.78,84.88,33.78,85.03,33.28,85.19,32.78,85.36,32.28,86.95,27.29,88.84,21.29,88.83,19.72,88.19,18.3,87.44,17.56,86.52,17.05,84.46,16.65,82.37,16.35,80.8,16.13,79.23,15.91,76.61,15.55,70.86,14.75,67.19,14.24,66.15,14.1,64.58,13.89],[64.58,13.89,66.43,14.35,67.81,15.9,69.44,17.78,72.29,21.05,75.46,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.25,35.8,84.87,33.83,85.04,33.35,85.21,32.86,85.37,32.37,87.02,27.46,88.96,21.57,88.97,20.02,88.34,18.6,87.6,17.86,86.68,17.34,84.61,16.9,82.51,16.57,80.93,16.32,79.35,16.07,76.71,15.67,70.9,14.79,67.21,14.26,66.16,14.11,64.58,13.89],[64.58,13.89,66.43,14.35,67.81,15.9,69.45,17.78,72.29,21.05,75.46,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.29,84.25,35.84,84.88,33.94,85.05,33.47,85.22,33.0,85.39,32.52,87.12,27.79,89.17,22.09,89.2,20.58,88.59,19.17,87.86,18.42,86.94,17.89,84.87,17.37,82.75,16.96,81.16,16.66,79.56,16.37,76.87,15.89,70.98,14.88,67.23,14.28,66.17,14.12,64.58,13.89],[64.59,13.9,66.44,14.35,67.82,15.91,69.45,17.79,72.3,21.06,75.46,25.87,80.01,31.61,81.51,33.51,84.1,36.26,83.62,37.79,83.78,37.3,84.25,35.9,84.87,34.11,85.05,33.67,85.23,33.22,85.41,32.77,87.25,28.3,89.42,22.9,89.49,21.45,88.92,20.07,88.2,19.32,87.3,18.75,85.22,18.12,83.09,17.6,81.47,17.22,79.84,16.86,77.11,16.27,71.09,15.04,67.27,14.32,66.19,14.14,64.59,13.9],[64.6,13.91,66.45,14.37,67.83,15.93,69.46,17.8,72.31,21.07,75.47,25.89,80.02,31.62,81.52,33.53,84.11,36.28,83.63,37.8,83.79,37.33,84.25,35.99,84.83,34.34,85.02,33.94,85.22,33.53,85.41,33.12,87.37,29.04,89.68,24.09,89.79,22.73,89.26,21.39,88.57,20.61,87.68,20.0,85.62,19.24,83.49,18.56,81.85,18.06,80.19,17.59,77.4,16.84,71.23,15.28,67.32,14.39,66.22,14.18,64.6,13.91],[64.63,13.95,66.48,14.41,67.86,15.96,69.49,17.84,72.33,21.11,75.5,25.92,80.04,31.66,81.54,33.56,84.13,36.31,83.66,37.84,83.82,37.38,84.24,36.12,84.75,34.65,84.94,34.3,85.14,33.94,85.34,33.58,87.4,30.04,89.82,25.71,89.97,24.48,89.49,23.19,88.84,22.41,87.99,21.75,85.98,20.8,83.86,19.92,82.22,19.27,80.53,18.66,77.69,17.68,71.39,15.66,67.39,14.52,66.27,14.26,64.63,13.95],[64.68,14.02,66.52,14.47,67.9,16.03,69.54,17.91,72.38,21.18,75.55,25.99,80.09,31.73,81.59,33.63,84.18,36.38,83.7,37.91,83.86,37.46,84.21,36.3,84.59,35.01,84.78,34.73,84.98,34.44,85.18,34.15,87.26,31.31,89.68,27.8,89.86,26.72,89.43,25.52,88.83,24.74,88.03,24.03,86.12,22.88,84.07,21.76,82.45,20.93,80.76,20.13,77.91,18.85,71.55,16.21,67.48,14.73,66.35,14.4,64.68,14.02],[64.76,14.13,66.61,14.59,67.99,16.14,69.62,18.02,72.46,21.29,75.63,26.1,80.18,31.84,81.68,33.74,84.27,36.49,83.79,38.02,83.93,37.59,84.17,36.51,84.36,35.41,84.52,35.2,84.71,34.99,84.89,34.79,86.82,32.8,89.04,30.25,89.22,29.37,88.84,28.3,88.31,27.54,87.59,26.79,85.83,25.44,83.91,24.07,82.35,23.03,80.7,22.02,77.91,20.39,71.63,16.98,67.58,15.05,66.45,14.62,64.76,14.13],[64.89,14.31,66.74,14.76,68.12,16.32,69.75,18.2,72.59,21.47,75.76,26.28,80.3,32.02,81.8,33.92,84.39,36.67,83.92,38.2,84.04,37.78,84.14,36.75,84.07,35.77,84.18,35.64,84.33,35.52,84.49,35.41,86.03,34.32,87.78,32.8,87.9,32.16,87.56,31.25,87.08,30.53,86.45,29.78,84.91,28.28,83.17,26.7,81.73,25.46,80.19,24.22,77.55,22.21,71.58,17.95,67.69,15.5,66.58,14.94,64.89,14.31],[65.06,14.55,66.91,15.0,68.29,16.56,69.92,18.44,72.77,21.71,75.93,26.52,80.48,32.26,81.98,34.16,84.57,36.91,84.09,38.44,84.19,38.03,84.14,37.01,83.8,36.07,83.85,35.99,83.94,35.95,84.03,35.92,84.97,35.66,85.96,35.1,85.96,34.69,85.6,33.95,85.18,33.31,84.64,32.59,83.32,31.03,81.8,29.31,80.52,27.92,79.14,26.48,76.76,24.11,71.36,19.03,67.78,16.05,66.72,15.34,65.06,14.55],[65.28,14.84,67.12,15.3,68.51,16.85,70.14,18.73,72.98,22.0,76.15,26.82,80.69,32.55,82.19,34.45,84.78,37.2,84.3,38.73,84.38,38.33,84.19,37.27,83.63,36.27,83.61,36.23,83.63,36.25,83.64,36.27,83.8,36.65,83.85,36.82,83.68,36.6,83.27,36.04,82.87,35.5,82.39,34.85,81.26,33.32,79.95,31.55,78.84,30.07,77.65,28.49,75.61,25.83,70.98,20.08,67.85,16.64,66.88,15.8,65.28,14.84],[65.51,15.17,67.36,15.62,68.74,17.18,70.37,19.06,73.22,22.33,76.39,27.14,80.93,32.88,82.43,34.78,85.02,37.53,84.54,39.06,84.59,38.65,84.32,37.53,83.62,36.4,83.53,36.38,83.46,36.43,83.4,36.49,82.72,37.25,81.78,37.87,81.42,37.79,80.92,37.39,80.5,36.95,80.05,36.38,79.03,34.95,77.89,33.21,76.93,31.69,75.94,30.03,74.26,27.19,70.49,21.0,67.89,17.22,67.03,16.27,65.51,15.17],[65.76,15.5,67.6,15.96,68.98,17.51,70.62,19.39,73.46,22.66,76.63,27.47,81.17,33.21,82.67,35.11,85.26,37.86,84.78,39.39,84.81,38.98,84.5,37.8,83.75,36.5,83.59,36.47,83.45,36.53,83.31,36.61,81.85,37.53,79.98,38.35,79.44,38.35,78.82,38.08,78.37,37.73,77.9,37.24,76.94,35.94,75.88,34.27,75.05,32.76,74.23,31.07,72.91,28.14,69.98,21.71,67.91,17.73,67.17,16.71,65.76,15.5],[65.99,15.83,67.84,16.28,69.22,17.84,70.85,19.71,73.7,22.98,76.86,27.8,81.41,33.53,82.91,35.44,85.5,38.19,85.02,39.71,85.03,39.29,84.71,38.05,84.12,36.79,83.77,36.56,83.56,36.62,83.36,36.69,81.21,37.6,78.55,38.43,77.84,38.48,77.09,38.29,76.59,38.0,76.09,37.6,75.11,36.42,74.1,34.84,73.36,33.36,72.69,31.67,71.66,28.73,69.5,22.23,67.92,18.17,67.3,17.1,65.99,15.83],[66.21,16.13,68.06,16.58,69.44,18.14,71.07,20.02,73.92,23.29,77.08,28.1,81.63,33.84,83.13,35.74,85.72,38.49,85.24,40.02,85.25,39.59,84.95,38.3,84.54,37.09,84.12,36.79,83.76,36.7,83.49,36.75,80.79,37.56,77.47,38.28,76.61,38.33,75.75,38.19,75.19,37.96,74.64,37.61,73.61,36.55,72.6,35.04,71.92,33.6,71.36,31.94,70.59,29.03,69.08,22.59,67.94,18.52,67.42,17.44,66.21,16.13],[66.41,16.41,68.26,16.86,69.64,18.42,71.28,20.3,74.12,23.57,77.29,28.38,81.83,34.12,83.33,36.02,85.92,38.77,85.44,40.3,85.44,39.86,85.21,38.59,84.91,37.3,84.5,37.04,84.0,36.79,83.68,36.83,80.53,37.46,76.68,38.01,75.71,38.05,74.75,37.93,74.12,37.74,73.53,37.43,72.42,36.45,71.39,35.01,70.74,33.61,70.28,31.98,69.71,29.14,68.73,22.83,67.96,18.82,67.54,17.73,66.41,16.41],[66.6,16.66,68.44,17.11,69.82,18.67,71.46,20.55,74.3,23.82,77.47,28.63,82.01,34.36,83.51,36.27,86.1,39.02,85.62,40.55,85.62,40.1,85.45,38.83,85.23,37.47,84.83,37.22,84.33,37.0,83.9,36.91,80.39,37.35,76.13,37.69,75.06,37.71,74.01,37.6,73.33,37.42,72.69,37.14,71.5,36.22,70.43,34.84,69.79,33.48,69.4,31.89,69.0,29.12,68.45,22.97,67.98,19.05,67.64,17.98,66.6,16.66],[66.76,16.88,68.6,17.33,69.98,18.89,71.62,20.77,74.46,24.04,77.63,28.85,82.17,34.59,83.67,36.49,86.26,39.24,85.78,40.77,85.78,40.32,85.65,39.03,85.5,37.59,85.1,37.35,84.61,37.16,84.11,36.99,80.33,37.24,75.75,37.37,74.6,37.36,73.48,37.25,72.75,37.08,72.06,36.82,70.79,35.93,69.68,34.59,69.05,33.27,68.71,31.72,68.43,29.02,68.23,23.05,68.01,19.24,67.74,18.19,66.76,16.88],[66.9,17.07,68.74,17.52,70.12,19.08,71.76,20.96,74.6,24.23,77.77,29.04,82.31,34.78,83.81,36.68,86.4,39.43,85.92,40.96,85.92,40.51,85.82,39.2,85.72,37.69,85.33,37.45,84.84,37.28,84.35,37.13,80.32,37.15,75.49,37.08,74.29,37.03,73.1,36.91,72.34,36.74,71.6,36.49,70.25,35.63,69.1,34.32,68.48,33.02,68.17,31.51,67.99,28.89,68.06,23.09,68.04,19.39,67.82,18.36,66.9,17.07],[67.02,17.23,68.86,17.69,70.24,19.25,71.88,21.12,74.72,24.39,77.89,29.21,82.43,34.94,83.93,36.84,86.52,39.59,86.04,41.12,86.04,40.67,85.97,39.35,85.9,37.76,85.52,37.53,85.04,37.38,84.55,37.24,80.34,37.07,75.33,36.81,74.08,36.73,72.84,36.6,72.04,36.43,71.27,36.19,69.86,35.34,68.66,34.04,68.03,32.77,67.75,31.29,67.64,28.74,67.93,23.11,68.07,19.51,67.9,18.51,67.02,17.23],[67.12,17.37,68.97,17.83,70.35,19.39,71.98,21.26,74.82,24.53,77.99,29.35,82.53,35.08,84.03,36.98,86.63,39.73,86.15,41.26,86.14,40.81,86.09,39.47,86.05,37.82,85.67,37.59,85.19,37.45,84.71,37.32,80.38,37.01,75.22,36.59,73.94,36.48,72.66,36.33,71.83,36.16,71.03,35.91,69.56,35.07,68.33,33.79,67.69,32.53,67.43,31.08,67.38,28.59,67.83,23.11,68.09,19.6,67.96,18.62,67.12,17.37],[67.2,17.49,69.05,17.95,70.43,19.5,72.06,21.38,74.91,24.65,78.07,29.46,82.62,35.2,84.12,37.1,86.71,39.85,86.23,41.38,86.22,40.92,86.19,39.57,86.16,37.86,85.78,37.64,85.32,37.5,84.85,37.39,80.42,36.96,75.16,36.4,73.85,36.27,72.54,36.1,71.69,35.93,70.86,35.68,69.34,34.84,68.08,33.56,67.44,32.33,67.19,30.9,67.18,28.45,67.76,23.1,68.12,19.68,68.02,18.72,67.2,17.49],[67.27,17.58,69.12,18.04,70.5,19.6,72.13,21.47,74.98,24.74,78.14,29.56,82.69,35.29,84.19,37.19,86.78,39.94,86.3,41.47,86.3,41.01,86.27,39.65,86.25,37.89,85.88,37.68,85.42,37.55,84.95,37.44,80.46,36.92,75.12,36.25,73.79,36.09,72.46,35.91,71.59,35.74,70.74,35.48,69.18,34.64,67.89,33.37,67.25,32.15,67.01,30.74,67.03,28.33,67.71,23.09,68.14,19.74,68.06,18.8,67.27,17.58],[67.33,17.66,69.17,18.11,70.55,19.67,72.19,21.55,75.03,24.82,78.2,29.63,82.74,35.37,84.24,37.27,86.83,40.02,86.35,41.55,86.35,41.09,86.33,39.71,86.31,37.92,85.95,37.71,85.49,37.58,85.03,37.48,80.5,36.9,75.11,36.13,73.75,35.96,72.41,35.77,71.52,35.59,70.66,35.33,69.07,34.48,67.76,33.22,67.11,32.0,66.88,30.6,66.92,28.23,67.67,23.07,68.16,19.78,68.09,18.86,67.33,17.66],[67.36,17.71,69.21,18.17,70.59,19.72,72.23,21.6,75.07,24.87,78.24,29.69,82.78,35.42,84.28,37.32,86.87,40.07,86.39,41.6,86.39,41.14,86.38,39.76,86.36,37.94,86.0,37.72,85.55,37.6,85.09,37.5,80.53,36.88,75.1,36.05,73.73,35.86,72.38,35.66,71.48,35.47,70.61,35.21,68.99,34.37,67.67,33.1,67.01,31.89,66.79,30.5,66.85,28.16,67.64,23.06,68.18,19.81,68.12,18.9,67.36,17.71],[67.39,17.75,69.24,18.21,70.62,19.76,72.25,21.64,75.1,24.91,78.26,29.72,82.81,35.46,84.31,37.36,86.9,40.11,86.42,41.64,86.42,41.18,86.41,39.79,86.39,37.95,86.03,37.74,85.58,37.62,85.13,37.52,80.56,36.86,75.09,35.99,73.72,35.79,72.36,35.58,71.45,35.39,70.57,35.13,68.94,34.28,67.6,33.02,66.95,31.81,66.73,30.43,66.8,28.11,67.63,23.05,68.19,19.84,68.14,18.93,67.39,17.75],[67.41,17.77,69.26,18.23,70.64,19.78,72.27,21.66,75.11,24.93,78.28,29.75,82.82,35.48,84.32,37.38,86.91,40.13,86.44,41.66,86.43,41.2,86.42,39.81,86.41,37.96,86.05,37.74,85.6,37.63,85.15,37.53,80.57,36.86,75.09,35.95,73.72,35.75,72.34,35.54,71.44,35.35,70.55,35.09,68.92,34.24,67.57,32.97,66.91,31.76,66.69,30.39,66.77,28.07,67.62,23.05,68.19,19.85,68.15,18.95,67.41,17.77],[67.41,17.78,69.26,18.23,70.64,19.79,72.27,21.67,75.12,24.94,78.28,29.75,82.83,35.49,84.33,37.39,86.92,40.14,86.44,41.67,86.44,41.2,86.43,39.81,86.42,37.96,86.06,37.75,85.61,37.63,85.16,37.53,80.57,36.85,75.09,35.94,73.72,35.73,72.34,35.52,71.44,35.34,70.55,35.07,68.91,34.22,67.56,32.96,66.9,31.75,66.68,30.38,66.76,28.07,67.61,23.04,68.19,19.85,68.16,18.95,67.41,17.78]],"flap":[[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.24,35.77,84.88,33.76,85.03,33.26,87.25,26.23,88.79,21.2,88.79,19.63,88.14,18.2,87.39,17.46,86.47,16.96,84.41,16.57,82.32,16.29,80.76,16.08,79.19,15.86,76.58,15.51,70.84,14.74,67.19,14.24,66.15,14.1,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.24,35.77,84.87,33.77,85.02,33.26,87.23,26.23,88.78,21.21,88.77,19.64,88.13,18.21,87.38,17.47,86.46,16.97,84.4,16.57,82.32,16.29,80.76,16.07,79.19,15.86,76.58,15.51,70.84,14.73,67.19,14.24,66.15,14.1,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.23,35.77,84.83,33.77,84.99,33.28,87.19,26.26,88.72,21.24,88.71,19.67,88.08,18.24,87.34,17.5,86.43,17.0,84.38,16.59,82.31,16.29,80.75,16.07,79.19,15.85,76.58,15.5,70.84,14.72,67.19,14.23,66.15,14.1,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.77,37.28,84.21,35.78,84.77,33.8,84.92,33.3,87.09,26.32,88.6,21.31,88.59,19.74,87.97,18.32,87.24,17.58,86.34,17.06,84.33,16.63,82.28,16.31,80.73,16.07,79.17,15.85,76.57,15.48,70.84,14.7,67.19,14.22,66.15,14.09,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.76,37.28,84.17,35.79,84.67,33.84,84.82,33.35,86.91,26.42,88.36,21.45,88.36,19.89,87.75,18.47,87.05,17.73,86.17,17.2,84.2,16.73,82.19,16.36,80.66,16.1,79.12,15.86,76.53,15.48,70.83,14.68,67.19,14.21,66.15,14.08,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.76,37.28,84.11,35.81,84.52,33.91,84.65,33.43,86.6,26.62,87.95,21.71,87.93,20.17,87.34,18.76,86.67,18.0,85.83,17.46,83.94,16.93,81.99,16.5,80.49,16.2,78.98,15.92,76.43,15.51,70.79,14.67,67.17,14.2,66.14,14.07,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.75,37.28,84.03,35.84,84.29,34.02,84.41,33.56,86.09,26.95,87.25,22.17,87.2,20.67,86.64,19.27,86.0,18.5,85.21,17.93,83.44,17.31,81.58,16.78,80.14,16.42,78.67,16.1,76.2,15.63,70.7,14.7,67.15,14.19,66.13,14.07,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.73,37.28,83.91,35.88,83.98,34.17,84.06,33.74,85.3,27.49,86.14,22.93,86.04,21.48,85.49,20.1,84.89,19.33,84.17,18.72,82.55,17.97,80.84,17.32,79.49,16.86,78.1,16.47,75.75,15.9,70.51,14.79,67.1,14.21,66.11,14.08,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.71,37.29,83.76,35.93,83.6,34.37,83.63,33.97,84.19,28.25,84.53,24.04,84.34,22.68,83.78,21.34,83.24,20.57,82.59,19.92,81.16,19.02,79.63,18.19,78.4,17.61,77.14,17.11,75.0,16.39,70.19,15.0,67.02,14.28,66.08,14.11,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.69,37.3,83.59,35.99,83.19,34.57,83.15,34.22,82.8,29.22,82.46,25.48,82.14,24.25,81.55,22.98,81.03,22.21,80.45,21.53,79.23,20.46,77.9,19.45,76.83,18.73,75.73,18.1,73.88,17.16,69.7,15.35,66.89,14.4,66.02,14.18,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.66,37.3,83.43,36.04,82.84,34.75,82.73,34.45,81.28,30.28,80.14,27.1,79.65,26.02,78.99,24.86,78.49,24.11,77.96,23.41,76.9,22.2,75.77,21.01,74.86,20.14,73.96,19.36,72.45,18.18,69.05,15.85,66.71,14.58,65.94,14.27,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.63,37.31,83.32,36.08,82.61,34.85,82.43,34.6,79.86,31.26,77.91,28.66,77.23,27.74,76.48,26.71,75.96,26.0,75.45,25.31,74.49,24.01,73.49,22.68,72.74,21.68,72.02,20.75,70.87,19.31,68.32,16.43,66.51,14.8,65.85,14.39,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.27,36.09,82.52,34.88,82.28,34.67,78.69,32.05,76.02,29.96,75.17,29.19,74.3,28.3,73.74,27.65,73.22,26.99,72.28,25.67,71.36,24.25,70.71,23.15,70.16,22.09,69.34,20.42,67.59,17.01,66.3,15.04,65.76,14.52,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.26,36.09,82.55,34.84,82.27,34.65,77.84,32.6,74.58,30.93,73.58,30.3,72.6,29.53,71.99,28.96,71.43,28.34,70.45,27.03,69.55,25.58,68.97,24.41,68.55,23.25,68.0,21.39,66.94,17.54,66.1,15.25,65.67,14.64,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.28,36.08,82.64,34.76,82.33,34.58,77.27,32.95,73.57,31.59,72.45,31.07,71.37,30.42,70.7,29.91,70.09,29.35,69.05,28.09,68.13,26.63,67.58,25.42,67.25,24.19,66.9,22.18,66.4,17.98,65.93,15.43,65.59,14.75,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.59,37.32,83.32,36.06,82.78,34.66,82.44,34.48,76.92,33.14,72.9,32.0,71.69,31.57,70.53,31.02,69.81,30.57,69.15,30.06,68.02,28.86,67.05,27.41,66.52,26.18,66.25,24.9,66.05,22.79,65.97,18.32,65.79,15.58,65.53,14.83,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.59,37.32,83.36,36.04,82.92,34.56,82.57,34.38,76.72,33.22,72.48,32.24,71.21,31.87,69.99,31.4,69.23,31.0,68.52,30.55,67.3,29.4,66.27,27.98,65.74,26.74,65.5,25.43,65.41,23.24,65.64,18.58,65.69,15.69,65.48,14.9,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.59,37.32,83.41,36.02,83.05,34.47,82.69,34.28,76.62,33.23,72.24,32.35,70.93,32.03,69.66,31.62,68.86,31.27,68.11,30.86,66.81,29.77,65.73,28.38,65.18,27.14,64.97,25.8,64.95,23.56,65.39,18.77,65.6,15.78,65.44,14.95,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.59,37.32,83.44,36.0,83.17,34.38,82.81,34.2,76.59,33.21,72.12,32.38,70.78,32.1,69.47,31.74,68.65,31.43,67.86,31.05,66.48,30.02,65.35,28.65,64.79,27.41,64.59,26.05,64.61,23.78,65.21,18.9,65.54,15.84,65.41,14.98,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.48,35.98,83.27,34.31,82.9,34.12,76.6,33.16,72.07,32.37,70.71,32.11,69.38,31.79,68.53,31.51,67.72,31.16,66.28,30.17,65.1,28.82,64.52,27.59,64.33,26.23,64.38,23.94,65.08,18.99,65.48,15.88,65.38,15.01,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.51,35.97,83.35,34.25,82.98,34.05,76.63,33.1,72.06,32.33,70.7,32.09,69.35,31.8,68.48,31.54,67.65,31.22,66.16,30.26,64.94,28.93,64.34,27.7,64.15,26.34,64.22,24.04,64.98,19.05,65.45,15.91,65.37,15.03,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.53,35.96,83.42,34.2,83.05,34.0,76.66,33.04,72.09,32.28,70.71,32.05,69.36,31.78,68.48,31.55,67.63,31.24,66.1,30.31,64.84,29.0,64.23,27.77,64.03,26.41,64.11,24.1,64.92,19.1,65.42,15.93,65.35,15.04,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.6,37.32,83.55,35.95,83.47,34.16,83.11,33.96,76.7,32.99,72.12,32.22,70.75,32.0,69.38,31.76,68.49,31.53,67.63,31.24,66.07,30.34,64.79,29.04,64.16,27.82,63.96,26.45,64.04,24.13,64.87,19.12,65.4,15.94,65.34,15.05,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.57,35.94,83.51,34.13,83.15,33.92,76.74,32.94,72.16,32.17,70.78,31.96,69.42,31.72,68.52,31.51,67.65,31.23,66.06,30.34,64.75,29.06,64.12,27.84,63.91,26.47,63.99,24.16,64.84,19.14,65.39,15.95,65.34,15.06,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.58,35.93,83.54,34.11,83.18,33.9,76.77,32.9,72.19,32.13,70.82,31.92,69.45,31.69,68.55,31.49,67.67,31.21,66.06,30.34,64.74,29.07,64.09,27.85,63.88,26.48,63.96,24.17,64.81,19.15,65.38,15.96,65.33,15.06,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.59,35.93,83.56,34.09,83.2,33.88,76.79,32.87,72.22,32.1,70.85,31.89,69.47,31.67,68.57,31.47,67.69,31.2,66.06,30.34,64.73,29.07,64.08,27.86,63.87,26.49,63.95,24.17,64.8,19.15,65.37,15.96,65.33,15.06,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.59,35.93,83.58,34.08,83.22,33.87,76.81,32.85,72.24,32.07,70.87,31.86,69.5,31.65,68.59,31.46,67.7,31.19,66.07,30.34,64.73,29.07,64.07,27.86,63.86,26.49,63.94,24.17,64.79,19.15,65.37,15.96,65.33,15.06,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.6,35.92,83.58,34.07,83.22,33.86,76.82,32.84,72.26,32.06,70.88,31.85,69.51,31.64,68.6,31.45,67.71,31.18,66.08,30.33,64.73,29.07,64.07,27.86,63.85,26.49,63.93,24.17,64.79,19.15,65.36,15.96,65.33,15.06,64.58,13.89],[64.58,13.89,66.43,14.34,67.81,15.9,69.44,17.78,72.29,21.05,75.45,25.86,80.0,31.6,81.5,33.5,84.09,36.25,83.61,37.78,83.61,37.31,83.6,35.92,83.59,34.07,83.23,33.86,76.83,32.83,72.26,32.05,70.89,31.84,69.51,31.63,68.61,31.45,67.72,31.18,66.08,30.33,64.73,29.07,64.07,27.86,63.85,26.49,63.93,24.18,64.78,19.15,65.36,15.96,65.33,15.06,64.58,13.89]]};
const foldPath = (k) => { let d = `M${k[0]},${k[1]}`; for (let i = 2; i < 20; i += 6) d += ` C${k[i]},${k[i + 1]} ${k[i + 2]},${k[i + 3]} ${k[i + 4]},${k[i + 5]}`;
  d += " L"; for (let i = 20; i < k.length; i += 2) d += (i > 20 ? " " : "") + k[i] + "," + k[i + 1]; return d + "z"; };
const foldAt = (keys, f) => { // f: doc-verify frames since 8, 0–14
  const x = Math.max(0, Math.min(keys.length - 1, f * 2)), i = Math.min(keys.length - 2, Math.floor(x)), p = x - i, a = keys[i], b = keys[i + 1];
  return foldPath(a.map((v, j) => Math.round((v + (b[j] - v) * p) * 1000) / 1000)); };
const ARROW_GLYPH = [{"c":[[-0.689, -7.875, -0.413, -8.107, -0.138, -8.223, 0.138, -8.223, 0.413, -8.107, 0.689, -7.875, 6.98, -1.252, 7.167, -1.018, 7.233, -0.835, 7.177, -0.704, 6.999, -0.626, 6.7, -0.6, 3.4, -0.6, 3.22, -0.58, 3.08, -0.52, 2.98, -0.42, 2.92, -0.28, 2.9, -0.1, 2.9, 7.4, 2.864, 7.724, 2.756, 7.976, 2.576, 8.156, 2.324, 8.264, 2.0, 8.3, -2.0, 8.3, -2.324, 8.264, -2.576, 8.156, -2.756, 7.976, -2.864, 7.724, -2.9, 7.4, -2.9, -0.1, -2.92, -0.28, -2.98, -0.42, -3.08, -0.52, -3.22, -0.58, -3.4, -0.6, -6.7, -0.6, -6.999, -0.626, -7.177, -0.704, -7.233, -0.835, -7.167, -1.018, -6.98, -1.252]],"sgn":1,"holes":[],"pc":[0,0]}];
let count = 0;

/**
 * Renders the animation into `container` and returns its controls.
 * @param {Element} container
 * @param {{ autoplay?: boolean, paper?: boolean, glyph?: 'peso' | 'arrow' }} [options]
 */
export function createCouponAmount(container, { autoplay = true, paper = false, glyph = "peso" } = {}) {
  const prefix = "coupon-amount-" + ++count + "-";
  container.insertAdjacentHTML("beforeend", (paper ? PAPER_MARKUP : MARKUP).replaceAll("__P__", prefix));
  const spec = glyph === "arrow" ? Object.assign({}, SPEC, { parts: ARROW_GLYPH, gc: [0, 0] }) : SPEC;
  const svg = container.lastElementChild;
  let tl;

  const ctx = gsap.context(() => {
    const q = gsap.utils.selector(svg);
    const $ = (id) => q(`[data-n="${id}"]`);
    tl = gsap.timeline({ paused: true });
    const render = createRelief(svg, $("relief")[0], $("shadeTurn")[0], spec, prefix);

    // ---- intro (0 → loop): the ticket lands, its print fills in, the badge pops on ----
    // (paper: doc-verify's entrance instead — the paper grows from its foot, its corner folds down, its lines grow in)
    const C = $("coupon"), B = $("badge"), S = $("spin");
    if (!paper) {
      gsap.set(C, { transformOrigin: "50% 50%", scale: 0.4, rotation: -18, y: 8, autoAlpha: 0 });
      tl.to(C, { autoAlpha: 1, duration: 0.12, ease: "none" }, 0);
      tl.to(C, { scale: 1.04, rotation: 2, y: 0, duration: 0.38, ease: E.out }, 0);
      tl.to(C, { scale: 1, rotation: 0, duration: 0.26, ease: E.io }, 0.38);
      // stub, perforation and text lines fill in
      gsap.set($("stub"), { transformOrigin: "50% 100%", scaleY: 0 });
      tl.to($("stub"), { scaleY: 1, duration: 0.32, ease: E.out }, 0.22);
      gsap.set($("dot"), { transformOrigin: "50% 50%", scale: 0 });
      tl.to($("dot"), { scale: 1, duration: 0.24, ease: E.out, stagger: 0.035 }, 0.24);
      gsap.set([$("line1"), $("line2")], { transformOrigin: "0% 50%", scaleX: 0 });
      tl.to($("line1"), { scaleX: 1, duration: 0.36, ease: E.out }, 0.3);
      tl.to($("line2"), { scaleX: 1, duration: 0.36, ease: E.out }, 0.38);
    } else {
      gsap.set(C, { transformOrigin: "50% 50%" }); // for the float
      // the paper grows from its foot (doc-verify's (48, 90), here (34.58, 61.72)) with an 8° turn, rising 6 of its units
      const rig = $("rig");
      gsap.set(rig, { svgOrigin: "34.58 61.72", scale: 0, rotation: -8, y: 4.2 });
      tl.to(rig, { scale: 1, rotation: 0, y: 0, duration: 14 * DV, ease: E.out }, 0);
      // its corner stands up, then folds down over the paper from frame 8, the flap darkening to pink and its shadow coming in
      const ear = $("foldEar"), shade = $("foldShade"), flap = $("fold");
      gsap.set(ear, { autoAlpha: 1 });
      tl.set(ear, { autoAlpha: 0 }, 8 * DV);
      gsap.set([shade, flap], { autoAlpha: 0 });
      tl.set([shade, flap], { autoAlpha: 1 }, 8 * DV);
      // (drawn from a live value, not onUpdate, so seeking — reduced motion, Dev Mode — draws it too)
      const fold = liveState({ f: 0 }, (v) => { shade[0].setAttribute("d", foldAt(FOLD.shade, v.f)); flap[0].setAttribute("d", foldAt(FOLD.flap, v.f)); });
      tl.to(fold, { f: 14, duration: 14 * DV, ease: "none" }, 8 * DV);
      gsap.set(flap, { attr: { fill: "rgb(255,207,239)" } });
      tl.to(flap, { attr: { fill: "rgb(235,165,215)" }, duration: 4.03 * DV, ease: "power2.in" }, 9.5 * DV);
      tl.set(flap, { attr: { fill: "rgb(236,141,207)" } }, 13.53 * DV);
      tl.to(flap, { attr: { fill: "rgb(255,157,222)" }, duration: 5.47 * DV, ease: E.out }, 13.53 * DV);
      gsap.set(shade, { attr: { "fill-opacity": 0 } });
      tl.to(shade, { attr: { "fill-opacity": 1 }, duration: 2.5 * DV, ease: "power1.in" }, 12.5 * DV);
      // the print lines grow in from near their left ends, one after another (doc-verify's frames 9, 11.5, 14, 16.5)
      const lines = [...$("line1"), ...$("line2")], at = [9, 11.5, 14, 16.5],
        from = ["29.7% 40.7%", "11.8% 28.4%", "13.3% 29.7%", "19.3% 33.9%"];
      lines.forEach((el, i) => {
        gsap.set(el, { transformOrigin: from[i], scale: 0 });
        tl.to(el, { scale: 1, duration: 9 * DV, ease: E.out }, at[i] * DV);
      });
    }
    // the badge pops on; its shadow on the ticket grows with it (same centre, same scale)
    const SM = $("shadeMove");
    gsap.set(B, { autoAlpha: 0 });
    gsap.set(SM, { autoAlpha: 0 });
    gsap.set([B, SM], { svgOrigin: BADGE, scale: 0 });
    tl.set([B, SM], { autoAlpha: 1 }, 0.42);
    tl.to([B, SM], { scale: 1.12, duration: 0.28, ease: E.out }, 0.42);
    tl.to([B, SM], { scale: 1, duration: 0.24, ease: E.io }, 0.7);
    gsap.set(S, { svgOrigin: BADGE });
    // the coin: turns about its vertical axis, through its middle (halfway between the faces) so it stays in place;
    // the face that looks at us is drawn with its own ₱ the right way round
    const R = liveState({ turn: -360 }, (v) => {
      const t = (v.turn * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t);
      render({ o: [BADGE_X + (s * THICK) / 2, BADGE_Y, (-THICK + c * THICK) / 2], u: [c, 0, -s], v: [0, 1, 0], n: [s, 0, c] },
        { gs: 1, parts: [{ s: 1, dx: 0, dy: 0 }] });
    });
    tl.to(R, { turn: 0, duration: 0.8, ease: E.out }, 0.42); // it spins in as it pops on

    // ---- loop (loop → end, seamless: everything is back where it started) ----
    // the ticket floats, the badge (and its shadow) float a beat later
    tl.to(C, { y: -1.5, rotation: -1.2, duration: 1.2, ease: E.io }, L);
    tl.to(C, { y: 0, rotation: 0, duration: 1.2, ease: E.io }, L + 1.2);
    tl.to([B, SM], { y: -2, duration: 1.3, ease: E.io }, L);
    tl.to([B, SM], { y: 0, duration: 1.1, ease: E.io }, L + 1.3);
    // the coin turns one full circle with a small hop; its shadow on the ticket hops and turns with it
    tl.to(R, { turn: 360, duration: 1.0, ease: E.io }, L + 0.45);
    tl.set(R, { turn: 0 }, L + 1.5);
    const hop = [S, $("shadeHop")];
    tl.to(hop, { y: -5, duration: 0.45, ease: E.out }, L + 0.45);
    tl.to(hop, { y: 0, duration: 0.55, ease: E.io }, L + 0.9);

    tl.addLabel("intro", 0);
    tl.addLabel("loop", L);
    tl.set({}, {}, END); // timeline length
    tl.progress(1).progress(0); // initialise every tween now, so the first loop has no set-up hitches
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
