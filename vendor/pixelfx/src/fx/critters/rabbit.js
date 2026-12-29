// A front-facing cream bunny: long ears trailing behind as it crouches, springs up with paws
// tucked to its cheeks, and lands with a squash and a puff of dust.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Rabbit",
  desc: "A front-facing cream bunny crouches, springs into the air with long ears trailing and paws tucked to its cheeks, then lands with a squash and a puff of dust.",
  tags: ["critter", "rabbit", "bunny", "meadow", "hop", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2a1a18", "#4a302c", "#7a5448", "#b08a78", "#e0c4b0", "#f6e6d8", "#fff6ee", "#ffffff"],
    accent: ["#8a3040", "#c85a6e", "#f08a9a", "#ffc8d0"],
    glow: ["#4a2c30", "#a06870", "#e8b0b8", "#fff0f2"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-28, -40, 56, 66);
const T_LAND = 0.58 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const crouch = bump(u, 0.12, 0.24);
  const air = bump(u, 0.24, 0.58);
  const land = bump(u, 0.58, 0.72);
  const stretch = bump(u, 0.24, 0.40);
  let hopY = 0;
  if (u >= 0.12 && u < 0.24) hopY = 2.0 * ease.outCubic((u - 0.12) / 0.12);
  else if (u >= 0.24 && u < 0.58) {
    const q = (u - 0.24) / 0.34;
    hopY = lerp(2.0, 0, clamp(q * 6)) - 12 * Math.sin(Math.PI * q);
  } else if (u >= 0.58 && u < 0.72) hopY = 1.5 * Math.sin(Math.PI * (u - 0.58) / 0.14);
  return {
    u, hopY, air, crouch, land,
    sx: 1 + 0.09 * crouch - 0.06 * stretch + 0.09 * land,
    sy: 1 - 0.07 * crouch + 0.07 * stretch - 0.07 * land,
    x: 1.8 * Math.sin(u * TAU + 0.4),
    lean: 0.05 * Math.sin(u * TAU * 2),
  };
}

function drawRabbit(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, by = 6 + P.hopY;
  const hy = by - 12;

  // fluffy tail peeking out at the side
  {
    const tx0 = cx + 7.5, ty0 = by + 10.5;
    for (let dy = -6; dy <= 6; dy++)
      for (let dx = -6; dx <= 6; dx++) {
        const r = Math.hypot(dx, dy) + 0.5 * Math.sin(Math.atan2(dy, dx) * 7);
        if (r > 5.4) continue;
        g.set(tx0 + dx, ty0 + dy, dx + dy < -2 ? C[7] : dx + dy > 2 ? C[4] : C[5], 1);
      }
  }

  // ears, trailing with lag behind the hop
  for (const s of [-1, 1]) {
    const len = 15.5;
    const sway = 0.55 * Math.sin(P.u * TAU * 2 + (s < 0 ? 0.7 : 0.1));
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const q = k / 12;
      const Pq = poseAt(t - q * 0.15);
      const rootX = Pq.x + s * 4.6, rootY = 6 + Pq.hopY - 12 - 8.5;
      const px = rootX + s * (4.2 * Math.pow(q, 1.25) + 1.4 * sway * q);
      const py = rootY - len * q + 1.6 * Math.abs(sway) * q;
      pts.push([px, py, q]);
    }
    for (let k = 0; k < pts.length; k++) {
      const [px, py, q] = pts[k];
      const rad = lerp(3.5, 1.5, Math.pow(q, 0.9)) + 0.4 * Math.sin(Math.PI * q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < -rad * 0.3 ? C[6] : dx > rad * 0.35 ? C[4] : C[5], 1);
        }
      if (q > 0.16 && q < 0.92) {
        const ir = rad * 0.45, ri2 = Math.ceil(ir);
        for (let dy = -ri2; dy <= ri2; dy++)
          for (let dx = -ri2; dx <= ri2; dx++) {
            if (dx * dx + dy * dy > ir * ir + 0.2) continue;
            g.set(px + dx - s * 0.3, py + dy, A[2], 1);
          }
      }
    }
  }

  // body
  const brx = 12 * P.sx, bry = 11.5 * P.sy;
  g.shade(cx - 15, by - 12, cx + 15, by + 15, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / brx, dy = (Y - (by + 2)) / bry;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[5];
    if ((dx / 0.62) ** 2 + ((dy - 0.05) / 0.75) ** 2 < 1) col = C[6];
    if (light > 0.2) col = col === C[6] ? C[7] : C[6];
    if (light < -0.28) col = col === C[6] ? C[5] : C[4];
    if (light < -0.6) col = C[3];
    return col;
  });

  // feet, tucked up in the air
  for (const s of [-1, 1]) {
    const fx = cx + s * 5.4 * P.sx, fy = by + 12.4 - P.air * 2.2;
    g.ellipse(fx, fy, 4.0, 2.2, C[5]);
    g.ellipse(fx - 0.4, fy - 0.6, 3.0, 1.2, C[6]);
    g.set(fx - 1.4, fy + 1.4, C[4], 1);
    g.set(fx, fy + 1.6, C[4], 1);
    g.set(fx + 1.4, fy + 1.4, C[4], 1);
  }

  // head
  const hrx = 12.6 * P.sx, hry = 10.8 * P.sy;
  g.shade(cx - 15, hy - 13, cx + 15, hy + 13, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / hrx, dy = (Y - hy) / hry;
    if (Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dy), 2.15) > 1) return 0;
    const light = -dx * 0.5 - dy * 0.72;
    let col = C[5];
    if (light > 0.14) col = C[6];
    if (light > 0.46) col = C[7];
    if (light < -0.28) col = C[4];
    if (light < -0.6) col = C[3];
    return col;
  });

  // paws tucked up to the cheeks while airborne
  for (const s of [-1, 1]) {
    const px0 = cx + s * (8.4 - 2.6 * P.air) * P.sx, py0 = by - 1.5 - 5.5 * P.air;
    g.ellipse(px0, py0, 3.0, 3.5, C[5]);
    g.ellipse(px0 - 0.5, py0 - 0.6, 2.1, 2.4, C[6]);
    g.set(px0 - 1, py0 + 1.4, C[4], 1);
    g.set(px0 + 1, py0 + 1.4, C[4], 1);
  }

  // face
  const happy = P.air > 0.35;
  const blink = bump(P.u, 0.8, 0.87) > 0.45;
  for (const s of [-1, 1]) {
    const ex = cx + s * 5.0 * P.sx, ey = hy - 1.4 * P.sy;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.8, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.7, 3.2, C[0]);
      g.ellipse(ex, ey + 0.7, 2.2, 2.2, C[1]);
      g.set(ex - 0.8, ey - 1.2, C[7], 1);
      g.set(ex + 0.1, ey - 1.4, C[7], 1);
      g.set(ex + 0.9, ey + 1.1, C[3], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    const bx0 = cx + s * 8.6 * P.sx, by0 = hy + 2.4 * P.sy;
    g.set(bx0, by0, A[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
    g.set(bx0, by0 + 1, A[2], 1);
  }
  // nose and mouth
  {
    const nx0 = cx, ny0 = hy + 2.2 * P.sy;
    g.ellipse(nx0, ny0, 1.9, 1.4, A[1]);
    g.set(nx0 - 0.6, ny0 - 0.5, A[3], 1);
    if (happy) {
      g.ellipse(nx0, ny0 + 3.0, 2.0, 2.0, C[1]);
      g.ellipse(nx0, ny0 + 3.6, 1.2, 1.0, A[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(nx0 + s * q * 2.3, ny0 + 1.3 + Math.sin(Math.PI * q) * 1.2, C[1], 1);
        }
      g.set(nx0, ny0 + 1.3, C[1], 1);
      g.set(nx0 - 0.6, ny0 + 3.0, C[7], 1);
      g.set(nx0 + 0.6, ny0 + 3.0, C[7], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // whiskers
  for (const s of [-1, 1]) {
    const wx = cx + s * 4.6 * P.sx, wy = hy + 3.6 * P.sy;
    for (const [dy, len, slope] of [[-1.6, 7.5, -0.3], [-0.2, 8.2, 0.02], [1.2, 7.4, 0.34]]) {
      for (let k = 1; k <= len; k++) {
        const q = k / len;
        p.dot(wx + s * k, wy + dy * q + slope * k * 0.5, C[7], 0.8 * (1 - q * 0.45));
      }
    }
  }

  // dust puffs on landing
  const landAge = wrap(t - T_LAND, D);
  if (landAge < 0.65) {
    const P0 = poseAt(T_LAND);
    for (let i = 0; i < 8; i++) {
      const r = rng(o.seed, i, 47), s = i % 2 ? 1 : -1;
      const a = r.range(-0.5, 0.5);
      const e = ease.outCubic(clamp(landAge / r.range(0.42, 0.6)));
      const x = P0.x + s * (5 + r.range(8, 16) * e) + Math.cos(a) * 2 * e;
      const y = 6 + P0.hopY + 13 - r.range(2, 6) * e + Math.sin(a) * 2;
      const rad = 1.4 + r.range(2.2, 3.8) * e, al = clamp(1 - landAge / 0.65) * 0.42;
      p.disc(x, y, rad, C[6], (d) => al * (1 - d * 0.8));
      p.disc(x, y, rad * 0.55, C[7], (d) => al * 0.9 * (1 - d * 0.7));
    }
  }

  p.glow(cx, hy + 2, 32, C[5], 0.08);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawRabbit(p, C, A, G, t, o, P);
}
