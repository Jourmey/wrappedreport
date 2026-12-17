/* ============================================================
   2026 年度养成计划 · 宠物蛋报告
   —— pixelfx 粒子特效 + Canvas 像素蛋养成
   流程：开场 → 年度数据长卷（数字 / 主战场 / 能量曲线 / 人格）
        → 孵化时刻（数据条化作能量轰进蛋里）→ 破壳成功 · 年度宠物
   ============================================================ */
(function () {
  'use strict';

  const PFX = window.PixelFX;
  const { createFrame, clearFrame, createFx, composite, painterFor, hex, mix, clamp, rand, WHITE } = PFX.core;
  const FX = PFX.fx;
  const DATA = window.PET_DATA;

  const $ = id => document.getElementById(id);
  const viewport = $('viewport');
  let canvas = $('scene');
  let ctx = null;

  /* ---------- 逻辑分辨率（竖屏 130 x 自适应） ---------- */
  let W = 130, H = 280, cx = 65, groundY = 205;
  let frame = null, imgData = null, bgBuf = null;

  /* ---------- 场景背景：明亮夕阳像素天空 + 教室地面 ---------- */
  const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither2(a, b, t, x, y) {
    const th = (BAYER4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
    return clamp(t, 0, 1) > th ? b : a;
  }
  function sunsetBackdrop(w, h, gy) {
    const out = new Uint32Array(w * h);
    const cTop = hex('#2e1c7c'), cMid = hex('#6a3fd0'), cLow = hex('#d76bb8'), cHor = hex('#ff9c68');
    const cEdge = hex('#ffe2a8'), cFloor = hex('#4b2e73'), cFloorD = hex('#3a2259'), cMortar = hex('#2d1a47');
    const cSun = hex('#fff2be'), cHalo = hex('#ffd98a'), cStar = hex('#fff6d8');
    const sx = Math.round(w * 0.76), sy = Math.round(gy * 0.3), sr = 13;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let c;
        if (y >= gy) {
          const ry = y - gy;
          if (ry === 0) c = cEdge;
          else {
            const row = Math.floor((ry - 1) / 5), off = row % 2 ? 6 : 0;
            const mort = (ry - 1) % 5 === 4 || (x + off) % 12 === 0;
            c = mort ? cMortar : ry < 3 ? cFloor : cFloorD;
            if (!mort && rand(x, y, 5) < 0.05) c = mix(c, hex('#c46bb8'), 0.28);
          }
        } else {
          const t = y / Math.max(1, gy - 1);
          c = t < 0.45 ? dither2(cTop, cMid, t / 0.45, x, y)
            : t < 0.78 ? dither2(cMid, cLow, (t - 0.45) / 0.33, x, y)
            : dither2(cLow, cHor, (t - 0.78) / 0.22, x, y);
          const dx = x - sx, dy = y - sy, d = Math.sqrt(dx * dx + dy * dy);
          if (d < sr) c = d < sr - 2.2 || rand(x, y, 9) < 0.72 ? cSun : c;
          else if (d < sr + 5.5) c = mix(c, cHalo, 0.55 * (1 - (d - sr) / 5.5) * (rand(x, y, 4) < 0.62 ? 1 : 0.35));
          else if (t < 0.58) {
            const r = rand(x, y, 77);
            if (r > 0.9925) c = mix(c, cStar, 0.6 + (r - 0.9925) * 60);
          }
        }
        out[y * w + x] = c;
      }
    }
    // 几颗十字星
    for (let k = 0; k < 12; k++) {
      const x = Math.floor(rand(k, 3, 41) * w), y = Math.floor(rand(k, 7, 43) * gy * 0.5);
      if (Math.hypot(x - sx, y - sy) < sr + 8) continue;
      const put = (xx, yy, wgt) => {
        if (xx < 0 || yy < 0 || xx >= w || yy >= gy) return;
        out[yy * w + xx] = mix(out[yy * w + xx], cStar, wgt);
      };
      put(x, y, 0.95); put(x - 1, y, 0.55); put(x + 1, y, 0.55); put(x, y - 1, 0.55); put(x, y + 1, 0.55);
    }
    return out;
  }

  /* ---------- 数据 ---------- */
  const params = new URLSearchParams(location.search);
  const DEBUG = params.get('debug') === '1' || params.get('debug') === 'true';
  let memberIdx = DATA.members.findIndex(m => m.id === params.get('m'));
  if (memberIdx < 0) memberIdx = 0;
  const member = () => DATA.members[memberIdx];

  /* ---------- 常量 ---------- */
  const ACCENTS = ['#7ee787', '#ffd23f', '#b18cff', '#5ce1ff', '#ff6a3d'];
  const SCALES = [1, 1.07, 1.14, 1.21, 1.28, 1.36];
  // 孵化页（方案 A）：蛋作为舞台主角放大并偏左
  const HATCH_SCALES = [1.3, 1.39, 1.48, 1.58, 1.7, 1.84];
  const HATCH_EGG_X = 0.3;
  // 各宠物视觉中心相对落点的纵向偏移（pixelfx critter 实测像素范围）
  const PET_CENTER = { slime: -24, frog: -22, butterfly: 2, wisp: -39, jellyfish: 19 };
  const EGG_H = 22, EGG_W = 9.2;
  const SHELL_NEUTRAL = ['#2a2238', '#5a4e76', '#9a8eb8', '#d6cdeb', '#f3ecff', '#ffffff'].map(hex);
  const INK = hex('#05040a');

  const seed = () => (Math.random() * 1e9) | 0;

  /* ---------- 状态 ---------- */
  const state = {
    screen: 'intro',       // intro | report | charge | hatch | result
    stage: 0,
    energy: 0,
    charging: false,       // 按住注能中
    streamTick: 0,
    injected: 0,           // 已注入的能量条数量
    chargeTime: 6.5,
    tapCount: 0,
    t: 0,
    effects: [],
    delayed: [],
    rings: [],
    flash: 0,
    shake: 0,
    muted: false,
    egg: { visible: true, angle: 0, angleV: 0, scale: 1, targetScale: 1, stage: 0, crackFlash: 0, accent: '#ffd23f', accentHex: hex('#ffd23f') },
  };

  /* ============================================================
     结算页：像素宠物肖像卡 + 透明烟花叠加层
     ============================================================ */
  let petCardCtx = null, petCardFrame = null, petCardImg = null, petCardBg = null;
  const petCardState = { fx: null, active: false };
  function makeCardBackdrop(w, h) {
    const out = new Uint32Array(w * h);
    const top = hex('#1e1757'), bot = hex('#6a3fd0'), star = hex('#fff2c8');
    const band = hex('#35235f'), edge = hex('#ffd9a8');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let c = dither2(top, bot, y / (h - 1), x, y);
        const r = rand(x, y, 21);
        if (r > 0.988) c = mix(c, star, 0.78);
        if (y === h - 11) c = mix(c, edge, 0.5);
        else if (y > h - 11) c = mix(band, edge, y === h - 10 ? 0.14 : 0);
        out[y * w + x] = c;
      }
    }
    return out;
  }
  function initPetCard() {
    if (petCardCtx) return;
    const cv = $('petCard');
    petCardCtx = cv.getContext('2d');
    petCardCtx.imageSmoothingEnabled = false;
    petCardFrame = createFrame(96, 128);
    petCardImg = petCardCtx.createImageData(96, 128);
    petCardBg = makeCardBackdrop(96, 128);
  }
  function startPetCard() {
    initPetCard();
    stopPetCard();
    const kind = member().pet.kind;
    petCardState.fx = createFx(FX[kind], { x: 48, y: 62 - (PET_CENTER[kind] || 0), seed: seed() });
    petCardState.active = true;
  }
  function stopPetCard() {
    petCardState.active = false;
    if (petCardState.fx) { try { petCardState.fx.stop(); } catch (e) { /* noop */ } petCardState.fx = null; }
  }
  function renderPetCard() {
    if (!petCardState.active || !petCardState.fx) return;
    clearFrame(petCardFrame);
    petCardState.fx.draw(petCardFrame);
    composite(petCardFrame, petCardImg.data, petCardBg);
    petCardCtx.putImageData(petCardImg, 0, 0);
  }

  /* 封面蛋卡：把像素蛋渲染进 96×128 小画布（与破壳页宠物卡同款卡框） */
  let introEggCtx = null, introEggFrame = null, introEggImg = null, introEggBg = null;
  function initIntroEgg() {
    if (introEggCtx) return;
    const cv = $('introEgg');
    if (!cv) return;
    introEggCtx = cv.getContext('2d');
    introEggCtx.imageSmoothingEnabled = false;
    introEggFrame = createFrame(96, 128);
    introEggImg = introEggCtx.createImageData(96, 128);
    introEggBg = makeCardBackdrop(96, 128);
  }
  function renderIntroEgg() {
    initIntroEgg();
    if (!introEggCtx) return;
    clearFrame(introEggFrame);
    drawEggInto(introEggFrame, 48, 114, 3.0, true);
    composite(introEggFrame, introEggImg.data, introEggBg);
    introEggCtx.putImageData(introEggImg, 0, 0);
  }

  let fxCanvas = null, fxCtx = null, fxFrame = null, fxImg = null, fxDirty = false;
  const resultFx = [];
  function resizeFxOverlay() {
    if (!fxCanvas) {
      fxCanvas = $('fxOverlay');
      fxCtx = fxCanvas.getContext('2d');
      fxCtx.imageSmoothingEnabled = false;
    }
    fxCanvas.width = W; fxCanvas.height = H;
    fxFrame = createFrame(W, H);
    fxImg = fxCtx.createImageData(W, H);
    fxDirty = false;
  }
  function spawnResultFx(mod, opts) {
    resultFx.push({ fx: createFx(mod, opts) });
  }
  function clearResultFx() {
    resultFx.length = 0;
    if (fxCtx) { try { fxCtx.clearRect(0, 0, W, H); } catch (e) { /* noop */ } }
    fxDirty = false;
  }
  function stepResultFx(dt) {
    if (!resultFx.length) return;
    for (const e of resultFx) e.fx.update(dt);
    for (let i = resultFx.length - 1; i >= 0; i--) if (resultFx[i].fx.done()) resultFx.splice(i, 1);
  }
  function renderResultFx() {
    if (!fxFrame || !fxCtx) return;
    if (!resultFx.length) {
      if (fxDirty) { fxCtx.clearRect(0, 0, W, H); fxDirty = false; }
      return;
    }
    fxDirty = true;
    clearFrame(fxFrame);
    for (const e of resultFx) e.fx.draw(fxFrame);
    composite(fxFrame, fxImg.data, null);
    fxCtx.putImageData(fxImg, 0, 0);
  }
  function resultBurst(kind) {
    if (kind === 'hero') {
      spawnResultFx(FX.confetti, { x: cx, y: H - 3, seed: seed() });
      later(0.3, () => spawnResultFx(FX.fireworkBurst, { x: Math.round(W * 0.26), y: Math.round(H * 0.58), seed: seed() }));
      later(0.62, () => spawnResultFx(FX.fireworkBurst, { x: Math.round(W * 0.76), y: Math.round(H * 0.5), seed: seed() }));
      later(0.95, () => spawnResultFx(FX.fireworkRocket, { x: cx, y: H - 10, seed: seed() }));
    } else if (kind === 'quote') {
      spawnResultFx(FX.fireworkBurst, { x: Math.round(W * 0.5), y: Math.round(H * 0.46), seed: seed() });
      spawnResultFx(FX.collectBurst, { x: Math.round(W * 0.5), y: Math.round(H * 0.62), seed: seed() });
    }
  }

  /* ============================================================
     孵化时刻：每条年度数据 = 一根能量条 + 一套专属粒子特效（一数据一特效）
     ============================================================ */
  const BAR_ACCENTS = ['#7ee787', '#ffd23f', '#b18cff', '#5ce1ff', '#ff6a3d', '#ff7ab8', '#55c6f5', '#C8F43A', '#ffd98a', '#A3F0C4'];
  let hatchBars = [];

  function getEnergyBars() {
    const m = member(), f = m.fun;
    return [
      { label: '全年出勤', value: m.activeDays, unit: '天', accent: BAR_ACCENTS[0], fx: FX.healingBloom, ttl: 1.4 },
      { label: '全年提交', value: m.commits, unit: '次', accent: BAR_ACCENTS[1], fx: FX.collectBurst, ttl: 1.25 },
      { label: '修复 Bug', value: m.counts.fix, unit: '次', accent: BAR_ACCENTS[2], fx: FX.zapHit, ttl: 0.9 },
      { label: '新功能', value: m.counts.feat, unit: '次', accent: BAR_ACCENTS[3], fx: FX.manaBurst, ttl: 1.15 },
      { label: '合并提交', value: m.merges, unit: '次', accent: BAR_ACCENTS[4], fx: FX.hitSpark, ttl: 0.55 },
      { label: '质量守护', value: m.quality.value, unit: shortUnit(m.quality), accent: BAR_ACCENTS[5], fx: FX.snowflakeBurst, ttl: 1.5 },
      { label: '探索仓库', value: m.repoCount, unit: '个', accent: BAR_ACCENTS[6], fx: FX.cartoonPow, ttl: 0.95 },
      { label: '连续出勤', value: m.streak || 0, unit: '天', accent: BAR_ACCENTS[7], fx: FX.magicCircleCast, ttl: 1.2 },
      { label: '巅峰单日', value: m.bestDay ? m.bestDay.commits : 0, unit: '次', accent: BAR_ACCENTS[8], fx: FX.critHit, ttl: 0.9 },
      { label: '深夜作战', value: f.nightPct, unit: '%', accent: BAR_ACCENTS[9], fx: FX.plasmaExplosion, ttl: 1.25 },
    ];
  }

  /* 数据条 DOM 位置 → 场景逻辑坐标 */
  function barPoint(el) {
    const r = el.getBoundingClientRect(), vr = viewport.getBoundingClientRect();
    return {
      x: clamp(((r.left + r.width * 0.5 - vr.left) / vr.width) * W, 4, W - 4),
      y: clamp(((r.top + r.height * 0.5 - vr.top) / vr.height) * H, 4, H - 4),
    };
  }
  function eggCenterY() {
    return Math.round(groundY - EGG_H * 0.5 * state.egg.scale);
  }

  /* 数据条 → 蛋的像素能量流（自定义轻量 fx，绘制在透明叠加层） */
  function spawnStream(x0, y0, x1, y1, color, strong) {
    const n = strong ? 28 : 10;
    const parts = [];
    const mx = (x0 + x1) / 2 + (Math.random() * 18 - 9);
    const my = Math.min(y0, y1) - 6 - Math.random() * 8;
    for (let i = 0; i < n; i++) {
      parts.push({
        delay: Math.random() * (strong ? 0.16 : 0.12),
        life: 0.28 + Math.random() * 0.16,
        curve: Math.random() * 14 - 7,
        size: Math.random() < 0.25 ? 2 : 1,
        bright: Math.random() < 0.35,
      });
    }
    const qbez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    const fx = {
      t: 0,
      stopped: false,
      stop() { this.stopped = true; },
      done() { return this.stopped || this.t > 0.62; },
      update(dt) { this.t += dt; },
      draw(frame) {
        const p = painterFor(frame);
        p.place(0, 0, false, 0);
        for (const pt of parts) {
          const lt = this.t - pt.delay;
          if (lt < 0) continue;
          const u = clamp(lt / pt.life, 0, 1);
          const cxq = mx + pt.curve;
          const cyq = my + pt.curve * 0.5;
          const a = u < 0.75 ? 1 : (1 - u) * 4;
          const col = pt.bright ? mix(color, WHITE, 0.6) : color;
          for (let k = 1; k <= 2; k++) {
            const uu = clamp(u - k * 0.07, 0, 1);
            p.dot(Math.round(qbez(x0, cxq, x1, uu)), Math.round(qbez(y0, cyq, y1, uu)), color, a * (0.45 / k));
          }
          const px = Math.round(qbez(x0, cxq, x1, u)), py = Math.round(qbez(y0, cyq, y1, u));
          p.px(px, py, col);
          if (pt.size === 2) { p.px(px + 1, py, col); p.px(px, py + 1, col); p.px(px + 1, py + 1, col); }
          p.light(px, py, color, 0.55);
        }
      },
    };
    resultFx.push({ fx });
  }

  /* ============================================================
     特效管理
     ============================================================ */
  function spawnFx(mod, opts, layer, ttl) {
    const fx = createFx(mod, opts);
    const rec = { fx, layer: layer || 'front', age: 0, ttl: ttl == null ? null : ttl };
    state.effects.push(rec);
    return rec;
  }
  function later(delay, fn) {
    state.delayed.push({ at: state.t + delay, fn });
  }
  function updateEffects(dt) {
    for (const e of state.effects) {
      e.fx.update(dt);
      if (e.ttl != null && e.ttl !== Infinity) {
        e.age += dt;
        if (e.age >= e.ttl) e.fx.stop();
      }
    }
    if (state.effects.length) state.effects = state.effects.filter(e => !e.fx.done());
  }
  function updateDelayed() {
    if (!state.delayed.length) return;
    const due = state.delayed.filter(d => state.t >= d.at);
    if (!due.length) return;
    state.delayed = state.delayed.filter(d => state.t < d.at);
    due.forEach(d => d.fn());
  }

  /* ============================================================
     像素蛋绘制
     ============================================================ */
  let cracksCache = { key: '', map: new Map() };
  function fnv(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function getCracks() {
    const key = member().id + '|' + DATA.year;
    if (cracksCache.key === key) return cracksCache.map;
    let s = fnv(key) || 1;
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const map = new Map();
    const add = (x, y, st) => {
      x = Math.round(x); y = Math.round(y);
      if (Math.abs(x) > 10 || y < 0 || y > 21) return;
      const k = x + ',' + y;
      if (!map.has(k)) map.set(k, st);
    };
    const walk = (x, y, ang, len, st) => {
      let a = ang;
      for (let i = 0; i < len; i++) {
        add(x, y, st);
        a = a * 0.7 + ang * 0.3 + (rnd() - 0.5) * 1.2;
        x += Math.cos(a) * 0.9; y += Math.sin(a) * 0.9;
      }
    };
    const D = -Math.PI / 2;
    walk(0, 20, D - 0.85, 7, 1);   // 顶部向左下
    walk(0, 20, D + 0.85, 7, 1);   // 顶部向右下
    walk(-6, 15, D + 0.75, 7, 2);  // 左上向内
    walk(6, 15, D - 0.75, 7, 2);   // 右上向内
    walk(-6, 7, 0.55, 6, 3);       // 左下向上
    walk(6, 7, Math.PI - 0.55, 6, 3);
    walk(-7, 12, 0.08, 13, 4);     // 横贯中部
    walk(0, 20, D, 19, 5);         // 贯穿全身
    walk(-5, 9, -0.15, 9, 5);
    walk(5, 9, Math.PI + 0.15, 9, 5);
    cracksCache = { key, map };
    return map;
  }

  function samplePx(x, y, s) {
    const ex = (x + 0.5) / s, ey = -(y + 0.5) / s;
    const v = ey / EGG_H;
    if (v <= 0 || v >= 1) return null;
    const t2 = 2 * v - 1;
    const hs = Math.sqrt(Math.max(0, 1 - t2 * t2));
    const halfW = EGG_W * hs * (1.08 - 0.22 * v);
    if (Math.abs(ex) > halfW) return null;
    const nx = clamp(ex / Math.max(0.05, halfW), -1, 1), ny = t2 * 0.9;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return { v, nx, ny, nz };
  }

  function shellColors() {
    const tint = hex(member().persona.colors[0]);
    const e = state.egg, accent = e.accentHex;
    return SHELL_NEUTRAL.map((c, i) => {
      let col = mix(c, tint, 0.14 + i * 0.04);
      if (e.stage > 0) col = mix(col, accent, 0.075 * e.stage);
      return col;
    });
  }

  function drawEggInto(targetFrame, x, gy, sOverride, cardMode) {
    const e = state.egg;
    if (!e.visible) return;
    const s = sOverride || e.scale, st = e.stage;
    const accent = e.accentHex;
    const cracks = getCracks();
    const C = shellColors();
    const t = state.t;
    const flash = e.crackFlash;
    const p = painterFor(targetFrame);
    const bob = Math.sin(t * 2.1) * (cardMode ? 1.2 : 0.7);
    p.place(x, gy - 1 + bob, false, e.angle);

    // 地面投影
    p.ellipse(0, 1.5, 10.5 * s, 2.1, INK, cardMode ? 0.38 : 0.5);

    const x0 = -Math.ceil(EGG_W * s + 1.5), x1 = Math.ceil(EGG_W * s + 1.5);
    const y0 = -Math.ceil(EGG_H * s + 2), y1 = 2;
    const insideAt = (x, y) => samplePx(x, y, s) !== null;

    p.shade(x0, y0, x1, y1, function (x, y, out) {
      const info = samplePx(x, y, s);
      if (!info) {
        if (insideAt(x + 1, y) || insideAt(x - 1, y) || insideAt(x, y + 1) || insideAt(x, y - 1)) out.c = C[0];
        return;
      }
      const ix = Math.round((x + 0.5) / s - 0.5);
      const iy = Math.round(-(y + 0.5) / s - 0.5);
      const key = ix + ',' + iy;
      const ck = cracks.get(key);
      if (ck !== undefined && ck <= st) {
        // 裂缝：发光
        const flick = 0.72 + 0.28 * Math.sin(t * 9 + ix * 1.7 + iy * 0.9);
        out.c = mix(accent, WHITE, 0.42 + 0.4 * flick);
        out.k = 0.45 * flick + 0.4 * flash;
        out.l = accent;
        return;
      }
      // 裂缝旁透光
      let near = false;
      if (st > 0) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c2 = cracks.get((ix + d[0]) + ',' + (iy + d[1]));
          if (c2 !== undefined && c2 <= st) { near = true; break; }
        }
      }
      // 球面光照
      const d = info.nx * -0.72 + info.ny * 0.5 + info.nz * 0.48;
      let col = d > 0.9 ? WHITE : d > 0.62 ? C[5] : d > 0.32 ? C[4] : d > 0.02 ? C[3] : d > -0.3 ? C[2] : C[1];
      // 斑点
      if (rand(ix, iy, 17) < 0.07 && info.v > 0.15) col = mix(col, accent, 0.5);
      if (near) {
        col = mix(col, accent, 0.3 + 0.3 * flash);
        out.k = 0.12 + 0.2 * flash;
        out.l = accent;
      }
      out.c = col;
    });

    // 能量光晕（孵化页蛋更大，收一点避免过曝；封面蛋卡同理）
    const glowK = 0.14 + 0.09 * st + 0.2 * flash + (state.charging ? 0.07 : 0) + 0.04 * Math.sin(t * 3);
    const hatchView = onHatchStage();
    const glowR = (cardMode ? 12 : (hatchView ? 15 : 22)) * s;
    p.glow(0, -EGG_H * 0.5 * s, glowR, accent, glowK * (cardMode ? 0.75 : (hatchView ? 0.55 : 1)));

    // 变型：符文光环（3 阶段起）
    if (st >= 3) {
      const cy = -EGG_H * 0.5 * s;
      const rx = 14 * s, ry = 4.5 * s, n = 26;
      for (let i = 0; i < n; i++) {
        if ((i + Math.floor(t * 5)) % 3 === 0) continue;
        const a = (i / n) * Math.PI * 2 + t * 0.9;
        p.px(Math.round(Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), mix(accent, WHITE, 0.35));
      }
    }
    // 变型：环绕浮游晶屑（4 阶段起）
    if (st >= 4) {
      const cy = -EGG_H * 0.5 * s;
      for (let i = 0; i < 3; i++) {
        const a = t * 1.5 + i * 2.1;
        const x = Math.round(Math.cos(a) * 15 * s), y = Math.round(cy + Math.sin(a) * 5 * s - 6 * s + Math.sin(t * 3 + i) * 2);
        const c = mix(accent, WHITE, 0.4 + 0.2 * Math.sin(t * 5 + i));
        p.px(x, y, c); p.px(x + 1, y, c); p.px(x, y - 1, c); p.px(x, y + 1, c);
        p.glow(x, y, 5, accent, 0.22);
      }
    }
  }

  function drawRings() {
    if (!state.rings.length) return;
    const p = painterFor(frame);
    for (const r of state.rings) {
      const k = clamp(r.age / r.max, 0, 1);
      const rad = r.from + (r.to - r.from) * (1 - Math.pow(1 - k, 2));
      p.place(r.x, r.y, false, 0);
      p.ring(0, 0, rad, 1.5, r.color, (1 - k) * 0.85);
      p.glowRing(0, 0, rad, 5, r.color, 0.3 * (1 - k));
    }
  }

  /* ============================================================
     声音（WebAudio 合成，无音频文件）
     ============================================================ */
  let actx = null, noiseBuf = null;
  function ensureAudio() {
    if (!actx) {
      try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (err) { actx = null; }
    }
    if (actx && actx.state === 'suspended') actx.resume();
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!actx || state.muted) return;
    const t0 = actx.currentTime + (delay || 0);
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(dur, vol, freq, delay) {
    if (!actx || state.muted) return;
    if (!noiseBuf) {
      noiseBuf = actx.createBuffer(1, Math.floor(actx.sampleRate * 0.5), actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = actx.currentTime + (delay || 0);
    const src = actx.createBufferSource(); src.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 800; f.Q.value = 0.8;
    const g = actx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(actx.destination);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }
  function sfx(kind, i) {
    if (kind === 'tap') tone(480 + Math.random() * 300, 0.055, 'square', 0.025);
    else if (kind === 'start') [392, 523, 659].forEach((f, k) => tone(f, 0.1, 'square', 0.04, k * 0.07));
    else if (kind === 'burst') {
      tone(140, 0.3, 'sawtooth', 0.06, 0, 45);
      noise(0.28, 0.06, 500 + (i || 0) * 180);
      [523, 659, 784].forEach((f, k) => tone(f, 0.12, 'square', 0.035, 0.05 + k * 0.05));
    } else if (kind === 'hatch') {
      noise(0.5, 0.09, 300);
      tone(90, 0.55, 'sawtooth', 0.08, 0, 35);
      [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, 0.16, 'square', 0.045, 0.15 + k * 0.09));
    } else if (kind === 'fanfare') {
      [784, 988, 1175, 1568].forEach((f, k) => tone(f, 0.14, 'triangle', 0.05, k * 0.08));
    }
  }

  /* ============================================================
     关卡流程
     ============================================================ */
  function onHatchStage() {
    return state.screen === 'report' || state.screen === 'charge' || state.screen === 'hatch';
  }
  function syncEggX() {
    cx = onHatchStage() ? Math.round(W * HATCH_EGG_X) : Math.floor(W / 2);
  }
  function setEggStage(completed) {
    const e = state.egg;
    e.stage = completed;
    const table = onHatchStage() ? HATCH_SCALES : SCALES;
    e.targetScale = table[Math.min(completed, table.length - 1)];
    e.accent = completed === 0 ? member().persona.colors[1] : ACCENTS[completed - 1];
    e.accentHex = hex(e.accent);
  }

  function showOnly(id) {
    for (const k of ['introOv', 'reportOv', 'resultOv']) $(k).classList.toggle('hidden', k !== id);
    viewport.classList.toggle('show-report', id === 'reportOv');
    viewport.classList.toggle('show-result', id === 'resultOv');
  }

  function showMember() {
    const m = member();
    $('memberName').textContent = m.name;
    $('memberMeta').textContent = `#${m.rank}/${m.members} · ${m.commits} 次提交 · ${m.activeDays} 天出勤`;
  }

  function goIntro() {
    state.screen = 'intro';
    resetAll();
    syncEggX();
    showOnly('introOv');
    showMember();
  }

  function resetAll() {
    state.effects = [];
    state.delayed = [];
    state.rings = [];
    state.flash = 0; state.shake = 0;
    state.charging = false;
    state.energy = 0; state.stage = 0; state.tapCount = 0;
    state.streamTick = 0; state.injected = 0;
    Object.assign(state.egg, { visible: true, angle: 0, angleV: 0, scale: 1, targetScale: 1, stage: 0, crackFlash: 0 });
    setEggStage(0);
    stopPetCard();
    clearResultFx();
    if (revealObs) { revealObs.disconnect(); revealObs = null; }
    hatchBars = [];
    const secH = $('secHatch'); if (secH) secH.classList.remove('hatching');
    const hz = $('hatchZone'); if (hz) hz.classList.remove('holding');
    const eb = $('eBars'); if (eb) eb.innerHTML = '';
    const et = $('eTotal'); if (et) et.style.width = '0%';
    const eh = $('eggHold'); if (eh) eh.textContent = '长按蛋注入';
    $('hatchHint').textContent = '0 / 10 条数据已注入';
    canvas.style.transform = 'none';
    $('flash').style.opacity = '0';
  }

  function startRun() {
    resetAll();
    showReport();
  }

  /* ---------- 年度数据长卷 ---------- */
  function showReport() {
    state.screen = 'report';
    syncEggX();
    const m = member();
    const f = m.fun;

    /* 01 年度数字瓷砖 */
    const top = m.topRepos[0] || null;
    const tiles = [
      { num: m.commits, unit: '次', label: '代码提交', note: `平均每个活跃日 ${f.avgPerDay} 次`, cls: 'c-orange' },
      { num: m.activeDays, unit: '天', label: '活跃出勤', note: `出勤率 ${f.activePct}% · ${String(m.firstDay).slice(5)} → ${String(m.lastDay).slice(5)}`, cls: 'c-lime' },
      { num: m.counts.fix, unit: '次', label: '修复 Bug', note: `外加 ${m.counts.refactor} 次重构`, cls: 'c-violet' },
      { num: m.counts.feat, unit: '次', label: '新功能', note: `文档 ${m.counts.docs} · 测试 ${m.counts.test}`, cls: 'c-sun' },
      { num: m.merges, unit: '次', label: '合并提交', note: '把大家的分支收拢回家', cls: 'c-sky' },
      { num: m.quality.value, unit: shortUnit(m.quality), label: m.quality.label, note: m.quality.source + (m.quality.sourceEnd ? ' · 截至 ' + m.quality.sourceEnd : ''), cls: 'c-pink' },
      { num: m.repoCount, unit: '个', label: '探索仓库', note: top ? `主战场 ${top.name}` : '—', cls: 'c-mint' },
      { num: f.coffee, unit: '杯', label: '灵感咖啡·估算', note: '按每 6.5 次提交一杯折算', cls: 'c-forest' },
      { num: f.linesAdded, unit: '行', label: '写下的代码·估算', note: `删除 ${fmt(f.linesDeleted)} 行 · 净增 ${fmt(f.linesAdded - f.linesDeleted)} 行`, cls: 'c-blue', wide: true },
      { num: f.nightPct, unit: '%', label: '深夜作战占比·估算', note: '夜越深，灵感越亮', cls: 'c-orange', wide: true },
    ];
    $('rTiles').innerHTML = tiles.map((t, i) =>
      `<div class="tile ${t.cls}${t.wide ? ' wide' : ''}" style="--d:${(i * 0.05).toFixed(2)}s">
        <b><span data-count="${t.num}">${fmt(t.num)}</span><small>${esc(t.unit)}</small></b>
        <span>${esc(t.label)}</span>
        <em>${esc(t.note)}</em>
      </div>`).join('');

    const beaten = $('rBeaten');
    beaten.dataset.count = String(f.pctBeaten);
    beaten.textContent = '0';
    $('rShare').textContent = `全年贡献团队 ${f.teamShare}% 的提交（${fmt(m.commits)} / ${fmt(f.teamCommits)} 次）`;

    /* 02 主战场 */
    if (top) {
      const share = Math.round((top.commits / Math.max(1, m.commits)) * 100);
      $('rRepoHero').innerHTML =
        `<div class="repo-hero">
          <div class="disc">#1</div>
          <div class="rh-main"><b>${esc(top.name).replace(/-/g, '-<wbr>')}</b><span>主力教室 · 全年 ${share}% 的提交发生在这里</span></div>
          <div class="rh-num">${fmt(top.commits)}<small>次提交</small></div>
        </div>`;
      const rest = m.topRepos.slice(1);
      $('rRepoBars').innerHTML = rest.map((r, i) =>
        `<div class="barrow" style="--d:${(i * 0.12).toFixed(2)}s">
          <span class="lab">${esc(r.name)}</span>
          <div class="track"><i class="fill" style="--w:${Math.max(8, Math.round((r.commits / Math.max(1, top.commits)) * 100))}%"></i></div>
          <span class="val">${fmt(r.commits)}</span>
        </div>`).join('');
    } else {
      $('rRepoHero').innerHTML = '';
      $('rRepoBars').innerHTML = '';
    }
    $('rRepoFoot').textContent = `全年足迹遍布 ${m.repoCount} 个仓库 · 从 ${m.firstDay || '—'} 到 ${m.lastDay || '—'}`;

    /* 03 活跃节奏 */
    const monthly = m.monthly && m.monthly.length === 12 ? m.monthly : Array(12).fill(0);
    const maxM = Math.max(1, ...monthly);
    $('rMonths').innerHTML = monthly.map((v, i) => {
      const h = Math.max(3, Math.round((v / maxM) * 100));
      const best = m.bestMonth && m.bestMonth.month === i + 1;
      return `<div class="month-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(i * 0.045).toFixed(2)}s"><i></i><span>${i + 1}</span></div>`;
    }).join('');
    if (m.bestMonth) {
      $('rBestMonth').textContent = `${m.bestMonth.month} 月`;
      $('rBestMonthSub').textContent = `${fmt(m.bestMonth.commits)} 次提交 · 全年巅峰月`;
    } else {
      $('rBestMonth').textContent = '—';
      $('rBestMonthSub').textContent = '全年平稳输出';
    }
    if (m.bestDay) {
      $('rBestDay').textContent = String(m.bestDay.date).slice(5);
      $('rBestDaySub').textContent = `周${m.bestDay.weekday} · 单日 ${m.bestDay.commits} 次提交`;
    } else {
      $('rBestDay').textContent = '—';
      $('rBestDaySub').textContent = '暂无记录';
    }
    $('rStreak').textContent = `${m.streak || 0} 天`;
    $('rWeekday').textContent = m.bestWeekday || '—';
    const wdIdx = WK.indexOf(m.bestWeekday);
    $('rWeekdaySub').textContent = wdIdx >= 0 ? `这一天你提交了 ${fmt(m.weekdays[wdIdx])} 次` : '一周里你的主场';

    const order = [1, 2, 3, 4, 5, 6, 0];
    const maxW = Math.max(1, ...m.weekdays);
    $('rWeek').innerHTML = order.map((idx, k) => {
      const v = m.weekdays[idx] || 0;
      const h = Math.max(4, Math.round((v / maxW) * 100));
      const lab = ['一', '二', '三', '四', '五', '六', '日'][k];
      const best = WK[idx] === m.bestWeekday;
      return `<div class="week-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(k * 0.05).toFixed(2)}s"><i></i><span>${lab}</span></div>`;
    }).join('');

    /* 04 年度人格 */
    $('rPetName2').textContent = m.pet.name;
    $('rPersonaName2').textContent = m.persona.name;
    $('rTagline2').textContent = m.persona.tagline;
    $('rPetDesc').textContent = m.pet.desc;
    const traitColors = ['#6C4BFF', '#E2653A', '#0F3B2D', '#FF7AB8'];
    $('rTraits').innerHTML = m.persona.traits.map((t, i) => {
      const pct = Math.round(clamp(t.value, 0, 1) * 100);
      return `<div class="trait" style="--d:${(i * 0.1).toFixed(2)}s">
        <span class="tl">${esc(t.label)}</span>
        <div class="tt"><i class="tf" style="--w:${Math.max(6, pct)}%;background:${traitColors[i % 4]}"></i></div>
        <span class="tv">${pct}%</span>
      </div>`;
    }).join('');
    $('rPersonaDesc').textContent = m.persona.desc;

    /* 05 孵化时刻：能量条 */
    const list = getEnergyBars();
    $('eBars').innerHTML = list.map((b, i) =>
      `<div class="ebar" style="--acc:${b.accent};--d:${(i * 0.04).toFixed(2)}s">
        <div class="eb-top"><span class="eb-lab">${esc(b.label)}</span><span class="eb-val">${fmt(b.value)}<small>${esc(b.unit)}</small></span></div>
        <div class="eb-track"><i class="eb-fill"></i></div>
      </div>`).join('');
    hatchBars = Array.from($('eBars').children).map((el, i) => ({
      el, fill: el.querySelector('.eb-fill'), label: list[i].label, accent: list[i].accent, fx: list[i].fx, ttl: list[i].ttl,
    }));
    state.energy = 0; state.injected = 0; state.streamTick = 0; state.charging = false;
    $('eTotal').style.width = '0%';
    $('hatchHint').textContent = `0 / ${list.length} 条数据已注入`;
    $('eggHold').textContent = '长按蛋注入';
    $('secHatch').classList.remove('hatching');
    $('hatchZone').classList.remove('holding');

    setEggStage(0);
    showOnly('reportOv');
    setupReveal('reportScroll', []);
    sfx('start');
  }

  /* ---------- 孵化时刻：能量条注入 ---------- */
  function updateBars() {
    const n = hatchBars.length;
    if (!n) return;
    const p = state.energy * n;
    const done = Math.min(n, Math.floor(p + 1e-6));
    while (state.injected < done) {
      completeBar(state.injected);
      state.injected++;
    }
    for (let i = 0; i < n; i++) {
      const b = hatchBars[i];
      if (i < state.injected) {
        b.el.classList.remove('active');
        b.el.classList.add('done');
        continue;
      }
      b.el.classList.remove('done');
      const k = clamp(p - i, 0, 1);
      b.fill.style.width = Math.round(k * 100) + '%';
      b.el.classList.toggle('active', i === state.injected && state.charging && k > 0 && k < 1);
    }
    $('eTotal').style.width = Math.round(state.energy * 100) + '%';
    $('hatchHint').textContent = `${state.injected} / ${n} 条数据已注入`;
  }

  function completeBar(i) {
    const b = hatchBars[i];
    if (!b) return;
    b.el.classList.add('done');
    b.el.classList.remove('active');
    const pt = barPoint(b.el);
    const ey = eggCenterY();
    spawnStream(pt.x, pt.y, cx, ey, hex(b.accent), true);
    state.egg.angleV += (Math.random() < 0.5 ? -1 : 1) * (1.2 + i * 0.08);
    state.egg.crackFlash = 1;
    later(0.14, () => {
      spawnFx(b.fx, { x: cx, y: Math.round(ey + 4), seed: seed() }, 'front', b.ttl);
      state.rings.push({ x: cx, y: groundY - 10, age: 0, max: 0.46, from: 8, to: 30 + i * 3, color: hex(b.accent) });
      state.shake = Math.max(state.shake, 0.45 + i * 0.05);
      state.flash = Math.max(state.flash, 0.14);
      sfx('tap');
    });
    const stage = Math.min(5, Math.floor((i + 1) / 2));
    if (stage > state.egg.stage) {
      setEggStage(stage);
      state.rings.push({ x: cx, y: groundY - 10, age: 0, max: 0.55, from: 10, to: 44, color: hex(ACCENTS[stage - 1]) });
      state.shake = Math.max(state.shake, 0.7);
      state.flash = Math.max(state.flash, 0.28);
      sfx('burst', stage - 1);
    }
  }

  function emitStream() {
    if (!hatchBars.length) return;
    const i = Math.min(hatchBars.length - 1, state.injected);
    const b = hatchBars[i];
    const pt = barPoint(b.el);
    const ey = eggCenterY();
    spawnStream(pt.x, pt.y, cx + (Math.random() * 6 - 3), ey + (Math.random() * 4 - 2), hex(b.accent), false);
    state.egg.angleV += (Math.random() < 0.5 ? -1 : 1) * 0.25;
    state.egg.crackFlash = Math.max(state.egg.crackFlash, 0.3);
    state.rings.push({ x: cx, y: groundY - 10, age: 0, max: 0.28, from: 8, to: 20, color: hex(b.accent) });
    state.shake = Math.max(state.shake, 0.12);
  }

  function beginCharge() {
    if (state.screen !== 'report' && state.screen !== 'charge') return;
    if (state.energy >= 1 || !hatchBars.length) return;
    state.screen = 'charge';
    state.charging = true;
    state.streamTick = 0;
    $('hatchZone').classList.add('holding');
    $('eggHold').textContent = '正在注入能量…';
  }
  function stopCharge() {
    if (state.screen === 'charge') state.charging = false;
    $('hatchZone').classList.remove('holding');
    if (state.screen === 'charge' || state.screen === 'report') {
      $('eggHold').textContent = state.energy > 0 ? '继续长按蛋' : '长按蛋注入';
    }
  }
  function finishCharge() {
    if (state.screen !== 'charge') return;
    state.energy = 1;
    state.charging = false;
    $('hatchZone').classList.remove('holding');
    updateBars();
    $('secHatch').classList.add('hatching');
    startHatch();
  }

  function fmt(v) {
    if (typeof v !== 'number') return String(v);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function startHatch() {
    state.screen = 'hatch';
    state.charging = false;
    state.egg.visible = false;
    state.shake = 1.5;
    state.flash = 0.9;
    sfx('hatch');
    // 停掉残留的循环特效（缓慢淡出）
    for (const e of state.effects) if (e.ttl === Infinity) e.fx.stop();

    spawnFx(FX.eggHatch, { x: cx, y: groundY + 2, seed: 31 });

    later(0.35, () => spawnFx(FX.confetti, { x: Math.round(W / 2), y: groundY + 3, seed: 11 }));
    later(0.55, () => spawnFx(FX.fireworkBurst, { x: Math.round(W * 0.24), y: Math.round(groundY * 0.42), seed: 9 }));
    later(0.85, () => spawnFx(FX.fireworkBurst, { x: Math.round(W * 0.76), y: Math.round(groundY * 0.34), seed: 21 }));
    later(1.15, () => spawnFx(FX.fireworkBurst, { x: Math.round(W * 0.5), y: Math.round(groundY * 0.24), seed: 33 }));
    later(1.05, () => spawnFx(FX.fireworkRocket, { x: cx, y: groundY + 2, seed: 41 }));

    later(1.25, () => {
      const m = member();
      const kind = m.pet.kind;
      // 破壳瞬间：宠物先在夕阳场景里现身，随后切到明亮结算页
      const centerY = Math.round(groundY * 0.55);
      const y = centerY - (PET_CENTER[kind] || 0);
      const petFx = spawnFx(FX[kind], { x: cx, y, seed: seed() }, 'front', Infinity);
      petFx.ttl = Infinity;
    });
    later(1.7, showResult);
  }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const WK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  let revealObs = null;
  function setupReveal(rootId, alwaysIn) {
    if (revealObs) { revealObs.disconnect(); revealObs = null; }
    const root = $(rootId);
    root.scrollTop = 0;
    const secs = Array.from(root.querySelectorAll('.rsec'));
    secs.forEach(s => s.classList.remove('in'));
    for (const id of alwaysIn || []) { const el = $(id); if (el) el.classList.add('in'); }
    revealObs = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const sec = en.target;
        sec.classList.add('in');
        runCounters(sec);
        if (sec.id === 'secQuote') resultBurst('quote');
        revealObs.unobserve(sec);
      }
    }, { root, threshold: 0.2 });
    for (const s of secs) if (!(alwaysIn || []).includes(s.id)) revealObs.observe(s);
  }
  function runCounters(root) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const raw = el.dataset.count;
      if (raw === '' || raw == null) return;
      const to = Number(raw);
      if (!isFinite(to)) return;
      const dur = 950, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(to * e));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function shortUnit(q) {
    if (/测试用例/.test(q.unit)) return '条用例';
    if (/服务上线/.test(q.unit)) return '次上线';
    if (/上线确认/.test(q.unit)) return '次验收';
    return '次';
  }

  function showResult() {
    state.screen = 'result';
    const m = member();
    const f = m.fun;

    /* 顶部身份 */
    $('rWho').textContent = '@' + m.id;
    $('rPetName').textContent = m.pet.name;
    $('rPersonaName').textContent = m.persona.name;
    $('rTagline').textContent = m.persona.tagline;
    $('rPetSticker').textContent = '#' + m.rank;
    $('rRankBig').textContent = '#' + m.rank;
    $('rRankSub').textContent = `${m.members} 人团队里，击败了 ${f.pctBeaten}% 的队友`;

    /* 滚动字条 */
    const segs = [
      `<b>${fmt(m.commits)}</b> 次提交`,
      `<b>${m.activeDays}</b> 天出勤`,
      `<b>${fmt(f.linesAdded)}</b> 行代码`,
      m.persona.name,
      `团队 <b>#${m.rank}</b>`,
      m.quality.label,
      '2026 年度宠物报告',
    ];
    const tick = segs.join(' ★ ') + ' ★ ';
    $('rTicker').innerHTML = `<span>${tick}</span><span>${tick}</span>`;

    /* 寄语 */
    $('rQuote').textContent = m.quote;
    $('rSign').textContent = `—— 2026 年的 ${m.name}`;
    $('rDataEnd').textContent = `数据截至 ${DATA.dataEnd}`;

    showOnly('resultOv');
    setupReveal('resultScroll', ['secHero']);
    startPetCard();
    resultBurst('hero');
    sfx('fanfare');
  }

  /* ============================================================
     交互
     ============================================================ */
  $('startBtn').addEventListener('click', function () { ensureAudio(); this.blur(); startRun(); });
  $('prevMember').addEventListener('click', function () { ensureAudio(); this.blur(); memberIdx = (memberIdx - 1 + DATA.members.length) % DATA.members.length; showMember(); });
  $('nextMember').addEventListener('click', function () { ensureAudio(); this.blur(); memberIdx = (memberIdx + 1) % DATA.members.length; showMember(); });
  $('replayBtn').addEventListener('click', function () { ensureAudio(); this.blur(); startRun(); });
  $('switchBtn').addEventListener('click', function () { ensureAudio(); this.blur(); goIntro(); });
  $('muteBtn').addEventListener('click', function () {
    this.blur();
    state.muted = !state.muted;
    this.classList.toggle('off', state.muted);
    this.textContent = state.muted ? '×' : '♪';
  });

  $('hatchZone').addEventListener('pointerdown', function (e) {
    e.preventDefault();
    ensureAudio();
    beginCharge();
  });
  window.addEventListener('pointerup', stopCharge);
  window.addEventListener('pointercancel', stopCharge);
  window.addEventListener('pointerleave', stopCharge);
  viewport.addEventListener('contextmenu', e => e.preventDefault());

  window.addEventListener('keydown', function (e) {
    if (e.target && e.target.tagName === 'BUTTON') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      ensureAudio();
      if (state.screen === 'intro') startRun();
      else if (state.screen === 'report' || state.screen === 'charge') beginCharge();
    } else if (e.code === 'Enter' && !e.repeat) {
      if (state.screen === 'intro') { ensureAudio(); startRun(); }
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space') stopCharge();
  });

  /* ============================================================
     渲染循环
     ============================================================ */
  function resize() {
    const r = viewport.getBoundingClientRect();
    const cscale = Math.max(1, r.width / 130);
    W = 130;
    H = Math.max(220, Math.round(r.height / cscale));
    groundY = Math.round(H * 0.74);
    syncEggX();
    canvas.width = W; canvas.height = H;
    canvas.style.width = '100%'; canvas.style.height = '100%';
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    frame = createFrame(W, H);
    imgData = ctx.createImageData(W, H);
    bgBuf = sunsetBackdrop(W, H, groundY);
    resizeFxOverlay();
  }

  function render() {
    if (state.screen === 'intro') {
      renderIntroEgg();
    } else {
      clearFrame(frame);
      for (const e of state.effects) if (e.layer === 'back') e.fx.draw(frame);
      drawEggInto(frame, cx, groundY);
      drawRings();
      for (const e of state.effects) if (e.layer !== 'back') e.fx.draw(frame);
      composite(frame, imgData.data, bgBuf);
      ctx.putImageData(imgData, 0, 0);
    }
    if (state.screen === 'result') renderPetCard();
    renderResultFx();
  }

  function updateEgg(dt) {
    const e = state.egg;
    e.angleV += (-e.angle * 70 - e.angleV * 7) * dt;
    e.angle += e.angleV * dt;
    e.scale += (e.targetScale - e.scale) * Math.min(1, dt * 6);
    if (e.crackFlash > 0) e.crackFlash = Math.max(0, e.crackFlash - dt * 1.5);
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    step(dt);
    render();
    requestAnimationFrame(loop);
  }

  function step(dt) {
    state.t += dt;
    updateDelayed();
    updateEffects(dt);
    updateEgg(dt);
    if (petCardState.active && petCardState.fx) petCardState.fx.update(dt);
    if (resultFx.length) stepResultFx(dt);

    for (let i = state.rings.length - 1; i >= 0; i--) {
      state.rings[i].age += dt;
      if (state.rings[i].age >= state.rings[i].max) state.rings.splice(i, 1);
    }

    if (state.screen === 'charge' && state.charging) {
      state.energy = Math.min(1, state.energy + dt / state.chargeTime);
      state.streamTick -= dt;
      if (state.streamTick <= 0) {
        state.streamTick += 0.18;
        emitStream();
      }
      updateBars();
      if (state.energy >= 1) finishCharge();
    }

    // 画面闪白
    if (state.flash > 0) {
      state.flash = Math.max(0, state.flash - dt * 2.6);
      $('flash').style.opacity = state.flash > 0.01 ? String(Math.min(1, state.flash)) : '0';
    }
    // 屏幕震动
    if (state.shake > 0.02) {
      const k = state.shake * 7;
      const dx = (Math.random() * 2 - 1) * k, dy = (Math.random() * 2 - 1) * k;
      canvas.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`;
      state.shake = Math.max(0, state.shake - dt * 2.2);
    } else if (canvas.style.transform !== 'none') {
      canvas.style.transform = 'none';
      state.shake = 0;
    }
  }

  /* ============================================================
     启动
     ============================================================ */
  if (DEBUG) {
    $('picker').classList.remove('hidden');
    $('switchBtn').classList.remove('hidden');
  }
  $('introYear').textContent = DATA.year;
  resize();
  goIntro();
  requestAnimationFrame(loop);
  window.addEventListener('resize', function () {
    resize();
  });
})();
