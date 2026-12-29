// A front-facing ice spirit: a faceted crystal with a cute face, surrounded by orbiting shards.
// It inhales, breathes a puff of frost, then sends out a freezing ring of snowflakes and settles.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Frost",
  desc: "A faceted ice crystal spirit with a cute face orbits its shards, inhales, breathes a puff of frost and sends out a freezing ring of snowflakes.",
  tags: ["critter", "ice", "frost", "spirit", "elemental", "crystal", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#081422", "#0e2438", "#163a56", "#246088", "#3c8cb8", "#68bce0", "#a8e2f8", "#eefcff"],
    accent: ["#1a2a5a", "#2e4e9a", "#5a86d8", "#b8d4ff"],
    glow: ["#163a56", "#3c8cb8", "#8ad8ff", "#eafcff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-30, -34, 60, 66);
const T_FREEZE = 0.36 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const inhale = bump(u, 0.10, 0.30);
  const puff = bump(u, 0.30, 0.62);
  const settle = bump(u, 0.62, 0.86);
  const orbit = 0.35 + 0.65 * bump(u, 0.14, 0.72);
  return {
    u, inhale, puff, settle, orbit,
    x: 1.8 * Math.sin(u * TAU + 0.3),
    y: 1.6 * Math.sin(u * TAU * 2) - 2.0 * inhale + 2.0 * puff,
    tilt: 0.07 * Math.sin(u * TAU * 2) + 0.05 * puff,
    spin: u * TAU,
    sx: 1 - 0.05 * inhale + 0.08 * puff + 0.04 * settle,
    sy: 1 + 0.07 * inhale - 0.06 * puff - 0.03 * settle,
  };
}

function drawShard(p, x, y, r, rot, C, G, front) {
  const ca = Math.cos(rot), sa = Math.sin(rot);
  const pts = [
    [x, y - r], [x + r * 0.62, y], [x, y + r * 0.78], [x - r * 0.62, y],
  ].map(([px, py]) => {
    const dx = px - x, dy = py - y;
    return [x + dx * ca - dy * sa, y + dx * sa + dy * ca];
  });
  p.poly(pts, front ? C[6] : C[5], 1);
  p.poly(pts.map(([px, py]) => [x + (px - x) * 0.55, y + (py - y) * 0.55]), front ? C[7] : C[6], 1);
  p.glow(x, y, r * 0.9, G[2], 0.22);
}

function drawFrost(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.tilt), sn = Math.sin(P.tilt);

  // back orbiting shards
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + P.spin * 0.8;
    if (Math.sin(a) > 0) continue;
    const rad = 16 + 6 * P.orbit + 1.2 * Math.sin(P.u * TAU * 2 + i);
    const sx = cx + Math.cos(a) * rad, sy = cy + 1 + Math.sin(a) * rad * 0.62;
    drawShard(p, sx, sy, 3.0 + 0.8 * P.orbit, a * 1.4 + P.spin, C, G, false);
  }

  // crystal body: tall hexagon with a pointed bottom
  const rx = 11.4 * P.sx, ryTop = 16.5 * P.sy, ryBot = 17.5 * P.sy;
  g.shade(cx - 16, cy - 22, cx + 16, cy + 22, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - cx, dy0 = Y - cy;
    const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / (dy0 < 0 ? ryTop : ryBot);
    const adx = Math.abs(dx);
    let halfW;
    if (dy < -0.34) halfW = lerp(0.0, 1.0, clamp((dy + 1) / 0.66));
    else if (dy < 0.36) halfW = 1.0;
    else halfW = lerp(1.0, 0.0, clamp((dy - 0.36) / 0.64));
    if (adx > halfW) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    if (light > 0.14) col = C[5];
    if (light > 0.44) col = C[6];
    if (light < -0.26) col = C[3];
    if (light < -0.58) col = C[2];
    // facets: left plane darker, right plane bright, center ridge line (skip the face area)
    const inFace = (dx0 / 9.4) ** 2 + ((dy0 + 1.6) / 8.8) ** 2 < 1;
    if (!inFace) {
      if (dx < -0.12) col = light > 0.2 ? C[4] : light > -0.2 ? C[3] : C[2];
      if (dx > 0.16 && light > 0.05) col = C[6];
      if (Math.abs(dx) < 0.09 && dy < 0.5) col = C[7];
      if (dy < -0.55) col = light > 0 ? C[6] : C[5];
      if (dy > 0.62) col = light > 0 ? C[4] : C[3];
      if (adx > halfW - 0.13) col = light > 0.1 ? C[4] : C[2];
    } else if (dy0 < -3.5) {
      col = light > 0.05 ? C[5] : C[4];
    }
    return col;
  });

  // face
  const happy = P.puff > 0.3;
  const blink = bump(P.u, 0.88, 0.94) > 0.45;
  for (const s of [-1, 1]) {
    const ex = cx + s * 4.3 * P.sx, ey = cy - 2.6 * P.sy;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.5, 3.0, C[0]);
      g.ellipse(ex, ey + 0.6, 2.0, 2.0, C[1]);
      g.set(ex - 0.9, ey - 1.2, C[7], 1);
      g.set(ex, ey - 1.5, C[7], 1);
      g.set(ex + 0.9, ey + 1.1, A[2], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    g.set(cx + s * 7.4 * P.sx, cy + 1.2 * P.sy, A[3], 1);
    g.set(cx + s * 7.4 * P.sx + (s < 0 ? 1 : -1), cy + 1.2 * P.sy, A[3], 1);
    g.set(cx + s * 7.4 * P.sx, cy + 2.2 * P.sy, A[2], 1);
  }
  // mouth: small o while puffing, gentle smile otherwise
  {
    const mx = cx, my = cy + 2.4 * P.sy;
    if (happy) {
      g.ellipse(mx, my + 0.8, 2.2, 2.0, C[0]);
      g.ellipse(mx, my + 1.5, 1.3, 0.9, G[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.2, my + Math.sin(Math.PI * q) * 1.0, C[0], 1);
        }
      g.set(mx, my, C[0], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? A[0] : A[1]), 1);
  g.draw(p, 1);

  // front orbiting shards
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + P.spin * 0.8;
    if (Math.sin(a) <= 0) continue;
    const rad = 16 + 6 * P.orbit + 1.2 * Math.sin(P.u * TAU * 2 + i);
    const sx = cx + Math.cos(a) * rad, sy = cy + 1 + Math.sin(a) * rad * 0.62;
    drawShard(p, sx, sy, 3.0 + 0.8 * P.orbit, a * 1.4 + P.spin, C, G, true);
  }

  // frost breath puff
  if (P.puff > 0.12) {
    const b = clamp(P.puff * 1.3);
    const P0 = poseAt(T_FREEZE - 0.06 * D);
    for (let i = 0; i < 6; i++) {
      const r = rng(o.seed, i, 29);
      const ang = r.range(0.55, 2.6);
      const d = (4 + r.range(3, 12) * b) * (0.7 + 0.3 * P.puff);
      const fx = P0.x + Math.cos(ang) * d * 0.85, fy = P0.y + 5 + Math.sin(ang) * d * 0.55;
      const rad = 2.2 + r.range(1.6, 3.4) * b;
      p.disc(fx, fy, rad * 1.5, G[1], (dd) => 0.2 * b * (1 - dd));
      p.disc(fx, fy, rad, G[2], (dd) => 0.5 * b * (1 - dd * 0.85));
      p.disc(fx, fy, rad * 0.5, C[7], (dd) => 0.6 * b * (1 - dd));
    }
  }

  // freezing ring from the freeze moment
  const fa = wrap(t - T_FREEZE, D);
  if (fa < 0.62) {
    const P0 = poseAt(T_FREEZE);
    const q = ease.outCubic(clamp(fa / 0.5));
    const rr = 8 + q * 28;
    const al = clamp(1 - fa / 0.62);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const x = P0.x + Math.cos(a) * rr, y = P0.y + 2 + Math.sin(a) * rr * 0.82;
      p.dot(x, y, i % 2 ? C[7] : G[3], al * 0.95);
      if (i % 4 === 0) {
        p.dot(x + 1, y, C[7], al * 0.7);
        p.dot(x - 1, y, C[7], al * 0.7);
        p.dot(x, y + 1, C[7], al * 0.7);
        p.dot(x, y - 1, C[7], al * 0.7);
      }
    }
    p.glow(P0.x, P0.y + 2, 18 + fa * 34, G[2], 0.24 * al);
  }

  // drifting snowflakes
  cycle(t, D, 12, o.seed * 3 + 7, 1.7, (age, L, r) => {
    const x0 = r.range(-18, 18), y0 = r.range(-20, -4);
    const fall = r.range(14, 28);
    const x = P.x + x0 + Math.sin(age * 4 + x0) * 2.2;
    const y = P.y + y0 + fall * age;
    const al = Math.min(1, age * 4, (L - age) * 3) * 0.85;
    if (al <= 0.03) return;
    p.dot(x, y, C[7], al);
    if (r.chance(0.4)) {
      p.dot(x + 1, y, G[3], al * 0.8);
      p.dot(x - 1, y, G[3], al * 0.8);
      p.dot(x, y + 1, G[3], al * 0.8);
      p.dot(x, y - 1, G[3], al * 0.8);
    }
  });

  p.glow(cx, cy, 40, G[2], 0.12 + 0.08 * P.puff);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawFrost(p, C, A, G, t, o, P);
}
