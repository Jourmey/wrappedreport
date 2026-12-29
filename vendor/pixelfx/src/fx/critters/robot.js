// A front-facing little hover-bot: it bobs on twin thrusters, waves its stubby arms, scans
// the room with glowing visor eyes, then boosts with a pulse of light and blinking antenna.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Robot",
  desc: "A round hover-bot bobs on twin thrusters, waves its stubby arms, scans with glowing visor eyes, then boosts with a pulse ring and blinking antenna.",
  tags: ["critter", "robot", "bot", "scifi", "hover", "cute", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.0,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#0c1018", "#18202e", "#2a3648", "#42526a", "#627a96", "#8ea8c4", "#c2d8ea", "#f2faff"],
    accent: ["#0a3a4a", "#1488a8", "#38d8f0", "#c0fbff"],
    glow: ["#4a2a08", "#b06a14", "#f0a830", "#ffe890"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-34, -36, 68, 72);
const T_BOOST = 0.40 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const boost = bump(u, 0.34, 0.64);
  const hover = Math.sin(u * TAU * 2);
  return {
    u, boost, hover,
    x: 2.0 * Math.sin(u * TAU + 0.3),
    y: 1.8 * hover - 4.0 * boost,
    tilt: 0.07 * Math.sin(u * TAU * 2) + 0.04 * boost,
    scan: Math.sin(u * TAU * 2 + 0.5) * 0.85,
    wave: Math.sin(u * TAU * 4),
    blink: Math.sin(u * TAU * 4),
  };
}

function drawRobot(p, C, A, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y + 2;
  const cs = Math.cos(P.tilt), sn = Math.sin(P.tilt);
  const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];

  // arms
  for (const s of [-1, 1]) {
    const [shX, shY] = rot(s * 12.6, 2.2);
    const wv = 0.5 * Math.sin(P.u * TAU * 4 + (s < 0 ? 1.1 : 0)) * (0.6 + 0.4 * P.boost);
    const ang = s > 0 ? 0.55 + wv : Math.PI - 0.55 - wv;
    for (let k = 0; k <= 6; k++) {
      const q = k / 6, px = shX + Math.cos(ang) * 7.5 * q, py = shY + Math.sin(ang) * 7.5 * q;
      const rad = lerp(2.8, 2.0, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -rad * 0.3 ? C[5] : dy > rad * 0.35 ? C[3] : C[4], 1);
        }
    }
    // mitten claw
    const hx = shX + Math.cos(ang) * 8.6, hy = shY + Math.sin(ang) * 8.6;
    g.ellipse(hx, hy, 3.4, 3.0, C[4]);
    g.ellipse(hx - 0.5, hy - 0.7, 2.2, 1.7, C[6]);
    g.set(hx + s * 1.2, hy + 1.2, C[2], 1);
  }

  // side ear pods
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 14.2, -3.0);
    g.ellipse(ex, ey, 2.8, 4.4, C[3]);
    g.ellipse(ex - s * 0.4, ey - 0.8, 1.7, 2.6, C[5]);
    g.set(ex + s * 0.6, ey + 2.2, A[2], 1);
  }

  // hover feet + thruster jets
  for (const s of [-1, 1]) {
    const fx = cx + s * 6.0, fy = cy + 15.6;
    g.ellipse(fx, fy, 3.8, 2.4, C[3]);
    g.ellipse(fx - 0.5, fy - 0.5, 2.5, 1.4, C[5]);
    g.ellipse(fx, fy + 2.4, 2.0, 1.0, C[1]);
  }

  // body
  const rx = 13.2, ry = 13.4;
  g.shade(cx - 18, cy - 14, cx + 18, cy + 18, (x, y) => {
    const X = x + 0.5, Y = y + 0.5;
    const dx0 = X - cx, dy0 = Y - (cy + 1);
    const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
    if (Math.pow(Math.abs(dx), 3.0) + Math.pow(Math.abs(dy), 3.0) > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    if (light > 0.16) col = C[5];
    if (light > 0.5) col = C[6];
    if (light < -0.26) col = C[3];
    if (light < -0.58) col = C[2];
    // panel seams
    if (Math.abs(dy - 0.52) < 0.05 && Math.abs(dx) < 0.78) col = C[2];
    if (Math.abs(dx + 0.56) < 0.04 && dy > 0.2) col = C[3];
    if (Math.abs(dx - 0.56) < 0.04 && dy > 0.2) col = C[3];
    // rivets
    if (Math.hypot(dx - 0.62, dy + 0.62) < 0.09) col = C[6];
    if (Math.hypot(dx + 0.62, dy + 0.62) < 0.09) col = C[6];
    return col;
  });

  // chest core
  {
    const [qx, qy] = rot(0, 9.2);
    const pulse = 0.5 + 0.5 * Math.sin(P.u * TAU * 4);
    g.ellipse(qx, qy, 4.0, 4.0, C[2]);
    g.ellipse(qx, qy, 3.2, 3.2, C[3]);
    g.ellipse(qx, qy, 2.3, 2.3, P.boost > 0.25 ? A[3] : G[2]);
    g.ellipse(qx - 0.6, qy - 0.6, 1.2, 1.1, P.boost > 0.25 ? C[7] : G[3]);
  }

  // visor
  {
    const [vx, vy] = rot(0, -3.2);
    g.shade(vx - 12, vy - 8, vx + 12, vy + 8, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx = (X - vx) / 10.4, dy = (Y - vy) / 5.8;
      if (Math.pow(Math.abs(dx), 3.6) + Math.pow(Math.abs(dy), 3.6) > 1) return 0;
      let col = C[0];
      if (dy < -0.35 && dy > -0.8 && Math.abs(dx) < 0.72) col = C[2];
      if (dy > 0.55) col = C[1];
      return col;
    });
    // eyes inside the visor
    const happy = P.boost > 0.3;
    const blink = bump(P.u, 0.78, 0.84) > 0.45;
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 4.6 + P.scan, -3.2);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.6, A[2], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.0 - (2 - Math.abs(i)) * 0.85, A[3], 1);
      } else {
        g.ellipse(ex, ey, 2.1, 2.7, A[2]);
        g.ellipse(ex, ey, 1.5, 2.1, A[3]);
        g.set(ex - 0.6, ey - 1.0, C[7], 1);
      }
    }
  }

  // antenna
  {
    const [bx0, by0] = rot(0, -12.4);
    for (let k = 0; k <= 6; k++) {
      const q = k / 6;
      const px = bx0 + Math.sin(P.u * TAU * 2 + 0.4) * 1.4 * q, py = by0 - 7.5 * q;
      g.set(px, py, C[3], 1);
      g.set(px + 1, py, C[4], 1);
    }
    const bx1 = bx0 + Math.sin(P.u * TAU * 2 + 0.4) * 1.4, by1 = by0 - 8.2;
    const lit = 0.5 + 0.5 * Math.sin(P.u * TAU * 4);
    g.ellipse(bx1, by1, 2.7, 2.7, lit > 0.4 ? G[2] : C[3]);
    g.ellipse(bx1, by1, 2.0, 2.0, lit > 0.4 ? G[3] : C[4]);
    g.set(bx1 - 0.7, by1 - 0.8, C[7], 1);
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // thruster flames and glow
  for (const s of [-1, 1]) {
    const fx = cx + s * 6.0, fy = cy + 18.6;
    const len = 3.5 + 2.0 * P.boost + 1.2 * Math.sin(t * 26 + s);
    for (let k = 0; k < len; k++) {
      const q = k / len;
      p.disc(fx, fy + k, 2.4 * (1 - q * 0.65), A[2], () => 0.8 * (1 - q * 0.6));
      if (k < len * 0.55) p.disc(fx, fy + k, 1.3 * (1 - q), A[3], () => 0.9);
    }
    p.glow(fx, fy + 2, 9 + 4 * P.boost, A[2], 0.26 + 0.18 * P.boost);
  }
  // eye glow
  for (const s of [-1, 1]) {
    const [ex, ey] = rot(s * 4.6 + P.scan, -3.2);
    p.glow(ex, ey, 6, A[2], 0.22);
  }
  // antenna glow
  {
    const [bx0, by0] = rot(0, -12.4);
    const bx1 = bx0 + Math.sin(P.u * TAU * 2 + 0.4) * 1.4, by1 = by0 - 8.2;
    p.glow(bx1, by1, 9, G[2], 0.22 + 0.14 * (0.5 + 0.5 * Math.sin(P.u * TAU * 4)));
  }

  // boost pulse rings from the chest
  const ba = wrap(t - T_BOOST, D);
  if (ba < 0.6) {
    const P0 = poseAt(T_BOOST);
    const [qx, qy] = [P0.x, P0.y + 2 + 9.2];
    for (let r = 0; r < 2; r++) {
      const age = ba - r * 0.12;
      if (age < 0 || age > 0.45) continue;
      const rad = 4 + age * 42;
      const al = clamp(1 - age / 0.45) * 0.9;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        p.dot(qx + Math.cos(a) * rad, qy + Math.sin(a) * rad, r === 0 ? A[3] : G[3], al);
        if (i % 3 === 0) p.glow(qx + Math.cos(a) * rad, qy + Math.sin(a) * rad, 3, A[2], 0.3 * al);
      }
    }
    p.glow(qx, qy, 14 + ba * 26, A[2], 0.3 * clamp(1 - ba / 0.6));
  }

  p.glow(cx, cy, 38, C[5], 0.06 + 0.05 * P.boost);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawRobot(p, C, A, G, t, o, P);
}
