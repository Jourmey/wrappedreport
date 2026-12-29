(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // vendor/pixelfx/src/core/math.js
  var TAU = Math.PI * 2;
  var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  var lerp = (a, b, t) => a + (b - a) * t;
  var fract = (x) => x - Math.floor(x);
  var wrap = (x, m) => (x % m + m) % m;
  var seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
  var smooth = (e0, e1, x) => {
    const t = seg(x, e0, e1);
    return t * t * (3 - 2 * t);
  };
  var bump = (t, t0, t1) => t <= t0 || t >= t1 ? 0 : Math.sin(Math.PI * seg(t, t0, t1));
  var ease = {
    linear: (t) => t,
    inQuad: (t) => t * t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    inOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
    inCubic: (t) => t * t * t,
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    inQuart: (t) => t * t * t * t,
    outQuart: (t) => 1 - Math.pow(1 - t, 4),
    inExpo: (t) => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
    outExpo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inSine: (t) => 1 - Math.cos(t * Math.PI / 2),
    outSine: (t) => Math.sin(t * Math.PI / 2),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    inBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t,
    outBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    outElastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    outBounce: (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    }
  };
  function hash(...ns) {
    let h = 2654435769;
    for (const n of ns) {
      h = Math.imul(h ^ (n | 0), 2246822507);
      h ^= h >>> 13;
      h = Math.imul(h, 3266489909);
      h ^= h >>> 16;
    }
    return h >>> 0;
  }
  var rand = (...ns) => hash(...ns) / 4294967296;
  var Rng = class {
    constructor(seed = 1) {
      this.s = seed >>> 0 || 1;
    }
    next() {
      let t = this.s = this.s + 1831565813 >>> 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(a, b) {
      return a + (b - a) * this.next();
    }
    int(a, b) {
      return Math.floor(this.range(a, b + 1));
    }
    chance(p) {
      return this.next() < p;
    }
    sign() {
      return this.next() < 0.5 ? -1 : 1;
    }
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    }
    /** Roughly normal, mean 0, sd 1. */
    gauss() {
      return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
    }
  };
  var rng = (...ns) => new Rng(hash(...ns));
  function noise(x, seed = 0) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1;
  }
  function noise2(x, y, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = rand(ix, iy, seed), b = rand(ix + 1, iy, seed), c = rand(ix, iy + 1, seed), d = rand(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }
  function tileNoise(x, y, px = 0, py = 0, seed = 0) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
    const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
    const a = rand(x0, y0, seed), b = rand(x1, y0, seed), c = rand(x0, y1, seed), d = rand(x1, y1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
  }
  function loopNoise(phase, radius2 = 1, seed = 0) {
    const a = phase * TAU;
    return noise2(Math.cos(a) * radius2 + 50, Math.sin(a) * radius2 + 50, seed);
  }

  // vendor/pixelfx/src/core/color.js
  var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
  var red = (c) => c & 255;
  var green = (c) => c >>> 8 & 255;
  var blue = (c) => c >>> 16 & 255;
  function hex(h) {
    if (typeof h === "number") return h;
    let s = h.replace("#", "");
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const v = parseInt(s.slice(0, 6), 16);
    return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
  }
  var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
  function mix(a, b, t) {
    t = clamp(t);
    return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
  }
  var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
  var luma = (c) => (0.299 * red(c) + 0.587 * green(c) + 0.114 * blue(c)) / 255;
  var ramp = (list) => list.map(hex);
  function fit(r, n) {
    r = r.map(hex);
    if (r.length === n) return r;
    return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
  }
  var PAL = {
    fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
    ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
    lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
    smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
    dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
    ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
    water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
    electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
    volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
    poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
    holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
    heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
    arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
    shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
    blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
    earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
    stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
    gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
    leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
    wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
    metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
    bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
    neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
    cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
    matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
    candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
    night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
  };
  var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
  var WHITE = hex("#ffffff");
  var BLACK = hex("#000000");
  var INK = hex("#0b0a10");
  var PATCH = hex("#f53cd1");

  // vendor/pixelfx/src/core/particles.js
  function fly(x, y, vx, vy, t, g = 0, drag = 0) {
    if (drag <= 0) return [x + vx * t, y + vy * t + 0.5 * g * t * t];
    const f = (1 - Math.exp(-drag * t)) / drag, vt = g / drag;
    return [x + vx * f, y + vt * t + (vy - vt) * f];
  }
  function cycle(t, period, count, seed, life, fn) {
    for (let i = 0; i < count; i++) {
      const g = rng(seed, i, 911);
      const born = g.next() * period;
      const L = typeof life === "function" ? life(g) : life;
      let age = ((t - born) % period + period) % period;
      for (; age < L; age += period) fn(age, L, rng(seed, i), i);
    }
  }

  // vendor/pixelfx/src/core/shapes.js
  function bolt(r, x0, y0, x1, y1, { jag = 0.22, depth = 5 } = {}) {
    let pts = [[x0, y0], [x1, y1]];
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
        const off = (r.next() * 2 - 1) * jag * L;
        next.push([(ax + bx) / 2 + -dy / (L || 1) * off, (ay + by) / 2 + dx / (L || 1) * off], pts[i]);
      }
      pts = next;
    }
    return pts;
  }
  function forks(r, path, { count = 3, len: len2 = 20, jag = 0.3, spread = 0.9 } = {}) {
    const out = [];
    for (let k = 0; k < count; k++) {
      const i = 1 + Math.floor(r.next() * (path.length - 2)), [x, y] = path[i], [px, py] = path[i - 1];
      const a = Math.atan2(y - py, x - px) + (r.next() < 0.5 ? -1 : 1) * spread * (0.4 + 0.6 * r.next());
      const l = len2 * (0.4 + 0.6 * r.next());
      out.push(bolt(r, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, { jag, depth: 3 }));
    }
    return out;
  }
  function star(cx, cy, r0, r1, n = 5, rot = -Math.PI / 2) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  // vendor/pixelfx/src/core/sim.js
  var GRAVITY = 950;
  var CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
  var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
  var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
  var rampAt = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
  var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
  var PF = { SMOKES: 1, BIG: 2, BACK: 4 };
  var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
  var Particles = class {
    constructor(opts = {}) {
      this.R = opts.rng ?? new Rng(opts.seed ?? 1);
      this.list = [];
      this.t = 0;
      this.ground = opts.ground ?? (() => Infinity);
      this.sparks = (opts.sparks ?? HOT).map(hex);
      this.haze = opts.haze === void 0 ? null : hex(opts.haze);
      this.onLand = opts.onLand ?? null;
    }
    /** delay: seconds before it appears; flag: PF bits. col 0 lets FIRE and SMOKE use their own ramps. */
    spawn(k, x, y, vx, vy, life, col = WHITE, size = 1, delay = 0, flag = 0) {
      this.list.push({ k, x, y, vx, vy, life, max: life, col: col ? hex(col) : 0, size, seed: this.R.next() * 100, delay, flag });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      this.t += dt;
      const R5 = this.R, t = this.t;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p = this.list[i];
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        if ((p.life -= dt) <= 0) {
          if (p.k === P.FIRE && p.flag & PF.SMOKES) {
            const big = p.flag & PF.BIG;
            this.spawn(P.SMOKE, p.x, p.y, p.vx * 0.6, p.vy * 0.6 - 6, big ? R5.range(1.3, 2.3) : R5.range(0.8, 1.4), 0, p.size * (big ? 0.85 : 0.7), 0, big ? PF.BIG : 0);
          }
          this.list.splice(i, 1);
          continue;
        }
        switch (p.k) {
          case P.FIRE:
            p.vy -= 95 * dt;
            p.vx += Math.sin(t * 17 + p.seed) * 30 * dt;
            p.vx -= p.vx * 5 * dt;
            p.vy -= p.vy * 3.2 * dt;
            break;
          case P.GRIT: {
            p.vy += GRAVITY * dt;
            p.vx -= p.vx * 0.8 * dt;
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) {
              p.y = g - 0.25;
              if (p.vy > 130 && R5.chance(0.4)) p.vy = -p.vy * 0.25, p.vx = p.vx * 0.5 + R5.range(-10, 10);
              else p.vx = p.vy = 0, p.life = Math.min(p.life, 0.5);
            } else p.y = ny;
            continue;
          }
          case P.BRAND: {
            p.vy += GRAVITY * 0.8 * dt;
            p.vx -= p.vx * 0.9 * dt;
            if (R5.chance(0.9 * Math.min(1, dt * 60))) this.spawn(P.FIRE, p.x, p.y, p.vx * 0.1 + R5.range(-7, 7), p.vy * 0.1 - 10, R5.range(0.16, 0.32), 0, R5.range(0.9, 1.7) * (0.5 + p.life / p.max * 0.6), 0, R5.chance(0.4) ? PF.SMOKES : 0);
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) {
              this.onLand?.(p.x, g);
              this.list.splice(i, 1);
            } else p.y = ny;
            continue;
          }
          case P.SPARK: {
            p.vy += GRAVITY * 0.45 * dt;
            p.vx -= p.vx * 2.2 * dt;
            p.vy -= p.vy * 2.2 * dt;
            const g = this.ground(p.x), ny = p.y + p.vy * dt;
            p.x += p.vx * dt;
            if (p.vy > 0 && p.y <= g && ny >= g) p.vy = -p.vy * 0.45, p.vx *= 0.7, p.y = g - 0.25;
            else p.y = ny;
            continue;
          }
          case P.STREAK:
            p.vx += p.vx * 3 * dt, p.vy += p.vy * 3 * dt;
            break;
          case P.FLAKE:
            p.vx -= p.vx * 2.2 * dt;
            p.vy -= p.vy * 2.2 * dt - 35 * dt;
            p.x += Math.sin(this.t * 2.5 + p.seed) * 7 * dt;
            break;
          case P.EMBER:
            p.vy += (-30 + Math.sin(t * 3 + p.seed) * 20) * dt;
            p.vx += Math.cos(t * 2.3 + p.seed) * 45 * dt;
            p.vx -= p.vx * 1.6 * dt;
            p.vy -= p.vy * 1.6 * dt;
            break;
          case P.SMOKE: {
            const big = p.flag & PF.BIG;
            p.vy -= (big ? 23 : 16) * dt;
            p.vx += Math.sin(t * 1.3 + p.seed) * 8 * dt;
            p.vx -= p.vx * 1.6 * dt;
            p.vy -= p.vy * 1.2 * dt;
            break;
          }
          case P.MOTE:
            p.vx -= p.vx * 0.6 * dt;
            p.vy -= p.vy * 0.6 * dt;
            break;
          default: {
            const drag = SOFT.has(p.k) ? 4 : 1.6;
            p.vx -= p.vx * drag * dt;
            p.vy -= p.vy * drag * dt + 5 * dt;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    draw(p, layer) {
      for (const q of this.list) {
        if (q.delay > 0) continue;
        if (layer && (SOFT.has(q.k) || q.flag & PF.BACK ? "back" : "front") !== layer) continue;
        const k = q.life / q.max, x = q.x, y = q.y, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp;
        switch (q.k) {
          case P.SPARK: {
            const S = this.sparks, head2 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
            p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head2 : S[S.length - 1]);
            p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head2);
            p.glow(x, y, 3, head2, 0.45 * k);
            break;
          }
          case P.MOTE: {
            const len2 = Math.min(16, 0.5 + sp * 0.026) * q.size, a = k < 0.35 ? k / 0.35 : 1;
            p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(q.col, 0.55), a);
            p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, q.col, a);
            p.glow(x, y, 2.5 + q.size, q.col, 0.4 * k);
            break;
          }
          case P.STREAK: {
            const L = clamp(sp / 30, 1, 7);
            for (let d = L; d >= 0; d -= 0.5) p.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? q.col : scale(q.col, 0.6), d < L * 0.5 ? 1 : 1.2 - d / L);
            p.glow(x, y, 4, q.col, 0.4);
            break;
          }
          case P.FLAKE: {
            const a = Math.min(1, k * 3);
            p.dot(x, y, q.col, a);
            if (q.size > 1.3) for (const [dx, dy] of CROSS) p.dot(x + dx, y + dy, scale(q.col, 0.8), a * 0.8);
            break;
          }
          case P.VAPOUR: {
            const r = q.size * (0.6 + (1 - k) * 0.9);
            p.disc(x, y, r, q.col, Math.pow(k, 1.3) * 0.45);
            if (this.haze) p.glow(x, y, r * 1.8, this.haze, 0.16 * k);
            break;
          }
          case P.DUST:
            p.disc(x, y, q.size * (0.6 + (1 - k) * 0.9), q.col, Math.pow(k, 1.3) * 0.7);
            break;
          case P.SMOKE: {
            const age = 1 - k, big = q.flag & PF.BIG;
            const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
            const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58);
            const c = q.col ? mix(q.col, rampAt(SMOKE_RAMP, age), age) : rampAt(SMOKE_RAMP, age * 1.05);
            p.disc(x, y, r, c, a * 0.45);
            p.disc(x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
            if (age < 0.5) p.disc(x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
            break;
          }
          case P.FIRE: {
            const age = 1 - k, heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), F = FIRE_RAMP, n = F.length;
            const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
            const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
            if (idx >= n - 2) p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
            else {
              p.circle(x, y, r, F[Math.min(n - 1, idx + 2)]);
              p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
              if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
              if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, F[Math.max(0, idx - 1)]);
              if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
            }
            break;
          }
          case P.BRAND:
            p.circle(x, y, 1.6, HOT[3]);
            p.px(x, y, Math.sin(this.t * 40 + q.seed) > 0 ? HOT[0] : HOT[1]);
            p.px(x + 1, y, HOT[1]);
            p.glow(x, y, 7, HOT[2], 0.45);
            break;
          case P.GRIT:
            if (k > 0.25 || k * 4 > 0.5) {
              p.px(x, y, q.col);
              if (q.size >= 2) p.px(x + 1, y, q.col), p.px(x, y + 1, scale(q.col, 0.8)), p.px(x + 1, y + 1, scale(q.col, 0.7));
            }
            break;
          case P.EMBER: {
            const c = k > 0.6 ? this.sparks[0] : k > 0.3 ? this.sparks[1] : this.sparks[2];
            if (k < 0.25 && Math.sin(this.t * 40 + q.seed) < 0) break;
            p.px(x, y, c);
            if (q.size > 1.5) p.px(x, y + 1, this.sparks[this.sparks.length - 1]);
            p.glow(x, y, 3 + q.size, c, 0.35 * k);
            break;
          }
          default: {
            const tw = 0.6 + 0.4 * Math.sin(this.t * (8 + q.seed % 5) + q.seed);
            if (q.size < 1) {
              if (tw * k > 0.25) p.px(x, y, tw > 0.8 ? WHITE : q.col);
              p.glow(x, y, 3, q.col, 0.4 * k * tw);
              break;
            }
            sparkle(p, x, y, q.size * tw * Math.min(1, k * 3), q.col, scale(q.col, 0.75), 0.5 * k * tw);
          }
        }
      }
    }
  };
  var Blazes = class {
    constructor(ps) {
      this.ps = ps;
      this.list = [];
    }
    add(x, y, life, power) {
      this.list.push({ x, y, life, max: life, acc: this.ps.R.next(), power });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      const ps = this.ps, R5 = ps.R;
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        const k = b.life / b.max, intensity = b.power * (k > 0.7 ? 1 : 0.35 + k / 0.7 * 0.65);
        for (b.acc += dt * (6 + 16 * intensity); b.acc > 1; b.acc--) {
          const s = R5.range(1.2, 2.8) * intensity;
          ps.spawn(P.FIRE, b.x + R5.range(-1.5, 1.5), b.y - s * 0.6, R5.range(-6, 6), R5.range(-30, -12), R5.range(0.28, 0.6), 0, s, 0, PF.BACK | (R5.chance(0.3) ? PF.SMOKES : 0));
          if (R5.chance(0.06)) ps.spawn(P.EMBER, b.x, b.y - 1.5, R5.range(-15, 15), R5.range(-45, -15), R5.range(0.6, 1.4), HOT[2], 1, 0, PF.BACK);
        }
      }
    }
    drawBack(p) {
      for (const b of this.list) {
        const k = b.life / b.max;
        p.px(b.x, b.y, k > 0.4 ? Math.sin(b.life * 31 + b.x) > 0 ? HOT[1] : HOT[2] : HOT[3]);
        p.glow(b.x, b.y, 6 + 5 * k * b.power, HOT[2], 0.3 * k * b.power);
      }
    }
  };
  var B = { SHARD: 0, CHUNK: 1, DRIP: 2 };
  var Bits = class {
    constructor(opts = {}) {
      this.list = [];
      this.ground = opts.ground ?? (() => Infinity);
    }
    add(b) {
      const life = b.life ?? 1;
      this.list.push({ kind: B.SHARD, vx: 0, vy: 0, a: 0, va: 0, s: 1, c: WHITE, g: 1, drag: 0, bounce: 0, rest: false, ...b, life, max: life });
    }
    get count() {
      return this.list.length;
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const b = this.list[i];
        if ((b.life -= dt) <= 0) {
          this.list.splice(i, 1);
          continue;
        }
        if (b.rest) continue;
        b.vy += GRAVITY * b.g * dt;
        b.vx -= b.vx * b.drag * dt;
        b.vy -= b.vy * b.drag * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        const floor2 = this.ground(b.x), sp = b.vy;
        if (b.g <= 0 || b.y < floor2 || sp <= 0) continue;
        b.y = floor2 - 0.01;
        if (b.kind === B.DRIP) b.life = 0;
        else if (b.bounce > 0 && sp > 70) b.vy = -sp * b.bounce, b.vx *= 0.7, b.va *= 0.6;
        else b.rest = true, b.vx = b.vy = 0;
      }
    }
    draw(p) {
      for (const b of this.list) {
        const a = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a);
        if (b.kind === B.SHARD) {
          for (let d = -b.s / 2; d <= b.s / 2; d += 0.5) p.dot(b.x + ca * d, b.y + sa * d, d > b.s / 2 - 0.6 ? WHITE : hex(b.c), a);
        } else if (b.kind === B.DRIP) {
          p.dot(b.x, b.y, hex(b.c), a);
          p.dot(b.x, b.y - 1, hex(b.c), a * 0.5);
        } else {
          const R5 = (b.ramp ?? ["#1c2030", "#3a4a66", "#6e86a8", "#a8c0dc", "#e8f2ff"]).map(hex), n = R5.length;
          const x = Math.round(b.x), y = Math.round(b.y), r = Math.ceil(b.s) + 1;
          for (let py = -r; py <= r; py++)
            for (let px = -r; px <= r; px++) {
              const u = (px + 0.5) * ca + (py + 0.5) * sa, v = -(px + 0.5) * sa + (py + 0.5) * ca;
              const d = Math.abs(u) / b.s + Math.abs(v) / (b.s * 0.62);
              if (d > 1.3) continue;
              p.dot(x + px, y + py, d > 1 ? R5[0] : v < 0 ? u < 0 ? R5[n - 1] : R5[n - 2] : u < 0 ? R5[n - 3] : R5[Math.max(1, n - 4)], a);
            }
        }
      }
    }
  };
  var Lights = class {
    constructor() {
      this.list = [];
    }
    add(x, y, r, color, k, life) {
      this.list.push({ x, y, r, color: hex(color), k, life, max: life });
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
    }
    draw(p) {
      for (const l of this.list) {
        const k = l.life / l.max;
        p.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
      }
    }
  };
  function sparkle(p, x, y, arm, c, tip = c, k = 0.6) {
    const n = Math.round(arm);
    if (n < 1) return;
    const X = Math.floor(x), Y = Math.floor(y);
    for (let d = 1; d <= n; d++) {
      const cc = d > n * 0.6 ? tip : c;
      for (const [dx, dy] of CROSS) p.px(X + dx * d, Y + dy * d, cc);
    }
    if (n >= 3) for (const [dx, dy] of DIAG) p.px(X + dx, Y + dy, c);
    if (n >= 6) for (const [dx, dy] of DIAG) p.px(X + dx * 2, Y + dy * 2, tip);
    p.px(X, Y, WHITE);
    p.glow(x, y, 4 + n * 2, c, k);
  }
  function flare(p, x, y, L, k, ramp2) {
    if (L < 1) return;
    const R5 = ramp2.map(hex), n = R5.length;
    for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4, len2 = i % 4 === 0 ? L : i % 2 === 0 ? L * 0.6 : L * 0.3, ca = Math.cos(an), sa = Math.sin(an);
      for (let d = 0; d <= len2; d += 0.5) {
        const u = d / len2;
        p.dot(x + ca * d, y + sa * d, u < 0.35 ? WHITE : u < 0.7 ? R5[n - 2] : R5[n - 3], u < 0.6 ? 1 : k * 1.5 * (1 - u) + 0.2);
      }
    }
  }
  function band(p, cx, cy, r, sy, th, k, ramp2, keep2 = () => true, hot = false) {
    if (r <= 0 || k <= 0) return;
    const R5 = ramp2.map(hex), n = R5.length;
    for (let j = 0, m = Math.ceil(r * TAU * 1.2); j < m; j++) {
      const ang = j / m * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
      if (!keep2(ang)) continue;
      for (let o = th; o >= 0; o -= 0.5) {
        const u = o / th, c = u < 0.15 ? hot ? WHITE : R5[n - 1] : u < 0.4 ? R5[n - 2] : u < 0.7 ? R5[n - 3] : R5[n - 4];
        p.dot(cx + ca * (r - o), cy + sa * (r - o) * sy, c, k * (u < 0.4 ? 1.2 : 1.15 - u));
      }
    }
  }
  function crystal(p, x, base, h, w, lean, ramp2, opts = {}) {
    if (h < 1.5) return;
    const R5 = ramp2.map(hex), n = R5.length, C = (i) => R5[Math.max(0, n - 1 - i)];
    const a = opts.a ?? 1, top = base - h, ridge0 = x - w * 0.14, glint2 = opts.glint ?? -1;
    const inside2 = (px, py) => {
      const u = (base - (py + 0.5)) / h;
      return u >= 0 && u <= 1 && Math.abs(px + 0.5 - (x + lean * u)) <= w / 2 * (1 - u) + 0.35;
    };
    for (let py = Math.floor(top) - 1; py < Math.ceil(base); py++)
      for (let px = Math.floor(x - w / 2 - Math.abs(lean) - 2); px <= Math.ceil(x + w / 2 + Math.abs(lean) + 2); px++) {
        if (!inside2(px, py)) {
          if (inside2(px - 1, py) || inside2(px + 1, py) || inside2(px, py + 1) || inside2(px, py - 1) && py < base - 1) p.dot(px, py, R5[0], a);
          continue;
        }
        if (opts.white) {
          p.dot(px, py, WHITE, a);
          continue;
        }
        const u = (base - (py + 0.5)) / h, rx = ridge0 + (x + lean - ridge0) * u, c = x + lean * u, hw = w / 2 * (1 - u) + 0.35, fx = px + 0.5;
        let col = u > 0.9 ? WHITE : Math.abs(fx - rx) < 0.55 ? C(1) : fx < rx ? fx - (c - hw) < 1 ? C(1) : (fx - (c - hw)) / Math.max(1, rx - (c - hw)) > 0.55 ? C(2) : C(3) : c + hw - fx < 1.2 ? C(Math.min(n - 2, 6)) : (fx - rx) / Math.max(1, c + hw - rx) > 0.5 ? C(5) : C(4);
        if (glint2 >= 0 && fx <= rx + 0.6) {
          const g = Math.abs(u - glint2);
          if (g < 0.05) col = WHITE;
          else if (g < 0.1) col = C(1);
        }
        p.dot(px, py, col, a);
      }
  }

  // vendor/pixelfx/src/core/font.js
  var MINI = {
    A: ".#.|#.#|###|#.#|#.#",
    B: "##.|#.#|##.|#.#|##.",
    C: ".##|#..|#..|#..|.##",
    D: "##.|#.#|#.#|#.#|##.",
    E: "###|#..|##.|#..|###",
    F: "###|#..|##.|#..|#..",
    G: ".##|#..|#.#|#.#|.##",
    H: "#.#|#.#|###|#.#|#.#",
    I: "###|.#.|.#.|.#.|###",
    J: "..#|..#|..#|#.#|.#.",
    K: "#.#|#.#|##.|#.#|#.#",
    L: "#..|#..|#..|#..|###",
    M: "#.#|###|###|#.#|#.#",
    N: "##.|#.#|#.#|#.#|#.#",
    O: ".#.|#.#|#.#|#.#|.#.",
    P: "##.|#.#|##.|#..|#..",
    Q: ".#.|#.#|#.#|##.|.##",
    R: "##.|#.#|##.|#.#|#.#",
    S: ".##|#..|.#.|..#|##.",
    T: "###|.#.|.#.|.#.|.#.",
    U: "#.#|#.#|#.#|#.#|###",
    V: "#.#|#.#|#.#|#.#|.#.",
    W: "#.#|#.#|###|###|#.#",
    X: "#.#|#.#|.#.|#.#|#.#",
    Y: "#.#|#.#|.#.|.#.|.#.",
    Z: "###|..#|.#.|#..|###",
    0: "###|#.#|#.#|#.#|###",
    1: ".#.|##.|.#.|.#.|###",
    2: "##.|..#|.#.|#..|###",
    3: "##.|..#|.#.|..#|##.",
    4: "#.#|#.#|###|..#|..#",
    5: "###|#..|##.|..#|##.",
    6: ".##|#..|###|#.#|###",
    7: "###|..#|.#.|.#.|.#.",
    8: "###|#.#|###|#.#|###",
    9: "###|#.#|###|..#|##.",
    "+": "...|.#.|###|.#.|...",
    "-": "...|...|###|...|...",
    "!": "#|#|#|.|#",
    "?": "##.|..#|.#.|...|.#.",
    ".": ".|.|.|.|#",
    ",": "..|..|..|.#|#.",
    ":": ".|#|.|#|.",
    "/": "..#|..#|.#.|#..|#..",
    "%": "#.#|..#|.#.|#..|#.#",
    x: "...|#.#|.#.|#.#|...",
    "*": "#.#|.#.|#.#|...|...",
    "'": "#|#|.|.|.",
    "(": ".#|#.|#.|#.|.#",
    ")": "#.|.#|.#|.#|#.",
    "<": "..#|.#.|#..|.#.|..#",
    ">": "#..|.#.|..#|.#.|#..",
    "=": "...|###|...|###|...",
    _: "...|...|...|...|###",
    "#": "#.#|###|#.#|###|#.#"
  };
  var BIG = {
    A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
    B: "####.|#...#|#...#|####.|#...#|#...#|####.",
    C: ".###.|#...#|#....|#....|#....|#...#|.###.",
    D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
    E: "#####|#....|#....|####.|#....|#....|#####",
    F: "#####|#....|#....|####.|#....|#....|#....",
    G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
    H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
    I: "###|.#.|.#.|.#.|.#.|.#.|###",
    J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
    K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
    L: "#....|#....|#....|#....|#....|#....|#####",
    M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
    N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
    O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
    P: "####.|#...#|#...#|####.|#....|#....|#....",
    Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
    R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
    S: ".####|#....|#....|.###.|....#|....#|####.",
    T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
    U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
    V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
    W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
    X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
    Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
    Z: "#####|....#|...#.|..#..|.#...|#....|#####",
    0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
    1: ".#.|##.|.#.|.#.|.#.|.#.|###",
    2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
    3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
    4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
    5: "#####|#....|####.|....#|....#|#...#|.###.",
    6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
    7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
    8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
    9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
    "!": "#|#|#|#|#|.|#",
    "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
    "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
    "-": "....|....|....|####|....|....|....",
    ".": ".|.|.|.|.|.|#",
    ",": "..|..|..|..|..|.#|#.",
    ":": ".|.|#|.|.|#|.",
    "/": "....#|....#|...#.|..#..|.#...|#....|#....",
    "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
    x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
    "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
    "'": "#|#|.|.|.|.|.",
    "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
    ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
    "=": "....|....|####|....|####|....|....",
    "(": "..#|.#.|#..|#..|#..|.#.|..#",
    ")": "#..|.#.|..#|..#|..#|.#.|#..",
    "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
  };
  function build(table, h) {
    const out = {};
    for (const [ch, src] of Object.entries(table)) {
      const rows2 = src.split("|");
      out[ch] = { w: rows2[0].length, rows: rows2.map((r) => [...r].map((c) => c === "#")) };
      if (rows2.length !== h) throw new Error(`glyph ${ch} has ${rows2.length} rows, expected ${h}`);
    }
    return out;
  }
  var FONTS = {
    mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
    big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
  };
  function textWidth(str, font = "mini") {
    const F = FONTS[font];
    let w = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      w += (g ? g.w : F.space) + F.gap;
    }
    return Math.max(0, w - F.gap);
  }
  function rasterText(str, font, plot2) {
    const F = FONTS[font];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
      if (!g) {
        x += F.space + F.gap;
        continue;
      }
      for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
      x += g.w + F.gap;
    }
  }

  // vendor/pixelfx/src/core/painter.js
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var OUT = { c: 0, a: 1, l: 0, k: 0 };
  var sprites = /* @__PURE__ */ new WeakMap();
  var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
  var Painter = class {
    constructor(frame2) {
      this.frame = frame2;
      this.reset();
    }
    /** Re-read the frame and clear placement, fade and light strength. */
    reset() {
      const f = this.frame;
      this.w = f.w;
      this.h = f.h;
      this.ox = f.ox | 0;
      this.oy = f.oy | 0;
      this.C = f.color;
      this.L = f.light;
      this.tx = 0;
      this.ty = 0;
      this.fx = 1;
      this.cs = 1;
      this.sn = 0;
      this.fade = 1;
      this.lightK = 1;
      this.layer = "front";
      return this;
    }
    /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
    place(x, y, flip = false, angle = 0) {
      this.tx = x;
      this.ty = y;
      this.fx = flip ? -1 : 1;
      this.cs = Math.cos(angle);
      this.sn = Math.sin(angle);
      return this;
    }
    // ---- transforms: local (effect) space <-> screen (frame) space
    toX(x, y) {
      return this.tx + x * this.fx * this.cs - y * this.sn;
    }
    toY(x, y) {
      return this.ty + x * this.fx * this.sn + y * this.cs;
    }
    fromX(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return (dx * this.cs + dy * this.sn) * this.fx;
    }
    fromY(sx, sy) {
      const dx = sx - this.tx, dy = sy - this.ty;
      return -dx * this.sn + dy * this.cs;
    }
    // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
    cellX(x, y) {
      return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    cellY(x, y) {
      return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
    }
    // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
    put(sx, sy, c, a = 1) {
      if (!c) return;
      a *= this.fade;
      if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.C[y * this.w + x] = c;
    }
    add(sx, sy, c, k = 1) {
      k *= this.fade * this.lightK;
      if (k <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.L[i];
      const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
      const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
      const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
      this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    }
    /**
     * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
     * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
     */
    blendPx(sx, sy, c, a) {
      a *= this.fade;
      if (!c || a <= 4e-3) return;
      const x = sx - this.ox, y = sy - this.oy;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
      const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
      this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    }
    /** Translucent pixel at a local point. */
    blend(x, y, c, a) {
      this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
    disc(cx, cy, r, c, a) {
      if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
      });
    }
    /** Read back the color under a local point (0 if empty). */
    get(x, y) {
      const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
      return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
    }
    // ---- pixels
    /** One opaque pixel. */
    px(x, y, c) {
      this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
    }
    /** One pixel at alpha a (0..1), faded by ordered dither. */
    dot(x, y, c, a = 1) {
      if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
    }
    /** Add light to one pixel. */
    light(x, y, c, k = 1) {
      this.add(this.cellX(x, y), this.cellY(x, y), c, k);
    }
    /**
     * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
     * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
     */
    each(x0, y0, x1, y1, fn) {
      let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
      for (let k = 0; k < 4; k++) {
        const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
        if (sx < ax) ax = sx;
        if (sx > bx) bx = sx;
        if (sy < ay) ay = sy;
        if (sy > by) by = sy;
      }
      const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
      const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
      for (let sy = sy0; sy <= sy1; sy++)
        for (let sx = sx0; sx <= sx1; sx++) {
          const cx = sx + 0.5, cy = sy + 0.5;
          fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
        }
    }
    /**
     * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
     * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
     */
    shade(x0, y0, x1, y1, fn) {
      const o = OUT;
      this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
        o.c = 0;
        o.a = 1;
        o.l = 0;
        o.k = 0;
        const c = fn(lx, ly, o) || o.c;
        if (c) this.put(sx, sy, c, o.a);
        if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
      });
    }
    // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
    /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
    line(x0, y0, x1, y1, c, a = 1) {
      let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
      const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
      const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
      const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
      let err = dx + dy, i = 0;
      for (; ; ) {
        const u = i++ / n;
        this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
        if (sx === ex && sy === ey) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          sx += stepx;
        }
        if (e2 <= dx) {
          err += dx;
          sy += stepy;
        }
      }
    }
    /** Lines through a list of points [[x, y], ...]. */
    polyline(pts, c, a = 1) {
      for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
    }
    /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
    beam(x0, y0, x1, y1, width, c, a = 1) {
      const r = width / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
      this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
        const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u - x, py = y0 + dy * u - y;
        const d2 = px * px + py * py;
        if (d2 > r * r) return;
        const v = Math.sqrt(d2) / r;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
    circle(cx, cy, r, c, a = 1) {
      if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r) return;
        const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
        if (d2 > 1) return;
        const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
        o.c = call(c, d, ang);
        o.a = call(a, d, ang);
      });
    }
    /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
    ring(cx, cy, r, w, c, a = 1) {
      const r0 = Math.max(0, r - w);
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
        if (d2 > r * r || d2 < r0 * r0) return;
        const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
        o.c = call(c, v, ang);
        o.a = call(a, v, ang);
      });
    }
    /**
     * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
     * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
     * for a crescent that tapers at both ends.
     */
    arc(cx, cy, r, w, a0, a1, c, a = 1) {
      const span = a1 - a0, wf = typeof w === "function";
      this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        if (d > r) return;
        let ang = Math.atan2(dy, dx) - a0;
        ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
        if (ang > span) return;
        const u = ang / span, ww = wf ? w(u) : w;
        if (ww <= 0 || d < r - ww) return;
        const v = (d - (r - ww)) / ww;
        o.c = call(c, u, v);
        o.a = call(a, u, v);
      });
    }
    /** Filled rectangle. */
    rect(x, y, w, h, c, a = 1) {
      if (this.sn === 0) {
        const X0 = Math.round(x), Y02 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
        for (let yy = Y02; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
        return;
      }
      this.shade(x, y, x + w, y + h, (lx, ly, o) => {
        if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
        o.c = c;
        o.a = a;
      });
    }
    /** Filled polygon from points [[x, y], ...] (even-odd rule). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside2 = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
        }
        if (!inside2) return;
        o.c = call(c, x, y);
        o.a = call(a, x, y);
      });
    }
    tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
      this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
    }
    // ---- light
    /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
    glow(x, y, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y);
      const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
      for (let sy = y0; sy <= y1; sy++) {
        const dy = (sy + 0.5 - cy) / r;
        for (let sx = x0; sx <= x1; sx++) {
          const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
          if (d >= 1) continue;
          const f = 1 - Math.sqrt(d);
          this.add(sx, sy, c, f * f * k);
        }
      }
    }
    /** Glow around a segment (a soft beam of light). */
    glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
      const X0 = Math.floor(Math.min(ax, bx) - r), X1 = Math.ceil(Math.max(ax, bx) + r);
      const Y02 = Math.floor(Math.min(ay, by) - r), Y1 = Math.ceil(Math.max(ay, by) + r);
      for (let sy = Y02; sy <= Y1; sy++)
        for (let sx = X0; sx <= X1; sx++) {
          const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L2);
          const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
    glowRing(x, y, R5, r, c, k = 0.5) {
      if (r < 1 || k <= 4e-3) return;
      const cx = this.toX(x, y), cy = this.toY(x, y), E = R5 + r;
      for (let sy = Math.floor(cy - E); sy <= Math.ceil(cy + E); sy++)
        for (let sx = Math.floor(cx - E); sx <= Math.ceil(cx + E); sx++) {
          const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R5) / r;
          if (d >= 1) continue;
          const f = 1 - d;
          this.add(sx, sy, c, f * f * k);
        }
    }
    // ---- sprites, text, masks
    /**
     * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
     * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
     * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
     */
    sprite(rows2, pal, x, y, opts = {}) {
      let s = sprites.get(rows2);
      if (!s) sprites.set(rows2, s = rows2.map((r) => [...r]));
      const k = opts.scale ?? 1, a = opts.a ?? 1, W4 = s[0]?.length ?? 0, cache = {};
      for (let r = 0; r < s.length; r++)
        for (let q = 0; q < s[r].length; q++) {
          const ch = s[r][q];
          if (ch === "." || ch === " ") continue;
          let c = opts.tint;
          if (c === void 0) {
            c = cache[ch];
            if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
          }
          if (!c) continue;
          const col = opts.flip ? W4 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
          if (k === 1) this.dot(x + col, y + row, c, a);
          else this.rect(x + col * k, y + row * k, k, k, c, a);
        }
    }
    /**
     * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
     * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
     */
    text(str, x, y, c, opts = {}) {
      const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
      const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
      const ol = opts.outline, sh = opts.shadow;
      if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
      if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
      rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
    }
    /** Size of text in pixels: [w, h]. */
    measure(str, opts = {}) {
      const k = opts.scale ?? 1;
      return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
    }
    /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
    mask(m, x, y, c, a = 1) {
      for (let my = 0; my < m.h; my++)
        for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
    /** The 1 px outline just outside a mask. */
    outline(m, x, y, c, a = 1) {
      const at7 = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
      for (let my = -1; my <= m.h; my++)
        for (let mx = -1; mx <= m.w; mx++)
          if (!at7(mx, my) && (at7(mx - 1, my) || at7(mx + 1, my) || at7(mx, my - 1) || at7(mx, my + 1)))
            this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
    }
  };

  // vendor/pixelfx/src/core/actor.js
  var HERO = [
    "....kkkkk...",
    "..kkhhhhhk..",
    ".khhhhhhhhk.",
    ".khhhhhhhhhk",
    ".khhssssshhk",
    ".khsessesshk",
    ".khsessesshk",
    "..ksssssssk.",
    "...kkSSSkk..",
    "..kttttttk..",
    ".kttTttTttk.",
    ".ksttTTttsk.",
    ".kstttttttk.",
    "..kbbbbbbk..",
    "..kppkkppk..",
    "..kppk.kppk.",
    "..kppk.kppk.",
    "..koook.kook",
    "..kkkkk.kkkk"
  ];
  var HERO_PAL = {
    k: "#17121f",
    h: "#7a4128",
    s: "#f3c49d",
    S: "#c98b6c",
    e: "#17121f",
    t: "#5f6f94",
    T: "#46536f",
    b: "#8a5a32",
    p: "#38334a",
    o: "#6a4030",
    // the 2x character's extra detail
    H: "#a35d34",
    w: "#ffffff",
    m: "#a3564a",
    g: "#e8c060",
    L: "#7f90b6",
    O: "#8f5a3f",
    P: "#4b4560",
    // the scarf
    c: "#f53cd1",
    C: "#ff8fe6",
    D: "#a31f8a"
  };
  var DUMMY_PAL = {
    k: "#0e0c14",
    A: "#e4e6ec",
    B: "#b6b9c3",
    C: "#868995",
    D: "#5c5e6a",
    E: "#6e707c",
    F: "#4b4d58",
    G: "#34353f",
    J: "#2a2b33",
    m: "#f53cd1"
  };
  var HERO2 = [
    "...........kkk..........",
    "..........kAABk.........",
    ".........kAAABJk........",
    ".........kABBJJk........",
    ".........kBBBJCDk.......",
    ".........kBCJDDDk.......",
    ".........kkJJJDk........",
    ".......kkkkABBJCkk......",
    "......kAABCJBCCCkDk.....",
    "......kABBCJCCCmDkDk....",
    "......kBBCDDJCDDDkDk....",
    "......kABCDJDDDDDkk.....",
    ".....kAABDkDDDDJkk......",
    ".....kABCDkDDJJGkk......",
    ".....kABCkJJJGGGkk......",
    "....kJJCDkFFFGGGk.......",
    "....kAJJDkJJJGGGk.......",
    "....kJCJJkABBJGGk.......",
    ".....kJCCkBBCDJJJk......",
    ".....kCCCJBBCDJJDk......",
    ".....kCCCDJCCDkJDDk.....",
    "......kCDDJBCDkDDDk.....",
    ".......kDJJJCDkDDDkk....",
    ".......kJBCJCDkDDDkk....",
    ".......kBDJBCDkCDDkk....",
    "........kJJBCDkCDDk.....",
    "........kBBBCDkCCDDk....",
    "........kBBBCDkCCDDk....",
    ".........kBBCDkJDDDk....",
    "........kBJJJJkCJJJk....",
    "........kBBCCDkCCDDk....",
    "........kBBCDDkCDDk.....",
    "........kBBCDkCCDDk.....",
    "........kBCCDkCCDDk.....",
    "........kBCDDkCDDDk.....",
    ".......kJBCJkkkDJkkkk...",
    ".......kAJJAAAAkCCCCCk..",
    "........kkkkkkkkkkkkk..."
  ];
  function maskOf(rows2, k = 1) {
    const h = rows2.length * k, w = rows2[0].length * k, data = new Uint8Array(w * h);
    rows2.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch === ".") return;
      for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
    }));
    return { w, h, data };
  }
  var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
  function pixelsOf(rows2, pal) {
    const w = rows2[0].length, data = new Uint32Array(w * rows2.length);
    rows2.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
    return data;
  }
  var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
  function stockActor(k = 1) {
    k = k === 2 ? 2 : 1;
    const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
    return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
  }

  // vendor/pixelfx/src/core/fx.js
  function createFrame(w, h, ox = 0, oy = 0) {
    return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
  }
  function clearFrame(f) {
    f.color.fill(0);
    f.light.fill(0);
    return f;
  }
  var painters = /* @__PURE__ */ new WeakMap();
  function painterFor(frame2) {
    let p = painters.get(frame2);
    if (!p) painters.set(frame2, p = new Painter(frame2));
    return p.reset();
  }
  var FADE = 0.3;
  var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
  function resolveOptions(meta63, o = {}) {
    const opts = { ...meta63.options ?? {}, ...o };
    for (const [k, def] of Object.entries(meta63.options ?? {}))
      if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
    if (meta63.actor && !opts.actor) opts.actor = stockActor(meta63.actor === 2 ? 2 : 1);
    return opts;
  }
  function createFx(mod, o = {}) {
    const meta63 = mod.meta ?? {};
    const opts = resolveOptions(meta63, o);
    const impl = mod.create ? mod.create(opts) : mod;
    const D42 = meta63.duration ?? 1;
    let t = 0, stopAt = Infinity;
    return {
      meta: meta63,
      options: opts,
      get t() {
        return t;
      },
      update(dt) {
        t += dt;
        if (!impl.update) return;
        const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
        for (let i = 0; i < n; i++) impl.update(dt / n, opts);
      },
      draw(frame2, layer) {
        const p = painterFor(frame2);
        p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
        p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
        p.lightK = opts.light ?? 1;
        const tt = meta63.loop ? t % D42 : Math.min(t, D42);
        if (layer !== "front" && impl.drawBack) {
          p.layer = "back";
          impl.drawBack(p, tt, opts);
        }
        if (layer !== "back") {
          p.layer = "front";
          impl.draw(p, tt, opts);
        }
      },
      /** Let it end: loops fade out, one-shots cut short. */
      stop() {
        if (stopAt === Infinity) stopAt = t;
      },
      done() {
        return t - stopAt >= FADE || !meta63.loop && t >= D42;
      }
    };
  }
  function composite(f, out, bg = null, lightK = 1) {
    const n = f.w * f.h, C = f.color, L = f.light, flat = typeof bg === "number";
    for (let i = 0; i < n; i++) {
      const c = C[i], l = L[i] & 16777215;
      let r, g, b, a;
      const ca = c >>> 24;
      if (ca === 255) {
        r = c & 255;
        g = c >>> 8 & 255;
        b = c >>> 16 & 255;
        a = 255;
      } else if (bg === null) {
        r = c & 255;
        g = c >>> 8 & 255;
        b = c >>> 16 & 255;
        a = ca;
      } else {
        const k = flat ? bg : bg[i], f2 = ca / 255;
        r = (c & 255) * f2 + (k & 255) * (1 - f2);
        g = (c >>> 8 & 255) * f2 + (k >>> 8 & 255) * (1 - f2);
        b = (c >>> 16 & 255) * f2 + (k >>> 16 & 255) * (1 - f2);
        a = 255;
      }
      if (l) {
        const lr = (l & 255) * lightK, lg = (l >>> 8 & 255) * lightK, lb = (l >>> 16 & 255) * lightK;
        if (a < 255) {
          const pa = a / 255, pr = r * pa + lr, pg = g * pa + lg, pb = b * pa + lb;
          const na = Math.min(1, Math.max(pa, Math.max(lr, lg, lb) / 255));
          if (na > 0) {
            r = Math.min(255, pr / na);
            g = Math.min(255, pg / na);
            b = Math.min(255, pb / na);
            a = na * 255;
          }
        } else {
          r = Math.min(255, r + lr);
          g = Math.min(255, g + lg);
          b = Math.min(255, b + lb);
        }
      }
      const j = i * 4;
      out[j] = r;
      out[j + 1] = g;
      out[j + 2] = b;
      out[j + 3] = a;
    }
    return out;
  }

  // vendor/pixelfx/src/core/scene.js
  var SKY = hex("#15131d");
  var SKY_TOP = hex("#0d0b14");
  var SKY_LOW = hex("#221d33");
  var FLOOR_EDGE = hex("#4a4263");
  var FLOOR = hex("#2b2639");
  var FLOOR_DARK = hex("#211d2d");
  var MORTAR = hex("#1a1724");
  var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function backdrop(kind, w, h, groundY = h) {
    const out = new Uint32Array(w * h);
    if (kind === "light") return out.fill(hex("#ebe8f0"));
    if (kind === "black") return out.fill(hex("#000000"));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let c = SKY;
        if (kind === "sky") {
          const t = y / Math.max(1, h - 1), step = t * 5 + BAYER2[(y & 3) << 2 | x & 3] / 16 | 0;
          c = mix(SKY_TOP, SKY_LOW, Math.min(1, step / 4));
          const r = rand(x, y, 77);
          if (r > 0.994) c = mix(c, hex("#cfc8ff"), 0.35 + (r - 0.994) * 90);
        }
        if (kind === "ground" && y >= groundY) {
          const gy = y - groundY;
          if (gy === 0) c = FLOOR_EDGE;
          else {
            const row = Math.floor((gy - 1) / 5), off = row % 2 ? 6 : 0;
            const mortar = (gy - 1) % 5 === 4 || (x + off) % 12 === 0;
            c = mortar ? MORTAR : gy < 3 ? FLOOR : FLOOR_DARK;
          }
        }
        out[y * w + x] = c;
      }
    return out;
  }

  // vendor/pixelfx/src/core/rig.js
  var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
  var INK2 = PAL2.k;
  var SEAM = PAL2.J;
  var MARK = PAL2.m;
  var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
  var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
  var DEG = Math.PI / 180;
  var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  var len = (a) => Math.hypot(a[0], a[1], a[2]);
  var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
  var rotY = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, 0, s, 0, 1, 0, -s, 0, c];
  };
  var rotZ = (t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  };
  var mm = (A, B2) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B2[c] + A[r * 3 + 1] * B2[3 + c] + A[r * 3 + 2] * B2[6 + c];
    return o;
  };
  var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var M = {
    pelvis: 19.7,
    spine1: 2.8,
    spine2: 4.6,
    shoulderUp: 2.5,
    shoulderOut: 5.9,
    neckUp: 4,
    headUp: 3.1,
    hipDown: 1.1,
    hipOut: 2.8,
    thigh: 8.6,
    shin: 8.3,
    upper: 7.6,
    fore: 7.4,
    turn: 36 * DEG
  };
  var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
  function ik(a, target, L1, L2, pole) {
    let to = sub(target, a), d = len(to);
    const reach = L1 + L2 - 0.02;
    if (d > reach) {
      to = mul(to, reach / d);
      d = reach;
    }
    const u = unit(to), along = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    let v = sub(pole, mul(u, dot(pole, u)));
    v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
    return { joint: add(a, add(mul(u, along), mul(v, h))), end: add(a, to), u, v };
  }
  function frame(t, R5) {
    return { t, R: R5 };
  }
  function boneFrame(a, b, pole) {
    const x = unit(sub(b, a));
    let y = sub(pole, mul(x, dot(pole, x)));
    y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
    const z = cross(x, y);
    return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  var weaponOf = (name) => WEAPONS[name];
  function solve(pose9) {
    const q = { ...STAND, ...pose9 }, lean = q.lean, W4 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
    const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
    const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
    const two = !!(q.two && W4), nearZ = q.fz ?? (two ? 3 : 4.5);
    const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
    let turn = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
    turn += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
    if (q.turn !== void 0) turn = q.turn;
    const hipTurn = M.turn + (turn - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
    const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn));
    const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
    let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
    const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
    const maxLeg = (M.thigh + M.shin) * 0.995;
    for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
      const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
      if (flat < maxLeg * maxLeg) {
        const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
        if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
      }
    }
    const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
    const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
    const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
    const headTurn = M.turn * 0.9 + (turn - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
    const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
    const head2 = add(neck, mv(Rh, [0.15, M.headUp, 0]));
    const pick = (s, target) => {
      const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
      return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
    };
    const nearT = [q.fx, -q.fy, nearZ];
    const farT = two ? [q.fx + axis[0] * W4.two, -q.fy + axis[1] * W4.two, nearZ + axis[2] * W4.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
    const sN = pick(1, nearT), sF = pick(-1, farT);
    const pole = (s, T, shoulder, hold) => {
      const up = clamp01((T[1] - shoulder[1] + 2) / 10);
      const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
      if (!hold) return base;
      const u = unit(sub(T, shoulder));
      let best = base, score = Infinity;
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
        const A = ik(shoulder, T, M.upper, M.fore, v), f = unit(sub(A.end, A.joint));
        const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
        if (cost < score) {
          score = cost;
          best = v;
        }
      }
      return best;
    };
    const holdN = W4 ? W4.across ? side : axis : null, holdF = two ? W4.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
    const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
    const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
    const hipN = hipAt(1), hipF = hipAt(-1);
    const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
    const footDir = (s) => {
      const t = hipTurn * 0.6 + s * 8 * DEG;
      return [Math.cos(t), 0, Math.sin(t)];
    };
    const B2 = {
      pelvis: frame(pelvis, Rp),
      waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
      chest: frame(chest, Rc),
      head: frame(head2, Rh),
      neck: frame(neck, Rh),
      upperN: boneFrame(sN, armN.joint, armN.v),
      foreN: boneFrame(armN.joint, armN.end, armN.v),
      upperF: boneFrame(sF, armF.joint, armF.v),
      foreF: boneFrame(armF.joint, armF.end, armF.v),
      thighN: boneFrame(hipN, legN.joint, legN.v),
      shinN: boneFrame(legN.joint, legN.end, legN.v),
      thighF: boneFrame(hipF, legF.joint, legF.v),
      shinF: boneFrame(legF.joint, legF.end, legF.v)
    };
    B2.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
    B2.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
    return { B: B2, W: W4, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn };
  }
  var BW = 300;
  var BH = 240;
  var OX = 150;
  var OY = 180;
  var Zb = new Float32Array(BW * BH);
  var Tone = new Float32Array(BW * BH);
  var Part = new Int8Array(BW * BH);
  var Mat = new Int8Array(BW * BH);
  var Fr = new Int8Array(BW * BH);
  var LX = new Float32Array(BW * BH);
  var LY = new Float32Array(BW * BH);
  var Col = new Uint32Array(BW * BH);
  var touched = [];
  var LIGHT = unit([-0.55, 0.72, 0.5]);
  var curFrameIndex = 0;
  var onlyPart = 0;
  function plot(i, z, tone2, part, mat, wx, wy, color) {
    if (onlyPart && part !== onlyPart) return;
    if (Part[i] === 0) touched.push(i);
    else if (z <= Zb[i]) return;
    Zb[i] = z;
    Tone[i] = tone2;
    Part[i] = part;
    Mat[i] = mat;
    Fr[i] = curFrameIndex;
    LX[i] = wx;
    LY[i] = wy;
    Col[i] = color;
  }
  var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
  var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
  function blade(T, from, length, w) {
    for (let i = from; i <= from + length + 0.01; i += 0.4) {
      const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
      for (let k = -wd; k <= wd + 0.01; k += 0.4) T(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
    }
  }
  var haft = (T, from, to, a, d, r = 0.8) => {
    for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T(i, k, k > 0.1 ? d : a);
  };
  var WEAPONS = {
    // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
    sword: { two: -4.4, draw(T, q) {
      const end = q.two ? -6.5 : -2.6;
      haft(T, end, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.4; k <= 1.4; k += 0.4) T(end - 0.4, k, STEEL.gold);
      for (let k = -4.6; k <= 4.6; k += 0.4) T(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 25, 2.2);
    } },
    greatsword: { two: -4.8, draw(T) {
      haft(T, -7.2, 2.2, STEEL.grip, STEEL.gripD);
      for (let k = -1.8; k <= 1.8; k += 0.4) T(-7.6, k, STEEL.gold);
      for (let k = -6.6; k <= 6.6; k += 0.4) T(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
      blade(T, 3.2, 31, 3);
      for (let i = 4; i <= 28; i += 0.4) T(i, 0, STEEL.b);
    } },
    dagger: { draw(T) {
      haft(T, -2.4, 1.8, STEEL.grip, STEEL.gripD);
      for (let k = -2.6; k <= 2.6; k += 0.4) T(2.2, k, STEEL.goldD);
      blade(T, 2.6, 10, 1.3);
    } },
    spear: { two: -12, draw(T) {
      haft(T, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
      blade(T, 36, 11, 2);
      for (let k = -2.4; k <= 2.4; k += 0.4) T(36, k, STEEL.goldD);
    } },
    hammer: { two: -7, draw(T) {
      for (const lift4 of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift4);
      for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
        const face2 = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
        T(i, k, face2, 4.5);
        T(i, k, face2, -4.5);
        if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
      }
    } },
    scythe: { two: -11, draw(T) {
      haft(T, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
      for (let j = 0; j <= 28; j += 0.4) {
        const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
        for (let k = -w; k <= w; k += 0.4) T(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
      }
    } },
    claw: { draw(T) {
      for (const q0 of [-2.4, 0, 2.4])
        for (let i = 2; i <= 9.5; i += 0.4) {
          const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
          T(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
          if (u < 0.6) T(i, k + 0.8, STEEL.d);
        }
    } },
    bow: { across: true, draw(T, q, off) {
      for (let u = -1; u <= 1.001; u += 0.025) {
        const k = u * 17, i = 6 * (1 - u * u) - 1;
        T(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
        T(i + 0.8, k, STEEL.woodD);
      }
      const tipA = T.at(-1, -17), tipB = T.at(-1, 17), mid = q.pull ? off : T.at(-1, 0);
      const line = (A, B2, c) => {
        const n = Math.max(2, Math.ceil(len(sub(B2, A)) / 0.4)), Z = STEEL.a;
        for (let k = 0; k <= n; k++) {
          const P2 = add(A, mul(sub(B2, A), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
          curFrameIndex = -1;
          plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
        }
      };
      line(tipA, mid);
      line(tipB, mid);
      if (q.nocked) {
        const nock = mid, tip = T.at(13, 0);
        line(nock, tip, STEEL.wood);
        for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T(i, k, STEEL.hi);
      }
    } },
    pistol: { across: true, draw(T) {
      for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
      for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T(i, k, STEEL.gripD);
      T(9, -4.6, STEEL.hi);
    } },
    launcher: { two: -9, draw(T) {
      for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
      for (let k = -6.8; k <= -0.2; k += 0.4) T(22.4, k, STEEL.b), T(-14.4, k, STEEL.d);
    } },
    handle: { draw(T) {
      haft(T, -2.6, 6, STEEL.grip, STEEL.gripD);
      for (let k = -1.6; k <= 1.6; k += 0.4) T(-3, k, STEEL.gold), T(6.4, k, STEEL.gold);
    } }
  };
  var REST_FRAMES = null;
  REST_FRAMES = solve({}).B;

  // vendor/pixelfx/src/core/act.js
  var TW = 38;
  var TH = 52;
  var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
  var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
  var DUMMY = new Uint32Array(TW * TH);
  (function buildDummy() {
    const px = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
    };
    const R5 = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
    };
    R5(15, 38, 8, 14, TP.ink);
    R5(16, 34, 6, 18, TP.wood);
    R5(16, 34, 2, 18, TP.woodL);
    R5(20, 34, 2, 18, TP.woodD);
    R5(1, 18, 36, 1, TP.ink);
    R5(1, 23, 36, 1, TP.ink);
    R5(1, 19, 36, 4, TP.wood);
    R5(1, 19, 36, 1, TP.woodL);
    R5(1, 22, 36, 1, TP.woodD);
    for (const [bx, s] of [[0, -1], [33, 1]]) {
      R5(bx, 17, 5, 8, TP.straw);
      for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
      px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
      px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
    }
    const sack = (x, y, w, h) => {
      R5(x + 1, y, w - 2, 1, TP.ink);
      R5(x + 1, y + h - 1, w - 2, 1, TP.ink);
      R5(x, y + 1, 1, h - 2, TP.ink);
      R5(x + w - 1, y + 1, 1, h - 2, TP.ink);
      R5(x + 1, y + 1, w - 2, h - 2, TP.burlap);
      R5(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
      R5(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
      R5(x + 1, y + 1, 1, h - 4, TP.burlapL);
      R5(x + 1, y + 1, w - 6, 1, TP.burlapL);
      for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
    };
    sack(9, 17, 20, 24);
    for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
      const d = Math.hypot(x - 18.5, y - 27);
      if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
    }
    for (let x = 10; x < 28; x++) {
      px(x, 36, x & 1 ? TP.woodL : TP.straw);
      px(x, 37, x & 1 ? TP.woodD : TP.wood);
    }
    for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
    sack(10, 1, 18, 16);
    for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
      px(ex + d, 7 + d, TP.ink);
      px(ex - d, 7 + d, TP.ink);
    }
    for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
    for (const x of [15, 18, 21]) {
      px(x, 11, TP.ink);
      px(x, 13, TP.ink);
    }
    for (let x = 12; x < 26; x++) {
      px(x, 16, x & 1 ? TP.woodL : TP.straw);
      px(x, 17, x & 1 ? TP.wood : TP.woodD);
    }
    for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
  })();
  var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
  var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
  var REST_MASK = new Uint8Array(24 * 38);
  var REST_PX = new Uint32Array(24 * 38);
  HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== ".") {
      REST_MASK[r * 24 + c] = 1;
      REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
    }
  }));
  var NEAREST = new Int16Array(24 * 38).fill(-1);
  for (let r = 0; r < 38; r++)
    for (let c = 0; c < 24; c++) {
      let best = -1, bd = 1e9;
      for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
        for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
          const d = (x - c) * (x - c) + (y - r) * (y - r);
          if (REST_MASK[y * 24 + x] && d < bd) {
            bd = d;
            best = y * 24 + x;
          }
        }
      NEAREST[r * 24 + c] = best;
    }

  // vendor/pixelfx/src/core/poses.js
  var READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };

  // vendor/pixelfx/src/fx/impacts/hit-spark.js
  var hit_spark_exports = {};
  __export(hit_spark_exports, {
    create: () => create,
    meta: () => meta
  });
  var meta = {
    name: "Hit spark",
    desc: "The everyday hit: a sharp, lopsided cross flare with one long ray along the blow round a white diamond core, then a cone of sparks and hot chips that fall and bounce.",
    tags: ["impact", "hit", "spark", "combat", "directional", "one-shot"],
    size: [136, 80],
    origin: [44, 64],
    duration: 0.5,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffe26b", "#fff3a6", "#ffffff"], height: 20, aim: 0.1, seed: 4 }
  };
  function ray(p, x, y, a, L, w, C, from = 0) {
    const c = Math.cos(a), s = Math.sin(a);
    for (let d = from * L; d <= L; d += 0.5) {
      const u = d / L, hw = w * Math.pow(1 - u, 1.6);
      const col = u < 0.3 ? WHITE : u < 0.62 ? C[5] : u < 0.88 ? C[4] : C[3];
      p.px(x + c * d, y + s * d, col);
      if (hw > 0.45) for (let o = 0.5; o <= hw; o += 0.5) for (const e of [-o, o]) p.px(x + c * d - s * e, y + s * d + c * e, u < 0.3 && o < 1 ? C[5] : C[4]);
    }
  }
  function diamond(p, x, y, r, C) {
    for (let dy = -r - 1; dy <= r + 1; dy++)
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const m = Math.abs(dx) + Math.abs(dy);
        if (m <= r) p.px(x + dx, y + dy, WHITE);
        else if (m === r + 1) p.px(x + dx, y + dy, C[3]);
      }
  }
  function create(o) {
    const C = fit(o.palette, 7), R5 = new Rng(o.seed), X = 0, Y = -o.height, A = o.aim, floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[6], C[5], C[4], C[2]] });
    const lights = new Lights();
    const tilt = R5.range(-0.08, 0.08);
    const rays2 = [
      { a: A + tilt, L: R5.range(33, 37), w: 2.2 },
      { a: A + Math.PI + tilt, L: R5.range(8, 10), w: 2.2 },
      { a: A - Math.PI / 2 + tilt, L: R5.range(15, 18), w: 2.6 },
      { a: A + Math.PI / 2 + tilt, L: R5.range(10, 12), w: 2.3 },
      { a: A - Math.PI / 4 + tilt, L: R5.range(5, 7), w: 1 }
    ];
    lights.add(X, Y, 38, C[4], 0.35, 0.18);
    lights.add(X + Math.cos(A) * 10, Y + Math.sin(A) * 10, 22, C[5], 0.45, 0.1);
    lights.add(X, -2, 26, C[3], 0.22, 0.22);
    for (let i = 0; i < 9; i++) {
      const a = A + R5.range(-0.6, 0.6) - 0.15, v = R5.range(170, 360);
      ps.spawn(P.SPARK, X + 1, Y, Math.cos(a) * v, Math.sin(a) * v - 40, R5.range(0.25, 0.45), WHITE, 1, i > 6 ? R5.range(0.01, 0.03) : 0);
    }
    for (let i = 0; i < 6; i++) {
      const a = A + R5.range(-1.1, 0.5) - 0.3, v = R5.range(70, 170);
      ps.spawn(P.GRIT, X + 1, Y, Math.cos(a) * v, Math.sin(a) * v - R5.range(30, 80), R5.range(0.35, 0.45), R5.pick([C[5], C[4], C[4], C[3]]), 1);
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        ps.draw(p);
        if (t < 0.025) {
          for (const r of rays2) ray(p, X, Y, r.a, r.L, r.w, C);
          diamond(p, X, Y, 4, C);
        } else if (t < 0.058) {
          for (const r of rays2) ray(p, X, Y, r.a, r.L * 1.2, r.w * 0.55, C, 0.12);
          diamond(p, X, Y, 3, C);
        } else if (t < 0.092) {
          const r = rays2[0];
          ray(p, X, Y, r.a, r.L * 1.3, 0.6, [C[0], C[1], C[2], C[3], C[3], C[4]], 0.4);
        }
        const pop = Math.exp(-t / 0.045);
        if (pop > 0.02) {
          p.glow(X, Y, 22, C[4], 0.3 * pop);
          p.glow(X, Y, 7, WHITE, 0.15 * pop);
          p.glowLine(X, Y, X + Math.cos(A) * 26, Y + Math.sin(A) * 26, 4, C[5], 0.25 * pop);
        }
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/impacts/crit-hit.js
  var crit_hit_exports = {};
  __export(crit_hit_exports, {
    create: () => create2,
    meta: () => meta2
  });

  // vendor/pixelfx/src/fx/impacts/_lib.js
  var SOOT = hex("#0d0a12");
  var OUTLINE = hex("#1a1422");
  var LIGHT2 = Math.atan2(-1, -1);
  function spikes(R5, n, aim, { len: len2 = [7, 10], w = [1.5, 2.1], fwd = 1.8, back = 0.6, jag = 1, jit = 0.18 } = {}) {
    return Array.from({ length: n }, (_, i) => {
      const a = aim + i / n * TAU + R5.range(-jit, jit), cb = Math.cos(a - aim);
      const L = R5.range(len2[0], len2[1]) * (1 + fwd * Math.pow(Math.max(0, cb), 3) + back * Math.pow(Math.max(0, -cb), 3)) * (i % 2 ? jag : 1);
      return { a, len: L, w: R5.range(w[0], w[1]) * (i % 2 ? Math.sqrt(jag) : 1) };
    });
  }
  function star2(p, x, y, list, sc, th, [rim, body3, inner, core], a = 1, heart = 2.4) {
    for (let pass = 0; pass < 3; pass++)
      for (const s of list) {
        const c = Math.cos(s.a), sn = Math.sin(s.a), L = s.len * sc;
        for (let d = 0; d <= L; d += 0.5) {
          if (pass === 2 && d > L * 0.55) break;
          const hw0 = s.w * th * (1 - d / L) * Math.min(1, 0.5 + d / 3);
          const hw = pass === 0 ? hw0 + 0.8 : pass === 1 ? hw0 : hw0 * 0.45;
          const col = pass === 0 ? rim : pass === 1 ? d < L * 0.35 ? inner : body3 : core;
          for (let o = -hw; o <= hw; o += 0.5) p.dot(x + c * d - sn * o, y + sn * d + c * o, col, a);
        }
      }
    const r = heart * sc * Math.sqrt(th);
    p.circle(x, y, r + 0.8, inner, a);
    p.circle(x, y, r, core, a);
  }
  function brokenRing(p, x, y, r, th, segs, brk, c, c2 = c, k = 1, sy = 1, maxY = Infinity) {
    if (r <= 0 || k <= 0) return;
    const full = TAU / segs.length;
    for (const s of segs) {
      const span = full * (1 - s.gap * brk) + 0.02, rr = r * (1 + s.dr * brk), m = Math.max(4, Math.ceil(rr * span * 1.8));
      for (let j = 0; j <= m; j++) {
        const u = j / m, ang = s.a + (u - 0.5) * span, w = Math.max(0.5, th * (s.w ?? 1) * (1 - brk * Math.pow(Math.abs(2 * u - 1), 1.6)));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let o = -w / 2; o <= w / 2 + 0.01; o += 0.5) if (y + sa * (rr + o) * sy < maxY) p.dot(x + ca * (rr + o), y + sa * (rr + o) * sy, o > -0.26 ? c : c2, k);
      }
    }
  }

  // vendor/pixelfx/src/fx/impacts/crit-hit.js
  var meta2 = {
    name: "Critical hit",
    desc: "A critical hit: a jagged starburst slams in white and overshoots, a ring breaks into flying arcs, sparks streak off, shards tumble to the floor under a big flare.",
    tags: ["impact", "hit", "crit", "critical", "combat", "directional", "one-shot"],
    size: [216, 136],
    origin: [84, 106],
    duration: 0.9,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#2a0510", "#5c0a1c", "#a3142a", "#e0302c", "#ff7a2a", "#ffc23d", "#fff09a", "#ffffff"], height: 26, aim: 0.12, seed: 3 }
  };
  var KEYS = [
    [0, 1, 1, 1, [6, 7, 7, 7]],
    [0.025, 1.3, 1, 1, [2, 5, 6, 7]],
    [0.058, 1.05, 0.72, 1, [2, 4, 5, 6]],
    [0.092, 1.22, 0.3, 1, [1, 2, 3, 4]],
    [0.125]
  ];
  function flare2(p, x, y, L, k, C) {
    for (const [dx, dy, len2] of [[1, 0, L], [0, 1, L * 0.45], [0.7, 0.7, L * 0.16], [0.7, -0.7, L * 0.16]])
      for (const s of [-1, 1])
        for (let d = 1; d <= len2; d++) {
          const u = d / len2, a = u < 0.7 ? 1 : k * (1.6 - u);
          p.dot(x + s * dx * d, y + s * dy * d, u < 0.35 ? WHITE : u < 0.7 ? C[6] : C[5], a);
          if (dy === 0 && u < 0.42) for (const e of [-1, 1]) p.dot(x + s * d, y + e, u < 0.2 ? C[6] : C[5], u < 0.3 ? 1 : k);
        }
    p.glowLine(x - L, y, x + L, y, 6, C[6], 0.5 * k);
    p.glowLine(x, y - L * 0.45, x, y + L * 0.45, 4, C[6], 0.3 * k);
  }
  function create2(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), X = 0, Y = -o.height, A = o.aim, floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[7], C[6], C[5], C[3]] });
    const bits = new Bits({ ground: floor2 }), lights = new Lights();
    const sp = spikes(R5, 14, A, { len: [11, 15], w: [1.8, 2.5], fwd: 1.4, back: 0.6, jag: 0.5 });
    [...sp].sort((a, b) => b.len - a.len).slice(0, 2).forEach((s) => s.len *= 1.3);
    const segs = Array.from({ length: 7 }, (_, i) => {
      const a = A + i / 7 * TAU;
      return { a, gap: R5.range(0.55, 0.85), dr: R5.range(0.08, 0.4) + 0.15 * Math.max(0, Math.cos(a - A)), w: 0.7 + 0.5 * Math.max(0, Math.cos(a - A)) };
    });
    lights.add(X, Y, 84, C[5], 0.6, 0.5);
    lights.add(X, Y, 30, WHITE, 0.7, 0.1);
    lights.add(X, -4, 44, C[4], 0.3, 0.45);
    for (let i = 0; i < 36; i++) {
      const back = R5.chance(0.22), a = (back ? A + Math.PI : A) + R5.range(-1, 1) * (back ? 0.6 : 0.8), v = R5.range(170, 430) * (back ? 0.6 : 1);
      ps.spawn(P.SPARK, X, Y, Math.cos(a) * v, Math.sin(a) * v - 50, R5.range(0.15, 0.5), WHITE, 1, R5.chance(0.3) ? R5.range(0, 0.04) : 0);
    }
    for (let i = 0; i < 10; i++) {
      const a = A + R5.range(-1, 1) * 1.1 - 0.35, v = R5.range(110, 280);
      bits.add({ kind: B.SHARD, x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 0.8, drag: 0.7, bounce: 0.35, life: R5.range(0.55, 0.85), a: R5.range(0, TAU), va: R5.range(-25, 25), s: R5.range(2, 4.5), c: R5.pick([C[7], C[6], C[6], C[5]]) });
    }
    for (let i = 0; i < 12; i++) {
      const a = A - Math.PI / 2 + R5.range(-1.4, 1.4), v = R5.range(35, 110);
      ps.spawn(P.MOTE, X + Math.cos(a) * 4, Y + Math.sin(a) * 4, Math.cos(a) * v, Math.sin(a) * v - 15, R5.range(0.35, 0.7), R5.pick([C[6], C[5], C[5]]), 0.6, R5.range(0, 0.05));
    }
    for (let i = 0; i < 5; i++) {
      const a = R5.range(0, TAU), d = R5.range(14, 34);
      ps.spawn(P.STAR, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, 0, -4, R5.range(0.22, 0.38), R5.chance(0.5) ? C[6] : WHITE, R5.range(1.6, 3), R5.range(0.08, 0.32));
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        ps.update(dt);
        bits.update(dt);
        lights.update(dt);
      },
      draw(p) {
        const u = clamp((t - 0.03) / 0.37);
        if (t >= 0.03 && u < 1) {
          const r = 10 + 30 * ease.outCubic(u), brk = smooth(0.12, 0.6, u), th = Math.max(1, 3.6 * Math.pow(1 - u, 1.2));
          const i = u < 0.12 ? 7 : u < 0.3 ? 6 : u < 0.5 ? 5 : u < 0.75 ? 4 : 3;
          brokenRing(p, X, Y, r, th, segs, brk, C[i], C[Math.max(2, i - 2)], u < 0.6 ? 1 : (1 - u) / 0.4, 1, 0);
          if (u < 0.6) p.glowRing(X, Y, r, 6, C[5], 0.35 * Math.pow(1 - u / 0.6, 2));
        }
        bits.draw(p);
        ps.draw(p);
        const f = (t - 0.04) / 0.28;
        if (f > 0 && f < 1) {
          flare2(p, X, Y, 64 * Math.pow(1 - f, 1.3), 1 - f, C);
          p.glow(X, Y, 56, C[5], 0.4 * (1 - f));
        }
        for (let i = 0; i < KEYS.length - 1; i++)
          if (t >= KEYS[i][0] && t < KEYS[i + 1][0]) {
            const [, sc, th, a, cols] = KEYS[i];
            star2(p, X, Y, sp, sc, th, cols.map((j) => C[j]), a, 2.6);
          }
        const pop = Math.exp(-t / 0.05);
        if (pop > 0.02) {
          p.glow(X, Y, 44, C[5], 0.4 * pop);
          p.glow(X, Y, 12, WHITE, 0.6 * pop);
        }
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/lightning/zap-hit.js
  var zap_hit_exports = {};
  __export(zap_hit_exports, {
    create: () => create3,
    meta: () => meta3
  });

  // vendor/pixelfx/src/fx/lightning/_lib.js
  var VOLT = ["#120a33", "#2a1b78", "#4630c0", "#5a62f0", "#58a6ff", "#9ed8ff", "#e4f6ff", "#ffffff"];
  var PLASMA = ["#ffffff", "#c8f8ff", "#7ff3ff", "#1ab8e6"];
  var SOOT2 = hex("#110c16");
  var SOOT22 = hex("#1c1522");
  function zigzag(R5, x0, y0, x1, y1, jag = 0.32, forks2 = 0.35, w = 1, depth = 0) {
    const out = { paths: [] }, L = Math.hypot(x1 - x0, y1 - y0);
    let pts = [[x0, y0], [x1, y1]], off = L * jag;
    while (pts.length < 2 + L / 3) {
      const nxt = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R5.range(-off, off);
        nxt.push([(ax + bx) / 2 + -(by - ay) / l * o, (ay + by) / 2 + (bx - ax) / l * o], [bx, by]);
      }
      pts = nxt;
      off *= 0.52;
    }
    out.paths.push({ pts, w });
    if (depth < 2) {
      for (let i = 2; i < pts.length - 3; i++)
        if (R5.chance(forks2 / (1 + depth) / Math.max(4, pts.length / 6))) {
          const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
          const a = Math.atan2(by - ay, bx - ax) + R5.sign() * R5.range(0.35, 0.9), l = (L - i / pts.length * L) * R5.range(0.25, 0.55);
          out.paths.push(...zigzag(R5, ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks2, w * 0.55, depth + 1).paths);
        }
    }
    return out;
  }
  function bend(b, fn) {
    return { paths: b.paths.map((q) => ({ w: q.w, pts: q.pts.map(([x, y]) => fn(x, y)) })) };
  }
  var N = 1024;
  var HALF = 512;
  var GRID = new Uint8Array(N * N);
  var HIT = [];
  function mark(x, y, lvl) {
    const X = Math.floor(x) + HALF, Y = Math.floor(y) + HALF;
    if (X < 0 || Y < 0 || X >= N || Y >= N) return;
    const i = Y * N + X, v = GRID[i];
    if (!v) HIT.push(i);
    if (lvl > v) GRID[i] = lvl;
  }
  function stamp(x, y, r, lvl) {
    if (r <= 0.5) return mark(Math.round(x), Math.round(y), lvl);
    const r2 = r * r;
    for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
      const dy = py + 0.5 - y;
      for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
        const dx = px + 0.5 - x;
        if (dx * dx + dy * dy <= r2) mark(px, py, lvl);
      }
    }
  }
  function flush(p, cols, alphas) {
    for (const i of HIT) {
      const v = GRID[i];
      GRID[i] = 0;
      const x = i % N - HALF, y = (i / N | 0) - HALF, a = alphas ? alphas[v - 1] : 1;
      if (a >= 1) p.px(x, y, cols[v - 1]);
      else if (a > 0) p.dot(x, y, cols[v - 1], a);
    }
    HIT.length = 0;
  }
  var walk = (pts, fn) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, Math.hypot(bx - ax, by - ay));
      for (let d = 0; d <= l; d += 0.5) fn(ax + (bx - ax) * d / l, ay + (by - ay) * d / l, i);
    }
  };
  function stroke(p, b, k, C, s = 1, o = {}) {
    if (k <= 0.02) return;
    const lk = o.light ?? 0.5;
    for (const q of b.paths) {
      const trunk = q.w >= 1;
      if (!trunk && k < 0.5) continue;
      const rh = (trunk ? k > 0.6 ? 2.1 : 1.6 : 1.1) * s, rb = (trunk ? k > 0.6 ? 1.3 : 0.8 : 0.5) * s;
      const pts = o.upTo !== void 0 && trunk ? q.pts.slice(0, Math.max(2, Math.ceil(q.pts.length * o.upTo))) : q.pts;
      walk(pts, (x, y) => {
        stamp(x, y, rh, 1);
        stamp(x, y, rb, trunk ? 3 : 2);
        if (trunk && k > 0.3) o.core ? stamp(x, y, o.core, 4) : mark(x, y, 4);
      });
      for (let i = 0; i < pts.length - 1; i += 3) if (o.minY === void 0 || pts[i][1] > o.minY) p.glow(pts[i][0], pts[i][1], (trunk ? 14 : 7) * s, C[4], lk * k * q.w);
    }
    const a = o.a ?? 1;
    flush(p, o.hero ? [C[3], C[6], C[7], C[7]] : [C[2], C[4], C[5], C[7]], [a, a, a, a]);
  }
  function crackle(p, b, k, C, glowK = 0.5, a = 1) {
    if (k <= 0.02) return;
    for (const q of b.paths) {
      const thick = q.w >= 1;
      walk(q.pts, (x, y) => {
        if (k > 0.45 && thick) for (const [dx, dy] of CROSS2) mark(x + dx * 1.5, y + dy * 1.5, 1);
        if (k > 0.25 && (thick || q.w > 0.4)) mark(x + 1, y, 2), mark(x, y + 1, 2);
        mark(x, y, thick && k > 0.3 ? 4 : 3);
      });
      for (let i = 0; i < q.pts.length - 1; i += 3) p.glow(q.pts[i][0], q.pts[i][1], (thick ? 9 : 5) * (0.5 + k * 0.5), C[4], glowK * k * q.w);
    }
    flush(p, [C[3], C[5], C[5], C[7]], [Math.min(1, (k - 0.45) * 1.6) * a, a, a, a]);
  }
  var CROSS2 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function trace(p, pts, c, a = 1, from = 0, to = pts.length - 1) {
    for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, a);
  }
  function scorch(p, cx, cy, rx, T0, fade = 1, ry = Math.max(2.5, rx * 0.12)) {
    if (fade <= 0) return;
    for (let y = Math.floor(cy); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const n = rand(x, y, 41), T = T0 * (1.25 - d) - n * 0.35;
        if (T > 0.06) {
          const c = FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))];
          p.dot(x, y, c, fade);
          if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
        } else p.dot(x, y, d < 0.5 ? SOOT2 : SOOT22, (d < 0.95 - n * 0.3 ? 1 : 1 - d) * fade);
      }
  }
  var heat = (T) => T > 0.06 ? FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))] : 0;

  // vendor/pixelfx/src/fx/lightning/zap-hit.js
  var meta3 = {
    name: "Zap hit",
    desc: "A contact zap: an arc snaps in from the left, the hit point overloads into a knot of tiny crackling zigzags, a fern of burn marks glows outward, sparks jink away, ozone puffs.",
    tags: ["lightning", "electric", "hit", "impact", "combat", "directional", "one-shot"],
    size: [144, 112],
    origin: [76, 56],
    duration: 0.9,
    loop: false,
    fps: 30,
    bg: "dark",
    options: { palette: VOLT, seed: 3 }
  };
  var SNAP = 0.05;
  var ASH = hex("#6a6680");
  function fern(R5) {
    const out = [];
    const grow = (x, y, a, len2, w, d, depth) => {
      const pts = [[x, y, d]];
      let side = R5.sign();
      for (let s = 0; s < len2; s += 1.4) {
        a += R5.range(-0.3, 0.3);
        x += Math.cos(a) * 1.4;
        y += Math.sin(a) * 1.4;
        d += 1.4;
        pts.push([x, y, d]);
        if (depth < 2 && s > 2 && R5.chance(0.24)) {
          side = -side;
          grow(x, y, a + side * R5.range(0.55, 1.05), (len2 - s) * R5.range(0.3, 0.55), w * 0.6, d, depth + 1);
        }
      }
      out.push({ pts, w });
    };
    for (let i = 0; i < 6; i++) grow(0, 0, i / 6 * TAU + R5.range(-0.35, 0.35), R5.range(18, 32), 1, 0, 0);
    return out;
  }
  function create3(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), ps = new Particles({ rng: R5 }), lights = new Lights();
    const tree = fern(R5), Y02 = R5.range(-14, 6);
    const kinked = Array.from({ length: 16 }, () => {
      const a = R5.range(-1.2, 1.2) + (R5.chance(0.7) ? 0 : Math.PI), sp = R5.range(130, 250);
      return { x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: R5.range(0.2, 0.36), age: -SNAP, next: R5.range(0.02, 0.05), trail: [] };
    });
    let t = 0, hit = false;
    return {
      update(dt) {
        t += dt;
        if (!hit && t >= SNAP) {
          hit = true;
          lights.add(0, 0, 60, C[4], 0.7, 0.3);
          lights.add(0, 0, 14, WHITE, 0.5, 0.07);
          for (let i = 0; i < 3; i++) ps.spawn(P.SMOKE, R5.range(-3, 5), R5.range(-4, 2), R5.range(-5, 8), -R5.range(8, 16), R5.range(0.55, 0.75), mix(ASH, C[4], 0.3), R5.range(2.5, 3.8), R5.range(0.08, 0.16));
        }
        for (const s of kinked) {
          if ((s.age += dt) < 0 || s.age >= s.life) continue;
          if ((s.next -= dt) <= 0) {
            s.next = R5.range(0.025, 0.055);
            const sp = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx) + R5.sign() * R5.range(0.6, 1.3);
            s.vx = Math.cos(a) * sp;
            s.vy = Math.sin(a) * sp;
            s.trail.push([s.x, s.y]);
            if (s.trail.length > 4) s.trail.shift();
          }
          s.vx -= s.vx * 3 * dt;
          s.vy -= s.vy * 3 * dt - 140 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        if (t < SNAP) return;
        const cool = smooth(0.45, 0.85, t), fade = 1 - smooth(0.78, 0.88, t);
        for (const br of tree)
          for (let i = 1; i < br.pts.length; i++) {
            const [x0, y0] = br.pts[i - 1], [x, y, d] = br.pts[i], age = t - SNAP - d / 260;
            if (age < 0) break;
            const k = Math.exp(-age / 0.22) - cool * 0.3, c = k > 0.75 ? WHITE : k > 0.45 ? C[6] : k > 0.25 ? C[5] : k > 0.1 ? C[4] : k > -0.05 ? C[2] : C[1];
            p.line(x0, y0, x, y, c, fade);
            if (br.w >= 1 && d < 9) p.line(x0 + 1, y0, x + 1, y, k > 0.45 ? C[5] : C[2], fade);
            if ((i & 3) === 0 && k > 0) p.glow(x, y, 5, C[5], 0.35 * k * fade);
          }
        ps.draw(p, "back");
      },
      draw(p) {
        const f = Math.floor(t * 30 + 1e-4);
        if (t < 0.32) {
          const r = rng(o.seed, 2, f), b = zigzag(r, -66, Y02, 0, 0, 0.22, 0.35), u = clamp(t / SNAP);
          const k = t < SNAP ? 1 : t < 0.2 ? f % 2 ? 0.7 : 1 : 0.55 * (1 - (t - 0.2) / 0.12);
          stroke(p, u < 1 ? { paths: [b.paths[0]] } : b, k, C, t < SNAP + 0.034 ? 0.95 : 0.7, { upTo: u, hero: t >= SNAP && t < SNAP + 0.034 });
          if (u < 1) {
            const tp = b.paths[0].pts, [hx, hy] = tp[Math.floor(u * (tp.length - 1))];
            p.circle(hx, hy, 2, WHITE);
            p.glow(hx, hy, 14, C[5], 0.6);
          }
        }
        if (t >= SNAP && t < 0.45) {
          const a = (t - SNAP) / 0.4, r = rng(o.seed, 5, f), R0 = 8 * (1 - a * 0.6), m = Math.round(11 * (1 - a * 0.5));
          for (let i = 0; i < m; i++) {
            const ang = r.range(0, TAU), d0 = r.range(0.5, R0 * 0.5), ang2 = ang + r.range(-1.2, 1.2), d1 = r.range(R0 * 0.55, R0);
            crackle(p, zigzag(r, Math.cos(ang) * d0, Math.sin(ang) * d0, Math.cos(ang2) * d1, Math.sin(ang2) * d1, 0.5, 0), 0.75 * (1 - a) + 0.25, C, 0.25);
          }
          p.circle(0, 0, 3 * (1 - a) + 1, C[5]);
          p.circle(0, 0, 2 * (1 - a) + 0.5, WHITE);
          p.glow(0, 0, 20, C[4], 0.55 * (1 - a));
          if (t < SNAP + 0.07) p.glow(0, 0, 9, WHITE, 0.4);
        }
        for (const s of kinked) {
          if (s.age < 0 || s.age >= s.life) continue;
          const k = 1 - s.age / s.life, path = [...s.trail, [s.x, s.y]];
          for (let i = 0; i < path.length - 1; i++) p.line(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1], i === path.length - 2 ? k > 0.5 ? WHITE : C[6] : k > 0.5 ? C[5] : C[4], 0.6 + 0.4 * (i / path.length));
          p.px(s.x, s.y, k > 0.4 ? WHITE : C[5]);
          p.glow(s.x, s.y, 4, C[5], 0.4 * k);
        }
        if (t >= SNAP) p.glow(0, 0, 40 * Math.max(0, 1 - t / 0.85), C[3], 0.45 * Math.exp(-(t - SNAP) * 5) * (f % 2 ? 0.7 : 1));
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/explosions/cartoon-pow.js
  var cartoon_pow_exports = {};
  __export(cartoon_pow_exports, {
    create: () => create4,
    meta: () => meta4
  });

  // vendor/pixelfx/src/fx/explosions/_lib.js
  var OUTLINE2 = hex("#1a1422");
  var SOOT3 = hex("#0d0a12");
  var SOOT23 = hex("#17121d");
  function stone(c) {
    c = hex(c);
    return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
  }
  var fireRamp = (F) => [F[7], F[6], F[5], F[4], F[3], F[2], F[1], mix(F[1], F[0], 0.5), F[0]];
  function fireBall(p, q, FR) {
    const k = q.life / q.max, age = 1 - k, n = FR.length, x = q.x, y = q.y;
    const heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
    const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = FR[idx];
    if (idx >= n - 2) return p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
    p.circle(x, y, r, FR[Math.min(n - 1, idx + (idx <= 2 ? 3 : 2))]);
    p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, FR[Math.max(0, idx - 1)]);
    if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
  }
  function drawPs(p, ps, layer, FR) {
    const all = ps.list, fires = [], rest = [];
    for (const q of all) (q.k === P.FIRE ? fires : rest).push(q);
    const back = layer === "back";
    if (!back) {
      for (const q of fires) if (q.delay <= 0 && !(q.flag & PF.BACK)) fireBall(p, q, FR);
    }
    ps.list = rest;
    ps.draw(p, layer);
    ps.list = all;
    if (back) {
      for (const q of fires) if (q.delay <= 0 && q.flag & PF.BACK) fireBall(p, q, FR);
    }
  }
  var LIFTS = /* @__PURE__ */ new Set([P.SMOKE, P.DUST, P.FIRE, P.EMBER, P.VAPOUR]);
  function draft(ps, dt, { x = 0, top = -Infinity, w = 12, up = 150, squeeze: squeeze2 = 4, pull = 0, low = 10, reach = 100, k = 1 }) {
    if (k <= 0) return;
    for (const q of ps.list) {
      if (q.delay > 0 || !LIFTS.has(q.k) || q.y < top) continue;
      const dx = q.x - x, ax = Math.abs(dx), u = ax / w;
      if (u < 1) {
        const f = (1 - u * u) * k;
        q.vy -= up * f * dt;
        q.vx -= dx * squeeze2 * f * dt;
      }
      if (pull && q.y > -low && ax > w * 0.4 && ax < reach) q.vx -= Math.sign(dx) * pull * k * (1 - ax / reach) * dt;
    }
  }
  function cull(ps, x0, y0, x1, y1) {
    const L = ps.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      if (q.x < x0 || q.x > x1 || q.y < y0 || q.y > y1) L.splice(i, 1);
    }
  }
  var SOFT2 = /* @__PURE__ */ new Set([P.SMOKE, P.DUST, P.VAPOUR]);
  function pool(p, x, y, rx, ry, c, k) {
    if (k <= 4e-3 || rx < 1 || ry < 0.5) return;
    p.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
      const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
      if (d >= 1) return;
      const f = 1 - Math.sqrt(d);
      out.l = c;
      out.k = f * f * k;
    });
  }
  var heatRamp = (FR) => [...FR.slice(0, 8), mix(FR[8], SOOT3, 0.3), mix(FR[8], SOOT3, 0.65)];
  function scorch2(p, HR, t, rx0, cool, fade, rows2 = 3) {
    if (fade <= 0) return;
    const rx = rx0 * Math.min(1, t / 0.08), ry = rows2 + 1.5, n = HR.length;
    for (let y = 0; y < rows2; y++)
      for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
        const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 1) continue;
        const k = rand(x * 31 + y, 3), T = Math.pow(clamp(1 - t / cool), 1.4) * (1.25 - d) - k * 0.35;
        const crack = k > 0.88 && d < 0.85 ? Math.pow(clamp(1 - t / (cool * 2)), 1.2) * (1.15 - d) * 0.8 : 0, H2 = Math.max(T, crack);
        if (H2 > 0.06) {
          const c = HR[Math.min(n - 1, Math.floor((1 - Math.min(1, H2)) * (n - 1)))];
          p.dot(x, y, c, fade);
          if ((x & 3) === 0 || crack > T) p.glow(x + 0.5, y, 6, c, 0.18 * H2 * fade);
        } else p.dot(x, y, d < 0.5 ? SOOT3 : SOOT23, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * fade);
      }
  }
  function rock(p, b, st, FR) {
    const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4, heat2 = b.heat ?? 0;
    p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
      const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
      if (d > r + 0.9) return;
      out.a = fade;
      if (d > r) return OUTLINE2;
      const lit = dx * lx + dy * ly;
      if (heat2 > 0.08) {
        const g = heat2 * (1.1 - d / (r + 0.5)) + (lit > 0.3 ? heat2 * 0.45 : 0);
        if (g > 0.5) return FR[g > 1 ? 1 : g > 0.8 ? 2 : g > 0.62 ? 3 : 4];
        if (g > 0.32) return FR[5];
      }
      return lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    });
    if (heat2 > 0.05) p.glow(b.x, b.y, r * 2 + 3, FR[3], 0.32 * heat2 * fade);
  }
  function glowDome(p, x, y, R5, w, c, k, box2 = [-Infinity, -Infinity, Infinity, Infinity]) {
    if (k <= 4e-3 || w < 1) return;
    p.shade(Math.max(box2[0], x - R5 - w), Math.max(box2[1], y - R5 - w), Math.min(box2[2], x + R5 + w), Math.min(box2[3], y + 0.5), (px, py, out) => {
      const d = Math.abs(Math.hypot(px - x, py - y) - R5) / w;
      if (d >= 1) return;
      out.l = c;
      out.k = (1 - d) * (1 - d) * k;
    });
  }
  function trail(p, pts, t, FR, SM2, life = 0.5, w = 1, heat2 = 1) {
    let lx = NaN, ly = NaN;
    for (let i = pts.length - 1; i >= 0; i--) {
      const q = pts[i], age = (t - q.t) / life;
      if (age >= 1) break;
      if (Math.hypot(q.x - lx, q.y - ly) < 1.6) continue;
      lx = q.x;
      ly = q.y;
      const r = w * (0.7 + age * 2.6);
      if (age < 0.12 * heat2) p.circle(q.x, q.y - age * 6, r * 0.8, FR[age < 0.05 ? 3 : 5]);
      else p.disc(q.x, q.y - age * 6, r, SM2[Math.min(SM2.length - 1, 1 + Math.floor(age * 3))], 0.55 * (1 - age));
    }
  }
  function dome(p, F, x, r, k) {
    const e = 1.4 / r;
    p.shade(x - r - 1.5, -r - 1.5, x + r + 1.5, 0.5, (px, py) => {
      const d = Math.hypot(px - x, py) / r;
      if (d > 1 + e) return;
      return d > 1 ? F[2] : d > 0.8 ? k > 0.45 ? F[6] : F[5] : d > 0.5 ? k > 0.45 ? WHITE : F[6] : k > 0.2 ? WHITE : F[6];
    });
  }
  function lobe(p, x, y, r, FR, SM2, fire, glow2, a, z = 0, dark = 0, style = 0) {
    if (r < 0.7 || a <= 0.01) return;
    const n = FR.length, m = SM2.length, back = z < -0.35 ? 1 : 0, rim = 1 - Math.min(0.35, 1.6 / r), seam = 1 - Math.min(0.3, 1.3 / r);
    const D42 = (i) => SM2[Math.min(m - 1, i + back + dark)], soft = 0.55 + 0.4 * (1 - Math.min(1, a));
    const px = (lx, ly, sx, sy) => {
      const dx = (lx - x) / r, dy = (ly - y) / r, d2 = dx * dx + dy * dy;
      if (d2 > 1) return;
      const d = Math.sqrt(d2), nz = Math.sqrt(1 - d2), sky = -0.5 * dx - 0.66 * dy + 0.56 * nz;
      const v = fire * (1.32 - 0.78 * d) + 0.14 * sky * fire;
      let c, k = 0, solid = false;
      if (v > 0.44) {
        let i = Math.min(n - 3, Math.max(0, Math.floor((1.3 - v) * (n - 1) * 0.78)));
        if (d > seam) i = Math.min(6, Math.max(4, i + 2));
        else if (d > seam - 0.22) i = Math.min(n - 3, i + 1);
        c = FR[i];
        k = 0.05 * fire;
        solid = true;
      } else if (style) {
        const lam = -0.42 * dx - 0.78 * dy + 0.46 * nz;
        if (lam > 0.66 && d > 0.4) c = D42(0);
        else if (lam > 0.16) c = D42(1);
        else if (lam > -0.3) c = D42(2);
        else {
          c = D42(lam < -0.64 ? 4 : 3);
          const g = glow2 * (0.6 + 0.4 * dy);
          if (g > 0.55) c = FR[g > 0.8 ? 5 : 6], k = 0.08 * g;
          else if (g > 0.34) c = mix(c, FR[6], 0.6);
          else if (g > 0.16) c = mix(c, FR[7], 0.45);
        }
      } else {
        const g = glow2 * (0.82 * dy + 0.3 * nz);
        if (g > 0.45) c = FR[g > 0.66 ? 4 : 5], k = 0.1 * glow2;
        else if (g > 0.3) c = FR[6];
        else if (g > 0.2) c = FR[7];
        else {
          const s = sky * 0.5 + 0.5;
          c = D42(s > 0.8 ? 0 : s > 0.62 ? 1 : s > 0.42 ? 2 : s > 0.22 ? 3 : 4);
        }
      }
      p.blendPx(sx, sy, c, solid || d <= rim ? a : a * soft);
      if (k > 0) p.add(sx, sy, c, k);
    };
    if (p.sn !== 0 || p.cs !== 1) return p.each(x - r, y - r, x + r, y + r, px);
    const ax = p.tx + (x - r) * p.fx, bx = p.tx + (x + r) * p.fx;
    const sx0 = Math.max(p.ox, Math.floor(Math.min(ax, bx))), sx1 = Math.min(p.ox + p.w - 1, Math.ceil(Math.max(ax, bx)));
    const sy0 = Math.max(p.oy, Math.floor(p.ty + y - r)), sy1 = Math.min(p.oy + p.h - 1, Math.ceil(p.ty + y + r));
    for (let sy = sy0; sy <= sy1; sy++) {
      const ly = sy + 0.5 - p.ty, q = (ly - y) / r;
      if (q * q >= 1) continue;
      const hw = r * Math.sqrt(1 - q * q), cx = p.tx + x * p.fx;
      for (let sx = Math.max(sx0, Math.floor(cx - hw - 0.5)), e = Math.min(sx1, Math.ceil(cx + hw)); sx <= e; sx++) px((sx + 0.5 - p.tx) * p.fx, ly, sx, sy);
    }
  }
  var Plume = class {
    constructor(R5, o = {}) {
      this.o = o = {
        x: 0,
        y: -20,
        rise: 100,
        tau: 1.2,
        drift: 4,
        tube: [8, 20],
        ring: [1, 18],
        grow: 0.9,
        n: 40,
        size: [5, 10],
        swell: 0.5,
        spin: 2.4,
        spinTau: 1.6,
        heat: 1.15,
        cool: 0.45,
        under: 0.5,
        tilt: 0.2,
        squash: 0.7,
        fade: [4, 6],
        glow: 1,
        spread: 10,
        style: 0,
        inner: false,
        hollow: false,
        fray: null,
        ...o
      };
      this.R = R5;
      this.t = 0;
      this.roll = 0;
      this.onFray = null;
      this.lobes = Array.from({ length: o.n }, (_, i) => ({
        th: TAU * ((i * 0.618034 + R5.range(-0.08, 0.08)) % 1),
        ph: TAU * (i + R5.range(-0.35, 0.35)) / o.n,
        j: R5.range(-0.55, 0.12),
        s: R5.range(o.size[0], o.size[1]),
        h: R5.range(-0.22, 0.08),
        dx: R5.range(-1, 1),
        dy: R5.range(-1, 0.4),
        f: R5.range(-0.9, 0.5),
        gv: R5.range(0.55, 1.15)
      }));
    }
    shape(t = this.t) {
      const o = this.o, u = Math.max(0, t), g = 1 - Math.exp(-u / o.grow);
      return { x: o.x, y: o.y - o.rise * (1 - Math.exp(-u / o.tau)) - o.drift * u, tube: o.tube[0] + (o.tube[1] - o.tube[0]) * g, ring: o.ring[0] + (o.ring[1] - o.ring[0]) * g, g };
    }
    hot(t = this.t) {
      return clamp(this.o.heat - this.o.cool * t + 0.3);
    }
    /** How strongly the inside still glows (0..1), lingering well after the fire has gone. */
    ember(t = this.t) {
      return clamp((this.o.heat - this.o.cool * t + 1) / 1.1);
    }
    // where every lobe is at time t
    lobesAt(t) {
      const o = this.o, S = this.shape(t), base = o.heat - o.cool * t, span = S.ring + S.tube || 1, list = [];
      for (const q of this.lobes) {
        const fade = 1 - smooth(o.fade[0] + q.f, o.fade[1] + q.f * 0.5, t), loose = Math.pow(smooth(o.fade[0] - 1.8 + q.f, o.fade[1], t), 1.5) * o.spread;
        if (fade <= 0) continue;
        const th = q.th - this.roll, rt = S.tube * (1 + q.j), rho = S.ring + rt * Math.cos(th), up = Math.sin(th);
        const X = rho * Math.cos(q.ph), Z = rho * Math.sin(q.ph);
        const heat2 = base + q.h - 0.18 * Math.max(0, Math.cos(th)) * clamp(t * 2) + o.under * Math.max(0, -up) * clamp(base + 0.6);
        const r = q.s * (0.5 + 0.5 * S.g) * (1 + o.swell * clamp(1 - heat2)) * (1 + 0.35 * (1 - fade));
        list.push({ x: S.x + X + q.dx * loose, y: S.y - rt * up * o.squash + Z * o.tilt + q.dy * loose, z: Z / span, up, out: Math.cos(th), heat: heat2, q, fade, r, d: Math.hypot(X, Z) / span, c: 1 - Math.min(1, Math.abs(X) / span) });
      }
      return list.sort((a, b) => a.z - b.z);
    }
    update(dt) {
      const o = this.o;
      this.t += dt;
      this.roll += o.spin * (0.12 + 0.88 * Math.exp(-this.t / o.spinTau)) * dt;
      if (o.fray && this.onFray && this.t > o.fray[0] && this.t < (o.fray[2] ?? Infinity)) {
        const S = this.shape(), k = o.fray[1] * dt * smooth(o.fray[0], o.fray[0] + 1, this.t);
        for (const e of this.lobesAt(this.t)) {
          if (e.out < 0.2 || !this.R.chance(k * e.fade)) continue;
          const ux = e.x - S.x, uy = e.y - S.y, l = Math.hypot(ux, uy) || 1;
          this.onFray(e.x + ux / l * e.r * 0.6, e.y + uy / l * e.r * 0.6, e.r, ux / l, uy / l);
        }
      }
    }
    draw(p, FR, SM2, { mid } = {}) {
      const o = this.o, t = this.t;
      if (t >= o.fade[1] + 0.5) return;
      const S = this.shape(t), base = o.heat - o.cool * t, span = S.ring + S.tube || 1, list = this.lobesAt(t), age = clamp(t / o.fade[1]);
      const E = this.ember(t), reach = 0.3 + 1.15 * E;
      let drawn = false;
      for (const e of list) {
        if (!drawn && e.z >= 0 && mid) drawn = true, mid();
        const h = e.heat, fade = e.fade, fire = clamp((h - 0.2) / 0.75);
        const glow2 = o.inner ? E * clamp((reach - e.d) / 0.45) * (0.45 + 0.55 * Math.max(0, -e.up)) * e.q.gv * o.glow : clamp((base + 0.45) / 0.85) * o.glow * (0.4 + 0.35 * Math.max(0, -e.up) + 0.4 * e.c) * e.q.gv;
        lobe(p, e.x, e.y, e.r, FR, SM2, fire, glow2, fade * (0.82 + 0.18 * fire), e.z, (age > 0.72 ? 1 : 0) + (o.hollow && e.up < -0.35 ? 1 : 0), o.style);
        if (fire > 0.25) p.glow(e.x, e.y, e.r * 1.25 + 2, FR[2], 0.07 * fire);
      }
      if (!drawn && mid) mid();
      const hot = this.hot(t);
      if (hot > 0) p.glow(S.x, S.y, span * 1.8 + 14, FR[3], 0.32 * hot * o.glow);
      if (o.inner && E > 0.05) p.glow(S.x, S.y + S.tube * 0.3, span * (0.5 + 0.7 * E) + 8, FR[4], 0.22 * E * E);
    }
  };
  var Column = class {
    constructor(R5, o = {}) {
      this.R = R5;
      this.o = o = { w: 7, foot: 16, speed: 70, size: [5, 8], n: 18, sway: 2.5, fade: 0.5, style: 0, ...o };
      this.t = 0;
      this.lobes = [];
      this.acc = 0;
    }
    spawn(y) {
      const R5 = this.R, o = this.o;
      this.lobes.push({ y, x: R5.range(-1, 1), s: R5.range(o.size[0], o.size[1]), ph: R5.range(0, TAU), a: 0, v: R5.range(0.8, 1.2) });
    }
    update(dt, top, feed) {
      const o = this.o, L = Math.max(10, -top);
      this.t += dt;
      if (feed > 0) for (this.acc += dt * feed * o.n * (o.speed / L); this.acc > 1; this.acc--) this.spawn(-1);
      for (let i = this.lobes.length - 1; i >= 0; i--) {
        const b = this.lobes[i], u = clamp(-b.y / L);
        b.y -= o.speed * b.v * (0.45 + 0.55 * Math.min(1, -b.y / 24)) * dt;
        b.a = Math.min(1, b.a + dt * 4);
        if (b.y < top || feed <= 0 && (b.a -= dt * (2 - u)) <= 0) this.lobes.splice(i, 1);
      }
    }
    draw(p, top, FR, SM2, fire, glow2) {
      const o = this.o, L = Math.max(10, -top);
      const list = [...this.lobes].sort((a, b) => a.y - b.y);
      for (const b of list) {
        const u = clamp(-b.y / L), foot = Math.pow(1 - u, 4), w = o.w + o.foot * foot;
        const x = b.x * w * 0.45 + Math.sin(this.t * 1.7 + b.ph + u * 3) * o.sway * u;
        const r = b.s * (0.75 + 0.5 * foot + 0.35 * u) * Math.min(1, b.a * 1.5);
        const end = 1 - smooth(0.85, 1, u);
        lobe(p, x, b.y - r * 0.3 * foot, r, FR, SM2, clamp(fire * (1.1 - u * 0.9)), glow2 * smooth(0.55, 1, u), Math.min(1, b.a) * end * 0.9, 0, u > 0.5 ? 0 : 1, o.style);
      }
    }
  };

  // vendor/pixelfx/src/fx/explosions/cartoon-pow.js
  var meta4 = {
    name: "Cartoon POW",
    desc: "A comic-book hit: a jagged two-tone burst star slams in with a shake and boiling edges, POW! drops in letter by letter, action lines fly, then it all snaps away.",
    tags: ["cartoon", "comic", "pow", "hit", "impact", "text", "one-shot"],
    size: [184, 144],
    origin: [92, 72],
    duration: 1.05,
    loop: false,
    fps: 30,
    bg: "dark",
    options: { palette: ["#1a0e14", "#6e1a12", "#c8361a", "#f47a24", "#ffc23c", "#fff07a", "#ffffff"], text: "POW!", seed: 5 }
  };
  var N2 = 14;
  var IN = 0.05;
  var GO = 0.66;
  var END = 0.8;
  function create4(o) {
    const C = fit(o.palette, 7), R5 = new Rng(o.seed), INK6 = C[0];
    const ps = new Particles({ rng: R5, sparks: [C[6], C[5], C[4], C[3]] });
    const spikes2 = Array.from({ length: N2 * 2 }, (_, i) => ({ r: i % 2 ? R5.range(0.5, 0.6) : R5.range(0.85, 1.05), j: R5.next() * 100 }));
    const lines = Array.from({ length: 16 }, (_, i) => ({ a: (i + R5.range(0.2, 0.8)) / 16 * TAU, r: R5.range(0.92, 1.08), L: R5.range(10, 17), t0: R5.range(0, 0.06) }));
    let t = 0, popped = false, burst2 = false;
    return {
      update(dt) {
        t += dt;
        if (!burst2 && t >= IN) {
          burst2 = true;
          for (let i = 0; i < 22; i++) {
            const a = R5.range(0, TAU), sp = R5.range(180, 360);
            ps.spawn(P.SPARK, Math.cos(a) * 14, Math.sin(a) * 10, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.12, 0.3));
          }
        }
        if (!popped && t >= GO) {
          popped = true;
          for (let i = 0; i < 14; i++) {
            const a = R5.range(0, TAU), sp = R5.range(60, 150);
            ps.spawn(P.STAR, Math.cos(a) * 26, Math.sin(a) * 18, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.25, 0.42), R5.pick([C[6], C[5], C[4]]), R5.range(1.2, 2.4));
          }
        }
        ps.update(dt);
        cull(ps, -meta4.origin[0] + 3, -meta4.origin[1] + 3, meta4.size[0] - meta4.origin[0] - 3, meta4.size[1] - meta4.origin[1] - 3);
      },
      draw(p) {
        const k = clamp(t / IN);
        const s = t < IN ? 0.25 + 0.95 * ease.outCubic(k) : t < GO ? 1 + 0.18 * Math.exp(-(t - IN) * 18) * Math.cos((t - IN) * 40) : 1 - ease.inBack(clamp((t - GO) / (END - GO)), 2);
        const shake = t < 0.3 ? (1 - t / 0.3) * 2.2 : 0, sx = Math.round(Math.sin(t * 97) * shake), sy = Math.round(Math.cos(t * 83) * shake);
        if (s > 0.02) {
          const boil = Math.floor(t * 12), outer = 50 * s, rot = -0.1 + (t > GO ? (t - GO) * 3 : 0), M2 = N2 * 2;
          const rad2 = spikes2.map((q, i) => q.r * (1 + (rand(i, boil, 7) - 0.5) * 0.08));
          p.shade(sx - outer - 4, sy - outer - 4, sx + outer + 4, sy + outer + 4, (x2, y) => {
            const dx = x2 - sx, dy = (y - sy) / 0.82, d = Math.hypot(dx, dy);
            let u = ((Math.atan2(dy, dx) - rot) / TAU % 1 + 1) % 1 * M2;
            const i = Math.floor(u) % M2, f = u - Math.floor(u), r = rad2[i] + (rad2[(i + 1) % M2] - rad2[i]) * f, e = d / r;
            if (e > outer + 2.5) return;
            if (e > outer) return INK6;
            if (e > outer * 0.66 + 2) return dx * 0.6 + dy * 0.8 > outer * 0.25 && (Math.floor(x2) + Math.floor(y) * 2) % 4 === 0 && Math.floor(y) % 2 === 0 ? C[4] : C[5];
            if (e > outer * 0.66) return INK6;
            return e > outer * 0.44 ? C[3] : C[4];
          });
          p.glow(sx, sy, outer * 1.3, C[5], 0.3 * Math.min(1, s));
        }
        for (const q of lines) {
          const u = (t - IN - q.t0) / 0.32;
          if (u <= 0 || u >= 1) continue;
          const r0 = (46 + 22 * ease.outCubic(u)) * q.r, L = q.L * 0.7 * (1 - u), ca = Math.cos(q.a), sa = Math.sin(q.a) * 0.82;
          p.line(ca * r0, sa * r0, ca * (r0 + L), sa * (r0 + L), (v) => v < 0.5 ? WHITE : C[5]);
        }
        const ru = (t - IN) / 0.24;
        if (ru > 0 && ru < 1) p.ring(0, 0, 30 + 34 * ease.outCubic(ru), Math.max(1, 2.5 * (1 - ru)), ru < 0.4 ? WHITE : C[5], 1.1 - ru);
        const word = String(o.text ?? "POW!"), scale2 = 3, widths = [...word].map((ch) => p.measure(ch, { font: "big", scale: scale2 })[0]);
        let x = -widths.reduce((a, w) => a + w + scale2, -scale2) / 2;
        [...word].forEach((ch, i) => {
          const u = (t - IN - 0.04 - i * 0.05) / 0.12, away = clamp((t - GO) / (END - GO - 0.04));
          if (u > 0 && away < 1) {
            const drop = (1 - ease.outBack(clamp(u), 2.4)) * -14, y = Math.round(-11 + drop - i * 1.5 + sy + away * 6);
            const lx = Math.round(x + sx), a = 1 - away;
            for (let d = 4; d >= 1; d--) p.text(ch, lx + d, y + d, d >= 3 ? INK6 : C[1], { font: "big", scale: scale2, a, outline: d === 4 ? INK6 : void 0 });
            for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) p.text(ch, lx + ox, y + oy, INK6, { font: "big", scale: scale2, a });
            p.text(ch, lx, y, (gx, gy) => gy < 4 ? C[6] : gy < 6 ? C[5] : C[4], { font: "big", scale: scale2, a });
          }
          x += widths[i] + scale2;
        });
        ps.draw(p);
        if (t > IN && t < IN + 0.12) sparkle(p, sx + 34, sy - 22, 6 * (1 - (t - IN) / 0.12), C[6], C[5], 0.6);
      }
    };
  }

  // vendor/pixelfx/src/fx/pickups/collect-burst.js
  var collect_burst_exports = {};
  __export(collect_burst_exports, {
    create: () => create5,
    meta: () => meta5
  });

  // vendor/pixelfx/src/fx/pickups/_lib.js
  var SHADOW = hex("#100e17");
  var INK3 = hex("#0b0814");
  function glint(p, x, y, arm, c, k = 0.4, tip = scale(c, 0.8)) {
    const n = Math.round(arm), X = Math.floor(x), Y = Math.floor(y);
    if (n < 0) return;
    for (let d = 1; d <= n; d++) {
      const cc = d === n && n > 1 ? tip : c;
      p.px(X + d, Y, cc), p.px(X - d, Y, cc), p.px(X, Y + d, cc), p.px(X, Y - d, cc);
    }
    p.px(X, Y, n > 0 ? WHITE : c);
    p.glow(X + 0.5, Y + 0.5, 3 + n * 2.5, c, k);
  }

  // vendor/pixelfx/src/fx/pickups/collect-burst.js
  var meta5 = {
    name: "Collect burst",
    desc: "The moment of pickup: a white flash and a cross of light, a thin ring snapping out ahead of a softer one, twinkles thrown wide on curving paths that brake, hang and wink out.",
    tags: ["pickup", "collect", "burst", "sparkle", "reward", "one-shot"],
    size: [112, 108],
    origin: [56, 94],
    duration: 1.35,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"], seed: 3 }
  };
  var CY = -30;
  function create5(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), lights = new Lights();
    lights.add(0, CY, 36, C[5], 0.85, 0.32);
    lights.add(0, CY, 14, WHITE, 0.75, 0.08);
    const stars = Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * TAU + R5.range(-0.2, 0.2), sp = R5.range(145, 225) * (i % 3 === 0 ? 1.12 : 0.85);
      return { x: 0, y: CY, a, sp, turn: (i % 2 ? 1 : -1) * R5.range(2.5, 5), life: R5.range(0.75, 1.15), age: 0, size: i % 3 === 0 ? 2.6 : R5.range(1.2, 2), tr: [], c: i % 4 === 0 ? WHITE : i % 2 ? C[6] : C[5], ph: R5.range(0, TAU) };
    });
    const motes = Array.from({ length: 7 }, () => ({ x: R5.range(-8, 8), y: CY + R5.range(-4, 6), vy: -R5.range(12, 30), life: R5.range(0.5, 0.9), d: R5.range(0.05, 0.25), w: R5.range(0, TAU) }));
    let t = 0;
    return {
      update(dt) {
        t += dt;
        for (const s of stars) {
          if (s.age > s.life) continue;
          s.age += dt;
          s.tr.unshift([s.x, s.y]);
          if (s.tr.length > 4) s.tr.pop();
          s.a += s.turn * dt * Math.max(0, 1 - s.age * 1.5);
          s.sp -= s.sp * 4.3 * dt;
          s.x += Math.cos(s.a) * s.sp * dt;
          s.y += Math.sin(s.a) * s.sp * dt + 6 * s.age * dt;
          if (s.y > -2) s.y = -2, s.a = -Math.abs(s.a), s.sp *= 0.5;
        }
        lights.update(dt);
      },
      draw(p) {
        if (t < 0.07) p.circle(0, CY, 5.5 * (1 - t / 0.07) + 1, WHITE);
        if (t < 0.16) {
          const k = 1 - t / 0.16, L = 26 * ease.outCubic(Math.min(1, t / 0.03 + 0.4)) * k;
          for (const [dx, dy, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.6], [0, -1, 0.6]])
            p.line(0, CY, dx * L * l, CY + dy * L * l, (u) => u < 0.3 ? WHITE : u < 0.65 ? C[6] : C[5], (u) => (u < 0.5 ? 1 : (1 - u) * 2) * (0.5 + k));
          p.glow(0, CY, 20 * k + 4, C[5], 0.6 * k);
        }
        const u1 = t / 0.32;
        if (u1 < 1) {
          const r = 3 + 23 * ease.outExpo(u1);
          p.ring(0, CY, r, 1, u1 < 0.3 ? WHITE : C[6], 1.3 - u1 * 1.2);
          p.glowRing(0, CY, r, 4, C[5], 0.4 * (1 - u1));
        }
        const u2 = (t - 0.04) / 0.5;
        if (u2 > 0 && u2 < 1) {
          const r = 2 + 16 * ease.outCubic(u2);
          p.ring(0, CY, r, Math.max(1, 2.6 * (1 - u2)), C[5], 1 - u2);
        }
        for (const s of stars) {
          if (s.age > s.life) continue;
          const k = 1 - s.age / s.life, tw = 0.65 + 0.35 * Math.sin(s.age * 26 + s.ph);
          s.tr.forEach(([x, y], i) => i > 0 && p.dot(x, y, i < 2 ? C[5] : C[4], (1 - i / 4) * k * 1.4));
          if (k < 0.3 && Math.sin(s.age * 40 + s.ph) < 0) continue;
          glint(p, s.x, s.y, Math.round(s.size * tw * Math.min(1, k * 2.5)), s.c, 0.45 * k);
        }
        for (const m of motes) {
          const a = t - m.d;
          if (a < 0 || a > m.life) continue;
          const k = 1 - a / m.life, x = m.x + Math.sin(a * 6 + m.w) * 1.5, y = m.y + m.vy * a;
          p.dot(x, y, k > 0.5 ? C[6] : C[5], k * 1.5);
          p.glow(x + 0.5, y + 0.5, 3, C[5], 0.3 * k);
        }
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/arcane/mana-burst.js
  var mana_burst_exports = {};
  __export(mana_burst_exports, {
    create: () => create6,
    meta: () => meta6
  });

  // vendor/pixelfx/src/fx/arcane/_lib.js
  var BAYER3 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  var CROSS3 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var bayer = (x, y) => BAYER3[(Math.floor(y) & 3) << 2 | Math.floor(x) & 3];
  function tone(R5, I, x, y, lo = 0.06, sharp = 0) {
    const b = bayer(x, y);
    if (I < lo && b > I / lo) return 0;
    const n = R5.length - 1, f = clamp(I) * n;
    let i = Math.floor(f);
    const q = sharp > 0 ? clamp((f - i - 0.5) / (1 - sharp) + 0.5) : f - i;
    if (q > b) i = Math.min(n, i + 1);
    return R5[i];
  }
  function mote(p, x, y, vx, vy, c, size = 1, k = 1, glow2 = 0.4) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(16, 0.5 + sp * 0.026) * size, a = k < 0.35 ? k / 0.35 : 1;
    if (len2 > 1.2) p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(c, 0.55), a);
    p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, c, a);
    if (glow2 > 0) p.glow(x, y, 2.5 + size, c, glow2 * k);
  }
  function streak(p, x, y, vx, vy, c, a = 1, maxLen = 7, glow2 = 0.4) {
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, L = clamp(sp / 30, 1, maxLen);
    for (let d = L; d >= 0; d -= 0.5) p.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? c : scale(c, 0.6), (d < L * 0.5 ? 1 : 1.2 - d / L) * a);
    if (glow2 > 0) p.glow(x, y, 4, c, glow2 * a);
  }
  function floorRing(p, cx, cy, r, sy, c, a = 1, keep2 = null) {
    if (r < 0.5) return;
    const fc = typeof c === "function", fa = typeof a === "function", ry = r * sy;
    p.shade(cx - r - 1, cy - ry - 1, cx + r + 1, cy + ry + 1, (x, y, o) => {
      const nx = (x - cx) / r, ny = (y - cy) / Math.max(0.3, ry), d = Math.hypot(nx, ny);
      if (d < 1e-6) return;
      const g = Math.hypot(nx / r, ny / Math.max(0.3, ry)) / d;
      if (Math.abs(d - 1) / g > 0.5) return;
      const ang = Math.atan2(ny, nx);
      if (keep2 && !keep2(ang)) return;
      o.c = fc ? c(ang) : c;
      o.a = fa ? a(ang) : a;
    });
  }
  var GLYPHS = [
    [".#.", "#.#", ".#.", ".#.", "#.#"],
    ["#.#", "#.#", ".#.", "#.#", "#.#"],
    ["##.", "#.#", "##.", "#..", "#.."],
    ["#..", "#.#", "###", "#.#", "..#"],
    [".##", "#..", ".#.", "..#", "##."],
    ["###", ".#.", "###", ".#.", ".#."],
    ["#.#", "###", "#.#", "..#", "..#"],
    [".#.", ".##", ".#.", "##.", ".#."]
  ];
  function glyph(p, i, x, y, c, a = 1, under = 0) {
    const g = GLYPHS[(i % GLYPHS.length + GLYPHS.length) % GLYPHS.length], X = Math.round(x) - 1, Y = Math.round(y) - g.length + 1;
    if (under) p.sprite(g, {}, X, Y + 1, { tint: under, a });
    p.sprite(g, {}, X, Y, { tint: c, a });
  }
  var SIGILS = [
    ["..#..", ".#.#.", "#.#.#", "..#..", ".###.", "..#..", ".#.#."],
    ["#...#", ".#.#.", "..#..", ".###.", "..#..", ".#.#.", "#...#"],
    ["#....", "##...", "#.#..", "#..#.", "#.#..", "##...", "#...."],
    ["..#..", "#.#.#", ".###.", "..#..", "..#..", ".#.#.", "#...#"],
    ["#.#.#", "#.#.#", "#####", "..#..", "..#..", "..#..", ".###."],
    ["#...#", "##.##", "#.#.#", "#...#", "#.#.#", "##.##", "#...#"],
    ["..#..", ".#.#.", "#...#", ".#.#.", "..#..", "..#..", "..#.."],
    ["#..#.", "#.#..", "##...", "#....", "##...", "#.#..", "#..#."]
  ];
  function sigil(p, i, x, y, c, a = 1, edge = 0) {
    const g = SIGILS[(i % SIGILS.length + SIGILS.length) % SIGILS.length], X = Math.round(x) - 2, Y = Math.round(y) - 3;
    if (edge) for (const [dx, dy] of CROSS3) p.sprite(g, {}, X + dx, Y + dy, { tint: edge, a });
    p.sprite(g, {}, X, Y, { tint: c, a });
  }

  // vendor/pixelfx/src/fx/arcane/mana-burst.js
  var CY2 = -28;
  var GATHER = 0.22;
  var N3 = 9;
  var meta6 = {
    name: "Mana burst",
    desc: "Energy rushes into a point and blows out in a white flash and rings, flinging glowing runes that flare and pop into sparks one after another.",
    tags: ["arcane", "burst", "mana", "rune", "nova", "magic", "ground", "one-shot"],
    size: [208, 150],
    origin: [104, 124],
    duration: 1.8,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, seed: 9 }
  };
  function create6(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const runes = Array.from({ length: N3 }, (_, i) => {
      const a = i / N3 * TAU + R5.range(-0.25, 0.25) - Math.PI / 2, sp = R5.range(150, 210);
      return { g: i, x: 0, y: CY2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * (Math.sin(a) > 0 ? 0.42 : 0.85), pop: GATHER + 0.42 + i * 0.065 + R5.range(0, 0.05), popped: false, ph: R5.range(0, TAU) };
    });
    const pops = [];
    let t = 0, released = false;
    return {
      update(dt) {
        t += dt;
        if (t < GATHER - 0.03) {
          for (let i = 0; i < 2; i++) {
            const a = R5.range(0, TAU), D42 = R5.range(24, 52), T = R5.range(0.12, 0.18), v = D42 * 3 / (Math.exp(3 * T) - 1);
            const x = Math.cos(a) * D42, y = Math.min(-2, CY2 + Math.sin(a) * D42 * 0.85), l = Math.hypot(x, y - CY2) || 1;
            ps.spawn(P.STREAK, x, y, -x / l * v, (CY2 - y) / l * v, T, R5.chance(0.5) ? C[6] : C[5]);
          }
        }
        if (t >= GATHER && !released) {
          released = true;
          lights.add(0, CY2 - 12, 96, C[5], 1, 0.5);
          lights.add(0, CY2, 40, WHITE, 0.9, 0.1);
          for (let i = 0; i < 96; i++) {
            const a = R5.range(0, TAU), sp = R5.range(100, 250), dn = Math.sin(a) > 0 ? 0.45 : 1;
            ps.spawn(R5.chance(0.65) ? P.MOTE : P.STAR, 0, CY2, Math.cos(a) * sp, Math.sin(a) * sp * dn, R5.range(0.25, 0.55), R5.pick([WHITE, C[6], C[5]]), R5.range(0.8, 1.8));
          }
          for (let i = 0; i < 20; i++) {
            const a = R5.range(0, TAU), sp = R5.range(130, 280);
            ps.spawn(P.SPARK, 0, CY2, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.45));
          }
        }
        if (released)
          for (const r of runes) {
            if (r.popped) continue;
            r.vx -= r.vx * 4.2 * dt;
            r.vy -= r.vy * 4.2 * dt + 8 * dt;
            r.x += r.vx * dt;
            r.y += r.vy * dt;
            if (R5.chance(0.35)) ps.spawn(P.MOTE, r.x + R5.range(-1.5, 1.5), r.y, r.vx * 0.2 + R5.range(-10, 10), r.vy * 0.2 - R5.range(5, 25), R5.range(0.2, 0.4), C[5], 0.5);
            if (t >= r.pop) {
              r.popped = true;
              pops.push({ t, x: r.x, y: r.y });
              lights.add(r.x, r.y, 34, C[5], 0.9, 0.22);
              lights.add(r.x, r.y, 12, WHITE, 0.8, 0.06);
              for (let i = 0; i < 9; i++) {
                const a = R5.range(0, TAU), sp = R5.range(70, 200);
                ps.spawn(P.SPARK, r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp - 40, R5.range(0.15, 0.4));
              }
              for (let i = 0; i < 5; i++) {
                const a = R5.range(0, TAU), sp = R5.range(20, 80);
                ps.spawn(i % 2 ? P.STAR : P.MOTE, r.x, r.y, Math.cos(a) * sp, Math.sin(a) * sp - 20, R5.range(0.3, 0.6), R5.pick([WHITE, C[6]]), R5.range(0.8, 1.6));
              }
            }
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const k = t < GATHER ? 0.4 * (t / GATHER) : Math.max(0, 1 - (t - GATHER) / 1.1);
        if (k > 0) p.glow(0, -1, 50, C[4], 0.3 * k);
      },
      draw(p) {
        if (t < GATHER) {
          const k = t / GATHER, r = 1 + 3.5 * k * k;
          p.circle(0, CY2, r + 1.2, C[4]);
          p.circle(0, CY2, r, C[6]);
          p.circle(0, CY2, r * 0.5, WHITE);
          p.glow(0, CY2, 10 + 20 * k, C[5], 0.4 + 0.4 * k);
          const q = clamp((t - GATHER * 0.35) / (GATHER * 0.65));
          if (q > 0 && q < 1) p.ring(0, CY2, r + 2 + 16 * (1 - ease.outCubic(q)), 1, q > 0.6 ? WHITE : C[6], 1 - q * 0.5);
        } else {
          const q = (t - GATHER) / 0.6;
          if (q < 1) {
            const e = ease.outCubic(q);
            if (q < 0.12) {
              p.circle(0, CY2, 12 * (1 - q / 0.12) + 2, C[5]);
              p.circle(0, CY2, 12 * (1 - q / 0.12), WHITE);
            }
            if (q < 0.32) flare(p, 0, CY2, 30 * (1 - q / 0.32) + 4, 1 - q / 0.32, C);
            p.ring(0, CY2, 4 + 62 * e, Math.max(1, 5 * (1 - q)), q < 0.2 ? WHITE : C[6], (v, ang) => CY2 + Math.sin(ang) * (4 + 62 * e) > 0 ? 0 : 1.2 - q);
            p.ring(0, CY2, 2 + 38 * ease.outCubic(Math.min(1, q * 1.4)), Math.max(1, 2 * (1 - q)), C[5], (v, ang) => CY2 + Math.sin(ang) * 40 > 0 ? 0 : 1 - q);
            p.glow(0, CY2, 60 * (0.4 + 0.6 * e), C[5], 0.9 * (1 - q));
          }
        }
        for (const r of runes) {
          if (!released || r.popped) continue;
          const left = r.pop - t, hot = t - GATHER < 0.08 || left < 0.06, bob2 = Math.sin(t * 9 + r.ph) * 0.6;
          sigil(p, r.g, r.x, r.y + bob2, hot ? WHITE : C[6], 1, hot ? C[4] : C[3]);
          p.glow(r.x, r.y + bob2, 10, C[5], hot ? 0.7 : 0.35);
          if (left < 0.06) sparkle(p, r.x, r.y + bob2, 3 + 4 * (1 - left / 0.06), C[6], C[5], 0.5);
        }
        for (const q of pops) {
          const k = (t - q.t) / 0.32;
          if (k >= 1) continue;
          if (k < 0.35) flare(p, q.x, q.y, 11 * (1 - k / 0.35) + 2, 1 - k / 0.35, C);
          p.ring(q.x, q.y, 2 + 11 * ease.outCubic(k), Math.max(1, 2 * (1 - k)), k < 0.3 ? WHITE : C[6], 1.15 - k);
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/ice/snowflake-burst.js
  var snowflake_burst_exports = {};
  __export(snowflake_burst_exports, {
    create: () => create7,
    meta: () => meta7
  });

  // vendor/pixelfx/src/fx/ice/_lib.js
  function flakeDesign(R5) {
    const n = R5.int(1, 3), branches = [];
    for (let i = 0; i < n; i++) branches.push([0.38 + 0.4 * (i + R5.range(0.2, 0.8)) / n, R5.range(0.24, 0.36) * (1 - i * 0.15)]);
    return { branches, plate: R5.chance(0.45), fork: R5.chance(0.45) };
  }
  function snowflake(p, x, y, r, rot, d, C, opts = {}) {
    const n = C.length, a = opts.a ?? 1, hot = opts.hot ?? 0;
    rot = Math.round(rot / (Math.PI / 18)) * (Math.PI / 18);
    if (r < 1.2) {
      p.dot(x, y, WHITE, a);
      return;
    }
    if (r < 2.6) {
      const pose9 = Math.floor((rot % (Math.PI / 3) + Math.PI / 3) / (Math.PI / 6)) % 2;
      const pts = pose9 ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [-1, -1], [1, -1], [-1, 1]];
      for (const [dx, dy] of pts) p.dot(x + dx, y + dy, hot > 0.5 ? WHITE : C[n - 3], a);
      p.dot(x, y, WHITE, a);
      p.glow(x, y, 4, C[n - 3], 0.2 * a);
      return;
    }
    const arm = hot > 0.5 ? WHITE : C[n - 2], br = hot > 0.5 ? C[n - 2] : C[n - 3], big = r >= 7;
    const branches = r < 4 ? [] : big ? d.branches.slice(0, 2) : [[0.58, 0.36]];
    for (let k = 0; k < 6; k++) {
      const g = rot + k * TAU / 6, ca = Math.cos(g), sa = Math.sin(g);
      p.line(x, y, x + ca * r, y + sa * r, arm, a);
      for (const [u, l] of branches) {
        const bx = x + ca * r * u, by = y + sa * r * u, bl = Math.max(1, r * l);
        for (const s of [-1, 1]) p.line(bx, by, bx + Math.cos(g + s * Math.PI / 3) * bl, by + Math.sin(g + s * Math.PI / 3) * bl, br, a);
      }
      if (d.fork && big && !d.plate)
        for (const s of [-1, 1]) p.dot(x + ca * r + Math.cos(g + s * 0.9) * 1.2, y + sa * r + Math.sin(g + s * 0.9) * 1.2, br, a);
      p.dot(x + ca * r, y + sa * r, WHITE, a);
    }
    if (d.plate && big) {
      const q = r * 0.34;
      for (let k = 0; k < 6; k++) {
        const g0 = rot + Math.PI / 6 + k * TAU / 6, g1 = g0 + TAU / 6;
        p.line(x + Math.cos(g0) * q, y + Math.sin(g0) * q, x + Math.cos(g1) * q, y + Math.sin(g1) * q, C[n - 3], a);
      }
    }
    p.px(x, y, WHITE);
    p.glow(x, y, 3 + r * 1.2, C[n - 4], (0.14 + 0.35 * hot) * a);
    if (hot > 0.3) p.glow(x, y, 2 + r * 0.5, WHITE, 0.3 * hot * a);
  }
  function endBy(t, D42, ...systems) {
    const left = Math.max(1e-3, D42 - 0.05 - t);
    for (const sys of systems) for (const q of sys.list) if (q.life > left) q.life = left;
  }

  // vendor/pixelfx/src/fx/ice/snowflake-burst.js
  var meta7 = {
    name: "Snowflake burst",
    desc: "A cold pop: frost gathers and flashes white in a ring, then crisp six-armed snowflakes spin out, slow, twinkle and drift down to settle and melt.",
    tags: ["ice", "snow", "snowflake", "burst", "magic", "one-shot"],
    size: [140, 120],
    origin: [70, 106],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], count: 9, seed: 8 }
  };
  var POP = 0.16;
  var CY3 = -48;
  function create7(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
    const lights = new Lights();
    const flakes = [];
    const SIZES = [2, 0, 1, 0, 2, 0, 1, 0, 1];
    for (let i = 0; i < o.count; i++) {
      const z = SIZES[i % SIZES.length], r = z === 2 ? R5.range(9.5, 11.5) : z === 1 ? R5.range(6, 7.5) : R5.range(3, 4.5);
      const a = i / o.count * TAU + R5.range(-0.3, 0.3) + 0.4, sp = R5.range(80, 120) * (1.4 - r / 14);
      flakes.push({
        x: 0,
        y: CY3,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.85 - 20,
        r,
        rot: R5.range(0, TAU),
        w0: R5.sign() * R5.range(7, 12),
        w1: R5.sign() * R5.range(0.4, 1),
        d: flakeDesign(R5),
        life: R5.range(2.1, 2.8),
        age: 0,
        ph: R5.range(0, TAU),
        tw: R5.range(0.5, 0.85),
        tw0: R5.range(0.15, 0.6),
        rest: false,
        popped: false
      });
    }
    let t = 0, popped = false;
    const sz = (f) => f.r * Math.min(1, ease.outBack(clamp(f.age / 0.18), 2)) * Math.min(1, (f.life - f.age) / 0.35);
    return {
      update(dt) {
        t += dt;
        if (t < POP - 0.03 && R5.chance(0.8)) {
          const a = R5.range(0, TAU), D42 = R5.range(22, 44), T = R5.range(0.12, 0.16), v = D42 * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, Math.cos(a) * D42, CY3 + Math.sin(a) * D42, -Math.cos(a) * v, -Math.sin(a) * v, T, R5.chance(0.5) ? C[6] : C[5]);
        }
        if (!popped && t >= POP) {
          popped = true;
          lights.add(0, CY3, 44, WHITE, 0.8, 0.1);
          lights.add(0, CY3, 72, C[4], 0.5, 0.6);
          for (let i = 0; i < 22; i++) {
            const a = R5.range(0, TAU), sp = R5.range(80, 150);
            ps.spawn(P.MOTE, 0, CY3, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.25, 0.5), R5.chance(0.5) ? C[6] : C[5], R5.range(0.6, 1));
          }
          for (let i = 0; i < 18; i++) {
            const a = R5.range(-Math.PI, 0.2), sp = R5.range(30, 110);
            ps.spawn(P.FLAKE, 0, CY3, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1, 1.6), R5.chance(0.6) ? WHITE : C[6], R5.range(0.5, 1.5));
          }
          for (let i = 0; i < 12; i++) {
            const a = R5.range(0, TAU), d = R5.range(10, 44);
            ps.spawn(P.STAR, Math.cos(a) * d, CY3 + Math.sin(a) * d * 0.85, 0, R5.range(2, 6), R5.range(0.3, 0.6), R5.chance(0.5) ? WHITE : C[6], R5.range(0.8, 2.2), R5.range(0.08, 1.6));
          }
        }
        if (popped)
          for (const f of flakes) {
            f.age += dt;
            if (f.age >= f.life) continue;
            if (!f.rest) {
              f.vx -= f.vx * 2.8 * dt;
              f.vy -= f.vy * 2.8 * dt - 26 * dt;
              f.x += f.vx * dt + Math.sin(t * 1.8 + f.ph) * 5 * dt;
              f.y += f.vy * dt;
              f.rot += (f.w1 + (f.w0 - f.w1) * Math.exp(-f.age * 2.5)) * dt;
              if (f.y > -sz(f) * 0.3) {
                f.rest = true;
                f.y = -1;
                f.life = Math.min(f.life, f.age + 0.6);
              }
            }
            if (!f.popped && f.life - f.age < 0.1) {
              f.popped = true;
              for (let i = 0; i < 2; i++) ps.spawn(P.STAR, f.x + R5.range(-2, 2), f.y + R5.range(-2, 2), R5.range(-6, 6), -R5.range(2, 8), R5.range(0.2, 0.4), R5.chance(0.5) ? WHITE : C[6], R5.range(0.8, 1.6));
            }
          }
        ps.update(dt);
        lights.update(dt);
        endBy(t, meta7.duration, ps);
      },
      draw(p) {
        if (t < POP) {
          const k = t / POP;
          snowflake(p, 0, CY3, 1 + 3.2 * k * k, t * 20, flakes[0].d, C, { hot: k });
          p.glow(0, CY3, 8 + 14 * k, C[5], 0.3 + 0.4 * k);
        }
        const q = t - POP;
        if (q >= 0 && q < 0.4) {
          if (q < 0.07) p.circle(0, CY3, 6 * (1 - q / 0.07) + 1, WHITE);
          flare(p, 0, CY3, 28 * Math.pow(Math.max(0, 1 - q / 0.26), 1.5), 1 - q / 0.26, C);
          const e = ease.outCubic(q / 0.4), r = 5 + 34 * e;
          p.ring(0, CY3, r, Math.max(1, 2.4 * (1 - e)), q < 0.08 ? WHITE : q < 0.2 ? C[6] : C[5], 1.15 - e);
          p.glowRing(0, CY3, r, 5, C[5], 0.4 * (1 - e));
        }
        if (popped) p.glow(0, CY3, 46, C[4], 0.3 * (1 - smooth(POP, POP + 1.6, t)));
        for (const f of flakes) {
          if (!popped || f.age >= f.life) continue;
          const r = sz(f), tw = Math.max(0, Math.sin((f.age - f.tw0) / f.tw * TAU)) ** 8 * (f.age > f.tw0 ? 1 : 0);
          if (f.rest) {
            const L = Math.max(1, Math.round(r * 1.2 * ((f.life - f.age) / 0.6)));
            for (let i = -L; i <= L; i++) p.px(f.x + i, -1, Math.abs(i) === L ? C[5] : i === 0 ? WHITE : C[6]);
            p.glow(f.x, -1, 3 + L, C[4], 0.3);
            continue;
          }
          snowflake(p, f.x, f.y, r, f.rot, f.d, C, { hot: Math.max(tw, 1 - clamp(f.age / 0.12)) });
          p.glow(f.x, f.y, 6 + r * 1.4, C[4], 0.12);
          if (tw > 0.5) flare(p, f.x, f.y, (3 + r * 0.7) * tw, tw, C);
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/nature/healing-bloom.js
  var healing_bloom_exports = {};
  __export(healing_bloom_exports, {
    create: () => create8,
    meta: () => meta8
  });

  // vendor/pixelfx/src/fx/nature/_lib.js
  var MASK = new Uint8Array(64 * 64);
  var FACE = new Int8Array(64 * 64);
  var ROWS = 400;
  var RL = new Float32Array(ROWS);
  var RR = new Float32Array(ROWS);
  var RU = new Float32Array(ROWS);
  function drawLeaf(p, x, y, len2, wid, ang, fl, pal, alpha = 1) {
    const ca = Math.cos(ang), sa = Math.sin(ang), sq = Math.cos(fl), w = Math.max(0.55, Math.abs(sq) * wid), under = sq < 0;
    const R5 = Math.ceil(len2 / 2 + 2), X = Math.round(x), Y = Math.round(y);
    const inside2 = (i, j) => {
      const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
      if (u < 0 || u > len2) return 0;
      const half = w * Math.pow(Math.sin(Math.PI * u / len2), 0.75);
      return Math.abs(v) <= half ? v < 0 ? 1 : 2 : 0;
    };
    for (let j = -R5; j <= R5; j++)
      for (let i = -R5; i <= R5; i++) {
        const s = inside2(i, j);
        if (!s) {
          if (inside2(i - 1, j) || inside2(i + 1, j) || inside2(i, j - 1) || inside2(i, j + 1)) p.dot(X + i, Y + j, pal[0], alpha);
          continue;
        }
        const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
        const rib = Math.abs(v) < 0.5 && u > len2 * 0.12 && u < len2 * 0.88 && w > 1.2;
        p.dot(X + i, Y + j, rib ? pal[1] : s === 1 !== under ? pal[3] : pal[2], alpha);
      }
    p.dot(X - ca * (len2 / 2 + 1), Y - sa * (len2 / 2 + 1), pal[1], alpha);
  }

  // vendor/pixelfx/src/fx/nature/healing-bloom.js
  var meta8 = {
    name: "Healing bloom",
    desc: "A sprout pushes up and unfurls, a bud swells and opens round a glowing golden heart in a flare of healing light; its petals lift away one by one as motes.",
    tags: ["nature", "heal", "flower", "plant", "buff", "ground", "one-shot"],
    size: [124, 120],
    origin: [62, 108],
    duration: 3.3,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#0c1a10", "#173a1a", "#24582a", "#357a34", "#52a03e", "#86c84e", "#c4ec7a", "#f4ffd0"],
      petal: ["#4a1a3a", "#a8406e", "#ec8ab0", "#ffd8e8"],
      heart: ["#a8641a", "#f0b42e", "#ffe680", "#fffbe0"],
      seed: 4
    }
  };
  var STEM = 0.42;
  var BUD = 0.75;
  var OPEN = 1.05;
  var LIFT = 1.7;
  var WILT = 2.4;
  var H = 36;
  var NPET = 6;
  function cross2(p, x, y, L, C, a, glint2) {
    const X = Math.round(x), Y = Math.round(y), ins = (dx, dy) => dx === 0 && Math.abs(dy) <= L || dy === 0 && Math.abs(dx) <= L;
    for (let dy = -L - 1; dy <= L + 1; dy++)
      for (let dx = -L - 1; dx <= L + 1; dx++) {
        if (ins(dx, dy)) p.dot(X + dx, Y + dy, glint2 && !dx && !dy ? WHITE : dy < 0 || dx < 0 ? C[6] : C[5], a);
        else if (L > 1 && (ins(dx - 1, dy) || ins(dx + 1, dy) || ins(dx, dy - 1) || ins(dx, dy + 1))) p.dot(X + dx, Y + dy, C[2], a * 0.8);
      }
    p.glow(x, y, 5 + L * 2, C[6], 0.35 * a);
  }
  function create8(o) {
    const C = fit(o.palette, 8), Pt = fit(o.petal, 4), Ht = fit(o.heart, 4), R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [Ht[3], Ht[2], Ht[1], Ht[0]] });
    const lights = new Lights(), flying = [], glyphs = [];
    const petals = Array.from({ length: NPET }, (_, i) => ({ az: i / NPET * TAU + 0.3, off: i * 0.7 % 1, gone: false, at: LIFT + i * 0.37 % 1 * 0.55 }));
    let t = 0, popped = false, sprouted = false;
    const grow = () => ease.outCubic(clamp(t / STEM)) * (1 - ease.inCubic(clamp((t - WILT) / 0.6)));
    const sway = () => Math.sin(t * 2.6) * 1.4 * smooth(0.2, 0.6, t);
    const stem = () => {
      const g = grow(), pts = [];
      for (let i = 0; i <= 12; i++) {
        const s = i / 12;
        pts.push([Math.sin(s * 3.2) * 2.2 * s + sway() * s * s, (1 - g) * H * 1.1 - s * H]);
      }
      return pts;
    };
    const open = () => ease.outBack(clamp((t - BUD) / (OPEN - BUD)), 1.4);
    return {
      update(dt) {
        t += dt;
        const f = Math.min(1, dt * 120), top = stem()[12];
        if (!sprouted) {
          sprouted = true;
          for (let i = 0; i < 8; i++) ps.spawn(P.GRIT, R5.range(-3, 3), -1, R5.range(-40, 40), -R5.range(40, 100), R5.range(0.5, 0.8), R5.pick([C[2], C[3]]), 1);
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, R5.range(-3, 3), -1, R5.sign() * R5.range(10, 30), -R5.range(4, 10), R5.range(0.4, 0.6), C[3], R5.range(1.5, 2.5));
        }
        if (t > STEM && t < BUD && R5.chance(0.3 * f)) {
          const a = R5.range(0, TAU), d = R5.range(14, 26), x = top[0] + Math.cos(a) * d, y = top[1] - 3 + Math.sin(a) * d * 0.8;
          ps.spawn(P.STREAK, x, y, (top[0] - x) * 3.4, (top[1] - 3 - y) * 3.4, R5.range(0.18, 0.26), R5.chance(0.5) ? Ht[2] : C[6]);
        }
        if (!popped && t >= OPEN - 0.12) {
          popped = true;
          lights.add(top[0], top[1] - 3, 22, WHITE, 0.45, 0.08);
          lights.add(top[0], top[1] - 3, 70, Ht[2], 0.5, 0.8);
          for (let i = 0; i < 16; i++) {
            const a = R5.range(0, TAU), sp = R5.range(40, 120);
            ps.spawn(P.MOTE, top[0], top[1] - 3, Math.cos(a) * sp, Math.sin(a) * sp - 20, R5.range(0.4, 0.8), R5.chance(0.5) ? Ht[3] : C[7], 0.7);
          }
          for (let i = 0; i < 5; i++) ps.spawn(P.STAR, top[0] + R5.range(-10, 10), top[1] - R5.range(0, 14), 0, -6, R5.range(0.3, 0.6), Ht[3], R5.range(1, 2.4), R5.range(0, 0.3));
        }
        if (t > OPEN && t < WILT && R5.chance(0.13 * f)) glyphs.push({ x: R5.range(-22, 22), y: -R5.range(2, 36), t0: t, life: Math.min(R5.range(0.7, 1.1), meta8.duration - 0.05 - t), L: R5.chance(0.35) ? 3 : 2, seed: R5.next() * 9 });
        if (t > OPEN - 0.1 && t < WILT && R5.chance(0.35 * f)) ps.spawn(P.EMBER, R5.range(-20, 20), -R5.range(0, 8), R5.range(-6, 6), -R5.range(25, 55), Math.min(R5.range(0.6, 1.1), meta8.duration - 0.05 - t), R5.chance(0.6) ? C[6] : Ht[2], R5.chance(0.3) ? 2 : 1);
        for (let i = glyphs.length - 1; i >= 0; i--) if (t - glyphs[i].t0 > glyphs[i].life) glyphs.splice(i, 1);
        for (const q of petals)
          if (!q.gone && t >= q.at) {
            q.gone = true;
            const e = Math.PI / 2 - 0.15, dx = Math.sin(e) * Math.cos(q.az), L = 10;
            flying.push({ x: top[0] + dx * L * 0.6, y: top[1] - 3 - Math.cos(e) * L * 0.6, vx: dx * 30 + R5.range(-10, 10), vy: -R5.range(25, 45), a: Math.atan2(-Math.cos(e), dx), va: R5.range(-5, 5), fl: 0, vf: R5.range(5, 9), life: Math.min(R5.range(0.75, 1), meta8.duration - 0.45 - t), max: 0 });
            flying[flying.length - 1].max = flying[flying.length - 1].life;
          }
        for (let i = flying.length - 1; i >= 0; i--) {
          const q = flying[i];
          if ((q.life -= dt) <= 0) {
            ps.spawn(P.STAR, q.x, q.y, 0, -8, Math.min(0.35, meta8.duration - 0.05 - t), Pt[3], 1.8);
            flying.splice(i, 1);
            continue;
          }
          q.vx -= q.vx * 1.5 * dt;
          q.vy -= q.vy * 0.8 * dt + 10 * dt;
          q.x += q.vx * dt + Math.sin(q.fl) * 12 * dt;
          q.y += q.vy * dt;
          q.a += q.va * dt;
          q.fl += q.vf * dt;
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const bloom = smooth(OPEN - 0.15, OPEN + 0.2, t) * (1 - smooth(WILT - 0.2, WILT + 0.5, t)), top = stem()[12];
        for (let h = 0; h < 70; h += 7) p.glow(0, -h, 22, C[5], 0.12 * bloom * (1 - h / 80));
        const k = clamp((t - OPEN + 0.12) / 0.6);
        if (k > 0 && k < 1) band(p, 0, 0.5, 6 + 30 * ease.outCubic(k), 0.18, Math.max(1, 3 * (1 - k)), 1.1 - k, [C[3], C[5], Ht[2], Ht[3]], (g) => Math.sin(g) < 0);
        const fw = 6 + 16 * smooth(0, 0.8, t);
        for (let x = Math.floor(-fw); x <= fw; x++) {
          const u = Math.abs(x) / fw, a = Math.sqrt(1 - u) * smooth(0, 0.4, t) * (1 - smooth(WILT, WILT + 0.6, t));
          p.dot(x, 0, u < 0.3 ? C[6] : u < 0.65 ? C[5] : C[4], a);
          if (x % 5 === 0) p.glow(x, 0, 8, C[5], 0.2 * a * (1 - u));
        }
        if (t > BUD - 0.05) {
          for (const q of petals) if (Math.sin(q.az) < 0 && !q.gone) petal(p, q, top);
        }
        ps.draw(p, "back");
      },
      draw(p) {
        const pts = stem(), top = pts[12], g = grow();
        if (g > 0.02) {
          for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
            if (y1 > 0) continue;
            p.line(x0, y0, x1, y1, C[5]);
            p.line(x0 + 1, y0, x1 + 1, y1, C[3]);
          }
          for (const [i, sd, d] of [[4, -1, 0.1], [7, 1, 0.22]]) {
            const lk = ease.outBack(clamp((t - d - 0.12) / 0.3), 1.6) * (1 - smooth(WILT, WILT + 0.5, t) * 0.4), [x, y] = pts[i];
            if (lk <= 0 || y > -1) continue;
            const la = sd < 0 ? -2.6 + 0.4 * (1 - lk) : -0.55 - 0.4 * (1 - lk);
            drawLeaf(p, x + Math.cos(la) * 6 * lk, y + Math.sin(la) * 6 * lk, 12 * lk, 3.4, la, 0.25, [C[1], C[3], C[5], C[6]]);
          }
          if (t > STEM - 0.1 && t < OPEN - 0.1) {
            const b = clamp((t - STEM + 0.1) / (BUD - STEM)), w = 2 + 2.5 * b, h = 3.5 + 5 * b;
            p.ellipse(top[0], top[1] - h * 0.6, w, h, (d, a) => Math.cos(a) < -0.2 ? Pt[2] : d > 0.7 ? Pt[0] : Pt[1]);
            p.glow(top[0], top[1] - h * 0.6, 8 + 8 * b, Ht[2], 0.25 * b);
          }
        }
        for (const q of petals) if (Math.sin(q.az) >= 0 && !q.gone && t > BUD - 0.05) petal(p, q, top);
        if (t > OPEN - 0.12 && t < WILT + 0.3) {
          const pulse = 0.85 + 0.15 * Math.sin(t * 9), k = 1 - smooth(WILT - 0.3, WILT + 0.3, t), cy = top[1] - 4;
          p.circle(top[0], cy, 3.3 * k, Ht[1]);
          p.circle(top[0] - 0.5, cy - 0.5, 2.2 * k, Ht[2]);
          p.px(top[0] - 1, cy - 1, Ht[3]);
          p.glow(top[0], cy, 16 * pulse, Ht[2], 0.5 * k);
          p.glow(top[0], cy, 34, C[5], 0.2 * k);
        }
        const e = t - OPEN + 0.12;
        if (e > 0 && e < 0.16) sparkle(p, top[0], top[1] - 3, 10 * (1 - e / 0.16), Ht[3], Ht[2], 0.6);
        for (const q of flying) drawLeaf(p, q.x, q.y, 6, 2.2, q.a, q.fl, [Pt[0], Pt[1], Pt[2], Pt[3]], Math.min(1, q.life / 0.3));
        for (const q of glyphs) {
          const k = (t - q.t0) / q.life;
          cross2(p, q.x + Math.sin(k * 5 + q.seed) * 2, q.y - k * 24, q.L, C, Math.sin(Math.PI * k), Math.sin(k * 14 + q.seed) > 0.8);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
    function petal(p, q, top) {
      const op = open(), e = lerp(0.15, Math.PI / 2 - 0.2, op), dx = Math.sin(e) * Math.cos(q.az), dz = Math.sin(e) * Math.sin(q.az), dy = -Math.cos(e);
      const L = lerp(8, 12, op), len2 = L * Math.hypot(dx, dy), ang = Math.atan2(dy, dx), back = dz < 0, cy = top[1] - 3;
      if (len2 < 1.5) return;
      drawLeaf(p, top[0] + dx * L * 0.5, cy + dy * L * 0.5, len2 + 1, 3 + (1 - Math.abs(dz)) * 0.8, ang, back ? 0.9 : 0.2, back ? [Pt[0], Pt[0], Pt[1], Pt[2]] : [Pt[0], Pt[1], Pt[2], Pt[3]]);
    }
  }

  // vendor/pixelfx/src/fx/lightning/lightning-strike.js
  var lightning_strike_exports = {};
  __export(lightning_strike_exports, {
    create: () => create9,
    meta: () => meta9
  });
  var meta9 = {
    name: "Lightning strike",
    desc: "A targeted strike: a sigil charges on the floor, the scene darkens, a thick bolt slams into it, arcs race out along the cracks it splits, the channel crumbles to a scorch.",
    tags: ["lightning", "electric", "strike", "spell", "target", "impact", "ground", "one-shot"],
    size: [240, 264],
    origin: [120, 228],
    duration: 3,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: VOLT, sparks: PLASMA, seed: 5 }
  };
  var W = 120;
  var TOP = -224;
  var RX = 28;
  var SY = 0.22;
  var REACH = 52;
  var LEAD0 = 0.48;
  var STEPS = 9;
  var MEET = -30;
  var STROKES = [{ t: 0.76, k: 1 }, { t: 1.04, k: 0.8 }, { t: 1.26, k: 0.55 }];
  var FLICK = [1, 0.72, 0.3, 0.95, 0.5, 0.8, 0.22];
  var level = (a) => a < 0 ? 0 : FLICK[Math.floor(a * 30 + 1e-4)] ?? 0;
  var NIGHT = hex("#04030a");
  var DUST2 = hex("#6e6382");
  var ASH2 = hex("#5b5566");
  var STONE = ["#655b7a", "#4a4263", "#342d45"].map(hex);
  var S1 = STROKES[0].t;
  function cracks(R5) {
    const out = [];
    const grow = (x, y, a, len2, w, d, depth) => {
      const pts = [[x, y, d]];
      for (let s = 0; s < len2; s += 1.5) {
        a += R5.range(-0.32, 0.32);
        x += Math.cos(a) * 1.5;
        y = clamp(y + Math.sin(a) * 0.45, 0, 5);
        d += 1.5;
        pts.push([x, y, d]);
        if (depth < 2 && s > 3 && R5.chance(0.09)) grow(x, y, a + R5.sign() * R5.range(0.5, 1.2), (len2 - s) * R5.range(0.3, 0.6), w * 0.6, d, depth + 1);
      }
      out.push({ pts, w });
    };
    for (let i = 0; i < 6; i++) grow(R5.range(-1, 1), R5.range(0, 1), i % 2 ? R5.range(-0.5, 0.7) : Math.PI + R5.range(-0.7, 0.5), REACH * R5.range(0.55, 1), 1, 0, 0);
    return out;
  }
  function sigil2(p, t, C, k, near) {
    const reveal = clamp(t / 0.22), spin = t * 0.8, burnt = t > S1 ? t - S1 : -1;
    if (burnt > 0.45) return;
    const a0 = burnt < 0 ? 1 : burnt < 0.07 ? 1 : 1 - (burnt - 0.07) / 0.38, hot = burnt >= 0 && burnt < 0.07;
    const on = (a) => Math.sin(a) >= 0 === near;
    const from = (a) => Math.abs(((a - Math.PI / 2) % TAU + TAU + Math.PI) % TAU - Math.PI) / Math.PI;
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + spin;
      if (!on(a) || from(a) > reveal) continue;
      for (const da of [0, 0.06, 0.12]) {
        const x = Math.cos(a + da) * RX, y = Math.sin(a + da) * RX * SY;
        p.dot(x, y, hot ? WHITE : near ? k > 0.7 ? C[6] : C[5] : k > 0.7 ? C[4] : C[3], a0);
        if (near) p.dot(x, y + 1, hot ? C[6] : C[2], a0);
      }
      if (i % 3 === 0) p.glow(Math.cos(a) * RX, Math.sin(a) * RX * SY, 5, C[4], 0.3 * k * a0);
    }
    for (let j = 0; j < 4; j++) {
      const a = spin * -0.5 + j * TAU / 4 + Math.PI / 4;
      if (!on(a) || reveal < 1) continue;
      p.line(Math.cos(a) * (RX - 5), Math.sin(a) * (RX - 5) * SY, Math.cos(a) * (RX + 5), Math.sin(a) * (RX + 5) * SY, hot ? WHITE : near ? C[6] : C[4], a0);
    }
    if (t > 0.3)
      for (let a = 0; a < TAU; a += 0.09) {
        if (!on(a)) continue;
        p.dot(Math.cos(a) * 14, Math.sin(a) * 14 * SY, hot ? WHITE : near ? C[4] : C[2], a0 * clamp((t - 0.3) / 0.12));
      }
    if (near && burnt < 0) {
      const pulse = 0.6 + 0.4 * Math.sin(t * (10 + 30 * k));
      p.px(0, 0, k > 0.5 ? WHITE : C[6]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) p.px(dx, dy, C[5]);
      p.glow(0, -1, 10 + 10 * k, C[5], 0.3 + 0.4 * k * pulse);
    }
  }
  function keep(b) {
    const paths = [];
    for (const q of b.paths) {
      const pts = [];
      for (const pt of q.pts) {
        if (Math.abs(pt[0]) > W - 5 || pt[1] > -3 || pt[1] < TOP + 6) break;
        pts.push(pt);
      }
      if (q.w >= 1 || pts.length > 3) paths.push({ w: q.w, pts: q.w >= 1 ? q.pts : pts });
    }
    return { paths };
  }
  function create9(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: o.sparks }), hot = new Particles({ rng: R5, ground: floor2 }), lights = new Lights();
    const X0 = R5.range(8, 18) * (R5.chance(0.5) ? 1 : -1);
    const main = keep(zigzag(R5, X0, TOP, 0, -1, 0.17, 0.5)), trunk = main.paths[0].pts;
    const drift = (dx) => (x, y) => [x + dx * Math.sin(Math.PI * y / TOP), y];
    const bolts = [main, bend({ paths: [{ pts: trunk, w: 1 }] }, drift(1.5)), bend({ paths: [{ pts: trunk, w: 1 }] }, drift(3))];
    const chan = (i) => bolts[i].paths[0].pts, last = STROKES[STROKES.length - 1], end = chan(STROKES.length - 1);
    const tree = cracks(R5);
    const gone = end.map(([, y], i) => last.t + 0.25 + 0.75 * (0.55 * rand(o.seed, i, 5) + 0.45 * (1 - y / TOP)));
    let t = 0, struck = -1;
    const now = () => {
      for (let i = STROKES.length - 1; i >= 0; i--) if (t >= STROKES[i].t) return { i, s: STROKES[i], a: t - STROKES[i].t, k: level(t - STROKES[i].t) * STROKES[i].k };
      return null;
    };
    const charge = () => clamp(t / S1) ** 1.5;
    const heatAt = () => struck < 0 ? 0 : Math.max(...STROKES.slice(0, struck + 1).map((s) => s.k * Math.pow(clamp(1 - (t - s.t) / 1.6), 1.4)));
    return {
      update(dt) {
        t += dt;
        for (const [i, s] of STROKES.entries()) {
          if (struck >= i || t < s.t) continue;
          struck = i;
          const k = s.k;
          lights.add(0, -50, 120, C[4], 0.55 * k, 0.4);
          lights.add(0, -3, 24, WHITE, 0.5 * k, 0.1);
          for (let j = 0; j < Math.round(44 * k); j++) {
            const a = -Math.PI / 2 + R5.range(-1.3, 1.3), sp = R5.range(110, 320) * (0.65 + 0.35 * k);
            ps.spawn(P.SPARK, R5.range(-1.5, 1.5), -2, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.55));
          }
          for (let j = 0; j < Math.round(12 * k); j++) {
            const a = -Math.PI / 2 + R5.range(-1.2, 1.2), sp = R5.range(70, 220);
            hot.spawn(P.SPARK, R5.range(-2, 2), -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.5, 1));
          }
          for (let j = 0; j < Math.round(5 * k); j++) hot.spawn(P.EMBER, R5.range(-4, 4), -2, R5.range(-25, 25), -R5.range(30, 80), R5.range(0.8, 1.5));
          for (let j = 0; j < Math.round(18 * k); j++) {
            const a = -Math.PI / 2 + R5.range(-1.1, 1.1), sp = R5.range(50, 190);
            ps.spawn(P.GRIT, R5.range(-3, 3), -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1, 1.5), R5.pick(STONE), R5.chance(0.35) ? 2 : 1);
          }
          for (let j = 0; j < 8; j++) ps.spawn(P.DUST, R5.range(-3, 3), -1, R5.sign() * R5.range(30, 110), -R5.range(4, 24), R5.range(0.4, 0.8), DUST2, R5.range(1.5, 3));
          for (let j = 0; j < Math.round(4 * k); j++) ps.spawn(P.SMOKE, R5.range(-8, 8), -4, R5.range(-10, 10), -R5.range(10, 25), R5.range(1.1, 1.6), mix(ASH2, C[2], 0.3), R5.range(3, 6), R5.range(0.05, 0.25));
        }
        if (struck >= 0 && t < 1.7 && R5.chance(6 * dt)) ps.spawn(P.SMOKE, R5.range(-8, 8), -2, R5.range(-4, 4), -R5.range(9, 17), R5.range(1, 1.3), 0, R5.range(2, 3.5));
        for (let i = 0; i < gone.length - 1; i++)
          if (gone[i] <= t && gone[i] > t - dt && rand(o.seed, i, 6) < 0.5) {
            const [x, y] = end[i];
            ps.spawn(P.MOTE, x, y, R5.range(-8, 8), R5.range(6, 22), R5.range(0.4, 0.8), R5.chance(0.5) ? C[5] : C[4], R5.range(0.5, 0.9));
          }
        ps.update(dt);
        hot.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const dark = 0.5 * smooth(0.46, 0.66, t) * (1 - smooth(S1 - 0.01, S1 + 0.02, t));
        if (dark > 0.01)
          for (let y = -228; y < 36; y++)
            for (let x = -W; x < W; x++) {
              const d = Math.hypot(x / W, (y + 96) / 132), a = dark * (1 - smooth(0.55, 1, d));
              if (a > 0.01) p.blend(x + 0.5, y + 0.5, NIGHT, a);
            }
        sigil2(p, t, C, charge(), false);
        if (struck >= 0) {
          const s = now(), front = REACH * ease.outCubic(clamp((t - S1) / 0.35)), T0 = heatAt(), fade = 1 - smooth(2.3, 2.95, t);
          const elec = s.a < 0.14 ? s.s.k * (1 - s.a / 0.14) : 0;
          for (const br of tree)
            for (const [x, y, d] of br.pts) {
              if (d > front) break;
              const q = d / REACH, n = rand(Math.round(x * 2), Math.round(y * 2), 9), fresh = d > front - 6 && front < REACH;
              const T = T0 * (1.15 - q) * (br.w < 1 ? 0.8 : 1) - n * 0.25, c = fresh || elec > 0.3 && n < 0.85 ? q < 0.5 ? WHITE : C[6] : heat(T) || SOOT22;
              p.dot(x, y + 1, SOOT2, fade);
              p.dot(x, y, c, fade);
              if (br.w >= 1 && d < 9) p.dot(x, y + 2, SOOT2, fade);
              if ((fresh || elec > 0.3) && (Math.round(d) & 3) === 0) p.glow(x, y, 7, C[5], 0.4);
              else if (T > 0.2 && (Math.round(d) & 3) === 0) p.glow(x, y, 5, c, 0.2 * T);
            }
          scorch(p, 0, 0, 12, T0, fade);
          if (T0 > 0) p.glow(0, -2, 34, heat(0.55), 0.3 * T0);
        }
        ps.draw(p, "back");
        hot.draw(p, "back");
      },
      draw(p) {
        const s = now(), f = Math.floor(t * 30 + 1e-4), k = charge();
        sigil2(p, t, C, k, true);
        if (t > 0.15 && t < S1) {
          const r = rng(o.seed, 61, f);
          for (let i = 0; i < Math.round(1 + 4 * k); i++) {
            const a = r.range(0, TAU), x = Math.cos(a) * RX, y = Math.sin(a) * RX * SY;
            crackle(p, zigzag(r, x, y, x + r.range(-2.5, 2.5), y - r.range(4, 9) * (0.6 + k), 0.45, 0.3), 0.45 + 0.4 * k, C, 0.3);
          }
          p.glow(0, -2, 36, C[4], 0.12 + 0.3 * k);
        }
        if (t >= LEAD0 && t < S1) {
          const u = clamp((t - LEAD0) / (S1 - LEAD0)), st = Math.min(STEPS, Math.floor(u * STEPS) + 1), fresh = 1 - u * STEPS % 1;
          const reach = TOP + (MEET - TOP) * Math.pow(st / STEPS, 1.2), prev = TOP + (MEET - TOP) * Math.pow((st - 1) / STEPS, 1.2);
          for (const q of main.paths) {
            const tk = q.w >= 1;
            for (let i = 0; i < q.pts.length - 1; i++) {
              const [ax, ay] = q.pts[i], [bx, by] = q.pts[i + 1];
              if (by > reach) {
                if (ay <= reach && i > 0) p.px(ax, ay, WHITE), p.glow(ax, ay, 7, C[5], 0.5 * fresh + 0.15);
                break;
              }
              const young = by > prev;
              p.line(ax, ay, bx, by, young ? fresh > 0.4 ? tk ? C[6] : C[5] : C[4] : tk ? C[3] : C[2]);
              if (i % 4 === 0 && ay > TOP + 14) p.glow(ax, ay, young ? 8 : 5, C[4], young ? 0.3 * fresh + 0.1 : 0.12);
            }
          }
          if (t > 0.62) {
            const h = -MEET * ease.outQuad((t - 0.62) / (S1 - 0.62)), r = rng(o.seed, 77, f);
            const b = zigzag(r, 0, -1, r.range(-2, 2), -Math.max(3, h), 0.3, 0.3), tip = b.paths[0].pts.at(-1);
            crackle(p, b, 0.85, C, 0.45);
            p.px(tip[0], tip[1], WHITE);
            p.glow(tip[0], tip[1], 9, C[5], 0.5);
          }
        }
        const next = STROKES.find((q) => q.t > t);
        if (next && next !== STROKES[0] && t > next.t - 0.06) {
          const tr = chan(STROKES.indexOf(next)), u = (t - (next.t - 0.06)) / 0.06, i1 = Math.floor(u * tr.length);
          trace(p, tr, C[3], 1);
          trace(p, tr, C[6], 1, i1 - 18, i1);
          for (let i = Math.max(0, i1 - 18); i < Math.min(tr.length, i1); i += 4) if (tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 9, C[4], 0.35);
        } else if (s && s.k > 0) {
          const hero = s.i === 0 && s.a < 1 / 30;
          stroke(p, bolts[s.i], s.k, C, s.i === 0 ? 1.5 : 1.2, { hero, core: s.k > 0.6 ? hero ? 1.2 : 0.8 : 0, minY: TOP + 14 });
          const r = 4.5 * s.k;
          p.circle(0, -1, r + 1.5, C[2]);
          p.circle(0, -1, r + 0.5, C[5]);
          p.circle(0, -1, r * 0.65, WHITE);
          if (s.a < 0.07) sparkle(p, 0, -2, Math.round(12 * s.k * (1 - s.a / 0.07)), C[6], C[4], 0.25);
          p.glow(0, -16, 96, C[3], 0.42 * s.k);
          p.glow(0, -3, 22, C[5], 0.3 * s.k);
          if (hero) p.glow(X0 * 0.5, -110, 170, C[3], 0.3);
        } else if (s) {
          const crumble = s.i === STROKES.length - 1, cool = clamp((s.a - 0.23) / 0.45), tr = chan(s.i);
          for (let i = 0; i < tr.length - 1; i++) {
            if (crumble && t >= gone[i]) continue;
            const h = crumble ? 1 - clamp((t - last.t - 0.23) / (gone[i] - last.t - 0.23)) : 1 - cool;
            p.line(tr[i][0], tr[i][1], tr[i + 1][0], tr[i + 1][1], h > 0.7 ? C[5] : h > 0.4 ? C[4] : h > 0.15 ? C[3] : C[2]);
            if (i % 6 === 0 && h > 0.3 && tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 6, C[4], 0.15 * h);
          }
        }
        if (s && s.a < 0.4) {
          const r = rng(o.seed, 91, f), run = s.i === 0 ? REACH * ease.outCubic(clamp(s.a / 0.35)) : REACH * clamp(s.a / 0.22);
          for (const br of tree) {
            if (br.w < 1 || r.next() < 0.3) continue;
            const i1 = br.pts.findIndex(([, , d]) => d > run), j1 = i1 < 0 ? br.pts.length : i1, j0 = Math.max(0, j1 - r.int(7, 13));
            const pts = br.pts.slice(j0, j1).map(([x, y]) => [x + r.range(-0.6, 0.6), y - 1.5 - r.range(0, 2.5)]);
            if (pts.length > 1) crackle(p, { paths: [{ pts, w: 1 }] }, 0.9 * (1 - s.a / 0.4) + 0.1, C, 0.35);
          }
        }
        ps.draw(p, "front");
        hot.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/arcane/magic-circle-cast.js
  var magic_circle_cast_exports = {};
  __export(magic_circle_cast_exports, {
    create: () => create10,
    meta: () => meta10
  });
  var R = 40;
  var R2 = 35;
  var RI = 24;
  var RR2 = 30;
  var SY2 = 0.3;
  var TOP2 = 192;
  var W2 = 11;
  var NRUNE = 8;
  var PEN = [0.04, 0.42];
  var PEN2 = [0.1, 0.48];
  var INNER = [0.3, 0.6];
  var STAR = [0.52, 0.88];
  var RUNES = [0.9, 1.3];
  var FLASH = 1.52;
  var BREAK = 2.42;
  var GONE = 3.45;
  var END2 = 3.9;
  var meta10 = {
    name: "Magic circle cast",
    desc: "A circle draws itself on the floor, runes ignite one by one, it flashes, and a column of light fires up and breaks apart into glints.",
    tags: ["arcane", "magic", "circle", "rune", "cast", "column", "summon", "ground", "one-shot"],
    size: [200, 220],
    origin: [100, 192],
    duration: END2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, seed: 6 }
  };
  var wrap2 = (a) => (a % TAU + TAU) % TAU;
  var fromFront = (g) => Math.abs(Math.atan2(Math.sin(g - Math.PI / 2), Math.cos(g - Math.PI / 2)));
  var outerAt = (g, w) => w[0] + fromFront(g) / Math.PI * (w[1] - w[0]);
  var innerAt = (g) => INNER[0] + wrap2(g + Math.PI / 2) / TAU * (INNER[1] - INNER[0]);
  var runeAngle = (k) => -Math.PI / 2 + (k + 0.5) * TAU / NRUNE;
  var runeLit = (k) => RUNES[0] + k * (RUNES[1] - RUNES[0]) / (NRUNE - 1);
  var runeOut = (k) => BREAK + 0.2 + k * 0.08;
  function level2(t) {
    if (t < RUNES[0]) return 0.55;
    if (t < FLASH) return 0.55 + 0.4 * smooth(RUNES[0], FLASH, t);
    if (t < FLASH + 0.07) return 1.2;
    if (t < BREAK) return 0.92;
    return 0.92 * (1 - smooth(BREAK, GONE, t));
  }
  function create10(o) {
    const C = fit(o.palette, 8), S = o.seed, Rg = new Rng(S);
    const ps = new Particles({ rng: Rg, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
    const COL = [WHITE, C[6], C[5], C[4], C[3]];
    const strands = Array.from({ length: 9 }, () => ({ o: Rg.range(-0.85, 0.85), w: Rg.range(0.04, 0.1), f: Rg.range(1, 3) }));
    const tri = (a0) => [0, 1, 2].map((k) => a0 + k * TAU / 3).map((a) => [Math.cos(a) * RI, Math.sin(a) * RI]);
    const A = tri(-Math.PI / 2), Bt = tri(Math.PI / 2), edges2 = [];
    for (let k = 0; k < 3; k++)
      for (const T of [A, Bt]) edges2.push({ p0: T[k], p1: T[(k + 1) % 3], t0: STAR[0] + k * (STAR[1] - STAR[0]) / 3, dur: (STAR[1] - STAR[0]) / 3 });
    let t = 0, flashed = false, broke = false;
    const out = new Array(NRUNE).fill(false);
    const lineCol = (lvl, age) => age < 0.05 ? WHITE : age < 0.16 ? C[6] : lvl > 1 ? WHITE : lvl > 0.8 ? C[6] : lvl > 0.45 ? C[5] : lvl > 0.28 ? C[4] : C[3];
    const lineA = (lvl) => clamp(lvl / 0.3);
    function planeLine(p, p0, p1, t0, dur, lvl, far) {
      const s = clamp((t - t0) / dur);
      if (s <= 0) return;
      let u0 = 0, u1 = s;
      const v0 = p0[1], v1 = p1[1];
      if (v0 < 0 !== v1 < 0) {
        const uc = v0 / (v0 - v1);
        if (v0 < 0 === far) u1 = Math.min(u1, uc);
        else u0 = uc;
      } else if (v0 < 0 !== far) return;
      if (u1 <= u0) return;
      const P2 = (u) => [p0[0] + (p1[0] - p0[0]) * u, (v0 + (v1 - v0) * u) * SY2];
      const [xa, ya] = P2(u0), [xb, yb] = P2(u1);
      p.line(xa, ya, xb, yb, (q) => lineCol(lvl, t - (t0 + (u0 + (u1 - u0) * q) * dur)), lineA(lvl));
    }
    function circle(p, far) {
      if (t >= GONE) return;
      const lvl = level2(t), keep2 = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0, a = lineA(lvl);
      const ring = (r, when, chase2) => floorRing(p, 0, 0, r, SY2, (g) => chase2 && chase2(g) ? WHITE : lineCol(lvl, t - when(g)), (g) => t < when(g) ? 0 : a, keep2);
      const run = t > RUNES[0] && t < BREAK ? (t - RUNES[0]) * 5 + (t - RUNES[0]) ** 2 * 4 : null;
      const chase = run === null ? null : (g) => [0, Math.PI].some((o2) => Math.abs(Math.atan2(Math.sin(g - run - o2), Math.cos(g - run - o2))) < 0.22);
      ring(R, (g) => outerAt(g, PEN), chase);
      ring(R2, (g) => outerAt(g, PEN2));
      ring(RI, innerAt);
      for (let j = 0; j < 32; j++) {
        const g = (j + 0.5) * TAU / 32;
        if (Math.sin(g) < 0 !== far) continue;
        const when = outerAt(g, PEN2) + 0.03;
        if (t < when) continue;
        p.line(Math.cos(g) * R2, Math.sin(g) * R2 * SY2, Math.cos(g) * R, Math.sin(g) * R * SY2, lineCol(lvl, t - when), a * (j % 2 ? 0.6 : 1));
      }
      for (const e of edges2) planeLine(p, e.p0, e.p1, e.t0, e.dur, lvl, far);
    }
    function runes(p, far) {
      for (let k = 0; k < NRUNE; k++) {
        const g = runeAngle(k);
        if (Math.sin(g) < 0 !== far) continue;
        const x = Math.cos(g) * RR2, y0 = Math.sin(g) * RR2 * SY2, lit = t - runeLit(k), gone = clamp((t - runeOut(k)) / 0.25);
        if (t < innerAt(g) || gone >= 1) continue;
        if (lit < 0) {
          glyph(p, k, x, y0 - 1, C[3]);
          continue;
        }
        const rise = 3 * ease.outBack(clamp(lit / 0.2), 2.4), bob2 = lit > 0.2 ? Math.sin(t * 5 + k) * 0.5 : 0, y = y0 - 1 - rise + bob2;
        const hot = lit < 0.07 || t > FLASH && t < FLASH + 0.07, lvl = level2(t);
        glyph(p, k, x, y, hot ? WHITE : lvl > 0.8 ? WHITE : C[6], 1 - gone, hot ? C[6] : C[4]);
        if (lit < 0.1) sparkle(p, x, y - 2, 4 * (1 - lit / 0.1) + 1, C[6], C[5], 0.5);
        p.glow(x, y - 2, 8, C[5], (0.3 + 0.3 * lvl) * (1 - gone));
        p.glow(x, y0, 6, C[4], 0.2 * (1 - gone));
      }
    }
    function column2(p) {
      if (t < FLASH - 0.22 || t > BREAK + 0.6) return;
      if (t < FLASH) {
        const a = smooth(FLASH - 0.22, FLASH - 0.04, t), top2 = -(TOP2 - 10) * ease.outCubic(a);
        for (let y = -1; y >= top2; y--) p.dot(0, y, y > top2 + 6 ? C[6] : WHITE, a * (0.35 + 0.65 * (1 + y / TOP2)));
        p.glow(0, top2, 9, C[6], 0.5 * a);
        p.glow(0, -6, 24, C[5], 0.4 * a);
        return;
      }
      const u = t - FLASH, brk = clamp((t - BREAK) / 0.45), top = -TOP2 * ease.outExpo(clamp(u / 0.09));
      const w = t < BREAK ? W2 * (1 + 0.38 * Math.exp(-u * 9)) : W2 * (1 - ease.outCubic(brk) * 0.85);
      const fade = 1 - smooth(BREAK + 0.25, BREAK + 0.55, t), white = u < 0.067;
      if (fade <= 0) return;
      for (let y = 3; y >= Math.ceil(top); y--) {
        const h = -y, ww = w * (1 + 0.5 * Math.exp(-Math.max(0, h) / 6)), pulse = fract(h * 0.022 - u * 2.6) < 0.07 ? 1 : 0;
        for (let x = Math.floor(-ww * 1.3); x <= Math.ceil(ww * 1.3); x++) {
          const q = Math.abs(x + 0.5) / ww;
          if (brk > 0 && noise2(x * 0.32, h * 0.11 - (t - BREAK) * 6, S) * 0.5 + 0.5 < brk * 1.25 - 0.1) continue;
          let lv = q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.66 ? 2 : q < 0.88 ? 3 : 4;
          for (const s of strands) if (Math.abs((x + 0.5) / ww - s.o - 0.05 * Math.sin(t * s.f + s.o * 9)) < s.w) lv = Math.max(0, lv - 1);
          lv = white ? 0 : Math.max(0, lv - pulse);
          const a = (q < 0.88 ? 1 : (1.3 - q) / 0.42) * fade;
          if (a <= bayer(x, y) * (q < 0.66 ? 0.2 : 1)) continue;
          p.px(x, y, COL[lv]);
        }
        if ((h & 7) === 0 && h < TOP2 - ww * 2.4 - 8) p.glow(0, y, ww * 2.4 + 6, C[5], 0.3 * fade);
      }
      for (let i = 0; i < 6; i++) {
        const k = (t - (FLASH + 0.08 + i * 0.16)) / 0.8;
        if (k < 0 || k > 1) continue;
        const rx = w * 1.4 * (1 + k * 0.35), ry = rx * 0.3, yc = -3 - ease.outQuad(k) * 120, n = Math.ceil(rx * 7);
        for (let j = 0; j < n; j++) {
          const g = j / n * TAU;
          p.dot(Math.cos(g) * rx, yc + Math.sin(g) * ry, k < 0.3 ? WHITE : C[6], (1 - k) * fade * (Math.sin(g) < 0 ? 0.6 : 1));
        }
      }
      p.glow(0, -4, 34, C[6], 0.45 * fade);
      p.glow(0, -60, 70, C[4], 0.25 * fade);
    }
    function shock(p, far) {
      for (const [d, r0, r1, th, dur] of [[0, R * 0.6, R * 2, 6, 0.5], [0.08, R * 0.4, R * 1.4, 3, 0.4]]) {
        const k = (t - FLASH - d) / dur;
        if (k < 0 || k >= 1) continue;
        band(p, 0, 0, r0 + (r1 - r0) * ease.outCubic(k), SY2, Math.max(1, th * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far, k < 0.2);
      }
    }
    return {
      update(dt) {
        t += dt;
        if (t > PEN[0] && t < STAR[1] && Rg.chance(0.5)) {
          let x, y;
          if (t < PEN[1]) {
            const g = Math.PI / 2 + Rg.sign() * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
            x = Math.cos(g) * R, y = Math.sin(g) * R * SY2;
          } else if (t < INNER[1]) {
            const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
            x = Math.cos(g) * RI, y = Math.sin(g) * RI * SY2;
          } else {
            const e = Rg.pick(edges2.filter((e2) => t >= e2.t0 && t < e2.t0 + e2.dur)) ?? edges2[0], s = clamp((t - e.t0) / e.dur);
            x = e.p0[0] + (e.p1[0] - e.p0[0]) * s, y = (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY2;
          }
          ps.spawn(P.EMBER, x, y - 1, Rg.range(-12, 12), Rg.range(-30, -8), Rg.range(0.25, 0.55), C[6], 1);
        }
        if (t > RUNES[1] - 0.1 && t < FLASH - 0.05 && Rg.chance(0.7)) {
          const g = Rg.range(0, TAU), D42 = Rg.range(R * 0.7, R * 1.1), T = Rg.range(0.16, 0.24), v = D42 * 3 / (Math.exp(3 * T) - 1);
          const x = Math.cos(g) * D42, y = Math.sin(g) * D42 * SY2 - 1, l = Math.hypot(x, y + 2) || 1;
          ps.spawn(P.STREAK, x, y, -x / l * v, (-2 - y) / l * v, T, Rg.chance(0.5) ? C[6] : C[5]);
        }
        if (!flashed && t >= FLASH) {
          flashed = true;
          lights.add(0, -56, 104, C[5], 0.9, 0.6);
          lights.add(0, -5, 36, WHITE, 0.8, 0.14);
          for (let i = 0; i < 36; i++) {
            const s = Rg.sign(), sp = Rg.range(80, 175);
            ps.spawn(P.SPARK, s * Rg.range(0, R * 0.5), -1, s * sp, -Rg.range(30, 180), Rg.range(0.25, 0.7));
          }
          for (let i = 0; i < 26; i++)
            ps.spawn(P.STAR, Rg.range(-R, R), -Rg.range(1, 6), Rg.range(-20, 20), -Rg.range(40, 130), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.8, 2.3));
          for (let i = 0; i < 34; i++) {
            const s = Rg.sign();
            ps.spawn(P.STAR, s * Rg.range(0, 14), -Rg.range(1, 4), s * Rg.range(50, 140), -Rg.range(10, 90), Rg.range(0.4, 0.95), Rg.pick([WHITE, C[6], C[6], C[5]]), Rg.range(0.7, 2.2));
          }
        }
        if (t > RUNES[0] && t < BREAK + 0.2 && Rg.chance(0.12)) {
          const g = Rg.range(0, TAU), r = Rg.pick([R, R2, RI]);
          ps.spawn(P.STAR, Math.cos(g) * r, Math.sin(g) * r * SY2 - 0.5, 0, -Rg.range(2, 8), Rg.range(0.25, 0.45), Rg.pick([WHITE, C[6]]), Rg.range(0.8, 2));
        }
        if (t > FLASH && t < BREAK) {
          if (Rg.chance(0.5)) ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 1.5, -Rg.range(0, 120), Rg.range(-10, 10), -Rg.range(30, 85), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.7, 2));
          if (Rg.chance(0.35)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W2 * 0.8, -Rg.range(0, 50), 0, -Rg.range(160, 300), Rg.range(0.2, 0.35), Rg.chance(0.5) ? WHITE : C[6], 0.8);
        }
        if (!broke && t >= BREAK) {
          broke = true;
          for (let i = 0; i < 46; i++)
            ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 0.9, -Rg.range(2, TOP2 * 0.8), Rg.range(-12, 12), -Rg.range(8, 40), Rg.range(0.5, 1.15), Rg.pick([WHITE, WHITE, C[6], C[5]]), Rg.range(0.6, 2.4));
        }
        if (t > BREAK && t < BREAK + 0.4 && Rg.chance(0.8)) {
          ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 0.7, -Rg.range(2, TOP2 * 0.78), Rg.range(-8, 8), -Rg.range(10, 50), Rg.range(0.4, 0.9), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.6, 1.8));
          if (Rg.chance(0.4)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W2 * 0.5, -Rg.range(2, TOP2 * 0.7), 0, -Rg.range(60, 140), Rg.range(0.2, 0.4), C[6], 0.7);
        }
        for (let k = 0; k < NRUNE; k++)
          if (!out[k] && t >= runeOut(k)) {
            out[k] = true;
            const g = runeAngle(k), x = Math.cos(g) * RR2, y = Math.sin(g) * RR2 * SY2 - 5;
            for (let i = 0; i < 4; i++) ps.spawn(P.STAR, x + Rg.range(-2, 2), y + Rg.range(-2, 2), Rg.range(-14, 14), -Rg.range(10, 40), Rg.range(0.3, 0.55), Rg.pick([WHITE, C[6]]), Rg.range(0.6, 1.6));
          }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const lvl = level2(t);
        if (t < GONE) {
          const k = lvl * smooth(PEN[0], PEN[1] + 0.2, t);
          p.glow(0, 0, R * 1.3, C[4], 0.28 * k);
          for (const s of [-1, 1]) p.glow(s * R * 0.6, 1, R * 0.7, C[5], 0.12 * k);
        }
        shock(p, true);
        circle(p, true);
        runes(p, true);
        column2(p);
        ps.draw(p, "back");
      },
      draw(p) {
        shock(p, false);
        circle(p, false);
        runes(p, false);
        const pen = (x, y) => {
          sparkle(p, x, y, 2, C[6], C[5], 0.5);
          p.glow(x, y, 7, C[6], 0.45);
        };
        if (t > PEN[0] && t < PEN[1]) for (const s of [-1, 1]) {
          const g = Math.PI / 2 + s * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
          pen(Math.cos(g) * R, Math.sin(g) * R * SY2);
        }
        if (t > INNER[0] && t < INNER[1]) {
          const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
          pen(Math.cos(g) * RI, Math.sin(g) * RI * SY2);
        }
        for (const e of edges2)
          if (t > e.t0 && t < e.t0 + e.dur) {
            const s = (t - e.t0) / e.dur;
            pen(e.p0[0] + (e.p1[0] - e.p0[0]) * s, (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY2);
          }
        if (t >= FLASH && t < FLASH + 0.24) {
          const a = (t - FLASH) / 0.24;
          flare(p, 0, -8, 34 * Math.pow(1 - a, 1.5), 1 - a, C);
          p.glow(0, -26, 56, WHITE, 0.5 * (1 - a));
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/arcane/portal.js
  var portal_exports = {};
  __export(portal_exports, {
    draw: () => draw,
    drawBack: () => drawBack,
    meta: () => meta11
  });
  var D = 2.4;
  var meta11 = {
    name: "Portal",
    desc: "An upright rift: fibrous spiral arms wind down into the dark, a lit rim wobbles, motes and streaks are pulled in, the floor glows.",
    tags: ["arcane", "portal", "rift", "teleport", "magic", "ground", "loop"],
    size: [152, 116],
    origin: [76, 106],
    duration: D,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: PAL.arcane, width: 17, height: 29, seed: 4 }
  };
  var wrapPi = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);
  function setup(t, o) {
    const C = fit(o.palette, 8), rx = o.width, ry = o.height, ph = t / D, S = o.seed;
    const CY6 = -(ry + 5);
    const rim = (th) => 1 + 0.05 * tileNoise(th / TAU * 10 + ph * 10, ph * 4, 10, 4, S) + 0.018 * Math.sin(th * 3 - ph * TAU * 2);
    const at7 = (th, rho) => {
      const out = Math.max(0, rho - 1), k = Math.min(1, rho);
      return [Math.cos(th) * (k * rx + out * 21), Math.min(-1, CY6 + Math.sin(th) * (k * ry + out * 16))];
    };
    const spots = [ph * TAU * 2 - 0.6, ph * TAU * 2 + Math.PI - 0.6];
    const hot = (th) => Math.max(Math.exp(-(wrapPi(th - spots[0]) ** 2) / 0.12), 0.85 * Math.exp(-(wrapPi(th - spots[1]) ** 2) / 0.08)) + 0.35 * Math.max(0, Math.cos(th + 2.3));
    return { C, rx, ry, ph, S, CY: CY6, rim, at: at7, hot, spots };
  }
  function rift(p, s) {
    const { C, rx, ry, ph, CY: CY6, rim, hot } = s;
    p.shade(-rx - 4, CY6 - ry - 4, rx + 4, CY6 + ry + 4, (x, y, out) => {
      const u = x / rx, v = (y - CY6) / ry, r = Math.hypot(u, v) || 1e-6, th = Math.atan2(v, u), R0 = rim(th);
      const g = Math.hypot(u / rx, v / ry) / r, e = (r - R0) / g, h = hot(th);
      if (e > 2.5) return;
      if (e > 1.5) {
        if (h > 0.6) out.c = C[3], out.a = 0.5;
        return;
      }
      if (e > 0.5) {
        out.c = h > 0.5 ? C[4] : C[2];
        return;
      }
      if (e > -0.5) {
        out.c = h > 0.42 ? WHITE : C[6];
        out.k = 0.25 + 0.4 * h;
        return;
      }
      const d = r / R0, z = -Math.log(Math.max(0.02, d)), phi = 3 * th + 6.5 * z - TAU * 3 * ph;
      const c1 = 0.5 + 0.5 * Math.cos(phi), c2 = 0.5 + 0.5 * Math.cos(phi + Math.PI + 0.6 * z), lit = Math.pow(d, 1.5), sink = smooth(0.2, 0.62, d);
      const knot = Math.pow(Math.max(0, Math.cos(4 * z - phi / 3 + TAU * 5 * ph)), 6);
      let st = smooth(0.4, 0.7, d) + 0.6 * smooth(0.8, 0.95, d);
      const crest = Math.pow(c1, 16) * (0.6 + 5.6 * lit) * (1 + 0.5 * knot) * sink;
      st += crest + Math.pow(c1, 5) * 1.1 * lit;
      st += Math.pow(c2, 18) * (0.3 + 1.8 * lit) * sink;
      st += Math.pow(0.5 + 0.5 * Math.cos(TAU * (z * 1.5 - ph * 2)), 20) * 1.3 * sink * (1 - 0.5 * c1);
      st += Math.pow(0.5 + 0.5 * Math.cos(3 * phi + 2 * z + 1.3), 10) * 1.1 * lit * sink;
      st += 2.2 * Math.pow(smooth(0.8, 1, d), 2) * (0.75 + 0.45 * h);
      out.c = tone(C, st / 7, x, y, 0, 0.65);
      if (crest > 2.2) out.k = 0.12 + 0.05 * crest;
    });
  }
  function well(p, s) {
    const { C, rx, ry, ph, S, CY: CY6, rim } = s, t = ph * D;
    cycle(t, D, 18, S * 7 + 5, (g) => g.range(1.1, 1.8), (age, life, r) => {
      const q = age / life, th = r.range(0, TAU) + q * 2.6, rho = 0.92 * (1 - ease.inQuad(q) * 0.9), R0 = rim(th);
      const x = Math.cos(th) * rho * R0 * rx, y = CY6 + Math.sin(th) * rho * R0 * ry, tw = Math.sin(ph * TAU * r.int(14, 22) + r.range(0, TAU));
      const a = Math.min(1, q * 6) * (rho > 0.25 ? 1 : rho / 0.25);
      if (tw > -0.3) p.dot(x, y, rho > 0.6 && tw > 0.6 ? WHITE : rho > 0.45 ? C[6] : C[5], a);
    });
  }
  function orbit(p, s) {
    const { C, rx, ry, ph, S, CY: CY6 } = s;
    for (let i = 0; i < 7; i++) {
      const k = (ph * 2 + i / 7) % 1, th = (i * 2.39 + S) % TAU + ph * TAU * 2 + k * 2.5, rho = 1.2 + 0.35 * (i * 0.618 % 1) - 0.3 * ease.inQuad(k);
      const x = Math.cos(th) * rho * rx, y = CY6 + Math.sin(th) * rho * ry, a = Math.min(1, Math.sin(k * Math.PI) * 2.2);
      mote(p, x, y, -Math.sin(th) * rx * 10, Math.cos(th) * ry * 10, i % 3 ? C[6] : WHITE, 0.6, a, 0.3);
    }
  }
  function infall(p, s) {
    const { C, ph, S, rim, at: at7 } = s, t = ph * D;
    cycle(t, D, 60, S * 7 + 1, (g) => g.range(0.3, 0.5), (age, life, r) => {
      const a0 = r.range(0, TAU), d0 = r.range(1.8, 3), spin = r.range(0.8, 1.8) * (r.chance(0.8) ? 1 : 0.35), size = r.range(0.8, 1.5), hue = r.next();
      const pos = (q2) => at7(a0 + spin * q2 * q2, d0 * (1 - Math.pow(q2, 1.4)));
      const q = age / life, [x, y] = pos(q), [x2, y2] = pos(Math.min(1, q + 0.015)), vx = (x2 - x) / (0.015 * life), vy = (y2 - y) / (0.015 * life);
      const rho = d0 * (1 - Math.pow(q, 1.4)), R0 = rim(a0 + spin * q * q), fade = Math.min(1, q * 5);
      if (rho > R0 + 0.06) mote(p, x, y, vx, vy, hue < 0.25 ? WHITE : hue < 0.55 ? C[6] : hue < 0.8 ? C[5] : C[4], hue < 0.8 ? size : size * 1.4, fade, hue < 0.8 ? 0.4 : 0.15);
      else if (rho > 0.3) p.dot(x, y, rho > 0.65 ? C[6] : C[5], rho);
    });
    cycle(t, D, 12, S * 7 + 2, (g) => g.range(0.36, 0.5), (age, life, r) => {
      const a0 = r.range(0, TAU), d0 = r.range(2.3, 3), spin = r.range(0.2, 0.5);
      const qc = Math.sqrt(1 - 1.05 / d0), q = age / life;
      const pos = (q2) => at7(a0 + spin * q2 * q2, d0 * (1 - q2 * q2));
      if (q < qc) {
        const [x, y] = pos(q), [x2, y2] = pos(q + 0.015);
        streak(p, x, y, (x2 - x) / (0.015 * life), (y2 - y) / (0.015 * life), C[6], Math.min(1, q * 5));
      } else {
        const k = 1 - (q - qc) / (1 - qc), [x, y] = pos(qc);
        if (k > 0.55) p.px(x, y, WHITE);
        p.glow(x, y, 7, C[6], 0.6 * k * k);
      }
    });
  }
  function skaters(p, s) {
    const { C, ph, S, CY: CY6, ry } = s, t = ph * D, foot = CY6 + ry;
    cycle(t, D, 14, S * 7 + 3, (g) => g.range(0.7, 1.1), (age, life, r) => {
      const side = r.sign(), x0 = side * r.range(22, 50), y0 = -1 - r.range(0, 1.5), q = age / life, e = ease.inCubic(q);
      const x = x0 * (1 - e), y = y0 + (foot + 2) * smooth(0.55, 1, q);
      const [xb, yb] = [x0 * (1 - ease.inCubic(Math.max(0, q - 0.04))), y0 + (foot + 2) * smooth(0.55, 1, q - 0.04)];
      const big = r.chance(0.3);
      mote(p, x, y, (x - xb) * 25, (y - yb) * 25, big ? C[6] : C[5], big ? 0.9 : 0.6, Math.min(1, q * 4) * (1 - smooth(0.85, 1, q)), 0.3);
    });
  }
  function floor(p, s) {
    const { C, ph } = s, pulse = 0.85 + 0.15 * Math.sin(ph * TAU * 2);
    for (let x = -36; x <= 36; x++) {
      const u = Math.abs(x + 0.5) / 36, a = (u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45) * (0.8 + 0.2 * pulse);
      p.dot(x, 0, u < 0.2 ? WHITE : u < 0.5 ? C[6] : C[5], a);
      if (u < 0.3) p.dot(x, 1, u < 0.15 ? C[5] : C[4], u < 0.15 ? 1 : 0.5);
    }
  }
  function drawBack(p, t, o) {
    floor(p, setup(t, o));
  }
  function draw(p, t, o) {
    const s = setup(t, o), { C, CY: CY6, rx, ry, ph, rim, spots } = s, pulse = 0.85 + 0.15 * Math.sin(ph * TAU * 2);
    rift(p, s);
    well(p, s);
    orbit(p, s);
    infall(p, s);
    skaters(p, s);
    p.glow(0, CY6, ry * 5, C[4], 0.17 * pulse);
    p.glow(0, CY6, ry * 2.6, C[4], 0.1 * pulse);
    for (let i = 0; i < 16; i++) {
      const th = i / 16 * TAU, R0 = rim(th) * 1.08;
      p.glow(Math.cos(th) * R0 * rx, CY6 + Math.sin(th) * R0 * ry, 15, C[4], 0.15 * pulse);
    }
    for (const th of spots) p.glow(Math.cos(th) * rim(th) * rx, CY6 + Math.sin(th) * rim(th) * ry, 16, C[6], 0.42);
    for (let i = -3; i <= 3; i++) p.glow(i * 7, -1, 16, C[5], 0.12 * pulse);
  }

  // vendor/pixelfx/src/fx/ice/frost-nova.js
  var frost_nova_exports = {};
  __export(frost_nova_exports, {
    act: () => act,
    create: () => create11,
    meta: () => meta12
  });
  var meta12 = {
    name: "Frost nova",
    desc: "Frost spirals into a spinning snowflake, then a wave blooms three rings of ice crystals round the caster; snow drifts, frost creeps, and the ice melts back into the floor.",
    tags: ["ice", "nova", "aoe", "frost", "magic", "one-shot"],
    size: [288, 192],
    origin: [144, 150],
    duration: 3.4,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], reach: 104, seed: 4 }
  };
  var HIGH = { turn: 1.15, crouch: 0, fx: -7, fy: -44, bx: 8, by: -44, ffx: -5, fbx: 6 };
  var SLAM = { turn: 1.15, crouch: 8, lean: 3, fx: -9, fy: -8, bx: 11, by: -8, ffx: -8, fbx: 9 };
  var EASE = { turn: 1, crouch: 2, fx: -8, fy: -17, bx: 9, by: -17, ffx: -4, fbx: 5 };
  var act = {
    target: { x: 76 },
    poses: [
      [-0.34, READY],
      [-0.04, { ...HIGH, crouch: 2, fy: -36, by: -36 }],
      [0.36, HIGH],
      [0.42, SLAM, "snap"],
      [0.9, { ...SLAM, crouch: 7 }],
      [1.9, { ...SLAM, crouch: 6 }],
      [2.6, EASE],
      [3.4, READY]
    ],
    hits: [
      { t: 0.42, stop: 0.1, shake: 0.26, amp: 2, target: false },
      { t: 0.66, push: 0.9, straw: 6, y: -10, skin: "ice", shiver: 1.7 },
      { t: 2.9, push: 0.2, straw: 0, flash: 0, skin: null }
    ],
    dust: [{ t: 0.42, x: 10, n: 5, dir: 1, c: "#d8f2ff" }, { t: 0.42, x: -10, n: 5, dir: -1, c: "#d8f2ff" }]
  };
  var CHARGE = 0.42;
  var SPREAD = 0.62;
  var HOLD = 1.95;
  var MELT = 0.7;
  var CORE_Y = -24;
  var RINGS = [
    { q: [0.15, 0.24], h: [24, 32], w: [10, 13], n: 2, kids: 2 },
    { q: [0.36, 0.52], h: [13, 19], w: [7, 9], n: 3, kids: 1 },
    { q: [0.62, 0.9], h: [5, 10], w: [4, 6], n: 4, kids: 0 }
  ];
  function frost(p, C, x0, x1, reach, a, edge) {
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      const d = Math.abs(x + 0.5), q = d / reach, k = clamp((a * 1.15 - q) / 0.15);
      if (k <= 0) continue;
      const h = rand(x, 17), fresh = edge > 0 && d > edge - 3, tuft = h < 0.45 ? Math.round((1 + rand(x, 5) * 3) * (1 - q * 0.6)) : 0, D42 = (4 + rand(x, 11) * 4) * (1 - q * 0.5);
      p.dot(x, 0, fresh || h < 0.25 ? WHITE : C[6], k);
      for (let j = 1; j <= tuft; j++) p.dot(x, -j, j === tuft ? WHITE : C[5], k);
      if (tuft > 1 && rand(x, 9) < 0.5) p.dot(x + (rand(x, 3) < 0.5 ? -1 : 1), -tuft + 1, C[6], k);
      for (let j = 1; j <= D42; j++) {
        const v = j / D42;
        p.dot(x, j, rand(x * 31 + j, 7) < 0.06 ? WHITE : v < 0.25 ? C[6] : v < 0.55 ? C[5] : C[4], k * (1.1 - v) * (fresh ? 1.3 : 1));
      }
    }
  }
  function snowflake2(p, C, x, y, L, spin, k) {
    if (L < 0.8) return;
    for (let i = 0; i < 6; i++) {
      const a = spin + i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
      for (let d = 0; d <= L; d += 0.5) p.dot(x + ca * d, y + sa * d, d < L * 0.4 ? WHITE : C[6], k + 0.2);
      if (L > 3)
        for (const s of [-1, 1]) {
          const bx = x + ca * L * 0.6, by = y + sa * L * 0.6, ba = a + s * 0.9;
          for (let d = 0; d <= L * 0.35; d += 0.5) p.dot(bx + Math.cos(ba) * d, by + Math.sin(ba) * d, C[5], k);
        }
    }
    p.px(x, y, WHITE);
    p.glow(x, y, 10 + L * 3, C[5], 0.35 + 0.5 * k);
  }
  function create11(o) {
    const C = fit(o.palette, 8), DIM = [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]], REACH2 = o.reach;
    const R5 = new Rng(o.seed), floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
    const bits = new Bits({ ground: floor2 }), lights = new Lights();
    const front = (t2) => t2 < CHARGE ? 0 : REACH2 * (1 - Math.pow(1 - clamp((t2 - CHARGE) / SPREAD), 3));
    const reachedAt = (d) => CHARGE + SPREAD * (1 - Math.cbrt(1 - Math.min(1, d / REACH2)));
    const sites = [];
    for (const side of [-1, 1])
      RINGS.forEach((ring2, ri) => {
        for (let i = 0; i < ring2.n; i++) {
          const q = ring2.q[0] + (ring2.q[1] - ring2.q[0]) * (i + R5.range(0.2, 0.8)) / ring2.n, h = R5.range(...ring2.h), w = R5.range(...ring2.w);
          const parts = [{ dx: 0, h, w, lean: side * h * R5.range(0.1, 0.28) }];
          for (let k = 0; k < ring2.kids; k++) {
            const s = k % 2 ? -side : side, kh = h * R5.range(0.4, 0.62);
            parts.unshift({ dx: s * R5.range(0.3, 0.5) * w, h: kh, w: w * 0.62, lean: s * kh * R5.range(0.35, 0.6) });
          }
          sites.push({ x: side * q * REACH2, d: q * REACH2, h, back: (i + ri + (side > 0 ? 1 : 0)) % 2 === 1, t0: reachedAt(q * REACH2) + R5.range(0, 0.03), up: false, parts, phase: R5.next() });
        }
      });
    let t = 0, released = false;
    const sink = (tt) => smooth(HOLD, HOLD + MELT, tt);
    const drawCrystals = (p, back) => {
      const m = sink(t);
      for (const s of sites) {
        if (!s.up || s.back !== back || m >= 1) continue;
        const g = ease.outBack(clamp((t - s.t0) / 0.1), 2.6), white = t < s.t0 + 0.03, sw = ((t - s.t0) * 0.7 + s.phase * 3) % 1.6 / 0.5;
        for (const q of s.parts)
          crystal(p, s.x + q.dx, back ? -1 : 0, q.h * g * (1 - m), q.w * (1 - m * 0.3), q.lean * g * (1 - m), back ? DIM : C, { white, glint: sw <= 1 ? sw : -1 });
      }
    };
    const ring = (p, back) => {
      if (t < CHARGE) return;
      const u = clamp((t - CHARGE) / (SPREAD + 0.15));
      if (u >= 1) return;
      band(p, 0, 0, front(t) + 2, 0.16, Math.max(2, 10 * Math.pow(1 - u, 0.7)), u < 0.75 ? 1 : (1 - u) / 0.25, C, (g) => Math.sin(g) < 0 === back, t - CHARGE < 0.1);
      if (!back) for (const s of [-1, 1]) p.glow(s * (front(t) + 2), -2, 22, C[5], 0.55 * (1 - u));
    };
    return {
      update(dt) {
        t += dt;
        if (t < CHARGE - 0.06) {
          if (R5.chance(0.9)) {
            const a = R5.range(0, TAU), D42 = R5.range(26, 58), T = R5.range(0.2, 0.3), v = D42 * 3 / (Math.exp(3 * T) - 1);
            const x = Math.cos(a) * D42, y = Math.min(CORE_Y + Math.sin(a) * D42 * 0.8, -2), l = Math.hypot(x, y - CORE_Y) || 1;
            ps.spawn(P.STREAK, x, y, -x / l * v, (CORE_Y - y) / l * v, T, R5.chance(0.5) ? C[6] : C[5]);
          }
          if (R5.chance(0.14)) {
            const s = R5.sign();
            ps.spawn(P.VAPOUR, s * R5.range(28, 60), -R5.range(0, 2), -s * R5.range(35, 70), -R5.range(0, 3), R5.range(0.35, 0.5), C[6], R5.range(2, 3));
          }
        }
        if (t >= CHARGE && !released) {
          released = true;
          lights.add(0, CORE_Y, 84, C[4], 0.8, 0.55);
          lights.add(0, CORE_Y, 45, WHITE, 0.7, 0.12);
          for (let i = 0; i < 22; i++) {
            const a = R5.range(-Math.PI, 0.25), sp = R5.range(110, 280);
            bits.add({ kind: B.SHARD, x: R5.range(-3, 3), y: CORE_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.7, drag: 0.6, bounce: 0.3, life: R5.range(0.9, 1.5), a: R5.range(0, TAU), va: R5.range(-20, 20), s: R5.range(1.5, 3.5), c: R5.pick([C[7], C[6], C[5]]) });
          }
          for (let i = 0; i < 14; i++) {
            const a = R5.range(-Math.PI, 0), sp = R5.range(40, 160);
            ps.spawn(P.FLAKE, 0, CORE_Y, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1.2, 1.8), R5.chance(0.6) ? WHITE : C[6], R5.range(0.5, 1.6));
          }
        }
        const fr = front(t);
        if (t > CHARGE && t < CHARGE + SPREAD)
          for (const s of [-1, 1]) {
            ps.spawn(P.VAPOUR, s * fr + R5.range(-2, 2), -R5.range(0, 5), s * R5.range(15, 75), -R5.range(2, 15), R5.range(0.6, 1), R5.chance(0.7) ? C[6] : C[5], R5.range(3, 5.5) * (1 - 0.4 * (fr / REACH2)));
            if (R5.chance(0.45)) ps.spawn(P.FLAKE, s * fr, -2, s * R5.range(10, 45), -R5.range(30, 85), R5.range(1.1, 1.9), R5.chance(0.5) ? WHITE : C[6], R5.range(0.5, 1.2));
          }
        for (const s of sites) {
          if (!s.up && t >= s.t0) {
            s.up = true;
            for (let i = 0; i < 2 + Math.round(s.h / 8); i++) {
              const a = -Math.PI / 2 + R5.range(-1.3, 1.3), sp = R5.range(60, 200) * (0.5 + s.h / 40);
              bits.add({ kind: B.SHARD, x: s.x + R5.range(-3, 3), y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.8, drag: 0.6, bounce: 0.3, life: R5.range(0.9, 1.6), a: R5.range(0, TAU), va: R5.range(-18, 18), s: R5.range(1.5, 3), c: R5.pick([C[7], C[6], C[5]]) });
            }
            ps.spawn(P.VAPOUR, s.x, -1, R5.range(-30, 30), -R5.range(2, 8), R5.range(0.5, 0.9), C[6], R5.range(2.5, 4));
            if (s.h > 10) ps.spawn(P.STAR, s.x + R5.range(-3, 3), -R5.range(4, s.h * 0.8), 0, -3, R5.range(0.3, 0.6), C[6], R5.range(1, 2.4));
          }
        }
        if (t > CHARGE + 0.2 && t < HOLD + 0.2) {
          if (R5.chance(0.5)) {
            const s = R5.pick(sites);
            if (s.up) ps.spawn(P.STAR, s.x + R5.range(-3, 3), -R5.range(2, s.h * 0.9), 0, -3, R5.range(0.3, 0.6), R5.chance(0.6) ? C[6] : WHITE, R5.range(0.6, 2.2));
          }
          if (t < HOLD - 0.3 && R5.chance(0.16)) ps.spawn(P.FLAKE, R5.range(-1, 1) * fr, -R5.range(40, 90), R5.range(-5, 5), R5.range(3, 10), R5.range(1.1, 1.5), R5.chance(0.5) ? WHITE : C[6], R5.range(0.5, 1.4));
        }
        if (t > HOLD && t < HOLD + MELT) {
          if (R5.chance(0.5)) {
            const s = R5.pick(sites);
            bits.add({ kind: B.DRIP, x: s.x + R5.range(-3, 3), y: -R5.range(3, s.h * 0.6 * (1 - sink(t))), vy: 10, g: 0.6, life: 1, c: C[5] });
          }
          if (R5.chance(0.25)) ps.spawn(P.VAPOUR, R5.range(-1, 1) * REACH2 * 0.8, -R5.range(0, 3), R5.range(-10, 10), -R5.range(6, 16), R5.range(0.6, 1), C[5], R5.range(3, 5));
        }
        ps.update(dt);
        bits.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        const out = 1 - smooth(HOLD + 0.2, HOLD + MELT + 0.6, t), fr = front(t);
        if (out > 0 && t > CHARGE) frost(p, C, -Math.max(12, fr + 1), Math.max(12, fr + 1), REACH2, out, fr);
        ring(p, true);
        drawCrystals(p, true);
        ps.draw(p, "back");
      },
      draw(p) {
        ring(p, false);
        drawCrystals(p, false);
        if (t < CHARGE) {
          const k = t / CHARGE, beat = 1 + 0.25 * Math.exp(-((t - CHARGE * 0.55) ** 2) / 2e-3) + 0.3 * Math.exp(-((t - CHARGE * 0.85) ** 2) / 2e-3);
          snowflake2(p, C, 0, CORE_Y, (2 + 5.5 * k * k) * beat, t * 4, k);
        } else if (t < CHARGE + 0.22) {
          const a = (t - CHARGE) / 0.22;
          flare(p, 0, CORE_Y, 36 * Math.pow(1 - a, 1.5), 1 - a, C);
          p.glow(0, CORE_Y, 46, WHITE, 0.6 * (1 - a));
        }
        if (t > CHARGE) {
          const k = (1 - smooth(HOLD, HOLD + MELT + 0.3, t)) * (0.85 + 0.15 * Math.sin(t * 2.4)), fr = front(t);
          for (let i = -3; i <= 3; i++) p.glow(i / 3.5 * fr, -4, 26, C[4], 0.16 * k);
        }
        bits.draw(p);
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/holy/divine-shield.js
  var divine_shield_exports = {};
  __export(divine_shield_exports, {
    act: () => act2,
    draw: () => draw2,
    drawBack: () => drawBack2,
    meta: () => meta13
  });

  // vendor/pixelfx/src/fx/holy/_lib.js
  var GOLD = ["#3b1d2a", "#7a3a2c", "#c4652e", "#f0a040", "#ffd25e", "#fff0a0", "#fffbe0", "#ffffff"];
  var SHAPES = /* @__PURE__ */ new WeakMap();
  function shapeOf(A) {
    let s = SHAPES.get(A.mask);
    if (s && s.x === A.x && s.y === A.y) return s;
    const m = A.mask, inside2 = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i] > 0;
    const edge = [], out = [];
    for (let j = -1; j <= m.h; j++)
      for (let i = -1; i <= m.w; i++) {
        const nb = inside2(i - 1, j) + inside2(i + 1, j) + inside2(i, j - 1) + inside2(i, j + 1);
        if (inside2(i, j)) {
          if (nb < 4) edge.push([A.x + i, A.y + j]);
        } else if (nb) out.push([A.x + i, A.y + j]);
      }
    s = { x: A.x, y: A.y, edge, out, top: A.y, bottom: A.y + m.h, at: (x, y) => inside2(Math.floor(x) - A.x, Math.floor(y) - A.y) };
    SHAPES.set(A.mask, s);
    return s;
  }
  function oval(p, cx, cy, rx, ry, c, a = 1, keep2 = null) {
    if (rx < 0.5) return;
    const n = Math.ceil(Math.max(rx, ry) * TAU * 1.5) + 6, fc = typeof c === "function", fa = typeof a === "function";
    for (let j = 0; j < n; j++) {
      const g = j / n * TAU;
      if (keep2 && !keep2(g)) continue;
      p.dot(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, fc ? c(g) : c, fa ? a(g) : a);
    }
  }

  // vendor/pixelfx/src/fx/holy/divine-shield.js
  var meta13 = {
    name: "Divine shield",
    desc: "A bubble of gold light round the character: a bright rim and a thin gold film, meridians turning like a slow globe, a sheen sweeping across and sparkles winking on it.",
    tags: ["holy", "shield", "bubble", "barrier", "buff", "character", "loop"],
    size: [88, 84],
    origin: [44, 68],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: GOLD, radius: 29, seed: 8 }
  };
  var BRACE = { turn: 0.7, crouch: 3, lean: 1, fx: 5, fy: -33, bx: 10, by: -20, ffx: 4, fbx: -2 };
  var act2 = {
    onBody: true,
    poses: [
      [0, BRACE],
      [0.6, { ...BRACE, crouch: 4 }],
      [1.2, { ...BRACE, fy: -35, crouch: 3 }],
      [1.8, { ...BRACE, crouch: 4 }],
      [2.4, BRACE]
    ]
  };
  var CY4 = -22;
  var TILT = 0.34;
  var N4 = 4;
  var FLOOR_SY = 0.26;
  function onSphere(r, lat, lon) {
    const X = r * Math.cos(lat) * Math.sin(lon), Y = r * Math.sin(lat), Z = r * Math.cos(lat) * Math.cos(lon);
    return [X, CY4 - (Y * Math.cos(TILT) - Z * Math.sin(TILT)), Y * Math.sin(TILT) + Z * Math.cos(TILT)];
  }
  var sheen = (t, T) => -1.7 + 3.4 * clamp(t / T % 1 / 0.55);
  function lattice(p, t, o, back) {
    const C = fit(o.palette, 8), r = o.radius, T = meta13.duration, phi = t / T * (Math.PI / N4), sw = sheen(t, T), seen = /* @__PURE__ */ new Map();
    const dot2 = (x, y, z) => {
      if (z < 0 !== back) return;
      const key = Math.floor(x) * 1e3 + Math.floor(y), f = Math.abs(z) / r, q = (x - (y - CY4)) / (r * 1.414), hot = Math.abs(q - sw) < 0.12 ? 1 : 0, v = seen.get(key);
      if (!v || f < v[2]) seen.set(key, [x, y, f, hot || (v ? v[3] : 0)]);
    };
    for (let k = 0; k < 2 * N4; k++) {
      const lon = phi + k * Math.PI / N4;
      for (let lat = -Math.PI / 2; lat <= Math.PI / 2; lat += 0.7 / r) dot2(...onSphere(r, lat, lon));
    }
    for (let lon = 0; lon < TAU; lon += 0.7 / r) dot2(...onSphere(r, 0, lon));
    for (const [x, y, f, hot] of seen.values()) {
      if (back) p.blend(x, y, C[4], 0.32);
      else if (hot) p.px(x, y, WHITE);
      else if (f < 0.4) p.px(x, y, C[6]);
      else p.blend(x, y, f < 0.7 ? C[6] : C[5], f < 0.7 ? 0.8 : 0.55);
    }
  }
  function film(p, t, o, back) {
    const C = fit(o.palette, 8), r = o.radius, sw = sheen(t, meta13.duration);
    p.each(-r - 1, CY4 - r - 1, r + 1, CY4 + r + 1, (x, y, sx, sy) => {
      const d = Math.hypot(x, y - CY4) / r;
      if (d >= 1) return;
      const q = (x - (y - CY4)) / (r * 1.414), hot = Math.max(0, 1 - Math.abs(q - sw) / 0.22);
      const a = (back ? 0.07 : 0.03) + 0.26 * Math.pow(d, 6) + 0.2 * hot * (back ? 0.3 : 1);
      p.blendPx(sx, sy, hot > 0.5 && !back ? C[6] : C[5], a);
    });
  }
  function drawBack2(p, t, o) {
    const C = fit(o.palette, 8), r = o.radius, rf = Math.sqrt(r * r - CY4 * CY4);
    film(p, t, o, true);
    lattice(p, t, o, true);
    oval(p, 0, 0, rf, rf * FLOOR_SY, C[5], 0.8, (g) => Math.sin(g) < 0);
    p.glow(0, CY4, r * 1.1, C[4], 0.14);
  }
  function draw2(p, t, o) {
    const C = fit(o.palette, 8), r = o.radius, T = meta13.duration, rf = Math.sqrt(r * r - CY4 * CY4), A = o.actor;
    if (A) for (const [x, y] of shapeOf(A).out) p.light(x, y, C[5], 0.3);
    film(p, t, o, false);
    lattice(p, t, o, false);
    const sw = sheen(t, T);
    for (let j = 0, n = Math.ceil(r * TAU * 1.4); j < n; j++) {
      const g = j / n * TAU, x = Math.cos(g) * r, y = CY4 + Math.sin(g) * r, q = (x - (y - CY4)) / (r * 1.414);
      const lit = Math.cos(g + 2.36), hot = Math.abs(q - sw) < 0.15;
      p.dot(x, y, hot || lit > 0.75 ? WHITE : lit > -0.2 ? C[6] : C[5], 1);
      p.dot(Math.cos(g) * (r - 1), CY4 + Math.sin(g) * (r - 1), C[4], 0.35 + 0.3 * lit);
    }
    p.glowRing(0, CY4, r, 6, C[4], 0.32);
    const phi = t / T * (Math.PI / N4);
    for (let k = 0; k < 2 * N4; k++) {
      const [x, y, z] = onSphere(r, 0, phi + k * Math.PI / N4);
      if (z < r * 0.15) continue;
      p.px(x, y, WHITE);
      if (z > r * 0.45) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.blend(x + dx, y + dy, C[6], 0.7);
      p.glow(x, y, 4, C[5], 0.3);
    }
    const [px0, py0] = onSphere(r, Math.PI / 2, 0);
    sparkle(p, px0, py0, 2 + Math.round(1.5 + 1.5 * Math.sin(t / T * TAU * 2)), WHITE, C[6], 0.45);
    for (const off of [0, Math.PI]) {
      const g = t / T * TAU + off + 0.8;
      sparkle(p, Math.cos(g) * r, CY4 + Math.sin(g) * r, 2, WHITE, C[6], 0.4);
    }
    for (let g = 3.55; g < 4.2; g += 0.04) p.px(Math.cos(g) * r * 0.74, CY4 + Math.sin(g) * r * 0.74, g > 3.7 && g < 4.05 ? WHITE : C[6]);
    p.px(Math.cos(3.4) * r * 0.62, CY4 + Math.sin(3.4) * r * 0.62, WHITE);
    for (let g = 0.45; g < 0.8; g += 0.05) p.dot(Math.cos(g) * r * 0.8, CY4 + Math.sin(g) * r * 0.8, C[5], 0.6);
    oval(p, 0, 0, rf, rf * FLOOR_SY, (g) => Math.sin(g) > 0.6 ? WHITE : C[6], 1, (g) => Math.sin(g) >= 0);
    for (let i = -2; i <= 2; i++) p.glow(i * rf * 0.5, 0, 12, C[4], 0.18);
    cycle(t, T, 9, o.seed, (g) => g.range(0.35, 0.6), (age, life, R5) => {
      const [x, y, z] = onSphere(r, R5.range(-1.2, 1.3), R5.range(0, TAU) + phi), k = Math.sin(age / life * Math.PI);
      if (z < 0) return;
      sparkle(p, x, y, 1 + 2.5 * k * R5.range(0.6, 1), WHITE, C[6], 0.45 * k);
    });
    cycle(t, T, 12, o.seed + 1, (g) => g.range(1.2, 2.2), (age, life, R5) => {
      const x0 = R5.range(-0.7, 0.7) * r, u = age / life, x = x0 + Math.sin(u * 6 + R5.range(0, 6)) * 2, y = CY4 + r * 0.75 - u * r * 1.4;
      if (Math.hypot(x, y - CY4) > r - 2) return;
      p.dot(x, y, u < 0.5 ? C[6] : C[5], Math.sin(u * Math.PI));
      p.light(x, y, C[5], 0.4 * Math.sin(u * Math.PI));
    });
  }

  // vendor/pixelfx/src/fx/explosions/big-explosion.js
  var big_explosion_exports = {};
  __export(big_explosion_exports, {
    create: () => create12,
    meta: () => meta14
  });
  var meta14 = {
    name: "Big explosion",
    desc: "A huge ground blast in three beats: a white dome, a rolling fireball that climbs into a mushrooming smoke column, heavy rocks, and fires left burning.",
    tags: ["explosion", "fire", "smoke", "debris", "mushroom", "big", "ground", "one-shot"],
    size: [360, 300],
    origin: [180, 262],
    duration: 7.2,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"], stone: "#4a3f69", seed: 11 }
  };
  var RAD = 30;
  var POWER = 1.45;
  var EARTH = 1.6;
  var SM = ["#83777f", "#6e6470", "#575060", "#3f3947", "#29242f"].map(hex);
  var BLASTS = [
    { t: 0, x: 0, y: -9, rad: RAD, power: POWER, main: true },
    { t: 0.13, x: -17, y: -30, rad: 17, power: 0.9 },
    { t: 0.25, x: 15, y: -46, rad: 15, power: 0.8 }
  ];
  function create12(o) {
    const F = fit(o.palette, 8), FR = fireRamp(F), HR = heatRamp(FR), st = stone(o.stone), R5 = new Rng(o.seed), floor2 = () => 0, WARM = mix(F[3], F[6], 0.45);
    const [W4, H2] = meta14.size, [OX2, OY2] = meta14.origin, X0 = -OX2 + 3, X1 = W4 - OX2 - 3, Y02 = -OY2 + 3, Y1 = H2 - OY2 - 3;
    let blazes;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [F[6], F[5], F[3], F[2]], onLand: (x, y) => blazes.add(x, y - 0.25, R5.range(3, 4.4), R5.range(0.7, 1.25)) });
    blazes = new Blazes(ps);
    const rocks = new Bits({ ground: floor2 }), lights = new Lights(), flashes = [], rings = [];
    const plume = new Plume(R5, {
      x: 0,
      y: -34,
      rise: 118,
      tau: 1.25,
      drift: 4,
      tube: [9, 21],
      ring: [2, 19],
      grow: 1,
      n: 42,
      size: [6, 11],
      swell: 0.9,
      spin: 2.6,
      spinTau: 1.7,
      heat: 1.2,
      cool: 0.42,
      under: 0.5,
      tilt: 0.22,
      squash: 0.72,
      fade: [4.4, 6.4],
      spread: 22
    });
    const column2 = new Column(R5, { w: 5, foot: 18, speed: 85, size: [7, 11], n: 28, sway: 2.5 });
    const top = () => {
      const S = plume.shape();
      return S.y + S.tube * 0.45;
    };
    let t = 0, next = 0;
    const blast = ({ x, y, rad: rad2, power, main }) => {
      if (!main) flashes.push({ x, y, r: rad2 * 1.05, life: 0.06, max: 0.06 });
      if (!main) rings.push({ x, y, r0: rad2 * 0.45, r1: rad2 * 2.7, life: 0.36, max: 0.36, thick: 3, c: F[5] }, { x, y, r0: rad2 * 0.3, r1: rad2 * 1.6, life: 0.24, max: 0.24, thick: 1.8, c: F[3] });
      lights.add(x, main ? y - 24 : y, main ? 72 : rad2 * 3.4, WARM, 0.6 * power, 0.8);
      lights.add(x, main ? y - 12 : y, main ? 44 : rad2 * 1.6, WHITE, 0.6, 0.1);
      const down = main ? 0.25 : Math.PI;
      for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, x + R5.range(-2.5, 2.5), y + R5.range(-2.5, 2.5), R5.range(-20, 20), R5.range(-40, -10), R5.range(0.18, 0.3), 0, R5.range(rad2 * 0.4, rad2 * 0.55));
      for (let i = 0; i < Math.round(26 * power); i++) {
        const a = main ? R5.range(-Math.PI - down, down) : R5.range(0, TAU), d = R5.range(0, rad2 * 0.55), sp = R5.range(40, 200) * power;
        ps.spawn(P.FIRE, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 40, R5.range(0.55, 1.15), 0, R5.range(rad2 * 0.22, rad2 * 0.46), 0, R5.chance(0.45) ? PF.SMOKES | PF.BIG : 0);
      }
      for (let i = 0; i < 5; i++) {
        const a = R5.range(-Math.PI, 0), d = R5.range(rad2 * 0.1, rad2 * 0.5);
        ps.spawn(P.SMOKE, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a) * 30, Math.sin(a) * 20 - 30, R5.range(0.9, 1.5), hex("#221d26"), R5.range(rad2 * 0.15, rad2 * 0.26), R5.range(0.06, 0.2), PF.BIG);
      }
      for (let i = 0; i < Math.round(8 * power); i++) {
        const a = R5.range(-Math.PI, 0), d = R5.range(0, rad2 * 0.7), sp = R5.range(15, 90);
        ps.spawn(P.SMOKE, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.6 - 35, R5.range(1.8, 2.8), 0, R5.range(rad2 * 0.26, rad2 * 0.4), R5.range(0.12, 0.45), PF.BIG);
      }
      for (let i = 0; i < Math.round(80 * power); i++) {
        const a = R5.range(0, TAU), sp = R5.range(170, main ? 470 : 380);
        ps.spawn(P.SPARK, x, y, Math.cos(a) * sp, Math.sin(a) * sp - 70, R5.range(0.2, 0.65));
      }
      for (let i = 0; i < Math.round(30 * power); i++) {
        const a = R5.range(0, TAU), sp = R5.range(30, 150);
        ps.spawn(P.EMBER, x + Math.cos(a) * rad2 * 0.4, y + Math.sin(a) * rad2 * 0.4, Math.cos(a) * sp, Math.sin(a) * sp - 75, R5.range(1.4, 3), F[3]);
      }
      if (!main) return;
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI / 2 + R5.range(-1.3, 1.3), sp = R5.range(160, 340);
        ps.spawn(P.BRAND, x, y, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.8, 1.5));
      }
      for (let i = 0; i < 18; i++) {
        const s = R5.sign();
        ps.spawn(P.SMOKE, s * R5.range(0, RAD * 0.6), -R5.range(1, 6), s * R5.range(3, 9) * RAD, -R5.range(2, 15), R5.range(1.3, 2.2), st.dust, R5.range(8, 12), R5.range(0, 0.06), PF.BIG);
      }
      for (let i = 0; i < Math.round(EARTH * 12); i++)
        ps.spawn(P.SMOKE, R5.range(-0.3, 0.3) * RAD, -R5.range(2, RAD * 0.6), R5.range(-15, 15), -R5.range(60, 190) * EARTH * 0.6, R5.range(1.6, 2.6), st.dust, R5.range(8, 12), R5.range(0, 0.15), PF.BIG);
      for (let i = 0; i < Math.round(EARTH * RAD * 4); i++) {
        const u = R5.range(-1, 1), a = -Math.PI / 2 + u * 0.55, sp = R5.range(5, 15) * RAD * (1 - 0.45 * Math.abs(u));
        ps.spawn(P.GRIT, u * 0.25 * RAD, -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(1.4, 2.4), R5.pick([st.light, st.body, st.body, st.shade]), R5.chance(0.45) ? 2 : 1);
      }
      for (let i = 0; i < 26; i++) {
        const big = i < 10, hot = R5.chance(0.45), sx = R5.sign();
        rocks.add({ kind: B.CHUNK, x: R5.range(-0.4, 0.4) * RAD, y: -4, vx: sx * R5.range(30, big ? 120 : 150), vy: -R5.range(big ? 280 : 320, big ? 480 : 560), g: 1, drag: 0.3, bounce: 0.3, life: R5.range(3.6, 5), a: R5.range(0, TAU), va: R5.range(-14, 14), s: big ? R5.range(2.6, 3.8) : R5.range(1.2, 2.4), heat: hot ? R5.range(0.6, 1) : 0 });
      }
    };
    return {
      update(dt) {
        t += dt;
        while (next < BLASTS.length && t >= BLASTS[next].t) blast(BLASTS[next++]);
        if (t > 0.08) plume.update(dt);
        const S = plume.shape(), k = 1 - smooth(2.2, 3.1, t);
        if (t > 0.2 && t < 3.1) {
          if (R5.chance(8 * k * dt)) ps.spawn(P.SMOKE, R5.range(-10, 10), -R5.range(1, 6), R5.range(-8, 8), -R5.range(40, 80), R5.range(1.5, 2.3), st.dust, R5.range(5, 8), 0, PF.BIG);
          if (t < 1.5 && R5.chance(16 * dt)) ps.spawn(P.FIRE, R5.range(-6, 6), -R5.range(4, 14), R5.range(-10, 10), -R5.range(90, 150), R5.range(0.5, 0.8), 0, R5.range(4, 7.5), 0, R5.chance(0.5) ? PF.SMOKES | PF.BIG : 0);
          if (t > 0.45 && R5.chance(12 * k * dt)) {
            const s = R5.sign();
            ps.spawn(P.SMOKE, s * R5.range(40, 120), -R5.range(1, 4), -s * R5.range(10, 30), -R5.range(0, 5), R5.range(1.3, 1.9), st.dust, R5.range(3.5, 5.5), 0, PF.BIG);
          }
        }
        if (t > 0.3 && t < 3 && R5.chance(10 * plume.hot() * dt)) {
          const a = R5.range(0, TAU);
          ps.spawn(P.EMBER, S.x + Math.cos(a) * (S.ring + S.tube), S.y + Math.sin(a) * S.tube * 0.5, Math.cos(a) * R5.range(40, 90), -R5.range(10, 60), R5.range(1.2, 2.4), F[3]);
        }
        if (t > 1.4 && t < 4.6 && R5.chance(7 * dt)) ps.spawn(P.FLAKE, S.x + R5.range(-1, 1) * (S.ring + S.tube), S.y + S.tube * 0.6, R5.range(-6, 6), R5.range(0, 10), R5.range(2, 3), R5.pick([SM[1], SM[2], F[2]]), R5.range(0.6, 1.2));
        column2.update(dt, top(), t > 0.22 && t < 2.5 ? 1 : 0);
        draft(ps, dt, { x: 0, top: S.y + S.tube * 0.4, w: 9 + 7 * Math.min(1, t), up: 170, pull: 130, low: 12, reach: 130, k: 1 - smooth(2.5, 3.8, t) });
        for (const a of [flashes, rings]) for (let i = a.length - 1; i >= 0; i--) if ((a[i].life -= dt) <= 0) a.splice(i, 1);
        for (const b of rocks.list) b.pvy = b.vy;
        rocks.update(dt);
        for (let i = rocks.list.length - 1; i >= 0; i--) {
          const b = rocks.list[i];
          if (b.x < X0 + 4 || b.x > X1 - 4) {
            rocks.list.splice(i, 1);
            continue;
          }
          if (b.heat > 0) {
            b.heat = Math.max(0, b.heat - dt * 0.3);
            if (!b.rest && b.heat > 0.25) {
              (b.pts ??= []).push({ x: b.x, y: b.y, t });
              if (R5.chance(14 * dt)) ps.spawn(P.FIRE, b.x, b.y, b.vx * 0.1, b.vy * 0.1 - 8, R5.range(0.16, 0.3), 0, R5.range(1.2, 2.2));
            } else if (b.rest && R5.chance(3 * b.heat * dt)) ps.spawn(P.SMOKE, b.x, b.y - 1, R5.range(-3, 3), -R5.range(5, 12), R5.range(0.8, 1.4), 0, R5.range(1.6, 2.6));
          }
          const landed = b.pvy > 0 && b.vy <= 0 || b.rest && !b.dusted;
          if (landed && b.pvy > 60) {
            for (let j = 0; j < 2 + Math.round(b.s); j++) ps.spawn(P.DUST, b.x + R5.range(-1.5, 1.5), -0.5, R5.sign() * R5.range(10, 50), -R5.range(2, 20), R5.range(0.3, 0.7), st.dust, R5.range(1.3, 1 + b.s));
            if (b.heat > 0.5 && !b.dusted) blazes.add(b.x, -0.25, R5.range(1.2, 2.2), 0.45);
          }
          if (b.rest) b.dusted = true;
          if (b.pts) while (b.pts.length && t - b.pts[0].t > 0.45) b.pts.shift();
        }
        blazes.update(dt);
        ps.update(dt);
        cull(ps, X0, Y02, X1, Y1);
        lights.update(dt);
      },
      drawBack(p) {
        scorch2(p, HR, t, 52, 3.4, 1 - smooth(meta14.duration - 1.6, meta14.duration - 0.3, t), 3);
        const k = t / 0.6;
        if (k < 1) band(p, 0, 0.5, 132 * ease.outCubic(k), 0.16, Math.max(1, 6 * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) < 0);
        drawPs(p, ps, "back", FR);
        column2.draw(p, top(), FR, SM, 1 - t / 1.4, plume.hot());
        plume.draw(p, FR, SM);
        blazes.drawBack(p);
      },
      draw(p) {
        const k = t / 0.6;
        if (k < 1) band(p, 0, 0.5, 132 * ease.outCubic(k), 0.16, Math.max(1, 6 * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) >= 0);
        if (t < 0.04) {
          dome(p, F, 0, 44, 1);
          p.glow(0, -30, 68, WHITE, 0.6);
        } else if (t < 0.11) dome(p, F, 0, 38 - (t - 0.04) * 120, 1 - (t - 0.04) / 0.07);
        for (const b of rocks.list) {
          if (b.pts) trail(p, b.pts, t, FR, SM, 0.45, 0.6 + b.s * 0.3, b.heat);
          rock(p, b, st, FR);
        }
        drawPs(p, ps, "front", FR);
        if (t < 0.24) flare(p, 0, -14, 70 * Math.pow(1 - t / 0.24, 1.4), 1 - t / 0.24, F);
        if (t < 0.5) {
          const u = t / 0.5, r = 34 + 80 * ease.outCubic(u);
          p.ring(0, 0, r, Math.max(1, 3 * (1 - u) + 0.5), u < 0.3 ? F[6] : u < 0.6 ? F[5] : F[3], (v, a) => Math.sin(a) > 0 ? 0 : Math.min(1, (1 - u) * 1.6));
          glowDome(p, 0, 0, r, 6, F[4], 0.35 * (1 - u));
        }
        for (const f of flashes) {
          const k2 = f.life / f.max, r = f.r * (0.8 + 0.2 * k2);
          p.circle(f.x, f.y, r + 1.2, F[2]);
          p.circle(f.x, f.y, r, k2 > 0.45 ? F[6] : F[5]);
          p.circle(f.x, f.y, r * 0.6, k2 > 0.45 ? WHITE : F[6]);
        }
        for (const r of rings) {
          const k2 = r.life / r.max, e = 1 - Math.pow(k2, 3);
          p.ring(r.x, r.y, r.r0 + (r.r1 - r.r0) * e, Math.max(1, r.thick * k2 + 0.4), r.c, Math.min(1, k2 * 1.6));
        }
        const hot = plume.hot(), flash = Math.max(0, 1 - t / 0.9);
        pool(p, 0, 1, 150, 22, F[3], 0.24 * hot + 0.5 * flash * flash);
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/lightning/thunderclap.js
  var thunderclap_exports = {};
  __export(thunderclap_exports, {
    act: () => act3,
    create: () => create13,
    meta: () => meta15
  });
  var meta15 = {
    name: "Thunderclap",
    desc: "A thunderclap round the caster: a white flash, forked bolts burst out and stab the floor, a heavy shock ring tears across the ground raising dust and grit, sparks streak away.",
    tags: ["lightning", "electric", "nova", "aoe", "spell", "shockwave", "one-shot"],
    size: [288, 156],
    origin: [144, 124],
    duration: 1.9,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: VOLT, sparks: PLASMA, reach: 104, seed: 6 }
  };
  var WIDE = { turn: 1.15, crouch: 5, lean: -1, fx: -15, fy: -33, bx: 15, by: -33, ffx: -7, fbx: 8 };
  var CLAP_ = { turn: 1.15, y: -2, crouch: 0, fx: -1, fy: -45, bx: 1, by: -45, ffx: -3, ffy: -5, fbx: 4, fby: -5 };
  var act3 = {
    onBody: true,
    follow: 0,
    target: { x: 104 },
    poses: [
      [-0.46, READY],
      [-0.18, WIDE],
      [0.08, { ...WIDE, crouch: 6 }],
      [0.12, CLAP_, "snap"],
      [0.55, { ...CLAP_, y: 0, ffy: -4, fby: -4, crouch: 1 }],
      [1.05, { turn: 1, crouch: 3, fx: -10, fy: -28, bx: 11, by: -28, ffx: -4, fbx: 5 }],
      [1.7, READY]
    ],
    hits: [
      { t: 0.12, stop: 0.13, shake: 0.3, amp: 3, target: false },
      { t: 0.42, push: 2, straw: 14, y: -8, skin: "shock", shiver: 0.5 },
      { t: 1.2, push: 0, straw: 0, flash: 0, skin: null }
    ]
  };
  var CLAP = 0.12;
  var CY5 = -22;
  var BK = [1, 0.7, 0.95, 0.5, 0.8, 0.3];
  var DUST3 = hex("#6e6382");
  var STONE2 = ["#655b7a", "#4a4263", "#342d45"].map(hex);
  var ASH3 = hex("#5b5566");
  function create13(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), REACH2 = o.reach, floor2 = () => 0;
    const ps = new Particles({ rng: R5, ground: floor2, sparks: o.sparks }), hot = new Particles({ rng: R5, ground: floor2 }), lights = new Lights();
    const bolts = Array.from({ length: 8 }, (_, i) => {
      const down = i % 2 === 0, side = i % 4 < 2 ? -1 : 1, a = down ? side > 0 ? R5.range(0.35, 0.75) : Math.PI - R5.range(0.35, 0.75) : side > 0 ? -R5.range(0.15, 1.2) : Math.PI + R5.range(0.15, 1.2);
      const L = down ? -CY5 / Math.sin(a) : R5.range(40, 62), x1 = Math.cos(a) * L, y1 = down ? 0 : CY5 + Math.sin(a) * L;
      return { down, x1, y1, t0: CLAP + R5.range(0, 0.06) };
    });
    const front = (t2) => t2 < CLAP ? 0 : 8 + (REACH2 - 8) * ease.outCubic(clamp((t2 - CLAP) / 0.5));
    let t = 0, clapped = false;
    const landed = bolts.map(() => false);
    return {
      update(dt) {
        t += dt;
        if (t < CLAP && R5.chance(60 * dt)) {
          const a = R5.range(0, TAU), d = R5.range(16, 30), T = R5.range(0.07, 0.1), v = d * 3 / (Math.exp(3 * T) - 1);
          ps.spawn(P.STREAK, Math.cos(a) * d, CY5 + Math.sin(a) * d * 0.8, -Math.cos(a) * v, -Math.sin(a) * v * 0.8, T, R5.chance(0.5) ? C[6] : C[5]);
        }
        if (t >= CLAP && !clapped) {
          clapped = true;
          lights.add(0, CY5 - 10, 100, C[4], 0.65, 0.45);
          lights.add(0, CY5, 26, WHITE, 0.5, 0.07);
          for (let i = 0; i < 64; i++) {
            const a = R5.range(0, TAU), sp = R5.range(170, 380) * (Math.sin(a) > 0.4 ? 0.5 : 1);
            ps.spawn(P.SPARK, Math.cos(a) * 6, CY5 + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 40, R5.range(0.2, 0.55));
          }
          for (let i = 0; i < 8; i++) ps.spawn(P.SMOKE, R5.range(-8, 8), CY5 + R5.range(-6, 6), R5.range(-25, 25), -R5.range(10, 30), R5.range(0.8, 1.3), mix(ASH3, C[4], 0.3), R5.range(4, 7), R5.range(0.05, 0.2));
        }
        for (const [i, b] of bolts.entries())
          if (b.down && !landed[i] && t >= b.t0) {
            landed[i] = true;
            lights.add(b.x1, -4, 46, C[4], 0.7, 0.25);
            for (let j = 0; j < 12; j++) {
              const a = -Math.PI / 2 + R5.range(-1.2, 1.2), sp = R5.range(70, 240);
              ps.spawn(P.SPARK, b.x1, -1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.5));
            }
            for (let j = 0; j < 5; j++) hot.spawn(P.SPARK, b.x1 + R5.range(-2, 2), -1, R5.range(-80, 80), -R5.range(60, 180), R5.range(0.4, 0.8));
          }
        const fr = front(t);
        if (t > CLAP && t < CLAP + 0.5)
          for (const s of [-1, 1]) {
            if (R5.chance(70 * dt)) ps.spawn(P.SMOKE, s * fr + R5.range(-3, 3), -R5.range(1, 4), s * R5.range(10, 40), -R5.range(5, 20), R5.range(0.6, 1.1), DUST3, R5.range(3, 6) * (1 - 0.4 * (fr / REACH2)), 0, PF.BIG);
            if (R5.chance(50 * dt)) ps.spawn(P.GRIT, s * fr, -1, s * R5.range(10, 60), -R5.range(60, 180), R5.range(0.8, 1.3), R5.pick(STONE2), R5.chance(0.3) ? 2 : 1);
          }
        ps.update(dt);
        hot.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        for (const b of bolts) if (b.down && t >= b.t0) scorch(p, b.x1, 0, 9, Math.pow(clamp(1 - (t - b.t0) / 1.1), 1.3), 1 - smooth(1.4, 1.85, t));
        const u = (t - CLAP) / 0.5;
        if (u > 0 && u < 1) band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) < 0, u < 0.15);
        ps.draw(p, "back");
        hot.draw(p, "back");
      },
      draw(p) {
        const f = Math.floor(t * 30 + 1e-4), u = (t - CLAP) / 0.5, A = o.actor;
        const a = t - CLAP;
        if (a >= 0 && a < 0.07) p.mask(A.mask, A.x, A.y, a < 0.035 ? WHITE : C[6]);
        if (a >= 0 && a < 0.2) {
          const q = a / 0.2;
          flare(p, 0, CY5, 44 * Math.pow(1 - q, 1.4), 1 - q, C);
          if (q < 0.35) p.circle(0, CY5, 10 * (1 - q * 2) + 2, WHITE);
          p.glow(0, CY5, 44, C[5], 0.32 * (1 - q));
        }
        for (const [i, b] of bolts.entries()) {
          const ba = Math.floor((t - b.t0) * 30 + 1e-4);
          if (t < b.t0 || ba >= BK.length) continue;
          const r = rng(o.seed, 3, i, ba >> 1);
          stroke(p, zigzag(r, 0, CY5, b.x1, b.y1, 0.25, b.down ? 0.5 : 0.8), BK[ba], C, ba === 0 ? 1 : 0.8, { hero: ba === 0 });
          if (b.down) {
            p.circle(b.x1, -1, 3 * BK[ba] + 1, C[5]);
            p.px(b.x1, -1, WHITE);
            p.glow(b.x1, -3, 20, C[5], 0.5 * BK[ba]);
          } else if (ba < 2) sparkle(p, b.x1, b.y1, 4, C[6], C[4], 0.4);
        }
        if (u > 0 && u < 1) {
          band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) >= 0, u < 0.15);
          for (const s of [-1, 1]) p.glow(s * front(t), -3, 28, C[4], 0.45 * (1 - u));
          const ua = (t - CLAP) / 0.26;
          const ra = 8 + 60 * ease.outCubic(ua);
          if (ua < 1) p.ring(0, CY5, ra, Math.max(1, 2 * (1 - ua)), ua < 0.25 ? C[5] : ua < 0.6 ? C[4] : C[3], (v, g) => CY5 + Math.sin(g) * ra > -1 ? 0 : 0.85 - 0.85 * ua);
        }
        if (a > 0.2 && a < 0.9) {
          const r = rng(o.seed, 9, f), k = 1 - (a - 0.2) / 0.7;
          if (r.next() < 0.8) {
            const x0 = r.range(-14, 14), y0 = r.range(-34, -4), b = r.range(0, TAU), l = r.range(6, 13);
            crackle(p, zigzag(r, x0, y0, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, 0.4, 0.3), 0.85 * k + 0.1, C, 0.35);
          }
        }
        ps.draw(p, "front");
        hot.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/explosions/plasma-explosion.js
  var plasma_explosion_exports = {};
  __export(plasma_explosion_exports, {
    create: () => create14,
    meta: () => meta16
  });
  var meta16 = {
    name: "Plasma explosion",
    desc: "A blue-violet energy blast with no smoke: a white flash, a ball of plasma swelling into a thinning shell, shock rings in and out of depth, lightning arcs crackling off it.",
    tags: ["explosion", "plasma", "energy", "electric", "magic", "sci-fi", "one-shot"],
    size: [224, 200],
    origin: [112, 100],
    duration: 1.7,
    loop: false,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0a0828", "#1a1c6e", "#2c3cc0", "#4a7cf0", "#7cc0ff", "#c8ecff", "#ffffff"],
      accent: ["#1c0a30", "#4a1a8c", "#8a3ce0", "#c48cff", "#f0d8ff"],
      seed: 7
    }
  };
  var BALL = 0.55;
  function create14(o) {
    const C = fit(o.palette, 7), V = fit(o.accent, 5), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, sparks: [C[6], C[5], C[4], V[3]] }), lights = new Lights();
    lights.add(0, 0, 96, C[4], 1, 0.6);
    lights.add(0, 0, 40, WHITE, 0.9, 0.1);
    lights.add(0, 0, 70, V[2], 0.5, 1.1);
    for (let i = 0; i < 46; i++) {
      const a = R5.range(0, TAU), sp = R5.range(140, 360);
      ps.spawn(P.MOTE, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.42), R5.pick([C[6], C[5], C[4], V[3]]), R5.range(0.7, 1.1));
    }
    for (let i = 0; i < 26; i++) {
      const a = R5.range(0, TAU), sp = R5.range(40, 140);
      ps.spawn(P.FLAKE, Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.8, 1.5), R5.pick([C[5], V[3], V[4]]), R5.range(0.6, 1.6));
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        if (t > 0.12 && t < 0.9 && R5.chance(30 * dt)) {
          const a = R5.range(0, TAU), r = shell(t);
          ps.spawn(P.STAR, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * R5.range(10, 40), Math.sin(a) * R5.range(10, 40), R5.range(0.3, 0.6), R5.chance(0.5) ? C[5] : V[4], R5.range(0.5, 1.8));
        }
        ps.update(dt);
        cull(ps, -meta16.origin[0] + 3, -meta16.origin[1] + 3, meta16.size[0] - meta16.origin[0] - 3, meta16.size[1] - meta16.origin[1] - 3);
        lights.update(dt);
      },
      drawBack(p) {
        tilted(p, t, C, V, true);
      },
      draw(p) {
        if (t < BALL) {
          const u = t / BALL, r = shell(t), hollow = smooth(0.35, 1, u), boil = Math.floor(t * 20);
          p.shade(-r - 3, -r - 3, r + 3, r + 3, (x, y, out) => {
            const d = Math.hypot(x, y), a = Math.atan2(y, x), edge = r * (1 + 0.1 * noise(a * 3 + boil * 0.7, 3));
            if (d > edge) return;
            const v = d / edge;
            if (v < hollow * 0.92) return;
            const n = noise(a * 4 + d * 0.25 + boil * 0.5, 5), w = v + n * 0.14, fil = Math.abs(Math.sin(a * 5 + d * 0.32 - t * 14 + n * 2.5)) < 0.1;
            out.k = 0.25 * (1 - u);
            if (v > 0.9) return V[2];
            if (fil && v > 0.3) return u < 0.5 ? WHITE : C[5];
            return w < 0.32 - u * 0.25 ? WHITE : w < 0.52 ? C[5] : w < 0.72 ? C[4] : w < 0.86 ? u < 0.5 ? C[3] : V[3] : V[2];
          });
          p.glow(0, 0, r * 1.6 + 6, C[4], 0.6 * (1 - u));
        }
        if (t < 0.07) p.circle(0, 0, 9 - t * 60, WHITE);
        if (t < 0.25) flare(p, 0, 0, 52 * Math.pow(1 - t / 0.25, 1.3), 1 - t / 0.25, C);
        const u1 = t / 0.42;
        if (u1 < 1) {
          p.ring(0, 0, 8 + 84 * ease.outCubic(u1), Math.max(1, 3 * (1 - u1)), u1 < 0.25 ? WHITE : C[5], 1.15 - u1);
          p.glowRing(0, 0, 8 + 84 * ease.outCubic(u1), 5, C[4], 0.35 * (1 - u1));
        }
        const u2 = (t - 0.06) / 0.6;
        if (u2 > 0 && u2 < 1) p.ring(0, 0, 6 + 60 * ease.outCubic(u2), Math.max(1, 2 * (1 - u2)), V[3], 1.1 - u2);
        const left = 1 - smooth(0.15, 0.85, t), strike = Math.floor(t * 18);
        if (left > 0) {
          const r = rng(o.seed, strike, 17), n = 2 + Math.round(4 * left);
          for (let i = 0; i < n; i++) {
            const a = r.range(0, TAU), L = r.range(26, 58) * (0.45 + 0.55 * left), path = bolt(r, 0, 0, Math.cos(a) * L, Math.sin(a) * L, { jag: 0.28, depth: 4 });
            arc(p, path, C, V, 0.8 * left);
            if (r.chance(0.5)) for (const f of forks(r, path, { count: 1, len: 14, jag: 0.35 })) arc(p, f, C, V, 0.5 * left);
          }
          const rs = shell(t);
          for (let i = 0; i < 3; i++) {
            const a = r.range(0, TAU), b = a + r.range(0.3, 0.6);
            arc(p, bolt(r, Math.cos(a) * rs, Math.sin(a) * rs, Math.cos(b) * rs, Math.sin(b) * rs, { jag: 0.4, depth: 3 }), C, V, 0.6 * left);
          }
        }
        tilted(p, t, C, V, false);
        ps.draw(p);
        lights.draw(p);
      }
    };
  }
  function shell(t) {
    return 5 + 30 * ease.outCubic(clamp(t / BALL));
  }
  function tilted(p, t, C, V, back) {
    const u = (t - 0.03) / 0.5;
    if (u <= 0 || u >= 1) return;
    band(p, 0, 4, 12 + 86 * ease.outCubic(u), 0.28, Math.max(1, 4 * (1 - u)), 1.15 - u, [V[1], V[2], C[4], C[5]], (g) => Math.sin(g) < 0 === back, u < 0.15);
  }
  function arc(p, path, C, V, k) {
    if (k <= 0.05) return;
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i];
      p.glowLine(ax, ay, bx, by, 5, V[2], 0.18 * k);
      p.line(ax + 1, ay, bx + 1, by, C[4], k * 0.8);
      p.line(ax, ay, bx, by, i < path.length * 0.6 ? WHITE : C[5], Math.min(1, k * 1.4));
    }
  }

  // vendor/pixelfx/src/fx/spawn/egg-hatch.js
  var egg_hatch_exports = {};
  __export(egg_hatch_exports, {
    create: () => create15,
    meta: () => meta17
  });
  var meta17 = {
    name: "Egg hatch",
    desc: "A speckled egg rocks three times, each rock cracking it further with warm light leaking out, then pops: light pours out of the opening and lit shell halves tumble away.",
    tags: ["spawn", "egg", "hatch", "birth", "crack", "shell", "light", "ground", "one-shot"],
    size: [120, 96],
    origin: [60, 84],
    duration: 3.1,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#1e1826", "#4a3e52", "#857684", "#c4b4ac", "#ece0d2", "#fffaf0"],
      glow: ["#ff8a2a", "#ffd25a", "#fff3c0"],
      speckle: "#9a6a52",
      seed: 31
    }
  };
  var WOBBLES = [[0.3, 0.11], [0.85, 0.19], [1.4, 0.28]];
  var POP2 = 1.98;
  var EW = 16;
  var EH = 20;
  var ZY = 11;
  var LIGHT3 = [-0.72, 0.5, 0.48];
  var EGG = [];
  for (let y = 0; y < EH; y++)
    for (let x = -EW / 2; x < EW / 2; x++) {
      const v = (y + 0.5) / EH, u = (x + 0.5) / (EW / 2), half = Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) * (1.08 - 0.22 * v);
      if (Math.abs(u) <= half) EGG.push({ x, y, u, v, half });
    }
  function create15(o) {
    const C = fit(o.palette, 6), G5 = fit(o.glow, 3), SPK = hex(o.speckle), R5 = new Rng(o.seed), floor2 = () => 0;
    const at7 = /* @__PURE__ */ new Map();
    for (const e of EGG) at7.set(`${e.x},${e.y}`, e);
    const has = (x, y) => at7.has(`${x},${y}`);
    for (const e of EGG) {
      const nx = clamp(e.u / Math.max(0.05, e.half), -1, 1), ny = (2 * e.v - 1) * 0.9, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const d = nx * LIGHT3[0] + ny * LIGHT3[1] + nz * LIGHT3[2], edge = !has(e.x - 1, e.y) || !has(e.x + 1, e.y) || !has(e.x, e.y - 1) || !has(e.x, e.y + 1);
      let c = d > 0.9 ? WHITE : d > 0.62 ? C[5] : d > 0.32 ? C[4] : d > 0.02 ? C[3] : d > -0.3 ? C[2] : C[1];
      if (edge && nx > 0.25 && ny < 0.55) c = C[3];
      else if (rand(e.x, e.y, 3) < 0.08 && e.v > 0.12 && !edge) c = d > 0.2 ? SPK : mix(SPK, C[1], 0.5);
      e.c = c;
      e.lit = d;
    }
    const crack = /* @__PURE__ */ new Map();
    const walk2 = (x, y, a, len2, s) => {
      let px = Math.round(x), py = Math.round(y);
      for (let i = 0; i < len2; i++) {
        const side = (i % 2 ? 1 : -1) * R5.range(0.6, 1.3);
        a += R5.range(-0.25, 0.25);
        x += Math.cos(a) * 1.8 - Math.sin(a) * side * 0.6;
        y += Math.sin(a) * 1.8 + Math.cos(a) * side * 0.6;
        const nx = Math.round(x), ny = Math.round(y);
        for (let j = 1, n = Math.max(Math.abs(nx - px), Math.abs(ny - py)); j <= n; j++) {
          const k = `${Math.round(px + (nx - px) * j / n)},${Math.round(py + (ny - py) * j / n)}`;
          if (!at7.has(k)) return;
          if (!crack.has(k)) crack.set(k, s);
        }
        px = nx, py = ny;
      }
    };
    walk2(2, 15, -2.2, 3, 0);
    walk2(2, 15, 0.3, 2, 0);
    walk2(-2, 13, -0.6, 3, 1);
    walk2(-2, 13, 2.7, 3, 1);
    walk2(3, 11, 1.9, 2, 1);
    walk2(2, 15, 1.5, 2, 1);
    const zig = [];
    for (let x = -EW / 2; x < EW / 2; x++) {
      const y = ZY + ((x + 8) % 3 === 0 ? 1 : (x + 8) % 3 === 1 ? 0 : -1);
      zig.push(y);
      if (has(x, y)) crack.set(`${x},${y}`, 2);
    }
    const zigAt = (x) => zig[clamp(x + EW / 2, 0, zig.length - 1)];
    const near = [0, 1, 2].map((s) => {
      const pts = [...crack].filter(([, cs]) => cs <= s).map(([k]) => k.split(",").map(Number)), m = /* @__PURE__ */ new Map();
      for (const e of EGG) m.set(`${e.x},${e.y}`, Math.min(9, ...pts.map(([cx, cy]) => Math.hypot(cx - e.x, cy - e.y))));
      return m;
    });
    const ps = new Particles({ rng: R5, ground: floor2, sparks: [WHITE, G5[2], G5[1], G5[0]] }), lights = new Lights(), bits = new Bits({ ground: floor2 }), pieces = [];
    let t = 0, popped = false, crumbled = false, cupA = 0, cupV = 0;
    const done = [false, false, false], CRUMBLE = meta17.duration - 0.55;
    const stage = (t2) => t2 > WOBBLES[2][0] + 0.05 ? 3 : t2 > WOBBLES[1][0] + 0.05 ? 2 : t2 > WOBBLES[0][0] + 0.05 ? 1 : 0;
    const angle = (t2) => {
      let a = 0;
      for (const [t0, amp] of WOBBLES) {
        const u = t2 - t0;
        if (u > 0 && u < 0.55) a += amp * Math.sin(u * 22) * Math.exp(-u * 5);
      }
      if (t2 > POP2 - 0.14 && t2 < POP2) a += 0.05 * Math.sin(t2 * 120);
      return a;
    };
    const inner = (t2) => t2 < POP2 ? stage(t2) / 3 + 0.25 * Math.max(0, Math.sin(t2 * 9)) * (stage(t2) / 3) : 1.6 * Math.exp(-(t2 - POP2) * 2.6);
    function breakUp(keep2, n, v, life) {
      const seeds = Array.from({ length: n }, () => [R5.range(-EW / 2 + 1, EW / 2 - 1), R5.range(0, EH)]), cells = /* @__PURE__ */ new Map();
      for (const e of EGG) {
        if (!keep2(e.x, e.y)) continue;
        let best = 0, bd = 1e9;
        seeds.forEach(([sx, sy], i) => {
          const d = Math.hypot(e.x - sx, e.y - sy);
          if (d < bd) bd = d, best = i;
        });
        if (!cells.has(best)) cells.set(best, []);
        cells.get(best).push(e);
      }
      for (const px of cells.values()) {
        let cx = 0, cy = 0;
        for (const e of px) cx += e.x + 0.5, cy += e.y + 0.5;
        cx /= px.length, cy /= px.length;
        const map = /* @__PURE__ */ new Map(), mine = new Set(px.map((e) => `${e.x},${e.y}`));
        for (const e of px) {
          const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !mine.has(`${e.x + dx},${e.y + dy}`) && has(e.x + dx, e.y + dy));
          const c = e.c === C[1] || e.c === C[2] ? C[3] : e.c;
          map.set(`${Math.round(e.x + 0.5 - cx)},${Math.round(-(e.y + 0.5 - cy))}`, [c, edge]);
        }
        const r = Math.max(...px.map((e) => Math.hypot(e.x + 0.5 - cx, e.y + 0.5 - cy))) + 1, [vx, vy] = v(cx, cy), l = life();
        pieces.push({ id: pieces.length + 1, x: cx, y: -cy, vx, vy, a: 0, va: R5.range(-10, 10), r, map, life: l, max: l, rest: false, born: t });
      }
    }
    function pop() {
      popped = true;
      breakUp((x, y) => y >= zigAt(x), 6, (cx) => [cx * R5.range(8, 13) + R5.range(-14, 14), -R5.range(140, 210)], () => R5.range(0.95, 1.15));
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI / 2 + R5.range(-1.2, 1.2), sp = R5.range(70, 170);
        bits.add({ kind: B.SHARD, x: R5.range(-5, 5), y: -ZY - R5.range(0, 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.9, drag: 0.6, bounce: 0.3, life: R5.range(0.55, 0.85), a: R5.range(0, TAU), va: R5.range(-20, 20), s: R5.range(1.2, 2.4), c: R5.pick([C[5], C[5], C[4], G5[2]]) });
      }
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + R5.range(-1.1, 1.1), sp = R5.range(50, 110);
        ps.spawn(P.STAR, R5.range(-3, 3), -ZY - 2, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.4, 0.9), R5.pick([WHITE, G5[2], G5[1]]), R5.range(1, 2.2));
      }
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + R5.range(-1, 1), sp = R5.range(100, 200);
        ps.spawn(P.SPARK, R5.range(-3, 3), -ZY - 1, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.2, 0.45));
      }
      for (let i = 0; i < 4; i++) {
        const s = R5.sign();
        ps.spawn(P.DUST, s * R5.range(5, 8), -1, s * R5.range(25, 50), -R5.range(2, 6), R5.range(0.15, 0.25), C[5], R5.range(1, 1.8));
      }
      lights.add(0, -ZY - 10, 40, G5[1], 0.9, 0.55);
      lights.add(0, -ZY - 2, 18, WHITE, 0.9, 0.12);
      cupV = R5.sign() * 3;
    }
    return {
      update(dt) {
        t += dt;
        WOBBLES.forEach(([t0], i) => {
          if (!done[i] && t >= t0 + 0.05) {
            done[i] = true;
            lights.add(i === 1 ? -3 : 2, -14 + i, 8 + i * 2, G5[1], 0.25 + i * 0.08, 0.18);
            for (let j = 0; j < 2 + i * 2; j++) ps.spawn(P.STAR, R5.range(-5, 5), -R5.range(8, 17), R5.range(-20, 20), -R5.range(10, 30), R5.range(0.25, 0.5), R5.pick([WHITE, G5[2]]), R5.range(0.6, 1.4));
            for (let j = 0; j < i + 1; j++) bits.add({ kind: B.SHARD, x: R5.range(-4, 4), y: -R5.range(10, 16), vx: R5.range(-50, 50), vy: -R5.range(40, 90), g: 0.9, drag: 0.5, bounce: 0.3, life: R5.range(0.5, 0.8), a: R5.range(0, TAU), va: R5.range(-20, 20), s: R5.range(1, 1.6), c: C[4] });
            ps.spawn(P.DUST, R5.sign() * R5.range(5, 7), -0.5, R5.sign() * R5.range(8, 18), -R5.range(1, 3), R5.range(0.15, 0.25), C[5], R5.range(0.8, 1.4));
          }
        });
        if (!popped && t >= POP2) pop();
        if (popped && t < POP2 + 0.6 && R5.chance(0.35)) ps.spawn(P.MOTE, R5.range(-4, 4), -ZY - 1, R5.range(-8, 8), -R5.range(40, 80), Math.min(R5.range(0.4, 0.8), meta17.duration - 0.1 - t), R5.pick([G5[2], G5[1], WHITE]), 0.7);
        if (popped && !crumbled && t >= CRUMBLE) {
          crumbled = true;
          breakUp((x, y) => y < zigAt(x), 4, (cx) => [cx * R5.range(4, 8), -R5.range(40, 80)], () => R5.range(0.38, 0.48));
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, R5.range(-6, 6), -1, R5.sign() * R5.range(10, 25), -R5.range(2, 6), R5.range(0.15, 0.25), C[5], R5.range(1, 1.6));
        }
        if (popped) {
          cupV += (-cupA * 90 - cupV * 4) * dt;
          cupA += cupV * dt;
        }
        for (let i = pieces.length - 1; i >= 0; i--) {
          const q = pieces[i];
          if ((q.life -= dt) <= 0) {
            pieces.splice(i, 1);
            continue;
          }
          if (q.rest) continue;
          q.vy += 900 * dt;
          q.vx -= q.vx * 0.6 * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.a += q.va * dt;
          const g = -q.r * 0.45;
          if (q.y > g && q.vy > 0) {
            q.y = g;
            if (q.vy > 80) q.vy *= -0.35, q.vx *= 0.6, q.va *= 0.5;
            else q.rest = true, q.vx = q.vy = 0;
          }
        }
        bits.update(dt);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        if (!crumbled) {
          const sx = popped ? 0 : -angle(t) * 8, k = popped ? 1 - smooth(POP2, CRUMBLE, t) * 0.4 : 1;
          for (let y = -1; y <= 1; y++)
            for (let x = -10; x <= 10; x++) {
              const d = ((x + 0.5 - sx) / 9.5) ** 2 + ((y + 0.5) / 1.8) ** 2;
              if (d < 1) p.blend(x, y, C[0], 0.5 * k * (1 - d));
            }
        }
        const g = inner(t);
        if (g > 0.05) p.glow(0, -3, 22, G5[0], 0.18 * Math.min(1.2, g));
        ps.draw(p, "back");
      },
      draw(p) {
        const st = stage(t), a = popped ? cupA * 0.03 : angle(t), ca = Math.cos(a), sa = Math.sin(a), g = inner(t);
        if (!crumbled)
          p.shade(-12, -EH - 4, 12, 1, (x, y, out) => {
            const ux = Math.floor(x * ca + y * sa), uy = Math.floor(-(-x * sa + y * ca)), e = at7.get(`${ux},${uy}`);
            const inside2 = e && !(popped && uy >= zigAt(ux));
            if (!inside2) {
              const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
                const f = at7.get(`${ux + dx},${uy + dy}`);
                return f && !(popped && uy + dy >= zigAt(ux + dx));
              });
              if (n && !(popped && uy >= zigAt(ux) && uy <= zigAt(ux) + 1)) out.c = C[0];
              return;
            }
            const cs = crack.get(`${ux},${uy}`);
            if (popped) {
              out.c = uy >= zigAt(ux) - 1 ? g > 0.9 ? WHITE : g > 0.4 ? G5[2] : g > 0.12 ? G5[1] : C[4] : e.c;
              if (uy >= zigAt(ux) - 1) out.k = 0.25 * g, out.l = G5[1];
              return;
            }
            if (cs !== void 0 && cs < st) {
              const fresh = t - WOBBLES[cs][0] < 0.17;
              out.c = fresh ? WHITE : rand(ux, uy, t * 20 | 0) < 0.25 + 0.1 * st ? G5[1] : G5[0];
              out.k = 0.14 + 0.06 * st;
              out.l = G5[1];
              return;
            }
            if (crack.get(`${ux},${uy + 1}`) < st || crack.get(`${ux + 1},${uy}`) < st) {
              out.c = e.lit > 0.3 ? C[2] : C[1];
              return;
            }
            const dn = st > 0 ? near[st - 1].get(`${ux},${uy}`) : 9, k = Math.min(1, g * 1.5);
            const base = st > 0 && e.c !== SPK ? mix(e.c, G5[0], 0.05 * st * k) : e.c;
            out.c = dn < 1.6 ? mix(base, G5[1], (st >= 2 ? 0.32 : 0.2) * k) : dn < 2.7 && st >= 2 ? mix(base, G5[1], 0.14 * k) : base;
          });
        const q = t - POP2;
        if (popped && q < 1.2 && !crumbled && g > 0.22) {
          const k = clamp(q / 1.2), oy = -ZY + 0.5, rx = 7;
          for (let y = -2; y <= 2; y++)
            for (let x = -rx; x <= rx; x++) {
              const d = Math.hypot((x + 0.5) / rx, (y + 0.5) / 2.2);
              if (d > 1) continue;
              if (g < 0.6 && d > 0.75) continue;
              p.px(x, oy + y, g > 1 ? d < 0.7 ? WHITE : G5[2] : g > 0.6 ? d < 0.5 ? G5[2] : G5[1] : d < 0.45 ? G5[1] : G5[0]);
            }
          p.glow(0, oy, 16, G5[1], 0.6 * g);
          if (q < 0.65) {
            const rk = q / 0.65, L = 36 * ease.outCubic(clamp(q / 0.1)) * (1 - rk * 0.6);
            for (let i = 0; i < 7; i++) {
              const an = -Math.PI / 2 + (i - 3) * 0.24 + 0.05 * Math.sin(t * 6 + i), len2 = L * (i % 2 ? 0.65 : 1), w = i % 2 ? 1 : 2;
              const x1 = Math.cos(an) * len2, y1 = oy + Math.sin(an) * len2;
              for (let j = 0; j < w; j++) p.line(j * 0.8 - 0.4, oy - 1, x1 + j * 0.8 - 0.4, y1, (u) => u < 0.3 ? WHITE : u < 0.65 ? G5[2] : G5[1], (u) => (1 - u * u) * (1.1 - rk));
              p.glowLine(0, oy, x1, y1, 5, G5[1], 0.35 * (1 - rk));
            }
          }
          if (q < 0.1) p.glow(0, oy - 4, 30, WHITE, 0.6 * (1 - q / 0.1));
          p.glowLine(0, oy, 0, oy - 26, 8, G5[1], 0.25 * g);
        }
        if (!popped && g > 0) p.glow(0, -EH * 0.55, 7 + 2 * st, G5[1], 0.05 * g);
        for (const s of pieces) {
          const c2 = Math.cos(s.a), s2 = Math.sin(s.a), f = Math.min(1, s.life / 0.4), r = Math.ceil(s.r), hot = t - s.born < 0.35;
          for (let py = -r; py <= r; py++)
            for (let px = -r; px <= r; px++) {
              const ux = Math.round(px * c2 + py * s2), uy = Math.round(-px * s2 + py * c2), m = s.map.get(`${ux},${uy}`);
              if (m && rand(ux, uy, s.id) < f) p.px(Math.floor(s.x) + px, Math.floor(s.y) + py, m[1] ? hot ? G5[2] : C[4] : m[0]);
            }
          if (hot) p.glow(s.x, s.y, 6, G5[1], 0.3);
        }
        bits.draw(p);
        if (popped && q < 0.9) sparkle(p, -3, -ZY - 6, Math.round(4 * (1 - q / 0.9)), WHITE, G5[1], 0.4);
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/ui/confetti.js
  var confetti_exports = {};
  __export(confetti_exports, {
    create: () => create16,
    meta: () => meta18
  });
  var meta18 = {
    name: "Confetti",
    desc: "Two party poppers bang one after the other: paper bits and curly streamers burst out, stall, then tumble and flutter down, flipping, and settle on the floor.",
    tags: ["ui", "celebration", "confetti", "party", "reward", "one-shot"],
    size: [200, 140],
    origin: [100, 126],
    duration: 3.4,
    loop: false,
    fps: 30,
    bg: "ground",
    options: { palette: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"], seed: 11 }
  };
  var POPPERS = [
    { x: -74, y: -1, a: -Math.PI / 2 + 0.62, t: 0.1 },
    { x: 74, y: -1, a: -Math.PI / 2 - 0.62, t: 0.26 }
  ];
  var INK4 = hex("#141019");
  function popper(p, x, y, a, k, C, alpha) {
    const ca = Math.cos(a), sa = Math.sin(a), bx = x - ca * k, by = y - sa * k;
    p.shade(bx - 12, by - 12, bx + 12, by + 12, (px, py, o) => {
      const dx = px - bx, dy = py - by, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (u < 0 || u > 11) return;
      const hw = 0.8 + u * 0.32;
      if (Math.abs(v) > hw + 0.6) return;
      o.a = alpha;
      if (Math.abs(v) > hw - 0.4 || u > 10.2 || u < 0.8) return INK4;
      const stripe = Math.floor((u + v * 0.6) / 2.2) % 2 === 0;
      return stripe ? v < 0 ? C[2] : scale(C[2], 0.75) : v < 0 ? WHITE : hex("#c8c0d8");
    });
  }
  function create16(o) {
    const C = fit(o.palette, 7), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: ["#ffffff", "#fff3a6", "#ffc23d", "#ff8a2a"] }), lights = new Lights();
    const bits = [], ribbons = [], fired = [false, false], end = meta18.duration - 0.05;
    const kick = (t2, pp) => t2 < pp.t ? 0 : 3 * Math.exp(-(t2 - pp.t) * 14);
    function fire(pp) {
      const mx = pp.x + Math.cos(pp.a) * 11, my = pp.y + Math.sin(pp.a) * 11;
      lights.add(mx, my, 34, WHITE, 0.6, 0.12);
      lights.add(mx, my, 50, C[2], 0.4, 0.4);
      for (let i = 0; i < 6; i++) ps.spawn(P.SMOKE, mx, my, Math.cos(pp.a) * R5.range(20, 60) + R5.range(-10, 10), Math.sin(pp.a) * R5.range(20, 60), R5.range(0.6, 1), hex("#5d5660"), R5.range(2.5, 4));
      for (let i = 0; i < 12; i++) {
        const an = pp.a + R5.range(-0.5, 0.5), sp = R5.range(120, 260);
        ps.spawn(P.SPARK, mx, my, Math.cos(an) * sp, Math.sin(an) * sp, R5.range(0.1, 0.25));
      }
      for (let i = 0; i < 46; i++) {
        const an = pp.a + R5.range(-0.38, 0.38), sp = R5.range(200, 380);
        bits.push({ x: mx, y: my, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, c: R5.pick(C), w: R5.range(2, 3), h: R5.range(3, 4.6), ang: R5.range(0, TAU), spin: R5.range(-14, 14), flip: R5.range(0, TAU), fs: R5.range(5, 13), ph: R5.range(0, TAU), amp: R5.range(5, 12), fw: R5.range(2, 3.4), x0: 0, mode: 0, rest: 0, fall: R5.range(26, 40) });
      }
      for (let i = 0; i < 4; i++) {
        const an = pp.a + R5.range(-0.25, 0.25), sp = R5.range(220, 330), n = 11;
        ribbons.push({ pts: Array.from({ length: n }, () => [mx, my]), vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, c: R5.pick(C), ph: R5.range(0, TAU), amp: R5.range(6, 12), fw: R5.range(1.5, 2.4), mode: 0, x0: 0, curl: R5.range(0.7, 1.1), fall: R5.range(22, 32) });
      }
    }
    let t = 0;
    return {
      update(dt) {
        t += dt;
        POPPERS.forEach((pp, i) => !fired[i] && t >= pp.t && (fired[i] = true, fire(pp)));
        for (const b of bits) {
          if (b.mode === 2) {
            b.rest += dt;
            continue;
          }
          b.flip += b.fs * dt;
          if (b.mode === 0) {
            b.vx -= b.vx * 3.4 * dt;
            b.vy -= b.vy * 3.4 * dt - 140 * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.ang += b.spin * dt;
            if (Math.hypot(b.vx, b.vy) < 40) b.mode = 1, b.x0 = b.x - Math.sin(b.ph) * b.amp;
          } else {
            b.ph += b.fw * dt;
            b.x0 += b.vx * dt;
            b.vx -= b.vx * 2 * dt;
            b.x = b.x0 + Math.sin(b.ph) * b.amp;
            b.y += b.fall * (0.4 + 0.9 * Math.abs(Math.cos(b.ph))) * dt;
            b.ang = Math.cos(b.ph) * 0.9;
            if (b.y >= -1) b.y = -0.5, b.mode = 2, b.ang = R5.range(-0.3, 0.3), b.flip = 0;
          }
        }
        for (const r of ribbons) {
          const h = r.pts[0];
          if (r.mode === 0) {
            r.vx -= r.vx * 3 * dt;
            r.vy -= r.vy * 3 * dt - 120 * dt;
            h[0] += r.vx * dt;
            h[1] += r.vy * dt;
            if (Math.hypot(r.vx, r.vy) < 35) r.mode = 1, r.x0 = h[0] - Math.sin(r.ph) * r.amp;
          } else if (h[1] < -1) {
            r.ph += r.fw * dt;
            r.x0 += r.vx * dt;
            r.vx -= r.vx * 2 * dt;
            h[0] = r.x0 + Math.sin(r.ph) * r.amp;
            h[1] += r.fall * (0.5 + 0.7 * Math.abs(Math.cos(r.ph))) * dt;
          }
          for (let i = 1; i < r.pts.length; i++) {
            const a = r.pts[i - 1], b = r.pts[i];
            b[1] = Math.min(-0.5, b[1] + 20 * dt);
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
            if (d > 2.6) b[0] = a[0] + dx / d * 2.6, b[1] = a[1] + dy / d * 2.6;
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        ps.draw(p, "back");
      },
      draw(p) {
        const fade = 1 - seg(t, end - 0.45, end - 0.05);
        for (const pp of POPPERS) {
          const k = kick(t, pp);
          popper(p, pp.x, pp.y, pp.a, k, C, 1 - seg(t, 2.5, 2.9));
          const ft = t - pp.t;
          if (ft > 0 && ft < 0.12) sparkle(p, pp.x + Math.cos(pp.a) * 13, pp.y + Math.sin(pp.a) * 13, 7 * (1 - ft / 0.12), WHITE, C[2], 0.7);
        }
        for (const r of ribbons) {
          const pts = r.pts.map(([x, y], i) => [x + Math.sin(i * r.curl + t * 9 + r.ph) * (i ? 1.6 : 0), y]);
          for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], front = Math.sin(i * r.curl + t * 9 + r.ph) > 0;
            p.line(x0, y0, x1, y1, front ? r.c : scale(r.c, 0.6), fade);
            p.line(x0 + 1, y0, x1 + 1, y1, front ? mix(r.c, WHITE, 0.35) : scale(r.c, 0.45), fade);
          }
        }
        for (const b of bits) {
          if (b.y > 1) continue;
          const fw = b.mode === 2 ? 1 : Math.cos(b.flip), w = Math.max(0.5, Math.abs(fw) * b.w), ca = Math.cos(b.ang), sa = Math.sin(b.ang);
          const c = fw >= 0 ? b.c : scale(b.c, 0.62), a = fade;
          if (b.mode === 2) {
            p.dot(b.x, b.y, scale(b.c, 0.8), a);
            p.dot(b.x + 1, b.y, scale(b.c, 0.6), a);
            continue;
          }
          p.shade(b.x - 4, b.y - 4, b.x + 4, b.y + 4, (x, y, out) => {
            const dx = x - b.x, dy = y - b.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
            if (Math.abs(u) > w / 2 + 0.2 || Math.abs(v) > b.h / 2) return;
            out.a = a;
            return Math.abs(fw) > 0.92 && v < -b.h / 2 + 1 ? WHITE : c;
          });
          if (Math.abs(fw) > 0.97) p.glow(b.x, b.y, 5, mix(b.c, WHITE, 0.5), 0.35 * fade);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/explosions/firework-burst.js
  var firework_burst_exports = {};
  __export(firework_burst_exports, {
    create: () => create17,
    meta: () => meta19
  });
  var meta19 = {
    name: "Firework burst",
    desc: "A shell climbs, slows and bursts into a sphere of coloured trailing stars round a gold core; they droop, crackle into white pops and fade, leaving glitter.",
    tags: ["firework", "celebration", "sparkle", "sky", "burst", "one-shot"],
    size: [240, 248],
    origin: [120, 100],
    duration: 3.6,
    loop: false,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
      core: ["#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
      seed: 9
    }
  };
  var RISE = 0.42;
  var Y0 = 72;
  var DRAG = 2.6;
  var G = 88;
  var TRAIL = 0.34;
  var TURN = 0.22;
  function create17(o) {
    const C = fit(o.palette, 7), K2 = fit(o.core, 7), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, sparks: [K2[6], K2[5], K2[4], K2[3]] }), lights = new Lights();
    const stars = [], pops = [];
    let t = 0, burst2 = false;
    const shell4 = (n, speed, ramp2, life, first) => {
      for (let i = 0; i < n; i++) {
        const z = R5.range(-1, 1), a = R5.range(0, TAU), s = Math.sqrt(1 - z * z), v = speed * R5.range(0.93, 1.05);
        stars.push({ x: 0, y: 0, vx: Math.cos(a) * s * v, vy: Math.sin(a) * s * v, life: R5.range(life[0], life[1]), age: 0, ramp: ramp2, first, big: R5.chance(0.2), pts: [], acc: R5.next(), seed: R5.range(0, 100) });
      }
    };
    return {
      update(dt) {
        t += dt;
        if (t < RISE) {
          const y = Y0 * (1 - ease.outCubic(t / RISE));
          if (R5.chance(50 * dt)) ps.spawn(P.SPARK, R5.range(-0.5, 0.5), y + 2, R5.range(-25, 25), R5.range(20, 70), R5.range(0.15, 0.35));
          if (R5.chance(14 * dt)) ps.spawn(P.VAPOUR, R5.range(-1, 1), y + 3, R5.range(-3, 3), R5.range(5, 15), R5.range(0.5, 0.8), hex("#4a4458"), R5.range(1.5, 2.5));
        }
        if (!burst2 && t >= RISE) {
          burst2 = true;
          lights.add(0, 0, 110, C[4], 0.6, 1.5);
          lights.add(0, 0, 30, WHITE, 0.5, 0.07);
          shell4(66, 236, C, [1.35, 1.9], K2);
          shell4(26, 120, K2, [1, 1.4], K2);
          for (let i = 0; i < 7; i++) {
            const a = R5.range(0, TAU), d = R5.range(0, 8);
            ps.spawn(P.VAPOUR, Math.cos(a) * d, Math.sin(a) * d, Math.cos(a) * R5.range(10, 30), Math.sin(a) * R5.range(10, 30), R5.range(2.2, 3), hex("#4a4458"), R5.range(6, 11));
          }
          for (let i = 0; i < 24; i++) {
            const a = R5.range(0, TAU), sp = R5.range(40, 140);
            ps.spawn(P.SPARK, 0, 0, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.15, 0.35));
          }
        }
        for (let i = stars.length - 1; i >= 0; i--) {
          const s = stars[i];
          s.age += dt;
          const k = s.age / s.life;
          if (k >= 1) {
            for (let j = 0; j < 2 + (s.big ? 1 : 0); j++) pops.push({ x: s.x + R5.range(-3, 3), y: s.y + R5.range(-3, 3), t0: t + R5.range(0, 0.18), life: R5.range(0.06, 0.12), c: R5.chance(0.6) ? WHITE : s.ramp[5] });
            stars.splice(i, 1);
            continue;
          }
          s.vx -= s.vx * DRAG * dt;
          s.vy -= s.vy * DRAG * dt - G * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.pts.push(s.x, s.y, t);
          while (s.pts.length > 3 && t - s.pts[2] > TRAIL) s.pts.splice(0, 3);
          for (s.acc += dt * (k < 0.25 ? 4 : 11); s.acc > 1; s.acc--) ps.spawn(P.STAR, s.x, s.y, s.vx * 0.15 + R5.range(-6, 6), s.vy * 0.15 + R5.range(0, 10), R5.range(0.35, 0.8), R5.chance(0.5) ? K2[5] : WHITE, R5.chance(0.15) ? R5.range(1, 1.6) : 0.5);
        }
        for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        ps.draw(p, "back");
      },
      draw(p) {
        if (t < RISE) {
          const u = t / RISE, y = Y0 * (1 - ease.outCubic(u));
          p.line(0, y, 0, y + 3 + 6 * (1 - u), (q) => q < 0.3 ? K2[5] : K2[3]);
          p.px(0, y, WHITE);
          p.glow(0, y, 7, K2[4], 0.5);
        }
        for (const s of stars) {
          const k = s.age / s.life, P2 = s.pts, n = P2.length / 3;
          for (let j = n - 1; j > 0; j--) {
            const u = (t - P2[j * 3 + 2]) / TRAIL;
            if (u >= 1) break;
            const ramp3 = s.age - (t - P2[j * 3 + 2]) < TURN ? s.first : s.ramp;
            const c = u < 0.3 ? ramp3[5] : u < 0.6 ? ramp3[4] : ramp3[3];
            p.line(P2[j * 3], P2[j * 3 + 1], P2[j * 3 - 3], P2[j * 3 - 2], c, Math.pow(1 - u, 0.8) * (1.3 - k * 0.6));
          }
          if (k > 0.72 && Math.sin(t * 60 + s.seed) < -0.2) continue;
          const ramp2 = s.age < TURN ? s.first : s.ramp, head2 = s.age < 0.04 ? WHITE : k < 0.55 ? ramp2[s.age < TURN ? 5 : 6] : ramp2[5];
          p.px(s.x, s.y, head2);
          if (s.big && k < 0.6 && s.age > 0.06) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(s.x + dx, s.y + dy, ramp2[5]);
          p.glow(s.x, s.y, s.big ? 7 : 5, ramp2[4], (s.big ? 0.7 : 0.5) * (1 - k * 0.6) * Math.min(1, s.age / 0.2));
        }
        for (const q of pops) {
          const u = (t - q.t0) / q.life;
          if (u < 0 || u > 1) continue;
          sparkle(p, q.x, q.y, 2.6 * Math.sin(Math.PI * u), q.c, mix(q.c, C[3], 0.5), 0.5);
        }
        const b = t - RISE;
        if (b >= 0 && b < 0.28) {
          const u = b / 0.28, L = 32 * Math.pow(1 - u, 1.3);
          flareRays(p, 0, 0, L, u * 0.6, C, K2);
          if (b < 0.07) p.circle(0, 0, 2.6 - b * 20, WHITE);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }
  function flareRays(p, x, y, L, ang, C, K2) {
    if (L < 1) return;
    for (let i = 0; i < 8; i++) {
      const diag = i % 2 === 1, an = ang + i * TAU / 8, len2 = diag ? L * 0.42 : L, ca = Math.cos(an), sa = Math.sin(an);
      for (let d = 0; d <= len2; d += 0.5) {
        const u = d / len2;
        p.dot(x + ca * d, y + sa * d, diag ? u < 0.5 ? K2[5] : K2[4] : u < 0.3 ? WHITE : u < 0.65 ? C[5] : C[4], u < 0.7 ? 1 : 1 - (u - 0.7) / 0.35);
      }
    }
    p.glow(x, y, 4 + L * 1.2, C[4], 0.3);
    p.glow(x, y, 2 + L * 0.3, WHITE, 0.25);
  }

  // vendor/pixelfx/src/fx/explosions/firework-rocket.js
  var firework_rocket_exports = {};
  __export(firework_rocket_exports, {
    create: () => create18,
    meta: () => meta20
  });
  var meta20 = {
    name: "Firework rocket",
    desc: "A rocket fizzes off the ground on a sparkling gold trail, coasts, and bursts into a palm: heavy gold fronds arc out, droop on glittering trails and crackle at the tips.",
    tags: ["firework", "rocket", "celebration", "sparkle", "sky", "one-shot"],
    size: [300, 300],
    origin: [150, 288],
    duration: 3.8,
    loop: false,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#2a1406", "#6a3a0c", "#b8701a", "#f0a830", "#ffd860", "#fff2b0", "#ffffff"],
      tips: ["#0c2a3a", "#1a5a78", "#36a2c8", "#7cd8f0", "#c8f4ff", "#ffffff"],
      seed: 12
    }
  };
  var FLY = 1.05;
  var HIGH2 = 192;
  var DRAG2 = 1.35;
  var G2 = 105;
  var TRAIL2 = 1.15;
  function create18(o) {
    const C = fit(o.palette, 7), T = fit(o.tips, 6), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, sparks: [C[6], C[5], C[4], C[3]] }), lights = new Lights();
    const fronds = [], pops = [];
    const at7 = (t2) => [Math.sin(t2 * 8) * 1.6 * (t2 / FLY), -8 - HIGH2 * ease.outQuad(clamp(t2 / FLY))];
    let t = 0, burst2 = false, bx = 0, by = 0, acc = 0;
    lights.add(0, -14, 24, C[4], 0.7, 0.35);
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI / 2 + R5.range(-1.2, 1.2), sp = R5.range(60, 180);
      ps.spawn(P.SPARK, 0, -2, Math.cos(a) * sp, Math.sin(a) * sp * 0.6, R5.range(0.15, 0.4));
    }
    for (let i = 0; i < 5; i++) ps.spawn(P.VAPOUR, R5.range(-3, 3), -2, R5.range(-20, 20), -R5.range(2, 10), R5.range(0.6, 1), hex("#5a5468"), R5.range(3, 5));
    return {
      update(dt) {
        t += dt;
        if (t < FLY) {
          const [x, y] = at7(t), [x2, y2] = at7(Math.max(0, t - 0.02)), vy = (y - y2) / 0.02, vx = (x - x2) / 0.02;
          for (acc += dt * 90; acc > 1; acc--) {
            const a = Math.PI / 2 + R5.range(-0.45, 0.45), sp = R5.range(30, 110);
            ps.spawn(P.SPARK, x, y + 4, Math.cos(a) * sp + vx * 0.2, Math.sin(a) * sp + vy * 0.15, R5.range(0.15, 0.4));
            if (R5.chance(0.25)) ps.spawn(P.STAR, x + R5.range(-1.5, 1.5), y + R5.range(2, 6), R5.range(-6, 6), R5.range(5, 20), R5.range(0.4, 0.9), R5.chance(0.5) ? C[5] : WHITE, R5.chance(0.15) ? 1.2 : 0.5);
            if (R5.chance(0.18)) ps.spawn(P.VAPOUR, x, y + 5, R5.range(-4, 4), R5.range(4, 12), R5.range(0.6, 1.1), hex("#4a4458"), R5.range(1.2, 2.2));
          }
        } else if (!burst2) {
          burst2 = true;
          [bx, by] = at7(FLY);
          lights.add(bx, by, 82, C[4], 0.8, 1.6);
          lights.add(bx, by, 40, WHITE, 0.6, 0.08);
          for (let i = 0; i < 9; i++) {
            const a = -Math.PI / 2 + (i - 4) / 4 * 1.4 + R5.range(-0.1, 0.1), sp = R5.range(180, 210) * (1 - 0.12 * Math.abs(i - 4) / 4);
            fronds.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: R5.range(1.8, 2.15), pts: [], acc: R5.next(), seed: R5.range(0, 100) });
          }
          for (let i = 0; i < 6; i++) ps.spawn(P.VAPOUR, bx + R5.range(-4, 4), by + R5.range(-4, 4), R5.range(-20, 20), R5.range(-15, 15), R5.range(1.8, 2.6), hex("#4a4458"), R5.range(6, 10));
          for (let i = 0; i < 30; i++) {
            const a = R5.range(0, TAU), sp = R5.range(40, 160);
            ps.spawn(P.SPARK, bx, by, Math.cos(a) * sp, Math.sin(a) * sp, R5.range(0.15, 0.35));
          }
        }
        for (let i = fronds.length - 1; i >= 0; i--) {
          const f = fronds[i];
          f.age += dt;
          const k = f.age / f.life;
          if (k >= 1) {
            for (let j = 0; j < 4; j++) pops.push({ x: f.x + R5.range(-5, 5), y: f.y + R5.range(-5, 5), t0: t + R5.range(0, 0.2), life: R5.range(0.06, 0.12), c: R5.chance(0.5) ? WHITE : T[3] });
            fronds.splice(i, 1);
            continue;
          }
          f.vx -= f.vx * DRAG2 * dt;
          f.vy -= f.vy * DRAG2 * dt - G2 * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.pts.push(f.x, f.y, t);
          while (f.pts.length > 3 && t - f.pts[2] > TRAIL2) f.pts.splice(0, 3);
          for (f.acc += dt * 34; f.acc > 1; f.acc--) ps.spawn(P.STAR, f.x + R5.range(-1, 1), f.y + R5.range(-1, 1), f.vx * 0.1 + R5.range(-5, 5), R5.range(0, 14), R5.range(0.5, 1.1), R5.chance(0.6) ? C[5] : WHITE, R5.chance(0.12) ? R5.range(1, 1.5) : 0.5);
        }
        for (let i = pops.length - 1; i >= 0; i--) if (t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
        ps.update(dt);
        cull(ps, -meta20.origin[0] + 2, -meta20.origin[1] + 2, meta20.size[0] - meta20.origin[0] - 2, meta20.size[1] - meta20.origin[1] - 2);
        lights.update(dt);
      },
      drawBack(p) {
        ps.draw(p, "back");
      },
      draw(p) {
        if (t < FLY) {
          const [x, y] = at7(t);
          p.line(x, y + 4, x, y + 12, hex("#5a4030"));
          p.rect(x - 1, y - 3, 3, 7, hex("#b8303a"));
          p.px(x - 1, y - 3, hex("#e86070"));
          p.px(x, y - 4, hex("#d8d0c0"));
          const fl = 2 + (Math.sin(t * 70) > 0 ? 1 : 0);
          p.line(x, y + 4, x, y + 4 + fl, (u) => u < 0.4 ? WHITE : C[5]);
          p.glow(x, y + 5, 9, C[4], 0.6);
        }
        for (const f of fronds) {
          const k = f.age / f.life, P2 = f.pts, n = P2.length / 3;
          for (let j = n - 1; j > 0; j--) {
            const u = (t - P2[j * 3 + 2]) / TRAIL2;
            if (u >= 1) break;
            const c = u < 0.08 ? C[6] : u < 0.25 ? C[5] : u < 0.5 ? C[4] : u < 0.75 ? C[3] : C[2], a = Math.pow(1 - u, 0.6) * (1.25 - k * 0.45);
            p.line(P2[j * 3], P2[j * 3 + 1], P2[j * 3 - 3], P2[j * 3 - 2], c, a);
            if (u < 0.7) p.line(P2[j * 3] + 1, P2[j * 3 + 1], P2[j * 3 - 3] + 1, P2[j * 3 - 2], u < 0.25 ? C[5] : u < 0.5 ? C[3] : C[2], a * 0.85);
            if (u < 0.35) p.line(P2[j * 3], P2[j * 3 + 1] + 1, P2[j * 3 - 3], P2[j * 3 - 2] + 1, C[3], a * 0.6);
          }
          if (k > 0.8 && Math.sin(t * 55 + f.seed) < 0) continue;
          p.rect(f.x - 0.5, f.y - 0.5, 2, 2, k < 0.5 ? WHITE : C[6]);
          if (k < 0.6) for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [0, 2]]) p.px(f.x + dx, f.y + dy, C[5]);
          p.glow(f.x, f.y, 10, C[4], 0.6 * (1 - k * 0.5));
        }
        for (const q of pops) {
          const u = (t - q.t0) / q.life;
          if (u < 0 || u > 1) continue;
          sparkle(p, q.x, q.y, 2.8 * Math.sin(Math.PI * u), q.c, T[2], 0.5);
        }
        const b = t - FLY;
        if (b >= 0 && b < 0.26) {
          const u = b / 0.26, L = 30 * Math.pow(1 - u, 1.3);
          for (let i = 0; i < 8; i++) {
            const diag = i % 2 === 1, an = u * 0.5 + i * TAU / 8, len2 = diag ? L * 0.45 : L, ca = Math.cos(an), sa = Math.sin(an);
            for (let d = 0; d <= len2; d += 0.5) {
              const v = d / len2;
              p.dot(bx + ca * d, by + sa * d, v < 0.3 ? WHITE : v < 0.65 ? C[5] : C[4], v < 0.7 ? 1 : 1 - (v - 0.7) / 0.35);
            }
          }
          if (b < 0.07) p.circle(bx, by, 2.5, WHITE);
          p.glow(bx, by, 4 + L * 1.2, C[4], 0.35);
        }
        ps.draw(p, "front");
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/ui/level-up.js
  var level_up_exports = {};
  __export(level_up_exports, {
    act: () => act4,
    create: () => create19,
    meta: () => meta21
  });

  // vendor/pixelfx/src/fx/ui/_lib.js
  function spell(str, font = "big") {
    const F = FONTS[font], letters = [];
    let x = 0;
    for (const ch of String(str)) {
      const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()] ?? null;
      const w = g ? g.w : F.space;
      letters.push({ ch, g, x, w, h: F.h });
      x += w + F.gap;
    }
    return { letters, w: Math.max(0, x - F.gap), h: F.h };
  }
  var ids = new Int16Array(4096);
  var edges = new Uint8Array(4096);
  function drawWord(p, items, st) {
    if (!items.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const it of items) {
      const h = it.g.rows.length * it.sy, w = it.g.w * it.sx, sl = Math.abs(it.slant ?? 0) * it.g.rows.length;
      x0 = Math.min(x0, it.x - sl);
      x1 = Math.max(x1, it.x + w + sl);
      y0 = Math.min(y0, it.y);
      y1 = Math.max(y1, it.y + h);
    }
    const ow = st.ow ?? 1;
    x0 = Math.floor(x0) - 1 - ow;
    y0 = Math.floor(y0) - 1 - ow;
    x1 = Math.ceil(x1) + 2 + ow;
    y1 = Math.ceil(y1) + 3 + ow;
    const W4 = x1 - x0, H2 = y1 - y0;
    if (W4 * H2 > ids.length) ids = new Int16Array(W4 * H2 * 2), edges = new Uint8Array(W4 * H2 * 2);
    ids.fill(0, 0, W4 * H2);
    items.forEach((it, k) => {
      const g = it.g, gh = g.rows.length, h = gh * it.sy, bot = it.y + h, sl = it.slant ?? 0;
      for (let py = Math.floor(it.y); py < Math.ceil(bot); py++) {
        const gy = Math.floor((py + 0.5 - it.y) / it.sy);
        if (gy < 0 || gy >= gh) continue;
        const shift2 = Math.round((bot - py - 0.5) / it.sy * sl);
        const ry = py + 0.5 - it.y - gy * it.sy, row = g.rows[gy];
        for (let px = Math.floor(it.x + shift2) - 1; px <= Math.ceil(it.x + shift2 + g.w * it.sx); px++) {
          const fx = px + 0.5 - it.x - shift2, gx = Math.floor(fx / it.sx);
          if (gx < 0 || gx >= g.w || !row[gx]) continue;
          const i = (py - y0) * W4 + (px - x0);
          if (i < 0 || i >= W4 * H2) continue;
          ids[i] = k + 1;
          const rx = fx - gx * it.sx, up = gy > 0 ? g.rows[gy - 1] : null, dn = gy < gh - 1 ? g.rows[gy + 1] : null;
          const open = (r) => !r || !r[gx] && !r[gx - 1] && !r[gx + 1];
          edges[i] = (ry < 1 && open(up) ? 1 : 0) | (ry >= it.sy - 1 && open(dn) ? 2 : 0) | (rx < 1 && !(gx > 0 && row[gx - 1]) ? 4 : 0);
        }
      }
    });
    const at7 = (x, y) => x < x0 || y < y0 || x >= x1 || y >= y1 ? 0 : ids[(y - y0) * W4 + (x - x0)];
    const F = st.fill, nF = F.length, shine = st.shine, glint2 = st.glint ?? WHITE, sy0 = st.shineY ?? y0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const id = at7(x, y);
        if (id) {
          const it = items[id - 1], v = (y + 0.5 - it.y) / (it.g.rows.length * it.sy);
          let i = Math.min(nF - 1, Math.max(0, Math.floor((1 - v) * nF)));
          let c = F[i];
          const e = edges[(y - y0) * W4 + (x - x0)];
          if (e & 1) c = st.edge ?? F[nF - 1];
          else if (e & 2) c = st.under ?? F[0];
          else if (e & 4 && i < nF - 1) c = F[i + 1];
          if (shine !== void 0 && shine !== null) {
            const d = Math.abs(x + 0.5 - (y + 0.5 - sy0) * 0.6 - shine);
            if (d < 1.1) c = WHITE;
            else if (d < 2.4) c = glint2;
          }
          if (it.flash > 0.6 || it.flash > 0.25 && v < 0.5) c = WHITE;
          p.dot(x, y, c, it.a ?? 1);
          continue;
        }
        let n = 0;
        for (let dy = -ow; dy <= ow && !n; dy++) for (let dx = -ow; dx <= ow && !n; dx++) if (ow < 2 || Math.abs(dx) + Math.abs(dy) < 4) n = at7(x + dx, y + dy);
        if (n) {
          p.dot(x, y, st.outline, items[n - 1].a ?? 1);
          continue;
        }
        const s = at7(x - ow, y - 1 - ow) || at7(x + 1 - ow, y - 1 - ow) || at7(x - ow, y - ow);
        if (s && st.shadow) p.dot(x, y, st.shadow, (items[s - 1].a ?? 1) * 0.9);
      }
  }
  function tintActor(p, A, k, ramp2) {
    if (!A || k <= 0.12) return;
    const m = A.mask, pix = A.pixels, cut = k > 0.6 ? 0 : k > 0.3 ? 0.22 : 0.5;
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) {
        const q = j * m.w + i;
        if (!m.data[q]) continue;
        const l = pix ? luma(pix[q]) : 0.6;
        if (l < cut) continue;
        p.px(A.x + i, A.y + j, l > 0.5 ? k > 0.8 ? WHITE : ramp2[2] : l > 0.22 ? ramp2[1] : ramp2[0]);
      }
  }
  function lightActor(p, A, c, k, rim = 0, t = 0) {
    if (!A || k <= 0.01 && rim <= 0.01) return;
    const m = A.mask, pix = A.pixels, has = (i, j) => i >= 0 && j >= 0 && i < m.w && j < m.h && m.data[j * m.w + i];
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) {
        if (!m.data[j * m.w + i]) continue;
        if (k > 0.01) p.light(A.x + i, A.y + j, c, k * (1.1 - 0.5 * j / m.h));
        if (rim <= 0.01 || !has(i - 1, j) || !has(i + 1, j) || !has(i, j - 1)) continue;
        if (has(i - 2, j) && has(i + 2, j) && has(i, j - 2)) continue;
        const f = rim * (0.75 + 0.35 * noise(j * 0.6 - t * 8, i * 3));
        if (f > 0.25) p.px(A.x + i, A.y + j, mix(pix ? pix[j * m.w + i] || c : c, c, Math.min(0.85, f)));
      }
  }
  function haloActor(p, A, c, k, t = 0) {
    if (!A || k <= 0.02) return;
    p.outline(A.mask, A.x, A.y, c, (mx, my) => k * (0.75 + 0.45 * noise(my * 0.45 - t * 7, mx * 3)));
  }
  function panel(p, x, y, w, h, col, { r = 3, a = 1, shine = null } = {}) {
    if (w < 2 || h < 2) return;
    const X1 = x + w, Y1 = y + h;
    p.shade(x, y, X1, Y1, (px, py, o) => {
      const cx = Math.max(x + r - px, 0, px - (X1 - r)), cy = Math.max(y + r - py, 0, py - (Y1 - r));
      const e = cx > 0 && cy > 0 ? r - Math.hypot(cx, cy) : Math.min(px - x, X1 - px, py - y, Y1 - py);
      if (e < 0) return;
      o.a = a;
      if (e < 1) return col.outline;
      if (py - y < 2) return col.rim;
      if (Y1 - py < 2) return col.low;
      if (shine !== null) {
        const d = Math.abs(px - (py - y) * 0.6 - shine);
        if (d < 1.3) return WHITE;
        if (d < 3) return col.rim;
      }
      return py - y < h * 0.45 ? col.top : col.body;
    });
  }

  // vendor/pixelfx/src/fx/ui/level-up.js
  var meta21 = {
    name: "Level up",
    desc: "Gold gathers at the feet and bursts up as a pillar of light round the hero; rings climb it, LEVEL UP! drops in letter by letter, a shine sweeps it, sparkles twinkle.",
    tags: ["ui", "level", "reward", "text", "light", "one-shot"],
    size: [176, 138],
    origin: [88, 114],
    duration: 3.2,
    loop: false,
    fps: 30,
    bg: "ground",
    actor: 2,
    options: { palette: ["#2a1405", "#5c3008", "#9a5a0e", "#d48e18", "#f5b92c", "#ffde5e", "#fff4bc", "#ffffff"], text: "LEVEL UP!", seed: 5 }
  };
  var COIL = { turn: 0.9, crouch: 7, lean: 2, fx: -6, fy: -13, bx: 7, by: -13, ffx: -5, fbx: 6 };
  var LEAP = { turn: 1.1, y: -16, crouch: -1, fx: -6, fy: -45, bx: 7, by: -44, ffx: -2, ffy: -8, fbx: 5, fby: -3, toeB: true };
  var PUMP = { turn: 0.9, crouch: 0, fx: -6, fy: -45, bx: 9, by: -15, ffx: -3, fbx: 4 };
  var act4 = {
    onBody: true,
    follow: 0,
    poses: [
      [-0.3, READY],
      [0.28, COIL],
      [0.3, LEAP, "snap"],
      [0.46, { ...LEAP, y: -19 }],
      [0.72, { ...LEAP, y: 0, ffy: -4, fby: -4 }, "in"],
      [0.74, { ...COIL, crouch: 5 }, "snap"],
      [0.95, PUMP, "out"],
      [1.2, { ...PUMP, crouch: 1, fy: -43 }],
      [1.45, PUMP],
      [2.3, { ...PUMP, fy: -41 }],
      [2.8, READY],
      [3.2, READY]
    ],
    hits: [{ t: 0.28, stop: 0.05, shake: 0.14, amp: 2 }],
    dust: [{ t: 0.3, x: 0, n: 7 }, { t: 0.74, x: 0, n: 6 }]
  };
  var REL = 0.28;
  var RET = 1.02;
  var GONE2 = 1.34;
  var TOP3 = 100;
  var TY = -68;
  var DROP = 0.5;
  var STAG = 0.05;
  var LANDED = 1.06;
  var SHINE = 1.24;
  var EXIT = 2.3;
  var STRANDS = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - 0.5) * 1.5 + (rand(i, 1) - 0.5) * 0.16, sp: 170 + rand(i, 2) * 170, per: 10 + rand(i, 3) * 16, duty: 0.3 + rand(i, 4) * 0.35, ph: rand(i, 5), lvl: rand(i, 6) < 0.35 ? 1 : 2, end: 0.5 + rand(i, 7) * 0.42 }));
  var widthAt = (t) => t < REL ? 0 : 12 * (1 + 0.4 * Math.exp(-(t - REL) * 10)) * (1 - 0.82 * smooth(RET - 0.12, RET + 0.16, t));
  function column(p, C, t) {
    const a = t - REL;
    if (a < 0 || t > GONE2) return;
    const top = -TOP3 * ease.outExpo(clamp(a / 0.12)), bot = -TOP3 * ease.inCubic(seg(t, RET, GONE2)), W4 = widthAt(t), k = 1 - smooth(RET, GONE2, t);
    p.glowLine(0, top, 0, Math.min(bot, -34), W4 * 1.6 + 6, C[5], 0.2 * k + 0.06);
    p.glowLine(0, top, 0, Math.min(bot, -40), 5, WHITE, 0.18 * k);
    if (a < 0.04) {
      for (let y = Math.floor(top); y < bot; y++) {
        const wr = W4 * 0.55 * (1 - 0.3 * (-y / TOP3));
        for (let x = Math.floor(-wr); x <= Math.ceil(wr); x++) p.dot(x, y, Math.abs(x + 0.5) < wr - 1.5 ? WHITE : C[6], clamp((y + TOP3) / 20) * 1.5);
      }
      return;
    }
    for (let y = Math.ceil(top); y < Math.ceil(bot); y++) {
      const h = -y / TOP3, fade = clamp((y + TOP3) / 16) * (t < RET ? 1 : clamp((bot - y) / 10)), head2 = y - top < 3 && a < 0.16;
      const wr = W4 * (1 - 0.3 * h) + 0.9 * noise2(y * 0.2, t * 12, 3);
      for (const s of [-1, 1]) {
        const run = fract(y * 0.06 + t * 3.4 + (s > 0 ? 0.5 : 0)) < 0.78, xw = s * wr;
        p.dot(xw, y, head2 ? WHITE : run ? C[6] : C[5], fade * 1.4);
        p.dot(xw + s, y, C[4], fade * (run ? 0.5 : 0.25));
        if (run) p.dot(xw - s, y, C[5], fade * 1.2);
      }
      p.dot(0, y, WHITE, fade * 1.6);
      p.dot(-1, y, noise2(y * 0.3, t * 14, 5) > -0.2 ? WHITE : C[6], fade * 1.3);
      if (noise2(y * 0.25, t * 9, 8) > 0.25) p.dot(1, y, C[6], fade * 1.2);
      for (const S of STRANDS) {
        if (h > S.end) continue;
        const ph = fract((y + t * S.sp) / S.per + S.ph);
        if (ph > S.duty) continue;
        const u = ph / S.duty;
        p.px(S.x * wr, y, head2 || u < 0.2 ? WHITE : u < 0.65 ? C[7 - S.lvl] : C[6 - S.lvl]);
      }
    }
  }
  function plate(p, C, t, k) {
    if (k <= 0.02) return;
    const rx = 9 + 9 * k + Math.sin(t * 9), ry = 2.2;
    p.shade(-rx, -ry, rx, ry, (x, y, o) => {
      const dx = x / rx, dy = y / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) return;
      const u = d / Math.max(0.05, k);
      o.c = u < 0.3 ? WHITE : u < 0.55 ? C[6] : u < 0.8 ? C[5] : C[4];
      o.a = d < 0.6 * k ? 1 : k * (1 - d) * 2.2;
    });
    p.glow(0, -1, rx * 2.2, C[4], 0.35 * k);
  }
  function rays(p, C, t, k, cx, cy) {
    if (k <= 0.02) return;
    for (let i = 0; i < 20; i++) {
      const an = i / 20 * TAU + 0.08, ca = Math.cos(an), sa = Math.sin(an), long = i % 2 === 0;
      if (Math.abs(sa) < 0.4) continue;
      const r0 = 1 / Math.sqrt((ca / 52) ** 2 + (sa / 12) ** 2) + 2 * k, len2 = (long ? 15 + 7 * rand(i, 9) : 7 + 4 * rand(i, 8)) * k;
      if (len2 < 1) continue;
      const sh = 0.75 + 0.25 * Math.sin(t * 7 + i * 2.1), x0 = cx + ca * r0, y0 = cy + sa * r0;
      p.line(x0, y0, x0 + ca * len2, y0 + sa * len2, (u) => u < 0.3 ? C[7] : u < 0.6 ? C[6] : C[5], (u) => sh * (u < 0.55 ? 1.3 : 1.3 * (1 - u) / 0.45));
    }
  }
  function create19(o) {
    const C = fit(o.palette, 8), R5 = new Rng(o.seed), A = o.actor, SHADOW2 = scale(C[0], 0.5);
    const ps = new Particles({ rng: R5, ground: () => 0, sparks: [C[7], C[6], C[5], C[3]] }), lights = new Lights();
    const spawn = (k, x, y, vx, vy, life, ...rest) => ps.spawn(k, x, y, vx, vy, Math.min(life, meta21.duration - 0.05 - t), ...rest);
    const word = spell(o.text), BASE = TY + 14, X0 = -word.w;
    const lets = word.letters.filter((L) => L.g).map((L, i) => ({ g: L.g, w: L.w, cx: X0 + (L.x + L.w / 2) * 2, born: DROP + i * STAG, pop: EXIT + i * 0.04, off: -18, v: 60, sq: 0, flash: 0, on: false, landed: false, rest: false, burst: false }));
    const right = X0 + word.w * 2;
    const sats = Array.from({ length: 8 }, (_, i) => {
      const s = i % 2 ? 1 : -1, x = s * R5.range(20, 60), y = TY + 7 + (Math.abs(x) < 50 ? R5.sign() * R5.range(11, 18) : R5.range(-14, 14));
      return { x, y, t0: SHINE - 0.1 + i * 0.13 + R5.range(0, 0.05), dur: R5.range(0.32, 0.5), L: R5.range(3, 6) };
    });
    const halos = [];
    let t = 0, released = false, nextHalo = REL + 0.03, gather = 0;
    const rush = [];
    const drawRush = (p, back) => {
      for (const m of rush) {
        if (m.back !== back) continue;
        const sp = Math.hypot(m.vx, m.vy), ux = m.vx / sp, uy = m.vy / sp, L = m.len;
        p.line(m.x - ux * L, m.y - uy * L, m.x - ux * L * 0.4, m.y - uy * L * 0.4, m.c);
        p.line(m.x - ux * L * 0.35, m.y - uy * L * 0.35, m.x, m.y, WHITE);
        p.glow(m.x, m.y, 4, C[5], 0.25);
      }
    };
    return {
      update(dt) {
        t += dt;
        for (gather += t < REL ? dt * 420 : 0; gather >= 1; gather--) {
          const kind = R5.next(), sp = R5.range(140, 250) * (1 + t * 2);
          let x, y, tx, ty;
          if (kind < 0.42) {
            const an = R5.range(0, TAU), D42 = R5.range(22, 70);
            x = Math.cos(an) * D42, y = -1 - Math.abs(Math.sin(an)) * D42 * 0.1, tx = Math.cos(an) * 3, ty = -1;
          } else if (kind < 0.84) {
            const an = R5.range(0, TAU), D42 = R5.range(34, 64);
            x = Math.cos(an) * D42, y = Math.min(-3, -20 + Math.sin(an) * D42 * 0.85), tx = Math.cos(an) * 11, ty = -20 + Math.sin(an) * 14;
          } else {
            if (t < REL * 0.4) continue;
            x = R5.range(-9, 9), y = -1, tx = x * 0.7, ty = -R5.range(26, 44);
          }
          const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1;
          rush.push({ x, y, vx: dx / l * sp, vy: dy / l * sp, life: Math.min(l / sp, REL + 0.06 - t), len: R5.range(5, 9), c: R5.chance(0.45) ? C[6] : C[5], back: kind > 0.84 && R5.chance(0.5) });
        }
        for (let i = rush.length - 1; i >= 0; i--) {
          const m = rush[i];
          if ((m.life -= dt) <= 0) rush.splice(i, 1);
          else m.x += m.vx * dt, m.y += m.vy * dt;
        }
        if (t < REL && R5.chance(0.12)) spawn(P.STAR, R5.range(-30, 30), -R5.range(0, 3), 0, -R5.range(10, 30), R5.range(0.3, 0.5), C[6], 0.6);
        if (!released && t >= REL) {
          released = true;
          lights.add(0, -24, 90, C[5], 0.6, 0.7);
          lights.add(0, -8, 40, WHITE, 0.6, 0.12);
          for (let i = 0; i < 22; i++) {
            const an = i / 22 * TAU + R5.range(-0.12, 0.12), sp = R5.range(260, 460);
            const y0 = -18 + Math.sin(an) * 8, vy = Math.sin(an) * sp * 0.8, life = Math.min(R5.range(0.1, 0.2), vy > 0 ? -y0 / vy : vy < 0 ? (y0 + 104) / -vy : 1, 78 / Math.abs(Math.cos(an) * sp));
            spawn(P.MOTE, Math.cos(an) * 6, y0, Math.cos(an) * sp, vy, life, R5.chance(0.4) ? C[7] : C[6], 1, 0, an > 0.3 && an < Math.PI - 0.3 ? PF.BACK : 0);
          }
          for (let i = 0; i < 26; i++) {
            const an = -Math.PI / 2 + R5.range(-1.3, 1.3), sp = R5.range(120, 290);
            spawn(P.SPARK, R5.range(-5, 5), -2, Math.cos(an) * sp, Math.sin(an) * sp, R5.range(0.35, 0.8));
          }
          for (let i = 0; i < 16; i++)
            spawn(P.STAR, R5.range(-10, 10), R5.range(-36, -4), R5.range(-30, 30), -R5.range(15, 60), R5.range(0.6, 1.3), R5.pick([C[7], C[6], C[5]]), R5.chance(0.35) ? R5.range(1.5, 2.6) : R5.range(0.4, 0.9), 0, R5.chance(0.4) ? PF.BACK : 0);
        }
        const W4 = widthAt(t);
        if (t >= nextHalo && t < RET - 0.1) halos.push(t), nextHalo += 0.16;
        if (t > REL && t < RET + 0.1 && R5.chance(0.5)) {
          const s = R5.sign();
          const y = R5.range(-4, -60), vy = -R5.range(140, 260);
          spawn(P.MOTE, s * R5.range(0.75, 1.6) * W4, y, 0, vy, Math.min(R5.range(0.16, 0.32), (y + 96) / -vy), R5.chance(0.5) ? C[7] : C[6], R5.range(0.6, 1), 0, R5.chance(0.5) ? PF.BACK : 0);
        }
        if (t > REL && t < 2.4 && R5.chance(0.14 * (1 - seg(t, 1.6, 2.4)))) {
          spawn(P.EMBER, R5.range(-20, 20), -R5.range(1, 30), R5.range(-15, 15), -R5.range(20, 55), R5.range(0.8, 1.6), C[5], R5.range(1, 2), 0, R5.chance(0.4) ? PF.BACK : 0);
        }
        if (A && t > REL + 0.1 && t < 2.2 && R5.chance(0.09)) {
          const m = A.mask;
          for (let n = 0; n < 12; n++) {
            const i = R5.int(0, m.w - 1), j = R5.int(0, m.h - 1);
            if (!m.data[j * m.w + i]) continue;
            spawn(P.STAR, A.x + i + 0.5, A.y + j + 0.5, R5.range(-8, 8), -R5.range(14, 34), R5.range(0.6, 1.1), R5.pick([C[7], C[6], C[5]]), R5.chance(0.2) ? 1.5 : 0.6, 0, R5.chance(0.5) ? PF.BACK : 0);
            break;
          }
        }
        if (t > 1 && t < 2.5 && R5.chance(0.13)) {
          const up = R5.chance(0.6), x = up ? R5.range(-58, 58) : R5.range(-20, 20), y = up ? TY + 7 + R5.range(-16, 16) : R5.range(-44, -6);
          spawn(P.STAR, x, y, R5.range(-6, 6), -R5.range(4, 14), R5.range(0.4, 0.8), R5.pick([C[7], C[6], C[6], C[5]]), R5.chance(0.3) ? R5.range(1.5, 2.4) : 0.6, 0, R5.chance(0.3) ? PF.BACK : 0);
        }
        for (const L of lets) {
          if (t < L.born) continue;
          L.on = true;
          if (!L.rest) {
            L.v += 1700 * dt;
            L.off += L.v * dt;
            if (L.off >= 0 && L.v > 0) {
              L.off = 0;
              if (L.v > 110) {
                L.sq = 1;
                if (!L.landed) {
                  L.landed = true;
                  L.flash = 1;
                  lights.add(L.cx, BASE - 7, 18, C[5], 0.55, 0.25);
                  for (const s of [-1, 1]) spawn(P.STAR, L.cx + s * L.w, BASE - R5.range(0, 3), s * R5.range(15, 40), -R5.range(5, 25), R5.range(0.25, 0.45), C[6], R5.range(0.5, 1.2));
                }
                L.v = -L.v * 0.3;
              } else L.v = 0, L.rest = true;
            }
          }
          L.sq = Math.max(0, L.sq - dt / 0.1);
          L.flash = Math.max(0, L.flash - dt / 0.12);
          if (!L.burst && t >= L.pop + 0.06) {
            L.burst = true;
            for (let i = 0; i < 3; i++) {
              const an = R5.range(0, TAU), sp = R5.range(20, 55);
              spawn(P.STAR, L.cx + R5.range(-3, 3), BASE - 7 + R5.range(-4, 4), Math.cos(an) * sp, Math.sin(an) * sp - 15, R5.range(0.3, 0.6), R5.pick([C[7], C[6]]), i ? 0.6 : R5.range(1.2, 2));
            }
          }
        }
        ps.update(dt);
        lights.update(dt);
      },
      drawBack(p) {
        rays(p, C, t, ease.outExpo(seg(t, LANDED, LANDED + 0.2)) * (1 - ease.inQuad(seg(t, EXIT - 0.15, EXIT + 0.1))), 0, TY + 7);
        if (t < REL) {
          const k = seg(t, 0.02, REL);
          band(p, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g) => Math.sin(g) < 0);
        }
        for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
          const k = (t - REL - d) / 0.55;
          if (k > 0 && k < 1) band(p, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g) => Math.sin(g) < 0, k < 0.15);
        }
        for (const h0 of halos) {
          const k = (t - h0) / 0.6;
          if (k > 0 && k < 1) band(p, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g) => Math.sin(g) < 0, k < 0.12);
        }
        column(p, C, t);
        plate(p, C, t, t < REL ? 0.55 * seg(t, 0.05, REL) : 1 - smooth(RET - 0.1, GONE2 + 0.2, t));
        ps.draw(p, "back");
        drawRush(p, true);
      },
      draw(p) {
        if (t < REL) {
          const k = seg(t, 0.02, REL);
          band(p, 0, 0, 4 + 52 * (1 - ease.inQuad(k)), 0.2, 1.5, k * 1.1, C, (g2) => Math.sin(g2) >= 0);
        }
        for (const [d, r1, th] of [[0, 72, 4], [0.08, 46, 2.5]]) {
          const k = (t - REL - d) / 0.55;
          if (k > 0 && k < 1) band(p, 0, 0, 5 + r1 * ease.outCubic(k), 0.2, Math.max(1, th * (1 - k)), 1.15 - k, C, (g2) => Math.sin(g2) >= 0, k < 0.15);
        }
        for (const h0 of halos) {
          const k = (t - h0) / 0.6;
          if (k > 0 && k < 1) band(p, 0, -2 - 72 * ease.outQuad(k), (widthAt(t) * 1.45 + 4) * (1 - 0.4 * k), 0.3, 1.5, (1 - k) * 1.4, C, (g2) => Math.sin(g2) >= 0, k < 0.12);
        }
        const lit = smooth(REL - 0.02, REL + 0.04, t) * (1 - smooth(RET, 2.5, t));
        tintActor(p, A, t < REL ? 0 : t < REL + 0.06 ? 1 : Math.exp(-(t - REL - 0.06) / 0.07), [C[4], C[5], C[6]]);
        lightActor(p, A, C[5], 0.1 * seg(t, 0.05, REL) * (1 - lit) + 0.06 * lit, 0.6 * lit, t);
        haloActor(p, A, C[5], 0.85 * lit * (1 - smooth(RET, GONE2 + 0.3, t)) + 0.3 * lit, t);
        if (t < REL) {
          const k = seg(t, 0.05, REL), beat = 1 + 0.4 * Math.exp(-((t - REL * 0.6) ** 2) / 1e-3);
          sparkle(p, 0, -2, (1 + 4 * k * k) * beat, C[6], C[5], 0.3 + 0.4 * k);
        } else if (t < REL + 0.22) {
          const a = (t - REL) / 0.22;
          flare(p, 0, -4, 28 * Math.pow(1 - a, 1.5), 1 - a, C);
          p.glow(0, -16, 48, WHITE, 0.3 * (1 - a));
        }
        ps.draw(p, "front");
        drawRush(p, false);
        const items = [], done = (t - LANDED) / 0.12;
        for (const L of lets) {
          if (!L.on) continue;
          let sx = 2, sy = 2, flash = L.flash;
          if (!L.landed && L.v > 150) sx = 1.8, sy = 2.3;
          if (L.sq > 0) sx = 2 * (1 + 0.22 * L.sq), sy = 2 * (1 - 0.22 * L.sq);
          const pu = (t - L.pop) / 0.07, hop = seg(t, L.pop - 0.1, L.pop);
          if (pu >= 1) continue;
          if (hop > 0 && pu <= 0) sx = 2 * (1 - 0.1 * hop), sy = 2 * (1 + 0.15 * hop);
          if (pu > 0) sx = sy = 2 * (1 + 0.3 * pu), flash = 1;
          flash = Math.max(flash, done > 0 && done < 1 ? 1 - done : 0);
          const h = 7 * sy, w = L.w * sx;
          items.push({ g: L.g, x: L.cx - w / 2, y: BASE + L.off - h - 3 * ease.outQuad(hop), sx, sy, a: clamp((t - L.born) / 0.05), flash });
        }
        const sh = seg(t, SHINE, SHINE + 0.34), shine = sh > 0 && sh < 1 ? X0 - 14 + (right - X0 + 30) * ease.inOutSine(sh) : null;
        drawWord(p, items, { fill: [C[3], C[4], C[5], C[6]], edge: WHITE, under: C[2], outline: C[0], shadow: SHADOW2, shine, shineY: TY, glint: C[6] });
        if (shine !== null && shine > X0 && shine < right) p.glowLine(shine, TY, shine + 8.4, BASE, 9, C[6], 0.3);
        const hold = smooth(0.9, 1.2, t) * (1 - smooth(EXIT, EXIT + 0.4, t));
        if (hold > 0) p.glow(0, TY + 7, 50, C[5], 0.22 * hold + (done > 0 && done < 1 ? 0.3 * (1 - done) : 0));
        for (const L of lets) {
          const u = (t - L.pop - 0.07) / 0.16;
          if (u > 0 && u < 1) sparkle(p, L.cx, BASE - 7, 6 * (1 - u) * (1 - u), C[6], C[5], 0.5);
        }
        const g = (t - SHINE - 0.3) / 0.26;
        if (g > 0 && g < 1) sparkle(p, right - 2, TY + 1, 7 * Math.sin(g * Math.PI), C[6], C[5], 0.6);
        for (const s of sats) {
          const u = (t - s.t0) / s.dur;
          if (u > 0 && u < 1) sparkle(p, s.x, s.y, s.L * Math.pow(Math.sin(u * Math.PI), 0.7), C[6], C[5], 0.5);
        }
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/ui/achievement.js
  var achievement_exports = {};
  __export(achievement_exports, {
    create: () => create20,
    meta: () => meta22
  });
  var meta22 = {
    name: "Achievement",
    desc: "A toast slides in on speed lines and settles; a gold medal pops onto it in a burst of sparkles, a shine sweeps the whole toast, then it slides away.",
    tags: ["ui", "achievement", "toast", "medal", "reward", "text", "one-shot"],
    size: [220, 72],
    origin: [110, 36],
    duration: 2.4,
    loop: false,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2a1405", "#5c3008", "#9a5a0e", "#d48e18", "#f5b92c", "#ffde5e", "#fff4bc", "#ffffff"],
      ribbon: ["#0c1430", "#1f3a7a", "#2f66c4", "#5aa0f0", "#a6d4ff"],
      title: "ACHIEVEMENT",
      text: "UNLOCKED",
      seed: 9
    }
  };
  var PW = 130;
  var PH = 34;
  var PX = -PW / 2;
  var PY = -PH / 2;
  var IN2 = 0.2;
  var MEDAL = 0.26;
  var SHINE2 = 0.95;
  var OUT2 = 1.92;
  var MX = PX + 17;
  var MY = 2;
  var INK5 = { outline: hex("#0d0a14"), rim: hex("#5a4f74"), top: hex("#2a2338"), body: hex("#211b2d"), low: hex("#15111c") };
  function medal(p, G5, B2, x, y, s, white, shine) {
    const r = 10 * s;
    for (const sd of [-1, 1]) {
      p.poly([[x + sd * 2 * s, y - r + 2], [x + sd * 7 * s, y - r + 2], [x + sd * 9 * s, PY + 1], [x + sd * 4 * s, PY + 1]], (px) => Math.abs(px - x) < 4.5 * s ? B2[2] : B2[3]);
      p.line(x + sd * 2 * s, y - r + 2, x + sd * 4 * s, PY + 1, B2[0]);
      p.line(x + sd * 7 * s, y - r + 2, x + sd * 9 * s, PY + 1, B2[0]);
    }
    const st = star(x, y + 0.5, 2.8 * s, 6.5 * s, 5);
    const inStar = (px, py) => {
      let inside2 = false;
      for (let i = 0, j = st.length - 1; i < st.length; j = i++) {
        const [xi, yi] = st[i], [xj, yj] = st[j];
        if (yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside2 = !inside2;
      }
      return inside2;
    };
    p.shade(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py) => {
      const dx = px - x, dy = py - y, d = Math.hypot(dx, dy);
      if (d > r) return;
      if (white) return r - d < 1 ? G5[6] : WHITE;
      if (r - d < 1) return G5[0];
      const l = -(dx * 0.6 + dy * 0.8) / r;
      if (shine !== null && Math.abs(dx - dy * 0.6 - shine) < 1.2) return WHITE;
      if (r - d < 2.5) return l > 0.2 ? G5[6] : l > -0.3 ? G5[4] : G5[3];
      if (inStar(px, py)) return !inStar(px + 1, py) || !inStar(px - 1, py) || !inStar(px, py + 1) || !inStar(px, py - 1) ? G5[2] : dx + dy < 0 ? G5[7] : G5[6];
      return l > 0.4 ? G5[5] : l > -0.2 ? G5[4] : G5[3];
    });
  }
  function create20(o) {
    const G5 = fit(o.palette, 8), B2 = fit(o.ribbon, 5), R5 = new Rng(o.seed);
    const ps = new Particles({ rng: R5, sparks: [G5[7], G5[6], G5[5], G5[3]] }), lights = new Lights();
    const title = spell(o.title, "mini"), sub2 = spell(o.text, "mini"), TX = PX + 34;
    let t = 0, popped = false;
    const end = meta22.duration - 0.05;
    const xAt = (t2) => t2 < IN2 ? 30 * Math.pow(1 - t2 / IN2, 3) : t2 < OUT2 ? -3 * Math.exp(-(t2 - IN2) * 12) * Math.sin((t2 - IN2) * 30) : seg(t2, OUT2, OUT2 + 0.06) < 1 ? -3 * seg(t2, OUT2, OUT2 + 0.06) : -3 + 33 * ease.inQuad(seg(t2, OUT2 + 0.06, OUT2 + 0.24));
    return {
      update(dt) {
        t += dt;
        if (!popped && t >= MEDAL + 0.06) {
          popped = true;
          lights.add(MX, MY, 36, G5[5], 0.7, 0.4);
          for (let i = 0; i < 12; i++) {
            const an = i / 12 * TAU + R5.range(-0.2, 0.2), sp = R5.range(40, 90);
            ps.spawn(P.STAR, MX + Math.cos(an) * 9, MY + Math.sin(an) * 9, Math.cos(an) * sp, Math.sin(an) * sp * 0.6, R5.range(0.25, 0.45), R5.pick([G5[7], G5[6], G5[5]]), i % 3 ? 0.6 : R5.range(1.2, 1.8));
          }
        }
        if (t > 0.5 && t < OUT2 && R5.chance(0.05)) ps.spawn(P.STAR, MX + R5.range(-11, 11), MY + R5.range(-11, 9), 0, -R5.range(4, 10), Math.min(R5.range(0.3, 0.5), end - t), G5[6], R5.chance(0.3) ? 1.4 : 0.6);
        ps.update(dt);
        lights.update(dt);
      },
      draw(p) {
        const x = xAt(t), out = t > OUT2 + 0.06, a = t < 0.05 ? 0.5 : out ? 1 - seg(t, OUT2 + 0.12, OUT2 + 0.24) : 1;
        if (a <= 0) return;
        const moving = t < IN2 * 0.8 || out;
        if (moving)
          for (let i = 0; i < 8; i++) {
            const y = PY + 3 + rand(Math.floor(t * 30), i, 1) * (PH - 6), L = 10 + rand(Math.floor(t * 30), i, 2) * 26, x0 = x + PW / 2 + 2 + rand(i, 3) * 6;
            p.line(x0, y, Math.min(106, x0 + L), y, (u) => u < 0.3 ? WHITE : u < 0.6 ? G5[6] : G5[4], (u) => a * (1.1 - u));
          }
        const sh = seg(t, SHINE2, SHINE2 + 0.36), shine = sh > 0 && sh < 1 ? PX - 12 + (PW + 30) * ease.inOutSine(sh) : null;
        panel(p, PX + x, PY, PW, PH, INK5, { r: 4, a, shine: shine === null ? null : shine + x });
        p.line(PX + x + 4, PY + 1, PX + x + PW - 5, PY + 1, G5[4], a);
        p.px(PX + x + 3, PY + 1, G5[2]);
        const ti = title.letters.filter((L) => L.g).map((L) => ({ g: L.g, x: TX + x + L.x * 2, y: PY + 5, sx: 2, sy: 2, a }));
        drawWord(p, ti, { fill: [G5[4], G5[5], G5[6]], edge: G5[7], under: G5[3], outline: INK5.outline, shadow: 0, shine: shine === null ? null : shine + x, shineY: PY, glint: G5[7] });
        const si = sub2.letters.filter((L) => L.g).map((L) => ({ g: L.g, x: TX + x + L.x * 2, y: PY + 19, sx: 2, sy: 2, a }));
        drawWord(p, si, { fill: [hex("#9a94b0"), hex("#d8d4e6"), WHITE], edge: WHITE, under: hex("#6e6886"), outline: INK5.outline, shadow: 0, shine: shine === null ? null : shine + x, shineY: PY });
        const mk = t - MEDAL;
        if (mk > 0) {
          const s = mk < 0.035 ? 1.5 : 1 + 0.35 * Math.exp(-mk * 16) * Math.cos(mk * 28);
          medal(p, G5, B2, MX + x, MY, s, mk < 0.07, shine === null ? null : shine - MX + 4);
          p.glow(MX + x, MY, 20, G5[5], 0.3 * a + (mk < 0.15 ? 0.5 * (1 - mk / 0.15) : 0));
          const g = (t - 1.5) % 0.9 / 0.9;
          if (t > 1.5 && g < 0.25) sparkle(p, MX + x - 4, MY - 4, 4 * Math.sin(g / 0.25 * Math.PI), G5[7], G5[6], 0.5);
        }
        ps.draw(p);
        lights.draw(p);
      }
    };
  }

  // vendor/pixelfx/src/fx/critters/slime.js
  var slime_exports = {};
  __export(slime_exports, {
    draw: () => draw3,
    drawBack: () => drawBack3,
    meta: () => meta23
  });

  // vendor/pixelfx/src/fx/critters/_lib.js
  var shift = (t, D42, seed = 1) => wrap(t + (seed - 1) * 0.618 * D42, D42);
  function curve(x, list) {
    if (x <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      const [x0, v0] = list[i - 1], [x1, v1] = list[i];
      if (x <= x1) {
        const u = (x - x0) / (x1 - x0 || 1);
        return v0 + (v1 - v0) * u * u * (3 - 2 * u);
      }
    }
    return list[list.length - 1][1];
  }
  var lnoise = (t, D42, F, off = 0, seed = 0) => tileNoise(t / D42 * F + off, 0.5, F, 0, seed);
  var spring = (age, hz, damp) => age < 0 ? 0 : Math.exp(-age * damp) * Math.cos(age * hz * TAU);
  function toss(x, y, vx, vy, age, g, floor2 = 0) {
    const tl = g > 0 ? (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (floor2 - y)))) / g : Infinity;
    if (age < tl) return { x: x + vx * age, y: y + vy * age + 0.5 * g * age * age, vx, vy: vy + g * age, landed: false, at: tl, lx: x + vx * tl };
    return { x: x + vx * tl, y: floor2, vx: 0, vy: 0, landed: true, at: tl, lx: x + vx * tl };
  }
  var Grid = class {
    constructor(x0, y0, w, h) {
      this.x0 = Math.floor(x0);
      this.y0 = Math.floor(y0);
      this.w = w;
      this.h = h;
      this.c = new Uint32Array(w * h);
      this.a = new Float32Array(w * h);
      this.tag = new Uint8Array(w * h);
      this.o = { a: 1, t: 0 };
    }
    idx(x, y) {
      const ix = Math.floor(x) - this.x0, iy = Math.floor(y) - this.y0;
      return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix;
    }
    /** Paint a cell: color c, alpha a (below 1 is drawn translucent), tag (any 0..255 label for later passes). */
    set(x, y, c, a = 1, tag = 0) {
      const i = this.idx(x, y);
      if (i >= 0 && c) this.c[i] = c, this.a[i] = a, this.tag[i] = tag;
    }
    get(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.c[i];
    }
    tagAt(x, y) {
      const i = this.idx(x, y);
      return i < 0 ? 0 : this.tag[i];
    }
    erase(x, y) {
      const i = this.idx(x, y);
      if (i >= 0) this.c[i] = 0;
    }
    /**
     * fn(x, y, out) at each cell center in the box returns a color (or 0 / undefined to leave it); it may set
     * out.a (alpha) and out.t (tag).
     */
    shade(x0, y0, x1, y1, fn) {
      const o = this.o;
      for (let y = Math.floor(y0); y <= Math.floor(y1); y++)
        for (let x = Math.floor(x0); x <= Math.floor(x1); x++) {
          o.a = 1;
          o.t = 0;
          const c = fn(x + 0.5, y + 0.5, o);
          if (c) this.set(x, y, c, o.a, o.t);
        }
    }
    /** Filled ellipse; c may be fn(nx, ny) of the normalized offset (-1..1), returning a color. */
    ellipse(cx, cy, rx, ry, c, a = 1) {
      if (rx <= 0 || ry <= 0) return;
      this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) return 0;
        o.a = a;
        return typeof c === "function" ? c(nx, ny) : c;
      });
    }
    /** 1 px line; c may be fn(u). */
    line(x0, y0, x1, y1, c, a = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i / n) : c, a);
    }
    /** A line of discs, r may be fn(u): tails, tentacles, legs. c may be fn(u, v) with v 0 center .. 1 edge. */
    tube(pts, r, c, a = 1) {
      for (let k = 1; k < pts.length; k++) {
        const [ax, ay] = pts[k - 1], [bx, by] = pts[k], L = Math.max(1, Math.hypot(bx - ax, by - ay));
        for (let s = 0; s <= L; s += 0.5) {
          const u = (k - 1 + s / L) / (pts.length - 1), rr = typeof r === "function" ? r(u) : r;
          const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L;
          if (rr < 0.75) {
            this.set(x, y, typeof c === "function" ? c(u, 0) : c, a);
            continue;
          }
          this.shade(x - rr, y - rr, x + rr, y + rr, (px, py, o) => {
            const d = Math.hypot(px - x, py - y) / rr;
            o.a = a;
            return d > 1 ? 0 : typeof c === "function" ? c(u, d) : c;
          });
        }
      }
    }
    /** Filled polygon (even-odd); c may be fn(x, y). */
    poly(pts, c, a = 1) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      const n = pts.length;
      this.shade(x0, y0, x1, y1, (x, y, o) => {
        let inside2 = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
        }
        o.a = a;
        return inside2 ? typeof c === "function" ? c(x, y) : c : 0;
      });
    }
    /**
     * A sprite from strings, its pixel (ax, ay) placed at (X, Y). opts: { sx, sy (scale), rot, flip }.
     * Scaled or turned sprites are resampled nearest-neighbour, so they stay hard pixels.
     */
    sprite(rows2, pal, X, Y, { ax = 0, ay = 0, sx = 1, sy = 1, rot = 0, flip = false } = {}) {
      const H2 = rows2.length, W4 = rows2[0].length, cache = {};
      const col = (ch) => ch in cache ? cache[ch] : cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
      if (sx === 1 && sy === 1 && rot === 0) {
        for (let r = 0; r < H2; r++)
          for (let q = 0; q < W4; q++) {
            const ch = rows2[r][flip ? W4 - 1 - q : q];
            if (ch === "." || ch === " ") continue;
            const c = col(ch);
            if (c) this.set(Math.round(X - (flip ? W4 - 1 - ax : ax)) + q, Math.round(Y - ay) + r, c);
          }
        return;
      }
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const R5 = Math.hypot(Math.max(ax, W4 - ax) * Math.abs(sx), Math.max(ay, H2 - ay) * Math.abs(sy)) + 1;
      this.shade(X - R5, Y - R5, X + R5, Y + R5, (x, y) => {
        const dx = x - X, dy = y - Y, u = (dx * cs + dy * sn) / sx, v = (-dx * sn + dy * cs) / sy;
        let q = Math.floor(ax + u), r = Math.floor(ay + v);
        if (q < 0 || r < 0 || q >= W4 || r >= H2) return 0;
        if (flip) q = W4 - 1 - q;
        const ch = rows2[r][q];
        return ch === "." || ch === " " ? 0 : col(ch);
      });
    }
    /**
     * How deep each filled cell sits: 1 on the edge (next to an empty cell, 4-neighbour), 2 one in, ... up to max.
     * Returns a Uint8Array over the grid (0 where empty); depth(x, y) reads it.
     */
    depths(max = 4) {
      const { w, h, c } = this, d = new Uint8Array(w * h), q = [];
      for (let i = 0; i < w * h; i++) {
        if (!c[i]) continue;
        const x = i % w, y = i / w | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !c[i - 1] || !c[i + 1] || !c[i - w] || !c[i + w]) d[i] = 1, q.push(i);
      }
      for (let k = 0; k < q.length; k++) {
        const i = q[k], v = d[i];
        if (v >= max) continue;
        for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && c[j] && !d[j]) d[j] = v + 1, q.push(j);
      }
      for (let i = 0; i < w * h; i++) if (c[i] && !d[i]) d[i] = max;
      this.d = d;
      return d;
    }
    depth(x, y) {
      const i = this.idx(x, y);
      return i < 0 || !this.d ? 0 : this.d[i];
    }
    /**
     * Wrap everything drawn so far in a 1 px outline (4-neighbour). c is a color, or fn(x, y, nx, ny) with
     * (nx, ny) the outward direction there (summed from the filled neighbours), so the outline can be picked
     * per side: darker under the light, broken where a highlight touches it. Return 0 to leave a gap.
     */
    outline(c, a = 1) {
      const src = this.c.slice(), w = this.w, h = this.h, fn = typeof c === "function";
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (src[i]) continue;
          const l = x > 0 && src[i - 1], r = x < w - 1 && src[i + 1], u = y > 0 && src[i - w], d = y < h - 1 && src[i + w];
          if (!(l || r || u || d)) continue;
          const col = fn ? c(this.x0 + x, this.y0 + y, (l ? 1 : 0) - (r ? 1 : 0), (u ? 1 : 0) - (d ? 1 : 0)) : c;
          if (col) this.c[i] = col, this.a[i] = a, this.tag[i] = 255;
        }
    }
    /** Rework every filled cell: fn(x, y, color, alpha, tag) returns its new color (0 erases it). */
    recolor(fn) {
      for (let i = 0; i < this.w * this.h; i++) {
        if (!this.c[i]) continue;
        this.c[i] = fn(this.x0 + i % this.w, this.y0 + (i / this.w | 0), this.c[i], this.a[i], this.tag[i]) || 0;
      }
    }
    /** Put the grid on the painter, moved by (dx, dy): opaque cells dithered by fade, translucent ones blended. */
    draw(p, fade = 1, dx = 0, dy = 0) {
      const X = this.x0 + Math.round(dx), Y = this.y0 + Math.round(dy);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const i = y * this.w + x, c = this.c[i];
          if (!c) continue;
          const a = this.a[i];
          if (a >= 0.999) p.dot(X + x, Y + y, c, fade);
          else p.blend(X + x, Y + y, c, a * fade);
        }
    }
    clear() {
      this.c.fill(0);
      this.tag.fill(0);
      this.d = null;
      return this;
    }
  };
  var Swarm = class {
    constructor(opts = {}) {
      this.ps = new Particles({ rng: new Rng(1), ...opts });
    }
    begin(t) {
      this.ps.list.length = 0;
      this.ps.t = t;
      return this;
    }
    add(k, x, y, vx, vy, age, life, col = WHITE, size = 1, flag = 0, seed = 0) {
      if (age < 0 || age >= life) return;
      this.ps.list.push({ k, x, y, vx, vy, life: life - age, max: life, col: col ? hex(col) : 0, size, seed, delay: 0, flag });
    }
    draw(p, layer) {
      this.ps.draw(p, layer);
    }
  };
  var LAYERS = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
  function tongue(p, x, y, h, w, sx, t, D42, n, heat2, only = -1) {
    if (h < 1) return;
    const F1 = Math.max(1, Math.round(9 * D42)), F2 = Math.max(1, Math.round(4 * D42));
    for (let li = 0; li < LAYERS.length; li++) {
      if (only >= 0 && li !== only) continue;
      const [lw, lh, ri] = LAYERS[li];
      const H2 = h * lh, col = heat2[ri];
      for (let r = 0; r <= H2; r++) {
        const u = r / Math.max(1, H2);
        const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + lnoise(t, D42, F1, r * 0.45, n) * 0.5;
        const cx = x + sx * u * u * lh + lnoise(t, D42, F2, r * 0.2, n + 7) * u * 1.1;
        if (half < 0.3) continue;
        for (let px = Math.round(cx - half); px <= Math.round(cx + half); px++) p.px(px, Math.round(y - r), col);
      }
    }
  }
  function firePuff(p, x, y, k, size, seed, heat2) {
    const age = 1 - k, n = heat2.length, hot = Math.min(0.999, Math.pow(age, 0.62) + seed % 1 * 0.1);
    const idx = Math.min(n - 2, Math.floor(hot * (n - 1)));
    const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = heat2[idx];
    if (idx >= n - 2) return p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
    p.circle(x, y, r, heat2[Math.min(n - 1, idx + 2)]);
    p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
    if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
    if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, heat2[Math.max(0, idx - 1)]);
    if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
  }
  function bubble(p, cx, cy, r, cols, a = 1, wob = 0) {
    const [HI, LIT, RIM, SHADE] = cols;
    if (r < 0.9) return p.dot(cx, cy, r < 0.7 ? RIM : LIT, a);
    if (r < 1.5) {
      const px = Math.floor(cx), py = Math.floor(cy);
      p.dot(px, py, HI, a);
      p.dot(px + 1, py, LIT, a);
      p.dot(px, py + 1, RIM, a);
      p.dot(px + 1, py + 1, SHADE, a);
      p.glow(cx + 0.5, cy + 0.5, 3, LIT, 0.12 * a);
      return;
    }
    const rx = r * (1 + wob), ry = r * (1 - wob);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy) * r;
        if (d > r + 0.5) continue;
        const l = (-dx - dy) / Math.SQRT2 / Math.max(0.01, d / r);
        if (d > r - 0.6) p.dot(x, y, l > 0.45 ? LIT : l < -0.55 ? SHADE : RIM, a);
      }
    const hx = Math.round(cx - rx * 0.45), hy = Math.round(cy - ry * 0.45);
    p.dot(hx, hy, HI, a);
    if (r >= 2.5) p.dot(hx + 1, hy, LIT, a), p.dot(hx, hy + 1, LIT, a);
    if (r >= 2) p.dot(Math.round(cx + rx * 0.5), Math.round(cy + ry * 0.5), LIT, a);
    p.glow(cx, cy, r * 2.4 + 2, RIM, 0.14 * a);
  }
  function shadow(p, cx, cy, rx, ry, c, a) {
    if (rx <= 0 || ry <= 0 || a <= 0) return;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d < 1) p.blend(x, y, c, a * (1 - d) ** 0.7);
      }
  }
  function bounce(x, y, vx, vy, age, g, floor2 = 0, e = 0.45) {
    let hops = 0;
    for (; hops < 6; hops++) {
      const f = toss(x, y, vx, vy, age, g, floor2);
      if (!f.landed) return { x: f.x, y: f.y, vx: f.vx, vy: f.vy, hops, rest: false };
      const vl = vy + g * f.at;
      age -= f.at;
      x = f.lx;
      y = floor2 - 0.01;
      vx *= 0.7;
      vy = -vl * e;
      if (Math.abs(vy) < 25) break;
    }
    return { x, y: floor2 - 0.25, vx: 0, vy: 0, hops, rest: true };
  }

  // vendor/pixelfx/src/fx/critters/slime.js
  var meta23 = {
    name: "Slime",
    desc: "A glossy slime hops in place: it squashes to wind up, stretches into the jump, rounds out in the air, splats down flinging droplets that creep back, then wobbles and blinks.",
    tags: ["critter", "slime", "monster", "hop", "goo", "loop"],
    size: [112, 88],
    origin: [56, 72],
    duration: 1.8,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#061412", "#0b2f2b", "#12594a", "#1f8f4f", "#47c752", "#a6f06a", "#f0ffd2"], hop: 24, seed: 1 }
  };
  var GRID2 = new Grid(-30, -64, 60, 66);
  var D2 = meta23.duration;
  var T_SQ = 0.5;
  var T_UP = 0.84;
  var T_LIFT = 0.9;
  var T_LAND = 1.44;
  var SNAP2 = 0.965;
  var W0 = 30;
  var H0 = 22;
  var VC = 0.4;
  var G3 = 640;
  var NDROP = 12;
  function pose(t, hop) {
    const age = wrap(t - T_LAND, D2);
    let s, by = 0, lean = 0, round = 0.1, q = -1;
    if (t >= T_LIFT && t < T_LAND) {
      q = (t - T_LIFT) / (T_LAND - T_LIFT);
      by = -hop * 4 * q * (1 - q);
      s = curve(q, [[0, 0.36], [0.4, 0.02], [0.55, -0.05], [0.85, 0.08], [1, 0.16]]);
      round = 0.1 + 0.8 * smooth(0, 0.16, q) * (1 - smooth(0.86, 1, q));
    } else if (t >= T_UP && t < T_LIFT) s = lerp(-0.3, 0.36, ease.outCubic(seg(t, T_UP, T_LIFT)));
    else if (t >= T_SQ && t < T_UP) {
      const u = seg(t, T_SQ, T_UP);
      s = -0.3 * ease.inOutSine(u) + 0.018 * Math.sin(t * TAU * 16) * smooth(0.55, 1, u);
    } else {
      s = age < 0.06 ? -0.46 : -0.46 * spring(age - 0.06, 2.1, 4.6);
      lean = 0.07 * Math.exp(-age * 4) * Math.sin(age * TAU * 1.9);
      if (t < T_SQ) s += 0.02 * Math.sin(t / T_SQ * TAU);
    }
    return { s, by, lean, round, q, age, W: W0 / Math.sqrt(1 + s), H: H0 * (1 + s) };
  }
  function halfW(v, P2) {
    if (v < 0 || v > 1) return -1;
    const { W: W4, H: H2, round } = P2;
    if (v >= VC) {
      const q2 = (v - VC) / (1 - VC);
      return W4 / 2 * Math.sqrt(1 - q2 * q2);
    }
    const q = (VC - v) / VC, hb = v * H2, rc = 3;
    let hw = W4 / 2 * Math.sqrt(Math.max(0, 1 - round * q * q));
    if (hb < rc) hw -= rc - Math.sqrt(rc * rc - (rc - hb) ** 2);
    return hw;
  }
  var inside = (P2, x, y) => {
    const v = (P2.by - 1 - y) / P2.H, hw = halfW(v, P2);
    return hw >= 0 && Math.abs(x - P2.lean * v * P2.H) <= hw;
  };
  function body(g, C, P2) {
    const yb = P2.by - 1, half = P2.W / 2 + 3;
    const cx = P2.lean * 0.45 * P2.H, cy = yb - P2.H * 0.5, lx = cx - P2.W * 0.24, ly = cy - P2.H * 0.36;
    const lit = (x, y, k) => inside(P2, lx + (x - lx) / k, ly + (y - ly) / k);
    g.clear();
    g.shade(-half, yb - P2.H - 1, half, yb, (x, y, o) => {
      if (!inside(P2, x, y)) return 0;
      o.t = 1;
      o.a = 0.92;
      let i = lit(x, y, 0.42) ? 5 : lit(x, y, 0.7) ? 4 : 3;
      const v = (yb - y) / P2.H;
      if (v < 0.3 && inside(P2, x, y + 1.4)) i = !inside(P2, x, y + 2.4) ? 5 : v < 0.2 ? 4 : i;
      if (!inside(P2, x + 2, y + 2.4)) i = 2, o.a = 1;
      const ang = Math.atan2(y - cy, (x - cx) * (P2.H / P2.W));
      if (!inside(P2, x - 1.6, y - 1.6) && inside(P2, x - 0.7, y - 0.7) && ang > -2.75 && ang < -1.55) i = ang > -2.45 && ang < -1.8 ? 6 : 5, o.a = 1;
      if (i === 2 && inside(P2, x + 1, y + 1.2) && !inside(P2, x + 2, y + 2.4) && ang > 0.3 && ang < 1.5) i = 4;
      return C[i];
    });
    const hx = Math.round(cx - P2.W * 0.27), hy = Math.round(cy - P2.H * 0.14);
    if (inside(P2, hx - 1, hy) && inside(P2, hx + 1, hy + 1)) g.set(hx, hy, C[6]), g.set(hx, hy + 1, C[5]);
  }
  function face(g, C, P2, t) {
    const yb = P2.by - 1, ev = 0.47, ey = Math.round(yb - P2.H * ev), ex = Math.max(3, Math.round(P2.W * 0.16)), xc = Math.round(P2.lean * ev * P2.H);
    const air = P2.q >= 0, shut = P2.age < 0.16 && !air, blink = t > 0.22 && t < 0.29;
    const wind = t >= T_SQ && t < T_LIFT ? seg(t, T_SQ, T_UP) : 0, look2 = air ? P2.q < 0.45 ? -1 : P2.q > 0.7 ? 1 : 0 : 0;
    const eh = clamp(Math.round(4 * (1 + P2.s * 0.8) - wind * 2 + (air && P2.q < 0.6 ? 1 : 0)), 1, 5);
    for (const side of [-1, 1]) {
      const x = xc + side * ex - (side > 0 ? 1 : 0);
      if (shut) {
        const a = side < 0 ? 0 : 1, b = 1 - a;
        g.set(x + a, ey - 1, C[0]);
        g.set(x + b, ey, C[0]);
        g.set(x + a, ey + 1, C[0]);
        continue;
      }
      if (blink) {
        g.set(x, ey + 1, C[0]);
        g.set(x + 1, ey + 1, C[0]);
        continue;
      }
      const top = ey + 2 - eh + look2;
      for (let k = 0; k < eh; k++) g.set(x, top + k, C[0]), g.set(x + 1, top + k, C[0]);
      g.set(x + (look2 > 0 ? 1 : 0), top + (look2 > 0 ? 1 : 0), C[6]);
      if (eh >= 4) g.set(x + 1, top + eh - 1, C[2]);
    }
    const my = Math.round(yb - P2.H * 0.31);
    if (air && P2.q < 0.75) g.set(xc, my, C[0]), g.set(xc - 1, my, C[0]), g.set(xc, my + 1, C[1]), g.set(xc - 1, my + 1, C[1]);
    else if (!shut) g.set(xc, my, C[1]), g.set(xc - 1, my, C[1]);
  }
  var POP3 = 0.4;
  function bubbleIn(g, C, P2, t) {
    if (t > POP3) return;
    const v = lerp(0.18, 0.86, ease.inQuad(t / POP3)), hw = halfW(v, P2), x = P2.lean * v * P2.H - hw * lerp(0.35, 0.05, t / POP3), y = P2.by - 1 - v * P2.H;
    g.set(x, y, C[6]);
    g.set(x + 1, y, C[5]);
    g.set(x, y + 1, C[5]);
    g.set(x + 1, y + 1, C[4]);
  }
  function droplet(i, o, age) {
    const r = rng(o.seed, i, 7), a = -Math.PI / 2 + r.range(-1.2, 1.2), sp = r.range(60, 118), size = r.chance(0.35) ? 1 : r.chance(0.7) ? 2 : 3;
    const fa = a + Math.PI / 2, x0 = Math.sin(fa) * 21, y0 = -1 - Math.cos(fa) * 12.5;
    const f = toss(x0, y0, Math.cos(a) * sp * 0.75, Math.sin(a) * sp, age, G3, -1);
    f.size = size;
    if (f.landed) {
      const home = Math.sign(f.lx || 1) * (W0 / 2 - 2), dur = Math.min(0.55, 0.22 + Math.abs(f.lx - home) / 60), u = seg(age - f.at - 0.14, 0, dur);
      f.x = lerp(f.lx, home, ease.inOutSine(u));
      f.k = 1 - u;
      f.gone = u >= 1;
      f.splat = clamp(1 - (age - f.at) / 0.14);
    }
    return f;
  }
  function puddleR(t, P2) {
    if (P2.q >= 0) return (W0 / Math.sqrt(1.36) / 2 + 3) * (1 - 0.22 * P2.q);
    return P2.W / 2 + 3 + 9 * Math.exp(-P2.age * 5) * (1 - Math.exp(-P2.age * 40)) * (t >= T_LAND || t < T_SQ ? 1 : 0);
  }
  function draw3(p, time, o) {
    const t = shift(time, D2, o.seed), C = fit(o.palette, 7), P2 = pose(t, o.hop), yb = P2.by - 1, age = P2.age;
    const g = GRID2;
    body(g, C, P2);
    face(g, C, P2, t);
    bubbleIn(g, C, P2, t);
    g.outline((x, y, nx, ny) => ny < 0 && nx <= 0 && y < yb - P2.H * 0.5 ? C[1] : C[0]);
    g.draw(p);
    if (t >= POP3 && t < POP3 + 0.16) {
      const k = (t - POP3) / 0.16, x = P2.lean * P2.H - halfW(0.86, P2) * 0.05, y = yb - P2.H - 0.5;
      for (let a = 0; a < TAU; a += 0.6) p.dot(x + Math.cos(a) * (1 + k * 3), y + Math.sin(a) * (1 + k * 3) * 0.7, C[6], 1.2 - k);
      for (const s of [-1, 1]) p.dot(x + s * (1 + k * 4), y - 1 - k * 6 + k * k * 4, C[5], 1.3 - k);
      p.glow(x, y, 6, C[5], 0.4 * (1 - k));
    }
    for (let i = 0; i < NDROP; i++) {
      const f = droplet(i, o, age);
      if (f.landed || inside(P2, f.x, f.y)) continue;
      const sv = Math.hypot(f.vx, f.vy) || 1, ux = f.vx / sv, uy = f.vy / sv, L = Math.min(2.5, sv / 50);
      p.line(f.x - ux * L, f.y - uy * L, f.x, f.y, C[3]);
      if (f.size >= 2) p.px(f.x - 1, f.y, C[4]), p.px(f.x - 1, f.y + 1, C[3]), p.px(f.x, f.y + 1, C[2]);
      if (f.size >= 3) p.px(f.x + 1, f.y, C[3]), p.px(f.x - 1, f.y - 1, C[4]), p.px(f.x, f.y - 1, C[5]);
      p.px(f.x, f.y, f.size >= 2 ? C[6] : C[5]);
      p.glow(f.x, f.y, 5 + f.size, C[4], 0.32);
    }
    cycle(t, D2, 7, o.seed * 13 + 1, (r) => r.range(1.2, 1.8), (ag, L, r, i) => {
      const k = ag / L, x = r.range(-24, 24) + Math.sin(ag * 2.1 + i * 1.7) * 3, y = -2 - r.range(9, 17) * ag - 5 * ag * ag;
      const a = Math.min(1, k * 4) * Math.min(1, (1 - k) * 2.5), tw = 0.6 + 0.4 * Math.sin(ag * 7 + i * 2.3), big = r.chance(0.35);
      p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      if (big) p.dot(x + 1, y, C[5], a), p.dot(x, y + 1, C[4], a), p.dot(x + 1, y + 1, C[4], a * 0.6);
      p.glow(x, y, big ? 9 : 6, C[5], (big ? 0.45 : 0.32) * a * tw);
    });
    for (const [t0, dx] of DRIPS) {
      const a2 = wrap(t - t0, D2);
      if (a2 > 0.6) continue;
      const P0 = pose(t0, o.hop), f = toss(dx, P0.by - 0.5, 0, 12, a2, G3, -1);
      if (!f.landed) p.px(dx, f.y, C[5]), p.px(dx, f.y - 1, C[4]), p.glow(dx, f.y, 4, C[4], 0.3);
      else if (a2 - f.at < 0.14) {
        const k = (a2 - f.at) / 0.14;
        for (const s2 of [-1, 1]) p.dot(dx + s2 * (1 + k * 3), -2 - k * 3 + k * k * 3, C[5], 1.2 - k);
      }
    }
    if (P2.q > 0.4 && P2.q < 0.64) {
      const k = Math.sin(Math.PI * seg(P2.q, 0.4, 0.64));
      sparkle(p, P2.lean * 0.8 * P2.H - P2.W * 0.21, yb - P2.H * 0.8, 1 + 2.5 * k, C[6], C[5], 0.5 * k);
    }
    const cx = P2.lean * P2.H * 0.4, cy = yb - P2.H * 0.45, near = clamp(1 + P2.by / (o.hop * 1.1));
    const R5 = puddleR(t, P2), br = 0.9 + 0.1 * Math.sin(t / D2 * TAU * 2);
    p.glow(cx * 0.5, -14, 64, C[3], 0.3 * br);
    p.glow(cx, cy, 30 + P2.W * 0.3, C[4], 0.2);
    p.glow(cx, cy + 3, 14, C[5], 0.16);
    p.glow(0, -2, R5 * 1.3 + 6, C[4], 0.12 + 0.08 * near);
    if (t >= T_LAND || t < T_SQ) p.glow(0, -3, 40, C[5], 0.42 * Math.exp(-age * 9));
  }
  var DRIPS = [[1.02, -4], [1.18, 3]];
  function drawBack3(p, time, o) {
    const t = shift(time, D2, o.seed), C = fit(o.palette, 7), P2 = pose(t, o.hop), age = P2.age;
    const R5 = puddleR(t, P2), hp = Math.min(2.4, 0.9 + R5 * 0.06);
    for (let x = Math.floor(-R5); x <= Math.ceil(R5); x++) {
      const d = Math.abs(x + 0.5) / R5;
      if (d > 1) continue;
      const top = -1 - Math.round(Math.sqrt(1 - d * d) * hp);
      for (let y = top; y <= 0; y++) {
        let c = y === top ? C[5] : y === 0 ? C[2] : C[4];
        if (d > 0.88) c = y === top ? C[4] : C[3];
        if (y === top && d < 0.88) {
          const n = lnoise(t, D2, 7, x * 0.18, 3) + lnoise(t, D2, 4, x * 0.07, 4) * 0.6;
          if (n > 0.55) c = C[6];
        } else if (y === top + 1 && d < 0.8 && lnoise(t, D2, 3, x * 0.12, 5) > 0.3) c = C[5];
        p.px(x, y, c);
      }
      if (d > 0.96) p.px(x, top - 1, C[1]);
    }
    cycle(t, D2, 4, o.seed * 17 + 3, (r) => r.range(0.45, 0.75), (ag, L, r) => {
      const x = r.range(-0.85, 0.85) * R5, k = ag / L, rb = r.range(1.4, 2.6) * (0.3 + 0.7 * ease.outCubic(Math.min(1, k * 1.25)));
      if (Math.abs(x) < P2.W / 2 + 1 && P2.q < 0) return;
      const sy = -1 - Math.round(Math.sqrt(Math.max(0, 1 - (x / R5) ** 2)) * hp);
      if (k < 0.85) {
        for (let y = Math.floor(sy - rb); y <= sy; y++)
          for (let xx = Math.floor(x - rb - 1); xx <= Math.ceil(x + rb + 1); xx++) {
            const dx = xx + 0.5 - x, dy = y + 0.5 - sy, dd = Math.hypot(dx, dy);
            if (dd > rb + 0.5) continue;
            if (dd > rb - 0.7) p.px(xx, y, dx < 0 && dy < -rb * 0.3 ? C[6] : C[4]);
            else p.blend(xx, y, C[5], 0.3);
          }
        p.glow(x, sy - rb * 0.5, rb * 2 + 3, C[5], 0.2);
      } else {
        const q = (k - 0.85) / 0.15;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0.6, -0.7], [-0.6, -0.7], [0, -1]]) p.dot(x + dx * (2 + 3 * q), sy + dy * (2 + 3 * q), C[6], 1.2 - q);
      }
    });
    for (let i = 0; i < NDROP; i++) {
      const f = droplet(i, o, age);
      if (!f.landed || f.gone) continue;
      const x = Math.round(f.x), w = f.size + (f.splat > 0 ? 1 : 0);
      for (let j = 0; j < w; j++) p.px(x - (w >> 1) + j, -1, j === 0 ? C[5] : C[4]);
      if (f.size >= 2 && f.splat <= 0) p.px(x, -2, C[5]), p.px(x - 1, -2, C[4]);
      p.px(x, 0, C[3]);
      const dir = Math.sign(f.lx - f.x);
      for (let j = 1; j < Math.min(8, Math.abs(f.lx - f.x)); j++) p.dot(x + dir * j, 0, C[2], 0.7 - j * 0.08);
      p.glow(x, -1, 5, C[4], 0.25 * f.k + 0.1);
    }
    if (t >= T_LIFT && t < SNAP2) {
      const bot = P2.by - 1, u = (t - T_LIFT) / (SNAP2 - T_LIFT);
      for (let y = Math.floor(bot); y < 0; y++) {
        const m = Math.sin((y - bot) / -bot * Math.PI);
        p.px(-1, y, C[4]);
        if (m * u < 0.45) p.px(0, y, C[3]);
      }
    } else if (t >= SNAP2 && t < SNAP2 + 0.3) {
      const a2 = t - SNAP2, ys = pose(SNAP2, o.hop).by - 1, f = toss(-1, ys * 0.45, 0, 0, a2, G3 * 1.3, -2);
      if (!f.landed) p.px(-1, f.y, C[5]), p.px(-1, f.y - 1, C[3]);
      const nub = 3 * (1 - a2 / 0.12);
      for (let j = 0; j < nub; j++) p.px(-1, P2.by + j, j === 0 ? C[3] : C[4]);
    }
  }

  // vendor/pixelfx/src/fx/critters/wisp.js
  var wisp_exports = {};
  __export(wisp_exports, {
    draw: () => draw4,
    drawBack: () => drawBack4,
    meta: () => meta24
  });
  var meta24 = {
    name: "Wisp",
    desc: "A will-o'-the-wisp loops a figure-eight over the floor: a little soul-flame with a face, its flame tail licking up and streaming behind, shedding puffs and sparks.",
    tags: ["critter", "wisp", "spirit", "flame", "magic", "flying", "loop"],
    size: [128, 104],
    origin: [64, 96],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#0a1f2e", "#0f3d52", "#14707e", "#1fa8a8", "#4fe0c8", "#a8fff0", "#ffffff"], hover: 36, seed: 1 }
  };
  var D3 = meta24.duration;
  var SWARM = new Swarm();
  function at(t, hover) {
    const a = t / D3 * TAU;
    return { x: 34 * Math.sin(a), y: -hover - 10 * Math.sin(2 * a), vx: 34 * TAU / D3 * Math.cos(a), vy: -20 * TAU / D3 * Math.cos(2 * a) };
  }
  function draw4(p, time, o) {
    const t = shift(time, D3, o.seed), C = fit(o.palette, 7), S = at(t, o.hover);
    const heat2 = [C[6], C[6], C[5], C[5], C[4], C[4], C[3], C[3], C[3]];
    const lean = clamp(-S.vx / 80, -0.9, 0.9), stretch = clamp(S.vy / 120, -0.3, 0.4), X = S.x, Y = S.y;
    cycle(t, D3, 30, o.seed * 7 + 1, (r) => r.range(0.3, 0.6), (age, L, r) => {
      const S0 = at(wrap(t - age, D3), o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y - r.range(0, 4), r.range(-8, 8), -r.range(6, 16), age, -40, 2.5);
      firePuff(p, x, y, 1 - age / L, r.range(1.2, 2.6), r.next() * 100, heat2);
    });
    const tails = [[-3.5, 13, 2.5, 3], [3.5, 14, 2.5, 7], [0, 20, 3.2, 11]];
    for (let li = 0; li < 4; li++)
      for (const [dx, h, w, n] of tails) {
        const hh = (h + 0.25 * h * lnoise(t, D3, 9, n, 5)) * (1 + stretch);
        tongue(p, X + dx, Y - 2, hh, w, lnoise(t, D3, 6, n, 40) * 1.5 + lean * hh * 0.9, t, D3, n, heat2, li);
      }
    const R5 = 7.5;
    p.shade(X - R5 - 2, Y - R5 - 2, X + R5 + 2, Y + R5 + 2, (x, y, out) => {
      const dx = x - X, dy = y - Y, ang = Math.atan2(dy, dx), rr = R5 + 0.7 * lnoise(t, D3, 16, ang * 1.6 + 10, 3) + (dy > 0 ? -0.6 : 0);
      const d = Math.hypot(dx, dy) / rr;
      if (d > 1) return 0;
      return d < 0.42 ? C[6] : d < 0.68 ? C[5] : d < 0.88 ? C[4] : C[3];
    });
    const look2 = Math.round(clamp(S.vx / 60, -1, 1)), blink = wrap(t, D3) > 2.2 && wrap(t, D3) < 2.28;
    for (const s of [-1, 1]) {
      const ex = Math.round(X) + s * 2 - (s > 0 ? 0 : 1) + look2, ey = Math.round(Y) - 1;
      if (blink) p.px(ex, ey + 1, C[1]), p.px(ex + 1, ey + 1, C[1]);
      else {
        for (let k = 0; k < 3; k++) p.px(ex, ey + k, C[1]), p.px(ex + 1, ey + k, C[1]);
        p.px(ex + (look2 > 0 ? 1 : 0), ey, C[6]);
      }
    }
    p.px(Math.round(X) + look2, Math.round(Y) + 3, C[2]);
    p.px(Math.round(X) - 1 + look2, Math.round(Y) + 3, C[2]);
    const sw = SWARM.begin(t);
    sw.ps.sparks = [C[6], C[5], C[4], C[3]];
    cycle(t, D3, 26, o.seed * 7 + 2, (r) => r.range(0.8, 1.6), (age, L, r) => {
      const S0 = at(wrap(t - age, D3), o.hover), s = r.next() * 100, [x, y] = fly(S0.x + r.range(-5, 5), S0.y - r.range(4, 12), r.range(-20, 20), -r.range(20, 45), age, -15, 1.6);
      sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 3 * Math.min(1, age), y, 0, 0, age, L, C[4], r.chance(0.3) ? 2 : 1, 0, s);
    });
    sw.draw(p);
    const fl = 0.85 + 0.15 * lnoise(t, D3, 22, 0, 9);
    p.glow(X + lean * 3, Y - 6, 46 * fl, C[4], 0.38);
    p.glow(X, Y - 1, 13, C[5], 0.35 * fl);
  }
  function drawBack4(p, time, o) {
    const t = shift(time, D3, o.seed), C = fit(o.palette, 7), S = at(t, o.hover), near = clamp(1 - (-S.y - 24) / 30);
    shadow(p, S.x, 0, 7, 1.2, C[0], 0.4);
    for (let x = -24; x <= 24; x += 6) p.glow(S.x + x, -1, 16, C[4], (0.08 + 0.1 * near) * (1 - Math.abs(x) / 32));
  }

  // vendor/pixelfx/src/fx/critters/butterfly.js
  var butterfly_exports = {};
  __export(butterfly_exports, {
    draw: () => draw5,
    meta: () => meta25
  });
  var meta25 = {
    name: "Butterfly",
    desc: "An iridescent butterfly wanders a loop in bursts of quick wingbeats and open-winged glides, its veined, spotted wings shedding a twinkling trail of glowing dust.",
    tags: ["critter", "butterfly", "insect", "flying", "magic", "glow", "loop"],
    size: [128, 88],
    origin: [64, 44],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0b0f24", "#16224f", "#1f3f8a", "#2f74c8", "#4fb4f0", "#a0e6ff", "#ffffff"],
      spots: ["#3a1a08", "#c8641a", "#ffb43c", "#fff0b0"],
      seed: 1
    }
  };
  var D4 = meta25.duration;
  var GRID3 = new Grid(-22, -20, 44, 40);
  var FORE = [[0, -1], [3, -6], [8, -11], [13, -12.5], [16.5, -10.5], [16.5, -6], [13, -1.5], [7, 1], [2, 1.5]];
  var HIND = [[0, 1], [6, 1.5], [11, 4], [12.5, 8.5], [10.5, 12.5], [6.5, 13.5], [3, 11], [0.5, 6]];
  var BURSTS = [[0, 0.95], [1.5, 2.55]];
  function flapping(t) {
    for (const [a, b] of BURSTS) if (t >= a && t < b) return true;
    return false;
  }
  function fold(t) {
    t = wrap(t, D4);
    for (const [a, b] of BURSTS)
      if (t >= a && t < b) {
        const n = Math.round((b - a) * 6.3), ph = (t - a) / (b - a) * n;
        return 0.14 + 0.86 * (0.5 + 0.5 * Math.cos(ph * TAU));
      }
    return 1;
  }
  function at2(t) {
    t = wrap(t, D4);
    const a = t / D4 * TAU;
    let lift4 = 0;
    for (const [s, e] of BURSTS) lift4 += -3 * Math.sin(Math.PI * clamp((t - s) / (e - s)));
    return { x: 30 * Math.sin(a) + 6 * Math.sin(3 * a), y: 12 * Math.sin(2 * a + 0.4) + lift4, vx: Math.cos(a) };
  }
  var inPoly = (pts, x, y) => {
    let inside2 = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside2 = !inside2;
    }
    return inside2;
  };
  function edgeDist(pts, x, y) {
    let m = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2), px = ax + dx * u - x, py = ay + dy * u - y;
      m = Math.min(m, Math.hypot(px, py));
    }
    return m;
  }
  var FSPOTS = [[13.2, -10.2], [15.2, -8.4], [14.6, -5.6], [11.6, -11.4]];
  function wingColor(C, Sp, hind, u, v) {
    const pts = hind ? HIND : FORE, e = edgeDist(pts, u, v), r = Math.hypot(u, v), ang = Math.atan2(v, u);
    if (e < 1) return C[0];
    if (!hind) {
      if (u + v * -0.45 > 14.2 || r > 12.5 && v < -4) {
        for (const [sx, sy] of FSPOTS) if (Math.hypot(u - sx, v - sy) < 0.9) return C[6];
        return C[0];
      }
    } else {
      if (e < 2 && r > 8) return Math.sin(ang * 10) > 0.5 ? C[5] : C[1];
      const d = Math.hypot(u - 7.6, v - 9.4);
      if (d < 0.7) return C[6];
      if (d < 1.4) return C[0];
      if (d < 2.2) return Sp[2];
    }
    for (const va of hind ? [0.5, 1, 1.45] : [-1.2, -0.75, -0.3]) if (Math.abs(ang - va) * r < 0.45 && r > 3.5) return C[1];
    if (r < 3) return C[2];
    if (r < 6) return C[3];
    if (!hind && e < 2.4 && v < -3) return C[5];
    return C[4];
  }
  function butterfly(g, C, Sp, w, t) {
    g.clear();
    for (const s of [-1, 1])
      for (const hind of [true, false]) {
        const pts = hind ? HIND : FORE;
        g.shade(-20, -15, 20, 16, (x, y) => {
          if (Math.sign(x + 1e-3) !== s) return 0;
          const u = (Math.abs(x) - 1) / w, v = y;
          if (u < 0 || !inPoly(pts, u, v)) return 0;
          let c = wingColor(C, Sp, hind, u, v);
          if (w < 0.5 && c !== C[0]) c = mix(c, C[1], (0.5 - w) * 1.6);
          return c;
        });
      }
    g.ellipse(0, 0.5, 1.6, 2.6, (nx, ny) => nx + ny < -0.4 ? C[3] : C[1]);
    for (let y = 3; y < 10; y++) g.set(-1, y, y < 6 ? C[2] : C[1]), y < 8 && g.set(0, y, C[1]);
    g.set(-1, -3, C[3]);
    g.set(0, -3, C[2]);
    g.set(-1, -4, C[2]);
    g.set(0, -4, C[1]);
    for (const s of [-1, 1]) {
      const tip = [s * 4 - (s > 0 ? 0 : 1), -9.5];
      g.line(s > 0 ? 0 : -1, -5, tip[0], tip[1], C[2]);
      g.set(tip[0], tip[1], C[6]);
    }
    g.outline((x, y, nx, ny) => C[0]);
  }
  function draw5(p, time, o) {
    const t = shift(time, D4, o.seed), C = fit(o.palette, 7), Sp = fit(o.spots, 4), S = at2(t), w = fold(t);
    cycle(t, D4, 56, o.seed * 7 + 1, (r) => r.range(1, 1.8), (age, L, r, i) => {
      const born = wrap(t - age, D4), B2 = at2(born), k = age / L;
      if (!flapping(born) && r.chance(0.45)) return;
      const x = B2.x + r.range(-9, 9) + Math.sin(age * 3 + i) * 1.5, y = B2.y + r.range(-4, 8) + 7 * age + 3 * age * age;
      const tw = 0.5 + 0.5 * Math.sin(age * 11 + i * 2.1), a = Math.min(1, k * 8) * (1 - k);
      p.dot(x, y, tw > 0.7 ? C[6] : r.chance(0.3) ? Sp[2] : C[5], a * 1.2);
      p.glow(x, y, 6, C[4], 0.5 * a * tw);
      if (i % 9 === 0 && tw > 0.85 && k < 0.5) sparkle(p, x, y, 2, C[6], C[5], 0.3 * a);
    });
    const g = GRID3;
    butterfly(g, C, Sp, w, t);
    g.draw(p, 1, S.x, S.y);
    p.glow(S.x, S.y, 38, C[4], 0.16 + 0.14 * w);
    p.glow(S.x, S.y, 12, C[5], 0.12 + 0.1 * w);
  }

  // vendor/pixelfx/src/fx/critters/frog.js
  var frog_exports = {};
  __export(frog_exports, {
    draw: () => draw6,
    drawBack: () => drawBack5,
    meta: () => meta26
  });
  var meta26 = {
    name: "Frog",
    desc: "A frog puffs its throat, blinks, crouches and leaps to snap a buzzing fly out of the air, then lands with a squash and a puff of dust, gulps and settles.",
    tags: ["critter", "frog", "animal", "hop", "ground", "loop"],
    size: [112, 88],
    origin: [56, 80],
    duration: 2.6,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#0a160c", "#173a18", "#256024", "#3a8a2e", "#62b440", "#a8e070", "#e8ffc0"],
      belly: ["#5e5a24", "#bdb45a", "#efe9a8"],
      seed: 1
    }
  };
  var D5 = meta26.duration;
  var GRID4 = new Grid(-22, -40, 44, 44);
  var SWARM2 = new Swarm();
  var T_CROUCH = 0.95;
  var T_UP2 = 1.2;
  var T_LAND2 = 1.62;
  var T_SNAP = 1.4;
  var T_BACK = 1.95;
  var G4 = 1e3;
  var HOP = G4 * (T_LAND2 - T_UP2) ** 2 / 8;
  var EYE = ["#3a2a08", "#c89420", "#ffd860"].map(hex);
  var TONGUE = hex("#e8607a");
  var FLY2 = hex("#141018");
  var WINGS = hex("#c8d0e0");
  var DUST4 = hex("#8a7f92");
  function pose2(t) {
    let by = 0, rot = 0, sq = 0, leg3 = 0, throat = 0, shut = 0;
    const age = wrap(t - T_LAND2, D5);
    for (const [a, b] of [[0.05, 0.45], [0.5, 0.85], [1.75, 1.95]]) if (t > a && t < b) throat = Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.7 * (a > 1 ? 0.6 : 1);
    if (t > 0.88 && t < 0.95) shut = 1;
    if (t >= T_CROUCH && t < T_UP2) {
      const u = ease.inOutSine(seg(t, T_CROUCH, T_UP2));
      sq = -0.18 * u;
      rot = -0.12 * u;
    } else if (t >= T_UP2 && t < T_LAND2) {
      const q = (t - T_UP2) / (T_LAND2 - T_UP2);
      by = -HOP * 4 * q * (1 - q);
      rot = lerp(0.42, -0.25, q);
      sq = lerp(0.18, 0.02, Math.min(1, q * 2));
      leg3 = q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
    } else {
      sq = -0.24 * spring(age, 2.4, 6.5);
      rot = -0.08 * Math.exp(-age * 6);
    }
    return { by, rot, sq, leg: leg3, throat, shut, air: t >= T_UP2 && t < T_LAND2 };
  }
  function fly2(t) {
    if (t > T_SNAP && t < T_BACK) return null;
    const a = t / D5 * TAU * 3, home = [16 + 6 * Math.sin(a), -40 + 3 * Math.sin(2 * a)];
    const inn = wrap(t - T_BACK, D5);
    if (inn < 0.45) {
      const u = ease.outCubic(inn / 0.45);
      return [lerp(-52, home[0], u), lerp(-46, home[1], u) + Math.sin(inn * 30) * 1.5];
    }
    return home;
  }
  function frog(g, C, Bl, Pz, t) {
    g.clear();
    const cs = Math.cos(Pz.rot), sn = Math.sin(Pz.rot), sx = 1 + Pz.sq * -0.6, sy = 1 + Pz.sq;
    const local = (x, y) => {
      const dx = x, dy = y + 7;
      return [(dx * cs + dy * sn) / sx, (-dx * sn + dy * cs) / sy - 7];
    };
    const inBody = (x, y) => ((x + 1) / 10.5) ** 2 + ((y + 7) / 6) ** 2 <= 1 || ((x - 6) / 6.2) ** 2 + ((y + 8.6) / 4.8) ** 2 <= 1;
    const inEye = (x, y) => (x - 5.5) ** 2 + (y + 13.2) ** 2 <= 3.2 ** 2;
    const lit = (x, y, k) => inBody(-4 + (x + 4) / k, -13 + (y + 13) / k);
    g.shade(-15, -22, 15, 1, (x, y) => {
      const [u, v] = local(x, y);
      if (!inBody(u, v) && !inEye(u, v)) return 0;
      if (inEye(u, v)) {
        const d = Math.hypot(u - 5.5, v - 13.2 * -1);
        if (Pz.shut) return v < -13.2 ? C[4] : C[3];
        if (Math.abs(v + 13) < 0.7 && Math.abs(u - 6) < 1.8) return C[0];
        if (u < 4.7 && v < -14) return EYE[2];
        return d < 2.4 ? EYE[1] : EYE[0];
      }
      if (v > -5 && u > -6) return v > -3 ? Bl[1] : Bl[2];
      for (const [px, py, r] of [[-5, -10, 1.6], [0, -11.5, 1.3], [-8, -7, 1.2], [3, -12.5, 0.9]]) if (Math.hypot(u - px, v - py) < r) return C[2];
      if (!inBody(u + 2, v + 2.4)) return C[2];
      return lit(u, v, 0.5) ? C[5] : lit(u, v, 0.8) ? C[4] : C[3];
    });
    const legs2 = [];
    if (Pz.leg < 0.5) {
      g.ellipse(-7.5, -4.5 + (1 - sy) * 3, 5, 3.6, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.35 ? C[4] : ny > 0.4 ? C[2] : C[3]);
      legs2.push([[-4, -1.5], [-9, -1], [-3, -0.5], [4, -0.5]]);
    } else {
      const ex = -8 - 10 * Pz.leg, ey = 4 + 6 * Pz.leg;
      legs2.push([[-6, -5], [-10, 0], [ex, ey], [ex - 5, ey + 2]]);
    }
    for (const L of legs2) {
      g.tube(L, (u) => lerp(2, 0.7, u), (u, v) => v > 0.55 ? C[2] : u > 0.66 ? C[3] : C[4]);
      const [fx, fy] = L[L.length - 1], [px, py] = L[L.length - 2], dx = fx - px, dy = fy - py, l = Math.hypot(dx, dy) || 1;
      for (const k of [-1, 0, 1]) g.line(fx, fy, fx + dx / l * 2 - dy / l * k * 1.6, fy + dy / l * 2 + dx / l * k * 1.6, C[3]);
    }
    if (!Pz.shut) {
      const [gx, gy] = [4.6, -14.4], X = gx * cs - (gy + 7) * sn * 1, Y = gx * sn + (gy + 7) * cs - 7;
      g.set(X, Y, C[6]);
    }
    for (let u = 3; u <= 11; u++) {
      const v = -7.8 + (u - 3) * 0.05, X = u * sx * cs - (v + 7) * sy * sn, Y = u * sx * sn + (v + 7) * sy * cs - 7;
      g.set(X, Y, C[1]);
    }
    const fl = Pz.air ? [[7, -4], [9, -1]] : [[7, -4], [8, -0.5]];
    g.line(fl[0][0], fl[0][1], fl[1][0], fl[1][1], C[3]);
    g.set(fl[1][0] + 1, fl[1][1], C[3]);
    g.set(fl[1][0] - 1, fl[1][1], C[3]);
    if (Pz.throat > 0.05) {
      const r = 0.8 + 2.8 * Pz.throat, cx = 7, cy = -5.2 + r * 0.25;
      g.ellipse(cx, cy, r * 1.1, r, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.55 ? Bl[2] : ny > 0.5 ? Bl[1] : mix(Bl[2], C[5], 0.4), 0.9);
      g.set(cx - r * 0.4, cy - r * 0.45, C[6]);
    }
    g.outline(C[0]);
  }
  function draw6(p, time, o) {
    const t = shift(time, D5, o.seed), C = fit(o.palette, 7), Bl = fit(o.belly, 3), Pz = pose2(t);
    const g = GRID4;
    frog(g, C, Bl, Pz, t);
    g.draw(p, 1, 0, Math.round(Pz.by));
    const ts = (t - T_SNAP + 0.06) / 0.14;
    if (ts > 0 && ts < 1) {
      const f2 = fly2(T_SNAP - 1e-3), e = Math.sin(Math.PI * ts), mx = 11, my = Pz.by - 8;
      const x1 = lerp(mx, f2[0], e), y1 = lerp(my, f2[1], e);
      p.line(mx, my, x1, y1, TONGUE);
      p.line(mx, my + 1, x1, y1 + 1, mix(TONGUE, C[0], 0.4));
      p.circle(x1, y1, 1.4, TONGUE);
    }
    const f = fly2(t);
    if (f) {
      const flap = Math.sin(t * 90) > 0;
      p.px(f[0], f[1], FLY2);
      p.px(f[0] + 1, f[1], FLY2);
      p.dot(f[0], f[1] - (flap ? 1 : 0), WINGS, 0.8);
      p.dot(f[0] + 1, f[1] - (flap ? 0 : 1), WINGS, 0.8);
      p.glow(f[0], f[1], 3, WINGS, 0.15);
    }
    const sw = SWARM2.begin(t);
    for (const [t0, n, pow] of [[T_UP2, 7, 0.6], [T_LAND2, 18, 1]]) {
      const age = wrap(t - t0, D5);
      for (let i = 0; i < n; i++) {
        const r = rng(o.seed, i, t0 * 100), L = r.range(0.6, 1.1) * pow;
        if (age > L) continue;
        const s = r.sign(), v = r.range(24, 70) * pow, x = s * (7 + v / 3.5 * (1 - Math.exp(-age * 3.5))), y = -1.5 - r.range(1, 5) * age;
        sw.add(P.SMOKE, x, y, 0, 0, age, L, DUST4, r.range(2.2, 4.2) * (0.65 + 0.35 * pow), 2);
      }
      if (pow === 1)
        for (let i = 0; i < 8; i++) {
          const r = rng(o.seed, i, 909), b = toss(r.range(-8, 8), -1, r.range(-40, 40), -r.range(30, 70), age, 700, -0.5);
          if (age < 0.7) p.dot(b.x, b.y, i % 2 ? hex("#6a6074") : hex("#9a90a4"), b.landed ? 1.4 - age * 2 : 1);
        }
    }
    sw.draw(p);
  }
  function drawBack5(p, time, o) {
    const t = shift(time, D5, o.seed), C = fit(o.palette, 7), Pz = pose2(t), hgt = clamp(-Pz.by / HOP);
    shadow(p, 0, -0.2, 13 * (1 - 0.35 * hgt), 1.6, C[0], 0.6 - 0.3 * hgt);
  }

  // vendor/pixelfx/src/fx/critters/jellyfish.js
  var jellyfish_exports = {};
  __export(jellyfish_exports, {
    draw: () => draw7,
    meta: () => meta27
  });
  var meta27 = {
    name: "Jellyfish",
    desc: "A see-through jellyfish pulses: its bell squeezes to shove it up and relaxes as it sinks, frilled arms and long tentacles trailing, a glow inside, bubbles drifting by.",
    tags: ["critter", "jellyfish", "sea", "underwater", "glow", "swim", "loop"],
    size: [96, 120],
    origin: [48, 38],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#140b2b", "#2a1650", "#4b2386", "#7a3cb8", "#b066e0", "#e09cf5", "#ffd6ff", "#ffffff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D6 = meta27.duration;
  var BEAT = D6 / 2;
  var GRID5 = new Grid(-22, -28, 44, 36);
  var W02 = 32;
  var H02 = 18;
  function squeeze(u) {
    if (u < 0.16) return ease.outCubic(u / 0.16);
    if (u < 0.22) return 1;
    if (u < 0.72) return lerp(1, -0.14, ease.inOutSine((u - 0.22) / 0.5));
    return lerp(-0.14, 0, ease.inOutSine((u - 0.72) / 0.28));
  }
  function lift(u) {
    return u < 0.42 ? -6 * ease.outCubic(seg(u, 0.04, 0.42)) : -6 + 6 * ease.inOutSine((u - 0.42) / 0.58);
  }
  function bell(t) {
    t = wrap(t, D6);
    const u = t % BEAT / BEAT, c = squeeze(u);
    return { x: 2 * Math.sin(t / D6 * TAU), y: lift(u), c, W: W02 * (1 - 0.3 * c), H: H02 * (1 + 0.24 * c) };
  }
  function halfW2(h, B2) {
    if (h > B2.H) return -1;
    let hw = B2.W / 2 * Math.sqrt(Math.max(0, 1 - (Math.max(0, h) / B2.H) ** 2));
    if (h < B2.H * 0.3) hw -= B2.c * 2.4 * (1 - h / (B2.H * 0.3));
    return hw;
  }
  var scallop = (dx, B2) => 1.1 * Math.max(0, Math.sin(dx / (B2.W / 2) * Math.PI * 4 + Math.PI / 2));
  function drawBell(p, C, G5, B2, t) {
    const g = GRID5.clear(), bx = Math.round(B2.x), by = Math.round(B2.y);
    const inside2 = (x, y) => {
      const dx = x - B2.x, h = B2.y - y;
      if (h < -scallop(dx, B2)) return false;
      const hw = halfW2(Math.max(0, h), B2);
      return hw >= 0 && Math.abs(dx) <= hw;
    };
    g.shade(-20, -26, 20, 3, (x, y, o) => {
      const X = x + bx, Y = y + by;
      if (!inside2(X, Y)) return 0;
      o.t = 1;
      return C[3];
    });
    g.depths(4);
    const iw = B2.W * 0.36, ih = B2.H * 0.66, lx = B2.x - B2.W * 0.22, ly = B2.y - B2.H * 0.78;
    g.recolor((x, y, c, a, tag) => {
      if (tag !== 1) return c;
      const X = x + bx + 0.5, Y = y + by + 0.5, d = g.depth(x, y), dx = X - B2.x, h = B2.y - Y, v = h / B2.H;
      const i = g.idx(x, y);
      let col = C[3], al = 0.26 + 0.2 * clamp(v);
      const ie = (dx / iw) ** 2 + (Math.max(0, h) / ih) ** 2;
      if (ie > 0.8 && ie < 1.12 && h > 0.5) col = C[4], al = 0.55;
      if (h < 1) col = C[5], al = 0.85;
      if (d === 2) col = v > 0.5 && dx < 0 ? C[5] : C[4], al = 0.75;
      if (d === 1) col = dx < 0 && v > 0.25 ? C[6] : C[5], al = 0.92;
      const gx = X - lx, gy = Y - ly;
      if (d === 2 && dx < -1 && v > 0.45 && gx * gx + gy * gy < 26) col = C[7], al = 1;
      g.a[i] = al;
      return col;
    });
    for (const s of [-0.62, 0.62]) {
      for (let h = 2; h < B2.H - 2; h++) {
        const hw = halfW2(h, B2), x = B2.x + s * hw * 0.9, y = B2.y - h;
        if (g.depth(x - bx, y - by) >= 3) g.set(x - bx, y - by, C[4], 0.5);
      }
    }
    const pulse = 0.5 + 0.5 * B2.c, cy = B2.y - B2.H * 0.42, rx = B2.W * 0.2, ry = B2.H * 0.2;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(B2.x - rx); x <= B2.x + rx; x++) {
        const d = ((x + 0.5 - B2.x) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d > 1 || g.depth(x - bx, y - by) < 2) continue;
        g.set(x - bx, y - by, d < 0.3 ? C[6] : d < 0.65 ? C[5] : C[4], d < 0.3 ? 0.9 : 0.6);
      }
    g.outline((x, y, nx, ny) => ny > 0 ? 0 : C[1], 0.9);
    g.draw(p, 1, bx, by);
    p.glow(B2.x, B2.y - B2.H * 0.45, 30 + 6 * B2.c, C[4], 0.22 + 0.12 * pulse);
    p.glow(B2.x, B2.y - B2.H * 0.45, 11, C[6], 0.14 + 0.16 * pulse);
    for (const s of [-1, 1])
      for (const q of [0.14, 0.42, 0.78]) {
        const x = B2.x + s * halfW2(0.5, B2) * q, y = B2.y + 1, tw = 0.6 + 0.4 * Math.sin(t / D6 * TAU * 3 + q * 9 + s);
        p.px(x, y, tw > 0.85 ? G5[3] : G5[2]);
        p.glow(x, y, 4, G5[2], 0.4 * tw);
      }
  }
  function strand(t, off, len2, step, lag, sway, ph, pull) {
    const pts = [], B1 = bell(t), o1 = off(B1);
    for (let s = 0; s <= len2; s += step) {
      const B2 = bell(t - s * lag), relax = 1 - clamp(B2.c), ox = lerp(o1[0], off(B2)[0], 0.4);
      const w = (0.3 + s * sway) * (0.55 + 0.65 * relax) * Math.sin(t / D6 * TAU * 2 - s * 0.11 + ph);
      pts.push([B2.x + ox + w + ox * s * (9e-3 * relax - 5e-3 * pull * B2.c), B2.y + o1[1] + s * (0.88 + 0.05 * B2.c)]);
    }
    return pts;
  }
  function drawTentacle(p, C, G5, pts, back, t, i) {
    const n = pts.length;
    for (let k = 1; k < n; k++) {
      const u = k / (n - 1), [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
      const c = back ? u < 0.3 ? C[3] : u < 0.7 ? C[2] : C[1] : u < 0.2 ? C[5] : u < 0.45 ? C[4] : u < 0.78 ? C[3] : C[2];
      p.line(x0, y0, x1, y1, c);
    }
    if (back) return;
    for (let k = 3; k < n; k += 4) {
      const tw = Math.sin(t / D6 * TAU * 2 - k * 0.5 + i * 1.7);
      if (tw < 0.3) continue;
      const [x, y] = pts[k];
      p.px(x, y, tw > 0.8 ? G5[3] : G5[2]);
      p.glow(x, y, 3.5, G5[2], 0.35 * tw);
    }
  }
  var ARMS = new Grid(-40, -40, 80, 100);
  function drawArms(p, C, list, back) {
    const g = ARMS.clear(), a = back ? 0.6 : 0.88;
    for (const arm of list) {
      if (arm.back !== back) continue;
      const pts = arm.pts, n = pts.length;
      let lastRow = -1e9;
      for (let k = 1; k < n; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], m = Math.max(1, Math.ceil(Math.abs(y1 - y0) * 2));
        for (let j = 0; j < m; j++) {
          const q = j / m, x = lerp(x0, x1, q), y = lerp(y0, y1, q), u = (k - 1 + q) / (n - 1), wd = lerp(2.2, 0.6, u);
          for (let i = -Math.ceil(wd); i <= Math.ceil(wd); i++) {
            if (Math.abs(i) > wd + 0.2) continue;
            g.set(x + i, y, i < 0 ? C[back ? 4 : 6] : i > 0 ? C[back ? 2 : 4] : C[back ? 3 : 5], a);
          }
          const row = Math.floor(y);
          if (row !== lastRow && row % 3 === 0 && u < 0.85) g.set(x + (row / 3 % 2 ? -wd - 1.2 : wd + 1.2), y, C[back ? 4 : 6], a);
          lastRow = row;
        }
      }
    }
    g.draw(p);
  }
  function draw7(p, time, o) {
    const t = shift(time, D6, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4), B2 = bell(t);
    cycle(t, D6, 16, o.seed * 5 + 1, D6, (age, L, r) => {
      const x = r.range(-42, 42) + Math.sin(age * 0.8 + r.next() * 6) * 3, y = r.range(-34, 66) + age * r.range(1, 4);
      const tw = Math.sin(age * 2.2 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.35 + 0.35 * tw);
      p.dot(x, y, tw > 0.8 ? G5[2] : C[3], a);
    });
    const tents = [], arms = [];
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 4), q = -0.88 + 1.76 * i / 8 + r.range(-0.05, 0.05), back = i % 2 === 1;
      tents.push({ back, i, pts: strand(t, (b) => [q * halfW2(0.5, b), 0.5], r.range(36, 50), 1.5, 0.022, 0.065, r.range(0, TAU), 1) });
    }
    for (let i = 0; i < 4; i++) {
      const r = rng(o.seed, i, 9), q = [-0.32, -0.1, 0.12, 0.3][i], back = i === 1 || i === 2;
      arms.push({ back, pts: strand(t, (b) => [q * b.W * 0.5, -1], r.range(20, 27), 1, 0.03, 0.06, r.range(0, TAU) + i, 0.4) });
    }
    for (let b = 0; b < 2; b++) {
      const age = wrap(t - b * BEAT - 0.05, D6);
      if (age > 0.9) continue;
      const B0 = bell(b * BEAT + 0.05), e = ease.outCubic(age / 0.9), k = 1 - age / 0.9;
      const cx = B0.x, cy = B0.y + 3 + 14 * e, rx = B0.W * 0.32 + 9 * e, ry = 1.5 + 2.5 * e;
      for (let j = 0; j < 8; j++) {
        const a = j / 8 * TAU + e * 0.8;
        p.glow(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 5 + 3 * e, C[5], 0.14 * k);
      }
      for (let j = 0; j < 7; j++) {
        const a = j / 7 * TAU + e * 2.4 + b, x = cx + Math.cos(a) * rx * 1.05, y = cy + Math.sin(a) * ry * 1.4 - Math.cos(a * 2) * 0.6;
        if (k < 0.15 && j % 2) continue;
        p.dot(x, y, Math.sin(a) > 0 ? G5[3] : G5[2], Math.min(1, k * 2.5));
        p.glow(x, y, 3, G5[2], 0.3 * k);
      }
      for (let i = 0; i < 4; i++) {
        const r = rng(o.seed, b, i, 13), L = r.range(1.4, 2.2), ag = wrap(t - b * BEAT - 0.08 - i * 0.04, D6);
        if (ag > L) continue;
        const rad2 = r.range(0.6, 1.5), sx = r.sign(), x = B0.x + sx * (B0.W * 0.4 + r.range(0, 4) + ag * r.range(4, 10)), y = B0.y + 2 - (14 + 10 * rad2) * ag + 6 * Math.exp(-ag * 4);
        if (y < -33) continue;
        bubble(p, x + Math.sin(ag * 5 + i) * 0.8, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, ag * 6, (L - ag) * 3, (y + 33) / 6));
      }
    }
    for (const a of tents) if (a.back) drawTentacle(p, C, G5, a.pts, true, t, a.i);
    drawArms(p, C, arms, true);
    drawBell(p, C, G5, B2, t);
    drawArms(p, C, arms, false);
    for (const a of tents) if (!a.back) drawTentacle(p, C, G5, a.pts, false, t, a.i);
    cycle(t, D6, 7, o.seed * 5 + 2, (r) => r.range(1.8, 3), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.4) : r.range(1.6, 2.6), x0 = r.range(-30, 30), y0 = r.range(10, 70), v = 20 + 13 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    p.glow(B2.x, B2.y + 6, 58, C[3], 0.14);
  }

  // vendor/pixelfx/src/fx/critters/bat.js
  var bat_exports = {};
  __export(bat_exports, {
    draw: () => draw8,
    meta: () => meta28
  });
  var meta28 = {
    name: "Bat",
    desc: "A bat flaps in four snappy wing frames along a figure-eight, its body lifting on each downbeat, moonlight on its wing bones, red eyes glowing and glinting.",
    tags: ["critter", "bat", "night", "flying", "spooky", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: { palette: ["#0c0912", "#1f1629", "#382645", "#5b3f66", "#866089", "#b88fb0", "#e8cfe0"], eyes: ["#8a1020", "#ff3b30", "#ffb04a", "#fff0c0"], seed: 1 }
  };
  var D7 = meta28.duration;
  var FLAPS = 6;
  var GRID6 = new Grid(-24, -22, 48, 40);
  var FRAMES = [
    { arm: -58, al: 8, f: [-112, -76, -38], fl: [9, 11, 9], lift: 1 },
    { arm: -18, al: 9, f: [-40, -12, 16], fl: [10, 11, 9], lift: 0 },
    { arm: 28, al: 8, f: [50, 72, 94], fl: [9, 10, 8], lift: -2 },
    { arm: -42, al: 6, f: [-66, -38, -10], fl: [7, 8, 6], lift: -1 }
  ];
  var rad = (d) => d * Math.PI / 180;
  function at3(t) {
    const a = t / D7 * TAU;
    return { x: 22 * Math.sin(a), y: 7 * Math.sin(2 * a), vx: Math.cos(a) };
  }
  var frameAt = (t) => Math.floor(wrap(t / D7 * FLAPS, 1) * 4) % 4;
  function wingPts(F, s) {
    const sh = [s * 2.5, -2], ar = rad(F.arm), wr = [sh[0] + s * Math.cos(ar) * F.al, sh[1] + Math.sin(ar) * F.al];
    const tips = F.f.map((d, i) => [wr[0] + s * Math.cos(rad(d)) * F.fl[i], wr[1] + Math.sin(rad(d)) * F.fl[i]]);
    const pull = (a, b, k) => [lerp((a[0] + b[0]) / 2, wr[0], k), lerp((a[1] + b[1]) / 2, wr[1], k)];
    const hip = [s * 2, 3.5];
    return { sh, wr, tips, hip, poly: [sh, wr, tips[0], pull(tips[0], tips[1], 0.22), tips[1], pull(tips[1], tips[2], 0.22), tips[2], pull(tips[2], hip, 0.38), hip] };
  }
  function bat(g, C, E, F, t) {
    g.clear();
    for (const s of [-1, 1]) {
      const w = wingPts(F, s), lead = (x, y) => {
        const [ax, ay] = w.wr, [bx, by] = w.tips[0], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
        return Math.abs(((x - ax) * dy - (y - ay) * dx) / L);
      };
      g.poly(w.poly, (x, y) => {
        const near = Math.hypot(x - w.sh[0], y - w.sh[1]);
        if (lead(x, y) < 1.2 && F.arm < 20) return C[3];
        return near < 4.5 ? C[1] : C[2];
      });
      g.line(w.sh[0], w.sh[1], w.wr[0], w.wr[1], C[4]);
      for (const tip of w.tips) g.line(w.wr[0], w.wr[1], tip[0], tip[1], (u) => u < 0.6 ? C[4] : C[3]);
      g.set(w.wr[0], w.wr[1] - 1, C[5]);
    }
    g.ellipse(0, 0.5, 3.8, 4.8, (nx, ny) => nx * -0.6 + ny * -0.8 > 0.45 ? C[4] : nx * 0.6 + ny * 0.8 > 0.55 ? C[2] : ny > 0.1 && Math.abs(nx) < 0.5 ? C[4] : C[3]);
    for (const s of [-1, 1]) {
      g.poly([[s * 0.6, -3.5], [s * 3.6, -9.5], [s * 3.8, -3]], s < 0 ? C[4] : C[3]);
      g.line(s * 2.6, -4, s * 3.2, -7.5, C[5]);
    }
    g.set(-2, -1, E[1]);
    g.set(1, -1, E[1]);
    g.set(-1, 0, C[1]);
    g.set(0, 0, C[1]);
    g.set(-1, 1, C[6]);
    g.set(0, 1, C[6]);
    g.set(-2, 5, C[3]);
    g.set(1, 5, C[3]);
    g.outline(C[0]);
  }
  function draw8(p, time, o) {
    const t = shift(time, D7, o.seed), C = fit(o.palette, 7), E = fit(o.eyes, 4), S = at3(t), fi = frameAt(t), F = FRAMES[fi];
    const X = Math.round(S.x), Y = Math.round(S.y + F.lift);
    for (let k = 2; k <= 16; k++) {
      const A = at3(t - (k - 1) * 0.022), B2 = at3(t - k * 0.022), u = 1 - k / 17;
      for (const ex of [-1.5, 1.5]) p.glowLine(A.x + ex, A.y - 0.5, B2.x + ex, B2.y - 0.5, 2.6, E[1], 0.16 * u);
    }
    cycle(t, D7, 9, o.seed * 11 + 1, D7, (age, L, r) => {
      const x = r.range(-50, 50) + Math.sin(age * 1.1 + r.next() * 6) * 3, y = r.range(-34, 34) + age * r.range(-2, 3);
      const tw = Math.sin(age * 2.6 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.4 + 0.5 * tw);
      p.dot(x, y, tw > 0.7 ? C[6] : C[5], a);
      if (tw > 0.5) p.glow(x, y, 3, C[5], 0.2 * a);
    });
    const g = GRID6;
    if (fi === 2) {
      bat(g, C, E, FRAMES[1], t);
      g.recolor((x, y, c) => mix(c, C[4], 0.35));
      g.a.fill(0.35);
      g.draw(p, 1, X, Y - FRAMES[1].lift + F.lift);
    }
    bat(g, C, E, F, t);
    g.draw(p, 1, X, Y);
    p.glow(X - 3, Y - 6, 10, C[5], 0.12);
    for (const ex of [-1.5, 1.5]) p.glow(X + ex, Y - 0.5, 7, E[1], 0.6), p.glow(X + ex, Y - 0.5, 2.5, E[2], 0.5);
    p.glow(X, Y, 22, E[0], 0.25);
    for (const g0 of [0.3, 1.5]) {
      const k = wrap(t - g0, D7) / 0.24;
      if (k < 1) sparkle(p, X - 2, Y - 1, 1 + 2.5 * Math.sin(Math.PI * k), E[3], E[2], 0.4 * Math.sin(Math.PI * k));
    }
  }

  // vendor/pixelfx/src/fx/critters/bird.js
  var bird_exports = {};
  __export(bird_exports, {
    draw: () => draw9,
    meta: () => meta29
  });
  var meta29 = {
    name: "Bird",
    desc: "A songbird flies in place: bursts of wingbeats that lift its body on each downstroke, a glide on spread wings, its tail fanning, a loose feather drifting away.",
    tags: ["critter", "bird", "flying", "animal", "loop"],
    size: [112, 80],
    origin: [56, 40],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#0a0e1e", "#18244a", "#24407a", "#3466aa", "#5a94d4", "#9cc8f0", "#eaf6ff"],
      breast: ["#4a1a0e", "#a8441c", "#e8783a", "#ffb070"],
      seed: 1
    }
  };
  var D8 = meta29.duration;
  var GRID7 = new Grid(-26, -26, 52, 46);
  var BEAK = hex("#f0b030");
  var BEAKD = hex("#a86a18");
  var POSE = {
    up: [[0, 0], [-1, -8], [-5, -15], [-8, -13.5], [-10.5, -10.5], [-11, -7], [-9, -3], [-6, 1]],
    mid: [[0, 0], [-3, -2.5], [-9, -2.5], [-10.5, -0.5], [-10, 1.2], [-8.5, 2], [-7, 2.2], [-5, 2]],
    down: [[0, 0], [-1, 6], [-3.5, 12], [-6, 11], [-7.5, 8.5], [-8, 6], [-7, 3], [-5, 2]],
    fold: [[0, 0], [-3, -4], [-10, -5.5], [-11, -4], [-10, -2.5], [-8.5, -1], [-7, 0.5], [-5, 1.5]],
    glide: [[0, 0], [-2, -5], [-7, -10], [-10, -9], [-12, -6.5], [-11.5, -3.5], [-9, -1], [-6, 1]]
  };
  var mixPose = (a, b, u) => a.map(([x, y], i) => [lerp(x, b[i][0], u), lerp(y, b[i][1], u)]);
  var FLAPS2 = 4;
  var GLIDE = 1.5;
  function wing(t) {
    t = wrap(t, D8);
    if (t < GLIDE) {
      const u = t / GLIDE * FLAPS2 % 1;
      if (u < 0.4) {
        const k2 = ease.inOutSine(u / 0.4);
        return { pts: k2 < 0.5 ? mixPose(POSE.up, POSE.mid, k2 * 2) : mixPose(POSE.mid, POSE.down, k2 * 2 - 1), down: true, u };
      }
      const k = ease.inOutSine((u - 0.4) / 0.6);
      return { pts: k < 0.5 ? mixPose(POSE.down, POSE.fold, k * 2) : mixPose(POSE.fold, POSE.up, k * 2 - 1), down: false, u };
    }
    const g = (t - GLIDE) / (D8 - GLIDE), into = smooth(0, 0.15, g), out = smooth(0.85, 1, g);
    return { pts: mixPose(mixPose(POSE.up, POSE.glide, into), POSE.up, out), down: false, u: 0 };
  }
  function lift2(t) {
    t = wrap(t, D8);
    let y = 0;
    for (let k = 0; k < 6; k++) if (wing(t - k * 0.02).down) y -= 0.45;
    if (t >= GLIDE) y += 2.2 * Math.sin(Math.PI * ((t - GLIDE) / (D8 - GLIDE)));
    return y + 1.2;
  }
  var SH = [1, -2];
  var wingPts2 = (w, far) => w.pts.map(([x, y]) => [SH[0] + x - (far ? 1 : 0), SH[1] + y * (far ? 0.85 : 1) - (far ? 1 : 0)]);
  function bird(g, C, Br, t, w) {
    g.clear();
    g.poly(wingPts2(w, true), C[1]);
    const tf = 0.25 + 0.35 * Math.sin(t / D8 * TAU * 2);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI + (i - 1) * tf * 0.5 + 0.1, L = 9 - Math.abs(i - 1);
      g.poly([[-7, -2.4], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L - 1.2], [-7 + Math.cos(a) * L, -1 + Math.sin(a) * L + 1.2], [-7, 0.6]], i === 0 ? C[3] : C[2]);
    }
    const inBody = (x, y) => ((x + 1) / 8.5) ** 2 + (y / 5.2) ** 2 <= 1 || (x - 6.5) ** 2 + (y + 3) ** 2 <= 4.6 ** 2;
    g.shade(-10, -9, 12, 6, (x, y) => {
      if (!inBody(x, y)) return 0;
      const top = !inBody(x, y - 2.2), under = !inBody(x + 0.5, y + 1.6);
      if (y > -0.5 && x > -2.5) return under ? Br[1] : x > 3 && y < 2 ? Br[3] : Br[2];
      if (y > 1.5) return under ? C[4] : C[5];
      return top ? x > 2 ? C[5] : C[4] : y < -3.5 && x > 3 ? C[4] : C[3];
    });
    g.poly([[10.5, -4.5], [14.5, -3], [10.5, -2]], (x, y) => y < -3 ? BEAK : BEAKD);
    g.set(8, -4, C[0]);
    g.set(8, -5, C[6]);
    g.set(9, -4, C[0]);
    g.line(5, -7, 9, -6.5, C[2]);
    const wp = wingPts2(w, false);
    const edge = (x, y) => {
      let m = Infinity;
      for (let i = 1; i < 3; i++) {
        const [ax, ay] = wp[i - 1], [bx, by] = wp[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, u = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
        m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y));
      }
      return m;
    };
    g.poly(wp, (x, y) => {
      const d = edge(x, y);
      return d < 1.2 ? C[5] : d < 3 ? C[4] : C[3];
    });
    for (let i = 3; i < 7; i++) g.line(wp[1][0], wp[1][1], lerp(wp[1][0], wp[i][0], 0.92), lerp(wp[1][1], wp[i][1], 0.92), C[2]);
    g.outline(C[0]);
  }
  function draw9(p, time, o) {
    const t = shift(time, D8, o.seed), C = fit(o.palette, 7), Br = fit(o.breast, 4), w = wing(t), y = lift2(t);
    const g = GRID7;
    if (w.down && w.u > 0.1) {
      const s = t - 0.05, ws = wing(s);
      g.clear();
      g.poly(wingPts2(ws, false), C[6]);
      g.a.fill(0.42);
      g.draw(p, 1, 0, Math.round(lift2(s)));
    }
    bird(g, C, Br, t, w);
    g.draw(p, 1, 0, Math.round(y));
    const fa = wrap(t - 0.45, D8);
    if (fa < 1.8) {
      const fx = -6 - 14 * fa - 3 * Math.sin(fa * 5), fy = 4 + 9 * fa + 1.5 * Math.cos(fa * 5) * fa, rock2 = Math.sin(fa * 5) * 0.8;
      const a = Math.min(1, (1.8 - fa) * 2);
      for (let i = -2; i <= 2; i++) p.dot(fx + i * Math.cos(rock2), fy + i * Math.sin(rock2) * 0.8, i < 0 ? C[5] : C[4], a);
      p.dot(fx + 2.6 * Math.cos(rock2), fy + 2.6 * Math.sin(rock2) * 0.8, C[3], a);
    }
    p.glow(2, y - 6, 16, C[5], 0.12);
  }

  // vendor/pixelfx/src/fx/critters/eyeball.js
  var eyeball_exports = {};
  __export(eyeball_exports, {
    draw: () => draw10,
    drawBack: () => drawBack6,
    meta: () => meta30
  });
  var meta30 = {
    name: "Eyeball",
    desc: "A bloodshot eyeball floats in its fleshy lids: its glowing iris snaps from one look to the next, it blinks, and its nerve sways behind it as it bobs.",
    tags: ["critter", "eyeball", "eye", "monster", "spooky", "float", "loop"],
    size: [96, 108],
    origin: [48, 100],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a1420", "#6a3040", "#b07078", "#dcbcb4", "#f4e9de", "#ffffff"],
      flesh: ["#1e0c16", "#4a1a2c", "#7c2c40", "#b04a58", "#e07a80"],
      iris: ["#0c2a14", "#1f6a2a", "#3fae3a", "#9be05a", "#e8ffb0"],
      hover: 48,
      seed: 1
    }
  };
  var D9 = meta30.duration;
  var GRID8 = new Grid(-18, -18, 36, 38);
  var NERVE = new Grid(-20, -70, 40, 64);
  var R3 = 13;
  var VEIN = hex("#c42a3a");
  var LOOKS = [[0, 0, 0], [0.55, 4.2, -1.2], [1.15, -4.4, 0.8], [1.95, 1.2, 3.4], [2.5, -2, -3.4], [3, 0, 0]];
  function look(t) {
    let i = LOOKS.length - 1;
    while (i > 0 && t < LOOKS[i][0]) i--;
    const [t0, x1, y1] = LOOKS[i], [, x0, y0] = LOOKS[(i + LOOKS.length - 1) % LOOKS.length], u = ease.outBack(clamp((t - t0) / 0.08), 2.2);
    return [lerp(x0, x1, u), lerp(y0, y1, u)];
  }
  var lid = (t) => t > 1.74 && t < 1.92 ? Math.sin(Math.PI * ((t - 1.74) / 0.18)) : 0;
  function at4(t, hover) {
    const a = t / D9 * TAU;
    return { x: 1.5 * Math.sin(a), y: -hover - 3 * Math.sin(2 * a + 0.4) };
  }
  function veins(seed) {
    const out = [], r = rng(seed, 77);
    for (let i = 0; i < 7; i++) {
      let a = i / 7 * TAU + r.range(-0.3, 0.3), d = R3 - 0.5;
      const pts = [[Math.cos(a) * d, Math.sin(a) * d]];
      for (let k = 0; k < 4; k++) {
        a += r.range(-0.35, 0.35);
        d -= r.range(1.2, 2.1);
        pts.push([Math.cos(a) * d, Math.sin(a) * d]);
      }
      out.push(pts);
    }
    return out;
  }
  function eye(g, C, Fl, I, t, seed) {
    g.clear();
    const [lx, ly] = look(t), L = lid(t), V = veins(seed);
    const lit = (x, y, k) => Math.hypot(-4 + (x + 4) / k, -4.5 + (y + 4.5) / k) <= R3;
    g.shade(-R3, -R3, R3, R3, (x, y) => {
      const d = Math.hypot(x, y);
      if (d > R3) return 0;
      if (!(Math.hypot(x + 2, y + 2.2) <= R3)) return C[2];
      return lit(x, y, 0.5) ? C[5] : lit(x, y, 0.8) ? C[4] : C[3];
    });
    for (const pts of V) {
      const sh = pts.map(([x, y]) => [x + lx * 0.35 * (1 - Math.hypot(x, y) / R3), y + ly * 0.35 * (1 - Math.hypot(x, y) / R3)]);
      for (let k = 1; k < sh.length; k++) g.line(sh[k - 1][0], sh[k - 1][1], sh[k][0], sh[k][1], k < 2 ? VEIN : mix(VEIN, C[3], 0.45));
    }
    const off = Math.hypot(lx, ly), fx = 1 - 0.32 * (Math.abs(lx) / R3) ** 1.4 * 3, fy = 1 - 0.32 * (Math.abs(ly) / R3) ** 1.4 * 3;
    const ir = 6.4, pr = 2 + 0.4 * Math.sin(t / D9 * TAU * 2);
    g.shade(lx - ir - 1, ly - ir - 1, lx + ir + 1, ly + ir + 1, (x, y) => {
      const dx = (x - lx) / (ir * fx), dy = (y - ly) / (ir * fy), d = Math.hypot(dx, dy);
      if (d > 1 || Math.hypot(x, y) > R3 - 0.5) return 0;
      const pd = Math.hypot((x - lx) / fx, (y - ly) / fy);
      if (pd < pr) return C[0];
      if (d > 0.86) return I[0];
      const ang = Math.atan2(dy, dx), streak2 = Math.sin(ang * 9 + d * 4) > 0.5;
      if (d < 0.5) return streak2 ? I[4] : I[3];
      if (d < 0.7) return streak2 ? I[3] : I[2];
      return streak2 ? I[2] : I[1];
    });
    if (L < 0.5) g.set(-4, -5, C[5]), g.set(-3, -5, C[5]), g.set(-4, -4, C[5]), g.set(1, -2, C[5]);
    const up = lerp(-R3 + 3, R3 * 0.42, L), dn = lerp(R3 - 2.2, R3 * 0.42, L);
    const flit = (x, y, k) => Math.hypot(-4 + (x + 4) / k, -5 + (y + 5) / k) <= R3 + 0.6;
    g.shade(-R3 - 1, -R3 - 1, R3 + 1, R3 + 1, (x, y) => {
      const d = Math.hypot(x, y);
      if (d > R3 + 0.6) return 0;
      const ue = up + 1.8 * (x / R3) ** 2, de = dn - 1.4 * (x / R3) ** 2;
      const tone2 = !(Math.hypot(x + 2, y + 2.2) <= R3 + 0.6) ? Fl[1] : flit(x, y, 0.55) ? Fl[4] : flit(x, y, 0.85) ? Fl[3] : Fl[2];
      if (y < ue) return y > ue - 1.2 ? Fl[0] : tone2;
      if (y > de) return y < de + 1.1 ? Fl[0] : tone2 === Fl[4] ? Fl[3] : tone2;
      return 0;
    });
    g.outline(C[0]);
  }
  function draw10(p, time, o) {
    const t = shift(time, D9, o.seed), C = fit(o.palette, 6), Fl = fit(o.flesh, 5), I = fit(o.iris, 5), S = at4(t, o.hover);
    const ng = NERVE.clear();
    for (let s = 0; s <= 20; s += 0.5) {
      const B2 = at4(t - s * 0.035, o.hover), sw = 2.6 * (s / 20) ** 1.3 * Math.sin(t / D9 * TAU * 2 - s * 0.16), r = lerp(2, 0.6, s / 20);
      const cx = B2.x + 1 + sw, cy = B2.y + R3 - 2 + s;
      ng.shade(cx - r - 1, cy - 1, cx + r + 1, cy + 1, (x, y) => {
        const v = (x - cx) / Math.max(0.6, r);
        if (Math.abs(v) > 1 || Math.abs(y - cy) > 0.5) return 0;
        return v < -0.35 ? Fl[4] : v < 0.4 ? Fl[3] : Fl[2];
      });
    }
    ng.outline(Fl[0]);
    ng.draw(p);
    const g = GRID8;
    eye(g, C, Fl, I, t, o.seed);
    g.draw(p, 1, S.x, S.y);
    const [lx, ly] = look(t), snap = Math.max(...LOOKS.map(([t0]) => Math.max(0, 1 - Math.abs(wrap(t - t0 + D9 / 2, D9) - D9 / 2) / 0.2)));
    const open = 1 - lid(t);
    p.glow(S.x + lx, S.y + ly, 15, I[3], (0.5 + 0.3 * snap) * open);
    p.glow(S.x + lx, S.y + ly, 5, I[4], 0.4 * open);
    p.glow(S.x, S.y, 50, I[1], 0.3);
    for (let i = 0; i < 8; i++) {
      const sp = (i % 2 ? 1 : -1) * (i % 3 ? 1 : 2), a0 = i * TAU / 8, rr = 19 + i % 3 * 2;
      let prev = null;
      for (let k = 5; k >= 0; k--) {
        const a = t / D9 * TAU * sp + a0 - sp * k * 0.035, z = Math.sin(a), x = S.x + Math.cos(a) * rr, y = S.y + z * 5 - Math.cos(a) * 3;
        if (z < 0 && Math.hypot(x - S.x, y - S.y) < R3 + 1) {
          prev = null;
          continue;
        }
        if (prev && k > 0) p.line(prev[0], prev[1], x, y, I[2], 0.4 + (5 - k) * 0.12);
        if (k === 0) p.px(x, y, z > 0 ? I[4] : I[3]), p.glow(x, y, 5, I[3], 0.45);
        prev = [x, y];
      }
    }
  }
  function drawBack6(p, time, o) {
    const t = shift(time, D9, o.seed), I = fit(o.iris, 5), S = at4(t, o.hover);
    shadow(p, S.x, 0, 10, 1.5, hex("#0d0a12"), 0.5);
    for (let x = -26; x <= 26; x += 6) p.glow(S.x + x, -1, 18, I[2], 0.15 * (1 - Math.abs(x) / 34));
  }

  // vendor/pixelfx/src/fx/critters/fish-school.js
  var fish_school_exports = {};
  __export(fish_school_exports, {
    draw: () => draw11,
    meta: () => meta31
  });
  var meta31 = {
    name: "Fish school",
    desc: "A school of fish holds station in two depth rows: bodies wag into swinging tails, one darts ahead now and then, bubbles rise and caustic light ripples over them.",
    tags: ["critter", "fish", "school", "sea", "underwater", "swim", "loop"],
    size: [136, 80],
    origin: [68, 40],
    duration: 4.8,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0a1a2a", "#123552", "#1d5a7e", "#2f8aa8", "#62bccc", "#bfe8e6", "#f4fff8"],
      stripe: ["#5a1e14", "#d8582a", "#ffa04a"],
      seed: 1
    }
  };
  var D10 = meta31.duration;
  var GRID9 = new Grid(-28, -12, 34, 24);
  var SCHOOL = [
    [-34, -16, 0.72, true, 0.1],
    [2, -20, 0.68, true, 0.55],
    [30, -10, 0.7, true, 0.3],
    [-22, 4, 1, false, 0.8],
    [12, -4, 1, false, 0.2],
    [-40, -2, 0.95, false, 0.45],
    [26, 14, 0.96, false, 0.65]
  ];
  function fish(g, C, Sp, s, t, ph, dart) {
    g.clear();
    const L = 15 * s, H2 = 8 * s, beats = 12 + (dart > 0 ? 6 : 0), w = t / D10 * TAU * beats + ph * TAU;
    const amp = (1.3 + 1.2 * dart) * s, bend2 = (u) => amp * u ** 1.8 * Math.sin(w - 4 * u);
    const prof = (u) => u < 0.3 ? Math.sqrt(u / 0.3) : 1 - ((u - 0.3) / 0.7) ** 1.5 * 0.72;
    const hh = (u) => H2 / 2 * prof(u);
    g.shade(-L, -H2, 0, H2, (x, y, o) => {
      const u = -x / L, dy = y - bend2(u), h = hh(u);
      if (u < 0 || u > 1 || Math.abs(dy) > h) return 0;
      const v = dy / h;
      if (v > -0.12 && v < 0.12 && u > 0.22 && u < 0.92) return u < 0.3 ? Sp[1] : Sp[v < 0 ? 2 : 1];
      if (v < -0.6) return u < 0.5 && v < -0.8 ? C[3] : C[2];
      if (v < -0.12) return C[3];
      if (v < 0.5) return C[4];
      return v > 0.86 ? C[4] : C[5];
    });
    const tb = bend2(1), ta = Math.atan(amp * 1.8 * 0.9 * Math.cos(w - 4)) * 0.8, TL = 6 * s, hb = hh(1);
    const rot = (dx, dy) => [-(L + dx * Math.cos(ta) - dy * Math.sin(ta)), tb + dx * Math.sin(ta) + dy * Math.cos(ta)];
    g.poly([rot(-0.5, -hb), rot(TL, -hb - 3.4 * s), rot(TL * 0.62, 0), rot(TL, hb + 3.4 * s), rot(-0.5, hb)], (x, y) => y < tb - 1 ? C[4] : C[3], 0.88);
    const d0 = 0.34, d1 = 0.66;
    g.poly([[-d0 * L, bend2(d0) - hh(d0) + 0.5], [-(d0 + 0.08) * L, bend2(d0) - hh(d0) - 3.6 * s], [-d1 * L, bend2(d1) - hh(d1) + 0.5]], (x) => Math.round(x) % 2 ? C[3] : C[4], 0.85);
    const pf = Math.sin(w * 0.5) * 1.2;
    g.set(-0.34 * L, bend2(0.34) + 1.5 * s + pf * 0.3, C[4], 0.85);
    g.set(-0.34 * L - 1, bend2(0.34) + 2 * s + pf * 0.6, C[4], 0.85);
    for (let y = -2; y <= 1; y++) g.set(-0.26 * L, bend2(0.26) + y * s, C[2]);
    const ex = -0.13 * L - 1, ey = bend2(0.13) - 0.25 * H2;
    g.set(ex, ey, C[0]);
    g.set(ex + 1, ey, C[0]);
    g.set(ex, ey + 1, C[1]);
    g.set(ex + 1, ey + 1, C[0]);
    g.set(ex + 1, ey, C[6]);
    g.outline(C[0]);
  }
  function place(f, i, t) {
    const [bx, by, , , ph] = f, a = t / D10 * TAU;
    const dt = wrap(t - i * 0.71 * D10 % D10, D10), dart = i === 4 ? dt < 0.25 ? ease.outCubic(dt / 0.25) : dt < 1.6 ? 1 - ease.inOutSine((dt - 0.25) / 1.35) : 0 : 0;
    return { x: bx + 3 * Math.sin(a + ph * TAU) + 8 * dart, y: by + 1.8 * Math.sin(2 * a + ph * 5), dart: i === 4 && dt < 0.6 ? 1 - dt / 0.6 : 0 };
  }
  function caustics(p, C, t) {
    const a = t / D10 * TAU;
    for (let y = -38; y < 38; y++)
      for (let x = -66; x < 66; x++) {
        const fall = clamp(1 - ((x / 64) ** 2 + (y / 40) ** 2)) * (0.6 + 0.4 * clamp(-y / 40 + 0.6));
        if (fall <= 0) continue;
        const u = x * 0.16 + 1.9 * Math.sin(y * 0.12 + a), v = y * 0.19 + 1.9 * Math.sin(x * 0.1 - a);
        const n1 = Math.sin(u) + Math.sin(v), sh = 0.75 + 0.25 * Math.sin(x * 0.05 - y * 0.04 + 2 * a);
        const f = Math.max(0, 1 - Math.abs(n1) * 5) * fall * sh;
        if (f > 0.55) p.light(x, y, C[4], 0.3);
        else if (f > 0.25) p.light(x, y, C[3], 0.14);
      }
  }
  function draw11(p, time, o) {
    const t = shift(time, D10, o.seed), C = fit(o.palette, 7), Sp = fit(o.stripe, 3), g = GRID9;
    for (const [x0, w, ph] of [[-30, 10, 0], [14, 7, 2.1], [44, 12, 4]]) {
      const sw = Math.sin(t / D10 * TAU + ph) * 4;
      p.glowLine(x0 + sw - 12, -40, x0 + sw + 8, 40, w, C[4], 0.05);
    }
    for (const back of [true, false])
      SCHOOL.forEach((f, i) => {
        if (f[3] !== back) return;
        const P2 = place(f, i, t);
        fish(g, C, Sp, f[2], t, f[4], P2.dart);
        if (back) {
          g.recolor((x, y, c) => mix(c, C[1], 0.42));
        }
        g.draw(p, 1, P2.x, P2.y);
      });
    cycle(t, D10, 9, o.seed * 13 + 1, (r) => r.range(1.6, 2.6), (age, L, r, i) => {
      const f = SCHOOL[i % SCHOOL.length], P2 = place(f, i % SCHOOL.length, wrap(t - age, D10)), rad2 = r.range(0.6, 1.6) * f[2];
      const ph = r.next() * TAU, x = P2.x + 1 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.5 + rad2 * 0.7), y = P2.y - 1 - (16 + 12 * rad2) * age;
      if (y < -38) return;
      bubble(p, x, y, rad2, [C[6], C[5], C[4], C[3]], Math.min(1, age * 4, (L - age) * 3, (y + 38) / 4));
    });
    caustics(p, C, t);
    p.glow(0, -8, 74, C[2], 0.2);
    p.glow(-6, -18, 40, C[3], 0.1);
  }

  // vendor/pixelfx/src/fx/critters/flying-skull.js
  var flying_skull_exports = {};
  __export(flying_skull_exports, {
    draw: () => draw12,
    drawBack: () => drawBack7,
    meta: () => meta32
  });
  var meta32 = {
    name: "Flying skull",
    desc: "A cracked bone skull bobs in the air, jaw chattering, eyes burning, a fire roaring off its crown that sheds flame puffs, embers and smoke and throws warm light.",
    tags: ["critter", "skull", "undead", "fire", "flying", "monster", "loop"],
    size: [96, 132],
    origin: [48, 120],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
      bone: ["#1a1114", "#3e2b2a", "#6b5144", "#9e8467", "#cdb892", "#efe2bf", "#fffaea"],
      hover: 40,
      floor: true,
      seed: 1
    }
  };
  var D11 = meta32.duration;
  var GRID10 = new Grid(-14, -20, 28, 40);
  var SOCKET = hex("#120a0c");
  var SWARM3 = new Swarm();
  function at5(t, hover) {
    const a = t / D11 * TAU;
    return {
      x: 3 * Math.sin(a),
      y: -hover + 3 * Math.sin(2 * a + 0.5),
      vx: 3 * TAU * Math.cos(a) / D11,
      vy: 6 * TAU * Math.cos(2 * a + 0.5) / D11
    };
  }
  function jaw(t) {
    const ch = Math.max(0, Math.sin(t / D11 * TAU * 22)), b1 = burst(t, 0.15, 0.75), b2 = burst(t, 1.3, 1.95);
    const gape = burst(t, 1.95, 2.3);
    return Math.round(Math.max(ch * 2.4 * Math.max(b1, b2), gape * 3.4));
  }
  var burst = (t, a, b) => t <= a || t >= b ? 0 : Math.sin(Math.PI * ((t - a) / (b - a))) ** 0.5;
  var flick = (t) => 0.74 + 0.16 * lnoise(t, D11, 18, 0, 1) + 0.1 * lnoise(t, D11, 46, 0, 2);
  var inCranium = (x, y) => (x / 11) ** 2 + ((y + 6) / 10.5) ** 2 <= 1;
  var inFace = (x, y) => y >= -3 && y <= 6.5 && Math.abs(x) <= lerp(10.2, 7.2, (y + 3) / 9.5);
  var inSkull = (x, y) => inCranium(x, y) || inFace(x, y);
  var browY = (x) => -6.6 + (8.5 - Math.abs(x)) * 0.3;
  var inSocket = (x, y) => ((Math.abs(x) - 5.1) / 3.3) ** 2 + ((y + 2.9) / 3.3) ** 2 <= 1 && y > browY(x);
  var NOSE = [[-1, 1], [0, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [-2, 3], [1, 3]];
  var CRACK = [[4, -16], [4, -15], [5, -14], [5, -13], [4, -12], [5, -11], [6, -10], [6, -9]];
  var topY = (x) => -6 - 10.5 * Math.sqrt(Math.max(0, 1 - (x / 11) ** 2));
  function skull(g, B2, F, open, t) {
    const warm = mix(B2[6], F[6], 0.45), rim = mix(B2[5], F[5], 0.3);
    const lx = -4, ly = -15, lit = (x, y, k) => inSkull(lx + (x - lx) / k, ly + (y - ly) / k);
    g.clear();
    g.shade(-12, -17, 12, 8, (x, y, o) => {
      if (!inSkull(x, y)) return 0;
      let c = lit(x, y, 0.45) ? B2[5] : lit(x, y, 0.74) ? B2[4] : B2[3];
      if (Math.abs(x) > 8.2 && y > -7 && y < -1) c = x < 0 ? B2[3] : B2[2];
      if (!inSkull(x + 2, y + 2.2) || x > 0 && !inSkull(x + 2.6, y)) c = B2[2];
      if (!inSkull(x + 1, y + 1.2) && y > 2) c = B2[1];
      if (!inSkull(x, y - 1.5)) c = Math.abs(x) < 7 ? warm : rim;
      else if (!inSkull(x, y - 2.5) && Math.abs(x) < 6) c = rim;
      if (y > browY(x) - 1.2 && y < browY(x) + 0.4 && Math.abs(x) > 1.6 && Math.abs(x) < 8.6) c = x < 0 ? B2[4] : B2[3];
      if (Math.abs(x) > 6.2 && Math.abs(x) < 9.2 && y > 0 && y < 2) c = x < 0 ? B2[5] : B2[3];
      if (y > 6) {
        if (Math.abs(x) > 6.4) return 0;
        const cx = Math.floor(x), gap = cx === -6 || cx === -3 || cx === 2 || cx === 5;
        c = gap ? B2[1] : y < 7 ? x < 0 ? B2[5] : B2[4] : cx === -1 || cx === 0 ? B2[3] : B2[4];
      }
      return c;
    });
    g.shade(-9, -7, 9, 1, (x, y) => {
      if (!inSocket(x, y)) return 0;
      if (!inSocket(x, y + 1.3)) return mix(B2[2], F[4], 0.55);
      return SOCKET;
    });
    for (const [x, y] of NOSE) g.set(x, y, y === 3 ? B2[1] : SOCKET);
    g.set(-1, 3, B2[2]);
    g.set(0, 3, B2[2]);
    for (const [x, y] of CRACK) g.set(x, y, B2[1]), g.set(x - 1, y, B2[5]);
    g.set(7, -7, B2[1]);
    g.set(8, -6, B2[1]);
    const jy = 8 + open;
    g.shade(-8, 4, 8, jy + 6, (x, y) => {
      const ax = Math.abs(x);
      if (ax > 6.6 && ax < 8.1 && y > 4 && y < jy + 2) return x < 0 ? B2[3] : B2[2];
      if (y < jy || y > jy + 5.5) return 0;
      const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
      if (ax > hw) return 0;
      if (v < 1.5) {
        if (ax > 6) return x < 0 ? B2[4] : B2[3];
        const cx = Math.floor(x), gap = cx === -5 || cx === -2 || cx === 1 || cx === 4;
        return gap ? B2[1] : v < 1 ? B2[5] : B2[4];
      }
      return !inJaw(x + 1.6, y + 1.6, jy) ? B2[1] : v < 2.5 ? x < 0 ? B2[4] : B2[3] : B2[3];
    });
    if (open > 0) for (let y = 8; y < jy; y++) for (let x = -6; x <= 5; x++) g.set(x, y, y === jy - 1 ? mix(SOCKET, F[3], 0.5) : SOCKET);
    g.outline((x, y, nx, ny) => ny < 0 ? mix(B2[0], F[1], 0.75) : B2[0]);
  }
  function inJaw(x, y, jy) {
    const v = y - jy, hw = 7.4 - v * 0.45 - (v > 4 ? (v - 4) * 1.2 : 0);
    return v >= 0 && v <= 5.5 && Math.abs(x) <= hw;
  }
  function crown(seed) {
    const out = [];
    for (let x = -10; x <= 10; x += 2) out.push({ x, h: 13 + 13 * (1 - (x / 11) ** 2), w: 2.3 + rand(x + 20, seed, 3) * 0.8, n: 37 + x * 3 + seed * 11, front: false });
    for (const s of [-1, 1]) out.push({ x: s * 11, y: -5, h: 10, w: 1.8, n: 61 + s * 13 + seed * 5, front: false });
    for (let x = -5; x <= 5; x += 2.5) out.push({ x, h: 5 + 3 * rand(x * 4 + 20, seed, 5), w: 1.6, n: 91 + x * 5 + seed * 7, front: true });
    return out;
  }
  function height(f, t, k) {
    const leap = Math.max(0, lnoise(t, D11, 6, f.n * 3.1, 70) - 0.55) * 1.6;
    return (f.h + 0.25 * f.h * lnoise(t, D11, 8, f.n * 1.7, 5) + f.h * leap) * (0.9 + 0.1 * k);
  }
  function draw12(p, time, o) {
    const t = shift(time, D11, o.seed), F = fit(o.palette, 9), heat2 = [...F].reverse(), B2 = fit(o.bone, 7);
    const S = at5(t, o.hover), k = flick(t), lean = clamp(-S.vx / 60, -0.8, 0.8), stretch = clamp(S.vy / 90, -0.3, 0.45);
    const tongues = crown(o.seed).sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
    const X = Math.round(S.x), Y = Math.round(S.y);
    const lick = (f) => lnoise(t, D11, 5, f.n, 40) * 2 + lean * height(f, t, k) * 0.9 - clamp(f.x * 0.25, -2, 2);
    for (let li = 0; li < 4; li++)
      for (const f of tongues) if (!f.front) tongue(p, X + f.x, Y + (f.y ?? topY(f.x) + 3), height(f, t, k) * (1 + stretch), f.w * (1 - 0.25 * Math.abs(lean)), lick(f), t, D11, f.n, heat2, li);
    particles(p, t, o, heat2, F, true);
    const g = GRID10;
    skull(g, B2, F, jaw(t), t);
    g.draw(p, 1, X, Y);
    for (const s of [-1, 1]) {
      const ex = X + s * 5.1 - 0.5, ey = Y - 2.4, fl = 0.75 + 0.25 * lnoise(t, D11, 30, s * 9, 12);
      p.px(ex, ey, heat2[0]);
      p.px(ex + 1, ey, heat2[1]);
      p.px(ex, ey + 1, heat2[2]);
      p.px(ex + 1, ey + 1, heat2[3]);
      if (fl > 0.8) p.px(ex, ey - 1, heat2[3]), p.px(ex + 1, ey - 1, heat2[5]);
      p.glow(ex + 1, ey + 1, 6, F[5], 0.45 * fl);
      p.glow(ex + 1, ey + 0.5, 3, F[7], 0.5 * fl);
    }
    const open = jaw(t);
    if (open > 0) p.glow(X, Y + 8 + open * 0.5, 4 + open * 2, F[5], 0.25 * open);
    for (let i = 0; i < 9; i++) {
      const r = rng(o.seed, i, 21), born = 1.98 + i * 0.03, age = wrap(t - born, D11), L = r.range(0.25, 0.45);
      if (age >= L) continue;
      const S0 = at5(born, o.hover), [x, y] = fly(S0.x + r.range(-3, 3), S0.y + 11, r.range(-22, 22), r.range(40, 75), age, -70, 3.5);
      firePuff(p, x, y, 1 - age / L, r.range(1.1, 2), r.next() * 100, heat2);
    }
    for (let li = 0; li < 4; li++)
      for (const f of tongues) if (f.front) tongue(p, X + f.x, Y + topY(f.x) + 1.5, height(f, t, k) * (1 + stretch), f.w, lick(f) * 0.6, t, D11, f.n, heat2, li);
    particles(p, t, o, heat2, F, false);
    const br = 0.92 + 0.08 * Math.sin(t / D11 * TAU * 2);
    p.glow(X + lean * 4, Y - 20, 74 * br * (0.9 + 0.1 * k), mix(F[4], F[5], 0.5), 0.48 * k);
    p.glow(X, Y - 21, 24, F[6], 0.3 * k);
    p.glow(X, Y - 15, 9, F[8], 0.16 * k);
  }
  function particles(p, t, o, heat2, F, back) {
    const sw = SWARM3.begin(t);
    sw.ps.sparks = [F[7], F[6], F[4], F[2]];
    if (back) {
      cycle(t, D11, 15, o.seed * 7 + 1, (r) => r.range(1.7, 2.5), (age, L, r) => {
        const S0 = at5(wrap(t - age, D11), o.hover), x0 = S0.x + r.range(-6, 6), y0 = S0.y - 22 - r.range(0, 8);
        const [x, y] = fly(x0, y0, r.range(-5, 5), -r.range(16, 26), age, -12, 1.2);
        sw.add(P.SMOKE, x + Math.sin(age * 1.3 + r.next() * 6) * 3 * age, y, 0, 0, age, L, mix(hex("#5b5566"), F[2], 0.3), r.range(2.8, 4.4), PF.BIG);
      });
      sw.draw(p);
      return;
    }
    cycle(t, D11, 40, o.seed * 7 + 2, (r) => r.range(0.18, 0.36), (age, L, r) => {
      const S0 = at5(wrap(t - age, D11), o.hover), side = r.chance(0.3), a = side ? r.sign() * r.range(0.9, 1.45) : r.range(-0.8, 0.8);
      const x0 = S0.x + Math.sin(a) * 10.5, y0 = S0.y - 6 - Math.cos(a) * 10 - (side ? 0 : r.range(2, 10));
      const [x, y] = fly(x0, y0, r.range(-6, 6) + Math.sin(a) * 6, -r.range(18, 34), age, -95, 3.2);
      firePuff(p, x + Math.sin(age * 17 + r.next() * 6) * 0.8, y, 1 - age / L, r.range(1, 2.2), r.next() * 100, heat2);
    });
    cycle(t, D11, 18, o.seed * 7 + 3, 0.26, (age, L, r) => {
      const S0 = at5(wrap(t - age, D11), o.hover), fx = r.range(-10, 10), x0 = S0.x + fx, y0 = S0.y + topY(fx) - r.range(4, 16) * (1 - Math.abs(fx) / 14);
      const kk = 1 - age / L, x = x0 + r.range(-3, 3) * age, y = y0 - r.range(12, 20) * age, rr = r.range(0.9, 1.7) * (0.4 + 0.6 * kk);
      p.circle(x, y, rr + 0.6, kk > 0.5 ? heat2[5] : heat2[6]);
      if (kk > 0.35) p.circle(x, y - 0.3, rr * 0.6, kk > 0.7 ? heat2[2] : heat2[4]);
    });
    cycle(t, D11, 24, o.seed * 7 + 4, (r) => r.range(1, 2.4), (age, L, r) => {
      const S0 = at5(wrap(t - age, D11), o.hover), x0 = S0.x + r.range(-11, 11), y0 = S0.y - r.range(6, 24), s = r.next() * 100;
      const [x, y] = fly(x0, y0, r.range(-22, 22), -r.range(25, 70), age, -20, 1.6);
      sw.add(P.EMBER, x + Math.sin(age * 2.3 + s) * 4 * Math.min(1, age), y, 0, 0, age, L, F[4], r.chance(0.3) ? 2 : 1, 0, s);
    });
    if (o.floor)
      cycle(t, D11, 5, o.seed * 7 + 5, (r) => r.range(0.9, 1.4), (age, L, r) => {
        const S0 = at5(wrap(t - age, D11), o.hover), b = bounce(S0.x + r.range(-6, 6), S0.y - r.range(10, 18), r.range(-28, 28), -r.range(50, 110), age, 430, -0.5, 0.42);
        sw.add(P.SPARK, b.x, b.y, b.rest ? 0.1 : b.vx, b.rest ? 0 : b.vy, age, L, 0, 1, 0, r.next() * 100);
      });
    sw.draw(p);
  }
  function drawBack7(p, time, o) {
    if (!o.floor) return;
    const t = shift(time, D11, o.seed), F = fit(o.palette, 9), S = at5(t, o.hover), k = flick(t);
    shadow(p, S.x, 0, 9, 1.6, hex("#0d0a12"), 0.6);
    for (let x = -30; x <= 30; x += 6) p.glow(S.x + x, -1, 20, mix(F[4], F[5], 0.5), 0.15 * k * (1 - Math.abs(x) / 40));
  }

  // vendor/pixelfx/src/fx/critters/ghost.js
  var ghost_exports = {};
  __export(ghost_exports, {
    draw: () => draw13,
    drawBack: () => drawBack8,
    meta: () => meta33
  });
  var meta33 = {
    name: "Ghost",
    desc: "A sheet ghost bobs over the floor: its scalloped hem ripples and trails its drift, little arms flutter, it glances about and blinks, motes trickle off its hem.",
    tags: ["critter", "ghost", "spirit", "undead", "spooky", "float", "loop"],
    size: [96, 100],
    origin: [48, 90],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: { palette: ["#10142a", "#232c52", "#3e4f86", "#6b84bb", "#a3b8e2", "#d8e4ff", "#ffffff"], hover: 14, seed: 1 }
  };
  var D12 = meta33.duration;
  var GRID11 = new Grid(-20, -40, 40, 46);
  var R4 = 10.5;
  function at6(t, hover) {
    const a = t / D12 * TAU;
    return { x: 4 * Math.sin(a), y: -hover - 3 * Math.sin(2 * a + 0.8) };
  }
  function halfW3(h) {
    const top = 2 * R4 + 9;
    if (h > top || h < -1) return -1;
    if (h > top - R4) return Math.sqrt(Math.max(0, R4 * R4 - (h - (top - R4)) ** 2));
    return lerp(R4 + 2.2, R4, (h / (top - R4)) ** 0.7);
  }
  function sheet(g, C, t, o, lagX) {
    g.clear();
    const top = 2 * R4 + 9, ph = t / D12 * TAU * 2, NL = 4, HW = R4 + 2.2, LW = 2 * HW / NL;
    const off = (h) => lagX * (1 - clamp(h / top)) ** 1.4;
    const lobe2 = (X) => {
      const j = clamp(Math.floor((X + HW) / LW), 0, NL - 1), c = -HW + (j + 0.5) * LW, u = (X - c) / (LW / 2);
      return { j, u, d: (2.2 + 1.1 * Math.sin(ph - j * 1.5)) * Math.sqrt(Math.max(0, 1 - u * u)) };
    };
    const inside2 = (x, y) => {
      const h = -y, X = x - off(h);
      if (h < 0 && -h > lobe2(X).d) return false;
      const hw = halfW3(Math.max(0, h));
      return hw >= 0 && Math.abs(X) <= hw;
    };
    const arm = (x, y) => {
      for (const s of [-1, 1]) {
        const ax = s * (R4 + 1.2) + off(13), ay = -13 + 1.6 * Math.sin(ph + s * 1.3);
        if (((x - ax) / 3) ** 2 + ((y - ay) / 2.2) ** 2 <= 1) return true;
      }
      return false;
    };
    const any = (x, y) => inside2(x, y) || arm(x, y);
    const lx = -9, ly = -top - 1;
    const lit = (x, y, k) => any(lx + (x - lx) / k, ly + (y - ly) / k);
    g.shade(-19, -top - 2, 19, 5, (x, y, o2) => {
      if (!any(x, y)) return 0;
      const h = -y, X = x - off(h);
      let i = lit(x, y, 0.62) ? 5 : 4;
      if (!any(x + 2.4, y + 1.8)) i = 3;
      if (!any(x + 1.2, y + 1) && X > 2) i = 2;
      if (h > top - R4 - 2 && X < 1 && !any(x - 1.5, y - 1.5) && any(x - 0.6, y - 0.6)) i = 6;
      if (h < 1) {
        const L = lobe2(X);
        if (L.u > 0.1 || -h > L.d - 1.2) i = Math.min(i, 3);
      }
      if (h < 7 && h >= -0.5) {
        for (let j = 1; j < NL; j++) {
          const cx = -HW + j * LW + 0.6 * Math.sin(ph - j), w = (7 - h) * 0.09;
          if (Math.abs(X - cx) <= w + 0.3) i = Math.min(i, 3);
          else if (cx - X > w + 0.3 && cx - X < w + 1.3 && i === 4) i = 5;
        }
      }
      o2.a = h < 2 ? 0.86 : 0.95;
      return C[i];
    });
    return { inside: inside2, off, top };
  }
  function draw13(p, time, o) {
    const t = shift(time, D12, o.seed), C = fit(o.palette, 7), S = at6(t, o.hover), lagX = at6(t - 0.3, o.hover).x - S.x;
    const g = GRID11;
    const sh = sheet(g, C, t, o, lagX), top = sh.top;
    const look2 = wrap(t, D12) < 0.7 ? 0 : wrap(t, D12) < 1.3 ? 1 : wrap(t, D12) < 1.9 ? -1 : 0, blink = wrap(t, D12) > 1.95 && wrap(t, D12) < 2.03;
    const ey = -top + R4 - 1, mo = 0.5 + 0.5 * Math.sin(t / D12 * TAU * 2);
    for (const s of [-1, 1]) {
      const ex = s * 4 - (s > 0 ? 1 : 0) + look2;
      if (blink) g.set(ex, ey + 2, C[1]), g.set(ex + 1, ey + 2, C[1]);
      else {
        for (let k = 0; k < 4; k++) g.set(ex, ey + k, C[0]), g.set(ex + 1, ey + k, C[0]);
        g.set(ex + (look2 < 0 ? 0 : 1), ey, C[2]);
      }
    }
    const my = ey + 6;
    g.set(look2 - 1, my, C[1]);
    g.set(look2, my, C[1]);
    if (mo > 0.4) g.set(look2 - 1, my + 1, C[0]), g.set(look2, my + 1, C[0]);
    g.outline((x, y, nx, ny) => ny > 0 ? C[2] : C[1], 0.95);
    g.draw(p, 1, S.x, S.y);
    cycle(t, D12, 12, o.seed * 3 + 1, (r) => r.range(1, 1.7), (age, L, r, i) => {
      const S0 = at6(wrap(t - age, D12), o.hover), k = age / L, x0 = S0.x + r.range(-10, 10), y0 = S0.y + 1.5;
      const x = x0 + Math.sin(age * 2.2 + i) * 2.4, y = y0 + r.range(5, 11) * age - 3 * age * age;
      const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 1.7);
      p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      if (r.chance(0.3)) p.dot(x, y - 1, C[4], a * 0.7);
      p.glow(x, y, 7, C[4], 0.42 * a * tw);
    });
    p.glow(S.x, S.y - top * 0.55, 54, C[3], 0.3);
    p.glow(S.x - 3, S.y - top * 0.72, 14, C[5], 0.12);
  }
  function drawBack8(p, time, o) {
    const t = shift(time, D12, o.seed), C = fit(o.palette, 7), S = at6(t, o.hover), hgt = clamp((-S.y - 8) / 16);
    shadow(p, S.x, 0, 11 - 3 * hgt, 1.6, C[0], 0.55 - 0.2 * hgt);
    for (let x = -24; x <= 24; x += 6) p.glow(S.x + x, -1, 16, C[4], 0.14 * (1 - Math.abs(x) / 34) * (1 - 0.4 * hgt));
  }

  // vendor/pixelfx/src/fx/critters/snake.js
  var snake_exports = {};
  __export(snake_exports, {
    draw: () => draw14,
    drawBack: () => drawBack9,
    meta: () => meta34
  });
  var meta34 = {
    name: "Snake",
    desc: "A snake slithers along the floor, head raised: humps rise and roll back down its patterned body to the tail, dust puffs where it touches down, its forked tongue flicks.",
    tags: ["critter", "snake", "reptile", "ground", "loop"],
    size: [136, 56],
    origin: [68, 48],
    duration: 2.4,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#081410", "#123a1e", "#1d5e2a", "#2f8a36", "#5cb848", "#a8e070", "#e8ffc0"],
      belly: ["#4a3a14", "#b08a34", "#f0d878"],
      seed: 1
    }
  };
  var D13 = meta34.duration;
  var HEAD = 30;
  var LEN = 70;
  var GRID12 = new Grid(-44, -24, 88, 26);
  var SWARM4 = new Swarm();
  var TONGUE2 = hex("#e8304a");
  var DUST5 = hex("#8a7f92");
  var K = TAU / 30;
  var W3 = TAU * 2 / D13;
  function lift3(u, t) {
    const wave = Math.max(0, Math.sin(K * u - W3 * t)) ** 0.85, env = smooth(8, 18, u) * (1 - smooth(LEN - 14, LEN - 2, u));
    const neck = u < 12 ? 6 * (1 - u / 12) ** 2 : 0;
    return 7 * wave * env + neck;
  }
  var radius = (u) => u < 6 ? 3.3 : lerp(3.4, 0.6, ((u - 6) / (LEN - 6)) ** 1.3);
  var bob = (t) => 0.8 * Math.sin(W3 * t);
  function tongue2(t) {
    for (const t0 of [0.3, 1.5]) {
      const k = (t - t0) / 0.5;
      if (k >= 0 && k < 1) return Math.max(0, Math.sin(k * Math.PI * 3)) ** 0.6;
    }
    return 0;
  }
  function snake(g, C, B2, t) {
    g.clear();
    const hb = bob(t);
    for (let u = LEN; u >= 2; u -= 0.5) {
      const x = HEAD - u, r0 = radius(u), cy = -r0 - lift3(u, t) + (u < 12 ? hb * (1 - u / 12) : 0), hump = lift3(u, t);
      const slope = lift3(u + 0.5, t) - lift3(u - 0.5, t), r = r0 * Math.sqrt(1 + slope * slope);
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        const v = (y + 0.5 - cy) / r;
        if (Math.abs(v) > 1) continue;
        let c = v < -0.5 ? C[4] : v < 0.1 ? C[3] : v < 0.45 ? C[2] : v < 0.8 ? B2[1] : B2[0];
        const dm = Math.abs((u + 2) % 7 - 3.5) / 3.5 + Math.abs(v + 0.25) / 0.55;
        if (dm < 0.85 && v < 0.35 && u > 4) c = dm < 0.5 ? C[1] : C[2];
        if (v < -0.62 && hump > 4.5 && dm >= 0.85) c = hump > 6 ? C[6] : C[5];
        if (v > 0.45 && v < 0.8 && Math.floor(u) % 3 === 0) c = B2[2];
        g.set(x, y, c);
      }
    }
    const hx = HEAD + 2, hy = -9.5 + hb;
    g.shade(hx - 5, hy - 4, hx + 6, hy + 4, (x, y) => {
      const dx = (x - hx) / (x > hx ? 5.6 : 4.6), dy = (y - hy) / (3.6 - Math.max(0, x - hx) * 0.18);
      if (dx * dx + dy * dy > 1) return 0;
      if (dy > 0.55) return B2[1];
      return dy < -0.3 ? dx < 0.3 ? C[5] : C[4] : C[3];
    });
    g.line(hx - 1, hy + 1.5, hx + 5, hy + 1.2, C[1]);
    g.set(hx + 1, hy - 2, C[0]);
    g.set(hx + 2, hy - 2, B2[2]);
    g.set(hx + 1, hy - 1, B2[2]);
    g.set(hx + 2, hy - 1, C[0]);
    g.set(hx + 1, hy - 3, C[6]);
    g.set(hx + 5, hy - 1, C[1]);
    g.outline(C[0]);
  }
  function draw14(p, time, o) {
    const t = shift(time, D13, o.seed), C = fit(o.palette, 7), B2 = fit(o.belly, 3), hb = bob(t);
    const e = tongue2(t), tx = HEAD + 7.5, ty = -8.2 + hb;
    if (e > 0.05) {
      const L = 7 * e, wig = Math.sin(t * 60) * 0.6 * e;
      p.line(tx, ty, tx + L, ty + wig, TONGUE2);
      if (L > 3) p.px(tx + L + 1, ty + wig - 1, TONGUE2), p.px(tx + L + 1, ty + wig + 1, TONGUE2);
    }
    const g = GRID12;
    snake(g, C, B2, t);
    g.draw(p);
    const sw = SWARM4.begin(t);
    cycle(t, D13, 26, o.seed * 7 + 1, (r) => r.range(0.6, 1.1), (age, L, r) => {
      const born = wrap(t - age, D13), m = r.int(0, 2), u = (Math.PI + W3 * born + m * TAU) / K;
      if (u < 18 || u > LEN - 10) return;
      const x = HEAD - u + r.range(-2, 2) - r.range(6, 16) * age;
      sw.add(P.SMOKE, x, -0.5 - age * r.range(3, 8), 0, 0, age, L, DUST5, r.range(1.8, 3.4));
    });
    sw.draw(p);
    p.glow(HEAD + 3.5, -11 + hb, 4, B2[2], 0.35);
  }
  function drawBack9(p, time, o) {
    const t = shift(time, D13, o.seed), C = fit(o.palette, 7);
    for (let u = 2; u <= LEN; u += 2) {
      const h = lift3(u, t), r = radius(u);
      shadow(p, HEAD - u, -0.2, 2.2 + r * 0.4, 1.2, C[0], 0.5 * (1 - clamp(h / 10)) + 0.1);
    }
    shadow(p, HEAD + 2, -0.2, 5, 1.2, C[0], 0.35);
  }

  // vendor/pixelfx/src/fx/critters/mushroom.js
  var mushroom_exports = {};
  __export(mushroom_exports, {
    draw: () => draw15,
    drawBack: () => drawBack10,
    meta: () => meta35
  });
  var meta35 = {
    name: "Mushroom",
    desc: "A little walking mushroom steps under a broad spotted cap that lags and wobbles, shimmies loose a puff of glowing spores, hops with a squash and blinks about.",
    tags: ["critter", "mushroom", "plant", "walk", "ground", "loop"],
    size: [96, 88],
    origin: [48, 78],
    duration: 2.8,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a0a0e", "#5e1418", "#96241e", "#c83a2a", "#ec5a3c", "#ff8a60", "#ffc8a0"],
      stem: ["#5a4a36", "#a8906e", "#e8d4ac"],
      spots: ["#e8c8a8", "#fff0d8", "#ffffff"],
      seed: 1
    }
  };
  var D14 = meta35.duration;
  var GRID13 = new Grid(-22, -44, 44, 46);
  var DUST6 = hex("#8a7f92");
  var T_SHIMMY = 1.15;
  var T_HOP = 2.05;
  var HOP_T = 0.42;
  var HOP2 = 6;
  var CAP_Y = -20;
  var RX2 = 16.5;
  var RY = 13.5;
  var SPOTS = [[-7.5, -8.2, 2.9], [1.5, -10.4, 2.4], [8.6, -6.6, 2.7], [-0.6, -4.4, 1.9], [-12.2, -4.2, 1.5], [12.6, -3.4, 1.4]];
  function pose3(t) {
    const p = t / D14 * TAU * 2, shimAge = wrap(t - T_SHIMMY, D14);
    const shim = shimAge < 1.05 ? Math.exp(-shimAge * 4.4) * Math.sin(shimAge * TAU * 3) : 0;
    const hq = seg(t, T_HOP, T_HOP + HOP_T), air = hq > 0 && hq < 1;
    const hopY = air ? -HOP2 * 4 * hq * (1 - hq) : 0;
    const landAge = wrap(t - (T_HOP + HOP_T), D14), land = landAge < 0.9;
    const sq = air ? 0.14 * Math.sin(Math.PI * hq) : land ? -0.15 * spring(landAge, 2.6, 6.5) : 0;
    const topShift = sq * 9;
    const lag = Math.sin(p - 0.7) * (air || land ? 0.35 : 1);
    const capLagY = air ? 1.9 * Math.sin(Math.PI * hq) * (hq < 0.55 ? 1 : -0.8) : land ? 2 * spring(landAge, 3.2, 5.5) : 0;
    return {
      p,
      shimAge,
      shim,
      air,
      hq,
      landAge,
      land,
      sq,
      topShift,
      by: -1.6 * Math.abs(Math.sin(p)) + hopY,
      capDx: 1 * lag + 2.6 * shim,
      capDy: 1.1 * lag + 2.2 * shim + capLagY,
      capSq: 0.045 * lag + 0.05 * Math.abs(shim) - 0.05 * sq,
      blink: t > 0.72 && t < 0.8 || t > 2.52 && t < 2.6,
      look: t < 0.7 ? 0 : t < 1.45 ? 1 : t < 2.3 ? -1 : 0
    };
  }
  function mushroom(g, C, St, Sp, Pz) {
    g.clear();
    const by = Pz.by, airK = Pz.air ? Math.sin(Math.PI * Pz.hq) : 0;
    for (const s of [-1, 1]) {
      const ph = Pz.p + (s < 0 ? 0 : Math.PI), lift4 = Math.max(0, Math.sin(ph)) * 2.4 + airK * 2.2;
      const fx = s * (4.6 - airK * 1) + Math.cos(ph) * 0.8 * (1 - airK), fy = by - 1.2 - lift4;
      g.ellipse(fx, fy, 3.1, 1.8, (nx, ny) => ny < -0.3 ? St[2] : ny > 0.4 ? St[0] : St[1]);
      g.set(fx - 0.8, fy - 1.2, St[2]);
    }
    const top = -21 + by + Pz.topShift, bot = by - 0.4;
    g.shade(-11, top - 1, 11, bot + 2, (x, y) => {
      if (y < top || y > bot) return 0;
      const v = (bot - y) / (bot - top), hw = (lerp(7.3, 5.1, v) - (y > bot - 2 ? 2.4 * (y - (bot - 2)) ** 2 : 0)) * (1 - Pz.sq * 0.8);
      if (Math.abs(x) > hw) return 0;
      const u = x / hw;
      let i = u < -0.35 ? 2 : u > 0.45 ? 0 : 1;
      if (y < top + 4.5) i = Math.min(i, 1);
      if (y < top + 1.5) i = 0;
      return St[i];
    });
    for (const s of [-1, 1]) {
      const ax = s * (7.7 + airK * 1.4), ay = -11.5 + by + Pz.topShift * 0.6 + Math.sin(Pz.p * 2 + (s < 0 ? 0 : 1.4)) * 0.7 * (1 - airK) - airK * 2;
      g.ellipse(ax, ay, 1.8, 1.4, St[1]);
      g.set(ax - 0.6, ay - 0.6, St[2]);
    }
    const cx = Pz.capDx, base = CAP_Y + Pz.capDy + by + Pz.topShift;
    const rx = RX2 * (1 + Pz.capSq * 0.55), ry = RY * (1 - Pz.capSq);
    const inC = (x, y) => {
      if (y > base || y < base - ry) return false;
      const dx = (x - cx) / rx, dy = (y - base) / ry;
      return dx * dx + dy * dy <= 1;
    };
    g.shade(-21, base - ry - 1, 21, base + 3, (x, y) => {
      if (y > base) {
        const u = (x - cx) / (rx * 0.74), v = (y - base) / 1.8;
        if (u * u + v * v > 1) return 0;
        if (v > 0.55) return C[0];
        return Math.round((x - cx) / 2) & 1 ? C[1] : C[2];
      }
      if (!inC(x, y)) return 0;
      let i = 3;
      if (!inC(x + 2.8, y + 1.8)) i = 1;
      else if (!inC(x + 1.4, y + 0.9) && x > cx - 2) i = 2;
      if (!inC(x - 2.6, y - 2.6)) i = 5;
      if (!inC(x - 1.1, y - 1.1) && y < base - ry * 0.4) i = 6;
      if (i === 3 && inC(x - 4.5, y - 4.5)) i = 4;
      let sc = 0;
      for (const [sdx, sdy, sr] of SPOTS) {
        const sx = cx + sdx * (rx / RX2), sy = base + sdy * (ry / RY), d = Math.hypot(x - sx, y - sy);
        if (d <= sr) {
          sc = d < sr * 0.42 ? Sp[2] : d > sr - 0.9 && (x > sx || y > sy) ? Sp[0] : Sp[1];
          break;
        }
      }
      return sc || C[i];
    });
    const ey = Math.round(-14 + by + Pz.topShift * 0.6), ex = Pz.look;
    for (const s of [-1, 1]) {
      const x = s < 0 ? -3.6 : 1.6;
      if (Pz.blink) {
        g.set(x, ey + 1, C[0]);
        g.set(x + 1, ey + 1, C[0]);
      } else {
        for (let k = 0; k < 3; k++) g.set(x, ey + k, C[0]), g.set(x + 1, ey + k, C[0]);
        g.set(x + (ex < 0 ? 0 : 1), ey + (ex > 0 ? 1 : 0), Sp[2]);
        g.set(x + 1, ey, Sp[2]);
      }
    }
    g.set(-5, ey + 4, C[4]);
    g.set(4, ey + 4, C[4]);
    const my = Math.round(-10.5 + by + Pz.topShift * 0.6);
    g.set(-1, my, St[0]);
    g.set(0, my + 1, St[0]);
    g.set(1, my, St[0]);
    g.outline(C[0]);
    return { cx, base, rx, ry };
  }
  function draw15(p, time, o) {
    const t = shift(time, D14, o.seed), C = fit(o.palette, 7), St = fit(o.stem, 3), Sp = fit(o.spots, 3), Pz = pose3(t);
    const g = GRID13;
    const cap = mushroom(g, C, St, Sp, Pz);
    g.draw(p);
    cycle(t, D14, 6, o.seed * 5 + 1, (r) => r.range(1.1, 1.8), (age, L, r, i) => {
      const k = age / L, s = r.sign(), x0 = cap.cx + r.range(3, 13) * s, y0 = cap.base - 0.5;
      const x = x0 + s * (2 + 7 * k) * k + Math.sin(age * 2.2 + i * 1.3) * 1.6;
      const y = y0 - r.range(3, 9) * age - 1.5 * age * age;
      const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.4), big = r.chance(0.35), rr = big ? 1.8 : 1.2;
      p.disc(x, y, rr, Sp[1], (d) => 0.3 * a * (1 - d * 0.5));
      p.dot(x, y, Sp[2], a * 0.85);
      p.glow(x, y, rr * 3 + 3, Sp[1], 0.3 * a);
    });
    if (Pz.shimAge < 0.95) {
      const k = Pz.shimAge / 0.95;
      for (let i = 0; i < 9; i++) {
        const r = rng(o.seed, i, 77), s = r.sign(), sp = r.range(10, 34), up = r.range(-15, 3);
        const x = cap.cx + s * (4 + r.range(0, 11)) + s * sp * (1 - Math.exp(-Pz.shimAge * 3.4)) / 3.4 + Math.sin(Pz.shimAge * 4 + i * 1.7) * 1.4;
        const y = cap.base - 0.5 + r.range(-1.5, 1.5) + up * Pz.shimAge - 3.5 * Pz.shimAge * Pz.shimAge;
        const a = Math.min(1, Pz.shimAge * 9) * Math.min(1, (1 - k) * 2.5), rr = r.range(1, 2.1);
        p.disc(x, y, rr, Sp[1], (d) => 0.24 * a * (1 - d * 0.5));
        p.dot(x, y, Sp[2], a * 0.85);
        p.glow(x, y, rr * 3 + 3, Sp[1], 0.2 * a);
      }
    }
    if (Pz.landAge < 0.6) {
      const k = Pz.landAge / 0.6, a0 = Math.min(1, Pz.landAge * 12) * Math.min(1, (1 - k) * 2.2);
      for (let i = 0; i < 8; i++) {
        const r = rng(o.seed, i, 211), s = r.sign(), sp = r.range(10, 26);
        const x = s * (3 + r.range(0, 8) + sp * (1 - Math.exp(-Pz.landAge * 4)) / 4), y = -1.2 - r.range(0.5, 3) * Pz.landAge;
        p.disc(x, y, r.range(1.4, 2.6), DUST6, (d) => 0.24 * a0 * (1 - d * 0.5));
      }
      for (let i = 0; i < 4; i++) {
        const r = rng(o.seed, i, 313), s = r.sign(), x = s * r.range(2, 9) + Math.sin(Pz.landAge * 5 + i) * 1.2, y = -3 - r.range(4, 12) * Pz.landAge;
        p.dot(x, y, Sp[2], a0 * 0.9);
        p.glow(x, y, 6, Sp[1], 0.24 * a0);
      }
    }
    p.glow(cap.cx, cap.base - cap.ry * 0.5, 40, C[3], 0.18);
    p.glow(cap.cx, cap.base - 1, 16, Sp[1], 0.12 + 0.2 * Math.abs(Pz.shim) + 0.15 * (Pz.air ? Math.sin(Math.PI * Pz.hq) : 0));
    p.glow(cap.cx, cap.base - cap.ry * 0.55, 24, Sp[1], 0.1 + 0.14 * Math.abs(Pz.shim));
  }
  function drawBack10(p, time, o) {
    const t = shift(time, D14, o.seed), C = fit(o.palette, 7), Pz = pose3(t), hgt = Math.min(1, -Pz.by / HOP2);
    shadow(p, 0, 0, 12.5 * (1 - 0.3 * hgt), 1.8, C[0], 0.55 - 0.2 * hgt);
    p.glow(0, -2, 26, C[4], 0.1);
  }

  // vendor/pixelfx/src/fx/critters/spider.js
  var spider_exports = {};
  __export(spider_exports, {
    draw: () => draw16,
    drawBack: () => drawBack11,
    meta: () => meta36
  });
  var meta36 = {
    name: "Spider",
    desc: "A fuzzy spider skitters on eight legs, a glowing hourglass on its abdomen: it glances, blinks, then springs forward with fangs bared, landing in dust as its hourglass flashes.",
    tags: ["critter", "spider", "bug", "monster", "ground", "loop"],
    size: [104, 64],
    origin: [52, 54],
    duration: 2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#120a1a", "#241436", "#3c2258", "#5c3682", "#8454b0", "#b088d8", "#e8d0ff"],
      accent: ["#4a0a0a", "#d8281c", "#ff9a48"],
      seed: 1
    }
  };
  var D15 = meta36.duration;
  var GRID14 = new Grid(-28, -30, 56, 32);
  var DUST7 = hex("#8a7f92");
  var FOOT = [-20, -11, 9, 17];
  var HIP = [-7, -3, 5, 8];
  var T_LEAP = 0.86;
  var LEAP_T = 0.36;
  var HOP3 = 7;
  function pose4(t) {
    const a = t / D15 * TAU, p = a * 2;
    const q = seg(t, T_LEAP, T_LEAP + LEAP_T), air = q > 0 && q < 1;
    const landAge = wrap(t - (T_LEAP + LEAP_T), D15), land = landAge < 0.75;
    const hop = air ? -HOP3 * 4 * q * (1 - q) : 0;
    const dip = land ? -2.2 * spring(landAge, 2.6, 6.5) : 0;
    return {
      a,
      p,
      q,
      air,
      landAge,
      land,
      bx: 4.2 * Math.sin(a) + (air ? 5 * Math.sin(Math.PI * q) : 0),
      by: -0.9 * Math.abs(Math.sin(p)) + hop + dip,
      tuck: air ? Math.sin(Math.PI * q) : 0,
      blink: t > 0.38 && t < 0.46 || t > 1.66 && t < 1.74,
      look: t < 0.32 ? 0 : t < 1.25 ? 1 : t < 1.7 ? -1 : 0,
      fang: air ? Math.sin(Math.PI * q) : 0,
      flash: t > T_LEAP + LEAP_T && t < T_LEAP + LEAP_T + 0.18 ? Math.sin(Math.PI * seg(t, T_LEAP + LEAP_T, T_LEAP + LEAP_T + 0.18)) : 0
    };
  }
  function leg(g, cols, hx, hy, fx, fy, lift4) {
    const kx = lerp(hx, fx, 0.42), ky = hy - 6.6 - lift4 * 0.35;
    g.tube([[hx, hy], [kx, ky], [fx, fy]], (u) => lerp(1.25, 0.65, u), (u, v) => v > 0.6 ? cols[0] : u < 0.55 ? cols[2] : cols[1]);
    g.set(fx, fy - 1, cols[2]);
  }
  function body2(g, C, A, Pz) {
    const { bx, by, look: look2, blink, fang } = Pz;
    for (const [ox, oy] of [[-12.4, -9], [-12, -11.4]]) g.ellipse(bx + ox, by + oy, 1.6, 1.3, C[2]);
    g.ellipse(bx - 3.5, by - 11.5, 9.6, 7.6, (nx, ny) => {
      const l = nx * -0.55 + ny * -0.62;
      return l > 0.42 ? C[5] : l > 0.12 ? C[4] : nx * 0.5 + ny * 0.55 > 0.35 ? C[2] : C[3];
    });
    g.shade(bx - 12, by - 18, bx + 5, by - 5, (x, y) => {
      const dx = x - (bx - 3.5), dy = y - (by - 11.5), w = 2.6 * (1 - Math.abs(dy) / 4.2);
      if (Math.abs(dy) > 4.2 || Math.abs(dx) > w) return 0;
      if (Math.abs(dx) > w - 0.8) return A[0];
      return Math.abs(dx) < w * 0.45 ? A[2] : A[1];
    });
    g.ellipse(bx + 7.4, by - 10.2, 5.6, 4.8, (nx, ny) => {
      const l = nx * -0.55 + ny * -0.62;
      return l > 0.4 ? C[5] : l > 0.1 ? C[4] : nx * 0.5 + ny * 0.55 > 0.35 ? C[2] : C[3];
    });
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2, hx = bx - 3.5 + u * 5, hy = by - 11.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 7.2;
      g.line(hx, hy, hx + Math.sin(Pz.p + i * 0.9) * 0.9, hy - 2.2, C[4]);
    }
    const e1x = bx + 9.4, e1y = by - 11.2, e2x = bx + 11.8, e2y = by - 10.6;
    if (blink) {
      g.line(e1x, e1y + 1, e1x + 1.6, e1y + 1, C[0]);
      g.line(e2x, e2y + 1, e2x + 1.4, e2y + 1, C[0]);
    } else {
      for (const [ex, ey, w] of [[e1x, e1y, 2], [e2x, e2y, 2]]) {
        for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < w; xx++) g.set(ex + xx, ey + yy, C[0]);
        g.set(ex + (look2 < 0 ? 0 : 1), ey + (look2 > 0 ? 1 : 0), A[2]);
      }
      g.set(e1x + 2.4, e1y - 2.4, C[0]);
      g.set(e1x + 3.6, e1y - 1.8, C[0]);
      g.set(e1x + 2.8, e1y - 3.4, A[2]);
    }
    const fw = Math.sin(Pz.p * 2) * 0.5 + fang * 1;
    g.line(bx + 9.4, by - 7.2, bx + 9.7 + fw, by - 5.2 - fang * 0.6, C[2]);
    g.line(bx + 11.6, by - 7, bx + 11.9 + fw, by - 5 - fang * 0.6, C[2]);
    g.set(bx + 9.7 + fw, by - 5.2 - fang * 0.6, A[1]);
    g.set(bx + 11.9 + fw, by - 5 - fang * 0.6, A[1]);
    g.set(bx + 10.8, by - 5.6 - fang * 0.6, A[2]);
  }
  function draw16(p, time, o) {
    const t = shift(time, D15, o.seed), C = fit(o.palette, 7), A = fit(o.accent, 3), Pz = pose4(t);
    const g = GRID14, { bx, by, p: gp } = Pz, tk = Pz.tuck;
    g.clear();
    for (let i = 0; i < 4; i++) {
      const ph = gp + i % 2 * Math.PI + Math.PI / 2, lift4 = Math.max(0, Math.sin(ph)) * 2.2 * (1 - tk);
      const fx = lerp(bx + FOOT[i] + Math.cos(ph) * 2.2 + 0.8, bx + HIP[i] * 1.5 + 0.6, tk);
      const fy = lerp(-0.5 - lift4, by - 5.5, tk);
      leg(g, [C[1], C[2], C[2]], bx + HIP[i] + 0.6, by - 9.2, fx, fy, lift4);
    }
    body2(g, C, A, Pz);
    for (let i = 0; i < 4; i++) {
      const ph = gp + i % 2 * Math.PI, lift4 = Math.max(0, Math.sin(ph)) * 2.4 * (1 - tk);
      const fx = lerp(bx + FOOT[i] + Math.cos(ph) * 2.4, bx + HIP[i] * 1.6, tk);
      const fy = lerp(-0.4 - lift4, by - 5, tk);
      leg(g, [C[2], C[3], C[5]], bx + HIP[i], by - 9, fx, fy, lift4);
    }
    g.outline(C[0]);
    g.draw(p);
    cycle(t, D15, 5, o.seed * 3 + 1, (r) => r.range(0.5, 0.9), (age, L, r, i) => {
      const k = age / L, x = bx + r.range(-17, 17) + r.range(-4, 4) * age, y = -1.2 - r.range(1, 4) * age;
      const a = Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.4);
      p.disc(x, y, r.range(1.4, 2.6), DUST7, (d) => 0.26 * a * (1 - d * 0.5));
    });
    if (Pz.landAge < 0.55) {
      const k = Pz.landAge / 0.55, a0 = Math.min(1, Pz.landAge * 14) * Math.min(1, (1 - k) * 2.2);
      for (let i = 0; i < 10; i++) {
        const r = rng(o.seed, i, 613), s = r.sign(), sp = r.range(10, 28);
        const x = bx + s * (5 + r.range(0, 8) + sp * (1 - Math.exp(-Pz.landAge * 4)) / 4), y = -1.2 - r.range(0.4, 2.6) * Pz.landAge;
        p.disc(x, y, r.range(1.4, 2.8), DUST7, (d) => 0.26 * a0 * (1 - d * 0.5));
      }
    }
    p.glow(bx - 3.5, by - 11.5, 18 + 8 * Pz.flash, A[1], 0.15 + 0.24 * Pz.flash);
    p.glow(bx + 10.6, by - 11, 9, A[2], 0.22 + 0.5 * Pz.flash);
    p.glow(bx, by - 12, 30, C[3], 0.1);
    if (Pz.flash > 0.05) sparkle(p, bx + 10.8, by - 11, 1 + 2 * Pz.flash, A[2], C[6], 0.55 * Pz.flash);
  }
  function drawBack11(p, time, o) {
    const t = shift(time, D15, o.seed), C = fit(o.palette, 7), Pz = pose4(t), hgt = Math.min(1, Math.max(0, (-Pz.by - 1) / HOP3));
    shadow(p, Pz.bx, 0, 15 * (1 - 0.3 * hgt), 2, C[0], 0.5 - 0.2 * hgt);
    p.glow(Pz.bx, -1, 22, C[4], 0.06);
  }

  // vendor/pixelfx/src/fx/critters/crab.js
  var crab_exports = {};
  __export(crab_exports, {
    draw: () => draw17,
    drawBack: () => drawBack12,
    meta: () => meta37
  });
  var meta37 = {
    name: "Crab",
    desc: "A crab scuttles side to side, eyestalks swaying: each claw lifts and snaps shut with a glint while a wobbling bubble drifts up, pops, and sand puffs under its feet.",
    tags: ["critter", "crab", "animal", "sea", "walk", "ground", "loop"],
    size: [104, 72],
    origin: [52, 60],
    duration: 2.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a0a0c", "#5e1414", "#96261c", "#c84026", "#ee6a3a", "#ffa068", "#ffd8b0"],
      belly: ["#6a4a3a", "#c89878", "#f8e0c0"],
      seed: 1
    }
  };
  var D16 = meta37.duration;
  var GRID15 = new Grid(-34, -40, 68, 42);
  var DUST8 = hex("#b8a08a");
  var T_L = 0.38;
  var T_R = 1.28;
  var T_BLOW = 0.72;
  var T_POP = 1.42;
  var BL = T_POP - T_BLOW;
  var BUB = ["#ffffff", "#d8f4ff", "#7ab8d8", "#2e5a78"].map(hex);
  function clawAt(t, t0) {
    const u = wrap(t - t0, D16);
    if (u < 0.2) {
      const k = ease.outCubic(u / 0.2);
      return { lift: k, gap: k, snap: 0 };
    }
    if (u < 0.28) {
      const k = (u - 0.2) / 0.08;
      return { lift: 1 - ease.inCubic(k), gap: 1 - ease.inCubic(k), snap: k };
    }
    const b = u < 0.46 ? Math.sin(Math.PI * (u - 0.28) / 0.18) * 0.22 : 0;
    return { lift: -b, gap: 0, snap: 0 };
  }
  function bubAt(bAge, mx, my) {
    const r = 1.1 + 2.9 * ease.outCubic(Math.min(1, bAge / 0.26));
    return { x: mx + 2 * Math.sin(bAge * 5.2) + bAge * 2.2, y: my - 2.4 - bAge * 26, r, wob: 0.06 * Math.sin(bAge * 9) };
  }
  function pose5(t) {
    const a = t / D16 * TAU, p = a * 2;
    const bx = 6.2 * Math.sin(a), by = -1.1 * Math.abs(Math.sin(p)), mx = bx + 6.8, my = by - 10.4;
    const bAge = wrap(t - T_BLOW, D16), alive = bAge < BL;
    const bub = alive ? bubAt(bAge, mx, my) : null;
    const end = bubAt(BL, 6.2 * Math.sin(T_POP / D16 * TAU) + 6.8, -1.1 * Math.abs(Math.sin(T_POP / D16 * TAU * 2)) - 10.4);
    return {
      a,
      p,
      bx,
      by,
      mx,
      my,
      bub,
      pop: wrap(t - T_POP, D16),
      popX: end.x,
      popY: end.y,
      L: clawAt(t, T_L),
      R: clawAt(t, T_R),
      blink: t > 0.1 && t < 0.16 || t > 1.76 && t < 1.84,
      // eyes follow the bubble up while it's out, otherwise glance around
      look: alive ? clamp(Math.round((bub.x - (bx + 5.6)) / 3), -1, 1) : Math.cos(a) > 0.25 ? 1 : Math.cos(a) < -0.25 ? -1 : 0,
      lookY: alive && bub.y < my - 9 ? -1 : 0
    };
  }
  var inShell = (x, y, cx, cy, rx, ry) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    return nx * nx + ny * ny <= 1 && ny <= 0.62;
  };
  function legs(g, C, Pz) {
    const { bx, by, p } = Pz;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const ph = p * 2 + i * 1.9 + (s > 0 ? 0 : Math.PI), lift4 = Math.max(0, Math.sin(ph)) * 2;
        const hx = bx + s * 8.5, hy = by - 12.5 + i * 2;
        const fx = bx + s * (15.5 + i * 2.4) + s * 1.6 * Math.sin(ph), fy = -0.4 - lift4;
        const kx = lerp(hx, fx, 0.5), ky = by - 8.6 + i * 1.3 - lift4 * 0.35;
        g.tube([[hx, hy], [kx, ky], [fx, fy]], (u) => lerp(1.4, 0.65, u), (u, v) => v > 0.6 ? C[1] : u < 0.55 ? C[4] : C[3]);
        g.set(fx, fy - 1, C[5]);
      }
  }
  function shell2(g, C, B2, Pz) {
    const { bx, by, a } = Pz, cx = bx, cy = by - 16.5, rx = 14.2, ry = 10.8;
    g.ellipse(cx, cy + ry * 0.58, 11, 3.4, (nx, ny) => {
      if (Math.abs(nx * 11 % 3.6) < 0.5) return B2[0];
      return ny > 0.3 ? B2[1] : B2[2];
    });
    const gx = cx - 5.6 + 2.8 * Math.sin(a), gy = cy - 6.6 - 1.4 * Math.cos(a);
    g.shade(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2, (x, y) => {
      if (!inShell(x, y, cx, cy, rx, ry)) return 0;
      const nx = (x - cx) / rx, ny = (y - cy) / ry, l = nx * -0.55 + ny * -0.62;
      let i = l > 0.45 ? 5 : l > 0.15 ? 4 : nx * 0.55 + ny * 0.6 > 0.35 ? 2 : 3;
      for (const [px, py] of [[-6.5, -21.5], [0.5, -24.5], [7, -21.5]]) {
        const d = Math.hypot(x - cx - px, y - cy - py);
        if (d < 1.9) i = d < 1 ? 6 : 5;
      }
      if (nx < 0.3 && !inShell(x - 1.2, y - 1.4, cx, cy, rx, ry)) i = 6;
      const gd = Math.hypot((x - gx) * 1, (y - gy) * 1.5);
      if (gd < 1.5 && ny < -0.1) i = 6;
      return C[i];
    });
    for (let x = Math.floor(cx - rx * 0.92); x <= Math.ceil(cx + rx * 0.92); x++) {
      const nx = (x + 0.5 - cx) / rx;
      if (nx * nx + 0.62 * 0.62 > 1) continue;
      g.set(x, cy + ry * 0.62, C[1]);
    }
  }
  function stalks(g, C, Pz) {
    const { bx, by, blink, look: look2, lookY } = Pz, sway = -bx * 0.3 + Math.sin(Pz.p + 0.6) * 0.6, bob2 = Math.sin(Pz.p) * 0.6;
    for (const s of [-1, 1]) {
      const bxs = bx + s * 4.6, bys = by - 25.8, ex = Math.round(bx + s * 5.6 + sway), ey = Math.round(by - 32 + bob2 + lookY * 1.2);
      g.line(bxs, bys, ex + 1, ey + 2, C[4]);
      g.line(bxs + s, bys, ex + 1 + s, ey + 2, C[2]);
      if (blink) g.line(ex, ey + 2, ex + 2, ey + 2, C[0]);
      else {
        for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 3; xx++) g.set(ex + xx, ey + yy, C[0]);
        g.set(ex + 1, ey + 1, C[2]);
        g.set(ex + (look2 < 0 ? 0 : look2 > 0 ? 2 : 1), ey + (lookY < 0 ? 0 : lookY > 0 ? 2 : 1), C[6]);
        g.set(ex + 1, ey - 1, C[6]);
      }
    }
  }
  function claw(g, C, B2, Pz, s, st) {
    const { bx, by, a } = Pz;
    const ccx = bx + s * 21.5, ccy = by - 24.5 - st.lift * 3.6 + Math.sin(a * 2 + (s > 0 ? 0.8 : 2.2)) * 0.7;
    const sx = bx + s * 12.2, sy = by - 17.2;
    g.tube(
      [[sx, sy], [bx + s * 17, by - 20.5 - st.lift * 1.6], [ccx - s * 2.2, ccy + 1.4]],
      (u) => lerp(1.9, 1.3, u),
      (u, v) => v > 0.6 ? C[1] : u < 0.5 ? C[4] : C[3]
    );
    g.ellipse(ccx, ccy, 4.7, 4, (nx, ny) => {
      const l = nx * -0.55 + ny * -0.62;
      return l > 0.45 ? C[5] : l > 0.1 ? C[4] : nx * 0.55 + ny * 0.6 > 0.35 ? C[2] : C[3];
    });
    g.set(ccx - 1.5, ccy - 2.2, C[6]);
    g.tube(
      [[ccx + s * 2, ccy + 1.5], [ccx + s * 7.4, ccy + 0.4]],
      (u) => lerp(1.55, 0.65, u),
      (u, v) => v > 0.6 ? C[1] : u < 0.6 ? C[4] : C[3]
    );
    g.tube(
      [[ccx + s * 2, ccy - 1.5], [ccx + s * 7.4, ccy - 1.9 - st.gap * 4.2]],
      (u) => lerp(1.55, 0.65, u),
      (u, v) => v > 0.6 ? C[1] : u < 0.6 ? C[5] : C[4]
    );
    g.set(ccx - s * 1.6, ccy - 1.8, B2[2]);
    return { tx: ccx + s * 8.2, ty: ccy - 0.8, snap: st.snap };
  }
  function draw17(p, time, o) {
    const t = shift(time, D16, o.seed), C = fit(o.palette, 7), B2 = fit(o.belly, 3), Pz = pose5(t);
    const g = GRID15, { bx, by } = Pz;
    g.clear();
    legs(g, C, Pz);
    shell2(g, C, B2, Pz);
    stalks(g, C, Pz);
    const cL = claw(g, C, B2, Pz, -1, Pz.L), cR = claw(g, C, B2, Pz, 1, Pz.R);
    g.outline(C[0]);
    g.draw(p);
    cycle(t, D16, 5, o.seed * 7 + 1, (r) => r.range(0.5, 0.85), (age, L, r, i) => {
      const k = age / L, x = bx + r.range(-17, 17) + r.range(-4, 4) * age, y = -1.2 - r.range(1, 4) * age;
      const a = Math.min(1, k * 7) * Math.min(1, (1 - k) * 2.4);
      p.disc(x, y, r.range(1.5, 2.8), DUST8, (d) => 0.26 * a * (1 - d * 0.5));
    });
    if (Pz.bub) {
      const b = Pz.bub;
      bubble(p, b.x, b.y, b.r, BUB, 0.92, b.wob);
      p.glow(b.x, b.y, 8 + b.r * 2.4, BUB[1], 0.2);
    }
    if (Pz.pop < 0.32) {
      const k = Pz.pop / 0.32, out = ease.outCubic(k), fade = (1 - k) * (1 - k);
      for (let i = 0; i < 6; i++) {
        const an = i / 6 * TAU + 0.5, d = 2.2 + 7.5 * out;
        p.dot(Pz.popX + Math.cos(an) * d, Pz.popY + Math.sin(an) * d - 2.5 * k, i % 2 ? BUB[1] : BUB[0], fade);
      }
      sparkle(p, Pz.popX, Pz.popY, 1 + 2.2 * fade, BUB[0], BUB[1], 0.75 * fade);
      p.glow(Pz.popX, Pz.popY, 12, BUB[1], 0.42 * fade);
    }
    for (const c of [cL, cR]) {
      if (c.snap > 0) {
        const k = Math.sin(Math.PI * c.snap);
        sparkle(p, c.tx, c.ty, 1 + 2.6 * k, C[6], B2[2], 0.6 * k);
        p.glow(c.tx, c.ty, 12, C[5], 0.5 * k);
      }
      p.glow(c.tx - 4, c.ty - 2, 10, C[4], 0.12);
    }
    p.glow(bx, by - 15, 36, C[4], 0.16);
    p.glow(bx, by - 31, 12, C[6], 0.14);
  }
  function drawBack12(p, time, o) {
    const t = shift(time, D16, o.seed), C = fit(o.palette, 7), Pz = pose5(t);
    shadow(p, Pz.bx, 0, 17, 2.4, C[0], 0.52);
    p.glow(Pz.bx, -1, 26, C[4], 0.08);
  }

  // vendor/pixelfx/src/fx/critters/turtle.js
  var turtle_exports = {};
  __export(turtle_exports, {
    draw: () => draw18,
    drawBack: () => drawBack13,
    meta: () => meta38
  });
  var meta38 = {
    name: "Turtle",
    desc: "A turtle ambles in place, its plated shell catching the light: it stretches its head out, blinks, wags its tail, then pulls its head in and pops it back out with a bounce.",
    tags: ["critter", "turtle", "reptile", "animal", "walk", "ground", "loop"],
    size: [112, 72],
    origin: [56, 62],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#0a1a10", "#143a22", "#1e5c30", "#2c8440", "#48ac58", "#8ad078", "#d0f0b0"],
      skin: ["#2a3a14", "#5a7a24", "#9ab840", "#d8e878"],
      belly: ["#6a5a2a", "#c8a850", "#f0d888"],
      seed: 1
    }
  };
  var D17 = meta38.duration;
  var GRID16 = new Grid(-30, -36, 60, 38);
  var DUST9 = hex("#b8a08a");
  var CX = -2;
  var YB = -8.5;
  var RX3 = 15.5;
  var RY2 = 12.8;
  var T_IN = 1;
  var IN_T = 0.3;
  var T_OUT = 1.62;
  var OUT_T = 0.22;
  var SCUTES = [[-9.5, -10.5], [-0.5, -13], [8.5, -10.5], [-12, -4.5], [-4, -6], [4.5, -6], [11.5, -4], [-8.5, 0.8], [0, 0.3], [8.5, 0.8]];
  function pose6(t) {
    const a = t / D17 * TAU, p = a * 2;
    const retract = ease.inOutSine(seg(t, T_IN, T_IN + IN_T)) * (1 - ease.inOutSine(seg(t, T_OUT, T_OUT + OUT_T)));
    const popAge = wrap(t - (T_OUT + OUT_T), D17), pop = popAge < 1 ? 4.4 * spring(popAge, 1.8, 4.6) : 0;
    return {
      a,
      p,
      retract,
      popAge,
      pop,
      by: -0.9 * Math.abs(Math.sin(p)) + 0.9 * retract,
      out: 2.2 * Math.sin(a) * (1 - retract) - 11 * retract + pop,
      hbob: Math.sin(a * 2 + 0.6) * 0.8 * (1 - retract),
      blink: retract > 0.45 || t > 2.3 && t < 2.39,
      look: Math.cos(a) > 0.3 ? 1 : Math.cos(a) < -0.3 ? -1 : 0,
      wag: Math.sin(a * 2 + 1) * 1.3 * (1 - retract)
    };
  }
  var inDome = (x, y, by) => {
    if (y > YB + by) return false;
    const dx = (x - CX) / RX3, dy = (y - YB - by) / RY2;
    return dx * dx + dy * dy <= 1;
  };
  function leg2(g, S, x, lift4, dark) {
    g.ellipse(x, -3.4 - lift4 * 0.5, 3.1, 3.8, (nx, ny) => {
      if (ny > 0.4) return dark ? S[0] : S[1];
      return nx < -0.15 ? dark ? S[2] : S[3] : dark ? S[1] : S[2];
    });
    g.line(x - 1.4, -0.6 - lift4 * 0.5, x + 1.4, -0.6 - lift4 * 0.5, dark ? S[0] : S[1]);
    g.line(x - 0.6, -1.6 - lift4 * 0.5, x + 0.6, -1.6 - lift4 * 0.5, dark ? S[1] : S[2]);
  }
  function shell3(g, C, B2, Pz) {
    const by = Pz.by, cx = CX, yb = YB + by;
    g.ellipse(cx, yb + 0.6, RX3 * 0.97, 2.6, (nx, ny) => {
      if (ny > 0.35) return Math.floor((nx + 1) * 6) % 2 ? B2[0] : B2[1];
      return ny > -0.2 ? B2[1] : B2[2];
    });
    const gx = cx - 7 + 4.5 * Math.sin(Pz.a), gy = yb - RY2 * 0.66;
    g.shade(cx - RX3 - 1, yb - RY2 - 1, cx + RX3 + 1, yb + 1, (x, y) => {
      if (!inDome(x, y, by)) return 0;
      const nx = (x - cx) / RX3, ny = (y - yb) / RY2, l = nx * -0.55 + ny * -0.62;
      let i = l > 0.42 ? 5 : l > 0.12 ? 4 : nx * 0.55 + ny * 0.6 > 0.35 ? 2 : 3;
      let d1 = Infinity, d2 = Infinity;
      for (const [sx, sy] of SCUTES) {
        const d = Math.hypot(x - cx - sx, y - yb - sy);
        if (d < d1) d2 = d1, d1 = d;
        else if (d < d2) d2 = d;
      }
      if (d2 - d1 < 0.85) i = Math.min(i, l > 0.15 ? 2 : 1);
      else if (d1 < 1.7) i = Math.min(6, i + 1);
      if (nx < 0.25 && !inDome(x - 1.2, y - 1.4, by)) i = 6;
      if (nx > 0.2 && ny > 0.1 && !inDome(x + 1.4, y + 1.2, by)) i = 1;
      if (Math.hypot(x - gx, (y - gy) * 1.4) < 1.2) i = 6;
      return C[i];
    });
  }
  function head(g, C, S, Pz) {
    const by = Pz.by, hx = 19.5 + Pz.out, hy = -17.5 + by + Pz.hbob;
    const n0 = [CX + RX3 - 4, YB + by - 3.2], n1 = [hx - 1.5, hy + 1];
    g.tube([n0, n1], (u) => lerp(3.6, 3.1, u), (u, v) => v > 0.55 ? S[1] : S[2]);
    for (let i = 1; i <= 3; i++) {
      const u = i / 4, x = lerp(n0[0], n1[0], u), y = lerp(n0[1], n1[1], u) + 0.6;
      g.set(x, y, S[1]);
      g.set(x + 1, y - 1, S[1]);
    }
    g.shade(hx - 5.5, hy - 5.5, hx + 6, hy + 5, (x, y) => {
      const nx = (x - hx) / 5, ny = (y - hy) / 4.3;
      if (nx * nx + ny * ny > 1) return 0;
      const l = nx * -0.55 + ny * -0.62;
      let i = l > 0.42 ? 3 : l > 0.05 ? 2 : 1;
      if (ny > 0.45) i = 0;
      return S[i];
    });
    g.line(hx + 2.2, hy + 1.8, hx + 4.4, hy + 1.3, S[0]);
    g.set(hx + 3.8, hy - 0.8, S[0]);
    const ex = Math.round(hx + 1.4), ey = Math.round(hy - 1.6);
    if (Pz.blink) g.line(ex, ey + 1, ex + 1, ey + 1, S[0]);
    else {
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(ex + xx, ey + yy, C[0]);
      g.set(ex + (Pz.look < 0 ? 0 : 1), ey + (Pz.look > 0 ? 1 : 0), C[6]);
    }
    return { ex, ey, hx, hy };
  }
  function draw18(p, time, o) {
    const t = shift(time, D17, o.seed), C = fit(o.palette, 7), S = fit(o.skin, 4), B2 = fit(o.belly, 3), Pz = pose6(t);
    const g = GRID16, by = Pz.by, r = Pz.retract;
    g.clear();
    const farF = 14.5, farB = -11.5, nearF = 11.5, nearB = -14;
    const step = (ph) => ({ lift: Math.max(0, Math.sin(ph)) * 1.7 * (1 - r) + r * 1.6, dx: Math.cos(ph) * 1.7 * (1 - r) });
    const fF = step(Pz.p + Math.PI), fB = step(Pz.p), nF = step(Pz.p), nB = step(Pz.p + Math.PI);
    leg2(g, S, farF + fF.dx - r * 1.6, fF.lift, true);
    leg2(g, S, farB + fB.dx + r * 1.6, fB.lift, true);
    g.tube([[CX - RX3 + 2, YB + by - 2.6], [CX - RX3 - 4.5 + Pz.wag, YB + by - 1.4]], (u) => lerp(2.2, 0.7, u), (u, v) => v > 0.55 ? S[0] : S[2]);
    leg2(g, S, nearF + nF.dx - r * 1.6, nF.lift, false);
    leg2(g, S, nearB + nB.dx + r * 1.6, nB.lift, false);
    const eye2 = head(g, C, S, Pz);
    shell3(g, C, B2, Pz);
    g.outline(C[0]);
    g.draw(p);
    cycle(t, D17, 4, o.seed * 5 + 1, (r0) => r0.range(0.6, 1), (age, L, r0, i) => {
      const k2 = age / L, x = r0.sign() * r0.range(8, 18) + r0.sign() * 3 * age, y = -1.2 - r0.range(1, 3.5) * age;
      const a = Math.min(1, k2 * 6) * Math.min(1, (1 - k2) * 2.2);
      p.disc(x, y, r0.range(1.5, 2.8), DUST9, (d) => 0.24 * a * (1 - d * 0.5));
    });
    cycle(t, D17, 4, o.seed * 17 + 3, (r0) => r0.range(1.4, 2.2), (age, L, r0, i) => {
      const k2 = age / L, x = r0.range(-22, 16) + Math.sin(age * 1.6 + i * 1.7) * 2.2, y = -4 - k2 * r0.range(12, 22);
      const a = Math.min(1, k2 * 5) * Math.min(1, (1 - k2) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 6 + i);
      p.dot(x, y, tw > 0.8 ? C[6] : C[5], a * 0.8);
      p.glow(x, y, 6, C[5], 0.2 * a * tw);
    });
    if (Pz.popAge < 0.4) {
      const k2 = Pz.popAge / 0.4, fade = (1 - k2) * (1 - k2);
      sparkle(p, eye2.hx + 5.5, eye2.hy - 1, 1 + 2 * fade, C[6], B2[2], 0.6 * fade);
      for (let i = 0; i < 5; i++) {
        const an = i / 5 * TAU + 0.6, d = 5 + 6 * ease.outCubic(k2);
        p.dot(eye2.hx + 1 + Math.cos(an) * d, eye2.hy + Math.sin(an) * d, C[6], fade);
        p.glow(eye2.hx + 1 + Math.cos(an) * d, eye2.hy + Math.sin(an) * d, 5, C[5], 0.24 * fade);
      }
    }
    const k = Math.max(Math.sin(Math.PI * seg(t, 0.5, 0.85)), Math.sin(Math.PI * seg(t, 2.55, 2.9)));
    if (k > 0.04) sparkle(p, CX - 7.5, YB + by - RY2 * 0.72, 1 + 2 * k, C[6], B2[2], 0.55 * k);
    p.glow(eye2.ex, eye2.ey, 6, C[6], 0.25 * (1 - r));
    p.glow(CX, YB + by - 8, 40, C[3], 0.16);
    p.glow(CX, YB + by - 2, 20, B2[1], 0.08);
  }
  function drawBack13(p, time, o) {
    const t = shift(time, D17, o.seed), C = fit(o.palette, 7), Pz = pose6(t);
    shadow(p, CX + 1, 0, 18.5, 2.5, C[0], 0.52 - 0.12 * Math.abs(Pz.by));
    p.glow(CX, -1, 28, C[4], 0.08);
  }

  // vendor/pixelfx/src/fx/critters/penguin.js
  var penguin_exports = {};
  __export(penguin_exports, {
    draw: () => draw19,
    drawBack: () => drawBack14,
    meta: () => meta39
  });
  var meta39 = {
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
      seed: 1
    }
  };
  var D18 = meta39.duration;
  var GRID17 = new Grid(-22, -44, 44, 46);
  var T_SHAKE = 1.35;
  var SHAKE_T = 0.5;
  function pose7(t) {
    const a = t / D18 * TAU, p = a * 2;
    const sq = seg(t, T_SHAKE, T_SHAKE + SHAKE_T), shk = sq > 0 && sq < 1 ? Math.sin(Math.PI * sq) : 0;
    const fp = (t - T_SHAKE) * TAU * 6;
    return {
      a,
      p,
      sq,
      shk,
      fp,
      lean: 0.13 * Math.sin(p) * (1 - shk * 0.7) + 0.06 * Math.sin(fp) * shk,
      bx: 2 * Math.sin(p) + 1.1 * Math.sin(fp * 2) * shk,
      by: -1.1 * Math.abs(Math.sin(p)) - 4.2 * shk,
      flap: shk * Math.sin(fp),
      blink: shk > 0.35 || t > 2.3 && t < 2.38,
      look: t < 0.75 ? 0 : t < 1.35 ? 1 : t < 2.2 ? -1 : 0
    };
  }
  function penguin(g, C, B2, K2, Pz) {
    g.clear();
    const { bx, by, lean } = Pz, cs = Math.cos(lean), sn = Math.sin(lean), px = bx, py = -2 + by;
    const loc = (x, y) => {
      const dx = x - px, dy = y - py;
      return [dx * cs + dy * sn, -dx * sn + dy * cs + py];
    };
    const scr = (u, v) => [px + u * cs - (v - py) * sn, py + u * sn + (v - py) * cs];
    const inBody = (u, v) => (u / 10.8) ** 2 + ((v + 20) / 15.2) ** 2 <= 1;
    const inHead = (u, v) => (u / 8.6) ** 2 + ((v + 33) / 7.8) ** 2 <= 1;
    const inWhite = (u, v) => (u / 7.6) ** 2 + ((v + 16.5) / 12.4) ** 2 <= 1;
    const inFace2 = (u, v) => ((u - 3) / 3.1) ** 2 + ((v + 34) / 3.2) ** 2 <= 1 || ((u + 3) / 3.1) ** 2 + ((v + 34) / 3.2) ** 2 <= 1;
    const inAll = (u, v) => inBody(u, v) || inHead(u, v);
    const beak = (u, v) => {
      const k = (u - 1.2) / 6.4;
      if (k < 0 || k > 1) return -1;
      const cy = -31.2 + k * 0.7, hh = lerp(2, 0.25, k);
      if (Math.abs(v - cy) > hh) return -1;
      return v < cy - hh * 0.25 ? 2 : v > cy + hh * 0.45 ? 0 : 1;
    };
    for (const s of [-1, 1]) {
      const ph = Pz.p + (s < 0 ? 0 : Math.PI), lift4 = Math.max(0, Math.sin(ph)) * 2.4 * (1 - Pz.shk) + Pz.shk * 2;
      const fx = s * (4.8 - Pz.shk * 0.8) + Math.cos(ph) * 1.2 * (1 - Pz.shk), fy = -1.3 - lift4;
      g.ellipse(fx, fy, 4.1, 1.9, (nx, ny) => nx < -0.15 && ny < 0 ? K2[2] : ny > 0.4 ? K2[0] : K2[1]);
      g.line(fx + 2.2, fy, fx + 3.4, fy - 0.6, K2[2]);
    }
    const sheen2 = -3.2 + 2.4 * Math.sin(Pz.a);
    g.shade(-18, -43, 18, 1, (x, y) => {
      const [u, v] = loc(x, y);
      const bk = beak(u, v);
      if (bk >= 0) return K2[bk];
      if (!inAll(u, v)) return 0;
      const lit = !inAll(u - 1.6, v - 1.6), shade = !inAll(u + 2, v + 1.6);
      if (inWhite(u, v) || inHead(u, v) && inFace2(u, v)) {
        let i2 = shade ? 0 : lit ? 2 : 1;
        if (!inWhite(u + 2.2, v + 1.6) && !inFace2(u, v)) i2 = 2;
        if (inWhite(u, v) && Math.abs(u - sheen2) < 0.8 && v > -24 && v < -12) i2 = 2;
        return B2[i2];
      }
      let i = 3;
      if (shade) i = 1;
      else if (!inAll(u + 1.2, v + 1.2)) i = 2;
      if (lit) i = 5;
      else if (!inAll(u - 3, v - 3)) i = 4;
      return C[i];
    });
    const fl = Math.abs(Pz.flap);
    for (const s of [-1, 1]) {
      const [sx, sy] = scr(s * 9.6, -24.5);
      const [tx, ty] = scr(s * (14.6 + fl * 2.4), -17 - fl * 5.5 + s * lean * 25);
      const [mx, my] = scr(s * (12.8 + fl * 1.2), -20.5 - fl * 2.4 + s * lean * 10);
      g.tube([[sx, sy], [mx, my], [tx, ty]], (u) => lerp(2.9, 0.9, u), (u, v) => v > 0.55 ? C[1] : u < 0.55 ? C[3] : C[2]);
    }
    const [e1x, e1y] = scr(-2.9, -34), [e2x, e2y] = scr(2.9, -34);
    for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
      const X = Math.round(ex) - 1, Y = Math.round(ey) - 1;
      if (Pz.blink) g.line(X, Y + 1, X + 1, Y + 1, C[0]);
      else {
        for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(X + xx, Y + yy, C[0]);
        g.set(X + (Pz.look < 0 ? 0 : 1), Y + (Pz.look > 0 ? 1 : 0), B2[2]);
      }
    }
    g.outline(C[0]);
    return { eye: scr(2.9, -34), beak: scr(4.6, -30.6) };
  }
  function draw19(p, time, o) {
    const t = shift(time, D18, o.seed), C = fit(o.palette, 7), B2 = fit(o.belly, 3), K2 = fit(o.beak, 3), Pz = pose7(t);
    const g = GRID17;
    const pos = penguin(g, C, B2, K2, Pz);
    g.draw(p);
    cycle(t, D18, 3, o.seed * 13 + 2, (r) => r.range(1, 1.5), (age, L, r, i) => {
      const k = age / L, x = pos.beak[0] + 1.2 + age * 7.2 + Math.sin(age * 3 + i) * 1.2, y = pos.beak[1] - 0.4 - age * 3;
      const a = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2.2);
      p.disc(x, y, 1.2 + k * 2.2, B2[2], (d) => 0.26 * a * (1 - d * 0.5));
      p.glow(x, y, 7 + k * 4, B2[2], 0.15 * a);
    });
    cycle(t, D18, 6, o.seed * 9 + 1, (r) => r.range(1.3, 2.1), (age, L, r, i) => {
      const k = age / L, x = r.range(-20, 20) + Math.sin(age * 1.9 + i * 1.4) * 2.4, y = -42 + k * r.range(20, 32);
      const a = Math.min(1, k * 5) * Math.min(1, (1 - k) * 2.2), big = r.chance(0.3);
      p.dot(x, y, B2[2], a);
      if (big) p.dot(x + 1, y, B2[1], a * 0.8), p.dot(x, y + 1, B2[1], a * 0.8);
      p.glow(x, y, big ? 8 : 6, B2[2], 0.28 * a);
    });
    if (Pz.sq > 0 && Pz.sq < 1) {
      const age = t - T_SHAKE;
      for (let i = 0; i < 16; i++) {
        const r = rng(o.seed, i, 421), an = r.range(0, TAU), sp = r.range(14, 40), d = 6 + sp * (1 - Math.exp(-age * 4)) / 4;
        const x = Pz.bx + Math.cos(an) * d * 0.9, y = -24 + Math.sin(an) * d * 1.1 - age * 5;
        const a = Math.min(1, age * 12) * Math.min(1, (1 - Pz.sq) * 2.4), big = i % 3 === 0;
        p.disc(x, y, big ? 1.6 : 1, B2[2], (dd) => 0.5 * a * (1 - dd * 0.4));
        p.glow(x, y, big ? 8 : 6, B2[2], 0.3 * a);
      }
    }
    for (const [gx, gy, ph] of [[-15, -1, 0.3], [13, -2, 1.7]]) {
      const tw = Math.max(0, Math.sin(Pz.a * 2 + ph));
      if (tw > 0.72) sparkle(p, gx, gy, 1 + 1.3 * tw, B2[2], C[6], 0.5 * tw);
    }
    p.glow(Pz.bx, -22, 44, C[4], 0.16);
    p.glow(pos.eye[0], pos.eye[1], 7, B2[2], 0.28);
  }
  function drawBack14(p, time, o) {
    const t = shift(time, D18, o.seed), C = fit(o.palette, 7), Pz = pose7(t), hgt = Pz.shk;
    shadow(p, Pz.bx * 0.6, 0, 12 * (1 - 0.25 * hgt), 2, C[0], 0.52 - 0.16 * hgt);
    p.glow(Pz.bx * 0.4, -1, 26, C[4], 0.1);
  }

  // vendor/pixelfx/src/fx/critters/fox.js
  var fox_exports = {};
  __export(fox_exports, {
    draw: () => draw20,
    drawBack: () => drawBack15,
    meta: () => meta40
  });
  var meta40 = {
    name: "Fox",
    desc: "A spirit fox idles with a ghost-flame on its tail tip, glances about and blinks, then crouches and pounces, landing with a squash and dust as the flame flares and embers drift up.",
    tags: ["critter", "fox", "spirit", "animal", "pounce", "ground", "loop"],
    size: [112, 84],
    origin: [56, 74],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#2a1206", "#5a2a0c", "#8a4212", "#c0621c", "#ec8828", "#ffb050", "#ffe0a0"],
      belly: ["#8a6a4a", "#d8b888", "#fff0d0"],
      accent: ["#1a100c", "#3a2418", "#5a3a24"],
      seed: 1
    }
  };
  var D19 = meta40.duration;
  var GRID18 = new Grid(-36, -48, 72, 52);
  var SWARM5 = new Swarm();
  var T_CROUCH2 = 1.05;
  var T_UP3 = 1.35;
  var T_LAND3 = 1.95;
  var HOP4 = 15;
  var DUST10 = hex("#8a7f92");
  function pose8(t) {
    const a = t / D19 * TAU, u = wrap(t - 0.5, D19);
    const tw = u < 0.42 ? Math.exp(-u * 15) * Math.sin(u * TAU * 5) : 0;
    let by = 0, rot = 0, sq = 0, air = 0, leg3 = 0, land = 9;
    if (t >= T_LAND3) land = t - T_LAND3;
    if (t >= T_CROUCH2 && t < T_UP3) {
      const k = ease.inOutSine(seg(t, T_CROUCH2, T_UP3));
      sq = -0.15 * k;
      rot = -0.12 * k;
    } else if (t >= T_UP3 && t < T_LAND3) {
      const q = (t - T_UP3) / (T_LAND3 - T_UP3);
      by = -HOP4 * 4 * q * (1 - q);
      rot = lerp(0.4, -0.26, q);
      sq = lerp(0.15, 0.02, Math.min(1, q * 2));
      air = 1;
      leg3 = q < 0.72 ? 1 : 1 - (q - 0.72) / 0.28;
    } else if (land < 1) {
      sq = -0.2 * spring(land, 2.5, 6.5);
      rot = -0.07 * Math.exp(-land * 7);
    }
    const breathe = Math.sin(a * 2);
    const idle = Math.sin(a * 2 + 0.3) * 0.8 + 1.2 * bump(t, 0.55, 1.1) * Math.sin((t - 0.55) * TAU * 2.2);
    const wag = air ? 1.6 : idle + (land < 0.9 ? Math.sin(land * TAU * 2) * Math.exp(-land * 3) : 0);
    return {
      a,
      by,
      rot,
      sq,
      air,
      leg: leg3,
      breathe,
      tw,
      wag,
      land,
      blink: t > 0.8 && t < 0.88 || t > 2.55 && t < 2.63,
      look: t < 0.45 ? 0 : t < 1 ? 1 : t < 2.45 ? -1 : 0,
      flare: air ? 1 : land < 0.5 ? 1 - land * 2 : 0
    };
  }
  function foxLeg(g, C, A, F, x, footX, footY, dark) {
    const hip = F(x, -9.2), knee = F(x + (footX - x) * 0.38, -5.2), foot = F(footX, footY);
    g.tube([hip, knee, foot], (u) => lerp(2.7, 1.7, u), (u, v) => {
      if (u > 0.6) return v > 0.55 ? A[0] : A[1];
      return v > 0.55 ? dark ? C[1] : C[2] : u < 0.4 ? dark ? C[2] : C[4] : dark ? C[1] : C[3];
    });
    const paw = F(footX + 0.5, footY - 0.4);
    g.ellipse(paw[0], paw[1], 2.6, 1.5, (nx, ny) => ny < -0.2 ? A[2] : ny > 0.35 ? A[0] : A[1]);
  }
  function draw20(p, time, o) {
    const t = shift(time, D19, o.seed), C = fit(o.palette, 7), B2 = fit(o.belly, 3), A = fit(o.accent, 3), Pz = pose8(t);
    const g = GRID18, cs = Math.cos(Pz.rot), sn = Math.sin(Pz.rot), sx = 1 - Pz.sq * 0.6, sy = 1 + Pz.sq;
    const local = (x, y) => {
      const dy = y - Pz.by;
      return [(x * cs + dy * sn) / sx, (-x * sn + dy * cs) / sy];
    };
    const F = (u, v) => [u * sx * cs - v * sy * sn, u * sx * sn + v * sy * cs + Pz.by];
    const box2 = (x0, y0, x1, y1) => {
      const pts = [F(x0, y0), F(x1, y0), F(x0, y1), F(x1, y1)];
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      return [Math.floor(Math.min(...xs)) - 1, Math.floor(Math.min(...ys)) - 1, Math.ceil(Math.max(...xs)) + 1, Math.ceil(Math.max(...ys)) + 1];
    };
    const k = Pz.leg;
    g.clear();
    foxLeg(g, C, A, F, -6.4, lerp(-6.2, -11.8, k), lerp(-1.2, -4.4, k), true);
    foxLeg(g, C, A, F, 12, lerp(12.4, 13.6, k), lerp(-1.2, -5.2, k), true);
    const TB = [[-11, -16], [-16, -21.5], [-21, -27.5], [-25, -33.5]];
    const TA = [[-11, -17], [-19, -21.5], [-27, -23], [-33, -21.5]];
    const tp = TB.map(([x, y], i) => {
      const u = i / 3, gx = lerp(x, TA[i][0], k) + Pz.wag * 2 * u * u, gy = lerp(y, TA[i][1], k) - 0.5 * Math.abs(Pz.wag) * u;
      return F(gx, gy);
    });
    g.tube(tp, (u) => lerp(4.2, 1.9, u) + 1.4 * Math.sin(Math.PI * u), (u, v) => {
      if (u > 0.66) return v > 0.58 ? B2[0] : u > 0.86 ? B2[1] : B2[2];
      return v > 0.58 ? C[2] : u < 0.45 ? C[4] : C[3];
    });
    const by = 0.4 * Pz.breathe * (1 - k);
    const anyB = (x, y) => ((x + 2) / 13.5) ** 2 + ((y + 15 + by) / 8.2) ** 2 <= 1 || ((x - 8.5) / 5.6) ** 2 + ((y + 19.5 + by) / 6.4) ** 2 <= 1;
    g.shade(...box2(-18, -31, 17, -2), (x, y) => {
      const [u, v] = local(x, y);
      if (!anyB(u, v)) return 0;
      const lit = !anyB(u - 1.5, v - 1.6), shade = !anyB(u + 1.8, v + 1.6);
      const cream = ((u - 8.5) / 5.6) ** 2 + ((v + 19.5 + by) / 6.4) ** 2 <= 1 || ((u - 2) / 9.5) ** 2 + ((v + 13 + by) / 4.6) ** 2 <= 1 && v > -16 - by;
      if (cream) return shade ? B2[0] : lit ? B2[2] : B2[1];
      let i = 3;
      if (shade) i = 1;
      else if (!anyB(u + 1.2, v + 1.2)) i = 2;
      if (lit) i = 5;
      else if (!anyB(u - 2.6, v - 2.6)) i = 4;
      return C[i];
    });
    foxLeg(g, C, A, F, -9.8, lerp(-9.4, -14.8, k), lerp(-1, -4.2, k), false);
    foxLeg(g, C, A, F, 8.6, lerp(9, 10.2, k), lerp(-1, -5.6, k), false);
    const hx = 14.5 + 1.2 * Math.sin(Pz.a) * (1 - k) + 1.6 * k, hy = -25.5 - by + 0.5 * Pz.breathe * (1 - k);
    const tri = (pts, c) => g.poly(pts.map(([u, v]) => F(u, v)), c);
    const ear = (a, b, tip2) => {
      tri([a, b, tip2], C[3]);
      const mx = (a[0] + b[0] + tip2[0]) / 3, my = (a[1] + b[1] + tip2[1]) / 3;
      tri([a, b, tip2].map(([x, y]) => [mx + (x - mx) * 0.55, my + (y - my) * 0.55]), B2[1]);
      const tp2 = F(tip2[0], tip2[1]);
      g.set(tp2[0], tp2[1], C[5]);
    };
    ear([hx - 6.4, hy - 3.4], [hx - 2.4, hy - 5.6], [hx - 5.2 - 1.2 * Pz.tw, hy - 11 - 0.6 * Pz.tw]);
    ear([hx + 0.6, hy - 5.8], [hx + 4.8, hy - 4.4], [hx + 3.6 + 1.4 * Pz.tw, hy - 10.8 - 0.5 * Pz.tw]);
    const inHead = (x, y) => ((x - hx) / 7.2) ** 2 + ((y - hy) / 6.4) ** 2 <= 1;
    const snout = (x, y) => {
      const q = (x - (hx + 4)) / 7.2;
      if (q < 0 || q > 1) return false;
      const cy = hy + 1.4 + q * 0.8;
      return Math.abs(y - cy) <= lerp(3.4, 1.1, q);
    };
    const anyH = (x, y) => inHead(x, y) || snout(x, y);
    g.shade(...box2(hx - 10, hy - 8, hx + 14, hy + 8), (x, y) => {
      const [u, v] = local(x, y);
      if (!anyH(u, v)) return 0;
      const lit = !anyH(u - 1.5, v - 1.6), shade = !anyH(u + 1.8, v + 1.6);
      const cream = ((u - (hx + 2.5)) / 4.6) ** 2 + ((v - (hy + 2.8)) / 3) ** 2 <= 1 || snout(u, v) && v > hy + 1.6;
      if (cream) return shade ? B2[0] : lit ? B2[2] : B2[1];
      let i = 3;
      if (shade) i = 1;
      else if (!anyH(u + 1.2, v + 1.2)) i = 2;
      if (lit) i = 5;
      else if (!anyH(u - 2.4, v - 2.4)) i = 4;
      return C[i];
    });
    const n0 = F(hx + 10.4, hy + 1.4), nx = Math.round(n0[0]), ny = Math.round(n0[1]);
    g.set(nx, ny, A[0]);
    g.set(nx + 1, ny, A[0]);
    g.set(nx, ny + 1, A[0]);
    g.set(nx + 1, ny + 1, A[0]);
    g.set(nx, ny, A[2]);
    const m0 = F(hx + 6.2, hy + 4.4), m1 = F(hx + 9.4, hy + 4);
    g.line(m0[0], m0[1], m1[0], m1[1], C[1]);
    const e0 = F(hx + 2, hy - 2), ex = Math.round(e0[0]), ey = Math.round(e0[1]);
    if (Pz.blink) g.line(ex, ey + 1, ex + 1, ey + 1, C[0]);
    else {
      for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) g.set(ex + xx, ey + yy, C[0]);
      g.set(ex + (Pz.look < 0 ? 0 : 1), ey + (Pz.look > 0 ? 1 : 0), B2[2]);
    }
    g.outline(C[0]);
    g.draw(p);
    const tip = tp[3], heat2 = [C[6], C[6], C[5], C[5], C[4], C[4], C[3], C[2], C[1]];
    const fh = (6.5 + 1.6 * Math.sin(t / D19 * TAU * 5) + 3 * Pz.flare) * (0.6 + 0.4 * k + 0.4 * (1 - k));
    const fx = tip[0] - 1.5, fy = tip[1] + 1.5;
    tongue(p, fx, fy, fh, 2.3 + 0.5 * Pz.flare, Pz.wag * 1.4 - 1.2, t, D19, 3 + o.seed, heat2);
    p.glow(fx, fy - fh * 0.4, 16 + 8 * Pz.flare, C[4], 0.34 + 0.2 * Pz.flare);
    p.glow(fx, fy - fh * 0.3, 6, C[6], 0.3);
    cycle(t, D19, 6, o.seed * 11 + 1, (r) => r.range(1.2, 2), (age, L, r, i) => {
      const q = age / L, x = fx + r.range(-5, 5) + Math.sin(age * 2.4 + i * 1.5) * 2.4, y = fy - fh * 0.5 - q * r.range(14, 26);
      const a = Math.min(1, q * 6) * Math.min(1, (1 - q) * 2.4), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 2.1);
      p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      p.glow(x, y, 7, C[5], 0.3 * a * tw);
    });
    cycle(t, D19, 5, o.seed * 11 + 2, (r) => r.range(1.5, 2.2), (age, L, r, i) => {
      const q = age / L, x = r.range(-24, 22) + Math.sin(age * 1.8 + i * 1.5) * 2.6, y = -6 - q * r.range(16, 28) + Math.cos(age * 1.3 + i) * 1.4;
      const a = Math.min(1, q * 5) * Math.min(1, (1 - q) * 2.2), tw = 0.6 + 0.4 * Math.sin(age * 8 + i * 2.1);
      p.dot(x, y, tw > 0.8 ? C[6] : C[5], a);
      p.glow(x, y, 7, C[5], 0.26 * a * tw);
    });
    const sw = SWARM5.begin(t), la = wrap(t - T_LAND3, D19);
    if (la < 1) {
      for (let i = 0; i < 14; i++) {
        const r = rng(o.seed, i, 512), L = r.range(0.55, 1), s = r.sign(), v = r.range(20, 58);
        if (la > L) continue;
        const x = s * (8 + v / 3.6 * (1 - Math.exp(-la * 3.6))), y = -1.5 - r.range(1, 4.5) * la;
        sw.add(P.SMOKE, x, y, 0, 0, la, L, DUST10, r.range(2.2, 4), 2);
      }
    }
    sw.draw(p);
    p.glow(2, -18, 46, C[4], 0.16);
    p.glow(e0[0] + 0.5, e0[1] + 0.5, 7, C[6], 0.26);
  }
  function drawBack15(p, time, o) {
    const t = shift(time, D19, o.seed), C = fit(o.palette, 7), Pz = pose8(t), hgt = Math.min(1, -Pz.by / HOP4);
    shadow(p, 0, 0, 19 * (1 - 0.35 * hgt), 2.5, C[0], 0.5 - 0.22 * hgt);
    p.glow(0, -1, 30, C[4], 0.08);
  }

  // vendor/pixelfx/src/fx/critters/octopus.js
  var octopus_exports = {};
  __export(octopus_exports, {
    draw: () => draw21,
    meta: () => meta41
  });
  var meta41 = {
    name: "Octopus",
    desc: "A round-faced octopus squeezes its mantle and jets upward, eight arms curling and trailing behind while ink and bubbles drift away.",
    tags: ["critter", "octopus", "sea", "underwater", "swim", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 4,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#1a0a1e", "#3d1233", "#6e1e4c", "#a83264", "#dc5a80", "#f58ea8", "#ffc4d0", "#fff0f4"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D20 = meta41.duration;
  var HEAD2 = new Grid(-20, -36, 40, 42);
  var ARMS2 = new Grid(-38, -40, 76, 90);
  var N_ARM = 8;
  var HC = -15;
  var T_JET = 0.14 * D20;
  function contract(u) {
    if (u < 0.1) return ease.outCubic(u / 0.1);
    if (u < 0.16) return 1;
    if (u < 0.5) return lerp(1, 0, ease.inOutSine((u - 0.16) / 0.34));
    return 0;
  }
  function liftAt(u) {
    if (u < 0.14) return -2 * ease.outCubic(u / 0.14);
    if (u < 0.4) return lerp(-2, -11, ease.outCubic((u - 0.14) / 0.26));
    if (u < 0.9) return lerp(-11, 0, ease.inOutSine((u - 0.4) / 0.5));
    return 0;
  }
  function poseAt2(t) {
    const u = wrap(t, D20) / D20;
    const c = contract(u);
    return {
      u,
      c,
      x: 3 * Math.sin(u * TAU),
      y: liftAt(u),
      lean: 0.1 * Math.sin(u * TAU + 0.5)
    };
  }
  function drawHead(p, C, P2) {
    const g = HEAD2.clear();
    const bx = Math.round(P2.x), by = Math.round(P2.y);
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const inv = (gx, gy) => {
      const dx = gx, dy = gy - HC;
      return [dx * cs + dy * sn, -dx * sn + dy * cs];
    };
    const scr = (u2, vr) => [u2 * cs - vr * sn, HC + u2 * sn + vr * cs];
    g.shade(-18, -34, 18, 4, (x, y, o) => {
      const [u2, vr] = inv(x, y);
      if ((u2 / 14.6) ** 2 + (vr / 16.2) ** 2 > 1) return 0;
      o.t = 1;
      return C[3];
    });
    g.depths(6);
    g.recolor((x, y, c, a, tag) => {
      if (tag !== 1) return c;
      const [u2, vr] = inv(x, y);
      const d = g.depth(x, y);
      const light = (-u2 * 0.55 - vr * 0.72) / 15;
      let col = C[3];
      if (light > 0.14) col = C[4];
      if (light > 0.46) col = C[5];
      if (light < -0.24) col = C[2];
      if (light < -0.58) col = C[1];
      if (d === 1 && vr > 5) col = C[1];
      return col;
    });
    for (const [u2, vr, r] of [[-6.4, -10.6, 2.5], [-4.6, -12.2, 1.4], [-8.2, -8.2, 1.3]]) {
      const [hx, hy] = scr(u2, vr);
      g.ellipse(hx, hy, r, r * 0.72, C[6]);
    }
    {
      const [hx, hy] = scr(-6.8, -11);
      g.set(hx, hy, C[7], 1);
    }
    for (const [u2, vr] of [[4.2, -11.5], [7.4, -7.6], [1.6, -6.4], [-1.2, -12.8], [9.2, -1.6]]) {
      const [sx, sy] = scr(u2, vr);
      g.set(sx, sy, C[4], 1);
      if (u2 < 5) g.set(sx + 1, sy, C[4], 1);
    }
    const u = P2.u;
    const happy = P2.c > 0.28;
    const closed = Math.max(bump(u, 0.58, 0.65), bump(u, 0.84, 0.9)) > 0.45;
    const lookX = Math.round(0.9 * Math.sin(u * TAU + 0.8));
    const lookY = P2.c > 0.2 ? -1 : Math.round(0.5 * Math.cos(u * TAU));
    for (const s of [-1, 1]) {
      const [ex, ey] = scr(s * 5.7, -2);
      if (closed) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
        g.set(ex, ey + 0.2, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1 - (2 - Math.abs(i)) * 0.75, C[0], 1);
      } else {
        g.ellipse(ex, ey, 3.4, 4, C[7]);
        g.ellipse(ex, ey + 0.6, 3.2, 3, C[6]);
        g.ellipse(ex + lookX, ey + lookY, 1.8, 2.2, C[0]);
        g.set(ex + lookX - 0.9, ey + lookY - 1.1, C[7], 1);
        g.set(ex + lookX + 0.8, ey + lookY + 1, C[2], 1);
      }
    }
    for (const s of [-1, 1]) {
      const [cx, cy] = scr(s * 9.6, 2.8);
      g.set(cx, cy, C[6], 1);
      g.set(cx + (s < 0 ? 1 : -1), cy, C[6], 1);
      g.set(cx, cy + 1, C[5], 1);
    }
    {
      const [mx, my] = scr(0, 5.4);
      if (happy) {
        g.ellipse(mx, my + 0.4, 1.5, 1.9, C[0]);
        g.set(mx, my + 1, C[5], 1);
      } else {
        for (const [dx, dy] of [[-2.2, -0.4], [-1.5, 0.5], [-0.6, 1], [0.6, 1], [1.5, 0.5], [2.2, -0.4]])
          g.set(mx + dx, my + dy, C[0], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1, bx, by);
  }
  function armPoints(t, q, len2, ph, lag = 0.2) {
    const n = 16, step = len2 / n;
    const pts = [];
    let ox = 0, oy = 0;
    const beat = wrap(t, D20) / D20 * TAU * 2;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const P2 = poseAt2(t - u * lag);
      if (k > 0) {
        const wave = 0.34 * Math.sin(u * 4.2 - beat + ph) * (0.35 + 0.65 * u);
        const curl = q * (0.2 + 1.5 * u * u);
        const pull = -P2.c * q * 0.45 * (1 - 0.55 * u);
        const ang = curl + wave + pull;
        ox += Math.sin(ang) * step;
        oy += Math.cos(ang) * step;
      }
      pts.push([P2.x + q * 8.2 + ox, P2.y - 2.5 + oy, u]);
    }
    return pts;
  }
  function drawArms2(p, C, t, o) {
    const g = ARMS2.clear();
    for (let i = 0; i < N_ARM; i++) {
      const r = rng(o.seed, i, 21);
      const q = clamp(-1 + 2 * i / (N_ARM - 1) + r.range(-0.04, 0.04), -1, 1);
      const len2 = 22 + 9 * (1 - Math.abs(q)) + r.range(-1.5, 1.5);
      const ph = r.range(0, TAU);
      const pts = armPoints(t, q, len2, ph);
      for (let k = 0; k < pts.length; k++) {
        const [cx, cy, u] = pts[k];
        const rad2 = lerp(2.7, 0.75, Math.pow(u, 0.75));
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad2 * rad2 + 0.3) continue;
            let col = C[3];
            if (dx < -rad2 * 0.25) col = C[4];
            if (dx > rad2 * 0.3) col = C[2];
            if (dy < -rad2 * 0.45 && dx < 0) col = C[5];
            if (d2 > (rad2 - 1) ** 2 && dy > rad2 * 0.35) col = C[2];
            g.set(cx + dx, cy + dy, col, 1);
          }
        if (k % 3 === 2 && u > 0.16 && u < 0.92) {
          g.set(cx, cy, C[6], 1);
          if (u < 0.55) g.set(cx + 1, cy, C[5], 1);
        }
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
  }
  function draw21(p, time, o) {
    const t = shift(time, D20, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt2(t);
    cycle(t, D20, 14, o.seed * 5 + 1, D20, (age, L, r) => {
      const x = r.range(-42, 42) + Math.sin(age * 0.8 + r.next() * 6) * 3, y = r.range(-32, 60) - age * r.range(1, 4);
      const tw = Math.sin(age * 2.2 + r.next() * 6), a = Math.min(1, age * 2, (L - age) * 2) * (0.28 + 0.28 * tw);
      p.dot(x, y, tw > 0.8 ? G5[2] : C[2], a);
    });
    const jetAge = wrap(t - T_JET, D20);
    const P0 = poseAt2(T_JET);
    if (jetAge < 1.5) {
      const k = 1 - jetAge / 1.5;
      for (let i = 0; i < 6; i++) {
        const r = rng(o.seed, i, 77), a = i / 6 * TAU + r.range(-0.3, 0.3);
        const e = ease.outCubic(clamp(jetAge / 0.9));
        const cx = P0.x + Math.cos(a) * (2 + 9 * e) + r.range(-1, 1);
        const cy = P0.y + 13 + Math.sin(a) * (1.5 + 5 * e) + 19 * jetAge;
        const rr = 2.4 + 6.5 * e;
        shadow(p, cx, cy, rr, rr * 0.85, C[2], 0.5 * k);
        shadow(p, cx, cy, rr * 0.55, rr * 0.5, C[0], 0.42 * k);
      }
      for (let i = 0; i < 7; i++) {
        const r = rng(o.seed, i, 91), a = i / 7 * TAU + r.range(-0.4, 0.4);
        const L = r.range(0.8, 1.5);
        if (jetAge > L) continue;
        const rad2 = r.range(0.6, 1.6), v = r.range(14, 26);
        const x = P0.x + Math.cos(a) * (3 + 9 * jetAge) + Math.sin(jetAge * 5 + i) * 0.8;
        const y = P0.y + 8 + Math.sin(a) * 2 - v * jetAge;
        const al = Math.min(1, jetAge * 6, (L - jetAge) * 3);
        bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], al, 0.08 * Math.sin(jetAge * 8 + i));
      }
    }
    drawArms2(p, C, t, o);
    drawHead(p, C, P2);
    cycle(t, D20, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-32, 32), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    p.glow(P2.x, P2.y - 12, 40, C[4], 0.11 + 0.07 * P2.c);
  }

  // vendor/pixelfx/src/fx/critters/pufferfish.js
  var pufferfish_exports = {};
  __export(pufferfish_exports, {
    draw: () => draw22,
    meta: () => meta42
  });
  var meta42 = {
    name: "Pufferfish",
    desc: "A round little pufferfish gulps itself huge with spikes out and wide eyes, hovers, then deflates with a puff of bubbles back to a tiny pout.",
    tags: ["critter", "pufferfish", "fish", "sea", "underwater", "inflate", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.6,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2a1408", "#5c2e0c", "#96500e", "#d4881a", "#f5b93a", "#ffd96a", "#fff0a8", "#fffbe8"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D21 = meta42.duration;
  var BODY = new Grid(-36, -40, 72, 80);
  var T_DEF = 0.56 * D21;
  var SPOTS2 = [[-0.45, -0.5, 0.11], [-0.08, -0.68, 0.1], [0.32, -0.56, 0.12], [0.62, -0.26, 0.1], [-0.72, -0.2, 0.1], [0.1, -0.34, 0.08], [-0.26, -0.26, 0.08], [0.46, -0.02, 0.07]];
  function inflate(u) {
    if (u < 0.14) return ease.outBack(seg(u, 0, 0.14), 1.5);
    if (u < 0.56) return 1;
    if (u < 0.78) return 1 - ease.inOutCubic(seg(u, 0.56, 0.78));
    return 0;
  }
  function poseAt3(t) {
    const u = wrap(t, D21) / D21;
    const k = inflate(u);
    const R5 = lerp(12.5, 22.5, clamp(k));
    return {
      u,
      k,
      R: R5,
      x: 2.2 * Math.sin(u * TAU + 0.6) + 1 * Math.sin(u * TAU * 2) * k,
      y: -4.5 * clamp(k) - 1.4 * Math.sin(u * TAU * 2) * k + 0.9 * Math.sin(u * TAU),
      lean: 0.05 * Math.sin(u * TAU * 2),
      rx: R5 * (1 + 0.035 * Math.sin(u * TAU * 4) * k),
      ry: R5 * (1 - 0.035 * Math.sin(u * TAU * 4) * k) * 1.03
    };
  }
  function drawFish(p, C, G5, t, o, P2) {
    const g = BODY.clear();
    const cx = P2.x, cy = P2.y, rx = P2.rx, ry = P2.ry, k = clamp(P2.k);
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    const inv = (X, Y) => {
      const dx = X - cx, dy = Y - cy;
      return [dx * cs + dy * sn, -dx * sn + dy * cs];
    };
    const nSp = 18;
    for (let i = 0; i < nSp; i++) {
      const a = -Math.PI + (i + 0.5) / nSp * TAU;
      if (Math.abs(a) < 0.42 || Math.abs(Math.abs(a) - Math.PI) < 0.42) continue;
      const sl = lerp(1.2, 5.2, k) + 0.8 * Math.sin(a * 3 + P2.u * TAU * 2);
      const bx0 = cx + Math.cos(a) * rx * 0.96, by0 = cy + Math.sin(a) * ry * 0.96;
      const tx = cx + Math.cos(a) * (rx + sl), ty = cy + Math.sin(a) * (ry + sl * 0.95);
      g.line(bx0, by0, tx, ty, C[3], 1);
      g.set(lerp(bx0, tx, 0.55), lerp(by0, ty, 0.55), C[3], 1);
      g.set(lerp(bx0, tx, 0.8), lerp(by0, ty, 0.8), C[5], 1);
    }
    g.shade(-34, -38, 34, 36, (x, y, o2) => {
      const [dx, dy] = inv(x + 0.5, y + 0.5);
      if ((dx / rx) ** 2 + (dy / ry) ** 2 > 1) return 0;
      o2.t = 1;
      return C[4];
    });
    g.depths(6);
    g.recolor((x, y, c, a, tag) => {
      if (tag !== 1) return c;
      const [dx, dy] = inv(x + 0.5, y + 0.5);
      const nx = dx / rx, ny = dy / ry;
      const d = g.depth(x, y);
      const light = -nx * 0.55 - ny * 0.72;
      let col;
      const belly = (nx / 0.84) ** 2 + ((ny - 0.42) / 0.6) ** 2 < 1 && ny > 0.08;
      if (belly) {
        col = light < -0.35 ? C[5] : C[6];
        if (light > 0.12) col = C[7];
        if (d === 1 && ny > 0.7) col = C[4];
      } else {
        col = C[4];
        if (light > 0.18) col = C[5];
        if (light > 0.5) col = C[6];
        if (light < -0.28) col = C[3];
        if (light < -0.6) col = C[2];
        if (d === 1 && ny > 0.35) col = C[3];
        for (const [sx, sy, sr] of SPOTS2) {
          if (ny < 0.12 && Math.hypot(nx - sx, ny - sy) < sr) col = light > 0.3 ? C[4] : C[3];
        }
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const flap = Math.sin(t / D21 * TAU * 3 + (s < 0 ? 0.8 : 0)) * 0.5;
      const [bx0, by0] = rot(s * rx * 0.9, ry * 0.1);
      const baseAng = s > 0 ? 0.15 + flap : Math.PI - 0.15 + flap;
      const tips = [];
      for (let j = 0; j < 3; j++) {
        const ang = baseAng + (j - 1) * 0.38;
        const len2 = 7 + 1.6 * Math.sin(flap * 2 + j);
        tips.push([bx0 + Math.cos(ang) * len2, by0 + Math.sin(ang) * len2]);
      }
      g.poly([[bx0, by0], tips[0], tips[1], tips[2]], C[4]);
      g.line(bx0, by0, tips[0][0], tips[0][1], C[5], 1);
      g.line(bx0, by0, tips[1][0], tips[1][1], C[5], 1);
      g.line(bx0, by0, tips[2][0], tips[2][1], C[3], 1);
      g.set(tips[0][0], tips[0][1], C[6], 1);
    }
    const blink = bump(P2.u, 0.84, 0.92) > 0.45;
    const eyeX = rx * 0.36, eyeY = -ry * 0.17;
    const es = lerp(3.3, 4, k);
    const lookX = Math.round(0.8 * Math.sin(P2.u * TAU + 0.6));
    const lookY = Math.round(-0.7 * k);
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * eyeX, eyeY);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.7 - Math.abs(i) * 0.2, C[0], 1);
      } else {
        g.ellipse(ex, ey, es, es * 1.12, C[7]);
        g.ellipse(ex, ey + 0.7, es * 0.92, es * 0.82, C[6]);
        const pr = lerp(2, 1.35, k);
        g.ellipse(ex + lookX, ey + lookY, pr, pr * 1.18, C[0]);
        g.set(ex + lookX - 0.8, ey + lookY - 1.1, C[7], 1);
      }
    }
    if (k > 0.35) {
      for (const s of [-1, 1]) {
        const [qx, qy] = rot(s * rx * 0.58, ry * 0.16);
        g.set(qx, qy, C[4], 1);
        g.set(qx + 1, qy, C[4], 1);
        g.set(qx, qy + 1, C[4], 1);
      }
    }
    {
      const [mx, my] = rot(0, ry * 0.34);
      if (k > 0.45) {
        g.ellipse(mx, my, 1.7, 2, C[2]);
        g.ellipse(mx, my, 1.1, 1.4, C[0]);
      } else {
        for (const [dx, dy] of [[-2, 0], [-1, -0.7], [0, 0.2], [1, -0.7], [2, 0]]) g.set(mx + dx, my + dy, C[0], 1);
        g.set(mx - 2, my + 1, C[3], 1);
        g.set(mx + 2, my + 1, C[3], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    p.glow(cx, cy, rx * 1.7 + 6, C[5], 0.07 + 0.1 * k);
    const defAge = wrap(t - T_DEF, D21);
    if (defAge < 1.5) {
      const P0 = poseAt3(T_DEF);
      const [mx, my] = [P0.x, P0.y + 4];
      for (let i = 0; i < 10; i++) {
        const r = rng(o.seed, i, 41), L = r.range(0.9, 1.5);
        if (defAge > L) continue;
        const rad2 = r.chance(0.5) ? r.range(0.7, 1.4) : r.range(1.6, 2.6);
        const a = r.range(-0.9, 0.9);
        const e = ease.outCubic(clamp(defAge / 0.9));
        const x = mx + Math.sin(a) * (3 + 16 * e) * 0.7 + Math.sin(defAge * 6 + i) * 0.8;
        const y = my - (4 + r.range(12, 30) * defAge) - 3 * e;
        const al = Math.min(1, defAge * 7, (L - defAge) * 4);
        bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], al, 0.09 * Math.sin(defAge * 9 + i));
      }
    }
  }
  function draw22(p, time, o) {
    const t = shift(time, D21, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt3(t);
    cycle(t, D21, 7, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawFish(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/anglerfish.js
  var anglerfish_exports = {};
  __export(anglerfish_exports, {
    draw: () => draw23,
    meta: () => meta43
  });
  var meta43 = {
    name: "Anglerfish",
    desc: "A deep-sea anglerfish with a glowing lure that sways and pulses, draws in bright motes, then gapes a huge fanged mouth and snaps shut.",
    tags: ["critter", "anglerfish", "fish", "sea", "underwater", "glow", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 4,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0a0816", "#1a1230", "#2c1f52", "#46306e", "#664596", "#8f6cc0", "#c4a8e8", "#f2e8ff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D22 = meta43.duration;
  var BODY2 = new Grid(-32, -38, 64, 68);
  var T_SNAP2 = 0.64 * D22;
  function jaw2(u) {
    if (u < 0.18) return 0;
    if (u < 0.3) return ease.outCubic((u - 0.18) / 0.12);
    if (u < 0.55) return 1 + 0.035 * Math.sin(u * 96);
    if (u < 0.64) return 1 - ease.inQuad((u - 0.55) / 0.09);
    return 0;
  }
  function poseAt4(t) {
    const u = wrap(t, D22) / D22;
    const j = jaw2(u);
    const lunge = bump(u, 0.14, 0.66);
    const snap = bump(u, 0.58, 0.74);
    return {
      u,
      j,
      lunge,
      snap,
      x: 2 * Math.sin(u * TAU + 0.4) + 0.8 * lunge * Math.sin(u * TAU * 4),
      y: 2 + 0.9 * Math.sin(u * TAU) - 2.2 * lunge,
      lean: 0.05 * Math.sin(u * TAU * 2) + 0.03 * lunge,
      rx: 16 * (1 + 0.05 * snap),
      ry: 15.5 * (1 - 0.07 * snap)
    };
  }
  function drawFish2(p, C, G5, t, o, P2) {
    const g = BODY2.clear();
    const cx = P2.x, cy = P2.y, rx = P2.rx, ry = P2.ry, j = clamp(P2.j);
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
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
    for (const [nx, ny, r] of [[-0.64, -0.22, 1], [0.68, -0.28, 1], [-0.48, 0.2, 1], [0.52, 0.18, 1], [-0.78, 0.02, 0], [0.8, -0.02, 0]]) {
      const [sx, sy] = rot(nx * rx, ny * ry);
      g.set(sx, sy, C[6], 0.85);
      if (r) g.set(sx + 1, sy, C[6], 0.7);
    }
    for (const s of [-1, 1]) {
      const flap = Math.sin(t / D22 * TAU * 3 + (s < 0 ? 0.9 : 0)) * 0.5;
      const [bx0, by0] = rot(s * rx * 0.9, ry * 0.12);
      const baseAng = s > 0 ? 0.12 + flap : Math.PI - 0.12 + flap;
      const tips = [];
      for (let q = 0; q < 3; q++) {
        const ang = baseAng + (q - 1) * 0.38;
        const len2 = 7.5 + 1.5 * Math.sin(flap * 2 + q);
        tips.push([bx0 + Math.cos(ang) * len2, by0 + Math.sin(ang) * len2]);
      }
      g.poly([[bx0, by0], tips[0], tips[1], tips[2]], C[3]);
      g.line(bx0, by0, tips[0][0], tips[0][1], C[5], 1);
      g.line(bx0, by0, tips[1][0], tips[1][1], C[5], 1);
      g.line(bx0, by0, tips[2][0], tips[2][1], C[2], 1);
      g.set(tips[0][0], tips[0][1], C[6], 1);
    }
    const mx = cx, mtop = cy + 1.4;
    const crx = lerp(9.5, 12.5, j), cry = lerp(0.9, 5.4, j), mcy = mtop + cry;
    g.ellipse(mx, mcy, crx, cry, C[0]);
    if (j > 0.15) {
      g.ellipse(mx, mcy - cry * 0.3, crx * 0.84, cry * 0.45, C[1]);
      g.ellipse(mx, mcy + cry * 0.62, crx * 0.42, cry * 0.34, C[3]);
      g.ellipse(mx - 1, mcy + cry * 0.55, crx * 0.24, cry * 0.18, C[4]);
    }
    const upperLen = [1.8, 2.6, 2.1, 3.4, 2.3, 3.4, 2.1, 2.6, 1.8];
    for (let i = 0; i < 9; i++) {
      const xi = -0.88 + 1.76 * i / 8;
      const fx = mx + xi * crx;
      const edgeY = mcy - cry * Math.sqrt(Math.max(0, 1 - (xi * 0.98) ** 2));
      const len2 = upperLen[i] * (0.72 + 0.42 * j);
      for (let d = 0; d <= len2; d++) {
        const w = lerp(0.85, 0.05, d / len2);
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) > w + 0.2) continue;
          g.set(fx + dx, edgeY + d, dx > 0 ? C[6] : C[7], 1);
        }
      }
    }
    if (j > 0.12) {
      for (const xi of [-0.74, -0.44, -0.14, 0.16, 0.46, 0.76]) {
        const fx = mx + xi * crx;
        const edgeY = mcy + cry * Math.sqrt(Math.max(0, 1 - (xi * 0.9) ** 2));
        const len2 = (1.4 + 1.1 * Math.abs(xi)) * (0.45 + 0.65 * j);
        for (let d = 0; d <= len2; d++) {
          const w = lerp(0.8, 0.05, d / len2);
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
            if (Math.abs(dx) > w + 0.2) continue;
            g.set(fx + dx, edgeY - d, dx > 0 ? C[6] : C[7], 1);
          }
        }
      }
    }
    const blink = bump(P2.u, 0.7, 0.78) > 0.45;
    const lookX = clamp(Math.round(0.9 * Math.sin(P2.u * TAU * 2 + 0.4)), -1, 1);
    const lookY = -1;
    const pr = lerp(2, 1.5, j);
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 6.2, -5.8);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.7 - Math.abs(i) * 0.2, C[0], 1);
      } else {
        g.ellipse(ex, ey, 3.4, 3.9, C[7]);
        g.ellipse(ex, ey + 0.7, 3.1, 2.9, C[6]);
        g.ellipse(ex + lookX, ey + lookY, pr, pr * 1.16, C[0]);
        g.set(ex + lookX - 0.8, ey + lookY - 1, G5[3], 1);
        g.set(ex + lookX + 0.8, ey + lookY + 0.9, C[2], 1);
      }
    }
    const stalkBaseX = cx + 1.2, stalkBaseY = cy - ry + 1.2;
    const sw = 0.55 * Math.sin(t / D22 * TAU * 2) + 0.26 * Math.sin(t / D22 * TAU * 4 + 1.1) * (0.5 + 0.5 * P2.lunge) + 0.14 * P2.lunge;
    const slen = 14.5;
    const tipX = stalkBaseX + Math.sin(sw) * slen, tipY = stalkBaseY - Math.cos(sw) * slen;
    const ctrlX = stalkBaseX + Math.sin(sw) * slen * 0.28, ctrlY = stalkBaseY - slen * 0.62;
    let prevX = stalkBaseX, prevY = stalkBaseY;
    for (let k = 1; k <= 10; k++) {
      const q = k / 10, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
      const qx = a * stalkBaseX + b * ctrlX + c2 * tipX, qy = a * stalkBaseY + b * ctrlY + c2 * tipY;
      g.line(prevX, prevY, qx, qy, C[2], 1);
      if (k % 2 === 0) g.set(qx + 0.6, qy, C[4], 1);
      prevX = qx;
      prevY = qy;
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const pulse = 0.5 + 0.5 * Math.sin(t / D22 * TAU * 3);
    const br = 2.3 + 0.5 * pulse + 0.35 * P2.lunge;
    p.glow(tipX, tipY, 17 + 6 * pulse + 4 * P2.lunge, G5[2], 0.26 + 0.16 * pulse + 0.08 * P2.lunge);
    p.glow(tipX, tipY, 8, G5[3], 0.2 + 0.18 * pulse);
    p.circle(tipX, tipY, br, G5[1]);
    p.circle(tipX, tipY, br * 0.78, G5[2]);
    p.circle(tipX - 0.4, tipY - 0.5, br * 0.42, G5[3]);
    cycle(t, D22, 9, o.seed * 7 + 3, 1.5, (age, L, r) => {
      const d = lerp(13, 2.2, ease.inQuad(age / L));
      const a = r.range(0, TAU) + age * 1.6;
      const x = tipX + Math.cos(a) * d, y = tipY + Math.sin(a) * d * 0.85;
      const al = Math.min(1, age * 5, (L - age) * 5) * (0.55 + 0.35 * Math.sin(age * 8 + a));
      if (al <= 0.02) return;
      p.dot(x, y, Math.sin(a * 2) > 0 ? G5[3] : G5[2], al);
      p.glow(x, y, 3, G5[2], 0.3 * al);
    });
    const snapAge = wrap(t - T_SNAP2, D22);
    if (snapAge < 1.3) {
      const P0 = poseAt4(T_SNAP2);
      for (let i = 0; i < 9; i++) {
        const r = rng(o.seed, i, 55), L = r.range(0.8, 1.3);
        if (snapAge > L) continue;
        const rad2 = r.chance(0.5) ? r.range(0.6, 1.3) : r.range(1.5, 2.4);
        const x = P0.x + r.range(-8, 8) + Math.sin(snapAge * 6 + i) * 0.8;
        const y = P0.y + 5 - (4 + r.range(14, 28) * snapAge);
        const al = Math.min(1, snapAge * 6, (L - snapAge) * 4);
        bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], al, 0.09 * Math.sin(snapAge * 8 + i));
      }
    }
  }
  function draw23(p, time, o) {
    const t = shift(time, D22, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt4(t);
    cycle(t, D22, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawFish2(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/axolotl.js
  var axolotl_exports = {};
  __export(axolotl_exports, {
    draw: () => draw24,
    meta: () => meta44
  });
  var meta44 = {
    name: "Axolotl",
    desc: "A smiling pink axolotl crouches, springs into the air with its feathery gills flaring and tail swishing, then lands with a squash and a puff of bubbles.",
    tags: ["critter", "axolotl", "salamander", "water", "cute", "hop", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2b1420", "#5a2a3c", "#935068", "#cf8ba0", "#f2bfd0", "#ffe0e8", "#fff4f6", "#ffffff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D23 = meta44.duration;
  var BODY3 = new Grid(-38, -34, 76, 72);
  var T_LAND4 = 0.58 * D23;
  function poseAt5(t) {
    const u = wrap(t, D23) / D23;
    const crouch = bump(u, 0.12, 0.24);
    const air = bump(u, 0.26, 0.58);
    const land = bump(u, 0.58, 0.72);
    let hopY = 0;
    if (u >= 0.12 && u < 0.24) hopY = 2.2 * ease.outCubic((u - 0.12) / 0.12);
    else if (u >= 0.24 && u < 0.58) {
      const q = (u - 0.24) / 0.34;
      hopY = lerp(2.2, 0, clamp(q * 6)) - 11 * Math.sin(Math.PI * q);
    } else if (u >= 0.58 && u < 0.72) hopY = 1.6 * Math.sin(Math.PI * (u - 0.58) / 0.14);
    const stretch = bump(u, 0.24, 0.4);
    return {
      u,
      hopY,
      air,
      crouch,
      land,
      sx: 1 + 0.09 * crouch - 0.07 * stretch + 0.09 * land,
      sy: 1 - 0.07 * crouch + 0.08 * stretch - 0.07 * land,
      x: 2.2 * Math.sin(u * TAU + 0.3) + 1 * air * Math.sin(u * TAU * 4),
      lean: 0.05 * Math.sin(u * TAU * 2) + 0.06 * air * Math.sin(u * TAU * 4 + 0.5)
    };
  }
  function drawGills(g, C, P2, hx, hy, hrx, hry) {
    const baseAngles = [-0.62, -0.12, 0.42];
    const flare3 = P2.air;
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const bx0 = hx + s * hrx * 0.88;
        const by0 = hy + (j - 1) * hry * 0.42;
        const wave = 0.26 * Math.sin(P2.u * TAU * 2 + j * 1.15 + (s < 0 ? 0.7 : 0)) + 0.12 * Math.sin(P2.u * TAU * 4 + j);
        const a = baseAngles[j] + wave - flare3 * (j - 1) * 0.2;
        const len2 = (10.5 + (j === 1 ? 1.5 : 0)) * (1 + 0.3 * flare3);
        const dirX = s * Math.cos(a), dirY = Math.sin(a);
        const nx = -dirY, ny = dirX;
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          const q = k / 8;
          const curve2 = 1.9 * Math.sin(Math.PI * q) * (j - 1) * s;
          pts.push([bx0 + dirX * len2 * q + nx * curve2, by0 + dirY * len2 * q + ny * curve2]);
        }
        for (let k = 0; k < pts.length; k++) {
          const [px, py] = pts[k], q = k / 8, rad2 = lerp(1.6, 0.75, q);
          const ri = Math.ceil(rad2);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              const d2 = dx * dx + dy * dy;
              if (d2 > rad2 * rad2 + 0.3) continue;
              g.set(px + dx, py + dy, dy < -0.2 ? C[4] : C[3], 1);
            }
        }
        for (const q of [0.28, 0.48, 0.68, 0.86]) {
          const f = q * 8, i0 = Math.floor(f), i1 = Math.min(8, i0 + 1), tq = f - i0;
          const px = lerp(pts[i0][0], pts[i1][0], tq), py = lerp(pts[i0][1], pts[i1][1], tq);
          const tx = lerp(pts[i1][0] - pts[i0][0], dirX, 0.5), ty = lerp(pts[i1][1] - pts[i0][1], dirY, 0.5);
          const tl = Math.hypot(tx, ty) || 1;
          const ux = tx / tl, uy = ty / tl, wx = -uy, wy = ux;
          for (const side of [-1, 1]) {
            const fl = (3.4 - 1.7 * q) * (1 + 0.3 * Math.sin(P2.u * TAU * 2 + j + q * 5 + side + s));
            const ex = px + (wx * side * 0.85 + ux * 0.5) * fl, ey = py + (wy * side * 0.85 + uy * 0.5) * fl;
            g.line(px, py, ex, ey, C[3], 1);
            g.set(ex, ey, C[4], 1);
            g.set(lerp(px, ex, 0.55), lerp(py, ey, 0.55), C[4], 1);
          }
        }
      }
    }
  }
  function drawAxolotl(p, C, G5, t, o, P2) {
    const g = BODY3.clear();
    const hx = P2.x, hy = -8 + P2.hopY;
    const hrx = 15 * P2.sx, hry = 11.5 * P2.sy;
    const tx = P2.x * 0.85, ty = 7 + P2.hopY * 0.92;
    const trx = 9.5 * P2.sx, tryy = 10.5 * P2.sy;
    {
      const sway = 0.55 * Math.sin(P2.u * TAU * 2 + 0.3) + 0.45 * P2.air * Math.sin(P2.u * TAU * 4 + 0.2);
      const baseX = tx + 1.5, baseY = ty + tryy * 0.55;
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const q = k / 10;
        pts.push([baseX + sway * 14 * Math.pow(q, 1.3) + 3.5 * q, baseY + 16 * q - P2.air * 3 * q]);
      }
      for (let k = 0; k < pts.length; k++) {
        const q = k / 10, [px, py] = pts[k], rad2 = 4.6 * Math.sin(Math.PI * (0.12 + 0.82 * q)) + 0.8;
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < -rad2 * 0.25 ? C[5] : dx > rad2 * 0.3 ? C[3] : C[4], 1);
          }
      }
    }
    drawGills(g, C, P2, hx, hy, hrx, hry);
    g.shade(tx - trx - 1, ty - tryy - 1, tx + trx + 1, ty + tryy + 1, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - tx) / trx, dy = (Y - ty) / tryy;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.7;
      let col = C[4];
      if ((dx / 0.66) ** 2 + ((dy - 0.12) / 0.78) ** 2 < 1) col = C[5];
      if (light > 0.3 && col === C[5]) col = C[6];
      if (light > 0.35 && col === C[4]) col = C[5];
      if (light < -0.3) col = C[3];
      if (light < -0.62) col = C[2];
      return col;
    });
    for (const s of [-1, 1]) {
      const fx = tx + s * 5.2 * P2.sx, fy = ty + tryy - 0.5 - P2.air * 1.5;
      g.ellipse(fx, fy, 3.4, 1.9, C[4]);
      g.set(fx - 2, fy + 1.2, C[3], 1);
      g.set(fx + 2, fy + 1.2, C[3], 1);
    }
    for (const s of [-1, 1]) {
      const ax = tx + s * trx * 0.9, ay = ty - 1.5;
      const wv = Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.9 : 0)) * 0.35 + P2.air * 0.6 * Math.sin(P2.u * TAU * 4 + s);
      const ang = s > 0 ? 0.55 + wv : Math.PI - 0.55 - wv;
      const hx2 = ax + Math.cos(ang) * 5.5, hy2 = ay + Math.sin(ang) * 5.5;
      for (let k = 0; k <= 5; k++) {
        const q = k / 5, px = lerp(ax, hx2, q), py = lerp(ay, hy2, q), rad2 = lerp(1.7, 1, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
          }
      }
      g.set(hx2, hy2 - 1, C[5], 1);
      g.set(hx2 + s * 0.8, hy2 + 1, C[5], 1);
    }
    g.shade(hx - hrx - 1, hy - hry - 1, hx + hrx + 1, hy + hry + 1, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - hx) / hrx, dy = (Y - hy) / hry;
      if (Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.3) > 1) return 0;
      const light = -dx * 0.55 - dy * 0.72;
      let col = C[4];
      if (light > 0.14) col = C[5];
      if (light > 0.48) col = C[6];
      if (light < -0.25) col = C[3];
      if (light < -0.6) col = C[2];
      return col;
    });
    for (const [fx, fy] of [[-4.5, -6.5], [1.8, -7.4], [5.6, -4.8], [-1.5, -3.6], [9.5, -2]]) {
      g.set(hx + fx * P2.sx, hy + fy * P2.sy, C[3], 0.75);
    }
    for (const s of [-1, 1]) {
      const bx0 = hx + s * 11.2 * P2.sx, by0 = hy + 2.6 * P2.sy;
      g.set(bx0, by0, C[4], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, C[4], 1);
      g.set(bx0, by0 + 1, C[4], 1);
    }
    g.set(hx - 2, hy + 0.8, C[3], 1);
    g.set(hx + 2, hy + 0.8, C[3], 1);
    const happy = P2.air > 0.3;
    const blink = bump(P2.u, 0.78, 0.86) > 0.45;
    for (const s of [-1, 1]) {
      const ex = hx + s * 7 * P2.sx, ey = hy - 2 * P2.sy;
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.8, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.4, 2.8, C[0]);
        g.set(ex - 0.9, ey - 1.1, C[7], 1);
        g.set(ex + 0.9, ey + 1, C[2], 1);
      }
    }
    {
      const mx = hx, my = hy + 4 * P2.sy;
      if (P2.air > 0.35) {
        g.ellipse(mx, my + 1, 2.7, 2.6, C[0]);
        g.ellipse(mx, my + 2, 1.5, 1.2, C[3]);
      } else {
        for (let i = -5; i <= 5; i++) {
          const yy = my + i * i * 0.075;
          g.set(mx + i, yy, C[0], 1);
        }
        g.set(mx - 5, my - 0.8, C[0], 1);
        g.set(mx + 5, my - 0.8, C[0], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[1] : C[2], 1);
    g.draw(p, 1);
    const landAge = wrap(t - T_LAND4, D23);
    if (landAge < 1.2) {
      for (let i = 0; i < 7; i++) {
        const r = rng(o.seed, i, 61), L = r.range(0.7, 1.15);
        if (landAge > L) continue;
        const rad2 = r.chance(0.5) ? r.range(0.6, 1.2) : r.range(1.4, 2.2);
        const x = tx + r.range(-14, 14) + Math.sin(landAge * 6 + i) * 0.8;
        const y = ty + 10 - (3 + r.range(10, 24) * landAge);
        const al = Math.min(1, landAge * 7, (L - landAge) * 4);
        bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], al, 0.09 * Math.sin(landAge * 8 + i));
      }
    }
    p.glow(hx, hy, 34, C[5], 0.08);
  }
  function draw24(p, time, o) {
    const t = shift(time, D23, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt5(t);
    cycle(t, D23, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawAxolotl(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/manta.js
  var manta_exports = {};
  __export(manta_exports, {
    draw: () => draw25,
    meta: () => meta45
  });
  var meta45 = {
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
      seed: 1
    }
  };
  var D24 = meta45.duration;
  var BODY4 = new Grid(-36, -24, 72, 72);
  var SPAN = 27;
  var T_GULP = 0.22 * D24;
  function poseAt6(t) {
    const u = wrap(t, D24) / D24;
    const beat = u * TAU * 2;
    return {
      u,
      x: 2.6 * Math.sin(u * TAU + 0.4),
      y: -2.6 * Math.sin(beat) + 0.4 * Math.sin(beat * 2),
      flap: 10 * Math.sin(beat),
      gulp: bump(u, 0.22, 0.58),
      lean: 0.045 * Math.sin(beat + 0.5)
    };
  }
  function drawManta(p, C, G5, t, o, P2) {
    const g = BODY4.clear();
    const cx = P2.x, cy = P2.y;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    {
      const wave = 0.5 * Math.sin(P2.u * TAU * 2 + 1.3) + 0.25 * Math.sin(P2.u * TAU * 4 + 0.4);
      const baseX = cx + 0.5, baseY = cy + 11;
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const q = k / 12;
        pts.push([baseX + wave * 11 * Math.pow(q, 1.5), baseY + 23 * q - P2.flap * 0.4 * q]);
      }
      for (let k = 0; k < pts.length; k++) {
        const q = k / 12, [px, py] = pts[k], rad2 = lerp(1.6, 0.55, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
          }
      }
    }
    const wingY = (dx) => {
      const q = Math.min(1, Math.abs(dx) / SPAN);
      return cy + 1 + P2.flap * Math.pow(q, 1.9);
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
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const gx = cx + s * (3.2 + j * 2.7), gy = cy + 7.2 + j * 0.5;
        for (let k = 0; k < 3; k++) g.set(gx + s * 0.35 * k, gy + k * 1.15, C[3], 0.85);
      }
    {
      const mx = cx, my = cy + 3, op = clamp(P2.gulp * 1.5);
      if (op < 0.16) {
        for (let i = -5; i <= 5; i++) g.set(mx + i, my + i * i * 0.07, C[1], 1);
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
    for (const s of [-1, 1]) {
      const baseX = cx + s * 9.4, baseY = cy + 1.4;
      const wig = 0.3 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 1.1 : 0)) + 0.25 * P2.gulp * Math.sin(P2.u * TAU * 4 + s);
      let px = baseX, py = baseY;
      for (let k = 1; k <= 7; k++) {
        const q = k / 7;
        const ang = s * (0.55 + 1.35 * q + wig * q);
        px += Math.sin(ang) * 1.5;
        py += Math.cos(ang) * 1.1;
        const rad2 = lerp(1.5, 0.6, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
          }
      }
    }
    const blink = bump(P2.u, 0.72, 0.8) > 0.45;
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
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const age = wrap(t - T_GULP, D24);
    if (age < 0.95) {
      const P0 = poseAt6(T_GULP);
      const mx = P0.x, my = P0.y + 3.4;
      for (let i = 0; i < 11; i++) {
        const r = rng(o.seed, i, 33), a = r.range(0, TAU), d0 = r.range(15, 27);
        const e = ease.inQuad(clamp(age / 0.72));
        const d = lerp(d0, 2, e), aa = a + age * 2.4;
        const x = mx + Math.cos(aa) * d, y = my + Math.sin(aa) * d * 0.78;
        const al = Math.min(1, age * 9, (0.95 - age) * 4);
        if (al <= 0.02) continue;
        p.dot(x, y, r.chance(0.5) ? G5[3] : G5[2], al);
        p.glow(x, y, 3, G5[2], 0.35 * al);
      }
    }
    p.glow(cx, cy + 1, 36, C[5], 0.07);
  }
  function draw25(p, time, o) {
    const t = shift(time, D24, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt6(t);
    cycle(t, D24, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawManta(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/seal.js
  var seal_exports = {};
  __export(seal_exports, {
    draw: () => draw26,
    meta: () => meta46
  });
  var meta46 = {
    name: "Seal",
    desc: "A round seal pup bobs and rocks, slaps its front flippers together twice with a happy bark and a puff of bubbles, tail flippers kicking behind.",
    tags: ["critter", "seal", "sea", "cute", "clap", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0e1620", "#1c2c3c", "#31485c", "#4c6a82", "#7494ac", "#a4c0d2", "#d4e4ee", "#f8fcff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D25 = meta46.duration;
  var BODY5 = new Grid(-34, -34, 68, 62);
  var T_CLAPS = [0.32 * D25, 0.6 * D25];
  function clapAt(u) {
    if (u < 0.18 || u > 0.74) return 0;
    return 0.5 - 0.5 * Math.cos(TAU * 2 * ((u - 0.18) / 0.56));
  }
  function poseAt7(t) {
    const u = wrap(t, D25) / D25;
    const clap = clapAt(u);
    return {
      u,
      clap,
      x: 2.4 * Math.sin(u * TAU + 0.5),
      y: 1.2 * Math.sin(u * TAU) - 2.6 * clap,
      lean: 0.07 * Math.sin(u * TAU * 2) + 0.06 * clap * Math.sin(u * TAU * 4)
    };
  }
  function drawSeal(p, C, G5, t, o, P2) {
    const g = BODY5.clear();
    const cx = P2.x, cy = 2 + P2.y;
    const hx = cx, hy = cy - 14.5;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    for (const s of [-1, 1]) {
      const kick = Math.sin(P2.u * TAU * 2 + (s < 0 ? 0 : 0.6)) * 0.5;
      const bx0 = cx + s * 4.8, by0 = cy + 12.5;
      const tx0 = bx0 + s * (4.2 + 2.2 * kick), ty0 = by0 + 5.2 + 1.6 * kick;
      for (let k = 0; k <= 6; k++) {
        const q = k / 6, px = lerp(bx0, tx0, q), py = lerp(by0, ty0, q), rad2 = lerp(2.6, 1.1, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
          }
      }
    }
    const inHead = (X, Y) => ((X - hx) / 11.8) ** 2 + ((Y - hy) / 10.8) ** 2 <= 1;
    const inTorso = (X, Y) => ((X - cx) / 15.6) ** 2 + ((Y - (cy + 4.5)) / 13.6) ** 2 <= 1;
    g.shade(cx - 18, cy - 28, cx + 18, cy + 20, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = X - cx, dy = Y - cy;
      if (!inHead(X, Y) && !inTorso(X, Y)) return 0;
      const nx = dx / 15.6, ny = dy / 16;
      const light = -nx * 0.5 - ny * 0.68;
      let col = C[4];
      if ((nx / 0.68) ** 2 + ((ny - 0.32) / 0.78) ** 2 < 1) {
        col = C[6];
        if (light > 0.16) col = C[7];
        if (light < -0.3) col = C[5];
      } else {
        if (light > 0.15) col = C[5];
        if (light > 0.46) col = C[6];
        if (light < -0.26) col = C[3];
        if (light < -0.58) col = C[2];
      }
      const chin = (dx / 9.5) ** 2 + ((dy + 7.2) / 2.2) ** 2;
      if (chin < 1 && !inHead(X, Y)) col = light > 0 ? C[4] : C[3];
      for (const [sx, sy, sr] of [[-11, -1, 1.5], [11.5, 2.5, 1.4], [-10.5, 9, 1.6], [9.5, 11.5, 1.5], [13.5, -6.5, 1.2], [-13.5, -5.5, 1.3]]) {
        if (Math.hypot(dx - sx, dy - sy) < sr && col !== C[6] && col !== C[7]) col = C[3];
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const bx0 = hx + s * 8.6, by0 = hy + 3.6;
      g.set(bx0, by0, C[5], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, C[5], 1);
      g.set(bx0, by0 + 1, C[5], 1);
    }
    const happy = P2.clap > 0.72;
    const blink = bump(P2.u, 0.86, 0.93) > 0.45;
    for (const s of [-1, 1]) {
      const ex = hx + s * 5.4, ey = hy - 1.6;
      if (blink || happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + (happy ? 1 : 0.8) - (2 - Math.abs(i)) * (happy ? 0.8 : 0.25), C[0], 1);
      } else {
        g.ellipse(ex, ey, 3, 3.4, C[0]);
        g.ellipse(ex, ey + 0.8, 2.6, 2.4, C[1]);
        g.set(ex - 1, ey - 1.3, C[7], 1);
        g.set(ex - 0.1, ey - 1.5, C[7], 1);
        g.set(ex + 1, ey + 1.2, C[3], 1);
      }
    }
    {
      const nx0 = hx, ny0 = hy + 2.6;
      g.ellipse(nx0, ny0, 2.3, 1.6, C[1]);
      g.set(nx0 - 0.8, ny0 - 0.6, C[5], 1);
      if (P2.clap > 0.45) {
        g.ellipse(nx0, ny0 + 3.2, 2, 2.4, C[0]);
        g.ellipse(nx0, ny0 + 3.9, 1.2, 1.2, C[5]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 4; i++) {
            const q = i / 4;
            g.set(nx0 + s * q * 2.6, ny0 + 1.4 + Math.sin(Math.PI * q) * 1.3, C[0], 1);
          }
        g.set(nx0, ny0 + 1.4, C[0], 1);
      }
    }
    for (const s of [-1, 1]) {
      const shX = cx + s * 12.5, shY = cy + 1.5;
      const tipX = lerp(cx + s * 20.5, cx + s * 1.2, P2.clap);
      const tipY = lerp(cy + 8.5, cy + 6.5, P2.clap) - 1.2 * P2.clap;
      const ctrlX = (shX + tipX) / 2 + s * 2.5 * (1 - P2.clap);
      const ctrlY = Math.min(shY, tipY) - 2.4 - 1.5 * P2.clap;
      for (let k = 0; k <= 8; k++) {
        const q = k / 8, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * shX + b * ctrlX + c2 * tipX, py = a * shY + b * ctrlY + c2 * tipY;
        const rad2 = lerp(3.1, 1.7, q) + 0.5 * Math.sin(Math.PI * q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -rad2 * 0.35 ? C[5] : dy > rad2 * 0.4 ? C[3] : C[4], 1);
          }
      }
      g.set(tipX, tipY - 1, C[6], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[1] : C[2], 1);
    g.draw(p, 1);
    for (const s of [-1, 1]) {
      const tw = Math.sin(P2.u * TAU * 4 + s) * 0.5;
      const wx = hx + s * 4.2, wy = hy + 3.6;
      for (const [dy, len2, slope] of [[-2.2, 7.5, -0.35], [-0.6, 8.2, 0.02], [1, 7.4, 0.38]]) {
        for (let k = 1; k <= len2; k++) {
          const q = k / len2;
          p.dot(wx + s * k, wy + dy * q + slope * k * 0.55 + tw * q * 0.7, C[7], 0.85 * (1 - q * 0.5));
        }
      }
    }
    for (let ci = 0; ci < T_CLAPS.length; ci++) {
      const age = wrap(t - T_CLAPS[ci], D25);
      if (age > 1) continue;
      const P0 = poseAt7(T_CLAPS[ci]);
      for (let i = 0; i < 6; i++) {
        const r = rng(o.seed, ci, i, 51), L = r.range(0.65, 0.95);
        if (age > L) continue;
        const rad2 = r.chance(0.5) ? r.range(0.6, 1.2) : r.range(1.4, 2.3);
        const x = P0.x + r.range(-6, 6) + Math.sin(age * 6 + i) * 0.8;
        const y = P0.y - 6 - (4 + r.range(10, 22) * age);
        const al = Math.min(1, age * 8, (L - age) * 4);
        bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], al, 0.09 * Math.sin(age * 8 + i));
      }
    }
    p.glow(hx, hy + 6, 32, C[5], 0.07);
  }
  function draw26(p, time, o) {
    const t = shift(time, D25, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt7(t);
    cycle(t, D25, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawSeal(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/whale.js
  var whale_exports = {};
  __export(whale_exports, {
    draw: () => draw27,
    meta: () => meta47
  });
  var meta47 = {
    name: "Whale",
    desc: "A round baby whale bobs up and blows a tall fountain of droplets from its blowhole, smiling with happy eyes, flippers waving and tail flukes kicking.",
    tags: ["critter", "whale", "sea", "spout", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.6,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0a1626", "#12283f", "#1d4262", "#2c628a", "#4a8ab0", "#7cb4d2", "#c0e2f0", "#f4fcff"],
      glow: ["#0b3550", "#1f7fa8", "#4fd2e8", "#b8fbff"],
      seed: 1
    }
  };
  var D26 = meta47.duration;
  var BODY6 = new Grid(-32, -26, 64, 58);
  var T_SPOUT = 0.16 * D26;
  function poseAt8(t) {
    const u = wrap(t, D26) / D26;
    const spout = bump(u, 0.14, 0.58);
    return {
      u,
      spout,
      x: 2.2 * Math.sin(u * TAU + 0.3),
      y: -2.4 * spout + 1.4 * Math.sin(u * TAU),
      lean: 0.05 * Math.sin(u * TAU * 2)
    };
  }
  function drawWhale(p, C, G5, t, o, P2) {
    const g = BODY6.clear();
    const cx = P2.x, cy = 2 + P2.y;
    const rx = 19, ry = 15.5;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    {
      const wave = Math.sin(P2.u * TAU * 2 + 0.8);
      const kick = Math.sin(P2.u * TAU * 2 + 1.5) * 2.2;
      const baseY = cy + 13;
      for (const s of [-1, 1]) {
        const sx0 = cx + s * 0.8, sy0 = baseY + 2;
        const tx0 = cx + s * 8.5 + wave * 2.5, ty0 = baseY + 8.5 + kick * 0.6;
        for (let k = 0; k <= 7; k++) {
          const q = k / 7, px = lerp(sx0, tx0, q), py = lerp(sy0, ty0, q) - Math.sin(Math.PI * q) * 1.5;
          const rad2 = lerp(2.6, 1.2, q) + 0.7 * Math.sin(Math.PI * q);
          const ri = Math.ceil(rad2);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
              g.set(px + dx, py + dy, dy < 0 ? C[4] : C[3], 1);
            }
        }
      }
      for (let k = 0; k <= 5; k++) {
        const q = k / 5, px = cx + wave * 1.2 * q, py = baseY - 1 + q * 3, rad2 = lerp(3.6, 2.4, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
          }
      }
    }
    g.shade(cx - 22, cy - 18, cx + 22, cy + 18, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = X - cx, dy = Y - cy;
      if (Math.pow(Math.abs(dx / rx), 2.4) + Math.pow(Math.abs(dy / ry), 2.4) > 1) return 0;
      const nx = dx / rx, ny = dy / ry;
      const light = -nx * 0.5 - ny * 0.68;
      let col = C[4];
      const belly = (nx / 0.8) ** 2 + ((ny - 0.56) / 0.48) ** 2 < 1 && ny > 0.14;
      if (belly) {
        col = C[6];
        if (light > 0.1) col = C[7];
        if (light < -0.32) col = C[5];
      } else {
        if (light > 0.16) col = C[5];
        if (light > 0.46) col = C[6];
        if (light < -0.26) col = C[3];
        if (light < -0.58) col = C[2];
      }
      if (belly && P2.spout < 0.35) {
        for (const gx of [-6, -3, 0, 3, 6]) {
          if (Math.abs(dx - gx) < 0.55 && dy > 7.6 && dy < 13.5) col = C[4];
        }
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 13.5, by0 = cy + 2.6;
      g.set(bx0, by0, C[5], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, C[5], 1);
      g.set(bx0, by0 + 1, C[5], 1);
    }
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 1.6, -ry + 1.2);
      g.set(bx0, by0, C[1], 1);
      g.set(bx0, by0 + 1, C[1], 1);
    }
    const happy = P2.spout > 0.32;
    const blink = bump(P2.u, 0.66, 0.73) > 0.45;
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 9.6, -1.8);
      if (blink || happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + (happy ? 1.1 : 0.8) - (2 - Math.abs(i)) * (happy ? 0.85 : 0.25), C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.8, 3.2, C[0]);
        g.ellipse(ex, ey + 0.8, 2.4, 2.2, C[1]);
        g.set(ex - 0.9, ey - 1.2, C[7], 1);
        g.set(ex, ey - 1.4, C[7], 1);
        g.set(ex + 1, ey + 1.1, C[3], 1);
      }
    }
    {
      const [mx, my] = rot(0, 6.6);
      if (P2.spout > 0.35) {
        g.ellipse(mx, my + 1.2, 4.6, 2.6, C[0]);
        g.ellipse(mx, my + 2, 2.8, 1.2, C[5]);
      } else {
        for (let i = -10; i <= 10; i++) {
          const q = i / 10;
          g.set(mx + i, my + q * q * 2.4 - 1.2, C[0], 1);
        }
        g.set(mx - 10, my - 1.8, C[0], 1);
        g.set(mx + 10, my - 1.8, C[0], 1);
      }
    }
    for (const s of [-1, 1]) {
      const flap = Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.6 : 0)) * 0.45 + P2.spout * 0.35;
      const [shX, shY] = rot(s * rx * 0.9, 2.5);
      const tipX = shX + s * (7.2 + 1.2 * flap), tipY = shY + 2.2 + 4.6 * flap;
      const ctrlX = (shX + tipX) / 2 + s * 1.5, ctrlY = (shY + tipY) / 2 - 2.2;
      for (let k = 0; k <= 7; k++) {
        const q = k / 7, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * shX + b * ctrlX + c2 * tipX, py = a * shY + b * ctrlY + c2 * tipY;
        const rad2 = lerp(3, 1.5, q) + 0.5 * Math.sin(Math.PI * q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -rad2 * 0.35 ? C[5] : dy > rad2 * 0.4 ? C[3] : C[4], 1);
          }
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const sa = wrap(t - T_SPOUT, D26);
    if (sa < 1.2) {
      const P0 = poseAt8(T_SPOUT);
      const bx0 = P0.x, by0 = 2 + P0.y - ry + 1;
      const grow = ease.outCubic(clamp(sa / 0.2));
      const fade = clamp((1.2 - sa) / 0.3);
      const h = 21 * grow * (1 - 0.7 * ease.inOutSine(seg(sa, 0.42, 0.85)));
      for (let k = 0; k <= h; k++) {
        const q = h > 0 ? k / h : 0;
        const w = lerp(2.1, 0.7, q) * (1 + 0.25 * Math.sin(k * 0.7 + sa * 14));
        const xoff = Math.sin(k * 0.45 + sa * 11) * (0.3 + 1.1 * q);
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          if (Math.abs(dx) > w + 0.2) continue;
          const col = dx === 0 ? C[7] : Math.abs(dx) < w * 0.55 ? G5[3] : G5[2];
          p.dot(bx0 + xoff + dx, by0 - k, col, fade * (0.75 + 0.25 * Math.sin(k * 0.6 + sa * 9)));
        }
      }
      p.glow(bx0, by0 - h * 0.5, 12 + h * 0.3, G5[2], 0.22 * fade);
      p.glow(bx0, by0 - h, 10, G5[3], 0.18 * fade);
      for (let i = 0; i < 22; i++) {
        const r = rng(o.seed, i, 19), delay = r.range(0, 0.36), L = r.range(0.55, 0.95);
        const age = sa - delay;
        if (age < 0 || age >= L) continue;
        const vx = r.range(-15, 15), vy = r.range(22, 40), rad2 = r.range(0.5, 1.5);
        const x = bx0 + vx * age, y = by0 - 2 - vy * age + 0.5 * 46 * age * age;
        const al = Math.min(1, age * 10, (L - age) * 4);
        p.dot(x, y, r.chance(0.5) ? C[7] : G5[3], al);
        if (rad2 > 0.9) p.glow(x, y, 3, G5[2], 0.32 * al);
      }
    }
    p.glow(cx, cy, 36, C[5], 0.07);
  }
  function draw27(p, time, o) {
    const t = shift(time, D26, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt8(t);
    cycle(t, D26, 6, o.seed * 5 + 2, (r) => r.range(1.6, 2.8), (age, L, r) => {
      const rad2 = r.chance(0.6) ? r.range(0.6, 1.3) : r.range(1.5, 2.4), x0 = r.range(-34, 34), y0 = r.range(12, 66), v = 18 + 12 * rad2;
      const end = Math.min(L, (y0 + 30) / v);
      if (age > end) return;
      const ph = r.next() * TAU, x = x0 + Math.sin(age * (4 + 2 / rad2) + ph) * (0.6 + rad2 * 0.8), y = y0 - v * age;
      bubble(p, x, y, rad2, [G5[3], G5[3], G5[2], G5[1]], Math.min(1, age * 3, (end - age) * 3), 0.1 * Math.sin(age * 9 + ph));
    });
    drawWhale(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/owl.js
  var owl_exports = {};
  __export(owl_exports, {
    draw: () => draw28,
    meta: () => meta48
  });
  var meta48 = {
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
      seed: 1
    }
  };
  var D27 = meta48.duration;
  var BODY7 = new Grid(-34, -34, 68, 64);
  var T_HOOT = 0.58 * D27;
  var T_HOOT2 = 0.67 * D27;
  function poseAt9(t) {
    const u = wrap(t, D27) / D27;
    const open = bump(u, 0.15, 0.75);
    const beat = Math.sin(TAU * 3 * seg(u, 0.15, 0.75)) * open;
    const hoot = bump(u, 0.54, 0.76);
    return {
      u,
      open,
      beat,
      hoot,
      x: 1.8 * Math.sin(u * TAU + 0.3),
      y: 2 - 2.6 * open - 1.4 * beat,
      ht: 0.15 * Math.sin(u * TAU * 2 + 0.5) + 0.12 * open * Math.sin(u * TAU * 4)
    };
  }
  function drawOwl(p, C, G5, t, o, P2) {
    const g = BODY7.clear();
    const cx = P2.x, cy = P2.y;
    const hcx = cx, hcy = cy - 12;
    const hcs = Math.cos(P2.ht), hsn = Math.sin(P2.ht);
    const hscr = (u, vr) => [hcx + u * hcs - vr * hsn, hcy + u * hsn + vr * hcs];
    const hinv = (X, Y) => {
      const dx = X - hcx, dy = Y - hcy;
      return [dx * hcs + dy * hsn, -dx * hsn + dy * hcs];
    };
    for (const s of [-1, 1]) {
      const wig = 0.6 * Math.sin(P2.u * TAU * 2 + s);
      for (let k = 0; k <= 5; k++) {
        const q = k / 5;
        const [px, py] = hscr(s * (8.5 + 2.6 * q + 0.5 * wig * q), -10.5 - 6.4 * q);
        const rad2 = lerp(2.2, 0.6, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[4] : C[3], 1);
          }
      }
    }
    const brx = 13.2 + 0.7 * P2.hoot, bry = 12.2 + 0.5 * P2.hoot;
    g.shade(cx - 18, cy - 10, cx + 18, cy + 20, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / brx, dy = (Y - (cy + 4.5)) / bry;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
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
    for (const s of [-1, 1]) {
      const fx = cx + s * 4.6, fy = cy + 15.6 - P2.open * 1.2;
      g.ellipse(fx, fy, 2.6, 1.5, C[5]);
      g.set(fx - 2, fy + 1, C[4], 1);
      g.set(fx + 2, fy + 1, C[4], 1);
      g.set(fx, fy + 1.4, C[4], 1);
    }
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
    const closed = P2.hoot > 0.55 || bump(P2.u, 0.84, 0.91) > 0.45;
    const lookX = Math.round(0.7 * Math.sin(P2.u * TAU * 2 + 0.5));
    for (const s of [-1, 1]) {
      const [ex, ey] = hscr(s * 5.6, -0.6);
      if (closed) {
        for (let i = -3; i <= 3; i++) g.set(ex + i, ey + 1.2 - Math.abs(i) * 0.25, C[0], 1);
      } else {
        g.ellipse(ex, ey, 3.9, 3.9, C[1]);
        g.ellipse(ex, ey, 3.3, 3.3, C[5]);
        g.ellipse(ex - 0.3, ey - 0.4, 2.8, 2.6, C[6]);
        g.ellipse(ex + lookX, ey, 1.9, 2, C[0]);
        g.set(ex + lookX - 0.9, ey - 1, C[7], 1);
        g.set(ex + lookX + 0.8, ey + 0.9, C[3], 1);
      }
    }
    {
      const [bx0, by0] = hscr(0, 1.6);
      if (P2.hoot > 0.35) {
        g.ellipse(bx0, by0 + 2.6, 2.3, 2, C[1]);
        g.ellipse(bx0, by0 + 3.3, 1.2, 0.9, C[3]);
        for (let i = 0; i <= 3; i++) g.set(bx0 + (i === 0 ? 0 : i === 1 ? -1 : i === 2 ? 1 : 0), by0 - 2 + i, C[5], 1);
      } else {
        for (let i = 0; i <= 4; i++) {
          const w = i < 2 ? 1 : i === 2 ? 2 : 1;
          for (let dx = -w; dx <= w; dx++) g.set(bx0 + dx, by0 - 1 + i, dx < 0 ? C[5] : dx > 0 ? C[4] : C[6], 1);
        }
      }
    }
    for (const s of [-1, 1]) {
      const shX = cx + s * 11.2, shY = cy - 1.5;
      const ar = lerp(1.18, -0.55, P2.open) + 0.32 * P2.beat;
      const a = s > 0 ? ar : Math.PI - ar;
      const wrX = shX + Math.cos(a) * 9, wrY = shY + Math.sin(a) * 9;
      const flen = 7.5 + 5.5 * P2.open;
      for (let k = 0; k < 5; k++) {
        const fa = s > 0 ? a + (k - 2) * 0.26 : a - (k - 2) * 0.26;
        const len2 = flen * (0.72 + 0.1 * k);
        const tx = wrX + Math.cos(fa) * len2, ty = wrY + Math.sin(fa) * len2;
        for (let q = 0; q <= 6; q++) {
          const qq = q / 6, px = lerp(wrX, tx, qq), py = lerp(wrY, ty, qq), rad2 = lerp(2.3, 0.7, qq);
          const ri = Math.ceil(rad2);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
              g.set(px + dx, py + dy, qq > 0.72 ? C[5] : qq < 0.3 ? C[3] : C[4], 1);
            }
        }
      }
      for (let k = 0; k <= 6; k++) {
        const q = k / 6, px = lerp(shX, wrX, q), py = lerp(shY, wrY, q), rad2 = lerp(3.4, 2, q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -rad2 * 0.3 ? C[4] : C[3], 1);
          }
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    for (const [ti, k] of [[T_HOOT, 0], [T_HOOT2, 1]]) {
      const age = wrap(t - ti, D27);
      if (age > 0.8) continue;
      const P0 = poseAt9(ti);
      const bx0 = P0.x, by0 = P0.y - 6;
      const rad2 = 2.6 + age * 13;
      const al = clamp(1 - age / 0.8) * 0.6;
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * TAU;
        p.dot(bx0 + Math.cos(a) * rad2, by0 + Math.sin(a) * rad2 * 0.82 - age * 3, C[7], al * (0.6 + 0.4 * Math.sin(a * 2 + k)));
      }
      p.glow(bx0, by0, 8 + age * 6, C[5], 0.14 * al);
    }
    p.glow(hcx, hcy + 2, 34, C[5], 0.07);
  }
  function draw28(p, time, o) {
    const t = shift(time, D27, o.seed), C = fit(o.palette, 8), G5 = fit(o.glow, 4);
    const P2 = poseAt9(t);
    drawOwl(p, C, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/chameleon.js
  var chameleon_exports = {};
  __export(chameleon_exports, {
    draw: () => draw29,
    meta: () => meta49
  });
  var meta49 = {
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
      seed: 1
    }
  };
  var D28 = meta49.duration;
  var BODY8 = new Grid(-30, -30, 60, 60);
  var T_EAT = 0.44 * D28;
  function poseAt10(t) {
    const u = wrap(t, D28) / D28;
    let ext = 0;
    if (u >= 0.34 && u < 0.42) ext = ease.outCubic((u - 0.34) / 0.08);
    else if (u >= 0.42 && u < 0.46) ext = 1;
    else if (u >= 0.46 && u < 0.56) ext = 1 - ease.inQuad((u - 0.46) / 0.1);
    const chew = bump(u, 0.58, 0.82);
    const happy = u > 0.58 && u < 0.88;
    const bugA = u < 0.44 ? 1 : clamp((u - 0.86) / 0.1);
    return {
      u,
      ext,
      chew,
      happy,
      bugA,
      x: 1.6 * Math.sin(u * TAU + 0.4) - 1.4 * ext,
      y: 1.2 * Math.sin(u * TAU * 2) - 1 * ext + 1.1 * chew,
      eyeA: u * TAU * 2,
      eyeB: -u * TAU * 3 + 1.2
    };
  }
  function bugAt(P2, t) {
    return [P2.x + 15 + 1.4 * Math.sin(P2.u * TAU * 3), P2.y - 17 + 2 * Math.sin(P2.u * TAU * 2 + 0.7)];
  }
  function drawChameleon(p, C, A, G5, t, o, P2) {
    const g = BODY8.clear();
    const cx = P2.x, cy = P2.y;
    const hx = cx, hy = cy - 9;
    {
      for (let k = 0; k <= 30; k++) {
        const q = k / 30, px = cx - 28 + 56 * q, py = cy + 19.5 - 1.6 * Math.sin(q * Math.PI) - 2.2 * q;
        const rad2 = 2.3 + 0.3 * Math.sin(q * 7);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -0.6 ? C[3] : C[2], 1);
          }
      }
      for (const [lx, ly, s] of [[cx - 21, cy + 14.5, -1], [cx + 20, cy + 13.5, 1]]) {
        g.ellipse(lx, ly, 4.2, 2.2, C[4]);
        g.ellipse(lx + s * 1.5, ly - 0.6, 2.4, 1.2, C[5]);
        g.line(lx - s * 3, ly + 1.5, lx + s * 3, ly - 1.2, C[2], 1);
      }
    }
    {
      const tcX = cx + 12.5, tcY = cy + 11.5;
      const sway = 0.22 * Math.sin(P2.u * TAU * 2 + 0.6);
      for (let k = 0; k <= 30; k++) {
        const q = k / 30;
        const th = Math.PI + q * TAU * 1.42 + sway * (0.4 + q);
        const r = lerp(9.6, 1.1, Math.pow(q, 0.92)) * (1 + 0.05 * Math.sin(P2.u * TAU * 4 + q * 4));
        const px = tcX + Math.cos(th) * r, py = tcY + Math.sin(th) * r * 0.9;
        const rad2 = lerp(3.1, 1, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx + dy < -1 ? C[5] : dx + dy > 1 ? C[3] : C[4], 1);
          }
      }
    }
    g.shade(cx - 14, cy - 4, cx + 14, cy + 21, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 9.8, dy = (Y - (cy + 8)) / 11;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if ((dx / 0.62) ** 2 + ((dy - 0.08) / 0.78) ** 2 < 1) col = C[5];
      if (light > 0.2) col = col === C[5] ? C[6] : C[5];
      if (light < -0.28) col = col === C[5] ? C[4] : C[3];
      if (light < -0.6) col = C[2];
      const band2 = Math.sin((Y - cy) * 0.62 - P2.u * TAU * 2 + (X - cx) * 0.2);
      if (band2 > 0.58) col = light > 0.05 ? C[5] : C[4];
      if (band2 < -0.68) col = light > 0.1 ? C[4] : C[3];
      return col;
    });
    for (const s of [-1, 1]) {
      const fx = cx + s * 5.6, fy = cy + 16.6;
      g.ellipse(fx, fy, 2.8, 1.9, C[4]);
      g.set(fx - 1.6, fy + 1.2, C[3], 1);
      g.set(fx, fy + 1.6, C[3], 1);
      g.set(fx + 1.6, fy + 1.2, C[3], 1);
      g.set(fx - 0.6, fy - 0.8, C[5], 1);
    }
    const hrx = 10.6, hry = 9.6;
    const inCrest = (u, vr) => {
      if (vr > -4.5 || vr < -13.8) return false;
      const q = clamp((-5 - vr) / 8.8);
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
      const band2 = Math.sin(vr * 0.72 - P2.u * TAU * 2 + u * 0.3);
      if (band2 > 0.58) col = light > 0.05 ? C[5] : C[4];
      if (band2 < -0.68) col = light > 0.1 ? C[4] : C[3];
      if (vr < -7.5 && !inHead) col = light > 0 ? C[5] : C[4];
      return col;
    });
    for (const s of [-1, 1]) {
      g.set(hx + s * 8.6, hy + 5.4, C[5], 1);
      g.set(hx + s * 7.6, hy + 6.4, C[5], 1);
    }
    {
      const mx = hx, my = hy + 6.6;
      const op = Math.max(P2.ext > 0.04 ? 0.7 : 0, P2.chew * 0.9);
      if (op > 0.05) {
        g.ellipse(mx, my + 0.6, 4.2 + 1.2 * op, 1.4 + 1.8 * op, C[0]);
        g.ellipse(mx, my + 1.2 + op, 2.2, 0.8 + 0.5 * op, A[1]);
      } else {
        for (let i = -7; i <= 7; i++) g.set(mx + i, my + i * i * 0.05 - 0.5, C[0], 1);
        g.set(mx - 7, my - 1.2, C[0], 1);
        g.set(mx + 7, my - 1.2, C[0], 1);
      }
    }
    const bx0 = bugAt(P2, t);
    for (const s of [-1, 1]) {
      const ex = hx + s * 7.4, ey = hy - 1.4;
      if (P2.happy) {
        g.ellipse(ex, ey, 4.8, 4.8, C[4]);
        g.ellipse(ex - 0.6, ey - 0.8, 3.4, 3, C[5]);
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.4 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 5.4, 5.2, C[3]);
        g.ellipse(ex, ey, 4.7, 4.5, C[4]);
        g.ellipse(ex - 0.8, ey - 1, 3.4, 3, C[5]);
        g.ellipse(ex, ey, 3, 3, C[6]);
        g.ellipse(ex - 0.3, ey - 0.4, 2.2, 2, C[7]);
        let lx, ly;
        if (P2.u > 0.32 && P2.u < 0.58) {
          const dx = bx0[0] - ex, dy = bx0[1] - ey, l = Math.hypot(dx, dy) || 1;
          lx = dx / l * 1.7;
          ly = dy / l * 1.7;
        } else {
          const ang = s < 0 ? P2.eyeA : P2.eyeB;
          lx = Math.sin(ang) * 1.6;
          ly = Math.cos(ang * 0.8) * 1.1;
        }
        g.ellipse(ex + lx, ey + ly, 1.55, 1.7, C[0]);
        g.set(ex + lx - 0.8, ey + ly - 0.9, C[7], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const [bgx, bgy] = bugAt(P2, t);
    if (P2.bugA > 0.02) {
      const al = P2.bugA;
      const fl = Math.sin(t * 42);
      p.glow(bgx, bgy, 10 + 2 * Math.sin(t * 18), G5[2], 0.36 * al);
      p.circle(bgx, bgy, 1.9, G5[3], al);
      p.dot(bgx, bgy, C[0], al);
      p.dot(bgx - 1.8, bgy - 1.6 + fl * 1.1, C[7], 0.85 * al);
      p.dot(bgx + 1.8, bgy - 1.6 - fl * 1.1, C[7], 0.85 * al);
    }
    if (P2.ext > 0.01) {
      const mx = hx, my = hy + 7;
      const tx = lerp(mx, bgx, P2.ext), ty = lerp(my, bgy, P2.ext);
      const ctrlX = (mx + tx) / 2, ctrlY = (my + ty) / 2 + 4.5 * P2.ext;
      const n = 16;
      let lastX = mx, lastY = my;
      for (let k = 0; k <= n; k++) {
        const q = k / n, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * mx + b * ctrlX + c2 * tx, py = a * my + b * ctrlY + c2 * ty;
        p.circle(px, py, 1.8, A[1]);
        p.circle(px - 0.3, py - 0.3, 1.1, A[2]);
        lastX = px;
        lastY = py;
      }
      p.circle(lastX, lastY, 2.6, A[1]);
      p.circle(lastX - 0.3, lastY - 0.4, 1.8, A[2]);
      p.dot(lastX - 0.8, lastY - 0.9, A[3]);
    }
    const eatAge = wrap(t - T_EAT, D28);
    if (eatAge < 0.5) {
      const P0 = poseAt10(T_EAT);
      const [ex, ey] = bugAt(P0, T_EAT);
      for (let i = 0; i < 8; i++) {
        const r = rng(o.seed, i, 71), a = i / 8 * TAU + r.range(-0.3, 0.3);
        const d = 2 + eatAge * r.range(16, 28);
        const al = clamp(1 - eatAge / 0.5) * 0.9;
        p.dot(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.85, i % 2 ? G5[3] : A[3], al);
        if (i % 2 === 0) p.glow(ex + Math.cos(a) * d, ey + Math.sin(a) * d * 0.85, 3, G5[2], 0.3 * al);
      }
    }
    p.glow(hx, hy + 4, 32, C[5], 0.07);
  }
  function draw29(p, time, o) {
    const t = shift(time, D28, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt10(t);
    drawChameleon(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/bee.js
  var bee_exports = {};
  __export(bee_exports, {
    draw: () => draw30,
    meta: () => meta50
  });
  var meta50 = {
    name: "Bee",
    desc: "A round fuzzy bee hovers side to side with blurring wings, bouncing antennae and waving arms, shedding a trail of golden pollen dust.",
    tags: ["critter", "bee", "insect", "meadow", "hover", "pollen", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 2.8,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#1c1004", "#3a2208", "#6a400c", "#a86810", "#e0a020", "#ffd040", "#ffe890", "#fffbe0"],
      accent: ["#7a1a2a", "#c43a52", "#f07088", "#ffc0cc"],
      glow: ["#7a4a08", "#d89018", "#ffd040", "#fff0a0"],
      seed: 1
    }
  };
  var D29 = meta50.duration;
  var BODY9 = new Grid(-30, -34, 60, 62);
  function poseAt11(t) {
    const u = wrap(t, D29) / D29;
    return {
      u,
      x: 7 * Math.sin(u * TAU * 2),
      y: 2 + 2.2 * Math.sin(u * TAU * 4 + 0.5),
      lean: -0.16 * Math.cos(u * TAU * 2),
      wf: Math.sin(u * TAU * 12),
      bob: Math.sin(u * TAU * 4 + 0.5)
    };
  }
  function drawWing(p, sx, sy, ang, len2, wid, C, outer, inner, vein) {
    const ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      const ex = Math.cos(a) * len2, ey = Math.sin(a) * wid;
      pts.push([sx + ca * (len2 + ex) * 0.5 + nx * ey, sy + sa * (len2 + ex) * 0.5 + ny * ey]);
    }
    p.poly(pts, outer, 1);
    const innerPts = pts.map(([x, y]) => [sx + (x - sx) * 0.68, sy + (y - sy) * 0.68]);
    p.poly(innerPts, inner, 1);
    if (vein) p.line(sx + ca * 2.2, sy + sa * 2.2, sx + ca * len2 * 0.92, sy + sa * len2 * 0.92, vein, 1);
  }
  function drawBee(p, C, A, G5, t, o, P2) {
    const g = BODY9.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    for (const s of [-1, 1]) {
      const [sx, sy] = rot(s * 9, -7.4);
      const baseAng = s > 0 ? -0.95 : Math.PI + 0.95;
      const ang = baseAng + s * 0.3 * P2.wf;
      for (const off of [-0.28, 0.28]) drawWing(p, sx, sy, ang + s * off, 13.5, 5.2, C, C[5], C[6], 0);
      drawWing(p, sx, sy, ang, 15.5, 6.2, C, C[6], C[7], C[5]);
    }
    const rx = 17, ry = 18.5;
    g.shade(cx - 20, cy - 20, cx + 20, cy + 21, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - cy;
      const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (r > 1 + 0.028 * Math.sin(ang * 18)) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      const dark = dy > 0.16 && dy < 0.42 || dy > 0.62 && dy < 0.86;
      let col;
      if (dark) {
        col = C[1];
        if (light > 0.2) col = C[2];
        if (light > 0.5) col = C[3];
        if (light < -0.3) col = C[0];
      } else {
        col = C[4];
        if (light > 0.15) col = C[5];
        if (light > 0.46) col = C[6];
        if (light < -0.28) col = C[3];
        if (light < -0.6) col = C[2];
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 4.4, by0 = cy - 16.8;
      const sway = 0.32 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.9 : 0.2)) - P2.lean * 1.2;
      let px = bx0, py = by0;
      for (let k = 1; k <= 8; k++) {
        const q = k / 8;
        const a = s * (0.28 + 0.28 * q + sway * q);
        px += Math.sin(a) * 1.45;
        py -= Math.cos(a) * 1.45;
        const rad2 = lerp(1.25, 0.75, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[2] : C[1], 1);
          }
      }
      g.ellipse(px, py - 0.8, 2.6, 2.6, C[4]);
      g.ellipse(px - 0.5, py - 1.3, 1.5, 1.4, C[5]);
    }
    for (const s of [-1, 1]) {
      const ax = cx + s * 13.6, ay = cy + 5.6;
      const wv = 0.4 * Math.sin(P2.u * TAU * 4 + (s < 0 ? 1.2 : 0));
      const ang = s > 0 ? 0.45 + wv : Math.PI - 0.45 - wv;
      for (let k = 0; k <= 6; k++) {
        const q = k / 6, px = ax + Math.cos(ang) * 7.2 * q, py = ay + Math.sin(ang) * 7.2 * q;
        const rad2 = lerp(2.6, 1.5, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[5] : C[4], 1);
          }
      }
    }
    for (const s of [-1, 1]) {
      const lx = cx + s * 5.2, ly = cy + 18;
      for (let k = 0; k < 4; k++) g.set(lx + s * 0.35 * k, ly + k, C[1], 1);
      g.set(lx + s * 1.2, ly + 4, C[2], 1);
    }
    const blink = bump(P2.u, 0.5, 0.56) > 0.45;
    const lookX = Math.round(1.1 * Math.sin(P2.u * TAU * 2));
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 7.2, -5.2);
      if (blink) {
        for (let i = -3; i <= 3; i++) g.set(ex + i, ey + 1 - Math.abs(i) * 0.3, C[0], 1);
      } else {
        g.ellipse(ex, ey, 4.4, 5.2, C[0]);
        g.ellipse(ex, ey + 1, 3.8, 3.8, C[1]);
        g.ellipse(ex + lookX - 1.3, ey - 1.8, 1.3, 1.4, C[7]);
        g.set(ex + lookX, ey - 2.4, C[7], 1);
        g.set(ex + lookX + 1.4, ey + 1.8, C[3], 1);
      }
    }
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 12.4, 1.2);
      g.set(bx0, by0, A[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
      g.set(bx0, by0 + 1, A[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0 + 1, A[2], 1);
    }
    {
      const [mx, my] = rot(0, 2.4);
      for (let i = -3; i <= 3; i++) g.set(mx + i, my + i * i * 0.32, C[0], 1);
      g.set(mx - 4, my - 0.5, C[0], 1);
      g.set(mx + 4, my - 0.5, C[0], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    cycle(t, D29, 14, o.seed * 3 + 5, 1.5, (age, L, r) => {
      const x0 = r.range(-22, 22), y0 = r.range(6, 22);
      const x = P2.x * 0.55 + x0 + Math.sin(age * 3 + r.next() * 6) * 3 - P2.x * 0.4 * (age / L);
      const y = P2.y + y0 + age * r.range(5, 12);
      const al = Math.min(1, age * 3, (L - age) * 3) * (0.55 + 0.4 * Math.sin(age * 7 + r.next() * 6));
      if (al <= 0.02) return;
      const big = r.chance(0.35);
      p.dot(x, y, big ? G5[3] : G5[2], al);
      if (big) p.glow(x, y, 3, G5[2], 0.35 * al);
    });
    p.glow(cx, cy, 42, G5[2], 0.13);
  }
  function draw30(p, time, o) {
    const t = shift(time, D29, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt11(t);
    drawBee(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/rabbit.js
  var rabbit_exports = {};
  __export(rabbit_exports, {
    draw: () => draw31,
    meta: () => meta51
  });
  var meta51 = {
    name: "Rabbit",
    desc: "A front-facing cream bunny crouches, springs into the air with long ears trailing and paws tucked to its cheeks, then lands with a squash and a puff of dust.",
    tags: ["critter", "rabbit", "bunny", "meadow", "hop", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2a1a18", "#4a302c", "#7a5448", "#b08a78", "#e0c4b0", "#f6e6d8", "#fff6ee", "#ffffff"],
      accent: ["#8a3040", "#c85a6e", "#f08a9a", "#ffc8d0"],
      glow: ["#4a2c30", "#a06870", "#e8b0b8", "#fff0f2"],
      seed: 1
    }
  };
  var D30 = meta51.duration;
  var BODY10 = new Grid(-28, -40, 56, 66);
  var T_LAND5 = 0.58 * D30;
  function poseAt12(t) {
    const u = wrap(t, D30) / D30;
    const crouch = bump(u, 0.12, 0.24);
    const air = bump(u, 0.24, 0.58);
    const land = bump(u, 0.58, 0.72);
    const stretch = bump(u, 0.24, 0.4);
    let hopY = 0;
    if (u >= 0.12 && u < 0.24) hopY = 2 * ease.outCubic((u - 0.12) / 0.12);
    else if (u >= 0.24 && u < 0.58) {
      const q = (u - 0.24) / 0.34;
      hopY = lerp(2, 0, clamp(q * 6)) - 12 * Math.sin(Math.PI * q);
    } else if (u >= 0.58 && u < 0.72) hopY = 1.5 * Math.sin(Math.PI * (u - 0.58) / 0.14);
    return {
      u,
      hopY,
      air,
      crouch,
      land,
      sx: 1 + 0.09 * crouch - 0.06 * stretch + 0.09 * land,
      sy: 1 - 0.07 * crouch + 0.07 * stretch - 0.07 * land,
      x: 1.8 * Math.sin(u * TAU + 0.4),
      lean: 0.05 * Math.sin(u * TAU * 2)
    };
  }
  function drawRabbit(p, C, A, G5, t, o, P2) {
    const g = BODY10.clear();
    const cx = P2.x, by = 6 + P2.hopY;
    const hy = by - 12;
    {
      const tx0 = cx + 7.5, ty0 = by + 10.5;
      for (let dy = -6; dy <= 6; dy++)
        for (let dx = -6; dx <= 6; dx++) {
          const r = Math.hypot(dx, dy) + 0.5 * Math.sin(Math.atan2(dy, dx) * 7);
          if (r > 5.4) continue;
          g.set(tx0 + dx, ty0 + dy, dx + dy < -2 ? C[7] : dx + dy > 2 ? C[4] : C[5], 1);
        }
    }
    for (const s of [-1, 1]) {
      const len2 = 15.5;
      const sway = 0.55 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.7 : 0.1));
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const q = k / 12;
        const Pq = poseAt12(t - q * 0.15);
        const rootX = Pq.x + s * 4.6, rootY = 6 + Pq.hopY - 12 - 8.5;
        const px = rootX + s * (4.2 * Math.pow(q, 1.25) + 1.4 * sway * q);
        const py = rootY - len2 * q + 1.6 * Math.abs(sway) * q;
        pts.push([px, py, q]);
      }
      for (let k = 0; k < pts.length; k++) {
        const [px, py, q] = pts[k];
        const rad2 = lerp(3.5, 1.5, Math.pow(q, 0.9)) + 0.4 * Math.sin(Math.PI * q);
        const ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < -rad2 * 0.3 ? C[6] : dx > rad2 * 0.35 ? C[4] : C[5], 1);
          }
        if (q > 0.16 && q < 0.92) {
          const ir = rad2 * 0.45, ri2 = Math.ceil(ir);
          for (let dy = -ri2; dy <= ri2; dy++)
            for (let dx = -ri2; dx <= ri2; dx++) {
              if (dx * dx + dy * dy > ir * ir + 0.2) continue;
              g.set(px + dx - s * 0.3, py + dy, A[2], 1);
            }
        }
      }
    }
    const brx = 12 * P2.sx, bry = 11.5 * P2.sy;
    g.shade(cx - 15, by - 12, cx + 15, by + 15, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / brx, dy = (Y - (by + 2)) / bry;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[5];
      if ((dx / 0.62) ** 2 + ((dy - 0.05) / 0.75) ** 2 < 1) col = C[6];
      if (light > 0.2) col = col === C[6] ? C[7] : C[6];
      if (light < -0.28) col = col === C[6] ? C[5] : C[4];
      if (light < -0.6) col = C[3];
      return col;
    });
    for (const s of [-1, 1]) {
      const fx = cx + s * 5.4 * P2.sx, fy = by + 12.4 - P2.air * 2.2;
      g.ellipse(fx, fy, 4, 2.2, C[5]);
      g.ellipse(fx - 0.4, fy - 0.6, 3, 1.2, C[6]);
      g.set(fx - 1.4, fy + 1.4, C[4], 1);
      g.set(fx, fy + 1.6, C[4], 1);
      g.set(fx + 1.4, fy + 1.4, C[4], 1);
    }
    const hrx = 12.6 * P2.sx, hry = 10.8 * P2.sy;
    g.shade(cx - 15, hy - 13, cx + 15, hy + 13, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / hrx, dy = (Y - hy) / hry;
      if (Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dy), 2.15) > 1) return 0;
      const light = -dx * 0.5 - dy * 0.72;
      let col = C[5];
      if (light > 0.14) col = C[6];
      if (light > 0.46) col = C[7];
      if (light < -0.28) col = C[4];
      if (light < -0.6) col = C[3];
      return col;
    });
    for (const s of [-1, 1]) {
      const px0 = cx + s * (8.4 - 2.6 * P2.air) * P2.sx, py0 = by - 1.5 - 5.5 * P2.air;
      g.ellipse(px0, py0, 3, 3.5, C[5]);
      g.ellipse(px0 - 0.5, py0 - 0.6, 2.1, 2.4, C[6]);
      g.set(px0 - 1, py0 + 1.4, C[4], 1);
      g.set(px0 + 1, py0 + 1.4, C[4], 1);
    }
    const happy = P2.air > 0.35;
    const blink = bump(P2.u, 0.8, 0.87) > 0.45;
    for (const s of [-1, 1]) {
      const ex = cx + s * 5 * P2.sx, ey = hy - 1.4 * P2.sy;
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.8, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.7, 3.2, C[0]);
        g.ellipse(ex, ey + 0.7, 2.2, 2.2, C[1]);
        g.set(ex - 0.8, ey - 1.2, C[7], 1);
        g.set(ex + 0.1, ey - 1.4, C[7], 1);
        g.set(ex + 0.9, ey + 1.1, C[3], 1);
      }
    }
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 8.6 * P2.sx, by0 = hy + 2.4 * P2.sy;
      g.set(bx0, by0, A[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
      g.set(bx0, by0 + 1, A[2], 1);
    }
    {
      const nx0 = cx, ny0 = hy + 2.2 * P2.sy;
      g.ellipse(nx0, ny0, 1.9, 1.4, A[1]);
      g.set(nx0 - 0.6, ny0 - 0.5, A[3], 1);
      if (happy) {
        g.ellipse(nx0, ny0 + 3, 2, 2, C[1]);
        g.ellipse(nx0, ny0 + 3.6, 1.2, 1, A[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(nx0 + s * q * 2.3, ny0 + 1.3 + Math.sin(Math.PI * q) * 1.2, C[1], 1);
          }
        g.set(nx0, ny0 + 1.3, C[1], 1);
        g.set(nx0 - 0.6, ny0 + 3, C[7], 1);
        g.set(nx0 + 0.6, ny0 + 3, C[7], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    for (const s of [-1, 1]) {
      const wx = cx + s * 4.6 * P2.sx, wy = hy + 3.6 * P2.sy;
      for (const [dy, len2, slope] of [[-1.6, 7.5, -0.3], [-0.2, 8.2, 0.02], [1.2, 7.4, 0.34]]) {
        for (let k = 1; k <= len2; k++) {
          const q = k / len2;
          p.dot(wx + s * k, wy + dy * q + slope * k * 0.5, C[7], 0.8 * (1 - q * 0.45));
        }
      }
    }
    const landAge = wrap(t - T_LAND5, D30);
    if (landAge < 0.65) {
      const P0 = poseAt12(T_LAND5);
      for (let i = 0; i < 8; i++) {
        const r = rng(o.seed, i, 47), s = i % 2 ? 1 : -1;
        const a = r.range(-0.5, 0.5);
        const e = ease.outCubic(clamp(landAge / r.range(0.42, 0.6)));
        const x = P0.x + s * (5 + r.range(8, 16) * e) + Math.cos(a) * 2 * e;
        const y = 6 + P0.hopY + 13 - r.range(2, 6) * e + Math.sin(a) * 2;
        const rad2 = 1.4 + r.range(2.2, 3.8) * e, al = clamp(1 - landAge / 0.65) * 0.42;
        p.disc(x, y, rad2, C[6], (d) => al * (1 - d * 0.8));
        p.disc(x, y, rad2 * 0.55, C[7], (d) => al * 0.9 * (1 - d * 0.7));
      }
    }
    p.glow(cx, hy + 2, 32, C[5], 0.08);
  }
  function draw31(p, time, o) {
    const t = shift(time, D30, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt12(t);
    drawRabbit(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/dragon.js
  var dragon_exports = {};
  __export(dragon_exports, {
    draw: () => draw32,
    meta: () => meta52
  });
  var meta52 = {
    name: "Dragon",
    desc: "A round green baby dragon inhales and puffs its cheeks, spreads its wings and breathes a burst of flickering flame and embers before settling.",
    tags: ["critter", "dragon", "fantasy", "fire", "wings", "breath", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.6,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0c1a10", "#163424", "#1f5236", "#2c7848", "#3ea45c", "#68c87a", "#a8e89c", "#e4ffd8"],
      accent: ["#5a3208", "#a06010", "#e8a020", "#ffd870"],
      glow: ["#7a2408", "#d8600c", "#ffb020", "#fff080"],
      seed: 1
    }
  };
  var D31 = meta52.duration;
  var BODY11 = new Grid(-36, -36, 72, 70);
  var T_BREATH = 0.36 * D31;
  function poseAt13(t) {
    const u = wrap(t, D31) / D31;
    const inhale = bump(u, 0.14, 0.34);
    const breath = bump(u, 0.34, 0.64);
    const open = 0.42 + 0.42 * bump(u, 0.08, 0.72);
    const flap = Math.sin(u * TAU * 6) * open;
    return {
      u,
      inhale,
      breath,
      open,
      flap,
      x: 2 * Math.sin(u * TAU + 0.3),
      y: 1.4 * Math.sin(u * TAU * 2) - 2 * inhale + 2.2 * breath,
      tilt: 0.06 * Math.sin(u * TAU * 2) + 0.05 * breath,
      tail: Math.sin(u * TAU * 2 + 0.6)
    };
  }
  function wingPts3(s, shX, shY, a0) {
    const dir = (a, len2) => [shX + s * Math.cos(a) * len2, shY + Math.sin(a) * len2];
    const el = dir(a0, 7.5);
    const t0 = dir(a0 - 0.42, 15.5), t1 = dir(a0 - 0.02, 17.5), t2 = dir(a0 + 0.42, 15);
    const m0 = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2], m1 = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2];
    return { el, t0, t1, t2, m0, m1 };
  }
  function drawDragon(p, C, A, G5, t, o, P2) {
    const g = BODY11.clear();
    const cx = P2.x, cy = P2.y;
    const cs = Math.cos(P2.tilt), sn = Math.sin(P2.tilt);
    const head2 = (dx, dy) => [cx + dx * cs - dy * sn, cy - 10 + dx * sn + dy * cs];
    {
      const n = 12;
      let px = cx + 8, py = cy + 15;
      for (let k = 0; k <= n; k++) {
        const q = k / n;
        const a = 0.5 + 1.5 * q + 0.35 * P2.tail * q;
        px += Math.cos(a) * 1.9;
        py += Math.sin(a) * 1.9;
        const rad2 = lerp(4.2, 1.3, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -rad2 * 0.3 ? C[5] : dy > rad2 * 0.4 ? C[3] : C[4], 1);
          }
      }
      g.ellipse(px + 1, py - 1, 2.6, 2, A[2]);
      g.set(px, py - 2, A[3], 1);
    }
    for (const s of [-1, 1]) {
      const shX = cx + s * 10.5, shY = cy + 1.5;
      const a0 = lerp(1.15, -0.42, P2.open) + 0.3 * P2.flap;
      const { el, t0, t1, t2, m0, m1 } = wingPts3(s, shX, shY, a0);
      g.poly([[shX, shY], el, t0, m0, t1, m1, t2], C[3], 1);
      g.poly([[shX, shY], el, t1, m1, t2], C[4], 1);
      for (const [ax, ay, bx, by] of [[shX, shY, el[0], el[1]], [el[0], el[1], t0[0], t0[1]], [el[0], el[1], t1[0], t1[1]], [el[0], el[1], t2[0], t2[1]]]) {
        for (let k = 0; k <= 4; k++) {
          const q = k / 4;
          g.set(lerp(ax, bx, q), lerp(ay, by, q), k < 2 ? C[5] : C[2], 1);
        }
      }
    }
    g.shade(cx - 18, cy - 6, cx + 18, cy + 24, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 14.2, dy = (Y - (cy + 7.5)) / 14.6;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if ((dx / 0.66) ** 2 + ((dy - 0.06) / 0.8) ** 2 < 1) {
        col = A[1];
        if (light > 0.1) col = A[2];
        if (light > 0.42) col = A[3];
        if (light < -0.3) col = A[0];
        const sy = Math.round((dy + 0.4) * 12);
        if (Math.abs((dy + 0.4) * 12 - sy) < 0.16 && dy > -0.3) col = A[0];
      } else {
        if (light > 0.14) col = C[5];
        if (light > 0.46) col = C[6];
        if (light < -0.28) col = C[3];
        if (light < -0.6) col = C[2];
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const fx = cx + s * 7.2, fy = cy + 21.2;
      g.ellipse(fx, fy, 4.8, 3, C[4]);
      g.ellipse(fx - 0.5, fy - 0.8, 3.4, 1.6, C[5]);
      for (const d of [-2, 0, 2]) g.set(fx + d, fy + 2.4, C[2], 1);
    }
    for (const s of [-1, 1]) {
      const ax = cx + s * 12.6, ay = cy + 5.6;
      const wv = 0.22 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 1.1 : 0)) - 0.18 * P2.breath;
      for (let k = 0; k <= 5; k++) {
        const q = k / 5, px = ax + s * (2.8 * q + wv * q * 2), py = ay + 4.6 * q;
        const rad2 = lerp(3.2, 2, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < 0 ? C[5] : C[3], 1);
          }
      }
    }
    const hrx = 15.6 + 1.6 * P2.inhale, hry = 12.2 + 1 * P2.inhale;
    g.shade(cx - 22, cy - 28, cx + 22, cy + 2, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - (cy - 10);
      const dx = (dx0 * cs + dy0 * sn) / hrx, dy = (-dx0 * sn + dy0 * cs) / hry;
      if (Math.pow(Math.abs(dx), 2.15) + Math.pow(Math.abs(dy), 2.15) > 1) return 0;
      const light = -dx * 0.5 - dy * 0.7;
      let col = C[4];
      if ((dx / 0.62) ** 2 + ((dy - 0.42) / 0.55) ** 2 < 1) {
        col = A[1];
        if (light > 0.1) col = A[2];
        if (light < -0.3) col = A[0];
      } else {
        if (light > 0.14) col = C[5];
        if (light > 0.46) col = C[6];
        if (light < -0.28) col = C[3];
        if (light < -0.6) col = C[2];
      }
      return col;
    });
    for (const s of [-1, 1]) {
      const [bx0, by0] = head2(s * 8.6, -9.5);
      for (let k = 0; k <= 6; k++) {
        const q = k / 6;
        const px = bx0 + s * (2.2 * q + 1.6 * q * q), py = by0 - 7.5 * q + 0.8 * q * q;
        const rad2 = lerp(2.3, 0.7, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? A[3] : A[1], 1);
          }
      }
    }
    for (const s of [-1, 1]) {
      const [ex, ey] = head2(s * 13.4, -4);
      g.ellipse(ex + s * 1.4, ey, 3.2, 2.2, C[3]);
      g.ellipse(ex + s * 1.8, ey - 0.4, 2, 1.2, C[5]);
    }
    if (P2.inhale > 0.2) {
      for (const s of [-1, 1]) {
        const [qx, qy] = head2(s * 10.6, 2.6);
        const r = 2.2 + 1.8 * P2.inhale;
        g.ellipse(qx, qy, r, r * 0.92, C[5]);
        g.ellipse(qx - 0.5, qy - 0.5, r * 0.6, r * 0.55, C[6]);
      }
    }
    for (const s of [-1, 1]) {
      const [nx, ny] = head2(s * 2.2, 1.2);
      g.set(nx, ny, C[1], 1);
      g.set(nx, ny + 1, C[1], 1);
    }
    const happy = P2.breath > 0.35;
    const blink = bump(P2.u, 0.86, 0.93) > 0.45;
    const lookX = Math.round(0.8 * Math.sin(P2.u * TAU * 2 + 0.4));
    for (const s of [-1, 1]) {
      const [ex, ey] = head2(s * 6.8, -1.6);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 3.1, 3.7, C[0]);
        g.ellipse(ex, ey + 0.9, 2.6, 2.6, C[1]);
        g.set(ex + lookX - 1, ey - 1.4, C[7], 1);
        g.set(ex + lookX - 0.1, ey - 1.7, C[7], 1);
        g.set(ex + lookX + 1, ey + 1.2, C[3], 1);
      }
    }
    {
      const [mx, my] = head2(0, 4.4);
      const j = clamp(P2.breath * 1.6);
      if (j > 0.08) {
        g.ellipse(mx, my + 0.8 + 1.4 * j, 3.6 + 2.8 * j, 1 + 3.4 * j, C[0]);
        if (j > 0.4) g.ellipse(mx, my + 1.8 + 2.2 * j, 2.2 + 1 * j, 0.8 + 1 * j, A[1]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 4; i++) {
            const q = i / 4;
            g.set(mx + s * q * 3.4, my + 1.2 + Math.sin(Math.PI * q) * 1.3, C[1], 1);
          }
        g.set(mx, my + 1.2, C[1], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const ba = wrap(t - T_BREATH, D31);
    if (ba < 0.85) {
      const P0 = poseAt13(T_BREATH);
      const grow = ease.outCubic(clamp(ba / 0.16));
      const fade = clamp((0.85 - ba) / 0.32);
      const mx = P0.x, my = P0.y - 5.6;
      for (let i = 0; i < 8; i++) {
        const r = rng(o.seed, i, 33);
        const dist = 3 + r.range(5, 15) * grow + 5 * ba;
        const ang = r.range(-1.15, 1.15);
        const fx = mx + Math.sin(ang) * dist + Math.sin(t * 21 + i * 1.7) * 1.4;
        const fy = my + 3 + Math.cos(ang) * dist * 0.85 + Math.sin(t * 17 + i * 2.3) * 1.4;
        const rad2 = (2.6 + r.range(2, 4.6) * grow) * (1 - 0.35 * ba);
        p.disc(fx, fy, rad2 * 1.6, G5[1], (d) => 0.32 * fade * (1 - d));
        p.disc(fx, fy, rad2, G5[2], (d) => 0.85 * fade * (1 - d * 0.9));
        p.disc(fx, fy, rad2 * 0.56, G5[3], (d) => 0.95 * fade * (1 - d * 0.8));
        p.disc(fx, fy, rad2 * 0.26, C[7], () => 0.9 * fade);
        p.glow(fx, fy, rad2 * 2.2, G5[2], 0.22 * fade);
      }
      for (let i = 0; i < 14; i++) {
        const r = rng(o.seed, i, 67);
        const delay = r.range(0, 0.26), L = r.range(0.45, 0.8);
        const age = ba - delay;
        if (age < 0 || age >= L) continue;
        const vx = r.range(-26, 26), vy = r.range(-20, 10);
        const x = mx + vx * age, y = my + 4 + vy * age + 26 * age * age;
        const al = Math.min(1, age * 8, (L - age) * 4);
        p.dot(x, y, r.chance(0.5) ? G5[3] : C[7], al);
        p.glow(x, y, 3, G5[2], 0.34 * al);
      }
    }
    p.glow(cx, cy - 2, 40, C[5], 0.07 + 0.06 * P2.breath);
  }
  function draw32(p, time, o) {
    const t = shift(time, D31, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt13(t);
    drawDragon(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/panda.js
  var panda_exports = {};
  __export(panda_exports, {
    draw: () => draw33,
    meta: () => meta53
  });
  var meta53 = {
    name: "Panda",
    desc: "A round front-facing panda raises a bamboo stalk, takes a crunchy bite, then chews happily with puffed cheeks as bamboo crumbs drift down.",
    tags: ["critter", "panda", "bear", "bamboo", "forest", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.6,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0e0e12", "#1c1c24", "#32323e", "#52525e", "#8a8a94", "#c8c8d0", "#eeeef2", "#ffffff"],
      accent: ["#1e3a14", "#3a6a22", "#5c9a32", "#a4d060"],
      glow: ["#4a2a30", "#a06070", "#f0a0b0", "#fff0f4"],
      seed: 1
    }
  };
  var D32 = meta53.duration;
  var BODY12 = new Grid(-34, -34, 68, 70);
  var T_BITE = 0.36 * D32;
  function poseAt14(t) {
    const u = wrap(t, D32) / D32;
    const raise = bump(u, 0.14, 0.44);
    const open = bump(u, 0.26, 0.42);
    const chew = bump(u, 0.44, 0.88);
    const chewWave = Math.sin(TAU * 5 * seg(u, 0.44, 0.88)) * chew;
    return {
      u,
      raise,
      open,
      chew,
      chewWave,
      x: 2 * Math.sin(u * TAU + 0.4),
      y: 1.4 * Math.sin(u * TAU * 2) + 0.8 * chewWave,
      tilt: 0.07 * Math.sin(u * TAU * 2) + 0.06 * raise,
      ear: 0.5 * Math.sin(u * TAU * 4)
    };
  }
  function drawPanda(p, C, A, G5, t, o, P2) {
    const g = BODY12.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.tilt), sn = Math.sin(P2.tilt);
    const head2 = (dx, dy) => [cx + dx * cs - dy * sn, cy - 9 + dx * sn + dy * cs];
    for (const s of [-1, 1]) {
      const fx = cx + s * 8.6, fy = cy + 20.6;
      g.ellipse(fx, fy, 6, 3.8, C[1]);
      g.ellipse(fx, fy - 0.4, 4, 2.2, C[2]);
      g.ellipse(fx, fy, 3.2, 1.8, C[4]);
      for (const d of [-2, 0, 2]) g.set(fx + d, fy + 1.6, C[2], 1);
    }
    g.shade(cx - 20, cy - 9, cx + 20, cy + 25, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = (X - cx) / 17.5, dy = (Y - (cy + 8)) / 16;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[6];
      if (light > 0.14) col = C[7];
      if (light < -0.28) col = C[5];
      if (light < -0.58) col = C[4];
      if ((dx / 0.72) ** 2 + ((dy + 0.1) / 0.5) ** 2 < 1 && light < 0.1) col = C[5];
      return col;
    });
    for (const s of [-1, 1]) {
      const shX = cx + s * 15.4, shY = cy + 3.2;
      const pawX = s < 0 ? cx - 12.2 : cx + 14.4;
      const pawY = s < 0 ? cy + 13.4 : cy + 10.8 + 1 * P2.raise;
      for (let k = 0; k <= 7; k++) {
        const q = k / 7;
        const px = lerp(shX, pawX, q) + s * Math.sin(Math.PI * q) * 2.4;
        const py = lerp(shY, pawY, q) + Math.sin(Math.PI * q) * 0.8;
        const rad2 = lerp(4.6, 3.4, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx + dy < -rad2 * 0.5 ? C[3] : dx + dy > rad2 * 0.4 ? C[0] : C[1], 1);
          }
      }
      if (s < 0) {
        g.ellipse(pawX, pawY, 4.2, 3.8, C[1]);
        g.ellipse(pawX - 0.6, pawY - 0.8, 2.6, 2, C[3]);
        for (const d of [-1.6, 0, 1.6]) g.set(pawX + d, pawY + 2.4, C[2], 1);
      }
    }
    {
      const bx0 = cx + 17.5, by0 = cy + 19;
      const tipX = lerp(cx + 9.5, cx + 2.8, P2.raise);
      const tipY = lerp(cy - 6.5, cy - 1.4, P2.raise);
      const midX = cx + 15.8, midY = cy + 5;
      const n = 26;
      for (let k = 0; k <= n; k++) {
        const q = k / n, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * bx0 + b * midX + c2 * tipX + Math.sin(q * 3.2 + P2.u * TAU * 2) * 0.6 * q;
        const py = a * by0 + b * midY + c2 * tipY;
        const rad2 = lerp(2.7, 1.9, q), ri = Math.ceil(rad2);
        const node = Math.abs(q * n % 5 - 2.5) < 0.35;
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            const col = node ? A[1] : dx < -rad2 * 0.35 ? A[3] : dx > rad2 * 0.4 ? A[1] : A[2];
            g.set(px + dx, py + dy, col, 1);
          }
      }
      for (const [q, ang, len2] of [[0.84, -0.9, 5.8], [0.92, -0.3, 5.2], [0.78, -1.5, 4.4]]) {
        const a0 = (1 - q) * (1 - q), b0 = 2 * (1 - q) * q, c0 = q * q;
        const lx = a0 * bx0 + b0 * midX + c0 * tipX, ly = a0 * by0 + b0 * midY + c0 * tipY;
        const a = ang + 0.12 * Math.sin(P2.u * TAU * 2 + q * 5);
        for (let k = 0; k <= 6; k++) {
          const qq = k / 6, px = lx + Math.cos(a) * len2 * qq, py = ly + Math.sin(a) * len2 * qq;
          const rad2 = Math.sin(Math.PI * qq) * 1.6 + 0.4, ri = Math.ceil(rad2);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
              g.set(px + dx, py + dy, dy < 0 ? A[3] : A[2], 1);
            }
        }
      }
    }
    {
      const pawX = cx + 14.4, pawY = cy + 10.8 + 1 * P2.raise;
      g.ellipse(pawX, pawY, 4.2, 3.8, C[1]);
      g.ellipse(pawX - 0.6, pawY - 0.8, 2.6, 2, C[3]);
      for (const d of [-1.6, 0, 1.6]) g.set(pawX + d, pawY + 2.4, C[2], 1);
    }
    for (const s of [-1, 1]) {
      const [ex, ey] = head2(s * 12.8, -12.2 - 0.6 * P2.ear * (s < 0 ? -1 : 1));
      g.ellipse(ex, ey, 5.4, 5.2, C[1]);
      g.ellipse(ex, ey + 0.4, 3.4, 3.2, C[3]);
      g.ellipse(ex - 0.6, ey - 0.4, 2, 1.8, C[4]);
    }
    const hrx = 17.2, hry = 15;
    g.shade(cx - 22, cy - 28, cx + 22, cy + 9, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - (cy - 9);
      const dx = (dx0 * cs + dy0 * sn) / hrx, dy = (-dx0 * sn + dy0 * cs) / hry;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[6];
      if (light > 0.14) col = C[7];
      if (light < -0.28) col = C[5];
      if (light < -0.58) col = C[4];
      return col;
    });
    const happy = P2.chew > 0.25;
    const blink = bump(P2.u, 0.93, 0.985) > 0.45;
    const lookX = Math.round(0.9 * Math.sin(P2.u * TAU * 2 + 0.4));
    for (const s of [-1, 1]) {
      const [px, py] = head2(s * 7.6, -1.4);
      const a = s * 0.3, ca = Math.cos(a), sa = Math.sin(a);
      for (let dy = -7; dy <= 7; dy++)
        for (let dx = -7; dx <= 7; dx++) {
          const ux = dx * ca + dy * sa, uy = -dx * sa + dy * ca;
          if ((ux / 5.2) ** 2 + (uy / 6.4) ** 2 > 1) continue;
          g.set(px + dx, py + dy, C[0], 1);
        }
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(px + i, py + 0.8 - Math.abs(i) * 0.25, C[7], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(px + i, py + 1.2 - (2 - Math.abs(i)) * 0.85, C[7], 1);
      } else {
        g.ellipse(px, py, 2.6, 2.8, C[7]);
        g.ellipse(px + lookX, py, 1.7, 1.9, C[0]);
        g.set(px + lookX - 0.8, py - 1, C[7], 1);
        g.set(px + lookX + 0.8, py + 0.9, C[4], 1);
      }
    }
    {
      const [nx, ny] = head2(0, 3.4);
      g.ellipse(nx, ny, 3.2, 2.2, C[0]);
      g.set(nx - 0.8, ny - 0.6, C[4], 1);
    }
    {
      const [mx, my] = head2(0, 6);
      if (P2.open > 0.14) {
        g.ellipse(mx, my + 0.6 + P2.open, 2.4 + 2.4 * P2.open, 1 + 2.8 * P2.open, C[0]);
        g.ellipse(mx, my + 1.4 + P2.open * 1.8, 1.6 + 0.8 * P2.open, 0.7 + 0.9 * P2.open, G5[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.8, my + 1 + Math.sin(Math.PI * q) * 1.1, C[1], 1);
          }
        g.set(mx, my + 1, C[1], 1);
      }
    }
    if (P2.chew > 0.2) {
      for (const s of [-1, 1]) {
        const [qx, qy] = head2(s * 11.4, 3);
        const r = 2 + 1.8 * Math.max(0, s < 0 ? -P2.chewWave : P2.chewWave) + 0.6 * P2.chew;
        g.ellipse(qx, qy, r + 0.5, r * 0.92 + 0.5, C[4]);
        g.ellipse(qx, qy, r, r * 0.92, C[6]);
        g.ellipse(qx - 0.5, qy - 0.5, r * 0.55, r * 0.5, C[7]);
      }
    }
    for (const s of [-1, 1]) {
      const [bx0, by0] = head2(s * 12.6, 4.6);
      g.set(bx0, by0, G5[2], 1);
      g.set(bx0, by0 + 1, G5[2], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const biteAge = wrap(t - T_BITE, D32);
    if (biteAge < 0.65) {
      const P0 = poseAt14(T_BITE);
      const [mx, my] = [P0.x, P0.y - 9 + 5];
      for (let i = 0; i < 8; i++) {
        const r = rng(o.seed, i, 41);
        const L = r.range(0.4, 0.6);
        if (biteAge > L) continue;
        const vx = r.range(-16, 16), vy = r.range(-10, 8);
        const x = mx + vx * biteAge, y = my + vy * biteAge + 22 * biteAge * biteAge;
        const al = Math.min(1, biteAge * 12, (L - biteAge) * 5);
        p.dot(x, y, r.chance(0.5) ? A[3] : A[2], al);
        if (i % 3 === 0) p.dot(x + 1, y, A[2], al);
      }
    }
    p.glow(cx, cy - 4, 42, C[6], 0.06);
  }
  function draw33(p, time, o) {
    const t = shift(time, D32, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt14(t);
    drawPanda(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/hedgehog.js
  var hedgehog_exports = {};
  __export(hedgehog_exports, {
    draw: () => draw34,
    meta: () => meta54
  });
  var meta54 = {
    name: "Hedgehog",
    desc: "A round front-facing hedgehog sniffs the red apple in its paws, bristles its spines with a little hop, then nibbles the apple happily.",
    tags: ["critter", "hedgehog", "forest", "apple", "sniff", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#1e120c", "#3a2416", "#5e3a20", "#8a5a2e", "#b8803e", "#dcab64", "#f2d6a4", "#fff2dc"],
      accent: ["#5a1010", "#a02020", "#e04038", "#ff8878"],
      glow: ["#4a2c10", "#a07020", "#f0c050", "#fff0b0"],
      seed: 1
    }
  };
  var D33 = meta54.duration;
  var BODY13 = new Grid(-36, -34, 72, 68);
  var T_PUFF = 0.38 * D33;
  function poseAt15(t) {
    const u = wrap(t, D33) / D33;
    const sniff = bump(u, 0.08, 0.36);
    const sniffWave = Math.sin(u * TAU * 14) * bump(u, 0.1, 0.34);
    const puff = bump(u, 0.36, 0.6);
    const hopY = -5.5 * Math.sin(Math.PI * seg(u, 0.38, 0.58));
    const nibble = bump(u, 0.6, 0.9);
    const nibbleWave = Math.sin(TAU * 4 * seg(u, 0.62, 0.9)) * bump(u, 0.62, 0.88);
    const open = bump(u, 0.62, 0.78);
    return {
      u,
      sniff,
      sniffWave,
      puff,
      nibble,
      nibbleWave,
      open,
      x: 1.8 * Math.sin(u * TAU + 0.4),
      y: 1.2 * Math.sin(u * TAU * 2) + hopY,
      lean: 0.07 * Math.sin(u * TAU * 2) + 0.05 * sniff - 0.04 * nibble
    };
  }
  function drawHedgehog(p, C, A, G5, t, o, P2) {
    const g = BODY13.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    const N_SP = 28;
    for (let i = 0; i < N_SP; i++) {
      const q = i / (N_SP - 1);
      const a = lerp(-Math.PI - 0.38, 0.38, q) + 0.05 * Math.sin(P2.u * TAU * 2 + i * 0.7);
      const lit = -Math.cos(a) * 0.5 - Math.sin(a) * 0.7;
      const len2 = 18.5 + 5.5 * P2.puff + 1.6 * Math.sin(i * 2.3) + 0.8 * Math.sin(P2.u * TAU * 4 + i);
      const bx0 = cx + Math.cos(a) * 12.5, by0 = cy + 3 + Math.sin(a) * 11.5;
      const tx0 = cx + Math.cos(a) * len2, ty0 = cy + 3 + Math.sin(a) * len2 * 0.95;
      for (let k = 0; k <= 5; k++) {
        const kq = k / 5, px = lerp(bx0, tx0, kq), py = lerp(by0, ty0, kq);
        const rad2 = lerp(3.1, 0.7, kq), ri = Math.ceil(rad2);
        const col = lit > 0.36 ? C[6] : lit > 0.05 ? C[5] : lit > -0.35 ? C[4] : C[3];
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, col, 1);
          }
      }
    }
    g.shade(cx - 19, cy - 13, cx + 19, cy + 21, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx0 = X - cx, dy0 = Y - (cy + 4);
      const dx = (dx0 * cs + dy0 * sn) / 16.5, dy = (-dx0 * sn + dy0 * cs) / 14.5;
      if (dx * dx + dy * dy > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      const fx = dx0 / 11.2, fy = (dy0 - -0.5) / 10.6;
      const fr = Math.hypot(fx, fy);
      if (fr <= 1 + 0.03 * Math.sin(Math.atan2(fy, fx) * 16)) {
        let col2 = C[5];
        if (light > 0.14) col2 = C[6];
        if (light > 0.46) col2 = C[7];
        if (light < -0.26) col2 = C[4];
        if (light < -0.58) col2 = C[3];
        return col2;
      }
      let col = C[3];
      if (light > 0.16) col = C[4];
      if (light > 0.46) col = C[5];
      if (light < -0.3) col = C[2];
      if (light < -0.6) col = C[1];
      if ((Math.round(dx0 * 0.6) + Math.round(dy0 * 0.6) & 3) === 0 && light < 0.2) col = C[2];
      return col;
    });
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 9.6, -6.2);
      g.ellipse(ex, ey, 3.1, 2.9, C[2]);
      g.ellipse(ex, ey + 0.4, 1.9, 1.7, C[4]);
    }
    for (const s of [-1, 1]) {
      const fx = cx + s * 7.4, fy = cy + 16.6;
      g.ellipse(fx, fy, 3.8, 2.3, C[4]);
      g.ellipse(fx - 0.4, fy - 0.5, 2.5, 1.3, C[5]);
      for (const d of [-1.6, 0, 1.6]) g.set(fx + d, fy + 1.8, C[2], 1);
    }
    const ax = cx, ay = cy + 11.6;
    const bitten = bump(P2.u, 0.74, 0.92) > 0.3;
    g.shade(ax - 7, ay - 7, ax + 7, ay + 7, (x, y) => {
      const X = x + 0.5, Y = y + 0.5, dx = X - ax, dy = Y - ay;
      const r = Math.hypot(dx, dy);
      if (r > 5.4 + 0.3 * Math.sin(Math.atan2(dy, dx) * 2)) return 0;
      if (bitten && Math.hypot(dx - 2.8, dy + 2.8) < 2.9) return 0;
      const light = (-dx * 0.5 - dy * 0.68) / 5.4;
      let col = A[2];
      if (light > 0.18) col = A[3];
      if (light < -0.28) col = A[1];
      if (light < -0.6) col = A[0];
      return col;
    });
    for (let k = 0; k < 4; k++) g.set(ax + 1 + k * 0.4, ay - 5.6 - k, C[2], 1);
    g.set(ax + 1, ay - 5, C[3], 1);
    const happy = P2.nibble > 0.3;
    const blink = bump(P2.u, 0.95, 0.99) > 0.45;
    const lookX = Math.round(0.7 * Math.sin(P2.u * TAU * 2 + 0.5));
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 4.6, 0.2);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.7, 3.1, C[0]);
        g.ellipse(ex, ey + 0.8, 2.3, 2.3, C[1]);
        g.set(ex + lookX - 0.9, ey - 1.2, C[7], 1);
        g.set(ex + lookX, ey - 1.5, C[7], 1);
        g.set(ex + lookX + 0.9, ey + 1.1, C[3], 1);
      }
    }
    {
      const [nx, ny] = rot(0.8 * P2.sniffWave, 4);
      g.ellipse(nx, ny, 2.7, 2.1, C[0]);
      g.ellipse(nx - 0.7, ny - 0.5, 1, 0.8, C[5]);
    }
    {
      const [mx, my] = rot(0, 6.2);
      if (P2.open > 0.15) {
        g.ellipse(mx, my + 0.5 + 1.4 * P2.open, 2 + 1.2 * P2.open, 0.8 + 1.2 * P2.open, C[0]);
        if (P2.open > 0.45) g.ellipse(mx, my + 1 + 1.8 * P2.open, 1.2, 0.7, G5[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.2, my + 1 + Math.sin(Math.PI * q) * 1, C[0], 1);
          }
        g.set(mx, my + 1, C[0], 1);
      }
    }
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 7.8, 3.6);
      g.set(bx0, by0, G5[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, G5[2], 1);
    }
    for (const s of [-1, 1]) {
      const [px, py] = rot(s * 5, 10.8);
      g.ellipse(px, py, 2.8, 2.6, C[5]);
      g.ellipse(px - 0.4, py - 0.5, 1.8, 1.5, C[6]);
      g.set(px + (s < 0 ? -1 : 1), py + 1.6, C[4], 1);
      g.set(px, py + 1.8, C[4], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const pa = wrap(t - T_PUFF, D33);
    if (pa < 0.55) {
      const P0 = poseAt15(T_PUFF);
      for (let i = 0; i < 10; i++) {
        const r = rng(o.seed, i, 23);
        const a = lerp(-Math.PI - 0.3, 0.3, i / 9) + r.range(-0.15, 0.15);
        const d = 17 + r.range(2, 9) * ease.outCubic(clamp(pa / 0.4));
        const x = P0.x + Math.cos(a) * d, y = P0.y + 3 + Math.sin(a) * d * 0.95;
        const al = clamp(1 - pa / 0.55) * 0.95;
        p.dot(x, y, i % 2 ? C[7] : G5[3], al);
        if (i % 2 === 0) p.glow(x, y, 3, G5[2], 0.35 * al);
      }
    }
    p.glow(cx, cy + 2, 36, C[5], 0.07);
  }
  function draw34(p, time, o) {
    const t = shift(time, D33, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt15(t);
    drawHedgehog(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/snail.js
  var snail_exports = {};
  __export(snail_exports, {
    draw: () => draw35,
    meta: () => meta55
  });
  var meta55 = {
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
      seed: 1
    }
  };
  var D34 = meta55.duration;
  var BODY14 = new Grid(-32, -38, 64, 70);
  function poseAt16(t) {
    const u = wrap(t, D34) / D34;
    let ext = 0;
    if (u >= 0.06 && u < 0.22) ext = ease.outCubic((u - 0.06) / 0.16);
    else if (u >= 0.22 && u < 0.54) ext = 1;
    else if (u >= 0.54 && u < 0.7) ext = 1 - ease.inQuad((u - 0.54) / 0.16);
    return {
      u,
      ext,
      x: 1.8 * Math.sin(u * TAU + 0.3),
      y: 1.2 * Math.sin(u * TAU * 2) - 2.6 * ext,
      lean: 0.07 * Math.sin(u * TAU + 0.3) + 0.05 * ext,
      look: 0.9 * Math.sin(u * TAU * 2 + 0.5)
    };
  }
  function drawSnail(p, C, A, G5, t, o, P2) {
    const g = BODY14.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    {
      const [scx, scy] = rot(5.5, -2.5);
      const R5 = 15.5 * (1 + 0.03 * Math.sin(P2.u * TAU * 2));
      g.shade(scx - R5 - 2, scy - R5 - 2, scx + R5 + 2, scy + R5 + 2, (x, y) => {
        const X = x + 0.5, Y = y + 0.5, dx = X - scx, dy = Y - scy;
        const r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
        if (r > R5 * (1 + 0.025 * Math.sin(ang * 5))) return 0;
        const light = (-dx * 0.5 - dy * 0.7) / R5;
        let col = A[2];
        if (light > 0.2) col = A[3];
        if (light < -0.26) col = A[1];
        if (light < -0.58) col = A[0];
        const sp = Math.sin(ang + r * 0.75 - P2.u * TAU);
        if (sp > 0.42) col = light > 0 ? A[3] : A[2];
        if (sp < -0.52) col = light > 0.1 ? A[1] : A[0];
        return col;
      });
      const rot0 = -0.7 + 0.06 * Math.sin(P2.u * TAU * 2);
      for (let k = 0; k <= 110; k++) {
        const th = k / 110 * 3.4 * TAU;
        const rr = R5 * (th / (3.4 * TAU)) * 0.94;
        g.set(scx + Math.cos(th + rot0) * rr, scy + Math.sin(th + rot0) * rr, A[0], 1);
      }
      g.ellipse(scx - R5 * 0.34, scy - R5 * 0.42, 3.6, 2.2, A[3]);
      g.ellipse(scx - R5 * 0.42, scy - R5 * 0.5, 2, 1, C[7]);
    }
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
      if (inFoot && dy0 > 19) col = light > 0 ? C[4] : C[3];
      return col;
    });
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 3.2, 5.6);
      const wv = 0.35 * Math.sin(P2.u * TAU * 4 + (s < 0 ? 1 : 0));
      let px = bx0, py = by0;
      for (let k = 1; k <= 5; k++) {
        const q = k / 5;
        px += s * (0.6 + 0.4 * wv * q);
        py += 1.2;
        const rad2 = lerp(1.5, 0.75, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[6] : C[4], 1);
          }
      }
    }
    {
      const [mx, my] = rot(0, 3.6);
      if (P2.ext > 0.5) {
        g.ellipse(mx, my + 0.4, 2.3, 1.8, C[0]);
        g.ellipse(mx, my + 1.2, 1.3, 0.8, G5[2]);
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
      g.set(bx0, by0, G5[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, G5[2], 1);
      g.set(bx0, by0 + 1, G5[2], 1);
    }
    const blink = bump(P2.u, 0.82, 0.9) > 0.45;
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 4.2, -7.4);
      const L = lerp(6.5, 15.5, P2.ext);
      const sw = 0.32 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.6 : 0)) + 0.1 * P2.look;
      let px = bx0, py = by0;
      for (let k = 0; k <= 8; k++) {
        const q = k / 8;
        px = bx0 + s * (3.4 * q + sw * 2.2 * q * q);
        py = by0 - L * q;
        const rad2 = lerp(2, 1.35, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dx < 0 ? C[6] : C[4], 1);
          }
      }
      const er = 3.4;
      g.ellipse(px, py, er + 0.4, er + 0.4, C[4]);
      g.ellipse(px, py, er, er, C[6]);
      g.ellipse(px - 0.7, py - 0.8, er * 0.62, er * 0.58, C[7]);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(px + i, py + 0.5 - Math.abs(i) * 0.2, C[0], 1);
      } else {
        g.ellipse(px + P2.look * 1.1, py + 0.2, 1.8, 2, C[0]);
        g.set(px + P2.look * 1.1 - 0.9, py - 1, C[7], 1);
        g.set(px + P2.look * 1.1 + 0.8, py + 1, C[3], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[1] : C[2], 1);
    g.draw(p, 1);
    p.disc(cx - 1, cy + 22.6, 15, G5[1], (d) => 0.16 * (1 - d));
    p.disc(cx - 1, cy + 22.6, 9, G5[2], (d) => 0.14 * (1 - d));
    cycle(t, D34, 10, o.seed * 5 + 7, 1.6, (age, L, r) => {
      const x0 = r.range(-16, 16), y0 = r.range(15, 23);
      const tw = Math.sin(age * 6 + r.next() * 6);
      const al = Math.min(1, age * 3, (L - age) * 3) * (0.45 + 0.5 * tw);
      if (al <= 0.03) return;
      const x = cx + x0, y = cy + y0 + Math.sin(age * 2 + x0) * 0.8;
      p.dot(x, y, C[7], al);
      if (tw > 0.3) p.glow(x, y, 3, G5[2], 0.3 * al);
    });
    p.glow(cx - 1, cy + 2, 38, C[5], 0.07);
  }
  function draw35(p, time, o) {
    const t = shift(time, D34, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt16(t);
    drawSnail(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/ladybug.js
  var ladybug_exports = {};
  __export(ladybug_exports, {
    draw: () => draw36,
    meta: () => meta56
  });
  var meta56 = {
    name: "Ladybug",
    desc: "A round front-facing ladybug pops its spotted red wing covers open, unfurls pale buzzing wings for a little hop, then snaps shut and wiggles happily.",
    tags: ["critter", "ladybug", "insect", "garden", "wing", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#140c0c", "#2a1414", "#4a1c1c", "#8a2218", "#c43424", "#e85a38", "#ff9a6c", "#ffe2c4"],
      accent: ["#4a3a24", "#8a7248", "#d0b888", "#fff4d0"],
      glow: ["#5a3a08", "#c08a18", "#ffd040", "#fff4a8"],
      seed: 1
    }
  };
  var D35 = meta56.duration;
  var BODY15 = new Grid(-36, -34, 72, 72);
  var T_LAND6 = 0.58 * D35;
  var SPOTS3 = [[5.6, 7, 3.1], [11.2, 13.6, 2.5], [4.6, 19.6, 2.4], [9.8, 24.4, 1.9]];
  function poseAt17(t) {
    const u = wrap(t, D35) / D35;
    let open = 0;
    if (u >= 0.14 && u < 0.28) open = ease.outCubic((u - 0.14) / 0.14);
    else if (u >= 0.28 && u < 0.52) open = 1;
    else if (u >= 0.52 && u < 0.66) open = 1 - ease.inQuad((u - 0.52) / 0.14);
    const airK = Math.sin(Math.PI * seg(u, 0.24, 0.58));
    const land = bump(u, 0.58, 0.72);
    return {
      u,
      open,
      airK,
      land,
      y: -9.5 * airK,
      flutter: Math.sin(u * TAU * 16) * open,
      x: 2 * Math.sin(u * TAU + 0.3),
      lean: 0.09 * Math.sin(u * TAU * 2),
      sx: 1 + 0.07 * land - 0.03 * airK,
      sy: 1 - 0.06 * land + 0.03 * airK
    };
  }
  function drawLadybug(p, C, A, G5, t, o, P2) {
    const g = BODY15.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    for (const s of [-1, 1]) {
      for (const [lx, ly, a] of [[8.5, 6, 0.55], [9.5, 11, 0.95], [8, 15, 1.3]]) {
        const [bx0, by0] = rot(s * lx, ly - 3 * P2.airK);
        const wig = 0.25 * Math.sin(P2.u * TAU * 6 + lx + s);
        for (let k = 1; k <= 4; k++) {
          const q = k / 4;
          const px = bx0 + s * Math.cos(a + wig * q) * 2.2 * k, py = by0 + Math.sin(a + wig * q) * 2.2 * k;
          g.set(px, py, k < 3 ? C[1] : C[0], 1);
          g.set(px + s * 0.6, py, C[2], 1);
        }
      }
    }
    if (P2.open > 0.05) {
      for (const s of [-1, 1]) {
        const [bx0, by0] = rot(s * 4.6, -4.5);
        const ang = (s > 0 ? -0.34 : Math.PI + 0.34) + s * (0.42 * P2.flutter + 0.14 * P2.open);
        for (let k = 0; k <= 12; k++) {
          const q = k / 12, px = bx0 + Math.cos(ang) * 14.5 * q, py = by0 + Math.sin(ang) * 14.5 * q;
          const rad2 = Math.sin(Math.PI * Math.min(1, q * 0.94 + 0.06)) * 4.6 + 0.8, ri = Math.ceil(rad2);
          for (let dy = -ri; dy <= ri; dy++)
            for (let dx = -ri; dx <= ri; dx++) {
              if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
              const d = (dx * Math.cos(ang) + dy * Math.sin(ang)) / rad2;
              g.set(px + dx, py + dy, d > 0.4 ? A[1] : d < -0.35 ? A[3] : A[2], 1);
            }
        }
        for (let k = 1; k <= 5; k++) {
          const q = k / 5;
          g.set(bx0 + Math.cos(ang) * 12.5 * q, by0 + Math.sin(ang) * 12.5 * q, A[0], 1);
        }
      }
    }
    g.ellipse(cx, cy + 3, 12.2 * P2.sx, 11.2 * P2.sy, C[1]);
    g.ellipse(cx - 2, cy + 1, 7.5 * P2.sx, 6.5 * P2.sy, C[2]);
    const hx = cx, hy = cy - 11;
    const aOpen = 0.82 * P2.open;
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
        if (u < 0.9 && P2.open < 0.15) col = C[1];
        for (const [su, sv, sr] of SPOTS3) {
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
    const hcx = cx, hcy = cy - 12 + 1.5 * P2.sy;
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
    for (const s of [-1, 1]) {
      const bx0 = hcx + s * 3.4, by0 = hcy - 6.8;
      const sway = 0.35 * Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.8 : 0.2)) - P2.lean;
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
    const happy = P2.open > 0.45 || P2.airK > 0.3;
    const blink = bump(P2.u, 0.82, 0.88) > 0.45;
    const lookX = Math.round(0.8 * Math.sin(P2.u * TAU * 2 + 0.3));
    for (const s of [-1, 1]) {
      const ex = hcx + s * 4.5, ey = hcy - 0.6;
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[7], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[7], 1);
      } else {
        g.ellipse(ex, ey, 2.9, 3.4, C[7]);
        g.ellipse(ex, ey + 0.5, 2.3, 2.4, C[6]);
        g.ellipse(ex + lookX, ey, 1.7, 2, C[0]);
        g.set(ex + lookX - 0.8, ey - 1, C[7], 1);
        g.set(ex + lookX + 0.8, ey + 0.9, C[4], 1);
      }
    }
    for (const s of [-1, 1]) {
      g.set(hcx + s * 7.2, hcy + 2.2, G5[2], 1);
      g.set(hcx + s * 7.2, hcy + 3.2, G5[2], 1);
      g.set(hcx + s * 8.2, hcy + 2.2, G5[2], 1);
    }
    {
      const my = hcy + 3.6;
      for (const s of [-1, 1])
        for (let i = 0; i <= 3; i++) {
          const q = i / 3;
          g.set(hcx + s * q * 2.4, my + Math.sin(Math.PI * q) * 1.1, C[6], 1);
        }
      g.set(hcx, my, C[6], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const la = wrap(t - T_LAND6, D35);
    if (la < 0.45) {
      const P0 = poseAt17(T_LAND6);
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU + 0.3;
        const d = 8 + la * 26;
        const al = clamp(1 - la / 0.45) * 0.9;
        const x = P0.x + Math.cos(a) * d, y = 2 + P0.y + 16 + Math.sin(a) * d * 0.45;
        p.dot(x, y, i % 2 ? G5[3] : C[7], al);
        if (i % 2 === 0) p.glow(x, y, 3, G5[2], 0.3 * al);
      }
    }
    p.glow(cx, cy, 36, G5[2], 0.06 + 0.06 * P2.open);
  }
  function draw36(p, time, o) {
    const t = shift(time, D35, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt17(t);
    drawLadybug(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/cactus.js
  var cactus_exports = {};
  __export(cactus_exports, {
    draw: () => draw37,
    meta: () => meta57
  });
  var meta57 = {
    name: "Cactus",
    desc: "A round potted cactus bounces in its terracotta pot, waves its two stubby arms and pops open a bright pink flower on its crown with a puff of sparkles.",
    tags: ["critter", "cactus", "plant", "desert", "flower", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0c1c10", "#143020", "#1e4a2c", "#2e6e3c", "#44924c", "#6cb866", "#a2dc8a", "#dcf8c0"],
      accent: ["#4a2014", "#7a3a22", "#b05a32", "#e08a58"],
      glow: ["#5a1a30", "#a83858", "#f07090", "#ffc0d0"],
      seed: 1
    }
  };
  var D36 = meta57.duration;
  var BODY16 = new Grid(-30, -38, 60, 70);
  var T_BLOOM = 0.32 * D36;
  function poseAt18(t) {
    const u = wrap(t, D36) / D36;
    let bloom = 0;
    if (u >= 0.22 && u < 0.42) bloom = ease.outBack(clamp((u - 0.22) / 0.2), 1.7);
    else if (u >= 0.42 && u < 0.64) bloom = 1;
    else if (u >= 0.64 && u < 0.8) bloom = 1 - ease.inQuad((u - 0.64) / 0.16);
    const hopY = -4.5 * Math.sin(Math.PI * seg(u, 0.42, 0.62));
    const land = bump(u, 0.62, 0.76);
    return {
      u,
      bloom,
      land,
      x: 1.8 * Math.sin(u * TAU + 0.3),
      y: hopY + 1 * Math.sin(u * TAU * 2),
      lean: 0.08 * Math.sin(u * TAU * 2) + 0.04 * bloom,
      sx: 1 + 0.06 * land - 0.03 * Math.max(0, -hopY / 5),
      sy: 1 - 0.05 * land + 0.04 * Math.max(0, -hopY / 5)
    };
  }
  function drawCactus(p, C, A, G5, t, o, P2) {
    const g = BODY16.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.lean), sn = Math.sin(P2.lean);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    {
      const topY2 = cy + 11.5, botY = cy + 22.5;
      g.shade(cx - 17, topY2 - 4, cx + 17, botY + 1, (x, y) => {
        const X = x + 0.5, Y = y + 0.5;
        const inRim = Y >= topY2 - 3.6 && Y <= topY2 + 0.4 && Math.abs(X - cx) <= 14.4 - Math.max(0, (topY2 - 3.6 - Y) * 0.8);
        const q = clamp((Y - topY2) / (botY - topY2));
        const halfW4 = lerp(12.6, 9.4, q);
        const inPot = Y > topY2 && Y <= botY && Math.abs(X - cx) <= halfW4;
        if (!inRim && !inPot) return 0;
        const nx = (X - cx) / 14, light = -nx * 0.7 - (inRim ? 0.3 : 0.1);
        let col = A[2];
        if (light > 0.28) col = A[3];
        if (light < -0.3) col = A[1];
        if (light < -0.62) col = A[0];
        if (inRim && Y < topY2 - 2.4) col = light > 0.1 ? A[3] : A[2];
        if (inRim && Y > topY2 - 0.9) col = light > 0 ? A[1] : A[0];
        if (inPot && !inRim && Math.abs(Y - (topY2 + 5.5)) < 1.1 && Math.sin(X * 1.5) > 0.15) col = A[3];
        return col;
      });
      g.ellipse(cx, topY2 - 0.6, 10.5, 1.9, C[1]);
      g.ellipse(cx - 2, topY2 - 1, 5.5, 1, C[2]);
    }
    for (const s of [-1, 1]) {
      const wave = Math.sin(P2.u * TAU * 2 + (s < 0 ? 1 : 0)) * 0.5 + 0.5;
      const raise = 0.45 * wave + 0.75 * P2.bloom;
      const bx0 = cx + s * 8.5, by0 = cy + 1;
      const tipX = cx + s * (15.5 + 1.5 * wave), tipY = cy - 1.5 - 6.5 * raise;
      const ctrlX = cx + s * 16.5, ctrlY = cy + 1.5 - 1.5 * raise;
      for (let k = 0; k <= 8; k++) {
        const q = k / 8, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * bx0 + b * ctrlX + c2 * tipX, py = a * by0 + b * ctrlY + c2 * tipY;
        const rad2 = lerp(5.2, 4, q) + 0.6 * Math.sin(Math.PI * q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            const lit = (-dx * 0.5 - dy * 0.68) / rad2;
            let col = C[4];
            if (lit > 0.2) col = C[5];
            if (lit > 0.52) col = C[6];
            if (lit < -0.28) col = C[3];
            if (lit < -0.6) col = C[2];
            if (Math.abs(dx * 0.9 + dy * 0.3) < 0.55 && lit > -0.2) col = C[3];
            g.set(px + dx, py + dy, col, 1);
          }
      }
      for (let k = 1; k <= 4; k++) {
        const q = k / 5, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c2 = q * q;
        const px = a * bx0 + b * ctrlX + c2 * tipX, py = a * by0 + b * ctrlY + c2 * tipY;
        g.set(px + s * 6.2, py - 1, C[7], 1);
        g.set(px + s * 6.8, py - 2, C[6], 1);
      }
    }
    {
      const rx = 10.8 * P2.sx, ry = 16.5 * P2.sy, byC = cy - 2.5;
      g.shade(cx - 14, byC - ry - 2, cx + 14, byC + ry + 2, (x, y) => {
        const X = x + 0.5, Y = y + 0.5;
        const dx0 = X - cx, dy0 = Y - byC;
        const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
        const rr = Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.abs(dy), 2.3);
        if (rr > 1) return 0;
        const light = -dx * 0.5 - dy * 0.68;
        let col = C[4];
        if (light > 0.16) col = C[5];
        if (light > 0.48) col = C[6];
        if (light < -0.28) col = C[3];
        if (light < -0.6) col = C[2];
        const rib = Math.sin(dx0 * 0.95);
        if (rib > 0.72) col = light > 0.1 ? C[5] : C[4];
        if (rib < -0.72) col = light > 0.1 ? C[3] : C[2];
        if (rr > 0.88) col = light > 0.15 ? C[4] : C[2];
        return col;
      });
      for (const [sx0, sy0] of [[-10.5, -9], [-11, -3], [-10.5, 3], [-9.5, 8], [10.5, -9], [11, -3], [10.5, 3], [9.5, 8]]) {
        const [px, py] = rot(sx0 * P2.sx, sy0 * P2.sy);
        const dir = Math.sign(sx0);
        g.set(px + dir, py, C[7], 1);
        g.set(px + dir * 2, py - 1, C[6], 1);
        g.set(px + dir * 2, py + 1, C[6], 1);
      }
    }
    const happy = P2.bloom > 0.3;
    const blink = bump(P2.u, 0.86, 0.92) > 0.45;
    const lookX = Math.round(0.7 * Math.sin(P2.u * TAU * 2 + 0.4));
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 4.2, -4.2);
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.7, 3.2, C[0]);
        g.ellipse(ex, ey + 0.7, 2.3, 2.3, C[1]);
        g.set(ex + lookX - 0.9, ey - 1.2, C[7], 1);
        g.set(ex + lookX, ey - 1.5, C[7], 1);
        g.set(ex + lookX + 0.9, ey + 1.1, C[3], 1);
      }
    }
    for (const s of [-1, 1]) {
      const [bx0, by0] = rot(s * 7, 0.4);
      g.set(bx0, by0, G5[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, G5[2], 1);
      g.set(bx0, by0 + 1, G5[2], 1);
    }
    {
      const [mx, my] = rot(0, 0.2);
      if (P2.bloom > 0.45) {
        g.ellipse(mx, my + 1.4, 2, 1.9, C[0]);
        g.ellipse(mx, my + 2, 1.1, 0.9, G5[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.2, my + 1 + Math.sin(Math.PI * q) * 1, C[0], 1);
          }
        g.set(mx, my + 1, C[0], 1);
      }
    }
    {
      const [fx0, fy0] = rot(0, -18.5);
      const k = Math.max(0, P2.bloom);
      const N5 = 7;
      const spin = P2.u * TAU * 0.5;
      if (k < 0.2) {
        g.ellipse(fx0, fy0 + 1, 2.6, 3.2, G5[2]);
        g.ellipse(fx0 - 0.6, fy0, 1.6, 1.9, G5[3]);
        g.ellipse(fx0, fy0 + 2.2, 2, 1.6, C[4]);
      } else {
        for (let i = 0; i < N5; i++) {
          const a = i / N5 * TAU + spin;
          const len2 = lerp(3, 8.2, k) + 0.4 * Math.sin(P2.u * TAU * 4 + i);
          const wid = lerp(1.4, 3.1, k);
          for (let s = 0; s <= len2; s++) {
            const q = s / len2;
            const px = fx0 + Math.cos(a) * (1.5 + s), py = fy0 + Math.sin(a) * (1.5 + s) * 0.86;
            const rad2 = Math.sin(Math.PI * Math.min(1, q * 0.9 + 0.08)) * wid, ri = Math.ceil(rad2);
            for (let dy = -ri; dy <= ri; dy++)
              for (let dx = -ri; dx <= ri; dx++) {
                if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
                const col = q > 0.7 ? G5[3] : q < 0.25 ? G5[1] : G5[2];
                g.set(px + dx, py + dy, col, 1);
              }
          }
        }
        g.ellipse(fx0, fy0, 2.7 * k + 0.6, 2.5 * k + 0.6, A[2]);
        g.ellipse(fx0 - 0.5, fy0 - 0.5, 1.6 * k + 0.3, 1.5 * k + 0.3, A[3]);
        g.set(fx0 + 0.8, fy0 + 0.8, A[1], 1);
        g.set(fx0 - 0.8, fy0 + 0.6, A[1], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    const ba = wrap(t - T_BLOOM, D36);
    if (ba < 0.6) {
      const P0 = poseAt18(T_BLOOM);
      const [fx0, fy0] = [P0.x, 2 + P0.y - 18.5];
      for (let i = 0; i < 10; i++) {
        const r = rng(o.seed, i, 29);
        const a = i / 10 * TAU + r.range(-0.25, 0.25);
        const d = 4 + ease.outCubic(clamp(ba / 0.45)) * r.range(12, 22);
        const al = clamp(1 - ba / 0.6) * 0.95;
        const x = fx0 + Math.cos(a) * d, y = fy0 + Math.sin(a) * d * 0.85;
        p.dot(x, y, i % 2 ? G5[3] : C[7], al);
        if (i % 2 === 0) p.glow(x, y, 3, G5[2], 0.35 * al);
      }
    }
    p.glow(cx, cy - 6, 36, C[5], 0.07);
    if (P2.bloom > 0.1) p.glow(P2.x, 2 + P2.y - 18.5, 10 + 4 * P2.bloom, G5[2], 0.2 * P2.bloom);
  }
  function draw37(p, time, o) {
    const t = shift(time, D36, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt18(t);
    drawCactus(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/robot.js
  var robot_exports = {};
  __export(robot_exports, {
    draw: () => draw38,
    meta: () => meta58
  });
  var meta58 = {
    name: "Robot",
    desc: "A round hover-bot bobs on twin thrusters, waves its stubby arms, scans with glowing visor eyes, then boosts with a pulse ring and blinking antenna.",
    tags: ["critter", "robot", "bot", "scifi", "hover", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#0c1018", "#18202e", "#2a3648", "#42526a", "#627a96", "#8ea8c4", "#c2d8ea", "#f2faff"],
      accent: ["#0a3a4a", "#1488a8", "#38d8f0", "#c0fbff"],
      glow: ["#4a2a08", "#b06a14", "#f0a830", "#ffe890"],
      seed: 1
    }
  };
  var D37 = meta58.duration;
  var BODY17 = new Grid(-34, -36, 68, 72);
  var T_BOOST = 0.4 * D37;
  function poseAt19(t) {
    const u = wrap(t, D37) / D37;
    const boost = bump(u, 0.34, 0.64);
    const hover = Math.sin(u * TAU * 2);
    return {
      u,
      boost,
      hover,
      x: 2 * Math.sin(u * TAU + 0.3),
      y: 1.8 * hover - 4 * boost,
      tilt: 0.07 * Math.sin(u * TAU * 2) + 0.04 * boost,
      scan: Math.sin(u * TAU * 2 + 0.5) * 0.85,
      wave: Math.sin(u * TAU * 4),
      blink: Math.sin(u * TAU * 4)
    };
  }
  function drawRobot(p, C, A, G5, t, o, P2) {
    const g = BODY17.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.tilt), sn = Math.sin(P2.tilt);
    const rot = (dx, dy) => [cx + dx * cs - dy * sn, cy + dx * sn + dy * cs];
    for (const s of [-1, 1]) {
      const [shX, shY] = rot(s * 12.6, 2.2);
      const wv = 0.5 * Math.sin(P2.u * TAU * 4 + (s < 0 ? 1.1 : 0)) * (0.6 + 0.4 * P2.boost);
      const ang = s > 0 ? 0.55 + wv : Math.PI - 0.55 - wv;
      for (let k = 0; k <= 6; k++) {
        const q = k / 6, px = shX + Math.cos(ang) * 7.5 * q, py = shY + Math.sin(ang) * 7.5 * q;
        const rad2 = lerp(2.8, 2, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, dy < -rad2 * 0.3 ? C[5] : dy > rad2 * 0.35 ? C[3] : C[4], 1);
          }
      }
      const hx = shX + Math.cos(ang) * 8.6, hy = shY + Math.sin(ang) * 8.6;
      g.ellipse(hx, hy, 3.4, 3, C[4]);
      g.ellipse(hx - 0.5, hy - 0.7, 2.2, 1.7, C[6]);
      g.set(hx + s * 1.2, hy + 1.2, C[2], 1);
    }
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 14.2, -3);
      g.ellipse(ex, ey, 2.8, 4.4, C[3]);
      g.ellipse(ex - s * 0.4, ey - 0.8, 1.7, 2.6, C[5]);
      g.set(ex + s * 0.6, ey + 2.2, A[2], 1);
    }
    for (const s of [-1, 1]) {
      const fx = cx + s * 6, fy = cy + 15.6;
      g.ellipse(fx, fy, 3.8, 2.4, C[3]);
      g.ellipse(fx - 0.5, fy - 0.5, 2.5, 1.4, C[5]);
      g.ellipse(fx, fy + 2.4, 2, 1, C[1]);
    }
    const rx = 13.2, ry = 13.4;
    g.shade(cx - 18, cy - 14, cx + 18, cy + 18, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - (cy + 1);
      const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / ry;
      if (Math.pow(Math.abs(dx), 3) + Math.pow(Math.abs(dy), 3) > 1) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if (light > 0.16) col = C[5];
      if (light > 0.5) col = C[6];
      if (light < -0.26) col = C[3];
      if (light < -0.58) col = C[2];
      if (Math.abs(dy - 0.52) < 0.05 && Math.abs(dx) < 0.78) col = C[2];
      if (Math.abs(dx + 0.56) < 0.04 && dy > 0.2) col = C[3];
      if (Math.abs(dx - 0.56) < 0.04 && dy > 0.2) col = C[3];
      if (Math.hypot(dx - 0.62, dy + 0.62) < 0.09) col = C[6];
      if (Math.hypot(dx + 0.62, dy + 0.62) < 0.09) col = C[6];
      return col;
    });
    {
      const [qx, qy] = rot(0, 9.2);
      const pulse = 0.5 + 0.5 * Math.sin(P2.u * TAU * 4);
      g.ellipse(qx, qy, 4, 4, C[2]);
      g.ellipse(qx, qy, 3.2, 3.2, C[3]);
      g.ellipse(qx, qy, 2.3, 2.3, P2.boost > 0.25 ? A[3] : G5[2]);
      g.ellipse(qx - 0.6, qy - 0.6, 1.2, 1.1, P2.boost > 0.25 ? C[7] : G5[3]);
    }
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
      const happy = P2.boost > 0.3;
      const blink = bump(P2.u, 0.78, 0.84) > 0.45;
      for (const s of [-1, 1]) {
        const [ex, ey] = rot(s * 4.6 + P2.scan, -3.2);
        if (blink) {
          for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.6, A[2], 1);
        } else if (happy) {
          for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1 - (2 - Math.abs(i)) * 0.85, A[3], 1);
        } else {
          g.ellipse(ex, ey, 2.1, 2.7, A[2]);
          g.ellipse(ex, ey, 1.5, 2.1, A[3]);
          g.set(ex - 0.6, ey - 1, C[7], 1);
        }
      }
    }
    {
      const [bx0, by0] = rot(0, -12.4);
      for (let k = 0; k <= 6; k++) {
        const q = k / 6;
        const px = bx0 + Math.sin(P2.u * TAU * 2 + 0.4) * 1.4 * q, py = by0 - 7.5 * q;
        g.set(px, py, C[3], 1);
        g.set(px + 1, py, C[4], 1);
      }
      const bx1 = bx0 + Math.sin(P2.u * TAU * 2 + 0.4) * 1.4, by1 = by0 - 8.2;
      const lit = 0.5 + 0.5 * Math.sin(P2.u * TAU * 4);
      g.ellipse(bx1, by1, 2.7, 2.7, lit > 0.4 ? G5[2] : C[3]);
      g.ellipse(bx1, by1, 2, 2, lit > 0.4 ? G5[3] : C[4]);
      g.set(bx1 - 0.7, by1 - 0.8, C[7], 1);
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    for (const s of [-1, 1]) {
      const fx = cx + s * 6, fy = cy + 18.6;
      const len2 = 3.5 + 2 * P2.boost + 1.2 * Math.sin(t * 26 + s);
      for (let k = 0; k < len2; k++) {
        const q = k / len2;
        p.disc(fx, fy + k, 2.4 * (1 - q * 0.65), A[2], () => 0.8 * (1 - q * 0.6));
        if (k < len2 * 0.55) p.disc(fx, fy + k, 1.3 * (1 - q), A[3], () => 0.9);
      }
      p.glow(fx, fy + 2, 9 + 4 * P2.boost, A[2], 0.26 + 0.18 * P2.boost);
    }
    for (const s of [-1, 1]) {
      const [ex, ey] = rot(s * 4.6 + P2.scan, -3.2);
      p.glow(ex, ey, 6, A[2], 0.22);
    }
    {
      const [bx0, by0] = rot(0, -12.4);
      const bx1 = bx0 + Math.sin(P2.u * TAU * 2 + 0.4) * 1.4, by1 = by0 - 8.2;
      p.glow(bx1, by1, 9, G5[2], 0.22 + 0.14 * (0.5 + 0.5 * Math.sin(P2.u * TAU * 4)));
    }
    const ba = wrap(t - T_BOOST, D37);
    if (ba < 0.6) {
      const P0 = poseAt19(T_BOOST);
      const [qx, qy] = [P0.x, P0.y + 2 + 9.2];
      for (let r = 0; r < 2; r++) {
        const age = ba - r * 0.12;
        if (age < 0 || age > 0.45) continue;
        const rad2 = 4 + age * 42;
        const al = clamp(1 - age / 0.45) * 0.9;
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * TAU;
          p.dot(qx + Math.cos(a) * rad2, qy + Math.sin(a) * rad2, r === 0 ? A[3] : G5[3], al);
          if (i % 3 === 0) p.glow(qx + Math.cos(a) * rad2, qy + Math.sin(a) * rad2, 3, A[2], 0.3 * al);
        }
      }
      p.glow(qx, qy, 14 + ba * 26, A[2], 0.3 * clamp(1 - ba / 0.6));
    }
    p.glow(cx, cy, 38, C[5], 0.06 + 0.05 * P2.boost);
  }
  function draw38(p, time, o) {
    const t = shift(time, D37, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt19(t);
    drawRobot(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/ember.js
  var ember_exports = {};
  __export(ember_exports, {
    draw: () => draw39,
    meta: () => meta59
  });
  var meta59 = {
    name: "Ember",
    desc: "A cute living flame spirit squashes down, flares tall with waving flame arms and a swirl of rising embers, then settles into a gentle flicker.",
    tags: ["critter", "fire", "spirit", "elemental", "flame", "cute", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2a0c04", "#5a1806", "#8e2c08", "#c8480c", "#f07410", "#ffa020", "#ffd050", "#fff4b8"],
      accent: ["#5a0c08", "#a81a10", "#e83a1a", "#ff8050"],
      glow: ["#7a2408", "#e8600c", "#ffb020", "#fff080"],
      seed: 1
    }
  };
  var D38 = meta59.duration;
  var BODY18 = new Grid(-28, -38, 56, 62);
  var T_FLARE = 0.3 * D38;
  function poseAt20(t) {
    const u = wrap(t, D38) / D38;
    const squash = bump(u, 0.08, 0.24);
    const flare3 = bump(u, 0.24, 0.62);
    const settle = bump(u, 0.62, 0.82);
    return {
      u,
      squash,
      flare: flare3,
      settle,
      sx: 1 + 0.16 * squash - 0.14 * flare3 + 0.08 * settle,
      sy: 1 - 0.18 * squash + 0.28 * flare3 - 0.1 * settle,
      x: 2 * Math.sin(u * TAU + 0.4),
      y: -3 * flare3 + 1.2 * Math.sin(u * TAU * 2),
      lean: 0.1 * Math.sin(u * TAU * 2) + 0.05 * flare3 * Math.sin(u * TAU * 6)
    };
  }
  function drawEmber(p, C, A, G5, t, o, P2) {
    const g = BODY18.clear();
    const cx = P2.x, cy = P2.y + 2;
    const baseY = cy + 12;
    const sx = P2.sx, sy = P2.sy;
    for (const s of [-1, 1]) {
      const wave = Math.sin(P2.u * TAU * 2 + (s < 0 ? 0.9 : 0.2)) * 0.5 + 0.5;
      const bx0 = cx + s * 9.5 * sx, by0 = cy + 5;
      const len2 = 8 + 3 * P2.flare;
      let px = bx0, py = by0;
      for (let k = 0; k <= 7; k++) {
        const q = k / 7;
        const a = s > 0 ? -0.55 - 0.55 * wave + 0.25 * q : Math.PI + 0.55 + 0.55 * wave - 0.25 * q;
        px = bx0 + Math.cos(a) * len2 * q + s * 1.4 * Math.sin(q * 4 - P2.u * TAU * 4);
        py = by0 + Math.sin(a) * len2 * q - 1.5 * q * q;
        const rad2 = lerp(3.2, 0.9, q), ri = Math.ceil(rad2);
        for (let dy = -ri; dy <= ri; dy++)
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > rad2 * rad2 + 0.3) continue;
            g.set(px + dx, py + dy, q > 0.6 ? C[7] : q > 0.3 ? C[6] : C[5], 1);
          }
      }
    }
    const topY2 = baseY - 34 * sy, botY = baseY;
    g.shade(cx - 22, topY2 - 4, cx + 22, botY + 2, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx = (X - cx) / sx, dy = (Y - baseY) / sy;
      if (dy > 0.5) return 0;
      const h = -dy;
      let halfW4;
      if (h < 12) {
        const t2 = h / 12;
        halfW4 = 12.2 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - t2, 2.2)));
      } else {
        const t2 = clamp((h - 12) / 22);
        halfW4 = 12.2 * Math.pow(1 - t2, 1.25) * (1 + 0.14 * Math.sin(t2 * 7 - P2.u * TAU * 3));
      }
      if (halfW4 <= 0.4) return 0;
      const sway = P2.lean * 9 * clamp(h / 22) + 2.4 * Math.sin(h * 0.28 - P2.u * TAU * 3 + P2.x) * clamp(h / 16);
      if (Math.abs(dx - sway) > halfW4) return 0;
      const core = Math.hypot((dx - sway * 0.4) / 8.2, (h - 8) / 11.5);
      const rim = Math.abs(dx - sway) / halfW4;
      let col = C[5];
      if (core < 0.52) col = C[7];
      else if (core < 0.85) col = C[6];
      else if (core > 1.25) col = C[4];
      if (rim > 0.82) col = core < 0.8 ? C[5] : C[4];
      if (rim > 0.94) col = A[2];
      if (h > 22) col = core < 0.62 ? C[7] : core < 0.95 ? C[6] : A[2];
      return col;
    });
    for (let i = 0; i < 3; i++) {
      const r = rng(o.seed, i, 13);
      const q = (P2.u * 2 + r.next() + i * 0.33) % 1;
      const wx = cx + P2.lean * 10 + r.range(-5, 5) + Math.sin(q * 6 + i) * 2.5;
      const wy = topY2 + 3 - q * 10;
      const rad2 = 2.2 * (1 - q) + 0.5;
      g.ellipse(wx, wy, rad2, rad2 * 1.2, q > 0.6 ? C[5] : C[6]);
    }
    const happy = P2.flare > 0.28;
    const blink = bump(P2.u, 0.86, 0.92) > 0.45;
    for (const s of [-1, 1]) {
      const ex = cx + s * 4.6 * sx, ey = cy + 2.5 * sy;
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.2 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.7, 3.2, C[0]);
        g.ellipse(ex, ey + 0.6, 2.2, 2.2, C[1]);
        g.set(ex - 0.9, ey - 1.2, C[7], 1);
        g.set(ex, ey - 1.4, C[7], 1);
        g.set(ex + 0.9, ey + 1, A[2], 1);
      }
    }
    for (const s of [-1, 1]) {
      g.set(cx + s * 7.8 * sx, cy + 5.4 * sy, A[3], 1);
      g.set(cx + s * 7.8 * sx + (s < 0 ? 1 : -1), cy + 5.4 * sy, A[3], 1);
    }
    {
      const mx = cx, my = cy + 6.4 * sy;
      if (happy) {
        g.ellipse(mx, my + 0.8, 2.4, 2.2, C[0]);
        g.ellipse(mx, my + 1.6, 1.4, 1, C[6]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.4, my + Math.sin(Math.PI * q) * 1.1, C[0], 1);
          }
        g.set(mx, my, C[0], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? A[0] : A[1], 1);
    g.draw(p, 1);
    cycle(t, D38, 16, o.seed * 3 + 1, 1.4, (age, L, r) => {
      const x0 = r.range(-15, 15), y0 = r.range(-8, 14);
      const rise = r.range(12, 26);
      const x = P2.x + x0 * (0.8 + 0.3 * P2.flare) + Math.sin(age * 5 + x0) * 2.2;
      const y = P2.y + y0 - rise * age;
      const al = Math.min(1, age * 4, (L - age) * 3) * (0.55 + 0.4 * Math.sin(age * 9 + r.next() * 6));
      if (al <= 0.03) return;
      const big = r.chance(0.35);
      p.dot(x, y, big ? C[7] : G5[3], al);
      if (big) p.glow(x, y, 3, G5[2], 0.35 * al);
    });
    const fa = wrap(t - T_FLARE, D38);
    if (fa < 0.55) {
      const P0 = poseAt20(T_FLARE);
      const fx = P0.x, fy = P0.y - 2;
      for (let i = 0; i < 14; i++) {
        const r = rng(o.seed, i, 53);
        const a = i / 14 * TAU + r.range(-0.2, 0.2);
        const d = 6 + ease.outCubic(clamp(fa / 0.45)) * r.range(16, 30);
        const al = clamp(1 - fa / 0.55) * 0.95;
        const x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d * 0.9;
        p.dot(x, y, i % 2 ? C[7] : G5[3], al);
        if (i % 2 === 0) p.glow(x, y, 4, G5[2], 0.35 * al);
      }
      p.glow(fx, fy, 20 + fa * 40, G5[2], 0.25 * clamp(1 - fa / 0.55));
    }
    p.glow(cx, cy, 40, G5[2], 0.14 + 0.1 * P2.flare);
  }
  function draw39(p, time, o) {
    const t = shift(time, D38, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt20(t);
    drawEmber(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/frost.js
  var frost_exports = {};
  __export(frost_exports, {
    draw: () => draw40,
    meta: () => meta60
  });
  var meta60 = {
    name: "Frost",
    desc: "A faceted ice crystal spirit with a cute face orbits its shards, inhales, breathes a puff of frost and sends out a freezing ring of snowflakes.",
    tags: ["critter", "ice", "frost", "spirit", "elemental", "crystal", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3.2,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#081422", "#0e2438", "#163a56", "#246088", "#3c8cb8", "#68bce0", "#a8e2f8", "#eefcff"],
      accent: ["#1a2a5a", "#2e4e9a", "#5a86d8", "#b8d4ff"],
      glow: ["#163a56", "#3c8cb8", "#8ad8ff", "#eafcff"],
      seed: 1
    }
  };
  var D39 = meta60.duration;
  var BODY19 = new Grid(-30, -34, 60, 66);
  var T_FREEZE = 0.36 * D39;
  function poseAt21(t) {
    const u = wrap(t, D39) / D39;
    const inhale = bump(u, 0.1, 0.3);
    const puff = bump(u, 0.3, 0.62);
    const settle = bump(u, 0.62, 0.86);
    const orbit2 = 0.35 + 0.65 * bump(u, 0.14, 0.72);
    return {
      u,
      inhale,
      puff,
      settle,
      orbit: orbit2,
      x: 1.8 * Math.sin(u * TAU + 0.3),
      y: 1.6 * Math.sin(u * TAU * 2) - 2 * inhale + 2 * puff,
      tilt: 0.07 * Math.sin(u * TAU * 2) + 0.05 * puff,
      spin: u * TAU,
      sx: 1 - 0.05 * inhale + 0.08 * puff + 0.04 * settle,
      sy: 1 + 0.07 * inhale - 0.06 * puff - 0.03 * settle
    };
  }
  function drawShard(p, x, y, r, rot, C, G5, front) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [
      [x, y - r],
      [x + r * 0.62, y],
      [x, y + r * 0.78],
      [x - r * 0.62, y]
    ].map(([px, py]) => {
      const dx = px - x, dy = py - y;
      return [x + dx * ca - dy * sa, y + dx * sa + dy * ca];
    });
    p.poly(pts, front ? C[6] : C[5], 1);
    p.poly(pts.map(([px, py]) => [x + (px - x) * 0.55, y + (py - y) * 0.55]), front ? C[7] : C[6], 1);
    p.glow(x, y, r * 0.9, G5[2], 0.22);
  }
  function drawFrost(p, C, A, G5, t, o, P2) {
    const g = BODY19.clear();
    const cx = P2.x, cy = P2.y + 2;
    const cs = Math.cos(P2.tilt), sn = Math.sin(P2.tilt);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + P2.spin * 0.8;
      if (Math.sin(a) > 0) continue;
      const rad2 = 16 + 6 * P2.orbit + 1.2 * Math.sin(P2.u * TAU * 2 + i);
      const sx = cx + Math.cos(a) * rad2, sy = cy + 1 + Math.sin(a) * rad2 * 0.62;
      drawShard(p, sx, sy, 3 + 0.8 * P2.orbit, a * 1.4 + P2.spin, C, G5, false);
    }
    const rx = 11.4 * P2.sx, ryTop = 16.5 * P2.sy, ryBot = 17.5 * P2.sy;
    g.shade(cx - 16, cy - 22, cx + 16, cy + 22, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = X - cx, dy0 = Y - cy;
      const dx = (dx0 * cs + dy0 * sn) / rx, dy = (-dx0 * sn + dy0 * cs) / (dy0 < 0 ? ryTop : ryBot);
      const adx = Math.abs(dx);
      let halfW4;
      if (dy < -0.34) halfW4 = lerp(0, 1, clamp((dy + 1) / 0.66));
      else if (dy < 0.36) halfW4 = 1;
      else halfW4 = lerp(1, 0, clamp((dy - 0.36) / 0.64));
      if (adx > halfW4) return 0;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if (light > 0.14) col = C[5];
      if (light > 0.44) col = C[6];
      if (light < -0.26) col = C[3];
      if (light < -0.58) col = C[2];
      const inFace2 = (dx0 / 9.4) ** 2 + ((dy0 + 1.6) / 8.8) ** 2 < 1;
      if (!inFace2) {
        if (dx < -0.12) col = light > 0.2 ? C[4] : light > -0.2 ? C[3] : C[2];
        if (dx > 0.16 && light > 0.05) col = C[6];
        if (Math.abs(dx) < 0.09 && dy < 0.5) col = C[7];
        if (dy < -0.55) col = light > 0 ? C[6] : C[5];
        if (dy > 0.62) col = light > 0 ? C[4] : C[3];
        if (adx > halfW4 - 0.13) col = light > 0.1 ? C[4] : C[2];
      } else if (dy0 < -3.5) {
        col = light > 0.05 ? C[5] : C[4];
      }
      return col;
    });
    const happy = P2.puff > 0.3;
    const blink = bump(P2.u, 0.88, 0.94) > 0.45;
    for (const s of [-1, 1]) {
      const ex = cx + s * 4.3 * P2.sx, ey = cy - 2.6 * P2.sy;
      if (blink) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 0.8 - Math.abs(i) * 0.25, C[0], 1);
      } else if (happy) {
        for (let i = -2; i <= 2; i++) g.set(ex + i, ey + 1.1 - (2 - Math.abs(i)) * 0.85, C[0], 1);
      } else {
        g.ellipse(ex, ey, 2.5, 3, C[0]);
        g.ellipse(ex, ey + 0.6, 2, 2, C[1]);
        g.set(ex - 0.9, ey - 1.2, C[7], 1);
        g.set(ex, ey - 1.5, C[7], 1);
        g.set(ex + 0.9, ey + 1.1, A[2], 1);
      }
    }
    for (const s of [-1, 1]) {
      g.set(cx + s * 7.4 * P2.sx, cy + 1.2 * P2.sy, A[3], 1);
      g.set(cx + s * 7.4 * P2.sx + (s < 0 ? 1 : -1), cy + 1.2 * P2.sy, A[3], 1);
      g.set(cx + s * 7.4 * P2.sx, cy + 2.2 * P2.sy, A[2], 1);
    }
    {
      const mx = cx, my = cy + 2.4 * P2.sy;
      if (happy) {
        g.ellipse(mx, my + 0.8, 2.2, 2, C[0]);
        g.ellipse(mx, my + 1.5, 1.3, 0.9, G5[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.2, my + Math.sin(Math.PI * q) * 1, C[0], 1);
          }
        g.set(mx, my, C[0], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? A[0] : A[1], 1);
    g.draw(p, 1);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + P2.spin * 0.8;
      if (Math.sin(a) <= 0) continue;
      const rad2 = 16 + 6 * P2.orbit + 1.2 * Math.sin(P2.u * TAU * 2 + i);
      const sx = cx + Math.cos(a) * rad2, sy = cy + 1 + Math.sin(a) * rad2 * 0.62;
      drawShard(p, sx, sy, 3 + 0.8 * P2.orbit, a * 1.4 + P2.spin, C, G5, true);
    }
    if (P2.puff > 0.12) {
      const b = clamp(P2.puff * 1.3);
      const P0 = poseAt21(T_FREEZE - 0.06 * D39);
      for (let i = 0; i < 6; i++) {
        const r = rng(o.seed, i, 29);
        const ang = r.range(0.55, 2.6);
        const d = (4 + r.range(3, 12) * b) * (0.7 + 0.3 * P2.puff);
        const fx = P0.x + Math.cos(ang) * d * 0.85, fy = P0.y + 5 + Math.sin(ang) * d * 0.55;
        const rad2 = 2.2 + r.range(1.6, 3.4) * b;
        p.disc(fx, fy, rad2 * 1.5, G5[1], (dd) => 0.2 * b * (1 - dd));
        p.disc(fx, fy, rad2, G5[2], (dd) => 0.5 * b * (1 - dd * 0.85));
        p.disc(fx, fy, rad2 * 0.5, C[7], (dd) => 0.6 * b * (1 - dd));
      }
    }
    const fa = wrap(t - T_FREEZE, D39);
    if (fa < 0.62) {
      const P0 = poseAt21(T_FREEZE);
      const q = ease.outCubic(clamp(fa / 0.5));
      const rr = 8 + q * 28;
      const al = clamp(1 - fa / 0.62);
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * TAU;
        const x = P0.x + Math.cos(a) * rr, y = P0.y + 2 + Math.sin(a) * rr * 0.82;
        p.dot(x, y, i % 2 ? C[7] : G5[3], al * 0.95);
        if (i % 4 === 0) {
          p.dot(x + 1, y, C[7], al * 0.7);
          p.dot(x - 1, y, C[7], al * 0.7);
          p.dot(x, y + 1, C[7], al * 0.7);
          p.dot(x, y - 1, C[7], al * 0.7);
        }
      }
      p.glow(P0.x, P0.y + 2, 18 + fa * 34, G5[2], 0.24 * al);
    }
    cycle(t, D39, 12, o.seed * 3 + 7, 1.7, (age, L, r) => {
      const x0 = r.range(-18, 18), y0 = r.range(-20, -4);
      const fall = r.range(14, 28);
      const x = P2.x + x0 + Math.sin(age * 4 + x0) * 2.2;
      const y = P2.y + y0 + fall * age;
      const al = Math.min(1, age * 4, (L - age) * 3) * 0.85;
      if (al <= 0.03) return;
      p.dot(x, y, C[7], al);
      if (r.chance(0.4)) {
        p.dot(x + 1, y, G5[3], al * 0.8);
        p.dot(x - 1, y, G5[3], al * 0.8);
        p.dot(x, y + 1, G5[3], al * 0.8);
        p.dot(x, y - 1, G5[3], al * 0.8);
      }
    });
    p.glow(cx, cy, 40, G5[2], 0.12 + 0.08 * P2.puff);
  }
  function draw40(p, time, o) {
    const t = shift(time, D39, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt21(t);
    drawFrost(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/critters/star.js
  var star_exports = {};
  __export(star_exports, {
    draw: () => draw41,
    meta: () => meta61
  });
  var meta61 = {
    name: "Star",
    desc: "A round little star spirit twinkles, takes a breath, stretches bright and throws out a burst of tiny wishes and sparkles before settling into a soft shimmer.",
    tags: ["critter", "star", "celestial", "spirit", "wish", "twinkle", "loop"],
    size: [96, 120],
    origin: [48, 46],
    duration: 3,
    loop: true,
    fps: 30,
    bg: "dark",
    options: {
      palette: ["#2a1a04", "#52340a", "#8a5a10", "#c88c1a", "#f0bc30", "#ffdc58", "#fff09a", "#fffce0"],
      accent: ["#3a2a6a", "#6a4ec0", "#a888f0", "#e0d0ff"],
      glow: ["#7a4a08", "#e0a020", "#ffe060", "#fffbe0"],
      seed: 1
    }
  };
  var D40 = meta61.duration;
  var BODY20 = new Grid(-32, -34, 64, 68);
  var T_WISH = 0.38 * D40;
  function poseAt22(t) {
    const u = wrap(t, D40) / D40;
    const inhale = bump(u, 0.12, 0.34);
    const shoot = bump(u, 0.34, 0.68);
    const settle = bump(u, 0.68, 0.9);
    return {
      u,
      inhale,
      shoot,
      settle,
      x: 1.8 * Math.sin(u * TAU + 0.3),
      y: 1.5 * Math.sin(u * TAU * 2) - 2.5 * shoot + 1 * inhale,
      rot: 0.13 * Math.sin(u * TAU * 2) + 0.22 * shoot,
      sx: 1 - 0.06 * inhale + 0.1 * shoot + 0.03 * settle,
      sy: 1 + 0.08 * inhale - 0.08 * shoot - 0.02 * settle,
      spin: u * TAU
    };
  }
  function sparkle2(p, x, y, r, c, al) {
    p.dot(x, y, c, al);
    for (let i = 1; i <= Math.max(1, Math.round(r)); i++) {
      const a = al * (1 - i / (r + 1));
      p.dot(x + i, y, c, a);
      p.dot(x - i, y, c, a);
      p.dot(x, y + i, c, a);
      p.dot(x, y - i, c, a);
    }
  }
  function drawStar(p, C, A, G5, t, o, P2) {
    const g = BODY20.clear();
    const cx = P2.x, cy = P2.y + 1;
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAU + P2.spin * 0.7;
      if (Math.sin(a) > 0) continue;
      const rad2 = 19 + 4 * P2.shoot;
      sparkle2(p, cx + Math.cos(a) * rad2, cy + Math.sin(a) * rad2 * 0.7, 2, C[6], 0.75);
    }
    const R5 = 16.8, rIn = 8.4;
    const K2 = 5, sec = Math.PI / K2, ssec = Math.sin(sec);
    g.shade(cx - 22, cy - 22, cx + 22, cy + 22, (x, y) => {
      const X = x + 0.5, Y = y + 0.5;
      const dx0 = (X - cx) / P2.sx, dy0 = (Y - cy) / P2.sy;
      const rad2 = Math.hypot(dx0, dy0);
      if (rad2 > R5 + 1) return 0;
      const ang = Math.atan2(dy0, dx0) - P2.rot;
      const m = (ang % (2 * sec) + 2 * sec) % (2 * sec);
      const phi = Math.min(m, 2 * sec - m);
      const bound = R5 * rIn * ssec / (rIn * Math.sin(sec - phi) + R5 * Math.sin(phi));
      if (rad2 > bound) return 0;
      const dx = dx0 / R5, dy = dy0 / R5;
      const light = -dx * 0.5 - dy * 0.68;
      let col = C[4];
      if (light > 0.12) col = C[5];
      if (light > 0.42) col = C[6];
      if (light < -0.24) col = C[3];
      if (light < -0.56) col = C[2];
      if (rad2 < 8.2) col = light > 0.05 ? C[6] : C[5];
      if (rad2 < 4.6) col = C[6];
      if (bound - rad2 < 1.2) col = light > 0.1 ? C[6] : C[3];
      if (phi < 0.16 && rad2 > bound * 0.72) col = C[7];
      return col;
    });
    const happy = P2.shoot > 0.3;
    const blink = bump(P2.u, 0.88, 0.94) > 0.45;
    for (const s of [-1, 1]) {
      const ex = cx + s * 4.5 * P2.sx, ey = cy - 1.2 * P2.sy;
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
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 7.6 * P2.sx, by0 = cy + 1.6 * P2.sy;
      g.set(bx0, by0, A[2], 1);
      g.set(bx0 + (s < 0 ? 1 : -1), by0, A[2], 1);
      g.set(bx0, by0 + 1, A[3], 1);
    }
    {
      const mx = cx, my = cy + 2.2 * P2.sy;
      if (P2.shoot > 0.42) {
        g.ellipse(mx, my + 0.8, 2.2, 2, C[0]);
        g.ellipse(mx, my + 1.5, 1.3, 0.9, G5[2]);
      } else {
        for (const s of [-1, 1])
          for (let i = 0; i <= 3; i++) {
            const q = i / 3;
            g.set(mx + s * q * 2.2, my + Math.sin(Math.PI * q) * 1, C[0], 1);
          }
        g.set(mx, my, C[0], 1);
      }
    }
    g.outline((x, y, nx, ny) => ny > 0 ? C[0] : C[1], 1);
    g.draw(p, 1);
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAU + P2.spin * 0.7;
      if (Math.sin(a) <= 0) continue;
      const rad2 = 19 + 4 * P2.shoot;
      sparkle2(p, cx + Math.cos(a) * rad2, cy + Math.sin(a) * rad2 * 0.7, 2, C[7], 0.85);
    }
    const wa = wrap(t - T_WISH, D40);
    if (wa < 0.72) {
      const P0 = poseAt22(T_WISH);
      const q = ease.outCubic(clamp(wa / 0.5));
      const al = clamp(1 - wa / 0.72);
      for (let i = 0; i < 10; i++) {
        const r = rng(o.seed, i, 41);
        const a = i / 10 * TAU + r.range(-0.18, 0.18);
        const d = 6 + q * r.range(18, 32);
        const x = P0.x + Math.cos(a) * d, y = P0.y + 1 + Math.sin(a) * d * 0.88;
        p.dot(x, y, i % 2 ? C[7] : G5[3], al);
        if (i % 3 === 0) {
          p.dot(x + 1, y, G5[3], al * 0.8);
          p.dot(x - 1, y, G5[3], al * 0.8);
          p.dot(x, y + 1, G5[3], al * 0.8);
          p.dot(x, y - 1, G5[3], al * 0.8);
        }
        if (i % 2 === 0) p.glow(x, y, 4, G5[2], 0.34 * al);
      }
      for (let i = 0; i < 5; i++) {
        const r = rng(o.seed, i, 71);
        const x0 = P0.x + r.range(-14, 14);
        const y0 = P0.y - 8 - wa * r.range(16, 28);
        for (let k = 0; k < 4; k++) p.dot(x0 + k * 0.5, y0 + k * 1.6, k < 2 ? C[7] : G5[2], al * (1 - k * 0.22));
      }
      p.glow(P0.x, P0.y + 1, 16 + wa * 36, G5[2], 0.3 * clamp(1 - wa / 0.72));
    }
    cycle(t, D40, 14, o.seed * 5 + 3, 1.5, (age, L, r) => {
      const x0 = r.range(-18, 18), y0 = r.range(-16, 12);
      const rise = r.range(8, 20);
      const x = P2.x + x0 + Math.sin(age * 5 + x0) * 2;
      const y = P2.y + 1 + y0 - rise * age;
      const al = Math.min(1, age * 4, (L - age) * 3) * (0.55 + 0.35 * Math.sin(age * 8 + r.next() * 6));
      if (al <= 0.03) return;
      p.dot(x, y, r.chance(0.4) ? C[7] : G5[3], al);
      if (r.chance(0.25)) p.glow(x, y, 3, G5[2], 0.32 * al);
    });
    p.glow(cx, cy, 42, G5[2], 0.15 + 0.1 * P2.shoot);
  }
  function draw41(p, time, o) {
    const t = shift(time, D40, o.seed), C = fit(o.palette, 8), A = fit(o.accent, 4), G5 = fit(o.glow, 4);
    const P2 = poseAt22(t);
    drawStar(p, C, A, G5, t, o, P2);
  }

  // vendor/pixelfx/src/fx/weather/fireflies.js
  var fireflies_exports = {};
  __export(fireflies_exports, {
    draw: () => draw42,
    drawBack: () => drawBack16,
    meta: () => meta62
  });

  // vendor/pixelfx/src/fx/weather/_lib.js
  var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  function box(meta63) {
    const [W4, H2] = meta63.size, [OX2, OY2] = meta63.origin;
    return { x0: -OX2, y0: -OY2, x1: W4 - OX2, y1: H2 - OY2, w: W4, h: H2 };
  }
  function clip(p, meta63) {
    const B2 = box(meta63), q = Object.create(p);
    let ok;
    if (p.sn === 0) {
      const a = p.toX(B2.x0, 0), b = p.toX(B2.x1, 0), sx0 = Math.round(Math.min(a, b)), sx1 = Math.round(Math.max(a, b));
      const sy0 = Math.round(p.toY(0, B2.y0)), sy1 = Math.round(p.toY(0, B2.y1));
      ok = (sx, sy) => sx >= sx0 && sx < sx1 && sy >= sy0 && sy < sy1;
    } else
      ok = (sx, sy) => {
        const lx = p.fromX(sx + 0.5, sy + 0.5), ly = p.fromY(sx + 0.5, sy + 0.5);
        return lx >= B2.x0 && lx < B2.x1 && ly >= B2.y0 && ly < B2.y1;
      };
    q.put = (sx, sy, c, a) => ok(sx, sy) && p.put(sx, sy, c, a);
    q.add = (sx, sy, c, k) => ok(sx, sy) && p.add(sx, sy, c, k);
    q.blendPx = (sx, sy, c, a) => ok(sx, sy) && p.blendPx(sx, sy, c, a);
    q.glow = (x, y, r, c, k) => glow(q, B2, x, y, r, c, k);
    return q;
  }
  function glow(q, B2, x, y, r, c, k) {
    if (r < 1 || k <= 4e-3) return;
    const x0 = Math.max(B2.x0, Math.floor(x - r)), x1 = Math.min(B2.x1 - 1, Math.ceil(x + r));
    const y0 = Math.max(B2.y0, Math.floor(y - r)), y1 = Math.min(B2.y1 - 1, Math.ceil(y + r));
    for (let py = y0; py <= y1; py++) {
      const dy = (py + 0.5 - y) / r;
      for (let px = x0; px <= x1; px++) {
        const dx = (px + 0.5 - x) / r, d = dx * dx + dy * dy;
        if (d >= 1) continue;
        const f = 1 - Math.sqrt(d);
        q.light(px, py, c, f * f * k);
      }
    }
  }
  var ROW = { w: 0, c: null, a: null, b: null, l: null, k: null };
  function rows(p, meta63, y0, y1, fn) {
    const B2 = box(meta63), w = B2.w, R5 = ROW;
    if (R5.w !== w) Object.assign(R5, { w, c: new Uint32Array(w), a: new Float32Array(w), b: new Uint8Array(w), l: new Uint32Array(w), k: new Float32Array(w) });
    y0 = Math.max(B2.y0, Math.floor(y0));
    y1 = Math.min(B2.y1 - 1, Math.ceil(y1));
    const rot = p.sn !== 0, q = rot ? clip(p, meta63) : null;
    const C = p.C, L = p.L, W4 = p.w, fade = p.fade, lk = p.lightK * fade, fx = p.fx;
    for (let y = y0; y <= y1; y++) {
      R5.c.fill(0);
      R5.k.fill(0);
      R5.a.fill(1);
      R5.b.fill(0);
      fn(y + 0.5, R5);
      if (rot) {
        for (let i = 0; i < w; i++) {
          if (R5.c[i]) R5.b[i] ? q.blend(B2.x0 + i, y, R5.c[i], R5.a[i]) : q.dot(B2.x0 + i, y, R5.c[i], R5.a[i]);
          if (R5.k[i] > 0) q.light(B2.x0 + i, y, R5.l[i] || R5.c[i], R5.k[i]);
        }
        continue;
      }
      const sy = Math.floor(p.ty + y + 0.5), ry = sy - p.oy;
      if (ry < 0 || ry >= p.h) continue;
      const row = ry * W4, by = (sy & 3) << 2;
      let sxf = p.tx + (B2.x0 + 0.5) * fx;
      for (let i = 0; i < w; i++, sxf += fx) {
        const c = R5.c[i], kk = R5.k[i];
        if (!c && !(kk > 0)) continue;
        const sx = Math.floor(sxf), rx = sx - p.ox;
        if (rx < 0 || rx >= W4) continue;
        const j = row + rx;
        if (c) {
          const a = R5.a[i] * fade;
          if (R5.b[i]) {
            if (a > 4e-3) {
              const d = C[j], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa, m = 1 - k;
              const r = (c & 255) * k + (d & 255) * m & 255, g = (c >>> 8 & 255) * k + (d >>> 8 & 255) * m & 255;
              const b = (c >>> 16 & 255) * k + (d >>> 16 & 255) * m & 255;
              C[j] = (oa * 255 & 255) << 24 | b << 16 | g << 8 | r;
            }
          } else if (a >= 1 || a > BAYER4[by | sx & 3]) C[j] = c;
        }
        if (kk > 0) {
          const k = kk * lk;
          if (k > 4e-3) {
            const lc = R5.l[i] || c, d = L[j];
            const r = Math.min(255, (d & 255) + (lc & 255) * k) | 0, g = Math.min(255, (d >>> 8 & 255) + (lc >>> 8 & 255) * k) | 0;
            const b = Math.min(255, (d >>> 16 & 255) + (lc >>> 16 & 255) * k) | 0;
            L[j] = 255 << 24 | b << 16 | g << 8 | r;
          }
        }
      }
    }
  }

  // vendor/pixelfx/src/fx/weather/fireflies.js
  var meta62 = {
    name: "Fireflies",
    desc: "Fireflies wander over a meadow at night, each glowing up and fading on its own rhythm, trailing light and lighting the grass tips beneath them.",
    tags: ["weather", "fireflies", "night", "glow", "meadow", "nature", "ambient", "loop"],
    size: [320, 180],
    origin: [160, 170],
    duration: 12,
    loop: true,
    fps: 30,
    bg: "sky",
    options: {
      palette: ["#2a3a10", "#5a7a1a", "#9ad02a", "#d6ff5a", "#f4ffb8", "#ffffff"],
      grass: ["#070f0b", "#0c1a12", "#13281a", "#1d3a24", "#2b5232", "#3f6e40"],
      seed: 2
    }
  };
  var D41 = 12;
  var cyc = (t, n, ph = 0) => TAU * n * t / D41 + ph;
  function fly3(S, i, t) {
    const R5 = (n) => rand(S, i, n), depth = i < 14 ? 0 : i < 26 ? 1 : 2, k = [0.5, 0.8, 1][depth];
    const cx = -150 + R5(1) * 300, cy = -16 - R5(2) * (depth === 2 ? 70 : 130);
    const ax = (14 + R5(3) * 26) * k, ay = (8 + R5(4) * 14) * k, n1 = 1 + Math.floor(R5(5) * 2), n2 = 1 + Math.floor(R5(6) * 3);
    const pos = (tt) => [
      cx + ax * Math.sin(cyc(tt, n1, R5(7) * TAU)) + 10 * k * loopNoise(tt / D41, 1.5, i * 3),
      cy + ay * Math.sin(cyc(tt, n2, R5(8) * TAU)) + 6 * k * loopNoise(tt / D41, 1.5, i * 3 + 1)
    ];
    const per = D41 / (3 + Math.floor(R5(9) * 4)), u = ((t / per + R5(10)) % 1 + 1) % 1, two = R5(11) < 0.35;
    const pulse = (v) => v < 0.06 ? v / 0.06 : v < 0.14 ? 1 : v < 0.4 ? 1 - (v - 0.14) / 0.26 : 0;
    const glow2 = Math.max(pulse(u), two ? pulse(u - 0.22) * 0.8 : 0);
    return { pos, depth, glow: glow2, R: R5 };
  }
  function drawBack16(p, t, o) {
    const q = clip(p, meta62), S = o.seed, C = fit(o.palette, 6), G5 = fit(o.grass, 6);
    rows(p, meta62, -170, 9, (y, R5) => {
      const k = (y + 170) / 180;
      R5.c.fill(mix(G5[0], G5[1], k));
      R5.a.fill(0.48 + 0.14 * k);
      R5.b.fill(1);
    });
    const flies = Array.from({ length: 32 }, (_, i) => fly3(S, i, t));
    grass(q, t, S, G5, C, flies, false);
    for (const f of flies) if (f.depth < 2) firefly(q, t, f, C);
  }
  function draw42(p, t, o) {
    const q = clip(p, meta62), S = o.seed, C = fit(o.palette, 6), G5 = fit(o.grass, 6);
    const flies = Array.from({ length: 32 }, (_, i) => fly3(S, i, t));
    grass(q, t, S, G5, C, flies, true);
    for (const f of flies) if (f.depth === 2) firefly(q, t, f, C);
  }
  function firefly(q, t, f, C) {
    const [x, y] = f.pos(t), g = f.glow, X = Math.round(x), Y = Math.round(y);
    if (f.depth === 0) {
      if (g < 0.08) return;
      q.dot(X, Y, g > 0.6 ? C[4] : C[3], Math.min(1, g * 1.6));
      q.glow(x, y, 6, C[2], 0.45 * g);
      return;
    }
    if (g > 0.3)
      for (let j = 1; j <= 4; j++) {
        const [tx, ty] = f.pos(t - j * 0.05);
        q.dot(tx, ty, C[2], (g - 0.3) * (1 - j / 5) * 1.3);
      }
    if (f.depth === 1) {
      q.px(X, Y, g > 0.5 ? C[5] : g > 0.15 ? C[3] : C[1]);
      if (g > 0.4) q.px(X, Y + 1, C[2]);
      q.glow(x, y, 9, C[2], 0.5 * g);
      q.glow(x, y, 3, C[4], 0.5 * g);
      return;
    }
    const [nx] = f.pos(t + 0.05), dir = nx >= x ? 1 : -1, beat = Math.floor(t * 30) % 2;
    q.px(X + dir, Y, C[0]);
    q.px(X + dir * 2, Y, C[0]);
    q.dot(X, Y - 1 - beat, mix(C[1], WHITE, 0.4), 0.7);
    q.dot(X + dir, Y - 1 - beat, mix(C[1], WHITE, 0.4), 0.7);
    q.px(X, Y, g > 0.3 ? C[5] : C[1]);
    q.px(X - dir, Y, g > 0.5 ? C[4] : g > 0.15 ? C[3] : C[1]);
    if (g > 0.6) q.px(X - dir, Y + 1, C[3]);
    if (g > 0.7) for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) q.dot(X - dir + dx, Y + dy, C[3], (g - 0.7) * 3);
    q.glow(x, y, 28, C[2], 0.45 * g);
    q.glow(x, y, 10, C[4], 0.5 * g);
    q.glow(x, y, 4, C[5], 0.5 * g);
  }
  function grass(q, t, S, G5, C, flies, front) {
    const lit = flies.filter((f) => f.glow > 0.25 && f.depth > 0).map((f) => [...f.pos(t), f.glow]);
    const n = front ? 150 : 230;
    for (let i = 0; i < n; i++) {
      const R5 = (k) => rand(S * 3 + (front ? 1 : 0), i, k), x = -162 + (i + R5(1)) * (324 / n), h = (front ? 4 : 5) + R5(2) * (front ? 8 : 11) + (R5(3) < 0.1 ? 6 : 0);
      const base = (front ? 9 : 2) - R5(4) * 3, sway = (1.2 + R5(5)) * Math.sin(cyc(t, 2, -x * 0.03) + R5(6)) + 0.6 * Math.sin(cyc(t, 5, x * 0.07));
      const tone2 = front ? 1 + Math.floor(R5(7) * 3) : 1 + Math.floor(R5(7) * 2);
      let tipLight = 0;
      for (const [fx, fy, g] of lit) {
        const d = Math.hypot(fx - (x + sway), fy - (base - h));
        if (d < 28) tipLight = Math.max(tipLight, g * (1 - d / 28));
      }
      for (let r = 0; r < h; r++) {
        const u = r / h, c = u > 0.8 && tipLight > 0.2 ? tipLight > 0.55 && u > 0.9 ? C[3] : C[2] : u > 0.7 ? G5[Math.min(5, tone2 + 1)] : G5[tone2];
        q.px(x + sway * u * u, base - r, c);
      }
      if (R5(8) < 0.07) {
        const sx = x + sway, sy = base - h;
        q.px(sx, sy - 1, tipLight > 0.2 ? C[3] : G5[5]);
        q.px(sx - 1, sy, G5[4]);
        q.px(sx + 1, sy, G5[4]);
      }
    }
  }

  // web/pet/entry.js
  window.PixelFX = {
    core: { createFrame, clearFrame, createFx, composite, backdrop, painterFor, hex, fit, mix, clamp, rand, WHITE },
    fx: {
      hitSpark: hit_spark_exports,
      critHit: crit_hit_exports,
      zapHit: zap_hit_exports,
      cartoonPow: cartoon_pow_exports,
      collectBurst: collect_burst_exports,
      manaBurst: mana_burst_exports,
      snowflakeBurst: snowflake_burst_exports,
      healingBloom: healing_bloom_exports,
      lightningStrike: lightning_strike_exports,
      magicCircleCast: magic_circle_cast_exports,
      portal: portal_exports,
      frostNova: frost_nova_exports,
      divineShield: divine_shield_exports,
      bigExplosion: big_explosion_exports,
      thunderclap: thunderclap_exports,
      plasmaExplosion: plasma_explosion_exports,
      eggHatch: egg_hatch_exports,
      confetti: confetti_exports,
      fireworkBurst: firework_burst_exports,
      fireworkRocket: firework_rocket_exports,
      levelUp: level_up_exports,
      achievement: achievement_exports,
      slime: slime_exports,
      wisp: wisp_exports,
      butterfly: butterfly_exports,
      frog: frog_exports,
      jellyfish: jellyfish_exports,
      bat: bat_exports,
      bird: bird_exports,
      eyeball: eyeball_exports,
      fishSchool: fish_school_exports,
      flyingSkull: flying_skull_exports,
      ghost: ghost_exports,
      snake: snake_exports,
      mushroom: mushroom_exports,
      spider: spider_exports,
      crab: crab_exports,
      turtle: turtle_exports,
      penguin: penguin_exports,
      fox: fox_exports,
      octopus: octopus_exports,
      pufferfish: pufferfish_exports,
      anglerfish: anglerfish_exports,
      axolotl: axolotl_exports,
      manta: manta_exports,
      seal: seal_exports,
      whale: whale_exports,
      owl: owl_exports,
      chameleon: chameleon_exports,
      bee: bee_exports,
      rabbit: rabbit_exports,
      dragon: dragon_exports,
      panda: panda_exports,
      hedgehog: hedgehog_exports,
      snail: snail_exports,
      ladybug: ladybug_exports,
      cactus: cactus_exports,
      robot: robot_exports,
      ember: ember_exports,
      frost: frost_exports,
      star: star_exports,
      fireflies: fireflies_exports
    }
  };
})();
