// A front-facing baby dragon: it inhales, puffs its cheeks, spreads its little wings and
// breathes a burst of flickering flame and embers, then settles with a happy bounce.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Dragon",
  desc: "A round green baby dragon inhales and puffs its cheeks, spreads its wings and breathes a burst of flickering flame and embers before settling.",
  tags: ["critter", "dragon", "fantasy", "fire", "wings", "breath", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0c1a10", "#163424", "#1f5236", "#2c7848", "#3ea45c", "#68c87a", "#a8e89c", "#e4ffd8"],
    accent: ["#5a3208", "#a06010", "#e8a020", "#ffd870"],
    glow: ["#7a2408", "#d8600c", "#ffb020", "#fff080"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-36, -36, 72, 70);
const T_BREATH = 0.36 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const inhale = bump(u, 0.14, 0.34);
  const breath = bump(u, 0.34, 0.64);
  const open = 0.42 + 0.42 * bump(u, 0.08, 0.72);
  const flap = Math.sin(u * TAU * 6) * open;
  return {
    u, inhale, breath, open, flap,
    x: 2.0 * Math.sin(u * TAU + 0.3),
    y: 1.4 * Math.sin(u * TAU * 2) - 2.0 * inhale + 2.2 * breath,
    tilt: 0.06 * Math.sin(u * TAU * 2) + 0.05 * breath,
    tail: Math.sin(u * TAU * 2 + 0.6),
  };
}

function wingPts(s, shX, shY, a0) {
  const dir = (a, len) => [shX + s * Math.cos(a) * len, shY + Math.sin(a) * len];
  const el = dir(a0, 7.5);
  const t0 = dir(a0 - 0.42, 15.5), t1 = dir(a0 - 0.02, 17.5), t2 = dir(a0 + 0.42, 15.0);
  const m0 = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2], m1 = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2];
  return { el, t0, t1, t2, m0, m1 };
}

function drawDragon(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y;
  const cs = Math.cos(P.tilt), sn = Math.sin(P.tilt);
  const head = (dx, dy) => [cx + dx * cs - dy * sn, cy - 10 + dx * sn + dy * cs];

  // tail swishing behind
  {
    const n = 12;
    let px = cx + 8, py = cy + 15;
    for (let k = 0; k <= n; k++) {
      const q = k / n;
      const a = 0.5 + 1.5 * q + 0.35 * P.tail * q;
      px += Math.cos(a) * 1.9;
      py += Math.sin(a) * 1.9;
      const rad = lerp(4.2, 1.3, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -rad * 0.3 ? C[5] : dy > rad * 0.4 ? C[3] : C[4], 1);
        }
    }
    // tail tip spade
    g.ellipse(px + 1, py - 1, 2.6, 2.0, A[2]);
    g.set(px, py - 2, A[3], 1);
  }

  // wings behind the body
  for (const s of [-1, 1]) {
    const shX = cx + s * 10.5, shY = cy + 1.5;
    const a0 = lerp(1.15, -0.42, P.open) + 0.3 * P.flap;
    const { el, t0, t1, t2, m0, m1 } = wingPts(s, shX, shY, a0);
    g.poly([[shX, shY], el, t0, m0, t1, m1, t2], C[3], 1);
    g.poly([[shX, shY], el, t1, m1, t2], C[4], 1);
    // bones
    for (const [ax, ay, bx, by] of [[shX, shY, el[0], el[1]], [el[0], el[1], t0[0], t0[1]], [el[0], el[1], t1[0], t1[1]], [el[0], el[1], t2[0], t2[1]]]) {
      for (let k = 0; k <= 4; k++) {
        const q = k / 4;
        g.set(lerp(ax, bx, q), lerp(ay, by, q), k < 2 ? C[5] : C[2], 1);
      }
    }
  }

  // torso
  g.shade(cx - 18, cy - 6, cx + 18, cy + 24, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 14.2, dy = (Y - (cy + 7.5)) / 14.6;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    if ((dx / 0.66) ** 2 + ((dy - 0.06) / 0.8) ** 2 < 1) {
      col = A[1];
      if (light > 0.1) col = A[2];
      if (light > 0.42) col = A[3];
      if (light < -0.3) col = A[0];
      const sy = Math.round((dy + 0.4) * 12);
      if (Math.abs((dy + 0.4) * 12 - sy) < 0.16 && dy > -0.3) col = A[0];
    } else {
      if (light > 0.14) col = C[5];
      if (light > 0.46) col = C[6];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
    }
    return col;
  });

  // feet
  for (const s of [-1, 1]) {
    const fx = cx + s * 7.2, fy = cy + 21.2;
    g.ellipse(fx, fy, 4.8, 3.0, C[4]);
    g.ellipse(fx - 0.5, fy - 0.8, 3.4, 1.6, C[5]);
    for (const d of [-2, 0, 2]) g.set(fx + d, fy + 2.4, C[2], 1);
  }

  // arms
  for (const s of [-1, 1]) {
    const ax = cx + s * 12.6, ay = cy + 5.6;
    const wv = 0.22 * Math.sin(P.u * TAU * 2 + (s < 0 ? 1.1 : 0)) - 0.18 * P.breath;
    for (let k = 0; k <= 5; k++) {
      const q = k / 5, px = ax + s * (2.8 * q + wv * q * 2), py = ay + 4.6 * q;
      const rad = lerp(3.2, 2.0, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < 0 ? C[5] : C[3], 1);
        }
    }
  }

  // head
  const hrx = 15.6 + 1.6 * P.inhale, hry = 12.2 + 1.0 * P.inhale;
  g.shade(cx - 22, cy - 28, cx + 22, cy + 2, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - cx, dy0 = Y - (cy - 10);
    const dx = (dx0 * cs + dy0 * sn) / hrx, dy = (-dx0 * sn + dy0 * cs) / hry;
    if (Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dy), 2.15) > 1) return 0;
    const light = -dx * 0.5 - dy * 0.7;
    let col = C[4];
    if ((dx / 0.62) ** 2 + ((dy - 0.42) / 0.55) ** 2 < 1) {
      col = A[1];
      if (light > 0.1) col = A[2];
      if (light < -0.3) col = A[0];
    } else {
      if (light > 0.14) col = C[5];
      if (light > 0.46) col = C[6];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
    }
    return col;
  });

  // horns
  for (const s of [-1, 1]) {
    const [bx0, by0] = head(s * 8.6, -9.5);
    for (let k = 0; k <= 6; k++) {
      const q = k / 6;
      const px = bx0 + s * (2.2 * q + 1.6 * q * q), py = by0 - 7.5 * q + 0.8 * q * q;
      const rad = lerp(2.3, 0.7, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? A[3] : A[1], 1);
        }
    }
  }

  // ear fins
  for (const s of [-1, 1]) {
    const [ex, ey] = head(s * 13.4, -4.0);
    g.ellipse(ex + s * 1.4, ey, 3.2, 2.2, C[3]);
    g.ellipse(ex + s * 1.8, ey - 0.4, 2.0, 1.2, C[5]);
  }

  // puffed cheeks while inhaling
  if (P.inhale > 0.2) {
    for (const s of [-1, 1]) {
      const [qx, qy] = head(s * 10.6, 2.6);
      const r = 2.2 + 1.8 * P.inhale;
      g.ellipse(qx, qy, r, r * 0.92, C[5]);
      g.ellipse(qx - 0.5, qy - 0.5, r * 0.6, r * 0.55, C[6]);
    }
  }

  // nostrils
  for (const s of [-1, 1]) {
    const [nx, ny] = head(s * 2.2, 1.2);
    g.set(nx, ny, C[1], 1);
    g.set(nx, ny + 1, C[1], 1);
  }

  // eyes
  const happy = P.breath > 0.35;
  const blink = bump(P.u, 0.86, 0.93) > 0.45;
  const lookX = Math.round(0.8 * Math.sin(P.u * TAU * 2 + 0.4));
  for (const s of [-1, 1]) {
    const [ex, ey] = head(s * 6.8, -1.6);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 3.1, 3.7, C[0]);
      g.ellipse(ex, ey + 0.9, 2.6, 2.6, C[1]);
      g.set(ex + lookX - 1.0, ey - 1.4, C[7], 1);
      g.set(ex + lookX - 0.1, ey - 1.7, C[7], 1);
      g.set(ex + lookX + 1.0, ey + 1.2, C[3], 1);
    }
  }

  // mouth
  {
    const [mx, my] = head(0, 4.4);
    const j = clamp(P.breath * 1.6);
    if (j > 0.08) {
      g.ellipse(mx, my + 0.8 + 1.4 * j, 3.6 + 2.8 * j, 1.0 + 3.4 * j, C[0]);
      if (j > 0.4) g.ellipse(mx, my + 1.8 + 2.2 * j, 2.2 + 1.0 * j, 0.8 + 1.0 * j, A[1]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 4; i++) {
          const q = i / 4;
          g.set(mx + s * q * 3.4, my + 1.2 + Math.sin(Math.PI * q) * 1.3, C[1], 1);
        }
      g.set(mx, my + 1.2, C[1], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // flame burst
  const ba = wrap(t - T_BREATH, D);
  if (ba < 0.85) {
    const P0 = poseAt(T_BREATH);
    const grow = ease.outCubic(clamp(ba / 0.16));
    const fade = clamp((0.85 - ba) / 0.32);
    const mx = P0.x, my = P0.y - 5.6;
    for (let i = 0; i < 8; i++) {
      const r = rng(o.seed, i, 33);
      const dist = 3 + r.range(5, 15) * grow + 5 * ba;
      const ang = r.range(-1.15, 1.15);
      const fx = mx + Math.sin(ang) * dist + Math.sin(t * 21 + i * 1.7) * 1.4;
      const fy = my + 3 + Math.cos(ang) * dist * 0.85 + Math.sin(t * 17 + i * 2.3) * 1.4;
      const rad = (2.6 + r.range(2.0, 4.6) * grow) * (1 - 0.35 * ba);
      p.disc(fx, fy, rad * 1.6, G[1], (d) => 0.32 * fade * (1 - d));
      p.disc(fx, fy, rad, G[2], (d) => 0.85 * fade * (1 - d * 0.9));
      p.disc(fx, fy, rad * 0.56, G[3], (d) => 0.95 * fade * (1 - d * 0.8));
      p.disc(fx, fy, rad * 0.26, C[7], () => 0.9 * fade);
      p.glow(fx, fy, rad * 2.2, G[2], 0.22 * fade);
    }
    // embers
    for (let i = 0; i < 14; i++) {
      const r = rng(o.seed, i, 67);
      const delay = r.range(0, 0.26), L = r.range(0.45, 0.8);
      const age = ba - delay;
      if (age < 0 || age >= L) continue;
      const vx = r.range(-26, 26), vy = r.range(-20, 10);
      const x = mx + vx * age, y = my + 4 + vy * age + 26 * age * age;
      const al = Math.min(1, age * 8, (L - age) * 4);
      p.dot(x, y, r.chance(0.5) ? G[3] : C[7], al);
      p.glow(x, y, 3, G[2], 0.34 * al);
    }
  }

  p.glow(cx, cy - 2, 40, C[5], 0.07 + 0.06 * P.breath);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawDragon(p, C, A, G, t, o, P);
}
