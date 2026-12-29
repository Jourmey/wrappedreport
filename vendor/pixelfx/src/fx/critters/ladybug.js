// A front-facing ladybug: it pops its red wing covers open, unfurls pale wings and buzzes
// into a little hop, then snaps the covers shut and settles with a happy wiggle.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Ladybug",
  desc: "A round front-facing ladybug pops its spotted red wing covers open, unfurls pale buzzing wings for a little hop, then snaps shut and wiggles happily.",
  tags: ["critter", "ladybug", "insect", "garden", "wing", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#140c0c", "#2a1414", "#4a1c1c", "#8a2218", "#c43424", "#e85a38", "#ff9a6c", "#ffe2c4"],
    accent: ["#4a3a24", "#8a7248", "#d0b888", "#fff4d0"],
    glow: ["#5a3a08", "#c08a18", "#ffd040", "#fff4a8"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-36, -34, 72, 72);
const T_LAND = 0.58 * D;
const SPOTS = [[5.6, 7.0, 3.1], [11.2, 13.6, 2.5], [4.6, 19.6, 2.4], [9.8, 24.4, 1.9]];

function poseAt(t) {
  const u = wrap(t, D) / D;
  let open = 0;
  if (u >= 0.14 && u < 0.28) open = ease.outCubic((u - 0.14) / 0.14);
  else if (u >= 0.28 && u < 0.52) open = 1;
  else if (u >= 0.52 && u < 0.66) open = 1 - ease.inQuad((u - 0.52) / 0.14);
  const airK = Math.sin(Math.PI * seg(u, 0.24, 0.58));
  const land = bump(u, 0.58, 0.72);
  return {
    u, open, airK, land,
    y: -9.5 * airK,
    flutter: Math.sin(u * TAU * 16) * open,
    x: 2.0 * Math.sin(u * TAU + 0.3),
    lean: 0.09 * Math.sin(u * TAU * 2),
    sx: 1 + 0.07 * land - 0.03 * airK,
    sy: 1 - 0.06 * land + 0.03 * airK,
  };
}

function drawLadybug(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // legs, dangling while airborne
  for (const s of [-1, 1]) {
    for (const [lx, ly, a] of [[8.5, 6, 0.55], [9.5, 11, 0.95], [8.0, 15, 1.3]]) {
      const [bx0, by0] = rot(s * lx, ly - 3 * P.airK);
      const wig = 0.25 * Math.sin(P.u * TAU * 6 + lx + s);
      for (let k = 1; k <= 4; k++) {
        const q = k / 4;
        const px = bx0 + s * Math.cos(a + wig * q) * 2.2 * k, py = by0 + Math.sin(a + wig * q) * 2.2 * k;
        g.set(px, py, k < 3 ? C[1] : C[0], 1);
        g.set(px + s * 0.6, py, C[2], 1);
      }
    }
  }

  // pale wings, buzzing behind the covers
  if (P.open > 0.05) {
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 4.6, -4.5);
      const ang = (s > 0 ? -0.34 : Math.PI + 0.34) + s * (0.42 * P.flutter + 0.14 * P.open);
      for (let k = 0; k <= 12; k++) {
        const q = k / 12, px = bx0 + Math.cos(ang) * 14.5 * q, py = by0 + Math.sin(ang) * 14.5 * q;
        const rad = Math.sin(Math.PI * Math.min(1, q * 0.94 + 0.06)) * 4.6 + 0.8, ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad * rad + 0.3) continue;
            const d = (dx * Math.cos(ang) + dy * Math.sin(ang)) / rad;
            g.set(px + dx, py + dy, d > 0.4 ? A[1] : d < -0.35 ? A[3] : A[2], 1);
          }
      }
      for (let k = 1; k <= 5; k++) {
        const q = k / 5;
        g.set(bx0 + Math.cos(ang) * 12.5 * q, by0 + Math.sin(ang) * 12.5 * q, A[0], 1);
      }
    }
  }

  // dark underside
  g.ellipse(cx, cy + 3, 12.2 * P.sx, 11.2 * P.sy, C[1]);
  g.ellipse(cx - 2, cy + 1, 7.5 * P.sx, 6.5 * P.sy, C[2]);

  // wing covers (elytra), hinged at the top
  const hx = cx, hy = cy - 11;
  const aOpen = 0.82 * P.open;
  for (const s of [-1, 1]) {
    const a = s * aOpen, ca = Math.cos(a), sa = Math.sin(a);
    g.shade(cx - 34, cy - 20, cx + 34, cy + 26, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx = X - hx, dy = Y - hy;
      const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
      const u = s * lx, v = ly;
      if (u < -0.5) return 0;
      const ex = u / 15.2, ey = (v - 13.2) / 14.4;
      const rr = ex * ex + ey * ey;
      if (rr > 1) return 0;
      const light = (-s * u * 0.5 - (v - 13.2) * 0.68) / 15;
      let col = C[4];
      if (light > 0.16) col = C[5];
      if (light > 0.48) col = C[6];
      if (light < -0.26) col = C[3];
      if (light < -0.58) col = C[2];
      if (rr > 0.86) col = light > 0 ? C[3] : C[2];
      if (u < 0.9 && P.open < 0.15) col = C[1];
      for (const [su, sv, sr] of SPOTS) {
        const dd = Math.hypot(u - su, v - sv);
        if (dd < sr) {
          col = light > 0.12 ? C[1] : C[0];
          if (dd < sr * 0.42 && light > 0.3) col = C[3];
        }
      }
      if (u < 2.2 && v > 2.2 && v < 9 && light > 0.2) col = C[6];
      return col;
    });
  }

  // head
  const hcx = cx, hcy = cy - 12 + 1.5 * P.sy;
  g.shade(cx - 12, cy - 24, cx + 12, cy - 3, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - hcx) / 9.6, dy = (Y - hcy) / 8.4;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[1];
    if (light > 0.2) col = C[2];
    if (light > 0.52) col = C[3];
    if (light < -0.35) col = C[0];
    return col;
  });

  // antennae
  for (const s of [-1, 1]) {
    const bx0 = hcx + s * 3.4, by0 = hcy - 6.8;
    const sway = 0.35 * Math.sin(P.u * TAU * 2 + (s < 0 ? 0.8 : 0.2)) - P.lean;
    let px = bx0, py = by0;
    for (let k = 1; k <= 6; k++) {
      const q = k / 6;
      const a = s * (0.45 + 0.25 * q + sway * q);
      px += Math.sin(a) * 1.25;
      py -= Math.cos(a) * 1.25;
      g.set(px, py, C[1], 1);
      g.set(px, py - 1, C[2], 1);
    }
    g.ellipse(px, py - 0.6, 1.8, 1.8, C[2]);
    g.set(px - 0.5, py - 1.2, C[4], 1);
  }

  // face
  const happy = P.open > 0.45 || P.airK > 0.3;
  const blink = bump(P.u, 0.82, 0.88) > 0.45;
  const lookX = Math.round(0.8 * Math.sin(P.u * TAU * 2 + 0.3));
  for (const s of [-1, 1]) {
    const ex = hcx + s * 4.5, ey = hcy - 0.6;
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[7], 1);
    } else if (happy) {
      for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[7], 1);
    } else {
      g.ellipse(ex, ey, 2.9, 3.4, C[7]);
      g.ellipse(ex, ey + 0.5, 2.3, 2.4, C[6]);
      g.ellipse(ex + lookX, ey, 1.7, 2.0, C[0]);
      g.set(ex + lookX - 0.8, ey - 1.0, C[7], 1);
      g.set(ex + lookX + 0.8, ey + 0.9, C[4], 1);
    }
  }
  // blush
  for (const s of [-1, 1]) {
    g.set(hcx + s * 7.2, hcy + 2.2, G[2], 1);
    g.set(hcx + s * 7.2, hcy + 3.2, G[2], 1);
    g.set(hcx + s * 8.2, hcy + 2.2, G[2], 1);
  }
  // smile
  {
    const my = hcy + 3.6;
    for (const s of [-1, 1])
      for (let i = 0; i <= 3; i++) {
        const q = i / 3;
        g.set(hcx + s * q * 2.4, my + Math.sin(Math.PI * q) * 1.1, C[6], 1);
      }
    g.set(hcx, my, C[6], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // landing sparkle ring
  const la = wrap(t - T_LAND, D);
  if (la < 0.45) {
    const P0 = poseAt(T_LAND);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.3;
      const d = 8 + la * 26;
      const al = clamp(1 - la / 0.45) * 0.9;
      const x = P0.x + Math.cos(a) * d, y = 2 + P0.y + 16 + Math.sin(a) * d * 0.45;
      p.dot(x, y, i % 2 ? G[3] : C[7], al);
      if (i % 2 === 0) p.glow(x, y, 3, G[2], 0.3 * al);
    }
  }

  p.glow(cx, cy, 36, G[2], 0.06 + 0.06 * P.open);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawLadybug(p, C, A, G, t, o, P);
}
