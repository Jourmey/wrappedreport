import { fit, hex, wrap, lerp, seg, ease, bump, rng, cycle, P, TAU } from "../../core/index.js";
import { Grid, Swarm, shift, shadow, spring, tongue } from "./_lib.js";

export const meta = {
  name: "Fox",
  desc: "A spirit fox idles with a ghost-flame on its tail tip, glances about and blinks, then crouches and pounces, landing with a squash and dust as the flame flares and embers drift up.",
  tags: ["critter", "fox", "spirit", "animal", "pounce", "ground", "loop"],
  size: [112, 84],
  origin: [56, 74],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#2a1206", "#5a2a0c", "#8a4212", "#c0621c", "#ec8828", "#ffb050", "#ffe0a0"],
    belly: ["#8a6a4a", "#d8b888", "#fff0d0"],
    accent: ["#1a100c", "#3a2418", "#5a3a24"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-36, -48, 72, 52), SWARM = new Swarm();
const T_CROUCH = 1.05, T_UP = 1.35, T_LAND = 1.95, HOP = 15;
const DUST = hex("#8a7f92");

// the pose at loop time t: idle breath and tail sway, a crouch, a pounce, a squashed landing that springs out
function pose(t) {
  const a = (t / D) * TAU, u = wrap(t - 0.5, D);
  const tw = u < 0.42 ? Math.exp(-u * 15) * Math.sin(u * TAU * 5) : 0; // one ear flick
  let by = 0, rot = 0, sq = 0, air = 0, leg = 0, land = 9;
  if (t >= T_LAND) land = t - T_LAND;
  if (t >= T_CROUCH && t < T_UP) {
    const k = ease.inOutSine(seg(t, T_CROUCH, T_UP));
    sq = -0.15 * k;
    rot = -0.12 * k;
  } else if (t >= T_UP && t < T_LAND) {
    const q = (t - T_UP) / (T_LAND - T_UP);
    by = -HOP * 4 * q * (1 - q);
    rot = lerp(0.4, -0.26, q);
    sq = lerp(0.15, 0.02, Math.min(1, q * 2));
    air = 1;
    leg = q < 0.72 ? 1 : 1 - (q - 0.72) / 0.28;
  } else if (land < 1.0) {
    sq = -0.2 * spring(land, 2.5, 6.5);
    rot = -0.07 * Math.exp(-land * 7);
  }
  const breathe = Math.sin(a * 2);
  const idle = Math.sin(a * 2 + 0.3) * 0.8 + 1.2 * bump(t, 0.55, 1.1) * Math.sin((t - 0.55) * TAU * 2.2);
  const wag = air ? 1.6 : idle + (land < 0.9 ? Math.sin(land * TAU * 2) * Math.exp(-land * 3) : 0);
  return {
    a, by, rot, sq, air, leg, breathe, tw, wag, land,
    blink: (t > 0.8 && t < 0.88) || (t > 2.55 && t < 2.63),
    look: t < 0.45 ? 0 : t < 1.0 ? 1 : t < 2.45 ? -1 : 0,
    flare: air ? 1 : land < 0.5 ? 1 - land * 2 : 0,
  };
}

// a leg in the fox's own frame: hip, bent knee, paw; dark for the far side
function foxLeg(g, C, A, F, x, footX, footY, dark) {
  const hip = F(x, -9.2), knee = F(x + (footX - x) * 0.38, -5.2), foot = F(footX, footY);
  g.tube([hip, knee, foot], (u) => lerp(2.7, 1.7, u), (u, v) => {
    if (u > 0.6) return v > 0.55 ? A[0] : A[1];
    return v > 0.55 ? (dark ? C[1] : C[2]) : u < 0.4 ? (dark ? C[2] : C[4]) : dark ? C[1] : C[3];
  });
  const paw = F(footX + 0.5, footY - 0.4);
  g.ellipse(paw[0], paw[1], 2.6, 1.5, (nx, ny) => (ny < -0.2 ? A[2] : ny > 0.35 ? A[0] : A[1]));
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), B = fit(o.belly, 3), A = fit(o.accent, 3), Pz = pose(t);
  const g = GRID, cs = Math.cos(Pz.rot), sn = Math.sin(Pz.rot), sx = 1 - Pz.sq * 0.6, sy = 1 + Pz.sq;
  // the fox's own frame: feet at (0, 0), squashed, turned, lifted
  const local = (x, y) => { const dy = y - Pz.by; return [(x * cs + dy * sn) / sx, (-x * sn + dy * cs) / sy]; };
  const F = (u, v) => [u * sx * cs - v * sy * sn, u * sx * sn + v * sy * cs + Pz.by];
  // screen-space bounding box of a local rectangle, so shade regions follow the pose
  const box = (x0, y0, x1, y1) => {
    const pts = [F(x0, y0), F(x1, y0), F(x0, y1), F(x1, y1)];
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return [Math.floor(Math.min(...xs)) - 1, Math.floor(Math.min(...ys)) - 1, Math.ceil(Math.max(...xs)) + 1, Math.ceil(Math.max(...ys)) + 1];
  };
  const k = Pz.leg;
  g.clear();

  // far-side legs (tucked under in the air, kicked back when leaping)
  foxLeg(g, C, A, F, -6.4, lerp(-6.2, -11.8, k), lerp(-1.2, -4.4, k), true);
  foxLeg(g, C, A, F, 12.0, lerp(12.4, 13.6, k), lerp(-1.2, -5.2, k), true);

  // tail: a big brush sweeping up behind, white at the tip; it streams out flat through the leap
  const TB = [[-11, -16], [-16, -21.5], [-21, -27.5], [-25, -33.5]];
  const TA = [[-11, -17], [-19, -21.5], [-27, -23], [-33, -21.5]];
  const tp = TB.map(([x, y], i) => {
    const u = i / 3, gx = lerp(x, TA[i][0], k) + Pz.wag * 2.0 * u * u, gy = lerp(y, TA[i][1], k) - 0.5 * Math.abs(Pz.wag) * u;
    return F(gx, gy);
  });
  g.tube(tp, (u) => lerp(4.2, 1.9, u) + 1.4 * Math.sin(Math.PI * u), (u, v) => {
    if (u > 0.66) return v > 0.58 ? B[0] : u > 0.86 ? B[1] : B[2];
    return v > 0.58 ? C[2] : u < 0.45 ? C[4] : C[3];
  });

  // body and the cream ruff at the chest
  const by = 0.4 * Pz.breathe * (1 - k);
  const anyB = (x, y) => ((x + 2) / 13.5) ** 2 + ((y + 15 + by) / 8.2) ** 2 <= 1 || ((x - 8.5) / 5.6) ** 2 + ((y + 19.5 + by) / 6.4) ** 2 <= 1;
  g.shade(...box(-18, -31, 17, -2), (x, y) => {
    const [u, v] = local(x, y);
    if (!anyB(u, v)) return 0;
    const lit = !anyB(u - 1.5, v - 1.6), shade = !anyB(u + 1.8, v + 1.6);
    const cream = ((u - 8.5) / 5.6) ** 2 + ((v + 19.5 + by) / 6.4) ** 2 <= 1 || (((u - 2) / 9.5) ** 2 + ((v + 13 + by) / 4.6) ** 2 <= 1 && v > -16 - by);
    if (cream) return shade ? B[0] : lit ? B[2] : B[1];
    let i = 3;
    if (shade) i = 1;
    else if (!anyB(u + 1.2, v + 1.2)) i = 2;
    if (lit) i = 5;
    else if (!anyB(u - 2.6, v - 2.6)) i = 4;
    return C[i];
  });

  // near-side legs
  foxLeg(g, C, A, F, -9.8, lerp(-9.4, -14.8, k), lerp(-1.0, -4.2, k), false);
  foxLeg(g, C, A, F, 8.6, lerp(9.0, 10.2, k), lerp(-1.0, -5.6, k), false);

  // head: ears first, then the skull and snout
  const hx = 14.5 + 1.2 * Math.sin(Pz.a) * (1 - k) + 1.6 * k, hy = -25.5 - by + 0.5 * Pz.breathe * (1 - k);
  const tri = (pts, c) => g.poly(pts.map(([u, v]) => F(u, v)), c);
  const ear = (a, b, tip) => {
    tri([a, b, tip], C[3]);
    const mx = (a[0] + b[0] + tip[0]) / 3, my = (a[1] + b[1] + tip[1]) / 3;
    tri([a, b, tip].map(([x, y]) => [mx + (x - mx) * 0.55, my + (y - my) * 0.55]), B[1]);
    const tp2 = F(tip[0], tip[1]);
    g.set(tp2[0], tp2[1], C[5]);
  };
  ear([hx - 6.4, hy - 3.4], [hx - 2.4, hy - 5.6], [hx - 5.2 - 1.2 * Pz.tw, hy - 11.0 - 0.6 * Pz.tw]);
  ear([hx + 0.6, hy - 5.8], [hx + 4.8, hy - 4.4], [hx + 3.6 + 1.4 * Pz.tw, hy - 10.8 - 0.5 * Pz.tw]);
  const inHead = (x, y) => ((x - hx) / 7.2) ** 2 + ((y - hy) / 6.4) ** 2 <= 1;
  const snout = (x, y) => {
    const q = (x - (hx + 4)) / 7.2;
    if (q < 0 || q > 1) return false;
    const cy = hy + 1.4 + q * 0.8;
    return Math.abs(y - cy) <= lerp(3.4, 1.1, q);
  };
  const anyH = (x, y) => inHead(x, y) || snout(x, y);
  g.shade(...box(hx - 10, hy - 8, hx + 14, hy + 8), (x, y) => {
    const [u, v] = local(x, y);
    if (!anyH(u, v)) return 0;
    const lit = !anyH(u - 1.5, v - 1.6), shade = !anyH(u + 1.8, v + 1.6);
    const cream = ((u - (hx + 2.5)) / 4.6) ** 2 + ((v - (hy + 2.8)) / 3.0) ** 2 <= 1 || (snout(u, v) && v > hy + 1.6);
    if (cream) return shade ? B[0] : lit ? B[2] : B[1];
    let i = 3;
    if (shade) i = 1;
    else if (!anyH(u + 1.2, v + 1.2)) i = 2;
    if (lit) i = 5;
    else if (!anyH(u - 2.4, v - 2.4)) i = 4;
    return C[i];
  });
  // nose, mouth, eye
  const n0 = F(hx + 10.4, hy + 1.4), nx = Math.round(n0[0]), ny = Math.round(n0[1]);
  g.set(nx, ny, A[0]); g.set(nx + 1, ny, A[0]); g.set(nx, ny + 1, A[0]); g.set(nx + 1, ny + 1, A[0]);
  g.set(nx, ny, A[2]);
  const m0 = F(hx + 6.2, hy + 4.4), m1 = F(hx + 9.4, hy + 4.0);
  g.line(m0[0], m0[1], m1[0], m1[1], C[1]);
  const e0 = F(hx + 2.0, hy - 2.0), ex = Math.round(e0[0]), ey = Math.round(e0[1]);
  if (Pz.blink) g.line(ex, ey + 1, ex + 1, ey + 1, C[0]);
  else {
    for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(ex + xx, ey + yy, C[0]);
    g.set(ex + (Pz.look < 0 ? 0 : 1), ey + (Pz.look > 0 ? 1 : 0), B[2]);
  }
  g.outline(C[0]);
  g.draw(p);

  // the spirit flame on the tail tip: a flickering tongue, brighter as it leaps, plus its glow
  const tip = tp[3], heat = [C[6], C[6], C[5], C[5], C[4], C[4], C[3], C[2], C[1]];
  const fh = (6.5 + 1.6 * Math.sin((t / D) * TAU * 5) + 3 * Pz.flare) * (0.6 + 0.4 * k + 0.4 * (1 - k));
  const fx = tip[0] - 1.5, fy = tip[1] + 1.5;
  tongue(p, fx, fy, fh, 2.3 + 0.5 * Pz.flare, Pz.wag * 1.4 - 1.2, t, D, 3 + o.seed, heat);
  p.glow(fx, fy - fh * 0.4, 16 + 8 * Pz.flare, C[4], 0.34 + 0.2 * Pz.flare);
  p.glow(fx, fy - fh * 0.3, 6, C[6], 0.3);
  // embers rising off the flame
  cycle(t, D, 6, o.seed * 11 + 1, (r) => r.range(1.2, 2.0), (age, L, r, i) => {
    const q = age / L, x = fx + r.range(-5, 5) + Math.sin(age * 2.4 + i * 1.5) * 2.4, y = fy - fh * 0.5 - q * r.range(14, 26);
    const a = Math.min(1, q * 6) * Math.min(1, (1 - q) * 2.4), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 2.1);
    p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
    p.glow(x, y, 7, C[5], 0.3 * a * tw);
  });
  // warm motes drifting up around it
  cycle(t, D, 5, o.seed * 11 + 2, (r) => r.range(1.5, 2.2), (age, L, r, i) => {
    const q = age / L, x = r.range(-24, 22) + Math.sin(age * 1.8 + i * 1.5) * 2.6, y = -6 - q * r.range(16, 28) + Math.cos(age * 1.3 + i) * 1.4;
    const a = Math.min(1, q * 5) * Math.min(1, (1 - q) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 2.1);
    p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
    p.glow(x, y, 7, C[5], 0.26 * a * tw);
  });
  // dust thrown up on landing
  const sw = SWARM.begin(t), la = wrap(t - T_LAND, D);
  if (la < 1.0) {
    for (let i = 0; i < 14; i++) {
      const r = rng(o.seed, i, 512), L = r.range(0.55, 1.0), s = r.sign(), v = r.range(20, 58);
      if (la > L) continue;
      const x = s * (8 + (v / 3.6) * (1 - Math.exp(-la * 3.6))), y = -1.5 - r.range(1, 4.5) * la;
      sw.add(P.SMOKE, x, y, 0, 0, la, L, DUST, r.range(2.2, 4.0), 2);
    }
  }
  sw.draw(p);
  // light: a warm glow on the fur and in the eye
  p.glow(2, -18, 46, C[4], 0.16);
  p.glow(e0[0] + 0.5, e0[1] + 0.5, 7, C[6], 0.26);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t), hgt = Math.min(1, -Pz.by / HOP);
  shadow(p, 0, 0, 19 * (1 - 0.35 * hgt), 2.5, C[0], 0.5 - 0.22 * hgt);
  p.glow(0, -1, 30, C[4], 0.08);
}
