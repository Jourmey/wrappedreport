import { fit, hex, clamp, wrap, lerp, ease, rng, cycle, sparkle, TAU } from "../../core/index.js";
import { Grid, shift, shadow, bubble } from "./_lib.js";

export const meta = {
  name: "Crab",
  desc: "A crab scuttles side to side, eyestalks swaying: each claw lifts and snaps shut with a glint while a wobbling bubble drifts up, pops, and sand puffs under its feet.",
  tags: ["critter", "crab", "animal", "sea", "walk", "ground", "loop"],
  size: [104, 72],
  origin: [52, 60],
  duration: 2.2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#2a0a0c", "#5e1414", "#96261c", "#c84026", "#ee6a3a", "#ffa068", "#ffd8b0"],
    belly: ["#6a4a3a", "#c89878", "#f8e0c0"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-34, -40, 68, 42), DUST = hex("#b8a08a");
const T_L = 0.38, T_R = 1.28, T_BLOW = 0.72, T_POP = 1.42, BL = T_POP - T_BLOW; // claw snaps and the bubble
const BUB = ["#ffffff", "#d8f4ff", "#7ab8d8", "#2e5a78"].map(hex);

// a claw's lift and gap after it starts to open at t0: opens wide, snaps shut with a small bounce
function clawAt(t, t0) {
  const u = wrap(t - t0, D);
  if (u < 0.2) { const k = ease.outCubic(u / 0.2); return { lift: k, gap: k, snap: 0 }; }
  if (u < 0.28) { const k = (u - 0.2) / 0.08; return { lift: 1 - ease.inCubic(k), gap: 1 - ease.inCubic(k), snap: k }; }
  const b = u < 0.46 ? Math.sin(Math.PI * (u - 0.28) / 0.18) * 0.22 : 0;
  return { lift: -b, gap: 0, snap: 0 };
}

// the bubble leaves the mouth, swells, and wobbles up to where it pops
function bubAt(bAge, mx, my) {
  const r = 1.1 + 2.9 * ease.outCubic(Math.min(1, bAge / 0.26));
  return { x: mx + 2.0 * Math.sin(bAge * 5.2) + bAge * 2.2, y: my - 2.4 - bAge * 26, r, wob: 0.06 * Math.sin(bAge * 9) };
}

function pose(t) {
  const a = (t / D) * TAU, p = a * 2;
  const bx = 6.2 * Math.sin(a), by = -1.1 * Math.abs(Math.sin(p)), mx = bx + 6.8, my = by - 10.4;
  const bAge = wrap(t - T_BLOW, D), alive = bAge < BL;
  const bub = alive ? bubAt(bAge, mx, my) : null;
  const end = bubAt(BL, 6.2 * Math.sin((T_POP / D) * TAU) + 6.8, -1.1 * Math.abs(Math.sin((T_POP / D) * TAU * 2)) - 10.4);
  return {
    a, p, bx, by, mx, my, bub,
    pop: wrap(t - T_POP, D), popX: end.x, popY: end.y,
    L: clawAt(t, T_L), R: clawAt(t, T_R),
    blink: (t > 0.1 && t < 0.16) || (t > 1.76 && t < 1.84),
    // eyes follow the bubble up while it's out, otherwise glance around
    look: alive ? clamp(Math.round((bub.x - (bx + 5.6)) / 3), -1, 1) : Math.cos(a) > 0.25 ? 1 : Math.cos(a) < -0.25 ? -1 : 0,
    lookY: alive && bub.y < my - 9 ? -1 : 0,
  };
}

const inShell = (x, y, cx, cy, rx, ry) => {
  const nx = (x - cx) / rx, ny = (y - cy) / ry;
  return nx * nx + ny * ny <= 1 && ny <= 0.62;
};

function legs(g, C, Pz) {
  const { bx, by, p } = Pz;
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const ph = p * 2 + i * 1.9 + (s > 0 ? 0 : Math.PI), lift = Math.max(0, Math.sin(ph)) * 2.0;
      const hx = bx + s * 8.5, hy = by - 12.5 + i * 2.0;
      const fx = bx + s * (15.5 + i * 2.4) + s * 1.6 * Math.sin(ph), fy = -0.4 - lift;
      const kx = lerp(hx, fx, 0.5), ky = by - 8.6 + i * 1.3 - lift * 0.35;
      g.tube([[hx, hy], [kx, ky], [fx, fy]], (u) => lerp(1.4, 0.65, u), (u, v) => (v > 0.6 ? C[1] : u < 0.55 ? C[4] : C[3]));
      g.set(fx, fy - 1, C[5]);
    }
}

function shell(g, C, B, Pz) {
  const { bx, by, a } = Pz, cx = bx, cy = by - 16.5, rx = 14.2, ry = 10.8;
  // the pale underside, plated and shadowed under the shell lip
  g.ellipse(cx, cy + ry * 0.58, 11, 3.4, (nx, ny) => {
    if (Math.abs((nx * 11) % 3.6) < 0.5) return B[0];
    return ny > 0.3 ? B[1] : B[2];
  });
  // the shell: lit top-left, little bumps catching light, a bright rim along the top-left
  const gx = cx - 5.6 + 2.8 * Math.sin(a), gy = cy - 6.6 - 1.4 * Math.cos(a);
  g.shade(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y) => {
    if (!inShell(x, y, cx, cy, rx, ry)) return 0;
    const nx = (x - cx) / rx, ny = (y - cy) / ry, l = nx * -0.55 + ny * -0.62;
    let i = l > 0.45 ? 5 : l > 0.15 ? 4 : nx * 0.55 + ny * 0.6 > 0.35 ? 2 : 3;
    for (const [px, py] of [[-6.5, -21.5], [0.5, -24.5], [7, -21.5]]) {
      const d = Math.hypot(x - cx - px, y - cy - py);
      if (d < 1.9) i = d < 1.0 ? 6 : 5;
    }
    if (nx < 0.3 && !inShell(x - 1.2, y - 1.4, cx, cy, rx, ry)) i = 6;
    // a gloss sliding along the upper-left of the shell
    const gd = Math.hypot((x - gx) * 1.0, (y - gy) * 1.5);
    if (gd < 1.5 && ny < -0.1) i = 6;
    return C[i];
  });
  // the shell lip
  for (let x = Math.floor(cx - rx * 0.92); x <= Math.ceil(cx + rx * 0.92); x++) {
    const nx = (x + 0.5 - cx) / rx;
    if (nx * nx + 0.62 * 0.62 > 1) continue;
    g.set(x, cy + ry * 0.62, C[1]);
  }
}

function stalks(g, C, Pz) {
  const { bx, by, blink, look, lookY } = Pz, sway = -bx * 0.3 + Math.sin(Pz.p + 0.6) * 0.6, bob = Math.sin(Pz.p) * 0.6;
  for (const s of [-1, 1]) {
    const bxs = bx + s * 4.6, bys = by - 25.8, ex = Math.round(bx + s * 5.6 + sway), ey = Math.round(by - 32.0 + bob + lookY * 1.2);
    g.line(bxs, bys, ex + 1, ey + 2, C[4]);
    g.line(bxs + s, bys, ex + 1 + s, ey + 2, C[2]);
    if (blink) g.line(ex, ey + 2, ex + 2, ey + 2, C[0]);
    else {
      for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 3; xx++) g.set(ex + xx, ey + yy, C[0]);
      g.set(ex + 1, ey + 1, C[2]);
      g.set(ex + (look < 0 ? 0 : look > 0 ? 2 : 1), ey + (lookY < 0 ? 0 : lookY > 0 ? 2 : 1), C[6]);
      g.set(ex + 1, ey - 1, C[6]);
    }
  }
}

function claw(g, C, B, Pz, s, st) {
  const { bx, by, a } = Pz;
  const ccx = bx + s * 21.5, ccy = by - 24.5 - st.lift * 3.6 + Math.sin(a * 2 + (s > 0 ? 0.8 : 2.2)) * 0.7;
  const sx = bx + s * 12.2, sy = by - 17.2;
  // arm: shoulder, bent elbow, into the palm
  g.tube([[sx, sy], [bx + s * 17.0, by - 20.5 - st.lift * 1.6], [ccx - s * 2.2, ccy + 1.4]], (u) => lerp(1.9, 1.3, u),
    (u, v) => (v > 0.6 ? C[1] : u < 0.5 ? C[4] : C[3]));
  // the palm
  g.ellipse(ccx, ccy, 4.7, 4.0, (nx, ny) => {
    const l = nx * -0.55 + ny * -0.62;
    return l > 0.45 ? C[5] : l > 0.1 ? C[4] : nx * 0.55 + ny * 0.6 > 0.35 ? C[2] : C[3];
  });
  g.set(ccx - 1.5, ccy - 2.2, C[6]);
  // two fingers: the lower fixed, the upper swings open
  g.tube([[ccx + s * 2.0, ccy + 1.5], [ccx + s * 7.4, ccy + 0.4]], (u) => lerp(1.55, 0.65, u),
    (u, v) => (v > 0.6 ? C[1] : u < 0.6 ? C[4] : C[3]));
  g.tube([[ccx + s * 2.0, ccy - 1.5], [ccx + s * 7.4, ccy - 1.9 - st.gap * 4.2]], (u) => lerp(1.55, 0.65, u),
    (u, v) => (v > 0.6 ? C[1] : u < 0.6 ? C[5] : C[4]));
  g.set(ccx - s * 1.6, ccy - 1.8, B[2]);
  return { tx: ccx + s * 8.2, ty: ccy - 0.8, snap: st.snap };
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), B = fit(o.belly, 3), Pz = pose(t);
  const g = GRID, { bx, by } = Pz;
  g.clear();
  legs(g, C, Pz);
  shell(g, C, B, Pz);
  stalks(g, C, Pz);
  const cL = claw(g, C, B, Pz, -1, Pz.L), cR = claw(g, C, B, Pz, 1, Pz.R);
  g.outline(C[0]);
  g.draw(p);
  // sand puffs under the scuttling feet
  cycle(t, D, 5, o.seed * 7 + 1, (r) => r.range(0.5, 0.85), (age, L, r, i) => {
    const k = age / L, x = bx + r.range(-17, 17) + r.range(-4, 4) * age, y = -1.2 - r.range(1, 4) * age;
    const a = Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.4);
    p.disc(x, y, r.range(1.5, 2.8), DUST, (d) => 0.26 * a * (1 - d * 0.5));
  });
  // the bubble, and the pop that scatters a few droplets
  if (Pz.bub) {
    const b = Pz.bub;
    bubble(p, b.x, b.y, b.r, BUB, 0.92, b.wob);
    p.glow(b.x, b.y, 8 + b.r * 2.4, BUB[1], 0.2);
  }
  if (Pz.pop < 0.32) {
    const k = Pz.pop / 0.32, out = ease.outCubic(k), fade = (1 - k) * (1 - k);
    for (let i = 0; i < 6; i++) {
      const an = (i / 6) * TAU + 0.5, d = 2.2 + 7.5 * out;
      p.dot(Pz.popX + Math.cos(an) * d, Pz.popY + Math.sin(an) * d - 2.5 * k, i % 2 ? BUB[1] : BUB[0], fade);
    }
    sparkle(p, Pz.popX, Pz.popY, 1 + 2.2 * fade, BUB[0], BUB[1], 0.75 * fade);
    p.glow(Pz.popX, Pz.popY, 12, BUB[1], 0.42 * fade);
  }
  // snap glints and light
  for (const c of [cL, cR]) {
    if (c.snap > 0) {
      const k = Math.sin(Math.PI * c.snap);
      sparkle(p, c.tx, c.ty, 1 + 2.6 * k, C[6], B[2], 0.6 * k);
      p.glow(c.tx, c.ty, 12, C[5], 0.5 * k);
    }
    p.glow(c.tx - 4, c.ty - 2, 10, C[4], 0.12);
  }
  p.glow(bx, by - 15, 36, C[4], 0.16);
  p.glow(bx, by - 31, 12, C[6], 0.14);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t);
  shadow(p, Pz.bx, 0, 17, 2.4, C[0], 0.52);
  p.glow(Pz.bx, -1, 26, C[4], 0.08);
}
