// A front-facing panda: it raises a bamboo stalk, takes a big crunchy bite, then chews
// happily with puffed cheeks while little bamboo crumbs drift down.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Panda",
  desc: "A round front-facing panda raises a bamboo stalk, takes a crunchy bite, then chews happily with puffed cheeks as bamboo crumbs drift down.",
  tags: ["critter", "panda", "bear", "bamboo", "forest", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0e0e12", "#1c1c24", "#32323e", "#52525e", "#8a8a94", "#c8c8d0", "#eeeef2", "#ffffff"],
    accent: ["#1e3a14", "#3a6a22", "#5c9a32", "#a4d060"],
    glow: ["#4a2a30", "#a06070", "#f0a0b0", "#fff0f4"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-34, -34, 68, 70);
const T_BITE = 0.36 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const raise = bump(u, 0.14, 0.44);
  const open = bump(u, 0.26, 0.42);
  const chew = bump(u, 0.44, 0.88);
  const chewWave = Math.sin(TAU * 5 * seg(u, 0.44, 0.88)) * chew;
  return {
    u, raise, open, chew, chewWave,
    x: 2.0 * Math.sin(u * TAU + 0.4),
    y: 1.4 * Math.sin(u * TAU * 2) + 0.8 * chewWave,
    tilt: 0.07 * Math.sin(u * TAU * 2) + 0.06 * raise,
    ear: 0.5 * Math.sin(u * TAU * 4),
  };
}

function drawPanda(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.tilt), sn = Math.sin(P.tilt);
  const head = (dx, dy) => [cx + dx * cs - dy * sn, cy - 9 + dx * sn + dy * cs];

  // feet
  for (const s of [-1, 1]) {
    const fx = cx + s * 8.6, fy = cy + 20.6;
    g.ellipse(fx, fy, 6.0, 3.8, C[1]);
    g.ellipse(fx, fy - 0.4, 4.0, 2.2, C[2]);
    g.ellipse(fx, fy, 3.2, 1.8, C[4]);
    for (const d of [-2, 0, 2]) g.set(fx + d, fy + 1.6, C[2], 1);
  }

  // torso
  g.shade(cx - 20, cy - 9, cx + 20, cy + 25, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 17.5, dy = (Y - (cy + 8)) / 16;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[6];
    if (light > 0.14) col = C[7];
    if (light < -0.28) col = C[5];
    if (light < -0.58) col = C[4];
    // soft chest fluff shadow
    if (((dx / 0.72) ** 2 + ((dy + 0.1) / 0.5) ** 2) < 1 && light < 0.1) col = C[5];
    return col;
  });

  // arms
  for (const s of [-1, 1]) {
    const shX = cx + s * 15.4, shY = cy + 3.2;
    const pawX = s < 0 ? cx - 12.2 : cx + 14.4;
    const pawY = s < 0 ? cy + 13.4 : cy + 10.8 + 1.0 * P.raise;
    for (let k = 0; k <= 7; k++) {
      const q = k / 7;
      const px = lerp(shX, pawX, q) + s * Math.sin(Math.PI * q) * 2.4;
      const py = lerp(shY, pawY, q) + Math.sin(Math.PI * q) * 0.8;
      const rad = lerp(4.6, 3.4, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx + dy < -rad * 0.5 ? C[3] : dx + dy > rad * 0.4 ? C[0] : C[1], 1);
        }
    }
    if (s < 0) {
      g.ellipse(pawX, pawY, 4.2, 3.8, C[1]);
      g.ellipse(pawX - 0.6, pawY - 0.8, 2.6, 2.0, C[3]);
      for (const d of [-1.6, 0, 1.6]) g.set(pawX + d, pawY + 2.4, C[2], 1);
    }
  }

  // bamboo stalk, raised to the mouth for the bite
  {
    const bx0 = cx + 17.5, by0 = cy + 19;
    const tipX = lerp(cx + 9.5, cx + 2.8, P.raise);
    const tipY = lerp(cy - 6.5, cy - 1.4, P.raise);
    const midX = cx + 15.8, midY = cy + 5;
    const n = 26;
    for (let k = 0; k <= n; k++) {
      const q = k / n, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * bx0 + b * midX + c2 * tipX + Math.sin(q * 3.2 + P.u * TAU * 2) * 0.6 * q;
      const py = a * by0 + b * midY + c2 * tipY;
      const rad = lerp(2.7, 1.9, q), ri = Math.ceil(rad);
      const node = Math.abs((q * n) % 5 - 2.5) < 0.35;
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          const col = node ? A[1] : dx < -rad * 0.35 ? A[3] : dx > rad * 0.4 ? A[1] : A[2];
          g.set(px + dx, py + dy, col, 1);
        }
    }
    // leaves near the tip
    for (const [q, ang, len] of [[0.84, -0.9, 5.8], [0.92, -0.3, 5.2], [0.78, -1.5, 4.4]]) {
      const a0 = (1 - q) * (1 - q), b0 = 2 * (1 - q) * q, c0 = q * q;
      const lx = a0 * bx0 + b0 * midX + c0 * tipX, ly = a0 * by0 + b0 * midY + c0 * tipY;
      const a = ang + 0.12 * Math.sin(P.u * TAU * 2 + q * 5);
      for (let k = 0; k <= 6; k++) {
        const qq = k / 6, px = lx + Math.cos(a) * len * qq, py = ly + Math.sin(a) * len * qq;
        const rad = Math.sin(Math.PI * qq) * 1.6 + 0.4, ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad * rad + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? A[3] : A[2], 1);
          }
      }
    }
  }

  // right paw gripping the bamboo
  {
    const pawX = cx + 14.4, pawY = cy + 10.8 + 1.0 * P.raise;
    g.ellipse(pawX, pawY, 4.2, 3.8, C[1]);
    g.ellipse(pawX - 0.6, pawY - 0.8, 2.6, 2.0, C[3]);
    for (const d of [-1.6, 0, 1.6]) g.set(pawX + d, pawY + 2.4, C[2], 1);
  }

  // ears (behind the head)
  for (const s of [-1, 1]) {
    const [ex, ey] = head(s * 12.8, -12.2 - 0.6 * P.ear * (s < 0 ? -1 : 1));
    g.ellipse(ex, ey, 5.4, 5.2, C[1]);
    g.ellipse(ex, ey + 0.4, 3.4, 3.2, C[3]);
    g.ellipse(ex - 0.6, ey - 0.4, 2.0, 1.8, C[4]);
  }

  // head
  const hrx = 17.2, hry = 15.0;
  g.shade(cx - 22, cy - 28, cx + 22, cy + 9, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - cx, dy0 = Y - (cy - 9);
    const dx = (dx0 * cs + dy0 * sn) / hrx, dy = (-dx0 * sn + dy0 * cs) / hry;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[6];
    if (light > 0.14) col = C[7];
    if (light < -0.28) col = C[5];
    if (light < -0.58) col = C[4];
    return col;
  });

  // eye patches
  const happy = P.chew > 0.25;
  const blink = bump(P.u, 0.93, 0.985) > 0.45;
  const lookX = Math.round(0.9 * Math.sin(P.u * TAU * 2 + 0.4));
  for (const s of [-1, 1]) {
    const [px, py] = head(s * 7.6, -1.4);
    const a = s * 0.3, ca = Math.cos(a), sa = Math.sin(a);
    for (let dy = -7; dy <= 7; dy++)
      for (let dx = -7; dx <= 7; dx++) {
        const ux = dx * ca + dy * sa, uy = -dx * sa + dy * ca;
        if ((ux / 5.2) ** 2 + (uy / 6.4) ** 2 > 1) continue;
        g.set(px + dx, py + dy, C[0], 1);
      }
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(px + i, py + 0.8 - Math.abs(i) * 0.25, C[7], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(px + i, py + 1.2 - (2 - Math.abs(i)) * 0.85, C[7], 1);
    } else {
      g.ellipse(px, py, 2.6, 2.8, C[7]);
      g.ellipse(px + lookX, py, 1.7, 1.9, C[0]);
      g.set(px + lookX - 0.8, py - 1.0, C[7], 1);
      g.set(px + lookX + 0.8, py + 0.9, C[4], 1);
    }
  }

  // nose
  {
    const [nx, ny] = head(0, 3.4);
    g.ellipse(nx, ny, 3.2, 2.2, C[0]);
    g.set(nx - 0.8, ny - 0.6, C[4], 1);
  }

  // mouth
  {
    const [mx, my] = head(0, 6.0);
    if (P.open > 0.14) {
      g.ellipse(mx, my + 0.6 + P.open, 2.4 + 2.4 * P.open, 1.0 + 2.8 * P.open, C[0]);
      g.ellipse(mx, my + 1.4 + P.open * 1.8, 1.6 + 0.8 * P.open, 0.7 + 0.9 * P.open, G[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.8, my + 1.0 + Math.sin(Math.PI * q) * 1.1, C[1], 1);
        }
      g.set(mx, my + 1.0, C[1], 1);
    }
  }

  // puffed cheeks while chewing
  if (P.chew > 0.2) {
    for (const s of [-1, 1]) {
      const [qx, qy] = head(s * 11.4, 3.0);
      const r = 2.0 + 1.8 * Math.max(0, s < 0 ? -P.chewWave : P.chewWave) + 0.6 * P.chew;
      g.ellipse(qx, qy, r + 0.5, r * 0.92 + 0.5, C[4]);
      g.ellipse(qx, qy, r, r * 0.92, C[6]);
      g.ellipse(qx - 0.5, qy - 0.5, r * 0.55, r * 0.5, C[7]);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    const [bx0, by0] = head(s * 12.6, 4.6);
    g.set(bx0, by0, G[2], 1);
    g.set(bx0, by0 + 1, G[2], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // bamboo crumbs at the bite
  const biteAge = wrap(t - T_BITE, D);
  if (biteAge < 0.65) {
    const P0 = poseAt(T_BITE);
    const [mx, my] = [P0.x, P0.y - 9 + 5.0];
    for (let i = 0; i < 8; i++) {
      const r = rng(o.seed, i, 41);
      const L = r.range(0.4, 0.6);
      if (biteAge > L) continue;
      const vx = r.range(-16, 16), vy = r.range(-10, 8);
      const x = mx + vx * biteAge, y = my + vy * biteAge + 22 * biteAge * biteAge;
      const al = Math.min(1, biteAge * 12, (L - biteAge) * 5);
      p.dot(x, y, r.chance(0.5) ? A[3] : A[2], al);
      if (i % 3 === 0) p.dot(x + 1, y, A[2], al);
    }
  }

  p.glow(cx, cy - 4, 42, C[6], 0.06);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawPanda(p, C, A, G, t, o, P);
}
