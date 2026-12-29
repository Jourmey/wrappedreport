// A front-facing seal pup: it bobs and rocks, slaps its flippers together twice with a
// happy bark and a puff of bubbles, tail flippers kicking behind.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Seal",
  desc: "A round seal pup bobs and rocks, slaps its front flippers together twice with a happy bark and a puff of bubbles, tail flippers kicking behind.",
  tags: ["critter", "seal", "sea", "cute", "clap", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0e1620", "#1c2c3c", "#31485c", "#4c6a82", "#7494ac", "#a4c0d2", "#d4e4ee", "#f8fcff"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-34, -34, 68, 62);
const T_CLAPS = [0.32 * D, 0.60 * D];

function clapAt(u) {
  if (u < 0.18 || u > 0.74) return 0;
  return 0.5 - 0.5 * Math.cos(TAU * 2 * ((u - 0.18) / 0.56));
}
function poseAt(t) {
  const u = wrap(t, D) / D;
  const clap = clapAt(u);
  return {
    u, clap,
    x: 2.4 * Math.sin(u * TAU + 0.5),
    y: 1.2 * Math.sin(u * TAU) - 2.6 * clap,
    lean: 0.07 * Math.sin(u * TAU * 2) + 0.06 * clap * Math.sin(u * TAU * 4),
  };
}

function drawSeal(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = 2 + P.y;
  const hx = cx, hy = cy - 14.5; // head center
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // tail flippers kicking behind
  for (const s of [-1, 1]) {
    const kick = Math.sin(P.u * TAU * 2 + (s < 0 ? 0 : 0.6)) * 0.5;
    const bx0 = cx + s * 4.8, by0 = cy + 12.5;
    const tx0 = bx0 + s * (4.2 + 2.2 * kick), ty0 = by0 + 5.2 + 1.6 * kick;
    for (let k = 0; k <= 6; k++) {
      const q = k / 6, px = lerp(bx0, tx0, q), py = lerp(by0, ty0, q), rad = lerp(2.6, 1.1, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
        }
    }
  }

  // body + head silhouette
  const inHead = (X, Y) => ((X - hx) / 11.8) ** 2 + ((Y - hy) / 10.8) ** 2 <= 1;
  const inTorso = (X, Y) => ((X - cx) / 15.6) ** 2 + ((Y - (cy + 4.5)) / 13.6) ** 2 <= 1;
  g.shade(cx - 18, cy - 28, cx + 18, cy + 20, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = X - cx, dy = Y - cy;
    if (!inHead(X, Y) && !inTorso(X, Y)) return 0;
    const nx = dx / 15.6, ny = dy / 16;
    const light = -nx * 0.5 - ny * 0.68;
    let col = C[4];
    // pale belly
    if ((nx / 0.68) ** 2 + ((ny - 0.32) / 0.78) ** 2 < 1) {
      col = C[6];
      if (light > 0.16) col = C[7];
      if (light < -0.3) col = C[5];
    } else {
      if (light > 0.15) col = C[5];
      if (light > 0.46) col = C[6];
      if (light < -0.26) col = C[3];
      if (light < -0.58) col = C[2];
    }
    // soft neck shadow under the chin
    const chin = ((dx / 9.5) ** 2 + ((dy + 7.2) / 2.2) ** 2);
    if (chin < 1 && !inHead(X, Y)) col = light > 0 ? C[4] : C[3];
    // spots
    for (const [sx, sy, sr] of [[-11, -1, 1.5], [11.5, 2.5, 1.4], [-10.5, 9, 1.6], [9.5, 11.5, 1.5], [13.5, -6.5, 1.2], [-13.5, -5.5, 1.3]]) {
      if (Math.hypot(dx - sx, dy - sy) < sr && col !== C[6] && col !== C[7]) col = C[3];
    }
    return col;
  });

  // blush
  for (const s of [-1, 1]) {
    const bx0 = hx + s * 8.6, by0 = hy + 3.6;
    g.set(bx0, by0, C[5], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, C[5], 1);
    g.set(bx0, by0 + 1, C[5], 1);
  }

  // eyes
  const happy = P.clap > 0.72;
  const blink = bump(P.u, 0.86, 0.93) > 0.45;
  for (const s of [-1, 1]) {
    const ex = hx + s * 5.4, ey = hy - 1.6;
    if (blink || happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + (happy ? 1.0 : 0.8) - (2 - Math.abs(i)) * (happy ? 0.8 : 0.25), C[0], 1);
    } else {
      g.ellipse(ex, ey, 3.0, 3.4, C[0]);
      g.ellipse(ex, ey + 0.8, 2.6, 2.4, C[1]);
      g.set(ex - 1.0, ey - 1.3, C[7], 1);
      g.set(ex - 0.1, ey - 1.5, C[7], 1);
      g.set(ex + 1.0, ey + 1.2, C[3], 1);
    }
  }

  // nose and mouth
  {
    const nx0 = hx, ny0 = hy + 2.6;
    g.ellipse(nx0, ny0, 2.3, 1.6, C[1]);
    g.set(nx0 - 0.8, ny0 - 0.6, C[5], 1);
    if (P.clap > 0.45) {
      g.ellipse(nx0, ny0 + 3.2, 2.0, 2.4, C[0]);
      g.ellipse(nx0, ny0 + 3.9, 1.2, 1.2, C[5]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 4; i++) {
          const q = i / 4;
          g.set(nx0 + s * q * 2.6, ny0 + 1.4 + Math.sin(Math.PI * q) * 1.3, C[0], 1);
        }
      g.set(nx0, ny0 + 1.4, C[0], 1);
    }
  }

  // front flippers, clapping in front of the belly
  for (const s of [-1, 1]) {
    const shX = cx + s * 12.5, shY = cy + 1.5;
    const tipX = lerp(cx + s * 20.5, cx + s * 1.2, P.clap);
    const tipY = lerp(cy + 8.5, cy + 6.5, P.clap) - 1.2 * P.clap;
    const ctrlX = (shX + tipX) / 2 + s * 2.5 * (1 - P.clap);
    const ctrlY = Math.min(shY, tipY) - 2.4 - 1.5 * P.clap;
    for (let k = 0; k <= 8; k++) {
      const q = k / 8, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * shX + b * ctrlX + c2 * tipX, py = a * shY + b * ctrlY + c2 * tipY;
      const rad = lerp(3.1, 1.7, q) + 0.5 * Math.sin(Math.PI * q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -rad * 0.35 ? C[5] : dy > rad * 0.4 ? C[3] : C[4], 1);
        }
    }
    g.set(tipX, tipY - 1, C[6], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[1] : C[2]), 1);
  g.draw(p, 1);

  // whiskers on the painter, so they stay crisp
  for (const s of [-1, 1]) {
    const tw = Math.sin(P.u * TAU * 4 + s) * 0.5;
    const wx = hx + s * 4.2, wy = hy + 3.6;
    for (const [dy, len, slope] of [[-2.2, 7.5, -0.35], [-0.6, 8.2, 0.02], [1.0, 7.4, 0.38]]) {
      for (let k = 1; k <= len; k++) {
        const q = k / len;
        p.dot(wx + s * k, wy + dy * q + slope * k * 0.55 + tw * q * 0.7, C[7], 0.85 * (1 - q * 0.5));
      }
    }
  }

  // a bubble puff at each clap
  for (let ci = 0; ci < T_CLAPS.length; ci++) {
    const age = wrap(t - T_CLAPS[ci], D);
    if (age > 1.0) continue;
    const P0 = poseAt(T_CLAPS[ci]);
    for (let i = 0; i < 6; i++) {
      const r = rng(o.seed, ci, i, 51), L = r.range(0.65, 0.95);
      if (age > L) continue;
      const rad = r.chance(0.5) ? r.range(0.6, 1.2) : r.range(1.4, 2.3);
      const x = P0.x + r.range(-6, 6) + Math.sin(age * 6 + i) * 0.8;
      const y = P0.y - 6 - (4 + r.range(10, 22) * age);
      const al = Math.min(1, age * 8, (L - age) * 4);
      bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], al, 0.09 * Math.sin(age * 8 + i));
    }
  }
  p.glow(hx, hy + 6, 32, C[5], 0.07);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), G = fit(o.glow, 4);
  const P = poseAt(t);

  cycle(t, D, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
    const rad = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad;
    const end = Math.min(L, (y0 + 30) / v);
    if (age > end) return;
    const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad) + ph) * (0.6 + rad * 0.8), y = y0 - v * age;
    bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
  });

  drawSeal(p, C, G, t, o, P);
}
