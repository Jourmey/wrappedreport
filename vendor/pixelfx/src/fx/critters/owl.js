// A front-facing owl: big amber eyes and ear tufts, it tilts its head, spreads and beats its
// wings in a hover, then puffs its chest and hoots with soft sound rings.
import { fit, lerp, clamp, wrap, bump, seg, ease, rng, cycle, TAU } from "../../core/index.js";
import { Grid, shift } from "./_lib.js";

export const meta = {
  name: "Owl",
  desc: "A round front-facing owl tilts its head, spreads its wings to beat in a hover, then puffs its chest, closes its eyes and hoots two soft rings.",
  tags: ["critter", "owl", "bird", "forest", "night", "hoot", "loop"],
  size: [96, 120],
  origin: [48, 46],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#1c1208", "#3a2410", "#5e3c18", "#8a5c22", "#b88434", "#e0b45c", "#f8e0a0", "#fff8e0"],
    glow: ["#4a2c08", "#a06a1c", "#f0b840", "#fff0b8"],
    seed: 1,
  },
};

const D = meta.duration;
const BODY = new Grid(-34, -34, 68, 64);
const T_HOOT = 0.58 * D;
const T_HOOT2 = 0.67 * D;

function poseAt(t) {
  const u = wrap(t, D) / D;
  const open = bump(u, 0.15, 0.75);
  const beat = Math.sin(TAU * 3 * seg(u, 0.15, 0.75)) * open;
  const hoot = bump(u, 0.54, 0.76);
  return {
    u, open, beat, hoot,
    x: 1.8 * Math.sin(u * TAU + 0.3),
    y: 2 - 2.6 * open - 1.4 * beat,
    ht: 0.15 * Math.sin(u * TAU * 2 + 0.5) + 0.12 * open * Math.sin(u * TAU * 4),
  };
}

function drawOwl(p, C, G, t, o, P) {
  const g = BODY.clear();
  const cx = P.x, cy = P.y;
  const hcx = cx, hcy = cy - 12;
  const hcs = Math.cos(P.ht), hsn = Math.sin(P.ht);
  const hscr = (u, vr) => [hcx + u * hcs - vr * hsn, hcy + u * hsn + vr * hcs];
  const hinv = (X, Y) => {
    const dx = X - hcx, dy = Y - hcy;
    return [dx * hcs + dy * hsn, -dx * hsn + dy * hcs];
  };

  // ear tufts (behind the head)
  for (const s of [-1, 1]) {
    const wig = 0.6 * Math.sin(P.u * TAU * 2 + s);
    for (let k = 0; k <= 5; k++) {
      const q = k / 5;
      const [px, py] = hscr(s * (8.5 + 2.6 * q + 0.5 * wig * q), -10.5 - 6.4 * q);
      const rad = lerp(2.2, 0.6, q), ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
        }
    }
  }

  // body
  const brx = 13.2 + 0.7 * P.hoot, bry = 12.2 + 0.5 * P.hoot;
  g.shade(cx - 18, cy - 10, cx + 18, cy + 20, (x, y) => {
    const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / brx, dy = (Y - (cy + 4.5)) / bry;
    if (dx * dx + dy * dy > 1) return 0;
    const light = -dx * 0.5 - dy * 0.68;
    let col = C[4];
    // pale speckled breast
    if ((dx / 0.7) ** 2 + ((dy - 0.1) / 0.8) ** 2 < 1) {
      col = C[5];
      if (light > 0.25) col = C[6];
      if (light < -0.3) col = C[4];
      const fx = Math.round(dx * 9), fy = Math.round(dy * 9);
      if (((fx + fy * 3) % 4 + 4) % 4 === 0 && fy % 2 === 0) col = C[3];
    } else {
      if (light > 0.16) col = C[5];
      if (light < -0.28) col = C[3];
      if (light < -0.6) col = C[2];
    }
    return col;
  });

  // feet
  for (const s of [-1, 1]) {
    const fx = cx + s * 4.6, fy = cy + 15.6 - P.open * 1.2;
    g.ellipse(fx, fy, 2.6, 1.5, C[5]);
    g.set(fx - 2, fy + 1, C[4], 1);
    g.set(fx + 2, fy + 1, C[4], 1);
    g.set(fx, fy + 1.4, C[4], 1);
  }

  // head with facial discs
  const hrx = 14, hry = 11.6;
  g.shade(hcx - 16, hcy - 15, hcx + 16, hcy + 15, (x, y) => {
    const [u, vr] = hinv(x + 0.5, y + 0.5);
    if ((u / hrx) ** 2 + (vr / hry) ** 2 > 1) return 0;
    const light = -u * 0.5 - vr * 0.7;
    const d0 = Math.hypot(u - 5.6, vr + 0.6), d1 = Math.hypot(u + 5.6, vr + 0.6);
    const disc = Math.min(d0, d1);
    let col;
    if (disc < 6.4) {
      col = C[6];
      if (light > 0.2) col = C[7];
      if (light < -0.32) col = C[5];
      if (disc > 5.6) col = C[3];
    } else {
      col = C[3];
      if (light > 0.14) col = C[4];
      if (light > 0.45) col = C[5];
      if (light < -0.3) col = C[2];
      if (light < -0.62) col = C[1];
    }
    return col;
  });

  // eyes
  const closed = P.hoot > 0.55 || bump(P.u, 0.84, 0.91) > 0.45;
  const lookX = Math.round(0.7 * Math.sin(P.u * TAU * 2 + 0.5));
  for (const s of [-1, 1]) {
    const [ex, ey] = hscr(s * 5.6, -0.6);
    if (closed) {
      for (let i = -3; i <= 3; i++) g.set(ex + i, ey + 1.2 - Math.abs(i) * 0.25, C[0], 1);
    } else {
      g.ellipse(ex, ey, 3.9, 3.9, C[1]);
      g.ellipse(ex, ey, 3.3, 3.3, C[5]);
      g.ellipse(ex - 0.3, ey - 0.4, 2.8, 2.6, C[6]);
      g.ellipse(ex + lookX, ey, 1.9, 2.0, C[0]);
      g.set(ex + lookX - 0.9, ey - 1.0, C[7], 1);
      g.set(ex + lookX + 0.8, ey + 0.9, C[3], 1);
    }
  }

  // beak
  {
    const [bx0, by0] = hscr(0, 1.6);
    if (P.hoot > 0.35) {
      g.ellipse(bx0, by0 + 2.6, 2.3, 2.0, C[1]);
      g.ellipse(bx0, by0 + 3.3, 1.2, 0.9, C[3]);
      for (let i = 0; i <= 3; i++) g.set(bx0 + (i === 0 ? 0 : (i === 1 ? -1 : i === 2 ? 1 : 0)), by0 - 2 + i, C[5], 1);
    } else {
      for (let i = 0; i <= 4; i++) {
        const w = i < 2 ? 1 : i === 2 ? 2 : 1;
        for (let dx = -w; dx <= w; dx++) g.set(bx0 + dx, by0 - 1 + i, dx < 0 ? C[5] : dx > 0 ? C[4] : C[6], 1);
      }
    }
  }

  // wings, folded at rest, spread and beating in the hover
  for (const s of [-1, 1]) {
    const shX = cx + s * 11.2, shY = cy - 1.5;
    const ar = lerp(1.18, -0.55, P.open) + 0.32 * P.beat;
    const a = s > 0 ? ar : Math.PI - ar;
    const wrX = shX + Math.cos(a) * 9.0, wrY = shY + Math.sin(a) * 9.0;
    // feathers fanning from the wrist
    const flen = 7.5 + 5.5 * P.open;
    for (let k = 0; k < 5; k++) {
      const fa = s > 0 ? a + (k - 2) * 0.26 : a - (k - 2) * 0.26;
      const len = flen * (0.72 + 0.1 * k);
      const tx = wrX + Math.cos(fa) * len, ty = wrY + Math.sin(fa) * len;
      for (let q = 0; q <= 6; q++) {
        const qq = q / 6, px = lerp(wrX, tx, qq), py = lerp(wrY, ty, qq), rad = lerp(2.3, 0.7, qq);
        const ri = Math.ceil(rad);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad * rad + 0.3) continue;
            g.set(px + dx, py + dy, qq > 0.72 ? C[5] : qq < 0.3 ? C[3] : C[4], 1);
          }
      }
    }
    // arm
    for (let k = 0; k <= 6; k++) {
      const q = k / 6, px = lerp(shX, wrX, q), py = lerp(shY, wrY, q), rad = lerp(3.4, 2.0, q);
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++)
        for (let dx = -ri; dx <= ri; dx++) {
          if (dx * dx + dy * dy > rad * rad + 0.3) continue;
          g.set(px + dx, py + dy, dy < -rad * 0.3 ? C[4] : C[3], 1);
        }
    }
  }

  g.outline((x, y, nx, ny) => (ny > 0 ? C[0] : C[1]), 1);
  g.draw(p, 1);

  // hoot rings
  for (const [ti, k] of [[T_HOOT, 0], [T_HOOT2, 1]]) {
    const age = wrap(t - ti, D);
    if (age > 0.8) continue;
    const P0 = poseAt(ti);
    const bx0 = P0.x, by0 = P0.y - 6;
    const rad = 2.6 + age * 13;
    const al = clamp((1 - age / 0.8)) * 0.6;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      p.dot(bx0 + Math.cos(a) * rad, by0 + Math.sin(a) * rad * 0.82 - age * 3, C[7], al * (0.6 + 0.4 * Math.sin(a * 2 + k)));
    }
    p.glow(bx0, by0, 8 + age * 6, C[5], 0.14 * al);
  }

  p.glow(hcx, hcy + 2, 34, C[5], 0.07);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 8), G = fit(o.glow, 4);
  const P = poseAt(t);
  drawOwl(p, C, G, t, o, P);
}
