// A front-facing pufferfish that gulps itself round, spikes out, hovers a moment, then
// deflates with a burst of bubbles and settles back to a tiny pout.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Pufferfish",
  desc: "A round little pufferfish gulps itself huge with spikes out and wide eyes, hovers, then deflates with a puff of bubbles back to a tiny pout.",
  tags: ["critter", "pufferfish", "fish", "sea", "underwater", "inflate", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2a1408", "#5c2e0c", "#96500e", "#d4881a", "#f5b93a", "#ffd96a", "#fff0a8", "#fffbe8"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-36, -40, 72, 80);
const T_DEF = 0.56 * D;
const SPOTS = [[-0.45, -0.5, 0.11], [-0.08, -0.68, 0.1], [0.32, -0.56, 0.12], [0.62, -0.26, 0.1], [-0.72, -0.2, 0.1], [0.1, -0.34, 0.08], [-0.26, -0.26, 0.08], [0.46, -0.02, 0.07]];

function inflate(u) {
  if (u < 0.14) return ease.outBack(seg(u, 0, 0.14), 1.5);
  if (u < 0.56) return 1;
  if (u < 0.78) return 1 - ease.inOutCubic(seg(u, 0.56, 0.78));
  return 0;
}
function poseAt(t) {
  const u = wrap(t, D) / D;
  const k = inflate(u);
  const R = lerp(12.5, 22.5, clamp(k));
  return {
    u, k, R,
    x: 2.2 * Math.sin(u * TAU + 0.6) + 1.0 * Math.sin(u * TAU * 2) * k,
    y: -4.5 * clamp(k) - 1.4 * Math.sin(u * TAU * 2) * k + 0.9 * Math.sin(u * TAU),
    lean: 0.05 * Math.sin(u * TAU * 2),
    rx: R * (1 + 0.035 * Math.sin(u * TAU * 4) * k),
    ry: R * (1 - 0.035 * Math.sin(u * TAU * 4) * k) * 1.03,
  };
}

function drawFish(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y, rx = P.rx, ry = P.ry, k = clamp(P.k);
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
  const inv = (X, Y) => {
    const dx = X - cx, dy = Y - cy;
    return [dx * cs + dy * sn, -dx * sn + dy * cs];
  };

  // spikes around the rim, longer as it puffs up; skip where the side fins sit
  const nSp = 18;
  for (let i = 0; i < nSp; i++) {
    const a = -Math.PI + ((i + 0.5) / nSp) * TAU;
    if (Math.abs(a) < 0.42 || Math.abs(Math.abs(a) - Math.PI) < 0.42) continue;
    const sl = lerp(1.2, 5.2, k) + 0.8 * Math.sin(a * 3 + P.u * TAU * 2);
    const bx0 = cx + Math.cos(a) * rx * 0.96, by0 = cy + Math.sin(a) * ry * 0.96;
    const tx = cx + Math.cos(a) * (rx + sl), ty = cy + Math.sin(a) * (ry + sl * 0.95);
    g.line(bx0, by0, tx, ty, C[3], 1);
    g.set(lerp(bx0, tx, 0.55), lerp(by0, ty, 0.55), C[3], 1);
    g.set(lerp(bx0, tx, 0.8), lerp(by0, ty, 0.8), C[5], 1);
  }

  // body
  g.shade(-34, -38, 34, 36, (x, y, o2) => {
    const [dx, dy] = inv(x + 0.5, y + 0.5);
    if ((dx / rx) ** 2 + (dy / ry) ** 2 > 1) return 0;
    o2.t = 1;
    return C[4];
  });
  g.depths(6);
  g.recolor((x, y, c, a, tag) => {
    if (tag !== 1) return c;
    const [dx, dy] = inv(x + 0.5, y + 0.5);
    const nx = dx / rx, ny = dy / ry;
    const d = g.depth(x, y);
    const light = -nx * 0.55 - ny * 0.72;
    let col;
    const belly = (nx / 0.84) ** 2 + ((ny - 0.42) / 0.6) ** 2 < 1 && ny > 0.08;
    if (belly) {
      col = light < -0.35 ? C[5] : C[6];
      if (light > 0.12) col = C[7];
      if (d === 1 && ny > 0.7) col = C[4];
    } else {
      col = C[4];
      if (light > 0.18) col = C[5];
      if (light > 0.5) col = C[6];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
      if (d === 1 && ny > 0.35) col = C[3];
      for (const [sx, sy, sr] of SPOTS) {
        if (ny < 0.12 && Math.hypot(nx - sx, ny - sy) < sr) col = light > 0.3 ? C[4] : C[3];
      }
    }
    return col;
  });

  // side fins fanning out
  for (const s of [-1, 1]) {
    const flap = Math.sin((t / D) * TAU * 3 + (s < 0 ? 0.8 : 0)) * 0.5;
    const [bx0, by0] = rot(s * rx * 0.9, ry * 0.1);
    const baseAng = s > 0 ? 0.15 + flap : Math.PI - 0.15 + flap;
    const tips = [];
    for (let j = 0; j < 3; j++) {
      const ang = baseAng + (j - 1) * 0.38;
      const len = 7 + 1.6 * Math.sin(flap * 2 + j);
      tips.push([bx0 + Math.cos(ang) * len, by0 + Math.sin(ang) * len]);
    }
    g.poly([[bx0, by0], tips[0], tips[1], tips[2]], C[4]);
    g.line(bx0, by0, tips[0][0], tips[0][1], C[5], 1);
    g.line(bx0, by0, tips[1][0], tips[1][1], C[5], 1);
    g.line(bx0, by0, tips[2][0], tips[2][1], C[3], 1);
    g.set(tips[0][0], tips[0][1], C[6], 1);
  }

  // face
  const blink = bump(P.u, 0.84, 0.92) > 0.45;
  const eyeX = rx * 0.36, eyeY = -ry * 0.17;
  const es = lerp(3.3, 4.0, k);
  const lookX = Math.round(0.8 * Math.sin(P.u * TAU + 0.6));
  const lookY = Math.round(-0.7 * k);
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * eyeX, eyeY);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.7 - Math.abs(i) * 0.2, C[0], 1);
    } else {
      g.ellipse(ex, ey, es, es * 1.12, C[7]);
      g.ellipse(ex, ey + 0.7, es * 0.92, es * 0.82, C[6]);
      const pr = lerp(2.0, 1.35, k);
      g.ellipse(ex + lookX, ey + lookY, pr, pr * 1.18, C[0]);
      g.set(ex + lookX - 0.8, ey + lookY - 1.1, C[7], 1);
    }
  }
  // puffed cheeks
  if (k > 0.35) {
    for (const s of [-1, 1]) {
      const [qx, qy] = rot(s * rx * 0.58, ry * 0.16);
      g.set(qx, qy, C[4], 1);
      g.set(qx + 1, qy, C[4], 1);
      g.set(qx, qy + 1, C[4], 1);
    }
  }
  // mouth: pout at rest, tiny pursed "o" when inflated
  {
    const [mx, my] = rot(0, ry * 0.34);
    if (k > 0.45) {
      g.ellipse(mx, my, 1.7, 2.0, C[2]);
      g.ellipse(mx, my, 1.1, 1.4, C[0]);
    } else {
      for (const [dx, dy] of [[-2, 0], [-1, -0.7], [0, 0.2], [1, -0.7], [2, 0]]) g.set(mx + dx, my + dy, C[0], 1);
      g.set(mx - 2, my + 1, C[3], 1);
      g.set(mx + 2, my + 1, C[3], 1);
    }
  }
  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // warm glow as it swells
  p.glow(cx, cy, rx * 1.7 + 6, C[5], 0.07 + 0.1 * k);

  // the exhale: a burst of bubbles from the mouth as it deflates
  const defAge = wrap(t - T_DEF, D);
  if (defAge < 1.5) {
    const P0 = poseAt(T_DEF);
    const [mx, my] = [P0.x, P0.y + 4];
    for (let i = 0; i < 10; i++) {
      const r = rng(o.seed, i, 41), L = r.range(0.9, 1.5);
      if (defAge > L) continue;
      const rad = r.chance(0.5) ? r.range(0.7, 1.4) : r.range(1.6, 2.6);
      const a = r.range(-0.9, 0.9);
      const e = ease.outCubic(clamp(defAge / 0.9));
      const x = mx + Math.sin(a) * (3 + 16 * e) * 0.7 + Math.sin(defAge * 6 + i) * 0.8;
      const y = my - (4 + r.range(12, 30) * defAge) - 3 * e;
      const al = Math.min(1, defAge * 7, (L - defAge) * 4);
      bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], al, 0.09 * Math.sin(defAge * 9 + i));
    }
  }
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), G = fit(o.glow, 4);
  const P = poseAt(t);

  // bubbles drifting up past it
  cycle(t, D, 7, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
    const rad = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad;
    const end = Math.min(L, (y0 + 30) / v);
    if (age > end) return;
    const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad) + ph) * (0.6 + rad * 0.8), y = y0 - v * age;
    bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
  });

  drawFish(p, C, G, t, o, P);
}
