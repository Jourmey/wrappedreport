// A front-facing chameleon: turret eyes scan independently, its color bands shimmer, then it
// snaps its long tongue out to catch a glowing bug, chews happily, and the bug returns.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Chameleon",
  desc: "A front-facing chameleon scans with two turret eyes, its green bands shimmer, then it shoots a long tongue at a glowing bug, chews happily and settles.",
  tags: ["critter", "chameleon", "lizard", "jungle", "tongue", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0c1a0c", "#163016", "#245022", "#3a7a32", "#5aa648", "#8ccc6c", "#c4ec9c", "#f2ffe0"],
    accent: ["#6e1a1a", "#b83232", "#f06050", "#ffb0a0"],
    glow: ["#7a4a08", "#d89018", "#ffd040", "#fff0a0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-30, -30, 60, 60);
const T_EAT = 0.44 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  let ext = 0;
  if (u >= 0.34 && u < 0.42) ext = ease.outCubic((u - 0.34) / 0.08);
  else if (u >= 0.42 && u < 0.46) ext = 1;
  else if (u >= 0.46 && u < 0.56) ext = 1 - ease.inQuad((u - 0.46) / 0.1);
  const chew = bump(u, 0.58, 0.82);
  const happy = u > 0.58 && u < 0.88;
  const bugA = u < 0.44 ? 1 : clamp((u - 0.86) / 0.1);
  return {
    u, ext, chew, happy, bugA,
    x: 1.6 * Math.sin(u * TAU + 0.4) - 1.4 * ext,
    y: 1.2 * Math.sin(u * TAU * 2) - 1.0 * ext + 1.1 * chew,
    eyeA: u * TAU * 2,
    eyeB: -u * TAU * 3 + 1.2,
  };
}

function bugAt(P, t) {
  return [P.x + 15 + 1.4 * Math.sin(P.u * TAU * 3), P.y - 17 + 2 * Math.sin(P.u * TAU * 2 + 0.7)];
}

function drawChameleon(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y;
  const hx = cx, hy = cy - 9;

  // branch and leaves behind everything
  {
    for (let k = 0; k <= 30; k++) {
      const q = k / 30, px = cx - 28 + 56 * q, py = cy + 19.5 - 1.6 * Math.sin(q * Math.PI) - 2.2 * q;
      const rad = 2.3 + 0.3 * Math.sin(q * 7);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -0.6 ? C[3] : C[2], 1);
        }
    }
    for (const [lx, ly, s] of [[cx - 21, cy + 14.5, -1], [cx + 20, cy + 13.5, 1]]) {
      g.ellipse(lx, ly, 4.2, 2.2, C[4]);
      g.ellipse(lx + s * 1.5, ly - 0.6, 2.4, 1.2, C[5]);
      g.line(lx - s * 3, ly + 1.5, lx + s * 3, ly - 1.2, C[2], 1);
    }
  }

  // curled tail on the right, swaying
  {
    const tcX = cx + 12.5, tcY = cy + 11.5;
    const sway = 0.22 * Math.sin(P.u * TAU * 2 + 0.6);
    for (let k = 0; k <= 30; k++) {
      const q = k / 30;
      const th = Math.PI + q * TAU * 1.42 + sway * (0.4 + q);
      const r = lerp(9.6, 1.1, Math.pow(q, 0.92)) * (1 + 0.05 * Math.sin(P.u * TAU * 4 + q * 4));
      const px = tcX + Math.cos(th) * r, py = tcY + Math.sin(th) * r * 0.9;
      const rad = lerp(3.1, 1.0, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx + dy < -1 ? C[5] : dx + dy > 1 ? C[3] : C[4], 1);
        }
    }
  }

  // body
  g.shade(cx - 14, cy - 4, cx + 14, cy + 21, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 9.8, dy = (Y - (cy + 8)) / 11;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    if ((dx / 0.62) ** 2 + ((dy - 0.08) / 0.78) ** 2 < 1) col = C[5];
    if (light > 0.2) col = col === C[5] ? C[6] : C[5];
    if (light < -0.28) col = col === C[5] ? C[4] : C[3];
    if (light < -0.6) col = C[2];
    // shimmering color bands
    const band = Math.sin((Y - cy) * 0.62 - P.u * TAU * 2 + (X - cx) * 0.2);
    if (band > 0.58) col = light > 0.05 ? C[5] : C[4];
    if (band < -0.68) col = light > 0.1 ? C[4] : C[3];
    return col;
  });

  // little gripping feet
  for (const s of [-1, 1]) {
    const fx = cx + s * 5.6, fy = cy + 16.6;
    g.ellipse(fx, fy, 2.8, 1.9, C[4]);
    g.set(fx - 1.6, fy + 1.2, C[3], 1);
    g.set(fx, fy + 1.6, C[3], 1);
    g.set(fx + 1.6, fy + 1.2, C[3], 1);
    g.set(fx - 0.6, fy - 0.8, C[5], 1);
  }

  // head and crest
  const hrx = 10.6, hry = 9.6;
  const inCrest = (u, vr) => {
    if (vr > -4.5 || vr < -13.8) return false;
    const q = clamp((-5.0 - vr) / 8.8);
    const half = lerp(8.2, 2.2, Math.pow(q, 1.3));
    const cu = u + 0.4 + 0.9 * q;
    return Math.abs(cu) < half;
  };
  g.shade(hx - 14, hy - 17, hx + 14, hy + 12, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, u = X - hx, vr = Y - hy;
    const inHead = (u / hrx) ** 2 + (vr / hry) ** 2 <= 1;
    if (!inHead && !inCrest(u, vr)) return 0;
    const light = -u * 0.5 - vr * 0.72;
    let col = C[4];
    if (light > 0.14) col = C[5];
    if (light > 0.46) col = C[6];
    if (light < -0.26) col = C[3];
    if (light < -0.6) col = C[2];
    const band = Math.sin(vr * 0.72 - P.u * TAU * 2 + u * 0.3);
    if (band > 0.58) col = light > 0.05 ? C[5] : C[4];
    if (band < -0.68) col = light > 0.1 ? C[4] : C[3];
    if (vr < -7.5 && !inHead) col = light > 0 ? C[5] : C[4];
    return col;
  });

  // cheek spots
  for (const s of [-1, 1]) {
    g.set(hx + s * 8.6, hy + 5.4, C[5], 1);
    g.set(hx + s * 7.6, hy + 6.4, C[5], 1);
  }

  // mouth
  {
    const mx = hx, my = hy + 6.6;
    const op = Math.max(P.ext > 0.04 ? 0.7 : 0, P.chew * 0.9);
    if (op > 0.05) {
      g.ellipse(mx, my + 0.6, 4.2 + 1.2 * op, 1.4 + 1.8 * op, C[0]);
      g.ellipse(mx, my + 1.2 + op, 2.2, 0.8 + 0.5 * op, A[1]);
    } else {
      for (let i = -7; i <= 7; i++) g.set(mx + i, my + (i * i) * 0.05 - 0.5, C[0], 1);
      g.set(mx - 7, my - 1.2, C[0], 1);
      g.set(mx + 7, my - 1.2, C[0], 1);
    }
  }

  // turret eyes
  const bx0 = bugAt(P, t);
  for (const s of [-1, 1]) {
    const ex = hx + s * 7.4, ey = hy - 1.4;
    if (P.happy) {
      // happy closed eyes
      g.ellipse(ex, ey, 4.8, 4.8, C[4]);
      g.ellipse(ex - 0.6, ey - 0.8, 3.4, 3.0, C[5]);
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.4 - (2 - Math.abs(i)) * 0.85, C[0], 1);
    } else {
      g.ellipse(ex, ey, 5.4, 5.2, C[3]);
      g.ellipse(ex, ey, 4.7, 4.5, C[4]);
      g.ellipse(ex - 0.8, ey - 1.0, 3.4, 3.0, C[5]);
      g.ellipse(ex, ey, 3.0, 3.0, C[6]);
      g.ellipse(ex - 0.3, ey - 0.4, 2.2, 2.0, C[7]);
      let lx, ly;
      if (P.u > 0.32 && P.u < 0.58) {
        const dx = bx0[0] - ex, dy = bx0[1] - ey, l = Math.hypot(dx, dy) || 1;
        lx = (dx / l) * 1.7; ly = (dy / l) * 1.7;
      } else {
        const ang = s < 0 ? P.eyeA : P.eyeB;
        lx = Math.sin(ang) * 1.6; ly = Math.cos(ang * 0.8) * 1.1;
      }
      g.ellipse(ex + lx, ey + ly, 1.55, 1.7, C[0]);
      g.set(ex + lx - 0.8, ey + ly - 0.9, C[7], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // the glowing bug
  const [bgx, bgy] = bugAt(P, t);
  if (P.bugA > 0.02) {
    const al = P.bugA;
    const fl = Math.sin(t * 42);
    p.glow(bgx, bgy, 10 + 2 * Math.sin(t * 18), G[2], 0.36 * al);
    p.circle(bgx, bgy, 1.9, G[3], al);
    p.dot(bgx, bgy, C[0], al);
    p.dot(bgx - 1.8, bgy - 1.6 + fl * 1.1, C[7], 0.85 * al);
    p.dot(bgx + 1.8, bgy - 1.6 - fl * 1.1, C[7], 0.85 * al);
  }

  // tongue
  if (P.ext > 0.01) {
    const mx = hx, my = hy + 7.0;
    const tx = lerp(mx, bgx, P.ext), ty = lerp(my, bgy, P.ext);
    const ctrlX = (mx + tx) / 2, ctrlY = (my + ty) / 2 + 4.5 * P.ext;
    const n = 16;
    let lastX = mx, lastY = my;
    for (let k = 0; k <= n; k++) {
      const q = k / n, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const px = a * mx + b * ctrlX + c2 * tx, py = a * my + b * ctrlY + c2 * ty;
      p.circle(px, py, 1.8, A[1]);
      p.circle(px - 0.3, py - 0.3, 1.1, A[2]);
      lastX = px; lastY = py;
    }
    p.circle(lastX, lastY, 2.6, A[1]);
    p.circle(lastX - 0.3, lastY - 0.4, 1.8, A[2]);
    p.dot(lastX - 0.8, lastY - 0.9, A[3]);
  }

  // sparkle where the bug got snapped up
  const eatAge = wrap(t - T_EAT, D);
  if (eatAge < 0.5) {
    const P0 = poseAt(T_EAT);
    const [ex, ey] = bugAt(P0, T_EAT);
    for (let i = 0; i < 8; i++) {
      const r = rng(o.seed, i, 71), a = (i / 8) * TAU + r.range(-0.3, 0.3);
      const d = 2 + eatAge * r.range(16, 28);
      const al = clamp(1 - eatAge / 0.5) * 0.9;
      p.dot(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.85, i % 2 ? G[3] : A[3], al);
      if (i % 2 === 0) p.glow(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.85, 3, G[2], 0.3 * al);
    }
  }

  p.glow(hx, hy + 4, 32, C[5], 0.07);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawChameleon(p, C, A, G, t, o, P);
}
