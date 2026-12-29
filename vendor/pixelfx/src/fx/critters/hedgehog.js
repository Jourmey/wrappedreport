// A front-facing hedgehog: it sniffs the red apple in its paws, bristles its spines with a
// happy hop, then nibbles the apple while its little nose twitches.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Hedgehog",
  desc: "A round front-facing hedgehog sniffs the red apple in its paws, bristles its spines with a little hop, then nibbles the apple happily.",
  tags: ["critter", "hedgehog", "forest", "apple", "sniff", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#1e120c", "#3a2416", "#5e3a20", "#8a5a2e", "#b8803e", "#dcab64", "#f2d6a4", "#fff2dc"],
    accent: ["#5a1010", "#a02020", "#e04038", "#ff8878"],
    glow: ["#4a2c10", "#a07020", "#f0c050", "#fff0b0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-36, -34, 72, 68);
const T_PUFF = 0.38 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const sniff = bump(u, 0.08, 0.36);
  const sniffWave = Math.sin(u * TAU * 14) * bump(u, 0.10, 0.34);
  const puff = bump(u, 0.36, 0.60);
  const hopY = -5.5 * Math.sin(Math.PI * seg(u, 0.38, 0.58));
  const nibble = bump(u, 0.60, 0.90);
  const nibbleWave = Math.sin(TAU * 4 * seg(u, 0.62, 0.90)) * bump(u, 0.62, 0.88);
  const open = bump(u, 0.62, 0.78);
  return {
    u, sniff, sniffWave, puff, nibble, nibbleWave, open,
    x: 1.8 * Math.sin(u * TAU + 0.4),
    y: 1.2 * Math.sin(u * TAU * 2) + hopY,
    lean: 0.07 * Math.sin(u * TAU * 2) + 0.05 * sniff - 0.04 * nibble,
  };
}

function drawHedgehog(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // spines radiating behind the body
  const N_SP = 28;
  for (let i = 0; i < N_SP; i++) {
    const q = i / (N_SP - 1);
    const a = lerp(-Math.PI - 0.38, 0.38, q) + 0.05 * Math.sin(P.u * TAU * 2 + i * 0.7);
    const lit = -Math.cos(a) * 0.5 - Math.sin(a) * 0.7;
    const len = 18.5 + 5.5 * P.puff + 1.6 * Math.sin(i * 2.3) + 0.8 * Math.sin(P.u * TAU * 4 + i);
    const bx0 = cx + Math.cos(a) * 12.5, by0 = cy + 3 + Math.sin(a) * 11.5;
    const tx0 = cx + Math.cos(a) * len, ty0 = cy + 3 + Math.sin(a) * len * 0.95;
    for (let k = 0; k <= 5; k++) {
      const kq = k / 5, px = lerp(bx0, tx0, kq), py = lerp(by0, ty0, kq);
      const rad = lerp(3.1, 0.7, kq), ri = Math.ceil(rad);
      const col = lit > 0.36 ? C[6] : lit > 0.05 ? C[5] : lit > -0.35 ? C[4] : C[3];
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, col, 1);
        }
    }
  }

  // body + pale face patch
  g.shade(cx - 19, cy - 13, cx + 19, cy + 21, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx0 = X - cx, dy0 = Y - (cy + 4);
    const dx = (dx0 * cs + dy0 * sn) / 16.5, dy = (-dx0 * sn + dy0 * cs) / 14.5;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    // face / belly patch
    const fx = dx0 / 11.2, fy = (dy0 - (-0.5)) / 10.6;
    const fr = Math.hypot(fx, fy);
    if (fr <= 1 + 0.03 * Math.sin(Math.atan2(fy, fx) * 16)) {
      let col = C[5];
      if (light > 0.14) col = C[6];
      if (light > 0.46) col = C[7];
      if (light < -0.26) col = C[4];
      if (light < -0.58) col = C[3];
      return col;
    }
    let col = C[3];
    if (light > 0.16) col = C[4];
    if (light > 0.46) col = C[5];
    if (light < -0.3) col = C[2];
    if (light < -0.6) col = C[1];
    // spiky coat flecks
    if (((Math.round(dx0 * 0.6) + Math.round(dy0 * 0.6)) & 3) === 0 && light < 0.2) col = C[2];
    return col;
  });

  // ears
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 9.6, -6.2);
    g.ellipse(ex, ey, 3.1, 2.9, C[2]);
    g.ellipse(ex, ey + 0.4, 1.9, 1.7, C[4]);
  }

  // feet
  for (const s of [-1, 1]) {
    const fx = cx + s * 7.4, fy = cy + 16.6;
    g.ellipse(fx, fy, 3.8, 2.3, C[4]);
    g.ellipse(fx - 0.4, fy - 0.5, 2.5, 1.3, C[5]);
    for (const d of [-1.6, 0, 1.6]) g.set(fx + d, fy + 1.8, C[2], 1);
  }

  // the apple, held in front of the belly
  const ax = cx, ay = cy + 11.6;
  const bitten = bump(P.u, 0.74, 0.92) > 0.3;
  g.shade(ax - 7, ay - 7, ax + 7, ay + 7, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = X - ax, dy = Y - ay;
    const r = Math.hypot(dx, dy);
    if (r > 5.4 + 0.3 * Math.sin(Math.atan2(dy, dx) * 2)) return 0;
    if (bitten && Math.hypot(dx - 2.8, dy + 2.8) < 2.9) return 0;
    const light = (-dx * 0.5 - dy * 0.68) / 5.4;
    let col = A[2];
    if (light > 0.18) col = A[3];
    if (light < -0.28) col = A[1];
    if (light < -0.6) col = A[0];
    return col;
  });
  // stem
  for (let k = 0; k < 4; k++) g.set(ax + 1 + k * 0.4, ay - 5.6 - k, C[2], 1);
  g.set(ax + 1, ay - 5, C[3], 1);

  // eyes
  const happy = P.nibble > 0.3;
  const blink = bump(P.u, 0.95, 0.99) > 0.45;
  const lookX = Math.round(0.7 * Math.sin(P.u * TAU * 2 + 0.5));
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 4.6, 0.2);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.7, 3.1, C[0]);
      g.ellipse(ex, ey + 0.8, 2.3, 2.3, C[1]);
      g.set(ex + lookX - 0.9, ey - 1.2, C[7], 1);
      g.set(ex + lookX, ey - 1.5, C[7], 1);
      g.set(ex + lookX + 0.9, ey + 1.1, C[3], 1);
    }
  }

  // nose, twitching while sniffing
  {
    const [nx, ny] = rot(0.8 * P.sniffWave, 4.0);
    g.ellipse(nx, ny, 2.7, 2.1, C[0]);
    g.ellipse(nx - 0.7, ny - 0.5, 1.0, 0.8, C[5]);
  }

  // mouth
  {
    const [mx, my] = rot(0, 6.2);
    if (P.open > 0.15) {
      g.ellipse(mx, my + 0.5 + 1.4 * P.open, 2.0 + 1.2 * P.open, 0.8 + 1.2 * P.open, C[0]);
      if (P.open > 0.45) g.ellipse(mx, my + 1.0 + 1.8 * P.open, 1.2, 0.7, G[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.2, my + 1.0 + Math.sin(Math.PI * q) * 1.0, C[0], 1);
        }
      g.set(mx, my + 1.0, C[0], 1);
    }
  }

  // blush
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 7.8, 3.6);
    g.set(bx0, by0, G[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, G[2], 1);
  }

  // paws holding the apple
  for (const s of [-1, 1]) {
    const [px, py] = rot(s * 5.0, 10.8);
    g.ellipse(px, py, 2.8, 2.6, C[5]);
    g.ellipse(px - 0.4, py - 0.5, 1.8, 1.5, C[6]);
    g.set(px + (s < 0 ? -1 : 1), py + 1.6, C[4], 1);
    g.set(px, py + 1.8, C[4], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // sparkles when the spines bristle
  const pa = wrap(t - T_PUFF, D);
  if (pa < 0.55) {
    const P0 = poseAt(T_PUFF);
    for (let i = 0; i < 10; i++) {
      const r = rng(o.seed, i, 23);
      const a = lerp(-Math.PI - 0.3, 0.3, i / 9) + r.range(-0.15, 0.15);
      const d = 17 + r.range(2, 9) * ease.outCubic(clamp(pa / 0.4));
      const x = P0.x + Math.cos(a) * d, y = P0.y + 3 + Math.sin(a) * d * 0.95;
      const al = clamp(1 - pa / 0.55) * 0.95;
      p.dot(x, y, i % 2 ? C[7] : G[3], al);
      if (i % 2 === 0) p.glow(x, y, 3, G[2], 0.35 * al);
    }
  }

  p.glow(cx, cy + 2, 36, C[5], 0.07);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawHedgehog(p, C, A, G, t, o, P);
}
