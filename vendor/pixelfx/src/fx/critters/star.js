// A front-facing little star spirit: it twinkles, takes a breath, stretches bright and throws
// out a burst of tiny wishes and sparkles, then settles back into a soft shimmer.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Star",
  desc: "A round little star spirit twinkles, takes a breath, stretches bright and throws out a burst of tiny wishes and sparkles before settling into a soft shimmer.",
  tags: ["critter", "star", "celestial", "spirit", "wish", "twinkle", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2a1a04", "#52340a", "#8a5a10", "#c88c1a", "#f0bc30", "#ffdc58", "#fff09a", "#fffce0"],
    accent: ["#3a2a6a", "#6a4ec0", "#a888f0", "#e0d0ff"],
    glow: ["#7a4a08", "#e0a020", "#ffe060", "#fffbe0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-32, -34, 64, 68);
const T_WISH = 0.38 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const inhale = bump(u, 0.12, 0.34);
  const shoot = bump(u, 0.34, 0.68);
  const settle = bump(u, 0.68, 0.90);
  return {
    u, inhale, shoot, settle,
    x: 1.8 * Math.sin(u * TAU + 0.3),
    y: 1.5 * Math.sin(u * TAU * 2) - 2.5 * shoot + 1.0 * inhale,
    rot: 0.13 * Math.sin(u * TAU * 2) + 0.22 * shoot,
    sx: 1 - 0.06 * inhale + 0.10 * shoot + 0.03 * settle,
    sy: 1 + 0.08 * inhale - 0.08 * shoot - 0.02 * settle,
    spin: u * TAU,
  };
}

function sparkle(p, x, y, r, c, al) {
  p.dot(x, y, c, al);
  for (let i = 1; i <= Math.max(1, Math.round(r)); i++) {
    const a = al * (1 - i / (r + 1));
    p.dot(x + i, y, c, a);
    p.dot(x - i, y, c, a);
    p.dot(x, y + i, c, a);
    p.dot(x, y - i, c, a);
  }
}

function drawStar(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 1;

  // orbiting companion sparkles behind
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + P.spin * 0.7;
    if (Math.sin(a) > 0) continue;
    const rad = 19 + 4 * P.shoot;
    sparkle(p, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.7, 2, C[6], 0.75);
  }

  // five-point star body
  const R = 16.8, rIn = 8.4;
  const K = 5, sec = Math.PI / K, ssec = Math.sin(sec);
  g.shade(cx - 22, cy - 22, cx + 22, cy + 22, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = (X - cx) / P.sx, dy0 = (Y - cy) / P.sy;
    const rad = Math.hypot(dx0, dy0);
    if (rad > R + 1) return 0;
    const ang = Math.atan2(dy0, dx0) - P.rot;
    const m = ((ang % (2 * sec)) + 2 * sec) % (2 * sec);
    const phi = Math.min(m, 2 * sec - m);
    const bound = (R * rIn * ssec) / (rIn * Math.sin(sec - phi) + R * Math.sin(phi));
    if (rad > bound) return 0;
    const dx = dx0 / R, dy = dy0 / R;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    if (light > 0.12) col = C[5];
    if (light > 0.42) col = C[6];
    if (light < -0.24) col = C[3];
    if (light < -0.56) col = C[2];
    // bright inner core and bright tips
    if (rad < 8.2) col = light > 0.05 ? C[6] : C[5];
    if (rad < 4.6) col = C[6];
    if (bound - rad < 1.2) col = light > 0.1 ? C[6] : C[3];
    if (phi < 0.16 && rad > bound * 0.72) col = C[7];
    return col;
  });

  // face
  const happy = P.shoot > 0.3;
  const blink = bump(P.u, 0.88, 0.94) > 0.45;
  for (const s of [-1, 1]) {
    const ex = cx + s * 4.5 * P.sx, ey = cy - 1.2 * P.sy;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.6, 3.1, C[0]);
      g.ellipse(ex, ey + 0.6, 2.1, 2.1, C[1]);
      g.set(ex - 0.9, ey - 1.2, C[7], 1);
      g.set(ex, ey - 1.5, C[7], 1);
      g.set(ex + 0.9, ey + 1.1, C[3], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    const bx0 = cx + s * 7.6 * P.sx, by0 = cy + 1.6 * P.sy;
    g.set(bx0, by0, A[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
    g.set(bx0, by0 + 1, A[3], 1);
  }
  // mouth
  {
    const mx = cx, my = cy + 2.2 * P.sy;
    if (P.shoot > 0.42) {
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

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // orbiting companion sparkles in front
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + P.spin * 0.7;
    if (Math.sin(a) <= 0) continue;
    const rad = 19 + 4 * P.shoot;
    sparkle(p, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.7, 2, C[7], 0.85);
  }

  // wish burst
  const wa = wrap(t - T_WISH, D);
  if (wa < 0.72) {
    const P0 = poseAt(T_WISH);
    const q = ease.outCubic(clamp(wa / 0.5));
    const al = clamp(1 - wa / 0.72);
    for (let i = 0; i < 10; i++) {
      const r = rng(o.seed, i, 41);
      const a = (i / 10) * TAU + r.range(-0.18, 0.18);
      const d = 6 + q * r.range(18, 32);
      const x = P0.x + Math.cos(a) * d, y = P0.y + 1 + Math.sin(a) * d * 0.88;
      p.dot(x, y, i % 2 ? C[7] : G[3], al);
      if (i % 3 === 0) {
        p.dot(x + 1, y, G[3], al * 0.8);
        p.dot(x - 1, y, G[3], al * 0.8);
        p.dot(x, y + 1, G[3], al * 0.8);
        p.dot(x, y - 1, G[3], al * 0.8);
      }
      if (i % 2 === 0) p.glow(x, y, 4, G[2], 0.34 * al);
    }
    // wishing streaks rising up
    for (let i = 0; i < 5; i++) {
      const r = rng(o.seed, i, 71);
      const x0 = P0.x + r.range(-14, 14);
      const y0 = P0.y - 8 - wa * r.range(16, 28);
      for (let k = 0; k < 4; k++) p.dot(x0 + k * 0.5, y0 + k * 1.6, k < 2 ? C[7] : G[2], al * (1 - k * 0.22));
    }
    p.glow(P0.x, P0.y + 1, 16 + wa * 36, G[2], 0.3 * clamp(1 - wa / 0.72));
  }

  // drifting shimmer dust
  cycle(t, D, 14, o.seed * 5 + 3, 1.5, (age, L, r) => {
    const x0 = r.range(-18, 18), y0 = r.range(-16, 12);
    const rise = r.range(8, 20);
    const x = P.x + x0 + Math.sin(age * 5 + x0) * 2.0;
    const y = P.y + 1 + y0 - rise * age;
    const al = Math.min(1, age * 4, (L - age) * 3) * (0.55 + 0.35 * Math.sin(age * 8 + r.next() * 6));
    if (al <= 0.03) return;
    p.dot(x, y, r.chance(0.4) ? C[7] : G[3], al);
    if (r.chance(0.25)) p.glow(x, y, 3, G[2], 0.32 * al);
  });

  p.glow(cx, cy, 42, G[2], 0.15 + 0.1 * P.shoot);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawStar(p, C, A, G, t, o, P);
}
