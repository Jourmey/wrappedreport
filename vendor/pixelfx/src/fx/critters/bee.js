// A front-facing fuzzy bee: it hovers side to side with wings blurring, antennae bouncing,
// tiny arms waving and a trail of golden pollen dust drifting off behind it.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Bee",
  desc: "A round fuzzy bee hovers side to side with blurring wings, bouncing antennae and waving arms, shedding a trail of golden pollen dust.",
  tags: ["critter", "bee", "insect", "meadow", "hover", "pollen", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 2.8,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#1c1004", "#3a2208", "#6a400c", "#a86810", "#e0a020", "#ffd040", "#ffe890", "#fffbe0"],
    accent: ["#7a1a2a", "#c43a52", "#f07088", "#ffc0cc"],
    glow: ["#7a4a08", "#d89018", "#ffd040", "#fff0a0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-30, -34, 60, 62);

function poseAt(t) {
  const u = wrap(t, D) / D;
  return {
    u,
    x: 7.0 * Math.sin(u * TAU * 2),
    y: 2 + 2.2 * Math.sin(u * TAU * 4 + 0.5),
    lean: -0.16 * Math.cos(u * TAU * 2),
    wf: Math.sin(u * TAU * 12),
    bob: Math.sin(u * TAU * 4 + 0.5),
  };
}

function drawWing(p, sx, sy, ang, len, wid, C, outer, inner, vein) {
  const ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
  const pts = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    const ex = Math.cos(a) * len, ey = Math.sin(a) * wid;
    pts.push([sx + ca * (len + ex) * 0.5 + nx * ey, sy + sa * (len + ex) * 0.5 + ny * ey]);
  }
  p.poly(pts, outer, 1);
  const innerPts = pts.map(([x, y]) => [sx + (x - sx) * 0.68, sy + (y - sy) * 0.68]);
  p.poly(innerPts, inner, 1);
  if (vein) p.line(sx + ca * 2.2, sy + sa * 2.2, sx + ca * len * 0.92, sy + sa * len * 0.92, vein, 1);
}

function drawBee(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // wings on the painter (behind the body), layered solid copies read as a wingbeat blur
  for (const s of [-1, 1]) {
    const [sx, sy] = rot(s * 9.0, -7.4);
    const baseAng = s > 0 ? -0.95 : Math.PI + 0.95;
    const ang = baseAng + s * 0.3 * P.wf;
    for (const off of [-0.28, 0.28]) drawWing(p, sx, sy, ang + s * off, 13.5, 5.2, C, C[5], C[6], 0);
    drawWing(p, sx, sy, ang, 15.5, 6.2, C, C[6], C[7], C[5]);
  }

  // body
  const rx = 17, ry = 18.5;
  g.shade(cx - 20, cy - 20, cx + 20, cy + 21, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - cx, dy0 = Y - cy;
    const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
    const r = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    if (r > 1 + 0.028 * Math.sin(ang * 18)) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    const dark = (dy > 0.16 && dy < 0.42) || (dy > 0.62 && dy < 0.86);
    let col;
    if (dark) {
      col = C[1];
      if (light > 0.2) col = C[2];
      if (light > 0.5) col = C[3];
      if (light < -0.3) col = C[0];
    } else {
      col = C[4];
      if (light > 0.15) col = C[5];
      if (light > 0.46) col = C[6];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
    }
    return col;
  });

  // antennae, bouncing with lag
  for (const s of [-1, 1]) {
    const bx0 = cx + s * 4.4, by0 = cy - 16.8;
    const sway = 0.32 * Math.sin(P.u * TAU * 2 + (s < 0 ? 0.9 : 0.2)) - P.lean * 1.2;
    let px = bx0, py = by0;
    for (let k = 1; k <= 8; k++) {
      const q = k / 8;
      const a = s * (0.28 + 0.28 * q + sway * q);
      px += Math.sin(a) * 1.45;
      py -= Math.cos(a) * 1.45;
      const rad = lerp(1.25, 0.75, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[2] : C[1], 1);
        }
    }
    g.ellipse(px, py - 0.8, 2.6, 2.6, C[4]);
    g.ellipse(px - 0.5, py - 1.3, 1.5, 1.4, C[5]);
  }

  // arms waving
  for (const s of [-1, 1]) {
    const ax = cx + s * 13.6, ay = cy + 5.6;
    const wv = 0.4 * Math.sin(P.u * TAU * 4 + (s < 0 ? 1.2 : 0));
    const ang = s > 0 ? 0.45 + wv : Math.PI - 0.45 - wv;
    for (let k = 0; k <= 6; k++) {
      const q = k / 6, px = ax + Math.cos(ang) * 7.2 * q, py = ay + Math.sin(ang) * 7.2 * q;
      const rad = lerp(2.6, 1.5, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
        }
    }
  }

  // little dangling legs
  for (const s of [-1, 1]) {
    const lx = cx + s * 5.2, ly = cy + 18.0;
    for (let k = 0; k < 4; k++) g.set(lx + s * 0.35 * k, ly + k, C[1], 1);
    g.set(lx + s * 1.2, ly + 4, C[2], 1);
  }

  // face
  const blink = bump(P.u, 0.5, 0.56) > 0.45;
  const lookX = Math.round(1.1 * Math.sin(P.u * TAU * 2));
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 7.2, -5.2);
    if (blink) {
      for (let i = -3; i <= 3; i++) g.set(ex + i, ey + 1.0 - Math.abs(i) * 0.3, C[0], 1);
    } else {
      g.ellipse(ex, ey, 4.4, 5.2, C[0]);
      g.ellipse(ex, ey + 1.0, 3.8, 3.8, C[1]);
      g.ellipse(ex + lookX - 1.3, ey - 1.8, 1.3, 1.4, C[7]);
      g.set(ex + lookX, ey - 2.4, C[7], 1);
      g.set(ex + lookX + 1.4, ey + 1.8, C[3], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 12.4, 1.2);
    g.set(bx0, by0, A[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
    g.set(bx0, by0 + 1, A[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0 + 1, A[2], 1);
  }
  // smile
  {
    const [mx, my] = rot(0, 2.4);
    for (let i = -3; i <= 3; i++) g.set(mx + i, my + (i * i) * 0.32, C[0], 1);
    g.set(mx - 4, my - 0.5, C[0], 1);
    g.set(mx + 4, my - 0.5, C[0], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // pollen dust trailing behind
  cycle(t, D, 14, o.seed * 3 + 5, 1.5, (age, L, r) => {
    const x0 = r.range(-22, 22), y0 = r.range(6, 22);
    const x = P.x * 0.55 + x0 + Math.sin(age * 3 + r.next() * 6) * 3 - P.x * 0.4 * (age / L);
    const y = P.y + y0 + age * r.range(5, 12);
    const al = Math.min(1, age * 3, (L - age) * 3) * (0.55 + 0.4 * Math.sin(age * 7 + r.next() * 6));
    if (al <= 0.02) return;
    const big = r.chance(0.35);
    p.dot(x, y, big ? G[3] : G[2], al);
    if (big) p.glow(x, y, 3, G[2], 0.35 * al);
  });

  p.glow(cx, cy, 42, G[2], 0.13);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawBee(p, C, A, G, t, o, P);
}
