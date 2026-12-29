import { fit, hex, wrap, lerp, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, shadow, spring } from "./_lib.js";

export const meta = {
  name: "Mushroom",
  desc: "A little walking mushroom steps under a broad spotted cap that lags and wobbles, shimmies loose a puff of glowing spores, hops with a squash and blinks about.",
  tags: ["critter", "mushroom", "plant", "walk", "ground", "loop"],
  size: [96, 88],
  origin: [48, 78],
  duration: 2.8,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#2a0a0e", "#5e1418", "#96241e", "#c83a2a", "#ec5a3c", "#ff8a60", "#ffc8a0"],
    stem: ["#5a4a36", "#a8906e", "#e8d4ac"],
    spots: ["#e8c8a8", "#fff0d8", "#ffffff"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-22, -44, 44, 46), DUST = hex("#8a7f92");
const T_SHIMMY = 1.15, T_HOP = 2.05, HOP_T = 0.42, HOP = 6;
const CAP_Y = -20, RX = 16.5, RY = 13.5;
const SPOTS = [[-7.5, -8.2, 2.9], [1.5, -10.4, 2.4], [8.6, -6.6, 2.7], [-0.6, -4.4, 1.9], [-12.2, -4.2, 1.5], [12.6, -3.4, 1.4]];

// two steps a loop, a shimmy that rings out and dies, then a happy hop and a springy landing
function pose(t) {
  const p = (t / D) * TAU * 2, shimAge = wrap(t - T_SHIMMY, D);
  const shim = shimAge < 1.05 ? Math.exp(-shimAge * 4.4) * Math.sin(shimAge * TAU * 3) : 0;
  const hq = seg(t, T_HOP, T_HOP + HOP_T), air = hq > 0 && hq < 1;
  const hopY = air ? -HOP * 4 * hq * (1 - hq) : 0;
  const landAge = wrap(t - (T_HOP + HOP_T), D), land = landAge < 0.9;
  const sq = air ? 0.14 * Math.sin(Math.PI * hq) : land ? -0.15 * spring(landAge, 2.6, 6.5) : 0;
  const topShift = sq * 9;
  const lag = Math.sin(p - 0.7) * (air || land ? 0.35 : 1);
  const capLagY = air ? 1.9 * Math.sin(Math.PI * hq) * (hq < 0.55 ? 1 : -0.8) : land ? 2.0 * spring(landAge, 3.2, 5.5) : 0;
  return {
    p, shimAge, shim, air, hq, landAge, land, sq, topShift,
    by: -1.6 * Math.abs(Math.sin(p)) + hopY,
    capDx: 1.0 * lag + 2.6 * shim,
    capDy: 1.1 * lag + 2.2 * shim + capLagY,
    capSq: 0.045 * lag + 0.05 * Math.abs(shim) - 0.05 * sq,
    blink: (t > 0.72 && t < 0.8) || (t > 2.52 && t < 2.6),
    look: t < 0.7 ? 0 : t < 1.45 ? 1 : t < 2.3 ? -1 : 0,
  };
}

function mushroom(g, C, St, Sp, Pz) {
  g.clear();
  const by = Pz.by, airK = Pz.air ? Math.sin(Math.PI * Pz.hq) : 0;
  // feet: stubby, stepping in turn, tucked up in the air
  for (const s of [-1, 1]) {
    const ph = Pz.p + (s < 0 ? 0 : Math.PI), lift = Math.max(0, Math.sin(ph)) * 2.4 + airK * 2.2;
    const fx = s * (4.6 - airK * 1.0) + Math.cos(ph) * 0.8 * (1 - airK), fy = by - 1.2 - lift;
    g.ellipse(fx, fy, 3.1, 1.8, (nx, ny) => (ny < -0.3 ? St[2] : ny > 0.4 ? St[0] : St[1]));
    g.set(fx - 0.8, fy - 1.2, St[2]);
  }
  // stem: a pale column lit from the upper left, in the cap's shadow up top, with a soft foot
  const top = -21 + by + Pz.topShift, bot = by - 0.4;
  g.shade(-11, top - 1, 11, bot + 2, (x, y) => {
    if (y < top || y > bot) return 0;
    const v = (bot - y) / (bot - top), hw = (lerp(7.3, 5.1, v) - (y > bot - 2 ? 2.4 * (y - (bot - 2)) ** 2 : 0)) * (1 - Pz.sq * 0.8);
    if (Math.abs(x) > hw) return 0;
    const u = x / hw;
    let i = u < -0.35 ? 2 : u > 0.45 ? 0 : 1;
    if (y < top + 4.5) i = Math.min(i, 1);
    if (y < top + 1.5) i = 0;
    return St[i];
  });
  // little arms swinging with the step, raised for the hop
  for (const s of [-1, 1]) {
    const ax = s * (7.7 + airK * 1.4), ay = -11.5 + by + Pz.topShift * 0.6 + Math.sin(Pz.p * 2 + (s < 0 ? 0 : 1.4)) * 0.7 * (1 - airK) - airK * 2.0;
    g.ellipse(ax, ay, 1.8, 1.4, St[1]);
    g.set(ax - 0.6, ay - 0.6, St[2]);
  }
  // the cap: broad dome, lit top-left, dark under the rim, pale spots riding the squash
  const cx = Pz.capDx, base = CAP_Y + Pz.capDy + by + Pz.topShift;
  const rx = RX * (1 + Pz.capSq * 0.55), ry = RY * (1 - Pz.capSq);
  const inC = (x, y) => {
    if (y > base || y < base - ry) return false;
    const dx = (x - cx) / rx, dy = (y - base) / ry;
    return dx * dx + dy * dy <= 1;
  };
  g.shade(-21, base - ry - 1, 21, base + 3, (x, y) => {
    if (y > base) {
      // the underside lip: gills in shadow
      const u = (x - cx) / (rx * 0.74), v = (y - base) / 1.8;
      if (u * u + v * v > 1) return 0;
      if (v > 0.55) return C[0];
      return Math.round((x - cx) / 2) & 1 ? C[1] : C[2];
    }
    if (!inC(x, y)) return 0;
    let i = 3;
    if (!inC(x + 2.8, y + 1.8)) i = 1;
    else if (!inC(x + 1.4, y + 0.9) && x > cx - 2) i = 2;
    if (!inC(x - 2.6, y - 2.6)) i = 5;
    if (!inC(x - 1.1, y - 1.1) && y < base - ry * 0.4) i = 6;
    if (i === 3 && inC(x - 4.5, y - 4.5)) i = 4;
    let sc = 0;
    for (const [sdx, sdy, sr] of SPOTS) {
      const sx = cx + sdx * (rx / RX), sy = base + sdy * (ry / RY), d = Math.hypot(x - sx, y - sy);
      if (d <= sr) { sc = d < sr * 0.42 ? Sp[2] : d > sr - 0.9 && (x > sx || y > sy) ? Sp[0] : Sp[1]; break; }
    }
    return sc || C[i];
  });
  // face: eyes that glance about and blink, a little smile and a blush
  const ey = Math.round(-14 + by + Pz.topShift * 0.6), ex = Pz.look;
  for (const s of [-1, 1]) {
    const x = s < 0 ? -3.6 : 1.6;
    if (Pz.blink) { g.set(x, ey + 1, C[0]); g.set(x + 1, ey + 1, C[0]); }
    else {
      for (let k = 0; k < 3; k++) g.set(x, ey + k, C[0]), g.set(x + 1, ey + k, C[0]);
      g.set(x + (ex < 0 ? 0 : 1), ey + (ex > 0 ? 1 : 0), Sp[2]);
      g.set(x + 1, ey, Sp[2]);
    }
  }
  g.set(-5, ey + 4, C[4]); g.set(4, ey + 4, C[4]);
  const my = Math.round(-10.5 + by + Pz.topShift * 0.6);
  g.set(-1, my, St[0]); g.set(0, my + 1, St[0]); g.set(1, my, St[0]);
  g.outline(C[0]);
  return { cx, base, rx, ry };
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), St = fit(o.stem, 3), Sp = fit(o.spots, 3), Pz = pose(t);
  const g = GRID;
  const cap = mushroom(g, C, St, Sp, Pz);
  g.draw(p);
  // spores drifting up off the rim
  cycle(t, D, 6, o.seed * 5 + 1, (r) => r.range(1.1, 1.8), (age, L, r, i) => {
    const k = age / L, s = r.sign(), x0 = cap.cx + r.range(3, 13) * s, y0 = cap.base - 0.5;
    const x = x0 + s * (2 + 7 * k) * k + Math.sin(age * 2.2 + i * 1.3) * 1.6;
    const y = y0 - r.range(3, 9) * age - 1.5 * age * age;
    const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.4), big = r.chance(0.35), rr = big ? 1.8 : 1.2;
    p.disc(x, y, rr, Sp[1], (d) => 0.3 * a * (1 - d * 0.5));
    p.dot(x, y, Sp[2], a * 0.85);
    p.glow(x, y, rr * 3 + 3, Sp[1], 0.3 * a);
  });
  // the shimmy puff: spores flung out from under the cap, drifting up as they fade
  if (Pz.shimAge < 0.95) {
    const k = Pz.shimAge / 0.95;
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 77), s = r.sign(), sp = r.range(10, 34), up = r.range(-15, 3);
      const x = cap.cx + s * (4 + r.range(0, 11)) + (s * sp * (1 - Math.exp(-Pz.shimAge * 3.4))) / 3.4 + Math.sin(Pz.shimAge * 4 + i * 1.7) * 1.4;
      const y = cap.base - 0.5 + r.range(-1.5, 1.5) + up * Pz.shimAge - 3.5 * Pz.shimAge * Pz.shimAge;
      const a = Math.min(1, Pz.shimAge * 9) * Math.min(1, (1 - k) * 2.5), rr = r.range(1.0, 2.1);
      p.disc(x, y, rr, Sp[1], (d) => 0.24 * a * (1 - d * 0.5));
      p.dot(x, y, Sp[2], a * 0.85);
      p.glow(x, y, rr * 3 + 3, Sp[1], 0.2 * a);
    }
  }
  // dust kicked up on the landing, plus a few loose spores shaken free
  if (Pz.landAge < 0.6) {
    const k = Pz.landAge / 0.6, a0 = Math.min(1, Pz.landAge * 12) * Math.min(1, (1 - k) * 2.2);
    for (let i = 0; i < 8; i++) {
      const r = rng(o.seed, i, 211), s = r.sign(), sp = r.range(10, 26);
      const x = s * (3 + r.range(0, 8) + (sp * (1 - Math.exp(-Pz.landAge * 4))) / 4), y = -1.2 - r.range(0.5, 3) * Pz.landAge;
      p.disc(x, y, r.range(1.4, 2.6), DUST, (d) => 0.24 * a0 * (1 - d * 0.5));
    }
    for (let i = 0; i < 4; i++) {
      const r = rng(o.seed, i, 313), s = r.sign(), x = s * r.range(2, 9) + Math.sin(Pz.landAge * 5 + i) * 1.2, y = -3 - r.range(4, 12) * Pz.landAge;
      p.dot(x, y, Sp[2], a0 * 0.9);
      p.glow(x, y, 6, Sp[1], 0.24 * a0);
    }
  }
  // a soft warm glow off the cap and the glowing spores under it
  p.glow(cap.cx, cap.base - cap.ry * 0.5, 40, C[3], 0.18);
  p.glow(cap.cx, cap.base - 1, 16, Sp[1], 0.12 + 0.2 * Math.abs(Pz.shim) + 0.15 * (Pz.air ? Math.sin(Math.PI * Pz.hq) : 0));
  p.glow(cap.cx, cap.base - cap.ry * 0.55, 24, Sp[1], 0.1 + 0.14 * Math.abs(Pz.shim));
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t), hgt = Math.min(1, -Pz.by / HOP);
  shadow(p, 0, 0, 12.5 * (1 - 0.3 * hgt), 1.8, C[0], 0.55 - 0.2 * hgt);
  p.glow(0, -2, 26, C[4], 0.1);
}
