// A front-facing axolotl: feathery gills waving, it crouches, springs up with a happy face,
// gills flaring and tail swishing behind, then lands with a squash and a puff of bubbles.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Axolotl",
  desc: "A smiling pink axolotl crouches, springs into the air with its feathery gills flaring and tail swishing, then lands with a squash and a puff of bubbles.",
  tags: ["critter", "axolotl", "salamander", "water", "cute", "hop", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2b1420", "#5a2a3c", "#935068", "#cf8ba0", "#f2bfd0", "#ffe0e8", "#fff4f6", "#ffffff"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-38, -34, 76, 72);
const T_LAND = 0.58 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const crouch = bump(u, 0.12, 0.24);
  const air = bump(u, 0.26, 0.58);
  const land = bump(u, 0.58, 0.72);
  let hopY = 0;
  if (u >= 0.12 && u < 0.24) hopY = 2.2 * ease.outCubic((u - 0.12) / 0.12);
  else if (u >= 0.24 && u < 0.58) {
    const q = (u - 0.24) / 0.34;
    hopY = lerp(2.2, 0, clamp(q * 6)) - 11 * Math.sin(Math.PI * q);
  } else if (u >= 0.58 && u < 0.72) hopY = 1.6 * Math.sin(Math.PI * (u - 0.58) / 0.14);
  const stretch = bump(u, 0.24, 0.40);
  return {
    u, hopY, air, crouch, land,
    sx: 1 + 0.09 * crouch - 0.07 * stretch + 0.09 * land,
    sy: 1 - 0.07 * crouch + 0.08 * stretch - 0.07 * land,
    x: 2.2 * Math.sin(u * TAU + 0.3) + 1.0 * air * Math.sin(u * TAU * 4),
    lean: 0.05 * Math.sin(u * TAU * 2) + 0.06 * air * Math.sin(u * TAU * 4 + 0.5),
  };
}

function drawGills(g, C, P, hx, hy, hrx, hry) {
  const baseAngles = [-0.62, -0.12, 0.42];
  const flare = P.air;
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const bx0 = hx + s * hrx * 0.88;
      const by0 = hy + (j - 1) * hry * 0.42;
      const wave = 0.26 * Math.sin(P.u * TAU * 2 + j * 1.15 + (s < 0 ? 0.7 : 0)) + 0.12 * Math.sin(P.u * TAU * 4 + j);
      const a = baseAngles[j] + wave - flare * (j - 1) * 0.2;
      const len = (10.5 + (j === 1 ? 1.5 : 0)) * (1 + 0.3 * flare);
      const dirX = s * Math.cos(a), dirY = Math.sin(a);
      const nx = -dirY, ny = dirX;
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const q = k / 8;
        const curve = 1.9 * Math.sin(Math.PI * q) * (j - 1) * s;
        pts.push([bx0 + dirX * len * q + nx * curve, by0 + dirY * len * q + ny * curve]);
      }
      // stalk
      for (let k = 0; k < pts.length; k++) {
        const [px, py] = pts[k], q = k / 8, rad = lerp(1.6, 0.75, q);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad + 0.3) continue;
            g.set(px + dx, py + dy, dy < -0.2 ? C[4] : C[3], 1);
          }
      }
      // feathery fronds along the stalk
      for (const q of [0.28, 0.48, 0.68, 0.86]) {
        const f = q * 8, i0 = Math.floor(f), i1 = Math.min(8, i0 + 1), tq = f - i0;
        const px = lerp(pts[i0][0], pts[i1][0], tq), py = lerp(pts[i0][1], pts[i1][1], tq);
        const tx = lerp(pts[i1][0] - pts[i0][0], dirX, 0.5), ty = lerp(pts[i1][1] - pts[i0][1], dirY, 0.5);
        const tl = Math.hypot(tx, ty) || 1;
        const ux = tx / tl, uy = ty / tl, wx = -uy, wy = ux;
        for (const side of [-1, 1]) {
          const fl = (3.4 - 1.7 * q) * (1 + 0.3 * Math.sin(P.u * TAU * 2 + j + q * 5 + side + s));
          const ex = px + (wx * side * 0.85 + ux * 0.5) * fl, ey = py + (wy * side * 0.85 + uy * 0.5) * fl;
          g.line(px, py, ex, ey, C[3], 1);
          g.set(ex, ey, C[4], 1);
          g.set(lerp(px, ex, 0.55), lerp(py, ey, 0.55), C[4], 1);
        }
      }
    }
  }
}

function drawAxolotl(p, C, G, t, o, P) {
  const g = BODY.clear();
  const hx = P.x, hy = -8 + P.hopY;
  const hrx = 15 * P.sx, hry = 11.5 * P.sy;
  const tx = P.x * 0.85, ty = 7 + P.hopY * 0.92;
  const trx = 9.5 * P.sx, tryy = 10.5 * P.sy;

  // tail swishing behind
  {
    const sway = 0.55 * Math.sin(P.u * TAU * 2 + 0.3) + 0.45 * P.air * Math.sin(P.u * TAU * 4 + 0.2);
    const baseX = tx + 1.5, baseY = ty + tryy * 0.55;
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const q = k / 10;
      pts.push([baseX + sway * 14 * Math.pow(q, 1.3) + 3.5 * q, baseY + 16 * q - P.air * 3 * q]);
    }
    for (let k = 0; k < pts.length; k++) {
      const q = k / 10, [px, py] = pts[k], rad = 4.6 * Math.sin(Math.PI * (0.12 + 0.82 * q)) + 0.8;
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < -rad * 0.25 ? C[5] : dx > rad * 0.3 ? C[3] : C[4], 1);
        }
    }
  }

  // gills behind the head
  drawGills(g, C, P, hx, hy, hrx, hry);

  // torso
  g.shade(tx - trx - 1, ty - tryy - 1, tx + trx + 1, ty + tryy + 1, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - tx) / trx, dy = (Y - ty) / tryy;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.7;
    let col = C[4];
    if ((dx / 0.66) ** 2 + ((dy - 0.12) / 0.78) ** 2 < 1) col = C[5];
    if (light > 0.3 && col === C[5]) col = C[6];
    if (light > 0.35 && col === C[4]) col = C[5];
    if (light < -0.3) col = C[3];
    if (light < -0.62) col = C[2];
    return col;
  });

  // feet
  for (const s of [-1, 1]) {
    const fx = tx + s * 5.2 * P.sx, fy = ty + tryy - 0.5 - P.air * 1.5;
    g.ellipse(fx, fy, 3.4, 1.9, C[4]);
    g.set(fx - 2, fy + 1.2, C[3], 1);
    g.set(fx + 2, fy + 1.2, C[3], 1);
  }

  // little arms paddling
  for (const s of [-1, 1]) {
    const ax = tx + s * trx * 0.9, ay = ty - 1.5;
    const wv = Math.sin(P.u * TAU * 2 + (s < 0 ? 0.9 : 0)) * 0.35 + P.air * 0.6 * Math.sin(P.u * TAU * 4 + s);
    const ang = s > 0 ? 0.55 + wv : Math.PI - 0.55 - wv;
    const hx2 = ax + Math.cos(ang) * 5.5, hy2 = ay + Math.sin(ang) * 5.5;
    for (let k = 0; k <= 5; k++) {
      const q = k / 5, px = lerp(ax, hx2, q), py = lerp(ay, hy2, q), rad = lerp(1.7, 1.0, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
        }
    }
    g.set(hx2, hy2 - 1, C[5], 1);
    g.set(hx2 + s * 0.8, hy2 + 1, C[5], 1);
  }

  // head: a wide soft square face
  g.shade(hx - hrx - 1, hy - hry - 1, hx + hrx + 1, hy + hry + 1, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - hx) / hrx, dy = (Y - hy) / hry;
    if (Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.3) > 1) return 0;
    const light = -dx * 0.55 - dy * 0.72;
    let col = C[4];
    if (light > 0.14) col = C[5];
    if (light > 0.48) col = C[6];
    if (light < -0.25) col = C[3];
    if (light < -0.6) col = C[2];
    return col;
  });

  // freckles and cheeks
  for (const [fx, fy] of [[-4.5, -6.5], [1.8, -7.4], [5.6, -4.8], [-1.5, -3.6], [9.5, -2.0]]) {
    g.set(hx + fx * P.sx, hy + fy * P.sy, C[3], 0.75);
  }
  for (const s of [-1, 1]) {
    const bx0 = hx + s * 11.2 * P.sx, by0 = hy + 2.6 * P.sy;
    g.set(bx0, by0, C[4], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, C[4], 1);
    g.set(bx0, by0 + 1, C[4], 1);
  }
  // nostrils
  g.set(hx - 2, hy + 0.8, C[3], 1);
  g.set(hx + 2, hy + 0.8, C[3], 1);

  // eyes
  const happy = P.air > 0.3;
  const blink = bump(P.u, 0.78, 0.86) > 0.45;
  for (const s of [-1, 1]) {
    const ex = hx + s * 7.0 * P.sx, ey = hy - 2.0 * P.sy;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.8, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.4, 2.8, C[0]);
      g.set(ex - 0.9, ey - 1.1, C[7], 1);
      g.set(ex + 0.9, ey + 1.0, C[2], 1);
    }
  }

  // mouth: gentle smile, open in a happy yip mid-hop
  {
    const mx = hx, my = hy + 4.0 * P.sy;
    if (P.air > 0.35) {
      g.ellipse(mx, my + 1.0, 2.7, 2.6, C[0]);
      g.ellipse(mx, my + 2.0, 1.5, 1.2, C[3]);
    } else {
      for (let i = -5; i <= 5; i++) {
        const yy = my + (i * i) * 0.075;
        g.set(mx + i, yy, C[0], 1);
      }
      g.set(mx - 5, my - 0.8, C[0], 1);
      g.set(mx + 5, my - 0.8, C[0], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[1] : C[2]), 1);
  g.draw(p, 1);

  // landing bubbles
  const landAge = wrap(t - T_LAND, D);
  if (landAge < 1.2) {
    for (let i = 0; i < 7; i++) {
      const r = rng(o.seed, i, 61), L = r.range(0.7, 1.15);
      if (landAge > L) continue;
      const rad = r.chance(0.5) ? r.range(0.6, 1.2) : r.range(1.4, 2.2);
      const x = tx + r.range(-14, 14) + Math.sin(landAge * 6 + i) * 0.8;
      const y = ty + 10 - (3 + r.range(10, 24) * landAge);
      const al = Math.min(1, landAge * 7, (L - landAge) * 4);
      bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], al, 0.09 * Math.sin(landAge * 8 + i));
    }
  }
  p.glow(hx, hy, 34, C[5], 0.08);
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

  drawAxolotl(p, C, G, t, o, P);
}
