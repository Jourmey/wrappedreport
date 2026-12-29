import { fit, seg, lerp, rng, cycle, sparkle, TAU } from "../../core/index.js";
import { Grid, shift, shadow } from "./_lib.js";

export const meta = {
  name: "Penguin",
  desc: "A little penguin waddles in place on webbed feet, glances about and puffs cold breath, then hops and flaps its flippers to shake off a flurry of snow.",
  tags: ["critter", "penguin", "bird", "animal", "waddle", "ice", "ground", "loop"],
  size: [88, 88],
  origin: [44, 78],
  duration: 2.6,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#060a14", "#0e1a30", "#16294a", "#223e66", "#365c8c", "#6a94bc", "#c8e0f8"],
    belly: ["#8a9ab0", "#d8e4f0", "#ffffff"],
    beak: ["#7a3a08", "#e88020", "#ffc860"],
    seed: 1,
  },
};

const D = meta.duration, GRID = new Grid(-22, -44, 44, 46);
const T_SHAKE = 1.35, SHAKE_T = 0.5;

function pose(t) {
  const a = (t / D) * TAU, p = a * 2;
  const sq = seg(t, T_SHAKE, T_SHAKE + SHAKE_T), shk = sq > 0 && sq < 1 ? Math.sin(Math.PI * sq) : 0;
  const fp = (t - T_SHAKE) * TAU * 6; // flippers flap through the shake
  return {
    a, p, sq, shk, fp,
    lean: 0.13 * Math.sin(p) * (1 - shk * 0.7) + 0.06 * Math.sin(fp) * shk,
    bx: 2.0 * Math.sin(p) + 1.1 * Math.sin(fp * 2) * shk,
    by: -1.1 * Math.abs(Math.sin(p)) - 4.2 * shk,
    flap: shk * Math.sin(fp),
    blink: shk > 0.35 || (t > 2.3 && t < 2.38),
    look: t < 0.75 ? 0 : t < 1.35 ? 1 : t < 2.2 ? -1 : 0,
  };
}

function penguin(g, C, B, K, Pz) {
  g.clear();
  const { bx, by, lean } = Pz, cs = Math.cos(lean), sn = Math.sin(lean), px = bx, py = -2 + by;
  const loc = (x, y) => { const dx = x - px, dy = y - py; return [dx * cs + dy * sn, -dx * sn + dy * cs + py]; };
  const scr = (u, v) => [px + u * cs - (v - py) * sn, py + u * sn + (v - py) * cs];
  const inBody = (u, v) => (u / 10.8) ** 2 + ((v + 20) / 15.2) ** 2 <= 1;
  const inHead = (u, v) => (u / 8.6) ** 2 + ((v + 33) / 7.8) ** 2 <= 1;
  const inWhite = (u, v) => (u / 7.6) ** 2 + ((v + 16.5) / 12.4) ** 2 <= 1;
  const inFace = (u, v) => ((u - 3.0) / 3.1) ** 2 + ((v + 34.0) / 3.2) ** 2 <= 1 || ((u + 3.0) / 3.1) ** 2 + ((v + 34.0) / 3.2) ** 2 <= 1;
  const inAll = (u, v) => inBody(u, v) || inHead(u, v);
  const beak = (u, v) => {
    const k = (u - 1.2) / 6.4;
    if (k < 0 || k > 1) return -1;
    const cy = -31.2 + k * 0.7, hh = lerp(2.0, 0.25, k);
    if (Math.abs(v - cy) > hh) return -1;
    return v < cy - hh * 0.25 ? 2 : v > cy + hh * 0.45 ? 0 : 1;
  };
  // webbed feet, stepping in turn, tucked up on the hop
  for (const s of [-1, 1]) {
    const ph = Pz.p + (s < 0 ? 0 : Math.PI), lift = Math.max(0, Math.sin(ph)) * 2.4 * (1 - Pz.shk) + Pz.shk * 2.0;
    const fx = s * (4.8 - Pz.shk * 0.8) + Math.cos(ph) * 1.2 * (1 - Pz.shk), fy = -1.3 - lift;
    g.ellipse(fx, fy, 4.1, 1.9, (nx, ny) => (nx < -0.15 && ny < 0 ? K[2] : ny > 0.4 ? K[0] : K[1]));
    g.line(fx + 2.2, fy, fx + 3.4, fy - 0.6, K[2]);
  }
  // body and head, lit from the upper left; white belly with a sliding sheen, white face patch
  const sheen = -3.2 + 2.4 * Math.sin(Pz.a);
  g.shade(-18, -43, 18, 1, (x, y) => {
    const [u, v] = loc(x, y);
    const bk = beak(u, v);
    if (bk >= 0) return K[bk];
    if (!inAll(u, v)) return 0;
    const lit = !inAll(u - 1.6, v - 1.6), shade = !inAll(u + 2.0, v + 1.6);
    if (inWhite(u, v) || (inHead(u, v) && inFace(u, v))) {
      let i = shade ? 0 : lit ? 2 : 1;
      if (!inWhite(u + 2.2, v + 1.6) && !inFace(u, v)) i = 2;
      if (inWhite(u, v) && Math.abs(u - sheen) < 0.8 && v > -24 && v < -12) i = 2;
      return B[i];
    }
    let i = 3;
    if (shade) i = 1;
    else if (!inAll(u + 1.2, v + 1.2)) i = 2;
    if (lit) i = 5;
    else if (!inAll(u - 3.0, v - 3.0)) i = 4;
    return C[i];
  });
  // flippers, out for balance and flapping through the shake
  const fl = Math.abs(Pz.flap);
  for (const s of [-1, 1]) {
    const [sx, sy] = scr(s * 9.6, -24.5);
    const [tx, ty] = scr(s * (14.6 + fl * 2.4), -17.0 - fl * 5.5 + s * lean * 25);
    const [mx, my] = scr(s * (12.8 + fl * 1.2), -20.5 - fl * 2.4 + s * lean * 10);
    g.tube([[sx, sy], [mx, my], [tx, ty]], (u) => lerp(2.9, 0.9, u), (u, v) => (v > 0.55 ? C[1] : u < 0.55 ? C[3] : C[2]));
  }
  // eyes on the white face
  const [e1x, e1y] = scr(-2.9, -34.0), [e2x, e2y] = scr(2.9, -34.0);
  for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
    const X = Math.round(ex) - 1, Y = Math.round(ey) - 1;
    if (Pz.blink) g.line(X, Y + 1, X + 1, Y + 1, C[0]);
    else {
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(X + xx, Y + yy, C[0]);
      g.set(X + (Pz.look < 0 ? 0 : 1), Y + (Pz.look > 0 ? 1 : 0), B[2]);
    }
  }
  g.outline(C[0]);
  return { eye: scr(2.9, -34.0), beak: scr(4.6, -30.6) };
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), B = fit(o.belly, 3), K = fit(o.beak, 3), Pz = pose(t);
  const g = GRID;
  const pos = penguin(g, C, B, K, Pz);
  g.draw(p);
  // cold breath puffed out of the beak
  cycle(t, D, 3, o.seed * 13 + 2, (r) => r.range(1.0, 1.5), (age, L, r, i) => {
    const k = age / L, x = pos.beak[0] + 1.2 + age * 7.2 + Math.sin(age * 3 + i) * 1.2, y = pos.beak[1] - 0.4 - age * 3.0;
    const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.2);
    p.disc(x, y, 1.2 + k * 2.2, B[2], (d) => 0.26 * a * (1 - d * 0.5));
    p.glow(x, y, 7 + k * 4, B[2], 0.15 * a);
  });
  // snowflakes drifting down past it
  cycle(t, D, 6, o.seed * 9 + 1, (r) => r.range(1.3, 2.1), (age, L, r, i) => {
    const k = age / L, x = r.range(-20, 20) + Math.sin(age * 1.9 + i * 1.4) * 2.4, y = -42 + k * r.range(20, 32);
    const a = Math.min(1, k * 5) * Math.min(1, (1 - k) * 2.2), big = r.chance(0.3);
    p.dot(x, y, B[2], a);
    if (big) p.dot(x + 1, y, B[1], a * 0.8), p.dot(x, y + 1, B[1], a * 0.8);
    p.glow(x, y, big ? 8 : 6, B[2], 0.28 * a);
  });
  // snow shaken off in the hop
  if (Pz.sq > 0 && Pz.sq < 1) {
    const age = t - T_SHAKE;
    for (let i = 0; i < 16; i++) {
      const r = rng(o.seed, i, 421), an = r.range(0, TAU), sp = r.range(14, 40), d = 6 + (sp * (1 - Math.exp(-age * 4))) / 4;
      const x = Pz.bx + Math.cos(an) * d * 0.9, y = -24 + Math.sin(an) * d * 1.1 - age * 5;
      const a = Math.min(1, age * 12) * Math.min(1, (1 - Pz.sq) * 2.4), big = i % 3 === 0;
      p.disc(x, y, big ? 1.6 : 1.0, B[2], (dd) => 0.5 * a * (1 - dd * 0.4));
      p.glow(x, y, big ? 8 : 6, B[2], 0.3 * a);
    }
  }
  // ice glints twinkling on the floor
  for (const [gx, gy, ph] of [[-15, -1, 0.3], [13, -2, 1.7]]) {
    const tw = Math.max(0, Math.sin(Pz.a * 2 + ph));
    if (tw > 0.72) sparkle(p, gx, gy, 1 + 1.3 * tw, B[2], C[6], 0.5 * tw);
  }
  // cold light off the snow and a glint in the eye
  p.glow(Pz.bx, -22, 44, C[4], 0.16);
  p.glow(pos.eye[0], pos.eye[1], 7, B[2], 0.28);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), Pz = pose(t), hgt = Pz.shk;
  shadow(p, Pz.bx * 0.6, 0, 12 * (1 - 0.25 * hgt), 2.0, C[0], 0.52 - 0.16 * hgt);
  p.glow(Pz.bx * 0.4, -1, 26, C[4], 0.1);
}
