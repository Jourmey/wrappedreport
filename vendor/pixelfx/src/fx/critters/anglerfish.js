// A front-facing deep-sea anglerfish: its lure sways and pulses, drawing in glowing motes;
// it lunges, gapes a huge fanged mouth, then snaps shut with a burst of bubbles.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift, bubble } from "./_lib.js";

export const meta = {
  name: "Anglerfish",
  desc: "A deep-sea anglerfish with a glowing lure that sways and pulses, draws in bright motes, then gapes a huge fanged mouth and snaps shut.",
  tags: ["critter", "anglerfish", "fish", "sea", "underwater", "glow", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 4.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0a0816", "#1a1230", "#2c1f52", "#46306e", "#664596", "#8f6cc0", "#c4a8e8", "#f2e8ff"],
    glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-32, -38, 64, 68);
const T_SNAP = 0.64 * D;

function jaw(u) {
  if (u < 0.18) return 0;
  if (u < 0.30) return ease.outCubic((u - 0.18) / 0.12);
  if (u < 0.55) return 1 + 0.035 * Math.sin(u * 96);
  if (u < 0.64) return 1 - ease.inQuad((u - 0.55) / 0.09);
  return 0;
}
function poseAt(t) {
  const u = wrap(t, D) / D;
  const j = jaw(u);
  const lunge = bump(u, 0.14, 0.66);
  const snap = bump(u, 0.58, 0.74);
  return {
    u, j, lunge, snap,
    x: 2.0 * Math.sin(u * TAU + 0.4) + 0.8 * lunge * Math.sin(u * TAU * 4),
    y: 2 + 0.9 * Math.sin(u * TAU) - 2.2 * lunge,
    lean: 0.05 * Math.sin(u * TAU * 2) + 0.03 * lunge,
    rx: 16 * (1 + 0.05 * snap),
    ry: 15.5 * (1 - 0.07 * snap),
  };
}

function drawFish(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y, rx = P.rx, ry = P.ry, j = clamp(P.j);
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // body
  g.shade(-32, -36, 32, 30, (x, y, o2) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    if ((dx / rx) ** 2 + (dy / ry) ** 2 > 1) return 0;
    o2.t = 1;
    return C[3];
  });
  g.depths(6);
  g.recolor((x, y, c, a, tag) => {
    if (tag !== 1) return c;
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const nx = dx / rx, ny = dy / ry, d = g.depth(x, y);
    const light = -nx * 0.55 - ny * 0.72;
    let col = C[3];
    if (light > 0.12) col = C[4];
    if (light > 0.46) col = C[5];
    if (light < -0.25) col = C[2];
    if (light < -0.6) col = C[1];
    if (d === 1 && ny > 0.55) col = C[1];
    if ((nx / 0.72) ** 2 + ((ny - 0.55) / 0.42) ** 2 < 1 && ny > 0.2) col = light > 0 ? C[4] : C[3];
    return col;
  });
  // little glowing spots along the flanks
  for (const [nx, ny, r] of [[-0.64, -0.22, 1], [0.68, -0.28, 1], [-0.48, 0.2, 1], [0.52, 0.18, 1], [-0.78, 0.02, 0], [0.8, -0.02, 0]]) {
    const [sx, sy] = rot(nx * rx, ny * ry);
    g.set(sx, sy, C[6], 0.85);
    if (r) g.set(sx + 1, sy, C[6], 0.7);
  }

  // side fins
  for (const s of [-1, 1]) {
    const flap = Math.sin((t / D) * TAU * 3 + (s < 0 ? 0.9 : 0)) * 0.5;
    const [bx0, by0] = rot(s * rx * 0.9, ry * 0.12);
    const baseAng = s > 0 ? 0.12 + flap : Math.PI - 0.12 + flap;
    const tips = [];
    for (let q = 0; q < 3; q++) {
      const ang = baseAng + (q - 1) * 0.38;
      const len = 7.5 + 1.5 * Math.sin(flap * 2 + q);
      tips.push([bx0 + Math.cos(ang) * len, by0 + Math.sin(ang) * len]);
    }
    g.poly([[bx0, by0], tips[0], tips[1], tips[2]], C[3]);
    g.line(bx0, by0, tips[0][0], tips[0][1], C[5], 1);
    g.line(bx0, by0, tips[1][0], tips[1][1], C[5], 1);
    g.line(bx0, by0, tips[2][0], tips[2][1], C[2], 1);
    g.set(tips[0][0], tips[0][1], C[6], 1);
  }

  // the mouth: a wide fanged grin that gapes open downward
  const mx = cx, mtop = cy + 1.4;
  const crx = lerp(9.5, 12.5, j), cry = lerp(0.9, 5.4, j), mcy = mtop + cry;
  g.ellipse(mx, mcy, crx, cry, C[0]);
  if (j > 0.15) {
    g.ellipse(mx, mcy - cry * 0.3, crx * 0.84, cry * 0.45, C[1]);
    g.ellipse(mx, mcy + cry * 0.62, crx * 0.42, cry * 0.34, C[3]);
    g.ellipse(mx - 1, mcy + cry * 0.55, crx * 0.24, cry * 0.18, C[4]);
  }
  // upper fangs
  const upperLen = [1.8, 2.6, 2.1, 3.4, 2.3, 3.4, 2.1, 2.6, 1.8];
  for (let i = 0; i < 9; i++) {
    const xi = -0.88 + (1.76 * i) / 8;
    const fx = mx + xi * crx;
    const edgeY = mcy - cry * Math.sqrt(Math.max(0, 1 - (xi * 0.98) ** 2));
    const len = upperLen[i] * (0.72 + 0.42 * j);
    for (let d = 0; d <= len; d++) {
      const w = lerp(0.85, 0.05, d / len);
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w + 0.2) continue;
        g.set(fx + dx, edgeY + d, dx > 0 ? C[6] : C[7], 1);
      }
    }
  }
  // lower fangs, only once it starts to gape
  if (j > 0.12) {
    for (const xi of [-0.74, -0.44, -0.14, 0.16, 0.46, 0.76]) {
      const fx = mx + xi * crx;
      const edgeY = mcy + cry * Math.sqrt(Math.max(0, 1 - (xi * 0.9) ** 2));
      const len = (1.4 + 1.1 * Math.abs(xi)) * (0.45 + 0.65 * j);
      for (let d = 0; d <= len; d++) {
        const w = lerp(0.8, 0.05, d / len);
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) > w + 0.2) continue;
          g.set(fx + dx, edgeY - d, dx > 0 ? C[6] : C[7], 1);
        }
      }
    }
  }

  // eyes, looking up toward the lure
  const blink = bump(P.u, 0.7, 0.78) > 0.45;
  const lookX = clamp(Math.round(0.9 * Math.sin(P.u * TAU * 2 + 0.4)), -1, 1);
  const lookY = -1;
  const pr = lerp(2.0, 1.5, j);
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 6.2, -5.8);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.7 - Math.abs(i) * 0.2, C[0], 1);
    } else {
      g.ellipse(ex, ey, 3.4, 3.9, C[7]);
      g.ellipse(ex, ey + 0.7, 3.1, 2.9, C[6]);
      g.ellipse(ex + lookX, ey + lookY, pr, pr * 1.16, C[0]);
      g.set(ex + lookX - 0.8, ey + lookY - 1.0, G[3], 1);
      g.set(ex + lookX + 0.8, ey + lookY + 0.9, C[2], 1);
    }
  }

  // the lure stalk, swinging from the forehead
  const stalkBaseX = cx + 1.2, stalkBaseY = cy - ry + 1.2;
  const sw = 0.55 * Math.sin((t / D) * TAU * 2) + 0.26 * Math.sin((t / D) * TAU * 4 + 1.1) * (0.5 + 0.5 * P.lunge) + 0.14 * P.lunge;
  const slen = 14.5;
  const tipX = stalkBaseX + Math.sin(sw) * slen, tipY = stalkBaseY - Math.cos(sw) * slen;
  const ctrlX = stalkBaseX + Math.sin(sw) * slen * 0.28, ctrlY = stalkBaseY - slen * 0.62;
  let prevX = stalkBaseX, prevY = stalkBaseY;
  for (let k = 1; k <= 10; k++) {
    const q = k / 10, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
    const qx = a * stalkBaseX + b * ctrlX + c2 * tipX, qy = a * stalkBaseY + b * ctrlY + c2 * tipY;
    g.line(prevX, prevY, qx, qy, C[2], 1);
    if (k % 2 === 0) g.set(qx + 0.6, qy, C[4], 1);
    prevX = qx; prevY = qy;
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // the glowing esca
  const pulse = 0.5 + 0.5 * Math.sin((t / D) * TAU * 3);
  const br = 2.3 + 0.5 * pulse + 0.35 * P.lunge;
  p.glow(tipX, tipY, 17 + 6 * pulse + 4 * P.lunge, G[2], 0.26 + 0.16 * pulse + 0.08 * P.lunge);
  p.glow(tipX, tipY, 8, G[3], 0.2 + 0.18 * pulse);
  p.circle(tipX, tipY, br, G[1]);
  p.circle(tipX, tipY, br * 0.78, G[2]);
  p.circle(tipX - 0.4, tipY - 0.5, br * 0.42, G[3]);

  // motes drawn in toward the light
  cycle(t, D, 9, o.seed * 7 + 3, 1.5, (age, L, r) => {
    const d = lerp(13, 2.2, ease.inQuad(age / L));
    const a = r.range(0, TAU) + age * 1.6;
    const x = tipX + Math.cos(a) * d, y = tipY + Math.sin(a) * d * 0.85;
    const al = Math.min(1, age * 5, (L - age) * 5) * (0.55 + 0.35 * Math.sin(age * 8 + a));
    if (al <= 0.02) return;
    p.dot(x, y, Math.sin(a * 2) > 0 ? G[3] : G[2], al);
    p.glow(x, y, 3, G[2], 0.3 * al);
  });

  // bubbles escaping as the jaws snap shut
  const snapAge = wrap(t - T_SNAP, D);
  if (snapAge < 1.3) {
    const P0 = poseAt(T_SNAP);
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 55), L = r.range(0.8, 1.3);
      if (snapAge > L) continue;
      const rad = r.chance(0.5) ? r.range(0.6, 1.3) : r.range(1.5, 2.4);
      const x = P0.x + r.range(-8, 8) + Math.sin(snapAge * 6 + i) * 0.8;
      const y = P0.y + 5 - (4 + r.range(14, 28) * snapAge);
      const al = Math.min(1, snapAge * 6, (L - snapAge) * 4);
      bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], al, 0.09 * Math.sin(snapAge * 8 + i));
    }
  }
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), G = fit(o.glow, 4);
  const P = poseAt(t);

  // bubbles drifting up past it
  cycle(t, D, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
    const rad = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad;
    const end = Math.min(L, (y0 + 30) / v);
    if (age > end) return;
    const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad) + ph) * (0.6 + rad * 0.8), y = y0 - v * age;
    bubble(p, x, y, rad, [G[3], G[3], G[2], G[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
  });

  drawFish(p, C, G, t, o, P);
}
