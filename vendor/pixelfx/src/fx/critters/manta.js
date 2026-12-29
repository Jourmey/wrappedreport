// A front-facing manta ray gliding toward you: its wide wings beat slowly, the tail whips
// behind, cephalic fins wiggle, and it gapes to filter a swirl of glowing plankton.
import { fit, lerp, clamp, wrap, bump, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Manta",
  desc: "A front-facing manta ray glides forward with slow wingbeats, tail whipping behind, cephalic fins wiggling, and gapes to filter a swirl of glowing plankton.",
  tags: ["critter", "manta", "ray", "sea", "underwater", "glide", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0a1220", "#12243a", "#1d3f5c", "#2c6484", "#4a94b0", "#84c8d8", "#c8f0f4", "#ffffff"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-36, -24, 72, 72);
const SPAN = 27;
const T_GULP = 0.22 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const beat = u * TAU * 2;
  return {
    u,
    x: 2.6 * Math.sin(u * TAU + 0.4),
    y: -2.6 * Math.sin(beat) + 0.4 * Math.sin(beat * 2),
    flap: 10.0 * Math.sin(beat),
    gulp: bump(u, 0.22, 0.58),
    lean: 0.045 * Math.sin(beat + 0.5),
  };
}

function drawManta(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // the whip tail trailing behind
  {
    const wave = 0.5 * Math.sin(P.u * TAU * 2 + 1.3) + 0.25 * Math.sin(P.u * TAU * 4 + 0.4);
    const baseX = cx + 0.5, baseY = cy + 11;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const q = k / 12;
      pts.push([baseX + wave * 11 * Math.pow(q, 1.5), baseY + 23 * q - P.flap * 0.4 * q]);
    }
    for (let k = 0; k < pts.length; k++) {
      const q = k / 12, [px, py] = pts[k], rad = lerp(1.6, 0.55, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
        }
    }
  }

  // wings + body in one silhouette
  const wingY = (dx) => {
    const q = Math.min(1, Math.abs(dx) / SPAN);
    return cy + 1.0 + P.flap * Math.pow(q, 1.9);
  };
  const wingH = (dx) => {
    const q = Math.min(1, Math.abs(dx) / SPAN);
    return 9.2 * (1 - Math.pow(q, 1.7)) + 0.9;
  };
  const inBody = (X, Y) => {
    const dx = X - cx, dy = Y - cy;
    return (dx / 11.5) ** 2 + (dy / 12.5) ** 2 <= 1;
  };
  const inWing = (X, Y) => {
    const dx = X - cx, ax = Math.abs(dx);
    if (ax > SPAN) return false;
    return Math.abs(Y - wingY(dx)) <= wingH(dx);
  };
  g.shade(cx - SPAN - 1, cy - 16, cx + SPAN + 1, cy + 18, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = X - cx, dy = Y - cy;
    if (!inBody(X, Y) && !inWing(X, Y)) return 0;
    const nx = dx / SPAN, ny = dy / 14;
    const light = -nx * 0.5 - ny * 0.62;
    const ax = Math.abs(dx), q = Math.min(1, ax / SPAN);
    let col;
    if (inBody(X, Y)) {
      col = C[5];
      if (light > 0.12) col = C[6];
      if (light > 0.42) col = C[7];
      if (light < -0.28) col = C[4];
      if (light < -0.58) col = C[3];
    } else {
      const yc = wingY(dx), h = wingH(dx), edge = h - Math.abs(Y - yc);
      col = q < 0.5 ? C[5] : C[4];
      if (light > 0.2) col = q < 0.45 ? C[6] : C[5];
      if (light < -0.3) col = C[3];
      if (light < -0.62) col = C[2];
      if (edge < 1.4) col = C[2];
      if (edge < 0.7 && Y < yc) col = C[4];
      if (q > 0.82) col = light > 0 ? C[5] : C[3];
    }
    return col;
  });

  // gill slits on the pale belly
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const gx = cx + s * (3.2 + j * 2.7), gy = cy + 7.2 + j * 0.5;
      for (let k = 0; k < 3; k++) g.set(gx + s * 0.35 * k, gy + k * 1.15, C[3], 0.85);
    }

  // mouth: a soft smile that gapes wide to gulp
  {
    const mx = cx, my = cy + 3.0, op = clamp(P.gulp * 1.5);
    if (op < 0.16) {
      for (let i = -5; i <= 5; i++) g.set(mx + i, my + (i * i) * 0.07, C[1], 1);
    } else {
      const w = lerp(5.2, 8.2, op), hh = lerp(0.6, 3.1, op);
      g.ellipse(mx, my + hh * 0.35, w, hh, C[0]);
      g.ellipse(mx, my + hh * 0.75, w * 0.6, hh * 0.45, C[1]);
      for (let i = -Math.floor(w); i <= Math.floor(w); i++) {
        const yy = my + hh * 0.35 - hh * Math.sqrt(Math.max(0, 1 - (i / w) ** 2));
        g.set(mx + i, yy - 0.6, C[6], 1);
      }
    }
  }

  // cephalic fins, little curling horns beside the mouth
  for (const s of [-1, 1]) {
    const baseX = cx + s * 9.4, baseY = cy + 1.4;
    const wig = 0.3 * Math.sin(P.u * TAU * 2 + (s < 0 ? 1.1 : 0)) + 0.25 * P.gulp * Math.sin(P.u * TAU * 4 + s);
    let px = baseX, py = baseY;
    for (let k = 1; k <= 7; k++) {
      const q = k / 7;
      const ang = s * (0.55 + 1.35 * q + wig * q);
      px += Math.sin(ang) * 1.5;
      py += Math.cos(ang) * 1.1;
      const rad = lerp(1.5, 0.6, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
        }
    }
  }

  // eyes
  const blink = bump(P.u, 0.72, 0.8) > 0.45;
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 6.6, -3.6);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.6 - Math.abs(i) * 0.2, C[0], 1);
    } else {
      g.ellipse(ex, ey, 2.1, 2.4, C[0]);
      g.set(ex - 0.7, ey - 0.9, C[7], 1);
      g.set(ex + 0.8, ey + 0.8, C[2], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // plankton drawn into the open mouth
  const age = wrap(t - T_GULP, D);
  if (age < 0.95) {
    const P0 = poseAt(T_GULP);
    const mx = P0.x, my = P0.y + 3.4;
    for (let i = 0; i < 11; i++) {
      const r = rng(o.seed, i, 33), a = r.range(0, TAU), d0 = r.range(15, 27);
      const e = ease.inQuad(clamp(age / 0.72));
      const d = lerp(d0, 2.0, e), aa = a + age * 2.4;
      const x = mx + Math.cos(aa) * d, y = my + Math.sin(aa) * d * 0.78;
      const al = Math.min(1, age * 9, (0.95 - age) * 4);
      if (al <= 0.02) continue;
      p.dot(x, y, r.chance(0.5) ? G[3] : G[2], al);
      p.glow(x, y, 3, G[2], 0.35 * al);
    }
  }

  p.glow(cx, cy + 1, 36, C[5], 0.07);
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

  drawManta(p, C, G, t, o, P);
}
