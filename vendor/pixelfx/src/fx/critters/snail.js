// A front-facing snail: its eye stalks stretch high and swivel about, it blinks, leans and
// smiles while its spiral shell shimmers and tiny sparkles rise from its slime trail.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Snail",
  desc: "A front-facing snail stretches its long eye stalks high and swivels them around, blinking and smiling as its spiral shell shimmers over a sparkling slime trail.",
  tags: ["critter", "snail", "garden", "shell", "slow", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.6,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#2a1a14", "#4e3226", "#7a5038", "#a87450", "#d4a070", "#f0c898", "#ffe4c0", "#fff6e8"],
    accent: ["#5a1a20", "#9c2e38", "#d8545a", "#ff9a90"],
    glow: ["#4a3010", "#a07020", "#f0c050", "#fff0b0"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-32, -38, 64, 70);

function poseAt(t) {
  const u = wrap(t, D) / D;
  let ext = 0;
  if (u >= 0.06 && u < 0.22) ext = ease.outCubic((u - 0.06) / 0.16);
  else if (u >= 0.22 && u < 0.54) ext = 1;
  else if (u >= 0.54 && u < 0.70) ext = 1 - ease.inQuad((u - 0.54) / 0.16);
  return {
    u, ext,
    x: 1.8 * Math.sin(u * TAU + 0.3),
    y: 1.2 * Math.sin(u * TAU * 2) - 2.6 * ext,
    lean: 0.07 * Math.sin(u * TAU + 0.3) + 0.05 * ext,
    look: 0.9 * Math.sin(u * TAU * 2 + 0.5),
  };
}

function drawSnail(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.lean), sn = Math.sin(P.lean);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // shell behind the body
  {
    const [scx, scy] = rot(5.5, -2.5);
    const R = 15.5 * (1 + 0.03 * Math.sin(P.u * TAU * 2));
    g.shade(scx - R - 2, scy - R - 2, scx + R + 2, scy + R + 2, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = X - scx, dy = Y - scy;
      const r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
      if (r > R * (1 + 0.025 * Math.sin(ang * 5))) return 0;
      const light = (-dx * 0.5 - dy * 0.7) / R;
      let col = A[2];
      if (light > 0.2) col = A[3];
      if (light < -0.26) col = A[1];
      if (light < -0.58) col = A[0];
      const sp = Math.sin(ang + r * 0.75 - P.u * TAU);
      if (sp > 0.42) col = light > 0 ? A[3] : A[2];
      if (sp < -0.52) col = light > 0.1 ? A[1] : A[0];
      return col;
    });
    // dark spiral line
    const rot0 = -0.7 + 0.06 * Math.sin(P.u * TAU * 2);
    for (let k = 0; k <= 110; k++) {
      const th = (k / 110) * 3.4 * TAU;
      const rr = R * (th / (3.4 * TAU)) * 0.94;
      g.set(scx + Math.cos(th + rot0) * rr, scy + Math.sin(th + rot0) * rr, A[0], 1);
    }
    // shell shine
    g.ellipse(scx - R * 0.34, scy - R * 0.42, 3.6, 2.2, A[3]);
    g.ellipse(scx - R * 0.42, scy - R * 0.5, 2.0, 1.0, C[7]);
  }

  // body: foot, neck and head
  g.shade(cx - 18, cy - 12, cx + 14, cy + 27, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - (cx - 1), dy0 = Y - cy;
    const inHead = (dx0 / 10.5) ** 2 + ((dy0 + 1) / 9.5) ** 2 <= 1;
    const inNeck = (dx0 / 8.4) ** 2 + ((dy0 - 9) / 10.6) ** 2 <= 1;
    const inFoot = (dx0 / 14.2) ** 2 + ((dy0 - 18.6) / 4.3) ** 2 <= 1;
    if (!inHead && !inNeck && !inFoot) return 0;
    const nx = dx0 / 11, ny = dy0 / 14;
    const light = -nx * 0.5 - ny * 0.68;
    let col = C[5];
    if (light > 0.16) col = C[6];
    if (light > 0.44) col = C[7];
    if (light < -0.26) col = C[4];
    if (light < -0.58) col = C[3];
    // soft foot shadow
    if (inFoot && dy0 > 19) col = light > 0 ? C[4] : C[3];
    return col;
  });

  // lower tentacles
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 3.2, 5.6);
    const wv = 0.35 * Math.sin(P.u * TAU * 4 + (s < 0 ? 1 : 0));
    let px = bx0, py = by0;
    for (let k = 1; k <= 5; k++) {
      const q = k / 5;
      px += s * (0.6 + 0.4 * wv * q);
      py += 1.2;
      const rad = lerp(1.5, 0.75, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[6] : C[4], 1);
        }
    }
  }

  // face
  {
    const [mx, my] = rot(0, 3.6);
    if (P.ext > 0.5) {
      g.ellipse(mx, my + 0.4, 2.3, 1.8, C[0]);
      g.ellipse(mx, my + 1.2, 1.3, 0.8, G[2]);
    } else {
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(mx + s * q * 2.4, my + Math.sin(Math.PI * q) * 1.1, C[1], 1);
        }
      g.set(mx, my, C[1], 1);
    }
  }
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 6.8, 2.6);
    g.set(bx0, by0, G[2], 1);
    g.set(bx0 + (s < 0 ? 1 : -1), by0, G[2], 1);
    g.set(bx0, by0 + 1, G[2], 1);
  }

  // eye stalks, stretching up and swaying
  const blink = bump(P.u, 0.82, 0.90) > 0.45;
  for (const s of [-1, 1]) {
    const [bx0, by0] = rot(s * 4.2, -7.4);
    const L = lerp(6.5, 15.5, P.ext);
    const sw = 0.32 * Math.sin(P.u * TAU * 2 + (s < 0 ? 0.6 : 0)) + 0.1 * P.look;
    let px = bx0, py = by0;
    for (let k = 0; k <= 8; k++) {
      const q = k / 8;
      px = bx0 + s * (3.4 * q + sw * 2.2 * q * q);
      py = by0 - L * q;
      const rad = lerp(2.0, 1.35, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[6] : C[4], 1);
        }
    }
    // eye ball
    const er = 3.4;
    g.ellipse(px, py, er + 0.4, er + 0.4, C[4]);
    g.ellipse(px, py, er, er, C[6]);
    g.ellipse(px - 0.7, py - 0.8, er * 0.62, er * 0.58, C[7]);
    if (blink) {
      for (let i = -2; i <= 2; i++) g.set(px + i, py + 0.5 - Math.abs(i) * 0.2, C[0], 1);
    } else {
      g.ellipse(px + P.look * 1.1, py + 0.2, 1.8, 2.0, C[0]);
      g.set(px + P.look * 1.1 - 0.9, py - 1.0, C[7], 1);
      g.set(px + P.look * 1.1 + 0.8, py + 1.0, C[3], 1);
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[1] : C[2]), 1);
  g.draw(p, 1);

  // shimmering slime trail and sparkles
  p.disc(cx - 1, cy + 22.6, 15, G[1], (d) => 0.16 * (1 - d));
  p.disc(cx - 1, cy + 22.6, 9, G[2], (d) => 0.14 * (1 - d));
  cycle(t, D, 10, o.seed * 5 + 7, 1.6, (age, L, r) => {
    const x0 = r.range(-16, 16), y0 = r.range(15, 23);
    const tw = Math.sin(age * 6 + r.next() * 6);
    const al = Math.min(1, age * 3, (L - age) * 3) * (0.45 + 0.5 * tw);
    if (al <= 0.03) return;
    const x = cx + x0, y = cy + y0 + Math.sin(age * 2 + x0) * 0.8;
    p.dot(x, y, C[7], al);
    if (tw > 0.3) p.glow(x, y, 3, G[2], 0.3 * al);
  });

  p.glow(cx - 1, cy + 2, 38, C[5], 0.07);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawSnail(p, C, A, G, t, o, P);
}
