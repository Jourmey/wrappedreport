// A front-facing little fire spirit: a living flame that squashes down, flares tall with
// waving flame arms and a swirl of embers, then settles back into a gentle flicker.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Ember",
  desc: "A cute living flame spirit squashes down, flares tall with waving flame arms and a swirl of rising embers, then settles into a gentle flicker.",
  tags: ["critter", "fire", "spirit", "elemental", "flame", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2a0c04", "#5a1806", "#8e2c08", "#c8480c", "#f07410", "#ffa020", "#ffd050", "#fff4b8"],
    accent: ["#5a0c08", "#a81a10", "#e83a1a", "#ff8050"],
    glow: ["#7a2408", "#e8600c", "#ffb020", "#fff080"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-28, -38, 56, 62);
const T_FLARE = 0.30 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const squash = bump(u, 0.08, 0.24);
  const flare = bump(u, 0.24, 0.62);
  const settle = bump(u, 0.62, 0.82);
  return {
    u, squash, flare, settle,
    sx: 1 + 0.16 * squash - 0.14 * flare + 0.08 * settle,
    sy: 1 - 0.18 * squash + 0.28 * flare - 0.10 * settle,
    x: 2.0 * Math.sin(u * TAU + 0.4),
    y: -3.0 * flare + 1.2 * Math.sin(u * TAU * 2),
    lean: 0.10 * Math.sin(u * TAU * 2) + 0.05 * flare * Math.sin(u * TAU * 6),
  };
}

function drawEmber(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const baseY = cy + 12;
  const sx = P.sx, sy = P.sy;

  // flame arms waving at the sides
  for (const s of [-1, 1]) {
    const wave = Math.sin(P.u * TAU * 2 + (s < 0 ? 0.9 : 0.2)) * 0.5 + 0.5;
    const bx0 = cx + s * 9.5 * sx, by0 = cy + 5;
    const len = 8 + 3 * P.flare;
    let px = bx0, py = by0;
    for (let k = 0; k <= 7; k++) {
      const q = k / 7;
      const a = s > 0 ? -0.55 - 0.55 * wave + 0.25 * q : Math.PI + 0.55 + 0.55 * wave - 0.25 * q;
      px = bx0 + Math.cos(a) * len * q + s * 1.4 * Math.sin(q * 4 - P.u * TAU * 4);
      py = by0 + Math.sin(a) * len * q - 1.5 * q * q;
      const rad = lerp(3.2, 0.9, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, q > 0.6 ? C[7] : q > 0.3 ? C[6] : C[5], 1);
        }
    }
  }

  // main flame body
  const topY = baseY - 34 * sy, botY = baseY;
  g.shade(cx - 22, topY - 4, cx + 22, botY + 2, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    // inverse squash around the base
    const dx = (X - cx) / sx, dy = (Y - baseY) / sy;
    if (dy > 0.5) return 0;
    const h = -dy; // 0 at base .. up
    let halfW;
    if (h < 12) {
      const t2 = h / 12;
      halfW = 12.2 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t2, 2.2)));
    } else {
      const t2 = clamp((h - 12) / 22);
      halfW = 12.2 * Math.pow(1 - t2, 1.25) * (1 + 0.14 * Math.sin(t2 * 7 - P.u * TAU * 3));
    }
    if (halfW <= 0.4) return 0;
    const sway = P.lean * 9 * clamp(h / 22) + 2.4 * Math.sin(h * 0.28 - P.u * TAU * 3 + P.x) * clamp(h / 16);
    if (Math.abs(dx - sway) > halfW) return 0;
    // heat: bright core low-center, cooler toward the tip and rim
    const core = Math.hypot((dx - sway * 0.4) / 8.2, (h - 8) / 11.5);
    const rim = Math.abs(dx - sway) / halfW;
    let col = C[5];
    if (core < 0.52) col = C[7];
    else if (core < 0.85) col = C[6];
    else if (core > 1.25) col = C[4];
    if (rim > 0.82) col = core < 0.8 ? C[5] : C[4];
    if (rim > 0.94) col = A[2];
    if (h > 22) col = core < 0.62 ? C[7] : core < 0.95 ? C[6] : A[2];
    return col;
  });

  // detached little flame wisps above the tip
  for (let i = 0; i < 3; i++) {
    const r = rng(o.seed, i, 13);
    const q = (P.u * 2 + r.next() + i * 0.33) % 1;
    const wx = cx + P.lean * 10 + r.range(-5, 5) + Math.sin(q * 6 + i) * 2.5;
    const wy = topY + 3 - q * 10;
    const rad = 2.2 * (1 - q) + 0.5;
    g.ellipse(wx, wy, rad, rad * 1.2, q > 0.6 ? C[5] : C[6]);
  }

  // face
  const happy = P.flare > 0.28;
  const blink = bump(P.u, 0.86, 0.92) > 0.45;
  for (const s of [-1, 1]) {
    const ex = cx + s * 4.6 * sx, ey = cy + 2.5 * sy;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.7, 3.2, C[0]);
      g.ellipse(ex, ey + 0.6, 2.2, 2.2, C[1]);
      g.set(ex - 0.9, ey - 1.2, C[7], 1);
      g.set(ex, ey - 1.4, C[7], 1);
      g.set(ex + 0.9, ey + 1.0, A[2], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    g.set(cx + s * 7.8 * sx, cy + 5.4 * sy, A[3], 1);
    g.set(cx + s * 7.8 * sx + (s < 0 ? 1 : -1), cy + 5.4 * sy, A[3], 1);
  }
  // mouth
  {
    const mx = cx, my = cy + 6.4 * sy;
    if (happy) {
      g.ellipse(mx, my + 0.8, 2.4, 2.2, C[0]);
      g.ellipse(mx, my + 1.6, 1.4, 1.0, C[6]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.4, my + Math.sin(Math.PI * q) * 1.1, C[0], 1);
        }
      g.set(mx, my, C[0], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? A[0] : A[1]), 1);
  g.draw(p, 1);

  // rising embers
  cycle(t, D, 16, o.seed * 3 + 1, 1.4, (age, L, r) => {
    const x0 = r.range(-15, 15), y0 = r.range(-8, 14);
    const rise = r.range(12, 26);
    const x = P.x + x0 * (0.8 + 0.3 * P.flare) + Math.sin(age * 5 + x0) * 2.2;
    const y = P.y + y0 - rise * age;
    const al = Math.min(1, age * 4, (L - age) * 3) * (0.55 + 0.4 * Math.sin(age * 9 + r.next() * 6));
    if (al <= 0.03) return;
    const big = r.chance(0.35);
    p.dot(x, y, big ? C[7] : G[3], al);
    if (big) p.glow(x, y, 3, G[2], 0.35 * al);
  });

  // flare burst
  const fa = wrap(t - T_FLARE, D);
  if (fa < 0.55) {
    const P0 = poseAt(T_FLARE);
    const fx = P0.x, fy = P0.y - 2;
    for (let i = 0; i < 14; i++) {
      const r = rng(o.seed, i, 53);
      const a = (i / 14) * TAU + r.range(-0.2, 0.2);
      const d = 6 + ease.outCubic(clamp(fa / 0.45)) * r.range(16, 30);
      const al = clamp(1 - fa / 0.55) * 0.95;
      const x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d * 0.9;
      p.dot(x, y, i % 2 ? C[7] : G[3], al);
      if (i % 2 === 0) p.glow(x, y, 4, G[2], 0.35 * al);
    }
    p.glow(fx, fy, 20 + fa * 40, G[2], 0.25 * clamp(1 - fa / 0.55));
  }

  p.glow(cx, cy, 40, G[2], 0.14 + 0.1 * P.flare);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawEmber(p, C, A, G, t, o, P);
}
