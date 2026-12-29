// A front-facing octopus: it squeezes its mantle and jets upward, arms trailing with lag,
// curls them as it settles, and leaves an ink puff and a trail of bubbles behind.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble, shadow } from "./_lib.js";

export const meta = {
  name: "Octopus",
  desc: "A round-faced octopus squeezes its mantle and jets upward, eight arms curling and trailing behind while ink and bubbles drift away.",
  tags: ["critter", "octopus", "sea", "underwater", "swim", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 4.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#1a0a1e", "#3d1233", "#6e1e4c", "#a83264", "#dc5a80", "#f58ea8", "#ffc4d0", "#fff0f4"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const HEAD = new Grid(-20, -36, 40, 42);
const ARMS = new Grid(-38, -40, 76, 90);
const N_ARM = 8;
const HC = -15; // head center y
const T_JET = 0.14 * D;

function contract(u) {
  if (u < 0.10) return ease.outCubic(u / 0.10);
  if (u < 0.16) return 1;
  if (u < 0.50) return lerp(1, 0, ease.inOutSine((u - 0.16) / 0.34));
  return 0;
}
function liftAt(u) {
  if (u < 0.14) return -2.0 * ease.outCubic(u / 0.14);
  if (u < 0.40) return lerp(-2.0, -11, ease.outCubic((u - 0.14) / 0.26));
  if (u < 0.90) return lerp(-11, 0, ease.inOutSine((u - 0.40) / 0.50));
  return 0;
}
function poseAt(t) {
  const u = wrap(t, D) / D;
  const c = contract(u);
  return {
    u, c,
    x: 3.0 * Math.sin(u * TAU),
    y: liftAt(u),
    lean: 0.10 * Math.sin(u * TAU + 0.5),
  };
}

function drawHead(p, C, P) {
  const g = HEAD.clear();
  const bx = Math.round(P.x), by = Math.round(P.y);
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const inv = (gx, gy) => {
    const dx = gx, dy = gy - HC;
    return [dx * cs + dy * sn, -dx * sn + dy * cs];
  };
  const scr = (u, vr) => [u * cs - vr * sn, HC + u * sn + vr * cs];

  g.shade(-18, -34, 18, 4, (x, y, o) => {
    const [u, vr] = inv(x, y);
    if ((u / 14.6) ** 2 + (vr / 16.2) ** 2 > 1) return 0;
    o.t = 1;
    return C[3];
  });
  g.depths(6);
  g.recolor((x, y, c, a, tag) => {
    if (tag !== 1) return c;
    const [u, vr] = inv(x, y);
    const d = g.depth(x, y);
    const light = (-u * 0.55 - vr * 0.72) / 15;
    let col = C[3];
    if (light > 0.14) col = C[4];
    if (light > 0.46) col = C[5];
    if (light < -0.24) col = C[2];
    if (light < -0.58) col = C[1];
    if (d === 1 && vr > 5) col = C[1];
    return col;
  });

  // glossy highlight on the top-left of the dome
  for (const [u, vr, r] of [[-6.4, -10.6, 2.5], [-4.6, -12.2, 1.4], [-8.2, -8.2, 1.3]]) {
    const [hx, hy] = scr(u, vr);
    g.ellipse(hx, hy, r, r * 0.72, C[6]);
  }
  {
    const [hx, hy] = scr(-6.8, -11.0);
    g.set(hx, hy, C[7], 1);
  }
  // mantle spots
  for (const [u, vr] of [[4.2, -11.5], [7.4, -7.6], [1.6, -6.4], [-1.2, -12.8], [9.2, -1.6]]) {
    const [sx, sy] = scr(u, vr);
    g.set(sx, sy, C[4], 1);
    if (u < 5) g.set(sx + 1, sy, C[4], 1);
  }

  const u = P.u;
  const happy = P.c > 0.28;
  const closed = Math.max(bump(u, 0.58, 0.65), bump(u, 0.84, 0.90)) > 0.45;
  const lookX = Math.round(0.9 * Math.sin(u * TAU + 0.8));
  const lookY = P.c > 0.2 ? -1 : Math.round(0.5 * Math.cos(u * TAU));
  for (const s of [-1, 1]) {
    const [ex, ey] = scr(s * 5.7, -2.0);
    if (closed) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      g.set(ex, ey + 0.2, C[0], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.0 - (2 - Math.abs(i)) * 0.75, C[0], 1);
    } else {
      g.ellipse(ex, ey, 3.4, 4.0, C[7]);
      g.ellipse(ex, ey + 0.6, 3.2, 3.0, C[6]);
      g.ellipse(ex + lookX, ey + lookY, 1.8, 2.2, C[0]);
      g.set(ex + lookX - 0.9, ey + lookY - 1.1, C[7], 1);
      g.set(ex + lookX + 0.8, ey + lookY + 1.0, C[2], 1);
    }
  }
  // cheeks
  for (const s of [-1, 1]) {
    const [cx, cy] = scr(s * 9.6, 2.8);
    g.set(cx, cy, C[6], 1);
    g.set(cx + (s < 0 ? 1 : -1), cy, C[6], 1);
    g.set(cx, cy + 1, C[5], 1);
  }
  // mouth
  {
    const [mx, my] = scr(0, 5.4);
    if (happy) {
      g.ellipse(mx, my + 0.4, 1.5, 1.9, C[0]);
      g.set(mx, my + 1.0, C[5], 1);
    } else {
      for (const [dx, dy] of [[-2.2, -0.4], [-1.5, 0.5], [-0.6, 1.0], [0.6, 1.0], [1.5, 0.5], [2.2, -0.4]])
        g.set(mx + dx, my + dy, C[0], 1);
    }
  }
  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1, bx, by);
}

function armPoints(t, q, len, ph, lag = 0.20) {
  const n = 16, step = len / n;
  const pts = [];
  let ox = 0, oy = 0;
  const beat = (wrap(t, D) / D) * TAU * 2;
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    const P = poseAt(t - u * lag);
    if (k > 0) {
      const wave = 0.34 * Math.sin(u * 4.2 - beat + ph) * (0.35 + 0.65 * u);
      const curl = q * (0.20 + 1.50 * u * u);
      const pull = -P.c * q * 0.45 * (1 - 0.55 * u);
      const ang = curl + wave + pull;
      ox += Math.sin(ang) * step;
      oy += Math.cos(ang) * step;
    }
    pts.push([P.x + q * 8.2 + ox, P.y - 2.5 + oy, u]);
  }
  return pts;
}

function drawArms(p, C, t, o) {
  const g = ARMS.clear();
  for (let i = 0; i < N_ARM; i++) {
    const r = rng(o.seed, i, 21);
    const q = clamp(-1 + (2 * i) / (N_ARM - 1) + r.range(-0.04, 0.04), -1, 1);
    const len = 22 + 9 * (1 - Math.abs(q)) + r.range(-1.5, 1.5);
    const ph = r.range(0, TAU);
    const pts = armPoints(t, q, len, ph);
    for (let k = 0; k < pts.length; k++) {
      const [cx, cy, u] = pts[k];
      const rad = lerp(2.7, 0.75, Math.pow(u, 0.75));
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad + 0.3) continue;
          let col = C[3];
          if (dx < -rad * 0.25) col = C[4];
          if (dx > rad * 0.30) col = C[2];
          if (dy < -rad * 0.45 && dx < 0) col = C[5];
          if (d2 > (rad - 1) ** 2 && dy > rad * 0.35) col = C[2];
          g.set(cx + dx, cy + dy, col, 1);
        }
      if (k % 3 === 2 && u > 0.16 && u < 0.92) {
        g.set(cx, cy, C[6], 1);
        if (u < 0.55) g.set(cx + 1, cy, C[5], 1);
      }
    }
  }
  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), G = fit(o.glow, 4);
  const P = poseAt(t);

  // specks drifting in the water
  cycle(t, D, 14, o.seed * 5 + 1, D, (age, L, r) => {
    const x = r.range(-42, 42) + Math.sin(age * 0.8 + r.next() * 6) * 3, y = r.range(-32, 60) - age * r.range(1, 4);
    const tw = Math.sin(age * 2.2 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.28 + 0.28 * tw);
    p.dot(x, y, tw > 0.8 ? G[2] : C[2], a);
  });

  // ink and bubbles left behind by the jet
  const jetAge = wrap(t - T_JET, D);
  const P0 = poseAt(T_JET);
  if (jetAge < 1.5) {
    const k = 1 - jetAge / 1.5;
    for (let i = 0; i < 6; i++) {
      const r = rng(o.seed, i, 77), a = (i / 6) * TAU + r.range(-0.3, 0.3);
      const e = ease.outCubic(clamp(jetAge / 0.9));
      const cx = P0.x + Math.cos(a) * (2 + 9 * e) + r.range(-1, 1);
      const cy = P0.y + 13 + Math.sin(a) * (1.5 + 5 * e) + 19 * jetAge;
      const rr = 2.4 + 6.5 * e;
      shadow(p, cx, cy, rr, rr * 0.85, C[2], 0.5 * k);
      shadow(p, cx, cy, rr * 0.55, rr * 0.5, C[0], 0.42 * k);
    }
    for (let i = 0; i < 7; i++) {
      const r = rng(o.seed, i, 91), a = (i / 7) * TAU + r.range(-0.4, 0.4);
      const L = r.range(0.8, 1.5);
      if (jetAge > L) continue;
      const rad = r.range(0.6, 1.6), v = r.range(14, 26);
      const x = P0.x + Math.cos(a) * (3 + 9 * jetAge) + Math.sin(jetAge * 5 + i) * 0.8;
      const y = P0.y + 8 + Math.sin(a) * 2 - v * jetAge;
      const al = Math.min(1, jetAge * 6, (L - jetAge) * 3);
      bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], al, 0.08 * Math.sin(jetAge * 8 + i));
    }
  }

  drawArms(p, C, t, o);
  drawHead(p, C, P);

  // a few bubbles wobbling up past it
  cycle(t, D, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
    const rad = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-32, 32), y0 = r.range(12, 66), v = 18 + 12 * rad;
    const end = Math.min(L, (y0 + 30) / v);
    if (age > end) return;
    const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad) + ph) * (0.6 + rad * 0.8), y = y0 - v * age;
    bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
  });

  // soft cool glow round the body
  p.glow(P.x, P.y - 12, 40, C[4], 0.11 + 0.07 * P.c);
}
