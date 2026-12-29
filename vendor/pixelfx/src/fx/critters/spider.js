import { fit, hex, seg, wrap, lerp, rng, cycle, sparkle, TAU } from "../../core/index.js";
import { Grid, shift, shadow, spring } from "./_lib.js";

export const meta = {
  name: "Spider",
  desc: "A fuzzy spider skitters on eight legs, a glowing hourglass on its abdomen: it glances, blinks, then springs forward with fangs bared, landing in dust as its hourglass flashes.",
  tags: ["critter", "spider", "bug", "monster", "ground", "loop"],
  size: [104, 64],
  origin: [52, 54],
  duration: 2.0,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#120a1a", "#241436", "#3c2258", "#5c3682", "#8454b0", "#b088d8", "#e8d0ff"],
    accent: ["#4a0a0a", "#d8281c", "#ff9a48"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-28, -30, 56, 32), DUST = hex("#8a7f92");
const FOOT = [-20, -11, 9, 17], HIP = [-7, -3, 5, 8];
const T_LEAP = 0.86, LEAP_T = 0.36, HOP = 7;

function pose(t) {
  const a = (t / D) * TAU, p = a * 2;
  const q = seg(t, T_LEAP, T_LEAP + LEAP_T), air = q > 0 && q < 1;
  const landAge = wrap(t - (T_LEAP + LEAP_T), D), land = landAge < 0.75;
  const hop = air ? -HOP * 4 * q * (1 - q) : 0;
  const dip = land ? -2.2 * spring(landAge, 2.6, 6.5) : 0;
  return {
    a, p, q, air, landAge, land,
    bx: 4.2 * Math.sin(a) + (air ? 5 * Math.sin(Math.PI * q) : 0),
    by: -0.9 * Math.abs(Math.sin(p)) + hop + dip,
    tuck: air ? Math.sin(Math.PI * q) : 0,
    blink: (t > 0.38 && t < 0.46) || (t > 1.66 && t < 1.74),
    look: t < 0.32 ? 0 : t < 1.25 ? 1 : t < 1.7 ? -1 : 0,
    fang: air ? Math.sin(Math.PI * q) : 0,
    flash: t > T_LEAP + LEAP_T && t < T_LEAP + LEAP_T + 0.18 ? Math.sin(Math.PI * seg(t, T_LEAP + LEAP_T, T_LEAP + LEAP_T + 0.18)) : 0,
  };
}

// a leg bent at a high knee: cols = [shade, mid, light]
function leg(g, cols, hx, hy, fx, fy, lift) {
  const kx = lerp(hx, fx, 0.42), ky = hy - 6.6 - lift * 0.35;
  g.tube([[hx, hy], [kx, ky], [fx, fy]], (u) => lerp(1.25, 0.65, u), (u, v) => (v > 0.6 ? cols[0] : u < 0.55 ? cols[2] : cols[1]));
  g.set(fx, fy - 1, cols[2]);
}

function body(g, C, A, Pz) {
  const { bx, by, look, blink, fang } = Pz;
  // spinnerets at the back
  for (const [ox, oy] of [[-12.4, -9.0], [-12.0, -11.4]]) g.ellipse(bx + ox, by + oy, 1.6, 1.3, C[2]);
  // abdomen, lit from the upper left
  g.ellipse(bx - 3.5, by - 11.5, 9.6, 7.6, (nx, ny) => {
    const l = nx * -0.55 + ny * -0.62;
    return l > 0.42 ? C[5] : l > 0.12 ? C[4] : nx * 0.5 + ny * 0.55 > 0.35 ? C[2] : C[3];
  });
  // the hourglass marking, glowing at its heart
  g.shade(bx - 12, by - 18, bx + 5, by - 5, (x, y) => {
    const dx = x - (bx - 3.5), dy = y - (by - 11.5), w = 2.6 * (1 - Math.abs(dy) / 4.2);
    if (Math.abs(dy) > 4.2 || Math.abs(dx) > w) return 0;
    if (Math.abs(dx) > w - 0.8) return A[0];
    return Math.abs(dx) < w * 0.45 ? A[2] : A[1];
  });
  // cephalothorax
  g.ellipse(bx + 7.4, by - 10.2, 5.6, 4.8, (nx, ny) => {
    const l = nx * -0.55 + ny * -0.62;
    return l > 0.4 ? C[5] : l > 0.1 ? C[4] : nx * 0.5 + ny * 0.55 > 0.35 ? C[2] : C[3];
  });
  // fuzz on its back, swaying with the gait
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2, hx = bx - 3.5 + u * 5, hy = by - 11.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 7.2;
    g.line(hx, hy, hx + Math.sin(Pz.p + i * 0.9) * 0.9, hy - 2.2, C[4]);
  }
  // eyes: two big, two small; they glance about and blink
  const e1x = bx + 9.4, e1y = by - 11.2, e2x = bx + 11.8, e2y = by - 10.6;
  if (blink) {
    g.line(e1x, e1y + 1, e1x + 1.6, e1y + 1, C[0]);
    g.line(e2x, e2y + 1, e2x + 1.4, e2y + 1, C[0]);
  } else {
    for (const [ex, ey, w] of [[e1x, e1y, 2], [e2x, e2y, 2]]) {
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < w; xx++) g.set(ex + xx, ey + yy, C[0]);
      g.set(ex + (look < 0 ? 0 : 1), ey + (look > 0 ? 1 : 0), A[2]);
    }
    g.set(e1x + 2.4, e1y - 2.4, C[0]); g.set(e1x + 3.6, e1y - 1.8, C[0]);
    g.set(e1x + 2.8, e1y - 3.4, A[2]);
  }
  // fangs flexing, bared in the leap
  const fw = Math.sin(Pz.p * 2) * 0.5 + fang * 1.0;
  g.line(bx + 9.4, by - 7.2, bx + 9.7 + fw, by - 5.2 - fang * 0.6, C[2]);
  g.line(bx + 11.6, by - 7.0, bx + 11.9 + fw, by - 5.0 - fang * 0.6, C[2]);
  g.set(bx + 9.7 + fw, by - 5.2 - fang * 0.6, A[1]); g.set(bx + 11.9 + fw, by - 5.0 - fang * 0.6, A[1]);
  g.set(bx + 10.8, by - 5.6 - fang * 0.6, A[2]);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), A = fit(o.accent, 3), Pz = pose(t);
  const g = GRID, { bx, by, p: gp } = Pz, tk = Pz.tuck;
  g.clear();
  // far-side legs, behind the body
  for (let i = 0; i < 4; i++) {
    const ph = gp + (i % 2) * Math.PI + Math.PI / 2, lift = Math.max(0, Math.sin(ph)) * 2.2 * (1 - tk);
    const fx = lerp(bx + FOOT[i] + Math.cos(ph) * 2.2 + 0.8, bx + HIP[i] * 1.5 + 0.6, tk);
    const fy = lerp(-0.5 - lift, by - 5.5, tk);
    leg(g, [C[1], C[2], C[2]], bx + HIP[i] + 0.6, by - 9.2, fx, fy, lift);
  }
  body(g, C, A, Pz);
  // near-side legs, stepping
  for (let i = 0; i < 4; i++) {
    const ph = gp + (i % 2) * Math.PI, lift = Math.max(0, Math.sin(ph)) * 2.4 * (1 - tk);
    const fx = lerp(bx + FOOT[i] + Math.cos(ph) * 2.4, bx + HIP[i] * 1.6, tk);
    const fy = lerp(-0.4 - lift, by - 5.0, tk);
    leg(g, [C[2], C[3], C[5]], bx + HIP[i], by - 9.0, fx, fy, lift);
  }
  g.outline(C[0]);
  g.draw(p);
  // dust puffs under its feet
  cycle(t, D, 5, o.seed * 3 + 1, (r) => r.range(0.5, 0.9), (age, L, r, i) => {
    const k = age / L, x = bx + r.range(-17, 17) + r.range(-4, 4) * age, y = -1.2 - r.range(1, 4) * age;
    const a = Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.4);
    p.disc(x, y, r.range(1.4, 2.6), DUST, (d) => 0.26 * a * (1 - d * 0.5));
  });
  // dust kicked out on landing
  if (Pz.landAge < 0.55) {
    const k = Pz.landAge / 0.55, a0 = Math.min(1, Pz.landAge * 14) * Math.min(1, (1 - k) * 2.2);
    for (let i = 0; i < 10; i++) {
      const r = rng(o.seed, i, 613), s = r.sign(), sp = r.range(10, 28);
      const x = bx + s * (5 + r.range(0, 8) + (sp * (1 - Math.exp(-Pz.landAge * 4))) / 4), y = -1.2 - r.range(0.4, 2.6) * Pz.landAge;
      p.disc(x, y, r.range(1.4, 2.8), DUST, (d) => 0.26 * a0 * (1 - d * 0.5));
    }
  }
  // light: the marking and the eyes glow, the eyes flash on landing
  p.glow(bx - 3.5, by - 11.5, 18 + 8 * Pz.flash, A[1], 0.15 + 0.24 * Pz.flash);
  p.glow(bx + 10.6, by - 11, 9, A[2], 0.22 + 0.5 * Pz.flash);
  p.glow(bx, by - 12, 30, C[3], 0.1);
  if (Pz.flash > 0.05) sparkle(p, bx + 10.8, by - 11, 1 + 2 * Pz.flash, A[2], C[6], 0.55 * Pz.flash);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t), hgt = Math.min(1, Math.max(0, (-Pz.by - 1) / HOP));
  shadow(p, Pz.bx, 0, 15 * (1 - 0.3 * hgt), 2, C[0], 0.5 - 0.2 * hgt);
  p.glow(Pz.bx, -1, 22, C[4], 0.06);
}
