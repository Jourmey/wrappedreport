// A front-facing baby whale: it bobs up, blows a tall fountain of droplets from its blowhole
// with a happy face, flippers waving and tail flukes kicking behind.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Whale",
  desc: "A round baby whale bobs up and blows a tall fountain of droplets from its blowhole, smiling with happy eyes, flippers waving and tail flukes kicking.",
  tags: ["critter", "whale", "sea", "spout", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0a1626", "#12283f", "#1d4262", "#2c628a", "#4a8ab0", "#7cb4d2", "#c0e2f0", "#f4fcff"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-32, -26, 64, 58);
const T_SPOUT = 0.16 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const spout = bump(u, 0.14, 0.58);
  return {
    u, spout,
    x: 2.2 * Math.sin(u * TAU + 0.3),
    y: -2.4 * spout + 1.4 * Math.sin(u * TAU),
    lean: 0.05 * Math.sin(u * TAU * 2),
  };
}

function drawWhale(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = 2 + P.y;
  const rx = 19, ry = 15.5;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // tail flukes kicking behind
  {
    const wave = Math.sin(P.u * TAU * 2 + 0.8);
    const kick = Math.sin(P.u * TAU * 2 + 1.5) * 2.2;
    const baseY = cy + 13;
    for (const s of [-1, 1]) {
      const sx0 = cx + s * 0.8, sy0 = baseY + 2;
      const tx0 = cx + s * 8.5 + wave * 2.5, ty0 = baseY + 8.5 + kick * 0.6;
      for (let k = 0; k <= 7; k++) {
        const q = k / 7, px = lerp(sx0, tx0, q), py = lerp(sy0, ty0, q) - Math.sin(Math.PI * q) * 1.5;
        const rad = lerp(2.6, 1.2, q) + 0.7 * Math.sin(Math.PI * q);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad * rad + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[4] : C[3], 1);
          }
      }
    }
    // tail stock
    for (let k = 0; k <= 5; k++) {
      const q = k / 5, px = cx + wave * 1.2 * q, py = baseY - 1 + q * 3, rad = lerp(3.6, 2.4, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
        }
    }
  }

  // body
  g.shade(cx - 22, cy - 18, cx + 22, cy + 18, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = X - cx, dy = Y - cy;
    if (Math.pow(Math.abs(dx / rx), 2.4) + Math.pow(Math.abs(dy / ry), 2.4) > 1) return 0;
    const nx = dx / rx, ny = dy / ry;
    const light = -nx * 0.5 - ny * 0.68;
    let col = C[4];
    const belly = (nx / 0.8) ** 2 + ((ny - 0.56) / 0.48) ** 2 < 1 && ny > 0.14;
    if (belly) {
      col = C[6];
      if (light > 0.1) col = C[7];
      if (light < -0.32) col = C[5];
    } else {
      if (light > 0.16) col = C[5];
      if (light > 0.46) col = C[6];
      if (light < -0.26) col = C[3];
      if (light < -0.58) col = C[2];
    }
    // throat grooves
    if (belly && P.spout < 0.35) {
      for (const gx of [-6, -3, 0, 3, 6]) {
        if (Math.abs(dx - gx) < 0.55 && dy > 7.6 && dy < 13.5) col = C[4];
      }
    }
    return col;
  });

  // blush
  for (const s of [-1, 1]) {
    const bx0 = cx + s * 13.5, by0 = cy + 2.6;
    g.set(bx0, by0, C[5], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, C[5], 1);
    g.set(bx0, by0 + 1, C[5], 1);
  }

  // blowhole
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 1.6, -ry + 1.2);
    g.set(bx0, by0, C[1], 1);
    g.set(bx0, by0 + 1, C[1], 1);
  }

  // eyes
  const happy = P.spout > 0.32;
  const blink = bump(P.u, 0.66, 0.73) > 0.45;
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 9.6, -1.8);
    if (blink || happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + (happy ? 1.1 : 0.8) - (2 - Math.abs(i)) * (happy ? 0.85 : 0.25), C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.8, 3.2, C[0]);
      g.ellipse(ex, ey + 0.8, 2.4, 2.2, C[1]);
      g.set(ex - 0.9, ey - 1.2, C[7], 1);
      g.set(ex, ey - 1.4, C[7], 1);
      g.set(ex + 1.0, ey + 1.1, C[3], 1);
    }
  }

  // mouth: a wide smile that opens happily while spouting
  {
    const [mx, my] = rot(0, 6.6);
    if (P.spout > 0.35) {
      g.ellipse(mx, my + 1.2, 4.6, 2.6, C[0]);
      g.ellipse(mx, my + 2.0, 2.8, 1.2, C[5]);
    } else {
      for (let i = -10; i <= 10; i++) {
        const q = i / 10;
        g.set(mx + i, my + q * q * 2.4 - 1.2, C[0], 1);
      }
      g.set(mx - 10, my - 1.8, C[0], 1);
      g.set(mx + 10, my - 1.8, C[0], 1);
    }
  }

  // side flippers waving
  for (const s of [-1, 1]) {
    const flap = Math.sin(P.u * TAU * 2 + (s < 0 ? 0.6 : 0)) * 0.45 + P.spout * 0.35;
    const [shX, shY] = rot(s * rx * 0.9, 2.5);
    const tipX = shX + s * (7.2 + 1.2 * flap), tipY = shY + 2.2 + 4.6 * flap;
    const ctrlX = (shX + tipX) / 2 + s * 1.5, ctrlY = (shY + tipY) / 2 - 2.2;
    for (let k = 0; k <= 7; k++) {
      const q = k / 7, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * shX + b * ctrlX + c2 * tipX, py = a * shY + b * ctrlY + c2 * tipY;
      const rad = lerp(3.0, 1.5, q) + 0.5 * Math.sin(Math.PI * q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -rad * 0.35 ? C[5] : dy > rad * 0.4 ? C[3] : C[4], 1);
        }
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // the spout: a column of water and an arc of droplets
  const sa = wrap(t - T_SPOUT, D);
  if (sa < 1.2) {
    const P0 = poseAt(T_SPOUT);
    const bx0 = P0.x, by0 = 2 + P0.y - ry + 1;
    const grow = ease.outCubic(clamp(sa / 0.2));
    const fade = clamp((1.2 - sa) / 0.3);
    const h = 21 * grow * (1 - 0.7 * ease.inOutSine(seg(sa, 0.42, 0.85)));
    for (let k = 0; k <= h; k++) {
      const q = h > 0 ? k / h : 0;
      const w = lerp(2.1, 0.7, q) * (1 + 0.25 * Math.sin(k * 0.7 + sa * 14));
      const xoff = Math.sin(k * 0.45 + sa * 11) * (0.3 + 1.1 * q);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w + 0.2) continue;
        const col = dx === 0 ? C[7] : Math.abs(dx) < w * 0.55 ? G[3] : G[2];
        p.dot(bx0 + xoff + dx, by0 - k, col, fade * (0.75 + 0.25 * Math.sin(k * 0.6 + sa * 9)));
      }
    }
    p.glow(bx0, by0 - h * 0.5, 12 + h * 0.3, G[2], 0.22 * fade);
    p.glow(bx0, by0 - h, 10, G[3], 0.18 * fade);
    for (let i = 0; i < 22; i++) {
      const r = rng(o.seed, i, 19), delay = r.range(0, 0.36), L = r.range(0.55, 0.95);
      const age = sa - delay;
      if (age < 0 || age >= L) continue;
      const vx = r.range(-15, 15), vy = r.range(22, 40), rad = r.range(0.5, 1.5);
      const x = bx0 + vx * age, y = by0 - 2 - vy * age + 0.5 * 46 * age * age;
      const al = Math.min(1, age * 10, (L - age) * 4);
      p.dot(x, y, r.chance(0.5) ? C[7] : G[3], al);
      if (rad > 0.9) p.glow(x, y, 3, G[2], 0.32 * al);
    }
  }

  p.glow(cx, cy, 36, C[5], 0.07);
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

  drawWhale(p, C, G, t, o, P);
}
