import { fit, hex, seg, wrap, lerp, ease, rng, cycle, sparkle, TAU } from "../../core/index.js";
import { Grid, shift, shadow, spring } from "./_lib.js";

export const meta = {
  name: "Turtle",
  desc: "A turtle ambles in place, its plated shell catching the light: it stretches its head out, blinks, wags its tail, then pulls its head in and pops it back out with a bounce.",
  tags: ["critter", "turtle", "reptile", "animal", "walk", "ground", "loop"],
  size: [112, 72],
  origin: [56, 62],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0a1a10", "#143a22", "#1e5c30", "#2c8440", "#48ac58", "#8ad078", "#d0f0b0"],
    skin: ["#2a3a14", "#5a7a24", "#9ab840", "#d8e878"],
    belly: ["#6a5a2a", "#c8a850", "#f0d888"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-30, -36, 60, 38), DUST = hex("#b8a08a");
const CX = -2, YB = -8.5, RX = 15.5, RY = 12.8;
const T_IN = 1.0, IN_T = 0.3, T_OUT = 1.62, OUT_T = 0.22; // head tucks in, then pops back out
// scute centres across the dome (relative to the shell's centre x and flat base y)
const SCUTES = [[-9.5, -10.5], [-0.5, -13], [8.5, -10.5], [-12, -4.5], [-4, -6], [4.5, -6], [11.5, -4], [-8.5, 0.8], [0, 0.3], [8.5, 0.8]];

function pose(t) {
  const a = (t / D) * TAU, p = a * 2;
  const retract = ease.inOutSine(seg(t, T_IN, T_IN + IN_T)) * (1 - ease.inOutSine(seg(t, T_OUT, T_OUT + OUT_T)));
  const popAge = wrap(t - (T_OUT + OUT_T), D), pop = popAge < 1.0 ? 4.4 * spring(popAge, 1.8, 4.6) : 0;
  return {
    a, p, retract, popAge, pop,
    by: -0.9 * Math.abs(Math.sin(p)) + 0.9 * retract,
    out: 2.2 * Math.sin(a) * (1 - retract) - 11 * retract + pop,
    hbob: Math.sin(a * 2 + 0.6) * 0.8 * (1 - retract),
    blink: retract > 0.45 || (t > 2.3 && t < 2.39),
    look: Math.cos(a) > 0.3 ? 1 : Math.cos(a) < -0.3 ? -1 : 0,
    wag: Math.sin(a * 2 + 1) * 1.3 * (1 - retract),
  };
}

const inDome = (x, y, by) => {
  if (y > YB + by) return false;
  const dx = (x - CX) / RX, dy = (y - YB - by) / RY;
  return dx * dx + dy * dy <= 1;
};

function leg(g, S, x, lift, dark) {
  g.ellipse(x, -3.4 - lift * 0.5, 3.1, 3.8, (nx, ny) => {
    if (ny > 0.4) return dark ? S[0] : S[1];
    return nx < -0.15 ? (dark ? S[2] : S[3]) : dark ? S[1] : S[2];
  });
  // two toe lines at the foot
  g.line(x - 1.4, -0.6 - lift * 0.5, x + 1.4, -0.6 - lift * 0.5, dark ? S[0] : S[1]);
  g.line(x - 0.6, -1.6 - lift * 0.5, x + 0.6, -1.6 - lift * 0.5, dark ? S[1] : S[2]);
}

function shell(g, C, B, Pz) {
  const by = Pz.by, cx = CX, yb = YB + by;
  // the pale rim under the dome, plated around
  g.ellipse(cx, yb + 0.6, RX * 0.97, 2.6, (nx, ny) => {
    if (ny > 0.35) return (Math.floor((nx + 1) * 6) % 2) ? B[0] : B[1];
    return ny > -0.2 ? B[1] : B[2];
  });
  const gx = cx - 7 + 4.5 * Math.sin(Pz.a), gy = yb - RY * 0.66;
  g.shade(cx - RX - 1, yb - RY - 1, cx + RX + 1, yb + 1, (x, y) => {
    if (!inDome(x, y, by)) return 0;
    const nx = (x - cx) / RX, ny = (y - yb) / RY, l = nx * -0.55 + ny * -0.62;
    let i = l > 0.42 ? 5 : l > 0.12 ? 4 : nx * 0.55 + ny * 0.6 > 0.35 ? 2 : 3;
    // voronoi scutes: dark seams between plates, each plate domed a little lighter at its heart
    let d1 = Infinity, d2 = Infinity;
    for (const [sx, sy] of SCUTES) {
      const d = Math.hypot(x - cx - sx, y - yb - sy);
      if (d < d1) d2 = d1, d1 = d; else if (d < d2) d2 = d;
    }
    if (d2 - d1 < 0.85) i = Math.min(i, l > 0.15 ? 2 : 1);
    else if (d1 < 1.7) i = Math.min(6, i + 1);
    if (nx < 0.25 && !inDome(x - 1.2, y - 1.4, by)) i = 6;
    if (nx > 0.2 && ny > 0.1 && !inDome(x + 1.4, y + 1.2, by)) i = 1;
    // a gloss sliding over the dome
    if (Math.hypot(x - gx, (y - gy) * 1.4) < 1.2) i = 6;
    return C[i];
  });
}

function head(g, C, S, Pz) {
  const by = Pz.by, hx = 19.5 + Pz.out, hy = -17.5 + by + Pz.hbob;
  const n0 = [CX + RX - 4, YB + by - 3.2], n1 = [hx - 1.5, hy + 1];
  // neck: a thick tube from under the shell lip, with a few scale spots
  g.tube([n0, n1], (u) => lerp(3.6, 3.1, u), (u, v) => (v > 0.55 ? S[1] : S[2]));
  for (let i = 1; i <= 3; i++) {
    const u = i / 4, x = lerp(n0[0], n1[0], u), y = lerp(n0[1], n1[1], u) + 0.6;
    g.set(x, y, S[1]); g.set(x + 1, y - 1, S[1]);
  }
  // the head: lit on top, a jaw line, one bright eye, a nostril
  g.shade(hx - 5.5, hy - 5.5, hx + 6, hy + 5, (x, y) => {
    const nx = (x - hx) / 5.0, ny = (y - hy) / 4.3;
    if (nx * nx + ny * ny > 1) return 0;
    const l = nx * -0.55 + ny * -0.62;
    let i = l > 0.42 ? 3 : l > 0.05 ? 2 : 1;
    if (ny > 0.45) i = 0;
    return S[i];
  });
  // mouth and nostril
  g.line(hx + 2.2, hy + 1.8, hx + 4.4, hy + 1.3, S[0]);
  g.set(hx + 3.8, hy - 0.8, S[0]);
  // eye
  const ex = Math.round(hx + 1.4), ey = Math.round(hy - 1.6);
  if (Pz.blink) g.line(ex, ey + 1, ex + 1, ey + 1, S[0]);
  else {
    for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(ex + xx, ey + yy, C[0]);
    g.set(ex + (Pz.look < 0 ? 0 : 1), ey + (Pz.look > 0 ? 1 : 0), C[6]);
  }
  return { ex, ey, hx, hy };
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), S = fit(o.skin, 4), B = fit(o.belly, 3), Pz = pose(t);
  const g = GRID, by = Pz.by, r = Pz.retract;
  g.clear();
  // far-side legs, then the tail, the near legs, the neck and head, the shell over the lot
  const farF = 14.5, farB = -11.5, nearF = 11.5, nearB = -14;
  const step = (ph) => ({ lift: Math.max(0, Math.sin(ph)) * 1.7 * (1 - r) + r * 1.6, dx: Math.cos(ph) * 1.7 * (1 - r) });
  const fF = step(Pz.p + Math.PI), fB = step(Pz.p), nF = step(Pz.p), nB = step(Pz.p + Math.PI);
  leg(g, S, farF + fF.dx - r * 1.6, fF.lift, true);
  leg(g, S, farB + fB.dx + r * 1.6, fB.lift, true);
  // tail
  g.tube([[CX - RX + 2, YB + by - 2.6], [CX - RX - 4.5 + Pz.wag, YB + by - 1.4]], (u) => lerp(2.2, 0.7, u), (u, v) => (v > 0.55 ? S[0] : S[2]));
  leg(g, S, nearF + nF.dx - r * 1.6, nF.lift, false);
  leg(g, S, nearB + nB.dx + r * 1.6, nB.lift, false);
  const eye = head(g, C, S, Pz);
  shell(g, C, B, Pz);
  g.outline(C[0]);
  g.draw(p);
  // dust puffs kicked up by the slow steps
  cycle(t, D, 4, o.seed * 5 + 1, (r0) => r0.range(0.6, 1.0), (age, L, r0, i) => {
    const k = age / L, x = r0.sign() * r0.range(8, 18) + r0.sign() * 3 * age, y = -1.2 - r0.range(1, 3.5) * age;
    const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.2);
    p.disc(x, y, r0.range(1.5, 2.8), DUST, (d) => 0.24 * a * (1 - d * 0.5));
  });
  // slow motes drifting up around the shell
  cycle(t, D, 4, o.seed * 17 + 3, (r0) => r0.range(1.4, 2.2), (age, L, r0, i) => {
    const k = age / L, x = r0.range(-22, 16) + Math.sin(age * 1.6 + i * 1.7) * 2.2, y = -4 - k * r0.range(12, 22);
    const a = Math.min(1, k * 5) * Math.min(1, (1 - k) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 6 + i);
    p.dot(x, y, tw > 0.8 ? C[6] : C[5], a * 0.8);
    p.glow(x, y, 6, C[5], 0.2 * a * tw);
  });
  // the head popping back out: a little glint and a ring of motes
  if (Pz.popAge < 0.4) {
    const k = Pz.popAge / 0.4, fade = (1 - k) * (1 - k);
    sparkle(p, eye.hx + 5.5, eye.hy - 1, 1 + 2 * fade, C[6], B[2], 0.6 * fade);
    for (let i = 0; i < 5; i++) {
      const an = (i / 5) * TAU + 0.6, d = 5 + 6 * ease.outCubic(k);
      p.dot(eye.hx + 1 + Math.cos(an) * d, eye.hy + Math.sin(an) * d, C[6], fade);
      p.glow(eye.hx + 1 + Math.cos(an) * d, eye.hy + Math.sin(an) * d, 5, C[5], 0.24 * fade);
    }
  }
  // a glint sliding over the dome, and a warm glow on the shell
  const k = Math.max(Math.sin(Math.PI * seg(t, 0.5, 0.85)), Math.sin(Math.PI * seg(t, 2.55, 2.9)));
  if (k > 0.04) sparkle(p, CX - 7.5, YB + by - RY * 0.72, 1 + 2 * k, C[6], B[2], 0.55 * k);
  p.glow(eye.ex, eye.ey, 6, C[6], 0.25 * (1 - r));
  p.glow(CX, YB + by - 8, 40, C[3], 0.16);
  p.glow(CX, YB + by - 2, 20, B[1], 0.08);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t);
  shadow(p, CX + 1, 0, 18.5, 2.5, C[0], 0.52 - 0.12 * Math.abs(Pz.by));
  p.glow(CX, -1, 28, C[4], 0.08);
}
