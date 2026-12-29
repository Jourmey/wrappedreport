// A front-facing potted cactus: it bounces in its terracotta pot, waves its two stubby arms
// and pops open a bright pink flower on its crown with a puff of sparkles.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Cactus",
  desc: "A round potted cactus bounces in its terracotta pot, waves its two stubby arms and pops open a bright pink flower on its crown with a puff of sparkles.",
  tags: ["critter", "cactus", "plant", "desert", "flower", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0c1c10", "#143020", "#1e4a2c", "#2e6e3c", "#44924c", "#6cb866", "#a2dc8a", "#dcf8c0"],
    accent: ["#4a2014", "#7a3a22", "#b05a32", "#e08a58"],
    glow: ["#5a1a30", "#a83858", "#f07090", "#ffc0d0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-30, -38, 60, 70);
const T_BLOOM = 0.32 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  let bloom = 0;
  if (u >= 0.22 && u < 0.42) bloom = ease.outBack(clamp((u - 0.22) / 0.20), 1.7);
  else if (u >= 0.42 && u < 0.64) bloom = 1;
  else if (u >= 0.64 && u < 0.80) bloom = 1 - ease.inQuad((u - 0.64) / 0.16);
  const hopY = -4.5 * Math.sin(Math.PI * seg(u, 0.42, 0.62));
  const land = bump(u, 0.62, 0.76);
  return {
    u, bloom, land,
    x: 1.8 * Math.sin(u * TAU + 0.3),
    y: hopY + 1.0 * Math.sin(u * TAU * 2),
    lean: 0.08 * Math.sin(u * TAU * 2) + 0.04 * bloom,
    sx: 1 + 0.06 * land - 0.03 * Math.max(0, -hopY / 5),
    sy: 1 - 0.05 * land + 0.04 * Math.max(0, -hopY / 5),
  };
}

function drawCactus(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // pot
  {
    const topY = cy + 11.5, botY = cy + 22.5;
    g.shade(cx - 17, topY - 4, cx + 17, botY + 1, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      // rim
      const inRim = Y >= topY - 3.6 && Y <= topY + 0.4 && Math.abs(X - cx) <= 14.4 - Math.max(0, (topY - 3.6 - Y) * 0.8);
      const q = clamp((Y - topY) / (botY - topY));
      const halfW = lerp(12.6, 9.4, q);
      const inPot = Y > topY && Y <= botY && Math.abs(X - cx) <= halfW;
      if (!inRim && !inPot) return 0;
      const nx = (X - cx) / 14, light = -nx * 0.7 - (inRim ? 0.3 : 0.1);
      let col = A[2];
      if (light > 0.28) col = A[3];
      if (light < -0.3) col = A[1];
      if (light < -0.62) col = A[0];
      if (inRim && Y < topY - 2.4) col = light > 0.1 ? A[3] : A[2];
      if (inRim && Y > topY - 0.9) col = light > 0 ? A[1] : A[0];
      // painted zigzag band
      if (inPot && !inRim && Math.abs(Y - (topY + 5.5)) < 1.1 && Math.sin(X * 1.5) > 0.15) col = A[3];
      return col;
    });
    // soil
    g.ellipse(cx, topY - 0.6, 10.5, 1.9, C[1]);
    g.ellipse(cx - 2, topY - 1.0, 5.5, 1.0, C[2]);
  }

  // side arms, waving
  for (const s of [-1, 1]) {
    const wave = Math.sin(P.u * TAU * 2 + (s < 0 ? 1.0 : 0)) * 0.5 + 0.5;
    const raise = 0.45 * wave + 0.75 * P.bloom;
    const bx0 = cx + s * 8.5, by0 = cy + 1;
    const tipX = cx + s * (15.5 + 1.5 * wave), tipY = cy - 1.5 - 6.5 * raise;
    const ctrlX = cx + s * 16.5, ctrlY = cy + 1.5 - 1.5 * raise;
    for (let k = 0; k <= 8; k++) {
      const q = k / 8, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * bx0 + b * ctrlX + c2 * tipX, py = a * by0 + b * ctrlY + c2 * tipY;
      const rad = lerp(5.2, 4.0, q) + 0.6 * Math.sin(Math.PI * q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          const lit = (-dx * 0.5 - dy * 0.68) / rad;
          let col = C[4];
          if (lit > 0.2) col = C[5];
          if (lit > 0.52) col = C[6];
          if (lit < -0.28) col = C[3];
          if (lit < -0.6) col = C[2];
          if (Math.abs(dx * 0.9 + dy * 0.3) < 0.55 && lit > -0.2) col = C[3];
          g.set(px + dx, py + dy, col, 1);
        }
    }
    // arm spines
    for (let k = 1; k <= 4; k++) {
      const q = k / 5, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * bx0 + b * ctrlX + c2 * tipX, py = a * by0 + b * ctrlY + c2 * tipY;
      g.set(px + s * 6.2, py - 1, C[7], 1);
      g.set(px + s * 6.8, py - 2, C[6], 1);
    }
  }

  // main body
  {
    const rx = 10.8 * P.sx, ry = 16.5 * P.sy, byC = cy - 2.5;
    g.shade(cx - 14, byC - ry - 2, cx + 14, byC + ry + 2, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - byC;
      const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
      const rr = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.3);
      if (rr > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if (light > 0.16) col = C[5];
      if (light > 0.48) col = C[6];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
      // ribs
      const rib = Math.sin(dx0 * 0.95);
      if (rib > 0.72) col = light > 0.1 ? C[5] : C[4];
      if (rib < -0.72) col = light > 0.1 ? C[3] : C[2];
      if (rr > 0.88) col = light > 0.15 ? C[4] : C[2];
      return col;
    });
    // spines along the silhouette
    for (const [sx0, sy0] of [[-10.5, -9], [-11, -3], [-10.5, 3], [-9.5, 8], [10.5, -9], [11, -3], [10.5, 3], [9.5, 8]]) {
      const [px, py] = rot(sx0 * P.sx, sy0 * P.sy);
      const dir = Math.sign(sx0);
      g.set(px + dir, py, C[7], 1);
      g.set(px + dir * 2, py - 1, C[6], 1);
      g.set(px + dir * 2, py + 1, C[6], 1);
    }
  }

  // face
  const happy = P.bloom > 0.3;
  const blink = bump(P.u, 0.86, 0.92) > 0.45;
  const lookX = Math.round(0.7 * Math.sin(P.u * TAU * 2 + 0.4));
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 4.2, -4.2);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.7, 3.2, C[0]);
      g.ellipse(ex, ey + 0.7, 2.3, 2.3, C[1]);
      g.set(ex + lookX - 0.9, ey - 1.2, C[7], 1);
      g.set(ex + lookX, ey - 1.5, C[7], 1);
      g.set(ex + lookX + 0.9, ey + 1.1, C[3], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 7.0, 0.4);
    g.set(bx0, by0, G[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, G[2], 1);
    g.set(bx0, by0 + 1, G[2], 1);
  }
  // mouth
  {
    const [mx, my] = rot(0, 0.2);
    if (P.bloom > 0.45) {
      g.ellipse(mx, my + 1.4, 2.0, 1.9, C[0]);
      g.ellipse(mx, my + 2.0, 1.1, 0.9, G[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.2, my + 1.0 + Math.sin(Math.PI * q) * 1.0, C[0], 1);
        }
      g.set(mx, my + 1.0, C[0], 1);
    }
  }

  // crown flower
  {
    const [fx0, fy0] = rot(0, -18.5);
    const k = Math.max(0, P.bloom);
    const N = 7;
    const spin = P.u * TAU * 0.5;
    if (k < 0.2) {
      g.ellipse(fx0, fy0 + 1.0, 2.6, 3.2, G[2]);
      g.ellipse(fx0 - 0.6, fy0, 1.6, 1.9, G[3]);
      g.ellipse(fx0, fy0 + 2.2, 2.0, 1.6, C[4]);
    } else {
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + spin;
        const len = lerp(3.0, 8.2, k) + 0.4 * Math.sin(P.u * TAU * 4 + i);
        const wid = lerp(1.4, 3.1, k);
        for (let s = 0; s <= len; s++) {
          const q = s / len;
          const px = fx0 + Math.cos(a) * (1.5 + s), py = fy0 + Math.sin(a) * (1.5 + s) * 0.86;
          const rad = Math.sin(Math.PI * Math.min(1, q * 0.9 + 0.08)) * wid, ri = Math.ceil(rad);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > rad * rad + 0.3) continue;
              const col = q > 0.7 ? G[3] : q < 0.25 ? G[1] : G[2];
              g.set(px + dx, py + dy, col, 1);
            }
        }
      }
      g.ellipse(fx0, fy0, 2.7 * k + 0.6, 2.5 * k + 0.6, A[2]);
      g.ellipse(fx0 - 0.5, fy0 - 0.5, 1.6 * k + 0.3, 1.5 * k + 0.3, A[3]);
      g.set(fx0 + 0.8, fy0 + 0.8, A[1], 1);
      g.set(fx0 - 0.8, fy0 + 0.6, A[1], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // sparkles when the flower pops open
  const ba = wrap(t - T_BLOOM, D);
  if (ba < 0.6) {
    const P0 = poseAt(T_BLOOM);
    const [fx0, fy0] = [P0.x, 2 + P0.y - 18.5];
    for (let i = 0; i < 10; i++) {
      const r = rng(o.seed, i, 29);
      const a = (i / 10) * TAU + r.range(-0.25, 0.25);
      const d = 4 + ease.outCubic(clamp(ba / 0.45)) * r.range(12, 22);
      const al = clamp(1 - ba / 0.6) * 0.95;
      const x = fx0 + Math.cos(a) * d, y = fy0 + Math.sin(a) * d * 0.85;
      p.dot(x, y, i % 2 ? G[3] : C[7], al);
      if (i % 2 === 0) p.glow(x, y, 3, G[2], 0.35 * al);
    }
  }

  p.glow(cx, cy - 6, 36, C[5], 0.07);
  if (P.bloom > 0.1) p.glow(P.x, 2 + P.y - 18.5, 10 + 4 * P.bloom, G[2], 0.2 * P.bloom);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawCactus(p, C, A, G, t, o, P);
}
