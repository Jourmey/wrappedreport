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
  // 报告数据：默认取静态 data.js（window.PET_DATA），启动时会优先尝试从 Mongo 接口 /report 拉取覆盖
  let DATA = window.PET_DATA;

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
  // 名单内成员（?m=<memberId>）→ 个人版；无 ?m= 或不在 55 人名单 → 访客团队版
  let memberIdx = DATA && DATA.members ? DATA.members.findIndex(m => m.id === params.get('m')) : -1;
  let visitorMode = memberIdx < 0;
  if (memberIdx < 0) memberIdx = 0;
  const member = () => DATA.members[memberIdx];

  /* ---------- 团队聚合（访客团队版）：从 55 位成员数据实时汇总 ---------- */
  let teamCache = null;
  function teamStats() {
    if (teamCache) return teamCache;
    const ms = DATA.members || [];
    const t = DATA.team || {};
    const calTeam = (DATA.calendar && DATA.calendar.team) || {};
    const w = DATA.weilaiyun || {};
    const sum = fn => ms.reduce((a, m) => a + (Number(fn(m)) || 0), 0);
    const counts = {};
    for (const k of ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'other']) {
      counts[k] = sum(m => m.counts && m.counts[k]);
    }
    const monthly = Array(12).fill(0), weekdays = Array(7).fill(0);
    for (const m of ms) {
      if (Array.isArray(m.monthly)) m.monthly.forEach((v, i) => { monthly[i] += v || 0; });
      if (Array.isArray(m.weekdays)) m.weekdays.forEach((v, i) => { weekdays[i] += v || 0; });
    }
    const repoMap = new Map();
    for (const m of ms) {
      for (const r of (m.topRepos || [])) {
        const cur = repoMap.get(r.name) || { name: r.name, commits: 0, members: 0 };
        cur.commits += r.commits || 0;
        cur.members += 1;
        repoMap.set(r.name, cur);
      }
    }
    const topRepos = Array.from(repoMap.values()).sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name));
    const contribMap = {}, commitMap = {};
    for (const m of ms) {
      const c = m.calendar || {};
      for (const k in (c.contributions || {})) contribMap[k] = (contribMap[k] || 0) + c.contributions[k];
      for (const k in (c.commits || {})) commitMap[k] = (commitMap[k] || 0) + c.commits[k];
    }
    const mapStats = (map) => {
      const keys = Object.keys(map).filter(k => map[k] > 0).sort();
      let total = 0, streak = 0, cur = 0, prev = null, bestDay = null;
      for (const k of keys) {
        const v = map[k];
        total += v;
        if (!bestDay || v > bestDay.value) bestDay = { date: k, value: v };
        const ts = Date.parse(k + 'T00:00:00Z');
        if (prev != null && ts - prev === 86400000) cur++; else cur = 1;
        prev = ts;
        if (cur > streak) streak = cur;
      }
      return { total, days: keys.length, streak, bestDay };
    };
    const calStats = { contributions: mapStats(contribMap), commits: mapStats(commitMap) };
    if (calTeam.contributions) calStats.contributions.total = calTeam.contributions;
    if (calTeam.commits) calStats.commits.total = calTeam.commits;
    let bestMonth = null;
    monthly.forEach((v, i) => { if (!bestMonth || v > bestMonth.commits) bestMonth = { month: i + 1, commits: v }; });
    let bestWdIdx = 0;
    weekdays.forEach((v, i) => { if (v > weekdays[bestWdIdx]) bestWdIdx = i; });
    const bd = calStats.commits.bestDay;
    const bdWeekday = bd ? WK[new Date(Date.parse(bd.date + 'T00:00:00Z')).getUTCDay()].slice(1) : '';
    const traitMap = new Map();
    for (const m of ms) for (const tr of (m.persona && m.persona.traits) || []) {
      const cur = traitMap.get(tr.key) || { key: tr.key, label: tr.label, sum: 0, n: 0 };
      cur.sum += Number(tr.score) || 0; cur.n += 1;
      traitMap.set(tr.key, cur);
    }
    const traits = Array.from(traitMap.values()).map(x => ({
      key: x.key, label: x.label, score: Math.round((x.sum / Math.max(1, x.n)) * 10) / 10,
    }));
    const commits = t.commits || sum(m => m.commits);
    const linesAdded = sum(m => m.fun && m.fun.linesAdded);
    const linesDeleted = sum(m => m.fun && m.fun.linesDeleted);
    const nightPct = commits ? Math.round(sum(m => ((m.fun && m.fun.nightPct) || 0) * m.commits) / commits) : 0;
    teamCache = {
      members: ms.length,
      commits,
      merges: sum(m => m.merges),
      activeDays: t.activeDays || calStats.commits.days,
      repos: t.repos || 0,
      counts,
      linesAdded, linesDeleted, nightPct,
      monthly, weekdays, bestMonth,
      bestWeekday: WK[bestWdIdx],
      bestWeekdayCommits: weekdays[bestWdIdx],
      bestDay: bd ? { date: bd.date, weekday: bdWeekday, commits: bd.value } : null,
      streak: calStats.commits.streak,
      topRepos,
      calendar: { contributions: contribMap, commits: commitMap, stats: calStats },
      calendarTeam: calTeam,
      traits,
      kinds: new Set(ms.map(m => m.pet && m.pet.kind)).size,
      weilaiyun: w,
    };
    return teamCache;
  }

  /* ---------- 低数据成员：用团队年度数据补充画面 ---------- */
  const LOW_COMMIT_LIMIT = 30;
  function isLowData(m) {
    return !m || !m.commits || m.commits < LOW_COMMIT_LIMIT;
  }
  function contribStats(m) {
    const st = m && m.calendar && m.calendar.stats && m.calendar.stats.contributions;
    return st || { total: 0, days: 0, streak: 0, bestDay: null };
  }
  function teamContribTotal(ts) {
    const t = ts || teamStats();
    return (t.calendarTeam && t.calendarTeam.contributions) ||
      (t.calendar && t.calendar.stats && t.calendar.stats.contributions.total) || 0;
  }
  function personaFor(m) {
    if (!isLowData(m)) {
      return { name: m.persona.name, tagline: m.persona.tagline, desc: m.persona.desc, traits: m.persona.traits || [], fallback: false };
    }
    const ts = teamStats();
    const topDim = ts.traits.slice().sort((a, b) => b.score - a.score)[0];
    const bm = m.baihu;
    if (bm && bm.active) {
      const bits = [];
      if (bm.testcases) bits.push(`编写 ${fmt(bm.testcases)} 条测试用例`);
      if (bm.smokeExecutions) bits.push(`执行 ${fmt(bm.smokeExecutions)} 次冒烟`);
      if (bm.releaseAsTester) bits.push(`完成 ${fmt(bm.releaseAsTester)} 次上线验收`);
      if (bm.bugs) bits.push(`提交 ${fmt(bm.bugs)} 个 Bug`);
      if (bm.releaseAsDev) bits.push(`守护 ${fmt(bm.releaseAsDev)} 次服务上线`);
      if (bm.publishCount) bits.push(`发布 ${fmt(bm.publishCount)} 次上线`);
      if (bm.prdCreated) bits.push(`录入 ${fmt(bm.prdCreated)} 份需求`);
      return {
        name: '质量守护者',
        tagline: '把每一次上线，都稳稳接住。',
        desc: `今年你的代码提交不多，但主战场在质量数据平台：${bits.join('、') || `留下 ${fmt(bm.activityTotal)} 条质量记录`}。代码背后，是你在替每一次上线把好最后一关。`,
        traits: ts.traits,
        fallback: true,
      };
    }
    return {
      name: '团队同行者',
      tagline: '一个人走得快，一群人走得远。',
      desc: `今年你的个人提交记录不多，但你和 ${ts.members} 位伙伴一起，在 ${fmt(ts.repos)} 个仓库里写下了 ${fmt(ts.commits)} 次提交。${topDim ? `团队五维里最突出的是「${topDim.label}」（${topDim.score.toFixed(1)} 分）。` : ''}一个人走得快，一群人走得远。`,
      traits: ts.traits,
      fallback: true,
    };
  }
  function calendarSource() {
    const m = member();
    if (visitorMode) return { calendar: teamStats().calendar };
    if (isLowData(m)) return { calendar: teamStats().calendar, teamFallback: true };
    return m;
  }
  function setSecTitle(secId, html) {
    const el = $(secId) && $(secId).querySelector('.sec-title');
    if (el) el.innerHTML = html;
  }

  /* ---------- 常量 ---------- */
  const ACCENTS = ['#7ee787', '#ffd23f', '#b18cff', '#5ce1ff', '#ff6a3d'];
  const SCALES = [1, 1.07, 1.14, 1.21, 1.28, 1.36];
  // 孵化页（方案 A）：蛋作为舞台主角放大并偏左
  const HATCH_SCALES = [1.3, 1.39, 1.48, 1.58, 1.7, 1.84];
  const HATCH_EGG_X = 0.3;
  // 各宠物视觉中心相对落点的纵向偏移（pixelfx critter 实测像素范围）
  const PET_CENTER = {
    slime: -24, frog: -22, butterfly: 2, wisp: -39, jellyfish: 19,
    bat: 3, bird: -1, eyeball: -40, fishSchool: -8, flyingSkull: -42, ghost: -31, snake: -7,
    mushroom: -18, spider: -11, crab: -17, turtle: -11, penguin: -20, fox: -23,
    octopus: 8, pufferfish: 8, anglerfish: 12, axolotl: 13, manta: 15, seal: 14, whale: 13,
    owl: -7, chameleon: -1, bee: 4, rabbit: -8, dragon: 2, panda: 1, hedgehog: -3,
    snail: 5, ladybug: -4, cactus: -5, robot: -1, ember: -7, frost: 3, star: -5,
  };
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
  /* 宠物角色配色：把 pet.fx（palette 及各类副色 ramp）透传给 pixelfx */
  const PET_FX_KEYS = ['palette', 'spots', 'belly', 'glow', 'stripe', 'breast', 'eyes', 'flesh', 'iris', 'bone', 'stem', 'accent', 'skin', 'beak'];
  function petFxOpts(pet) {
    const o = {};
    if (pet && pet.fx) {
      for (const k of PET_FX_KEYS) if (pet.fx[k]) o[k] = pet.fx[k];
    }
    return o;
  }
  function startPetCard() {
    initPetCard();
    stopPetCard();
    if (visitorMode) {
      petCardState.active = true;
      petCardState.fx = null;
      return;
    }
    const pet = member().pet;
    const kind = pet.kind;
    petCardState.fx = createFx(FX[kind], Object.assign(
      { x: 48, y: 62 - (PET_CENTER[kind] || 0), seed: seed() }, petFxOpts(pet)));
    petCardState.active = true;
  }
  function stopPetCard() {
    petCardState.active = false;
    if (petCardState.fx) { try { petCardState.fx.stop(); } catch (e) { /* noop */ } petCardState.fx = null; }
  }
  function renderPetCard() {
    if (!petCardState.active) return;
    if (!petCardState.fx) {
      if (!visitorMode) return;
      // 访客团队版：宠物卡展示年度宠物蛋（与封面同款）
      clearFrame(petCardFrame);
      drawEggInto(petCardFrame, 48, 114, 3.0, true);
      composite(petCardFrame, petCardImg.data, petCardBg);
      petCardCtx.putImageData(petCardImg, 0, 0);
      return;
    }
    clearFrame(petCardFrame);
    petCardState.fx.draw(petCardFrame);
    composite(petCardFrame, petCardImg.data, petCardBg);
    petCardCtx.putImageData(petCardImg, 0, 0);
  }

  /* ---------- 年度合影：你 + 3 位关联队友（五维相近 / 业务搭子）同框 ---------- */
  // 合影卡只有 96×128，小体型宠物显得太小：按种类实测包围盒放大并水平居中。
  // 值为 [缩放倍数, 源中心 x, 源中心 y]（中心映射到 (48, 源中心 y)），
  // 大体型（flyingSkull / jellyfish / butterfly / bat / snake）已占满卡面，保持 1 倍。
  const PHOTO_PET_VIEW = {
    ghost: [2, 48, 67], penguin: [2, 48, 63], mushroom: [2, 48, 62.5],
    bird: [1.8, 38.5, 64.5], eyeball: [1.7, 48, 62.5],
    spider: [1.7, 46.5, 63], turtle: [1.6, 51, 62],
    crab: [1.35, 48, 60], fox: [1.22, 46.5, 51],
    frog: [1.5, 43, 63], wisp: [1.45, 48, 52],
    slime: [1.2, 47.5, 62.5], fishSchool: [1.1, 41, 63.5],
    hedgehog: [1.65, 47, 62], panda: [1.6, 48, 62], robot: [1.6, 47.5, 62],
    chameleon: [1.5, 47.5, 62], rabbit: [1.5, 48.5, 62], snail: [1.5, 50.5, 62],
    ladybug: [1.5, 47.5, 62], cactus: [1.5, 47.5, 62], ember: [1.5, 48, 62],
    bee: [1.35, 47.5, 62], dragon: [1.45, 47.5, 62],
    owl: [1.35, 47.5, 62], star: [1.35, 51, 62], frost: [1.3, 49, 62],
    seal: [1.3, 42, 62], manta: [1.25, 44, 62], whale: [1.2, 44, 62],
    pufferfish: [1.1, 45.5, 62], axolotl: [1.15, 44, 62], anglerfish: [1.1, 42.5, 62],
  };
  function photoPetView(kind) {
    const v = PHOTO_PET_VIEW[kind];
    if (!v) return { zoom: 1, cx: 48, cy: 62, tx: 48, follow: false };
    return { zoom: v[0], cx: v[1], cy: v[2], tx: 48, follow: kind === 'wisp' };
  }
  // wisp 沿 8 字轨迹游走（±34px），固定中心放大会在两端裁掉：跟随它的瞬时头部位置放大。
  // 轨迹参数与 vendor/pixelfx/src/fx/critters/wisp.js 的 at() / shift() 一致（hover=36，落点 y=101）。
  const WISP_LOOP = 3.2;
  function wispPhotoCenter(t, seed) {
    const u = ((t + (seed - 1) * 0.618 * WISP_LOOP) % WISP_LOOP + WISP_LOOP) % WISP_LOOP;
    const a = (u / WISP_LOOP) * Math.PI * 2;
    return { cx: 48 + 34 * Math.sin(a), cy: 65 - 10 * Math.sin(2 * a) };
  }
  // 最近邻放大：把 src 的像素画按 view 映射进 dst（color / light 两个缓冲一起搬）
  function scalePetFrame(src, dst, view) {
    const W = 96, H = 128, z = view.zoom, cx = view.cx, cy = view.cy, tx = view.tx;
    const C = src.color, L = src.light, DC = dst.color, DL = dst.light;
    DC.fill(0); DL.fill(0);
    for (let y = 0; y < H; y++) {
      const sy = Math.floor(cy + (y + 0.5 - cy) / z);
      if (sy < 0 || sy >= H) continue;
      for (let x = 0; x < W; x++) {
        const sx = Math.floor(cx + (x + 0.5 - tx) / z);
        if (sx < 0 || sx >= W) continue;
        const si = sy * W + sx, di = y * W + x;
        DC[di] = C[si]; DL[di] = L[si];
      }
    }
  }
  let photoBg = null;
  const photoState = { items: [], active: false };
  function stopPhoto() {
    photoState.active = false;
    for (const it of photoState.items) if (it.fx) { try { it.fx.stop(); } catch (e) { /* noop */ } }
    photoState.items = [];
  }
  function mateTag(mt) {
    if (mt.type === 'self') return '你';
    if (mt.type === 'similar') return `相似 ${mt.pct}%`;
    return '业务搭子';
  }
  function photoClaimSig(list, claimedSet) {
    return list.map(mt => claimedSet.has(mt.id) ? '1' : '0').join('');
  }
  function buildPhoto() {
    stopPhoto();
    const strip = $('rPhotoStrip');
    const foot = $('rPhotoMates');
    if (!strip) return;
    if (!photoBg) photoBg = makeCardBackdrop(96, 128);
    const m = member();
    const idx = new Map(DATA.members.map(x => [x.id, x]));
    const list = [{ type: 'self', id: m.id }].concat((m.mates || []).slice(0, 3));
    // 还没领取 / 孵化宠物蛋的队友：合影卡里放一颗淡色像素蛋占位（与年度大合影一致）
    const claimedSet = new Set(effectiveClaims().map(c => c.memberId));
    photoState.sig = photoClaimSig(list, claimedSet);
    strip.innerHTML = '';
    const items = [];
    for (const mt of list) {
      const who = mt.id === m.id ? m : idx.get(mt.id);
      if (!who) continue;
      const claimed = claimedSet.has(mt.id);
      const el = document.createElement('div');
      el.className = 'ps-item' + (mt.type === 'self' ? ' me' : '') + (claimed ? '' : ' egg');
      const frameEl = document.createElement('div');
      frameEl.className = 'ps-frame';
      const cv = document.createElement('canvas');
      cv.width = 96; cv.height = 128;
      cv.setAttribute('aria-label', claimed ? `${who.name} · ${who.pet.name}` : `${who.name} · 待孵化`);
      frameEl.appendChild(cv);
      el.appendChild(frameEl);
      const whoEl = document.createElement('div');
      whoEl.className = 'ps-who';
      whoEl.textContent = who.name;
      el.appendChild(whoEl);
      const tagEl = document.createElement('div');
      tagEl.className = 'ps-tag';
      tagEl.textContent = mateTag(mt);
      el.appendChild(tagEl);
      strip.appendChild(el);
      items.push({ cv, who, claimed });
    }
    const eggSprite = makeGroupEggSprite();
    for (const it of items) {
      it.ctx = it.cv.getContext('2d');
      it.ctx.imageSmoothingEnabled = false;
      it.frame = createFrame(96, 128);
      it.img = it.ctx.createImageData(96, 128);
      if (!it.claimed) {
        composite(it.frame, it.img.data, photoBg);
        it.ctx.putImageData(it.img, 0, 0);
        it.ctx.drawImage(eggSprite, 0, 0);
        it.fx = null;
        continue;
      }
      const kind = it.who.pet.kind;
      it.seed = fnv(it.who.id);
      it.view = photoPetView(kind);
      it.scaled = it.view.zoom !== 1 ? createFrame(96, 128) : null;
      it.fx = createFx(FX[kind], Object.assign(
        { x: 48, y: 62 - (PET_CENTER[kind] || 0), seed: it.seed }, petFxOpts(it.who.pet)));
    }
    photoState.items = items;
    photoState.active = true;
    if (foot) {
      const rows = (m.mates || []).map(mt => {
        const who = idx.get(mt.id);
        if (!who) return '';
        const claimed = claimedSet.has(mt.id);
        const nameEl = claimed
          ? `<b>${esc(who.name)}</b>（${esc(who.pet.name)}）`
          : `<b>${esc(who.name)}</b>（待孵化）`;
        if (mt.type === 'biz') {
          const extra = [mt.pair, mt.reason].filter(Boolean).map(esc).join(' · ');
          const sample = mt.names && mt.names.length ? `，如 ${esc(mt.names.join('、'))}` : '';
          return `<div class="pm-row"><span class="pm-k">${esc(mt.label || '业务搭子')}</span><span class="pm-v">${nameEl} · ${extra}${sample}</span></div>`;
        }
        return `<div class="pm-row"><span class="pm-k">${esc(mt.label || '相似队友')}</span><span class="pm-v">${nameEl} · 五维相似 ${mt.pct}%</span></div>`;
      }).join('');
      foot.innerHTML = rows || '<div class="pm-row"><span class="pm-v">今年还没有找到同框的队友</span></div>';
    }
  }
  // 领取记录变化后刷新合影卡（谁还没孵化 → 蛋占位）
  function syncPhotoClaims() {
    if (visitorMode || state.screen !== 'result' || !photoState.active) return;
    const m = member();
    const list = [{ id: m.id }].concat((m.mates || []).slice(0, 3));
    const claimedSet = new Set(effectiveClaims().map(c => c.memberId));
    if (photoClaimSig(list, claimedSet) !== photoState.sig) buildPhoto();
  }
  function renderPhoto() {
    if (!photoState.active) return;
    for (const it of photoState.items) {
      if (!it.fx) continue;
      clearFrame(it.frame);
      it.fx.draw(it.frame);
      let src = it.frame;
      if (it.scaled) {
        if (it.view.follow) {
          const c = wispPhotoCenter(it.fx.t, it.seed);
          it.view.cx = it.view.tx = c.cx;
          it.view.cy = c.cy;
        }
        scalePetFrame(it.frame, it.scaled, it.view);
        src = it.scaled;
      }
      composite(src, it.img.data, photoBg);
      it.ctx.putImageData(it.img, 0, 0);
    }
  }

  /* ============================================================
     年度大合影：领取签到墙（全部队友 / 只看已孵化 双模式）
     领取记录来自本地 go-zero 服务（server/）：POST /claims 幂等，
     首次领取即固定；服务不可用时降级为本机记录 + 上次缓存。
     ============================================================ */
  // 默认同源（部署后后端服务同端口托管前端与 /api/v1）；file:// 本地打开时回退本机服务。
  // 页面可能挂在子路径下（如 APISIX 网关 /wrappedreport/）：按 pet.js 自身所在目录推导同前缀 API。
  function sameOriginBasePath() {
    const src = document.currentScript && document.currentScript.src;
    if (src) {
      try {
        const u = new URL(src);
        if (u.origin === location.origin) return u.pathname.replace(/[^/]*$/, '');
      } catch (e) { /* noop */ }
    }
    const p = location.pathname;
    return p.endsWith('/') ? p : p.replace(/[^/]*$/, '');
  }
  const DEFAULT_CLAIMS_API = /^https?:$/.test(location.protocol)
    ? location.origin + sameOriginBasePath() + 'api/v1'
    : 'http://127.0.0.1:8888/api/v1';
  const CLAIMS_API = String(params.get('api') || window.PET_CLAIMS_API || DEFAULT_CLAIMS_API).replace(/\/+$/, '');
  const GROUP_CACHE_KEY = 'pet_claims_cache_v1';
  const GROUP_MODE_KEY = 'pet_group_mode_v1';
  const groupState = {
    claims: [],            // 服务端已领取（按 claimedAt 升序）
    teamSize: DATA && DATA.members ? DATA.members.length : 0,
    online: null,          // null 连接中 / true 已连接 / false 未连接
    loading: false,
    selfClaim: null,       // 本机兜底领取记录（服务端确认后替换为服务端记录）
    mode: 'claimed',       // claimed（默认只看已孵化）| all
    updatedAt: 0,
  };
  // 合影里的动态宠物（pixelfx 实时实例）：时间片轮转重绘，只在合影屏可见时运行
  const groupAnim = { items: [], active: false, cursor: 0 };
  let groupEggSprite = null;        // 未领取占位蛋（透明底 96×128，只画一次）
  // 结果页各屏可见性（离开的屏暂停画布重绘，把帧预算让给当前屏）
  const vis = { hero: true, photo: false, group: false };
  let visObs = null;

  function readGroupMode() {
    try { const v = localStorage.getItem(GROUP_MODE_KEY); return v === 'all' ? 'all' : 'claimed'; } catch (e) { return 'claimed'; }
  }
  function readGroupCache() {
    try {
      const raw = localStorage.getItem(GROUP_CACHE_KEY);
      if (!raw) return null;
      const c = JSON.parse(raw);
      return c && Array.isArray(c.claims) ? c : null;
    } catch (e) { return null; }
  }
  function saveGroupCache() {
    try {
      localStorage.setItem(GROUP_CACHE_KEY, JSON.stringify({
        savedAt: Date.now(), teamSize: groupState.teamSize, claims: groupState.claims,
      }));
    } catch (e) { /* noop */ }
  }
  function sortClaims(list) {
    return list.slice().sort((a, b) => (a.claimedAt - b.claimedAt) || String(a.memberId).localeCompare(String(b.memberId)));
  }
  function localClaimFor(m) {
    const p = m.pet || {};
    return {
      memberId: m.id, petKind: p.kind, petName: p.name,
      tier: p.tier == null ? 3 : p.tier, stars: p.stars || 2,
      claimedAt: Date.now(), local: true,
    };
  }
  function effectiveClaims() {
    const list = groupState.claims.slice();
    const sc = groupState.selfClaim;
    if (sc && !list.some(c => c.memberId === sc.memberId)) list.push(sc);
    return sortClaims(list);
  }
  async function groupFetch(path, opts, ms) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms || 3000);
    try {
      const o = Object.assign({}, opts || {});
      const headers = Object.assign({}, o.headers || {});
      const tok = ssoState.session && ssoState.session.accessToken;
      if (tok && !headers.Authorization) headers.Authorization = 'Bearer ' + tok;
      o.headers = headers;
      o.signal = ctl.signal;
      o.cache = 'no-store';
      const res = await fetch(CLAIMS_API + path, o);
      if (!res.ok) {
        const err = new Error('http ' + res.status);
        err.status = res.status;
        throw err;
      }
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // 年度大合影背景：像素风夕阳天空 + 落日 + 晚霞云 + 远山 + 草坪（按场景实际宽高与地平线绘制一次）
  let groupBgSig = '';
  function drawGroupBackdrop(cv, w, h, horizonY) {
    const g = cv.getContext('2d');
    if (!g || w < 8 || h < 8) return;
    const img = g.createImageData(w, h);
    const out = new Uint32Array(img.data.buffer);
    const put = (x, y, c, a) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x;
      out[i] = a == null || a >= 1 ? c : mix(out[i], c, a);
    };
    const skyStops = ['#120d3a', '#211464', '#3a2290', '#5e30b6', '#9640bc', '#d65aa8', '#ff8a78', '#ffc97c'].map(hex);
    const skyPos = [0, 0.16, 0.33, 0.5, 0.66, 0.8, 0.92, 1];
    const skyAt = (t) => {
      let s = 0;
      while (s < skyPos.length - 2 && t > skyPos[s + 1]) s++;
      return [skyStops[s], skyStops[s + 1], clamp((t - skyPos[s]) / (skyPos[s + 1] - skyPos[s]), 0, 1)];
    };
    const sunX = Math.round(w * 0.74), sunY = Math.round(horizonY - h * 0.09), sunR = Math.max(10, Math.round(h * 0.032));
    const cSunHi = hex('#fff6cf'), cSunMid = hex('#ffe08a'), cSunLo = hex('#ffb45c'), cHalo = hex('#ffd98a'), cStar = hex('#fff6d8');

    // 1) 天空渐变（有序抖动过渡）
    for (let y = 0; y < horizonY; y++) {
      const t = y / Math.max(1, horizonY - 1);
      const [a, b, f] = skyAt(t);
      for (let x = 0; x < w; x++) out[y * w + x] = dither2(a, b, f, x, y);
    }
    // 2) 星星：细碎星点 + 几颗十字星
    const starMaxY = Math.round(horizonY * 0.66);
    for (let y = 0; y < starMaxY; y++) {
      for (let x = 0; x < w; x++) {
        const r = rand(x, y, 77);
        if (r > 0.9955) out[y * w + x] = mix(out[y * w + x], cStar, 0.55 + (r - 0.9955) * 90);
      }
    }
    for (let k = 0; k < 16; k++) {
      const sx = Math.floor(rand(k, 3, 41) * w), sy = Math.floor(rand(k, 7, 43) * horizonY * 0.56);
      if (Math.hypot(sx - sunX, sy - sunY) < sunR + 14) continue;
      put(sx, sy, cStar, 0.95);
      put(sx - 1, sy, cStar, 0.5); put(sx + 1, sy, cStar, 0.5);
      put(sx, sy - 1, cStar, 0.5); put(sx, sy + 1, cStar, 0.5);
    }
    // 3) 落日：圆盘 + 抖动光晕 + 下半部复古横纹（条纹处透出天空色）
    const halo = sunR + Math.round(h * 0.055);
    for (let y = Math.max(0, sunY - halo); y < Math.min(horizonY, sunY + halo); y++) {
      for (let x = Math.max(0, sunX - halo); x < Math.min(w, sunX + halo); x++) {
        const dx = x - sunX, dy = y - sunY, d = Math.sqrt(dx * dx + dy * dy);
        if (d < sunR) {
          let c = d < sunR * 0.58 ? cSunHi : d < sunR * 0.84 ? cSunMid : cSunLo;
          if (dy > 0 && ((dy >= 4 && dy <= 5) || (dy >= 9 && dy <= 10) || dy >= 13)) {
            const [a, b, f] = skyAt(y / Math.max(1, horizonY - 1));
            c = mix(c, dither2(a, b, f, x, y), 0.62);
          }
          out[y * w + x] = c;
        } else if (d < halo) {
          const k = 1 - (d - sunR) / (halo - sunR);
          const wt = 0.5 * k * k;
          if (rand(x, y, 13) < wt * 2.6) out[y * w + x] = mix(out[y * w + x], cHalo, wt * (rand(x, y, 4) < 0.62 ? 1 : 0.35));
        }
      }
    }
    // 4) 晚霞云（蓬松像素云：横向云体 + 顶部小云团，底边受光）
    const skyCol = (t) => { const [a, b, f] = skyAt(t); return mix(a, b, f); };
    const cloud = (cx, cy, len, thick, body, rim) => {
      const x0 = Math.round(cx - len / 2), y0 = Math.round(cy);
      for (let r = 0; r < thick; r++) {
        const inset = Math.round((thick - 1 - r) * len * 0.07) + (r === 0 ? Math.round(len * 0.13) : 0);
        const y = y0 + r;
        if (y < 0 || y >= horizonY) continue;
        for (let x = x0 + inset; x <= x0 + len - inset; x++) {
          if (x < 0 || x >= w) continue;
          if ((x === x0 + inset || x === x0 + len - inset) && rand(x, y, 55) < 0.55) continue;
          out[y * w + x] = r === thick - 1 && rand(x, y, 56) < 0.7 ? rim : body;
        }
      }
      for (let b = 0; b < 3; b++) {
        const bw = Math.round(len * (0.14 + 0.1 * rand(b, cx | 0, 61)));
        const bx = x0 + Math.round(len * (0.14 + 0.27 * b + 0.1 * rand(b, cx | 0, 62)));
        const bh = 1 + Math.round(rand(b, cx | 0, 63));
        for (let yy = 0; yy < bh; yy++) {
          const y = y0 - 1 - yy;
          if (y < 0 || y >= horizonY) continue;
          for (let x = bx; x < bx + bw; x++) {
            if (x < 0 || x >= w) continue;
            if ((x === bx || x === bx + bw - 1) && rand(x, y, 64) < 0.5) continue;
            out[y * w + x] = body;
          }
        }
      }
    };
    cloud(w * 0.2, horizonY * 0.3, w * 0.2, 3, mix(skyCol(0.3), hex('#7a50c8'), 0.55), mix(skyCol(0.3), hex('#ffb48c'), 0.5));
    cloud(w * 0.55, horizonY * 0.22, w * 0.15, 2, mix(skyCol(0.22), hex('#6a44b8'), 0.5), mix(skyCol(0.22), hex('#ffb48c'), 0.45));
    cloud(w * 0.88, horizonY * 0.42, w * 0.18, 4, mix(skyCol(0.42), hex('#c05ab0'), 0.55), hex('#ffb48c'));
    cloud(w * 0.38, horizonY * 0.56, w * 0.24, 4, mix(skyCol(0.56), hex('#d65aa8'), 0.5), hex('#ffc98a'));
    cloud(w * 0.7, horizonY * 0.68, w * 0.17, 3, mix(skyCol(0.68), hex('#e87898'), 0.5), hex('#ffd48a'));
    // 5) 远山两层（落日方向留出山谷，山脊受光勾边）
    const valley = x => 1 - 0.35 * Math.exp(-Math.pow((x - sunX) / (w * 0.17), 2));
    const ridge = (baseH, amp, body, rim, baseMix) => {
      for (let x = 0; x < w; x++) {
        const hh = baseH * amp(x) * valley(x) * (1 + 0.5 * Math.sin(x * 0.045 + 0.8) + 0.28 * Math.sin(x * 0.11 + 2.1) + 0.14 * Math.sin(x * 0.23));
        const top = Math.round(horizonY - Math.max(1, hh));
        for (let y = top; y < horizonY; y++) {
          const d = y - top;
          let c = body;
          if (d === 0) c = mix(body, rim, 0.6);
          else if (d === 1) c = mix(body, rim, 0.25);
          else if (y > horizonY - 4) c = mix(c, baseMix, ((y - (horizonY - 4)) / 4) * 0.5);
          out[y * w + x] = c;
        }
      }
    };
    ridge(horizonY * 0.13, () => 1, hex('#5c309a'), hex('#ffb47a'), hex('#c05a9a'));
    ridge(horizonY * 0.062, x => 1 + 0.35 * Math.sin(x * 0.08 + 2.6), hex('#3a2074'), hex('#c46bb0'), hex('#7a3f9e'));
    // 6) 地面：晚霞草坪（地平线暖色 → 前景深紫）+ 落日反光 + 暗角
    const gStops = ['#a84e8c', '#7e3a90', '#5e2c88', '#472374', '#33195e', '#241148', '#190d38'].map(hex);
    const gPos = [0, 0.07, 0.17, 0.33, 0.53, 0.77, 1];
    const groundAt = (t) => {
      let s = 0;
      while (s < gPos.length - 2 && t > gPos[s + 1]) s++;
      return [gStops[s], gStops[s + 1], clamp((t - gPos[s]) / (gPos[s + 1] - gPos[s]), 0, 1)];
    };
    const cRefl = hex('#ff9c7a'), cEdge = hex('#ffd48a'), cEdge2 = hex('#ffb47a'), cDark = hex('#0c0722');
    for (let y = horizonY; y < h; y++) {
      const t = (y - horizonY) / Math.max(1, h - horizonY - 1);
      const [a, b, f] = groundAt(t);
      for (let x = 0; x < w; x++) {
        let c = dither2(a, b, f, x, y);
        if (y === horizonY) c = mix(c, cEdge, 0.8);
        else if (y === horizonY + 1) c = mix(c, cEdge2, 0.3);
        else {
          const dx = (x - sunX) / (w * 0.26), dy = (y - horizonY) / Math.max(1, h - horizonY);
          const d = Math.sqrt(dx * dx + dy * dy * 0.85);
          if (d < 1) {
            const wt = (1 - d) * (1 - d) * 0.5;
            if (rand(x, y, 21) < wt * 2.2) c = mix(c, cRefl, wt * (rand(x, y, 22) < 0.6 ? 1 : 0.4));
          }
          const vx = Math.max(0, Math.abs(x - w / 2) / (w / 2) - 0.62) * t * 0.55;
          if (vx > 0.02 && rand(x, y, 23) < vx * 2) c = mix(c, cDark, 0.45);
        }
        out[y * w + x] = c;
      }
    }
    // 7) 草丛、野花、萤火虫
    const cTuftL = hex('#a074e0'), cTuftD = hex('#150b34');
    for (let k = 0; k < 64; k++) {
      const x = Math.floor(rand(k, 1, 91) * w);
      const y = horizonY + 5 + Math.floor(rand(k, 2, 92) * (h - horizonY - 9));
      if (x < 1 || x > w - 2) continue;
      put(x, y, cTuftD, 0.55); put(x + 1, y, cTuftD, 0.55);
      put(x - 1, y - 1, cTuftL, 0.4); put(x, y - 2, cTuftL, 0.55); put(x + 1, y - 1, cTuftL, 0.45); put(x + 2, y - 2, cTuftL, 0.35);
    }
    const flowerCols = [hex('#ff9ec4'), hex('#ffe07a'), hex('#fff2d0'), hex('#c9a8ff')];
    for (let k = 0; k < 26; k++) {
      const x = Math.floor((0.06 + 0.88 * rand(k, 5, 95)) * w);
      const y = horizonY + 14 + Math.floor(rand(k, 6, 96) * (h - horizonY - 20));
      const c = flowerCols[k % flowerCols.length];
      put(x, y + 1, cTuftD, 0.5);
      put(x, y, c, 0.9); put(x - 1, y, c, 0.55); put(x + 1, y, c, 0.55); put(x, y - 1, c, 0.6);
    }
    const cFly = hex('#fff3b0'), cFlyGlow = hex('#ffe08a');
    for (let k = 0; k < 30; k++) {
      const x = Math.floor((0.04 + 0.92 * rand(k, 8, 81)) * w);
      const y = Math.floor(horizonY * 0.72 + (h - horizonY * 0.72) * rand(k, 9, 82));
      put(x, y, k % 4 === 0 ? WHITE : cFly, 0.95);
      put(x - 1, y, cFlyGlow, 0.35); put(x + 1, y, cFlyGlow, 0.35); put(x, y - 1, cFlyGlow, 0.35); put(x, y + 1, cFlyGlow, 0.35);
    }
    g.putImageData(img, 0, 0);
  }
  function syncGroupBg(scene, horizonY) {
    const cv = $('rGroupBg');
    if (!cv) return;
    const w = Math.round(scene.clientWidth || 342), h = Math.round(scene.clientHeight || 490);
    const sig = w + 'x' + h + ':' + horizonY;
    if (sig === groupBgSig) return;
    groupBgSig = sig;
    cv.width = w; cv.height = h;
    drawGroupBackdrop(cv, w, h, horizonY);
  }

  // 未领取占位：透明底的淡色像素蛋 + 像素问号（96×128，直接叠在合影背景上）
  function makeGroupEggSprite() {
    if (groupEggSprite) return groupEggSprite;
    const W = 96, H = 128, s = 3.2, cx = 48, gy = 109;
    const f = createFrame(W, H);
    const C = f.color;
    const pal = ['#3b3457', '#5f5883', '#8a82ac', '#b6aed2', '#dcd6ef', '#f5f2ff'].map(hex);
    const spot = hex('#b6aed2');
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const lx = x - cx, ly = y - gy;
        const info = samplePx(lx, ly, s);
        if (info) {
          const ix = Math.round(lx / s), iy = Math.round(-ly / s);
          const d = info.nx * -0.72 + info.ny * 0.5 + info.nz * 0.48;
          let col = d > 0.9 ? pal[5] : d > 0.62 ? pal[4] : d > 0.32 ? pal[3] : d > 0.02 ? pal[2] : d > -0.3 ? pal[1] : pal[0];
          if (rand(ix, iy, 17) < 0.07 && info.v > 0.15) col = mix(col, spot, 0.5);
          C[y * W + x] = col;
        } else if (samplePx(lx + 1, ly, s) || samplePx(lx - 1, ly, s) || samplePx(lx, ly + 1, s) || samplePx(lx, ly - 1, s)) {
          C[y * W + x] = pal[0];
        }
      }
    }
    // 像素问号（9×11 点阵放大 2 倍）
    const QM = [
      '..#####..', '.#######.', '.##...##.', '......##.', '.....##..',
      '....##...', '...##....', '...##....', '.........', '...##....', '...##....',
    ];
    const qx = 39, qy = 59;
    for (let ry = 0; ry < QM.length; ry++) {
      for (let rx = 0; rx < 9; rx++) {
        if (QM[ry][rx] !== '#') continue;
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
          const px = qx + rx * 2 + dx, py = qy + ry * 2 + dy;
          if (px >= 0 && px < W && py >= 0 && py < H) C[py * W + px] = pal[5];
        }
      }
    }
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c2 = cv.getContext('2d');
    c2.imageSmoothingEnabled = false;
    const img = c2.createImageData(W, H);
    composite(f, img.data, null);
    c2.putImageData(img, 0, 0);
    groupEggSprite = cv;
    return cv;
  }

  // 团体照站位：多排错落（后排高、前排低、奇偶排左右错位）
  // 前排 C 位是团队领导（按汇报规模 leaderRank 排序）；其余伙伴按 id 哈希固定打散，不按团队排名站位
  function isGroupLeader(who) {
    return !!(who && who.pet && who.pet.leader);
  }
  function groupCrowdOrder(list) {
    return list.slice().sort((a, b) => {
      const la = isGroupLeader(a.who) ? 0 : 1, lb = isGroupLeader(b.who) ? 0 : 1;
      if (la !== lb) return la - lb;
      if (la === 0) {
        const ra = a.who.pet.leaderRank == null ? 999 : a.who.pet.leaderRank;
        const rb = b.who.pet.leaderRank == null ? 999 : b.who.pet.leaderRank;
        if (ra !== rb) return ra - rb;
      }
      const ha = fnv(String(a.who.id)), hb = fnv(String(b.who.id));
      if (ha !== hb) return ha - hb;
      return String(a.who.id) < String(b.who.id) ? -1 : 1;
    });
  }
  function layoutGroupCrowd(list) {
    const n = list.length;
    const R = n <= 9 ? 1 : Math.min(6, Math.ceil(n / 7));
    const ordered = groupCrowdOrder(list);
    const counts = new Array(R).fill(0);
    if (R === 1) {
      counts[0] = n;
    } else {
      const leaders = ordered.filter(x => isGroupLeader(x.who)).length;
      // 前排至少站下所有领导（不能挤占其他排到 0 人）
      const front = Math.max(Math.floor(n / R), Math.min(leaders, n - (R - 1)));
      const rest = n - front;
      for (let r = 0; r < R - 1; r++) counts[r] = Math.floor(rest / (R - 1)) + (r < rest % (R - 1) ? 1 : 0);
      counts[R - 1] = front; // r=0 后排 → R-1 前排
    }
    const slots = counts.map(c => new Array(c).fill(null));
    const centerOut = c => {
      const mid = (c - 1) / 2;
      return Array.from({ length: c }, (_, i) => i).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
    };
    let ci = 0;
    for (let r = R - 1; r >= 0; r--) {
      for (const si of centerOut(counts[r])) {
        if (ci >= ordered.length) break;
        slots[r][si] = ordered[ci++];
      }
      if (ci >= ordered.length) break;
    }
    return { R, counts, slots };
  }

  function drawGroupItem(it) {
    clearFrame(it.frame);
    it.fx.draw(it.frame);
    let src = it.frame;
    if (it.scaled) {
      if (it.view.follow) {
        const c = wispPhotoCenter(it.fx.t, it.seed);
        it.view.cx = it.view.tx = c.cx;
        it.view.cy = c.cy;
      }
      scalePetFrame(it.frame, it.scaled, it.view);
      src = it.scaled;
    }
    composite(src, it.img.data, null);
    it.ctx.putImageData(it.img, 0, 0);
  }
  function stopGroupAnim() {
    for (const it of groupAnim.items) if (it.fx) { try { it.fx.stop(); } catch (e) { /* noop */ } }
    groupAnim.items = [];
    groupAnim.cursor = 0;
    groupAnim.active = false;
  }
  function syncGroupAnim() {
    groupAnim.active = vis.group && groupAnim.items.length > 0;
  }
  // 时间片轮转：每帧最多花 ms 毫秒重绘（55 只全量 60fps 太贵），每只宠物都按真实时间推进
  const GROUP_FRAME_BUDGET = 8;
  function drawGroupSlice(ms) {
    const n = groupAnim.items.length;
    if (!n) return;
    const t0 = performance.now();
    let guard = n;
    while (guard-- > 0) {
      const it = groupAnim.items[groupAnim.cursor];
      groupAnim.cursor = (groupAnim.cursor + 1) % n;
      drawGroupItem(it);
      if (performance.now() - t0 > ms) break;
    }
  }
  function renderGroupAnim() {
    if (!groupAnim.active) return;
    drawGroupSlice(GROUP_FRAME_BUDGET);
  }

  function renderGroup() {
    const scene = $('rGroupStage');
    const crowd = $('rGroupCrowd');
    if (!scene || !crowd) return;
    const m = member();
    const claims = effectiveClaims();
    const total = Math.max(groupState.teamSize || 0, DATA.members.length);
    const count = claims.length;

    const countEl = $('rGroupCount');
    if (countEl) { countEl.dataset.count = String(count); countEl.textContent = String(count); }
    const totalEl = $('rGroupTotal');
    if (totalEl) totalEl.textContent = String(total);
    const capEl = $('rGroupCap');
    if (capEl) capEl.textContent = `已孵化 ${count} / ${total}`;
    const bar = $('rGroupBar');
    if (bar) bar.style.width = (total ? Math.min(100, Math.round((count / total) * 100)) : 0) + '%';

    const tabs = $('rGroupTabs');
    if (tabs) tabs.querySelectorAll('.cal-tab').forEach(b => {
      const md = b.dataset.mode === 'all' ? 'all' : 'claimed';
      const on = md === groupState.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const statusEl = $('rGroupStatus');
    if (statusEl) {
      if (groupState.online === false) statusEl.textContent = '领取服务未连接 · 本机记录';
      else if (groupState.online === true) statusEl.textContent = '已连接领取服务';
      else statusEl.textContent = '同步中…';
      statusEl.dataset.offline = groupState.online === false ? '1' : '0';
    }

    const idx = new Map(DATA.members.map(x => [x.id, x]));
    const claimed = claims.map(c => ({ who: idx.get(c.memberId), claim: c })).filter(x => x.who);
    let list;
    if (groupState.mode === 'claimed') {
      list = claimed;
    } else {
      const claimedIds = new Set(claimed.map(x => x.who.id));
      list = claimed.concat(DATA.members.filter(w => !claimedIds.has(w.id)).map(who => ({ who, claim: null })));
    }

    const noteEl = $('rGroupNote');
    if (noteEl) {
      const left = Math.max(0, total - count);
      if (!list.length) noteEl.textContent = visitorMode ? '还没有人领取宠物蛋 · 点击照片放烟花' : '还没有人领取宠物蛋 · 来当第一位吧 · 点击照片放烟花';
      else if (left > 0) noteEl.textContent = `还有 ${left} 位队友待孵化 · 点击照片放烟花`;
      else noteEl.textContent = '全员到齐 · 2026 年度大合影全员破壳 · 点击照片放烟花';
    }

    stopGroupAnim();
    crowd.innerHTML = '';
    if (!list.length) {
      crowd.classList.add('empty');
      crowd.innerHTML = '<div class="g-empty"><b>还没有人领取宠物蛋</b><span>破壳后就会出现在这里，来当第一位吧</span></div>';
      scene.style.setProperty('--gp-horizon', '55%');
      syncGroupBg(scene, Math.round((scene.clientHeight || 490) * 0.55));
      return;
    }
    crowd.classList.remove('empty');

    // 站位尺寸（px）→ 转成百分比写入 DOM，跟随场景宽高
    const W = scene.clientWidth || 342, H = scene.clientHeight || 490;
    const { R, counts, slots } = layoutGroupCrowd(list);
    const maxRow = Math.max(...counts);
    const petW = Math.max(34, Math.min(72, Math.round((W * 0.86 / maxRow) * 1.5)));
    const petH = petW * 4 / 3;
    const rowStep = petH * 0.97; // 排间几乎不压叠，保证后排脚下名字标签不被前排挡住
    const crowdH = (R - 1) * rowStep + petH;
    const frontBottom = clamp(H * 0.56 - crowdH, H * 0.03, H * 0.16);
    const backFeet = frontBottom + (R - 1) * rowStep + petH * 0.25;
    scene.style.setProperty('--gp-horizon', (100 - ((backFeet + 8) / H) * 100).toFixed(1) + '%');
    syncGroupBg(scene, Math.round(H - (backFeet + 8)));

    const eggSprite = makeGroupEggSprite();
    const frag = document.createDocumentFragment();
    const items = [];
    for (let r = 0; r < R; r++) {
      const c = counts[r];
      const fromFront = R - 1 - r;
      const bottom = frontBottom + fromFront * rowStep;
      const odd = r % 2 === 1;
      const span = W * (odd ? 0.78 : 0.86);
      const step = span / c;
      const shift = odd ? step * 0.5 : 0;
      for (let i = 0; i < c; i++) {
        const cell = slots[r][i];
        if (!cell) continue;
        const { who, claim } = cell;
        const x = clamp(W / 2 + (i - (c - 1) / 2) * step + shift, petW / 2 + 1, W - petW / 2 - 1);
        const isMe = !visitorMode && who.id === m.id;
        const el = document.createElement('div');
        el.className = 'gp-pet ' + (claim ? 'claimed' : 'unclaimed') + (isMe ? ' me' : '');
        if (claim) el.dataset.tier = String(claim.tier == null ? 3 : claim.tier);
        el.style.left = (x / W * 100).toFixed(2) + '%';
        el.style.bottom = (bottom / H * 100).toFixed(2) + '%';
        el.style.width = (petW / W * 100).toFixed(2) + '%';
        el.style.zIndex = String(r + 1);
        const cv = document.createElement('canvas');
        cv.width = 96; cv.height = 128;
        const petName = claim ? (claim.petName || who.pet.name) : '待孵化';
        cv.setAttribute('aria-label', `${who.name} · ${petName}`);
        const c2 = cv.getContext('2d');
        c2.imageSmoothingEnabled = false;
        if (claim) {
          const kind = claim.petKind || who.pet.kind;
          const it = {
            cv, ctx: c2, who, claim,
            img: c2.createImageData(96, 128),
            frame: createFrame(96, 128),
            seed: fnv(who.id),
            view: photoPetView(kind),
            scaled: null,
            fx: createFx(FX[kind], Object.assign(
              { x: 48, y: 62 - (PET_CENTER[kind] || 0), seed: fnv(who.id) }, petFxOpts(who.pet))),
          };
          it.scaled = it.view.zoom !== 1 ? createFrame(96, 128) : null;
          it.fx.update(0);
          items.push(it);
        } else {
          c2.drawImage(eggSprite, 0, 0);
          el.style.setProperty('--d', (-(fnv(who.id) % 2600) / 1000).toFixed(2) + 's');
        }
        el.appendChild(cv);
        const tag = document.createElement('span');
        tag.className = 'gp-tag';
        if (step < 44) tag.style.setProperty('--tagdy', i % 2 ? '-2.8cqw' : '0px'); // 密排时标签错落两行，避免横向撞在一起
        tag.textContent = isMe ? '你 · ' + who.name : who.name;
        el.appendChild(tag);
        el.title = claim ? `${who.name} · ${petName}` : `${who.name} · 待孵化`;
        frag.appendChild(el);
      }
    }
    crowd.appendChild(frag);
    groupAnim.items = items;
    groupAnim.cursor = 0;
    syncGroupAnim();
    if (groupAnim.active) drawGroupSlice(5);
  }

  async function loadClaims() {
    if (groupState.loading) return;
    groupState.loading = true;
    renderGroup();
    let needClaim = false;
    try {
      const res = await groupFetch('/claims');
      groupState.claims = sortClaims(Array.isArray(res.claims) ? res.claims : []);
      if (res.teamSize) groupState.teamSize = res.teamSize;
      groupState.online = true;
      groupState.updatedAt = Date.now();
      saveGroupCache();
      const m = member();
      if (!visitorMode && groupState.selfClaim && groupState.selfClaim.memberId === m.id && !groupState.claims.some(c => c.memberId === m.id)) {
        needClaim = true; // 之前上报没落库（例如服务刚恢复）：补一次
      }
    } catch (e) {
      groupState.online = false;
      const cache = readGroupCache();
      if (!groupState.claims.length && cache) {
        groupState.claims = sortClaims(cache.claims || []);
        if (cache.teamSize) groupState.teamSize = cache.teamSize;
      }
    }
    groupState.loading = false;
    renderGroup();
    syncPhotoClaims();
    if (needClaim) claimSelf();
  }

  async function claimSelf() {
    const m = member();
    if (!groupState.selfClaim || groupState.selfClaim.memberId !== m.id) {
      groupState.selfClaim = localClaimFor(m);
      renderGroup();
      syncPhotoClaims();
    }
    try {
      const res = await groupFetch('/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: m.id }),
      }, 3500);
      if (res && res.claim && res.claim.memberId === m.id) {
        groupState.selfClaim = res.claim;
        const rest = groupState.claims.filter(c => c.memberId !== m.id);
        rest.push(res.claim);
        groupState.claims = sortClaims(rest);
        groupState.online = true;
        groupState.updatedAt = Date.now();
        saveGroupCache();
      }
    } catch (e) {
      // 领取服务不可用：保留本机兜底记录，不打断报告体验
    }
    renderGroup();
    syncPhotoClaims();
  }

  function setGroupMode(mode) {
    groupState.mode = mode === 'all' ? 'all' : 'claimed';
    try { localStorage.setItem(GROUP_MODE_KEY, groupState.mode); } catch (e) { /* noop */ }
    renderGroup();
  }

  function startGroup() {
    groupState.selfClaim = visitorMode ? null : localClaimFor(member());
    groupState.online = null;
    groupState.mode = readGroupMode();
    renderGroup();
    loadClaims();
    if (!visitorMode) claimSelf();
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

  /* 大合影互动：点击照片放一朵小烟花（轻量像素烟花，叠在 fxOverlay 上；尺寸按逻辑坐标，正好落在合影画面里） */
  const FW_PALETTES = [
    ['#f53cd1', '#ff86e6', '#ffd2f6'],
    ['#36a2c8', '#5ce1ff', '#a8f0ff'],
    ['#f0a830', '#ffd860', '#fff2b0'],
    ['#2a9a54', '#5ce17a', '#a8f5b4'],
    ['#a06cf0', '#cfa8ff', '#f0e2ff'],
    ['#ff5c6a', '#ff9a94', '#ffd8d0'],
  ];
  let fwNext = 0, fwLastAt = 0;
  function spawnClickFirework(x, y) {
    const now = performance.now();
    if (now - fwLastAt < 70 || resultFx.length > 12) return false;
    fwLastAt = now;
    const pal = FW_PALETTES[fwNext++ % FW_PALETTES.length].map(hex);
    const n = 24 + Math.floor(Math.random() * 8);
    const parts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const sp = 22 + Math.random() * 20;
      parts.push({
        x, y, px: x, py: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.7 + Math.random() * 0.5, age: 0,
        big: Math.random() < 0.22, seed: Math.random() * 100,
      });
    }
    const pops = [];
    const fx = {
      t: 0, stopped: false,
      stop() { this.stopped = true; },
      done() { return this.stopped || this.t > 1.45; },
      update(dt) {
        this.t += dt;
        for (let i = parts.length - 1; i >= 0; i--) {
          const q = parts[i];
          q.age += dt;
          if (q.age >= q.life) {
            for (let j = 0; j < 2 + (q.big ? 1 : 0); j++) {
              pops.push({
                x: Math.round(q.x + (Math.random() * 6 - 3)), y: Math.round(q.y + (Math.random() * 6 - 3)),
                t0: this.t + Math.random() * 0.12, life: 0.07 + Math.random() * 0.06,
                c: Math.random() < 0.6 ? WHITE : pal[1],
              });
            }
            parts.splice(i, 1);
            continue;
          }
          q.px = q.x; q.py = q.y;
          q.vx -= q.vx * 2.6 * dt;
          q.vy -= q.vy * 2.6 * dt;
          q.vy += 26 * dt; // 重力：尾焰缓缓下坠
          q.x += q.vx * dt;
          q.y += q.vy * dt;
        }
        for (let i = pops.length - 1; i >= 0; i--) if (this.t > pops[i].t0 + pops[i].life) pops.splice(i, 1);
      },
      draw(frame) {
        const p = painterFor(frame);
        p.place(0, 0, false, 0);
        // 炸开瞬间：白色闪光 + 8 向短射线
        if (this.t < 0.16) {
          const u = this.t / 0.16;
          p.circle(x, y, 2.4 * (1 - u), WHITE, 0.9);
          p.glow(x, y, 12 + 8 * (1 - u), pal[1], 0.7 * (1 - u));
          for (let i = 0; i < 8; i++) {
            const an = (i * Math.PI) / 4, len = (4 + 7 * (1 - u)) * (i % 2 ? 0.7 : 1);
            p.line(x + Math.cos(an) * 2, y + Math.sin(an) * 2, x + Math.cos(an) * len, y + Math.sin(an) * len, i % 2 ? pal[2] : pal[1], 0.9 * (1 - u));
          }
        }
        for (const q of parts) {
          const k = q.age / q.life;
          if (k > 0.7 && Math.sin(this.t * 55 + q.seed) < -0.2) continue; // 末段闪烁
          const c = k < 0.35 ? pal[2] : k < 0.7 ? pal[1] : pal[0];
          const a = Math.max(0, 1 - k * 0.85);
          p.line(q.px, q.py, q.x, q.y, pal[0], a * 0.55);
          p.px(q.x, q.y, k < 0.12 ? WHITE : c);
          if (q.big && k < 0.6) {
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(q.x + dx, q.y + dy, pal[1]);
          }
          p.light(q.x, q.y, pal[1], 0.5 * (1 - k * 0.6));
        }
        for (const q of pops) {
          const u = (this.t - q.t0) / q.life;
          if (u < 0 || u > 1) continue;
          p.px(q.x, q.y, q.c);
          const a = 0.5 * (1 - u);
          p.dot(q.x - 1, q.y, q.c, a); p.dot(q.x + 1, q.y, q.c, a);
          p.dot(q.x, q.y - 1, q.c, a); p.dot(q.x, q.y + 1, q.c, a);
        }
      },
    };
    resultFx.push({ fx });
    return true;
  }

  /* ============================================================
     孵化时刻：每条年度数据 = 一根能量条 + 一套专属粒子特效（一数据一特效）
     ============================================================ */
  const BAR_ACCENTS = ['#7ee787', '#ffd23f', '#b18cff', '#5ce1ff', '#ff6a3d', '#ff7ab8', '#55c6f5', '#C8F43A', '#ffd98a', '#A3F0C4'];
  let hatchBars = [];

  function getEnergyBars() {
    const m = member(), f = m.fun, ts = teamStats();
    const low = isLowData(m);
    const fb = (v, teamV, label, unit) => (low && teamV)
      ? { label: '团队' + label, value: teamV, unit }
      : { label, value: v, unit };
    const q = m.quality || {};
    const quality = (low && !q.value)
      ? { label: '团队年度贡献', value: teamContribTotal(ts), unit: '次' }
      : { label: '质量守护', value: q.value || 0, unit: shortUnit(q) };
    return [
      Object.assign(fb(m.activeDays, ts.activeDays, '全年出勤', '天'), { accent: BAR_ACCENTS[0], fx: FX.healingBloom, ttl: 1.4 }),
      Object.assign(fb(m.commits, ts.commits, '全年提交', '次'), { accent: BAR_ACCENTS[1], fx: FX.collectBurst, ttl: 1.25 }),
      Object.assign(fb(m.counts.fix, ts.counts.fix, '修复 Bug', '次'), { accent: BAR_ACCENTS[2], fx: FX.zapHit, ttl: 0.9 }),
      Object.assign(fb(m.counts.feat, ts.counts.feat, '新功能', '次'), { accent: BAR_ACCENTS[3], fx: FX.manaBurst, ttl: 1.15 }),
      Object.assign(fb(m.merges, ts.merges, '合并提交', '次'), { accent: BAR_ACCENTS[4], fx: FX.hitSpark, ttl: 0.55 }),
      Object.assign(quality, { accent: BAR_ACCENTS[5], fx: FX.snowflakeBurst, ttl: 1.5 }),
      Object.assign(fb(m.repoCount, ts.repos, '探索仓库', '个'), { accent: BAR_ACCENTS[6], fx: FX.cartoonPow, ttl: 0.95 }),
      Object.assign(fb(m.streak || 0, ts.streak || 0, '连续出勤', '天'), { accent: BAR_ACCENTS[7], fx: FX.magicCircleCast, ttl: 1.2 }),
      Object.assign(fb(m.bestDay ? m.bestDay.commits : 0, ts.bestDay ? ts.bestDay.commits : 0, '巅峰单日', '次'), { accent: BAR_ACCENTS[8], fx: FX.critHit, ttl: 0.9 }),
      Object.assign(fb(m.commits ? f.nightPct : 0, ts.nightPct, '深夜作战', '%'), { accent: BAR_ACCENTS[9], fx: FX.plasmaExplosion, ttl: 1.25 }),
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
    const key = (visitorMode ? 'team' : member().id) + '|' + DATA.year;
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
    const tint = hex(visitorMode ? '#4a3aa0' : member().persona.colors[0]);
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
    } else if (kind === 'firework') {
      noise(0.2, 0.045, 650 + (i % 6) * 160);
      tone(740 + (i % 6) * 70, 0.09, 'square', 0.02, 0.04);
    }
  }

  /* ============================================================
     BGM：WebAudio 现场合成的治愈系游戏电子循环（无音频文件）
     和弦 C - G - Am - F · 96 BPM · 轻底鼓/刷子/气声踩镲/贝斯/八分琶音/铺底
     ============================================================ */
  const BGM_BPM = 96;
  const BGM_STEP = 60 / BGM_BPM / 4;   // 十六分音符
  const BGM_CHORDS = [
    { bass: 130.81, notes: [523.25, 659.25, 783.99] }, // C
    { bass: 98.00, notes: [493.88, 587.33, 783.99] },  // G
    { bass: 110.00, notes: [440.00, 523.25, 659.25] }, // Am
    { bass: 87.31, notes: [349.23, 440.00, 523.25] },  // F
  ];
  const BGM_ARP = [0, 1, 2, 1, 0, 2, 1, 2]; // 八分音符琶音
  const bgmState = { want: false, timer: null, step: 0, nextTime: 0 };

  function bgmSchedule(s, t) {
    if (!actx || state.muted) return;
    const bar = Math.floor(s / 16) % 4;
    const pos = s % 16;
    const ch = BGM_CHORDS[bar];
    const d = Math.max(0, t - actx.currentTime);
    // 轻底鼓：每小节 1、3 拍（半拍律动，不急）
    if (pos === 0 || pos === 8) tone(125, 0.14, 'sine', 0.05, d, 48);
    // 柔和刷子：只落在第 4 拍
    if (pos === 12) noise(0.1, 0.012, 1500, d);
    // 气声踩镲：每拍后半拍，音量很轻
    if (pos === 2 || pos === 6 || pos === 10 || pos === 14) noise(0.03, 0.006, 7200, d);
    // 贝斯：根音 + 五度，长音铺底
    if (pos === 0) tone(ch.bass, 0.44, 'triangle', 0.042, d);
    if (pos === 8) tone(ch.bass, 0.3, 'triangle', 0.032, d);
    if (pos === 12) tone(ch.bass * 1.5, 0.24, 'triangle', 0.026, d);
    // 主旋律：八分音符三角波琶音（温和的游戏感）
    if (pos % 2 === 0) {
      const note = ch.notes[BGM_ARP[pos / 2]];
      tone(note, 0.22, 'triangle', pos === 0 ? 0.024 : 0.018, d);
      if (pos === 0 || pos === 8) tone(note * 2, 0.18, 'sine', 0.008, d);
    }
    // 柔和铺底：每小节和弦长音
    if (pos === 0) for (const f of ch.notes) tone(f / 2, 2.4, 'sine', 0.011, d);
  }
  function bgmTick() {
    if (!bgmState.want || !actx) return;
    if (actx.state === 'suspended') return;
    if (bgmState.nextTime < actx.currentTime - 0.4) bgmState.nextTime = actx.currentTime + 0.06;
    while (bgmState.nextTime < actx.currentTime + 0.18) {
      bgmSchedule(bgmState.step, bgmState.nextTime);
      bgmState.step = (bgmState.step + 1) % 64;
      bgmState.nextTime += BGM_STEP;
    }
  }
  function startBgm() {
    ensureAudio();
    if (!actx) return;
    bgmState.want = true;
    if (bgmState.timer) return;
    bgmState.nextTime = actx.currentTime + 0.08;
    bgmState.timer = setInterval(bgmTick, 60);
    bgmTick();
  }
  function pauseBgm() {
    if (bgmState.timer) { clearInterval(bgmState.timer); bgmState.timer = null; }
  }
  function resumeBgm() {
    if (!bgmState.want || bgmState.timer || !actx) return;
    bgmState.nextTime = actx.currentTime + 0.06;
    bgmState.timer = setInterval(bgmTick, 60);
    bgmTick();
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
    e.accent = completed === 0 ? (visitorMode ? ACCENTS[1] : member().persona.colors[1]) : ACCENTS[completed - 1];
    e.accentHex = hex(e.accent);
  }

  function showOnly(id) {
    for (const k of ['loginOv', 'introOv', 'reportOv', 'resultOv']) $(k).classList.toggle('hidden', k !== id);
    viewport.classList.toggle('show-report', id === 'reportOv');
    viewport.classList.toggle('show-result', id === 'resultOv');
  }

  /* ---------- 浏览器标签：像素蛋 favicon ---------- */
  const FAVICON_MAT = (function () {
    const N = 16, mat = Array.from({ length: N }, () => new Array(N).fill('.'));
    for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) {
      if ((y === 1 || y === 14) && (x === 1 || x === 14)) continue;
      mat[y][x] = 'b';
    }
    [[3,5,10],[4,5,10],[5,4,11],[6,4,11],[7,3,12],[8,3,12],[9,3,12],[10,3,12],[11,3,12],[12,4,11],[13,5,10]]
      .forEach(([y, a, b]) => { for (let x = a; x <= b; x++) mat[y][x] = 'e'; });
    const put = (list, ch) => list.forEach(([y, x]) => { if (mat[y][x] === 'e') mat[y][x] = ch; });
    put([[4,6],[5,5],[5,6],[6,5]], 'h');
    put([[10,10],[10,11],[10,12],[11,9],[11,10],[11,11],[11,12],[12,9],[12,10],[12,11],[13,8],[13,9],[13,10]], 's');
    put([[7,8],[7,9],[8,8],[8,9],[9,5],[6,10],[11,7],[12,8]], 'a');
    return mat;
  })();

  function paintFavicon() {
    const link = $('favicon');
    if (!link) return;
    const pal = { b: '#E2653A', a: '#FFC53D', e: '#F3EEE3', h: '#FFFFFF', s: '#D5CBB6' };
    const cv = document.createElement('canvas');
    cv.width = cv.height = FAVICON_MAT.length * 2;
    const g = cv.getContext('2d');
    for (let y = 0; y < FAVICON_MAT.length; y++) {
      for (let x = 0; x < FAVICON_MAT.length; x++) {
        const c = pal[FAVICON_MAT[y][x]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(x * 2, y * 2, 2, 2);
      }
    }
    link.type = 'image/png';
    link.href = cv.toDataURL('image/png');
  }

  function applyIntroChrome() {
    viewport.classList.toggle('visitor', visitorMode);
    const t = DATA.team || {};
    if (visitorMode) {
      const n = t.members || (DATA.members ? DATA.members.length : 0);
      $('introTitle').innerHTML = '打开明叔团队<br><span>年度团队报告</span>';
      $('introSub').innerHTML = `${n} 位伙伴这一年的每一次提交、每一行代码<br>都汇成这场团队年度回顾`;
      $('startMain').textContent = '开启年度回顾 ▸';
      $('startSub').textContent = '点击开启 · 看看明叔团队的 2026';
    } else {
      $('introTitle').innerHTML = '打开你的<br><span>年度宠物蛋</span>';
      $('introSub').innerHTML = '把这一年的每一次提交、每一行代码<br>喂给它，看它破壳而出';
      $('startMain').textContent = '开始孵化 ▸';
      $('startSub').textContent = '点击开启 · 看看你的 2026';
    }
  }

  function showMember() {
    applyIntroChrome();
    if (visitorMode) {
      const t = DATA.team || {};
      $('memberName').textContent = '明叔团队';
      $('memberMeta').textContent = `${t.members || DATA.members.length} 位伙伴 · ${fmt(t.commits || 0)} 次提交 · ${fmt(t.repos || 0)} 个仓库`;
      document.title = `明叔团队 · ${DATA.year} 年度报告`;
      paintFavicon();
      syncSsoUi();
      return;
    }
    const m = member();
    $('memberName').textContent = m.name;
    $('memberMeta').textContent = `#${m.rank}/${m.members} · ${m.commits} 次提交 · ${m.activeDays} 天出勤`;
    document.title = `${m.name} · ${DATA.year} 年度宠物蛋`;
    paintFavicon();
    syncSsoUi();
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
    stopPhoto();
    stopGroupAnim();
    if (visObs) { visObs.disconnect(); visObs = null; }
    vis.hero = true; vis.photo = false; vis.group = false;
    groupState.selfClaim = null;
    groupState.online = null;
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
    startBgm();
    showReport();
  }

  /* ---------- 数据长卷文案：个人版 / 访客团队版 ---------- */
  function applyReportChrome() {
    viewport.classList.toggle('visitor', visitorMode);
    const title = (secId, html) => {
      const el = $(secId) && $(secId).querySelector('.sec-title');
      if (el) el.innerHTML = html;
    };
    if (visitorMode) {
      title('secNums', '这一年，<br>团队留下了这些数字');
      title('secRepos', '团队最常出没的<br>教室');
      title('secRhythm', '团队的 12 个月<br>能量曲线');
      title('secCalendar', '每一天<br>都有团队的印记');
      title('secBuilds', '在云平台上<br>团队按下了这些按钮');
      title('secBaihu', '在质量数据平台<br>团队守住了这些上线');
      title('secTraits', '团队年度画像<br>「<span id="rPetName2">—</span>」<em class="pet-tier-inline" id="rPetTier2"></em>');
      title('secHatch', '把这一年的能量<br>汇成年度大合影');
      $('numsCue').innerHTML = '继续下滑 · 看看团队最常出没的教室 <span>↓</span>';
      $('traitsCue').innerHTML = '数据铺垫完毕 · 继续下滑打开年度大合影 <span>↓</span>';
      if ($('rRadarK')) $('rRadarK').textContent = '五维能力 · 团队均值';
    } else {
      title('secNums', '这一年，<br>你留下了这些数字');
      title('secRepos', '最常出没的<br>教室');
      title('secRhythm', '你的 12 个月<br>能量曲线');
      title('secCalendar', '每一天<br>都有你的印记');
      title('secBuilds', '在云平台上<br>你按下了这些按钮');
      title('secBaihu', '在质量平台上<br>你守护了这些上线');
      title('secTraits', '你的年度人格<br>「<span id="rPetName2">—</span>」<em class="pet-tier-inline" id="rPetTier2"></em>');
      title('secHatch', '把这一年的能量<br>全部喂给它');
      $('numsCue').innerHTML = '继续下滑 · 看看你最常出没的教室 <span>↓</span>';
      $('traitsCue').innerHTML = '数据铺垫完毕 · 继续下滑开启孵化时刻 <span>↓</span>';
      if ($('rRadarK')) $('rRadarK').textContent = '五维能力 · 团队排名';
    }
  }

  /* ---------- 访客团队版：年度数据长卷（团队整体业绩） ---------- */
  function showTeamReport() {
    const ts = teamStats();
    const t = DATA.team || {};
    const w = ts.weilaiyun || {};
    const calTeam = ts.calendarTeam || {};
    const contribTotal = calTeam.contributions || ts.calendar.stats.contributions.total;
    const lowNoteEl = $('rLowNote');
    if (lowNoteEl) { lowNoteEl.classList.add('hidden'); lowNoteEl.textContent = ''; }

    /* 01 年度数字瓷砖 */
    const top = ts.topRepos[0] || null;
    const avgPerDay = ts.activeDays ? (ts.commits / ts.activeDays).toFixed(1) : '0';
    const calDays = calTeam.contributionDays || ts.calendar.stats.contributions.days;
    const tiles = [
      { num: ts.commits, unit: '次', label: '代码提交', note: `平均每个活跃日 ${avgPerDay} 次`, cls: 'c-orange' },
      { num: contribTotal, unit: '次', label: 'GitLab 年度贡献', note: `${calDays} 天有贡献 · 最长连续 ${ts.calendar.stats.contributions.streak || 0} 天`, cls: 'c-forest' },
      { num: ts.activeDays, unit: '天', label: '活跃出勤', note: `贡献活跃 ${calDays} 天 · ${String(DATA.calendar.windowFrom || '').slice(5)} → ${String(DATA.calendar.windowTo || DATA.dataEnd).slice(5)}`, cls: 'c-lime' },
      { num: top ? top.commits : 0, unit: '次', label: '最常提交的项目', note: top ? `${top.name} · ${top.members} 位伙伴共同提交` : '—', cls: 'c-mint' },
      { num: ts.counts.fix, unit: '次', label: '修复 Bug', note: `外加 ${fmt(ts.counts.refactor)} 次重构`, cls: 'c-violet' },
      { num: ts.counts.feat, unit: '次', label: '新功能', note: `文档 ${fmt(ts.counts.docs)} · 测试 ${fmt(ts.counts.test)}`, cls: 'c-sun' },
      { num: ts.merges, unit: '次', label: '合并提交', note: '把大家的分支收拢回家', cls: 'c-sky' },
      { num: ts.members, unit: '人', label: '团队伙伴', note: `${ts.kinds} 种年度宠物 · 全员集结`, cls: 'c-pink' },
      { num: w.builds || 0, unit: '次', label: '云平台构建', note: `发布 ${fmt(w.deploys || 0)} 次 · 成功率 ${w.builds ? pctStr((w.buildSuccess || 0) / w.builds) : '—'}`, cls: 'c-blue' },
      { num: w.deploys || 0, unit: '次', label: '云平台发布', note: `已发布 ${fmt(w.deployPublished || 0)} 次 · ${w.apps || 0} 个应用在跑`, cls: 'c-orange' },
      { num: ts.linesAdded, unit: '行', label: '写下的代码·估算', note: `删除 ${fmt(ts.linesDeleted)} 行 · 净增 ${fmt(ts.linesAdded - ts.linesDeleted)} 行`, cls: 'c-blue', wide: true },
      { num: ts.nightPct, unit: '%', label: '深夜作战占比·估算', note: '夜越深，灵感越亮', cls: 'c-orange', wide: true },
    ];
    $('rTiles').innerHTML = tiles.map((x, i) =>
      `<div class="tile ${x.cls}${x.wide ? ' wide' : ''}" style="--d:${(i * 0.05).toFixed(2)}s">
        <b><span data-count="${x.num}">${fmt(x.num)}</span><small>${esc(x.unit)}</small></b>
        <span>${esc(x.label)}</span>
        <em>${esc(x.note)}</em>
      </div>`).join('');

    /* 02 主战场 */
    if (top) {
      $('rRepoHero').innerHTML =
        `<div class="repo-hero">
          <div class="disc">#1</div>
          <div class="rh-main"><b>${esc(top.name).replace(/-/g, '-<wbr>')}</b><span>团队主战场 · 出现在 ${top.members} 位队友的年度主战场里</span></div>
          <div class="rh-num">${fmt(top.commits)}<small>次提交</small></div>
        </div>`;
      const rest = ts.topRepos.slice(1, 7);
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
    $('rRepoFoot').textContent = `全年足迹遍布 ${fmt(ts.repos)} 个仓库 · ${ts.members} 位伙伴并肩作战 · 从 ${DATA.calendar.windowFrom || '—'} 到 ${DATA.calendar.windowTo || DATA.dataEnd || '—'}`;

    /* 03 活跃节奏 */
    const monthly = ts.monthly;
    const maxM = Math.max(1, ...monthly);
    $('rMonths').innerHTML = monthly.map((v, i) => {
      const h = Math.max(3, Math.round((v / maxM) * 100));
      const best = ts.bestMonth && ts.bestMonth.month === i + 1;
      return `<div class="month-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(i * 0.045).toFixed(2)}s"><i></i><span>${i + 1}</span></div>`;
    }).join('');
    if (ts.bestMonth) {
      $('rBestMonth').textContent = `${ts.bestMonth.month} 月`;
      $('rBestMonthSub').textContent = `${fmt(ts.bestMonth.commits)} 次提交 · 全年巅峰月`;
    } else {
      $('rBestMonth').textContent = '—';
      $('rBestMonthSub').textContent = '全年平稳输出';
    }
    if (ts.bestDay) {
      $('rBestDay').textContent = String(ts.bestDay.date).slice(5);
      $('rBestDaySub').textContent = `周${ts.bestDay.weekday} · 单日 ${fmt(ts.bestDay.commits)} 次提交`;
    } else {
      $('rBestDay').textContent = '—';
      $('rBestDaySub').textContent = '暂无记录';
    }
    $('rStreak').textContent = `${ts.streak || 0} 天`;
    $('rWeekday').textContent = ts.bestWeekday || '—';
    $('rWeekdaySub').textContent = `这一天团队提交了 ${fmt(ts.bestWeekdayCommits)} 次`;
    const order = [1, 2, 3, 4, 5, 6, 0];
    const maxW = Math.max(1, ...ts.weekdays);
    $('rWeek').innerHTML = order.map((idx, k) => {
      const v = ts.weekdays[idx] || 0;
      const h = Math.max(4, Math.round((v / maxW) * 100));
      const lab = ['一', '二', '三', '四', '五', '六', '日'][k];
      const best = WK[idx] === ts.bestWeekday;
      return `<div class="week-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(k * 0.05).toFixed(2)}s"><i></i><span>${lab}</span></div>`;
    }).join('');

    /* 04 年度贡献日历（团队聚合热力图） */
    calMetric = 'contributions';
    renderCalendar({ calendar: ts.calendar });

    /* 05 年度构建与发布（云平台团队总览） */
    renderTeamBuilds(ts);

    /* 06 质量数据平台（团队质量总览） */
    renderBaihu(null);

    /* 06 团队年度画像 */
    $('rPetName2').textContent = '明叔团队';
    const tier2 = $('rPetTier2');
    if (tier2) { tier2.textContent = `${ts.members} 位伙伴`; tier2.removeAttribute('data-tier'); }
    $('rPersonaName2').textContent = '年度协同天团';
    $('rTagline2').textContent = '一个人走得快，一群人走得远。';
    $('rPetDesc').textContent = `${ts.members} 位伙伴、${ts.kinds} 种年度宠物，在 ${fmt(ts.repos)} 个仓库里写下 ${fmt(ts.commits)} 次提交——这就是明叔团队的 ${DATA.year}。`;
    $('rTraits').innerHTML = buildRadar(ts.traits, { key: '', colors: ['#2b1a66', '#b18cff'] });
    $('rTraitsNote').textContent = `${ts.members} 位伙伴五维得分均值 · 满分 5.0`;
    const topDim = ts.traits.slice().sort((a, b) => b.score - a.score)[0];
    $('rPersonaDesc').textContent = topDim
      ? `把 ${ts.members} 位伙伴的五维得分放在一起平均，团队最突出的是「${topDim.label}」（${topDim.score.toFixed(1)} 分）。每个人各有所长，拼在一起就是明叔团队这一年的完整画像。`
      : '';

    /* 07 年度大合影入口：团队能量条 + 点击进入 */
    const bars = [
      { label: '团队年度提交', value: ts.commits, unit: '次', accent: BAR_ACCENTS[1] },
      { label: 'GitLab 年度贡献', value: contribTotal, unit: '次', accent: BAR_ACCENTS[0] },
      { label: '云平台构建', value: w.builds || 0, unit: '次', accent: BAR_ACCENTS[3] },
      { label: '云平台发布', value: w.deploys || 0, unit: '次', accent: BAR_ACCENTS[4] },
      { label: '上线应用', value: w.apps || 0, unit: '个', accent: BAR_ACCENTS[6] },
      { label: '并肩伙伴', value: ts.members, unit: '人', accent: BAR_ACCENTS[9] },
    ];
    $('eBars').innerHTML = bars.map((b, i) =>
      `<div class="ebar" style="--acc:${b.accent};--d:${(i * 0.04).toFixed(2)}s">
        <div class="eb-top"><span class="eb-lab">${esc(b.label)}</span><span class="eb-val">${fmt(b.value)}<small>${esc(b.unit)}</small></span></div>
        <div class="eb-track"><i class="eb-fill" style="width:100%"></i></div>
      </div>`).join('');
    hatchBars = [];
    $('eggHold').textContent = '打开年度大合影 ▸';
    $('eTotal').style.width = '0%';
    $('hatchHint').textContent = '';
    $('secHatch').classList.remove('hatching');
    $('hatchZone').classList.remove('holding');

    setEggStage(0);
    showOnly('reportOv');
    setupReveal('reportScroll', []);
    sfx('start');
  }

  /* ---------- 05 年度构建与发布（访客团队版：云平台总览） ---------- */
  function renderTeamBuilds(ts) {
    const body = $('rBuildBody');
    if (!body) return;
    const t = ts.weilaiyun || {};
    const rate = (a, b) => b ? pctStr(a / b) : '—';
    const topD = t.topDeployApps || [];
    const maxD = Math.max(1, ...topD.map(x => x.deploys || 0));
    const rows = (list, key, max) => list.map((x, i) =>
      `<div class="barrow" style="--d:${(i * 0.1).toFixed(2)}s">
        <span class="lab">${esc(x.name)}</span>
        <div class="track"><i class="fill" style="--w:${Math.max(8, Math.round(((x[key] || 0) / max) * 100))}%"></i></div>
        <span class="val">${fmt(x[key] || 0)}</span>
      </div>`).join('');
    body.innerHTML = `
      <div class="build-hero">
        <div class="bh-cell">
          <span class="bh-k">构建 BUILD</span>
          <b><span data-count="${t.builds || 0}">${fmt(t.builds || 0)}</span><small>次</small></b>
          <em>成功 ${fmt(t.buildSuccess || 0)} · 成功率 ${rate(t.buildSuccess, t.builds)}</em>
        </div>
        <div class="bh-cell">
          <span class="bh-k">发布 DEPLOY</span>
          <b><span data-count="${t.deploys || 0}">${fmt(t.deploys || 0)}</span><small>次</small></b>
          <em>已发布 ${fmt(t.deployPublished || 0)} · 成功率 ${rate(t.deployPublished, t.deploys)}</em>
        </div>
      </div>
      <div class="build-grid">
        <div class="bg-card" style="--d:.05s"><div class="bg-k">覆盖应用</div><div class="bg-v">${fmt(t.apps || 0)}</div><div class="bg-s">${t.teams || 0} 个团队 · ${t.membersActive || 0} 位伙伴活跃</div></div>
        <div class="bg-card" style="--d:.1s"><div class="bg-k">构建成功率</div><div class="bg-v">${rate(t.buildSuccess, t.builds)}</div><div class="bg-s">${fmt(t.buildSuccess || 0)} / ${fmt(t.builds || 0)} 次成功</div></div>
        <div class="bg-card" style="--d:.15s"><div class="bg-k">发布成功率</div><div class="bg-v">${rate(t.deployPublished, t.deploys)}</div><div class="bg-s">${fmt(t.deployPublished || 0)} / ${fmt(t.deploys || 0)} 次已发布</div></div>
        <div class="bg-card" style="--d:.2s"><div class="bg-k">数据截至</div><div class="bg-v" style="font-size:5.2cqw">${esc(String(t.dataEnd || '—').slice(5))}</div><div class="bg-s">云构建平台</div></div>
      </div>
      <div class="build-chart-card" style="--d:.24s">
        <div class="bc-head"><span>最常发布的应用</span><span class="bc-legend">发布次数</span></div>
        <div class="barrows" style="margin-top:2.4cqw">${rows(topD, 'deploys', maxD)}</div>
      </div>
      <div class="build-foot">${t.teams || 0} 个团队 · ${fmt(t.apps || 0)} 个应用 · 全年 ${fmt(t.builds || 0)} 次构建 / ${fmt(t.deploys || 0)} 次发布 · ${t.membersActive || 0} 位伙伴在云端并肩作战<br>数据截至 ${t.dataEnd || '—'}</div>`;
  }

  /* ---------- 06 质量数据平台（个人 + 团队质量记录） ---------- */
  function renderBaihu(m) {
    const body = $('rBaihuBody');
    if (!body) return;
    const bh = DATA.baihu;
    if (!bh) { body.innerHTML = ''; return; }
    const t = bh.team || {};
    const p = (m && m.baihu) || null;
    const active = !!(p && p.active);
    const dataEnd = bh.dataEnd || '—';

    /* 个人质量足迹 */
    let meHtml = '';
    if (m) {
      if (active) {
        const cells = [];
        const add = (val, unit, label, note) => { if (val > 0) cells.push({ val, unit, label, note }); };
        add(p.testcases, '条', '测试用例', `${p.testcaseVersions || 1} 个版本 · ${p.testcaseMonths || 1} 个月`);
        add(p.releaseAsTester, '次', '上线验收', p.servicesAsTester.length ? `验收 ${p.servicesAsTester.length} 个服务` : '替上线把好最后一关');
        add(p.releaseAsDev, '次', '开发上线', p.servicesAsDev.length ? `守护 ${p.servicesAsDev.length} 个服务` : '把代码送到线上');
        add(p.publishCount, '次', '发布上线', p.publishApps.length ? `覆盖 ${p.publishApps.length} 个应用` : '按下发布按钮');
        add(p.smokeExecutions, '次', '冒烟执行', p.smokeCases > 0 ? `编写冒烟用例 ${fmt(p.smokeCases)} 个` : '每次上线前先跑一遍');
        add(p.bugs, '个', '提交 Bug', p.p0Issues > 0 ? `其中 P0 ${fmt(p.p0Issues)} 个` : '帮上线提前排雷');
        add(p.prdCreated, '份', '需求 PRD', (p.prdRdHours || p.prdQaHours) > 0 ? `研发评估 ${fmt(p.prdRdHours || 0)}h · 测试 ${fmt(p.prdQaHours || 0)}h` : '质量平台需求管理');
        add(p.aiTestcases, '条', 'AI 用例', (p.smartRequirements || p.functionalCoverage) > 0 ? `智能需求 ${fmt(p.smartRequirements || 0)} 个 · 功能覆盖 ${fmt(p.functionalCoverage || 0)}` : '质量平台 AI 测试');
        const picked = cells.sort((a, b) => b.val - a.val).slice(0, 6);
        const svcMap = new Map();
        for (const s of [...(p.servicesAsDev || []), ...(p.servicesAsTester || [])]) {
          if (!s || !s.name) continue;
          const cur = svcMap.get(s.name) || { name: s.name, count: 0 };
          cur.count += s.count || 0;
          svcMap.set(s.name, cur);
        }
        const svc = Array.from(svcMap.values()).sort((a, b) => b.count - a.count).slice(0, 3);
        const svcHtml = svc.length
          ? `<div class="bh-me-svc">最常守护：${svc.map(s => `<b>${esc(s.name)}</b> ${fmt(s.count)} 次`).join(' · ')}</div>` : '';
        meHtml = `
          <div class="bh-me" style="--d:.03s">
            <div class="bh-me-head"><b>你的质量足迹 · ${DATA.year}</b><span>质量数据截至 ${esc(dataEnd)}</span></div>
            <div class="bh-me-grid">${picked.map(c =>
              `<div class="bh-me-cell"><span class="k">${esc(c.label)}</span><b><span data-count="${c.val}">${fmt(c.val)}</span><small>${esc(c.unit)}</small></b><em>${esc(c.note)}</em></div>`).join('')}</div>
            ${svcHtml}
          </div>`;
      } else {
        meHtml = `
          <div class="build-empty" style="--d:.03s">
            <b>今年你的质量记录不多</b>
            <p>你今年在质量数据平台上暂无测试 / 发布记录，下面一起看看团队这一年在质量防线上留下的成绩。</p>
          </div>`;
      }
    }

    /* 团队质量总览 */
    const teamHero = `
      <div class="bh-team-k">${m ? '团队在质量平台上' : '团队在质量数据平台上'}</div>
      <div class="build-hero">
        <div class="bh-cell" style="--d:.06s">
          <span class="bh-k">测试用例 TESTCASE</span>
          <b><span data-count="${t.testcases || 0}">${fmt(t.testcases || 0)}</span><small>条</small></b>
          <em>${fmt(t.testcaseCreators || 0)} 人创建 · 覆盖 ${fmt(t.testcaseVersions || 0)} 个版本</em>
        </div>
        <div class="bh-cell" style="--d:.1s">
          <span class="bh-k">上线守护 RELEASE</span>
          <b><span data-count="${(t.releaseAsDev || 0) + (t.releaseAsTester || 0)}">${fmt((t.releaseAsDev || 0) + (t.releaseAsTester || 0))}</span><small>次</small></b>
          <em>开发上线 ${fmt(t.releaseAsDev || 0)} · 测试验收 ${fmt(t.releaseAsTester || 0)}</em>
        </div>
      </div>
      <div class="build-grid">
        <div class="bg-card" style="--d:.14s"><div class="bg-k">冒烟执行</div><div class="bg-v">${fmt(t.smokeExecutions || 0)}</div><div class="bg-s">${fmt(t.smokeCases || 0)} 个冒烟用例 · ${fmt(t.smokeReports || 0)} 份报告</div></div>
        <div class="bg-card" style="--d:.18s"><div class="bg-k">提交 Bug</div><div class="bg-v">${fmt(t.bugs || 0)}</div><div class="bg-s">其中 P0 ${fmt(t.p0Issues || 0)} 个 · 守好上线底线</div></div>
        <div class="bg-card" style="--d:.22s"><div class="bg-k">需求 PRD</div><div class="bg-v">${fmt(t.prdCreated || 0)}</div><div class="bg-s">研发评估 ${fmt(t.prdRdHours || 0)}h · 测试 ${fmt(t.prdQaHours || 0)}h</div></div>
        <div class="bg-card" style="--d:.26s"><div class="bg-k">AI 用例</div><div class="bg-v">${fmt(t.aiTestcases || 0)}</div><div class="bg-s">智能需求 ${fmt(t.smartRequirements || 0)} 个 · 功能覆盖 ${fmt(t.functionalCoverage || 0)}</div></div>
      </div>`;

    const foot = `${fmt(t.membersActive || 0)} / ${fmt(t.members || 0)} 位伙伴在质量平台留下记录 · ${fmt(t.testcases || 0)} 条测试用例 · ${fmt((t.releaseAsDev || 0) + (t.releaseAsTester || 0))} 次上线守护<br>质量数据截至 ${esc(dataEnd)} · 覆盖 ${fmt(t.servicesAsDev || 0)} 个开发服务 / ${fmt(t.servicesAsTester || 0)} 个验收服务`;

    body.innerHTML = meHtml + teamHero + `<div class="build-foot">${foot}</div>`;
  }

  /* ---------- 年度数据长卷 ---------- */
  function showReport() {
    state.screen = 'report';
    syncEggX();
    applyReportChrome();
    if (visitorMode) { showTeamReport(); return; }
    const m = member();
    const f = m.fun;
    const ts = teamStats();
    const low = isLowData(m);
    const w = m.weilaiyun || { active: false };
    const t = DATA.weilaiyun || {};
    const calSt = contribStats(m);
    const contribNum = calSt.total || 0;
    const top = (m.topRepos && m.topRepos[0]) || null;
    const teamTop = ts.topRepos[0] || null;
    const teamCalDays = (ts.calendarTeam && ts.calendarTeam.contributionDays) || ts.calendar.stats.contributions.days;
    const bm = m.baihu || null;
    const bht = (DATA.baihu && DATA.baihu.team) || {};
    const bhActive = !!(bm && bm.active);
    const qa = low && bhActive;

    /* 低数据成员：补充团队数据的说明 + 标题调整 */
    if (low) setSecTitle('secNums', '这一年，<br>你和团队留下这些数字');
    const useTeamRepos = (low || !top) && !!teamTop;
    if (useTeamRepos) {
      setSecTitle('secRepos', '团队最常出没的<br>教室');
      $('numsCue').innerHTML = '继续下滑 · 看看团队最常出没的教室 <span>↓</span>';
    }
    const useTeamRhythm = low;
    if (useTeamRhythm) setSecTitle('secRhythm', '团队的 12 个月<br>能量曲线');
    const calSrc = calendarSource();
    const useTeamCal = !!(calSrc && calSrc.teamFallback);
    if (useTeamCal) setSecTitle('secCalendar', '每一天<br>都有团队的印记');
    if (low && (!w.active || !w.deploys)) setSecTitle('secBuilds', '在云平台上<br>团队按下了这些按钮');
    if (low && !bhActive) setSecTitle('secBaihu', '在质量数据平台<br>团队守住了这些上线');

    const lowNoteEl = $('rLowNote');
    if (lowNoteEl) {
      lowNoteEl.classList.toggle('hidden', !low);
      lowNoteEl.textContent = low
        ? (bhActive
            ? '你今年的代码提交不多，主战场在质量数据平台——下面把你的质量记录与团队年度数据放在一起展示。'
            : '今年你的个人提交记录较少，部分数据用明叔团队年度数据为你补充，一起看看这一年的成绩。')
        : '';
    }
    const beatbarEl = $('rBeatbar');
    if (beatbarEl) beatbarEl.classList.toggle('hidden', low);

    /* 低提交 + 质量活跃成员（测试老师等）：用个人质量记录替换 GitLab 空白位 */
    const bhTiles = qa ? {
      fix: bm.smokeExecutions > 0
        ? { num: bm.smokeExecutions, unit: '次', label: '冒烟执行', note: (bm.smokeCases > 0 ? `编写冒烟用例 ${fmt(bm.smokeCases)} 个` : '上线前先跑一遍') + ' · 质量平台', cls: 'c-violet' }
        : null,
      feat: bm.releaseAsTester > 0
        ? { num: bm.releaseAsTester, unit: '次', label: '上线验收', note: `${bm.servicesAsTester.length || '多'} 个服务 · 替上线把好最后一关`, cls: 'c-sun' }
        : null,
      merge: bm.bugs > 0
        ? { num: bm.bugs, unit: '个', label: '提交 Bug', note: (bm.p0Issues > 0 ? `其中 P0 ${fmt(bm.p0Issues)} 个` : '帮上线提前排雷') + ' · 质量平台', cls: 'c-sky' }
        : null,
      lines: bm.prdCreated > 0
        ? { num: bm.prdCreated, unit: '份', label: '需求 PRD', note: ((bm.prdRdHours || bm.prdQaHours) > 0 ? `研发评估 ${fmt(bm.prdRdHours || 0)}h · 测试评估 ${fmt(bm.prdQaHours || 0)}h · 质量平台` : '质量平台需求管理'), cls: 'c-blue', wide: true }
        : null,
      night: bm.aiTestcases > 0
        ? { num: bm.aiTestcases, unit: '条', label: 'AI 用例', note: ((bm.smartRequirements || bm.functionalCoverage) > 0 ? `智能需求 ${fmt(bm.smartRequirements || 0)} 个 · 功能覆盖 ${fmt(bm.functionalCoverage || 0)} · 质量平台` : '质量平台 AI 测试'), cls: 'c-orange', wide: true }
        : null,
    } : {};

    /* 01 年度数字瓷砖 */
    const tiles = [
      (low && !m.commits)
        ? { num: ts.commits, unit: '次', label: '团队代码提交', note: `平均每个活跃日 ${(ts.commits / Math.max(1, ts.activeDays)).toFixed(1)} 次 · 团队数据补充`, cls: 'c-orange' }
        : { num: m.commits, unit: '次', label: '代码提交', note: `平均每个活跃日 ${f.avgPerDay} 次`, cls: 'c-orange' },
      (low && !contribNum)
        ? { num: teamContribTotal(ts), unit: '次', label: '团队年度贡献', note: `GitLab 贡献日历口径 · ${teamCalDays} 天有贡献 · 团队数据补充`, cls: 'c-forest' }
        : { num: contribNum, unit: '次', label: 'GitLab 年度贡献', note: `${calSt.days} 天有贡献 · 最长连续 ${calSt.streak} 天`, cls: 'c-forest' },
      (low && !m.activeDays)
        ? { num: ts.activeDays, unit: '天', label: '团队活跃出勤', note: `贡献活跃 ${teamCalDays} 天 · 团队数据补充`, cls: 'c-lime' }
        : { num: m.activeDays, unit: '天', label: '活跃出勤', note: low ? `活跃 ${m.activeDays} 天 · ${String(m.firstDay).slice(5)} → ${String(m.lastDay).slice(5)}` : `出勤率 ${f.activePct}% · ${String(m.firstDay).slice(5)} → ${String(m.lastDay).slice(5)}`, cls: 'c-lime' },
      (low && !top)
        ? { num: teamTop ? teamTop.commits : 0, unit: '次', label: '团队最常提交的项目', note: teamTop ? `${teamTop.name} · ${teamTop.members} 位伙伴共同提交` : '—', cls: 'c-mint' }
        : { num: top ? top.commits : 0, unit: '次', label: '最常提交的项目', note: top ? `${top.name} · 共探索 ${m.repoCount} 个仓库` : '今年暂无仓库记录', cls: 'c-mint' },
      bhTiles.fix || ((low && !m.counts.fix)
        ? { num: ts.counts.fix, unit: '次', label: '团队修复 Bug', note: `外加 ${fmt(ts.counts.refactor)} 次重构 · 团队数据补充`, cls: 'c-violet' }
        : { num: m.counts.fix, unit: '次', label: '修复 Bug', note: `外加 ${m.counts.refactor} 次重构`, cls: 'c-violet' }),
      bhTiles.feat || ((low && !m.counts.feat)
        ? { num: ts.counts.feat, unit: '次', label: '团队新功能', note: `文档 ${fmt(ts.counts.docs)} · 测试 ${fmt(ts.counts.test)} · 团队数据补充`, cls: 'c-sun' }
        : { num: m.counts.feat, unit: '次', label: '新功能', note: `文档 ${m.counts.docs} · 测试 ${m.counts.test}`, cls: 'c-sun' }),
      bhTiles.merge || ((low && !m.merges)
        ? { num: ts.merges, unit: '次', label: '团队合并提交', note: '把大家的分支收拢回家 · 团队数据补充', cls: 'c-sky' }
        : { num: m.merges, unit: '次', label: '合并提交', note: '把大家的分支收拢回家', cls: 'c-sky' }),
      (low && !m.quality.value)
        ? { num: ts.members, unit: '人', label: '团队并肩伙伴', note: `${ts.kinds} 种年度宠物 · 全员集结 · 团队数据补充`, cls: 'c-pink' }
        : { num: m.quality.value, unit: shortUnit(m.quality), label: m.quality.label, note: m.quality.source + (m.quality.sourceEnd ? ' · 截至 ' + m.quality.sourceEnd : ''), cls: 'c-pink' },
      low
        ? { num: t.builds || 0, unit: '次', label: '团队云平台构建', note: `你今年构建 ${fmt(w.builds || 0)} 次 · 成功 ${fmt(t.buildSuccess || 0)} 次 · 团队数据补充`, cls: 'c-blue' }
        : w.active
          ? { num: w.builds, unit: '次', label: '云平台构建', note: `发布 ${fmt(w.deploys)} 次 · 成功 ${fmt(w.buildSuccess)} 次`, cls: 'c-blue' }
          : { num: t.builds || 0, unit: '次', label: '团队云平台构建', note: `你今年暂无构建记录 · 团队发布 ${fmt(t.deploys || 0)} 次`, cls: 'c-blue' },
      low
        ? { num: t.deploys || 0, unit: '次', label: '团队云平台发布', note: `你今年发布 ${fmt(w.deploys || 0)} 次 · ${t.apps || 0} 个应用在跑 · 团队数据补充`, cls: 'c-orange' }
        : w.active
          ? { num: w.deploys, unit: '次', label: '云平台发布', note: `已发布 ${fmt(w.deployPublished)} 次 · ${w.deployApps || 0} 个应用`, cls: 'c-orange' }
          : { num: t.deploys || 0, unit: '次', label: '团队云平台发布', note: `你今年暂无发布记录 · 团队 ${t.apps || 0} 个应用在跑`, cls: 'c-orange' },
      bhTiles.lines || ((low && !f.linesAdded)
        ? { num: ts.linesAdded, unit: '行', label: '团队写下的代码·估算', note: `删除 ${fmt(ts.linesDeleted)} 行 · 净增 ${fmt(ts.linesAdded - ts.linesDeleted)} 行 · 团队数据补充`, cls: 'c-blue', wide: true }
        : { num: f.linesAdded, unit: '行', label: '写下的代码·估算', note: `删除 ${fmt(f.linesDeleted)} 行 · 净增 ${fmt(f.linesAdded - f.linesDeleted)} 行`, cls: 'c-blue', wide: true }),
      bhTiles.night || ((low && !m.commits)
        ? { num: ts.nightPct, unit: '%', label: '团队深夜作战占比·估算', note: '夜越深，灵感越亮 · 团队数据补充', cls: 'c-orange', wide: true }
        : { num: f.nightPct, unit: '%', label: '深夜作战占比·估算', note: '夜越深，灵感越亮', cls: 'c-orange', wide: true }),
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
    const repoData = useTeamRepos
      ? { top: teamTop, rest: ts.topRepos.slice(1, 7), isTeam: true }
      : { top, rest: top ? m.topRepos.slice(1) : [], isTeam: false };
    if (repoData.top) {
      const rt = repoData.top;
      const share = Math.round((rt.commits / Math.max(1, m.commits)) * 100);
      $('rRepoHero').innerHTML =
        `<div class="repo-hero">
          <div class="disc">#1</div>
          <div class="rh-main"><b>${esc(rt.name).replace(/-/g, '-<wbr>')}</b><span>${repoData.isTeam ? `团队主战场 · 出现在 ${rt.members} 位队友的年度主战场里` : `主力教室 · 全年 ${share}% 的提交发生在这里`}</span></div>
          <div class="rh-num">${fmt(rt.commits)}<small>次提交</small></div>
        </div>`;
      $('rRepoBars').innerHTML = repoData.rest.map((r, i) =>
        `<div class="barrow" style="--d:${(i * 0.12).toFixed(2)}s">
          <span class="lab">${esc(r.name)}</span>
          <div class="track"><i class="fill" style="--w:${Math.max(8, Math.round((r.commits / Math.max(1, rt.commits)) * 100))}%"></i></div>
          <span class="val">${fmt(r.commits)}</span>
        </div>`).join('');
    } else {
      $('rRepoHero').innerHTML = '';
      $('rRepoBars').innerHTML = '';
    }
    $('rRepoFoot').textContent = repoData.isTeam
      ? `今年你的个人仓库记录较少，这里展示团队主战场 · 全年足迹遍布 ${fmt(ts.repos)} 个仓库 · ${ts.members} 位伙伴并肩作战`
      : `全年足迹遍布 ${m.repoCount} 个仓库 · 从 ${m.firstDay || '—'} 到 ${m.lastDay || '—'}`;

    /* 03 活跃节奏 */
    const wdIdx = WK.indexOf(m.bestWeekday);
    const rhythm = useTeamRhythm
      ? { monthly: ts.monthly, weekdays: ts.weekdays, bestMonth: ts.bestMonth, bestDay: ts.bestDay, bestWeekday: ts.bestWeekday, bestWdCommits: ts.bestWeekdayCommits, streak: ts.streak || 0, team: true }
      : {
          monthly: m.monthly && m.monthly.length === 12 ? m.monthly : Array(12).fill(0),
          weekdays: Array.isArray(m.weekdays) && m.weekdays.length === 7 ? m.weekdays : Array(7).fill(0),
          bestMonth: m.bestMonth, bestDay: m.bestDay, bestWeekday: m.bestWeekday,
          bestWdCommits: wdIdx >= 0 ? m.weekdays[wdIdx] : 0, streak: m.streak || 0, team: false,
        };
    const monthly = rhythm.monthly;
    const maxM = Math.max(1, ...monthly);
    $('rMonths').innerHTML = monthly.map((v, i) => {
      const h = Math.max(3, Math.round((v / maxM) * 100));
      const best = rhythm.bestMonth && rhythm.bestMonth.month === i + 1;
      return `<div class="month-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(i * 0.045).toFixed(2)}s"><i></i><span>${i + 1}</span></div>`;
    }).join('');
    if (rhythm.bestMonth) {
      $('rBestMonth').textContent = `${rhythm.bestMonth.month} 月`;
      $('rBestMonthSub').textContent = `${fmt(rhythm.bestMonth.commits)} 次提交 · ${rhythm.team ? '团队全年巅峰月' : '全年巅峰月'}`;
    } else {
      $('rBestMonth').textContent = '—';
      $('rBestMonthSub').textContent = rhythm.team ? '团队全年平稳输出' : '全年平稳输出';
    }
    if (rhythm.bestDay) {
      $('rBestDay').textContent = String(rhythm.bestDay.date).slice(5);
      $('rBestDaySub').textContent = `周${rhythm.bestDay.weekday} · 单日 ${rhythm.bestDay.commits} 次提交`;
    } else {
      $('rBestDay').textContent = '—';
      $('rBestDaySub').textContent = '暂无记录';
    }
    $('rStreak').textContent = `${rhythm.streak || 0} 天`;
    $('rWeekday').textContent = rhythm.bestWeekday || '—';
    $('rWeekdaySub').textContent = rhythm.bestWeekday && rhythm.bestWdCommits
      ? `这一天${rhythm.team ? '团队' : '你'}提交了 ${fmt(rhythm.bestWdCommits)} 次`
      : (rhythm.team ? '团队一周里的主场' : '一周里你的主场');

    const order = [1, 2, 3, 4, 5, 6, 0];
    const maxW = Math.max(1, ...rhythm.weekdays);
    $('rWeek').innerHTML = order.map((idx, k) => {
      const v = rhythm.weekdays[idx] || 0;
      const h = Math.max(4, Math.round((v / maxW) * 100));
      const lab = ['一', '二', '三', '四', '五', '六', '日'][k];
      const best = WK[idx] === rhythm.bestWeekday;
      return `<div class="week-col${best ? ' best' : ''}" style="--h:${h}%;--d:${(k * 0.05).toFixed(2)}s"><i></i><span>${lab}</span></div>`;
    }).join('');

    /* 04 年度贡献日历（GitLab 热力图） */
    calMetric = 'contributions';
    renderCalendar(calSrc);

    /* 05 年度构建与发布（云平台） */
    renderBuilds(m);

    /* 06 质量数据平台（个人 + 团队） */
    renderBaihu(m);

    /* 06 年度人格 */
    const per = personaFor(m);
    $('rPetName2').textContent = m.pet.name;
    setPetTier($('rPetTier2'), m.pet);
    $('rPersonaName2').textContent = per.name;
    $('rTagline2').textContent = per.tagline;
    $('rPetDesc').textContent = m.pet.desc;
    $('rTraits').innerHTML = buildRadar(per.traits, per.fallback ? { key: '', colors: ['#2b1a66', '#b18cff'] } : m.persona);
    $('rTraitsNote').textContent = per.fallback
      ? (bhActive
          ? '五维来自 GitLab 提交，你今年的主战场在质量平台，这里展示团队五维均值 · 满分 5.0'
          : '你今年的个人提交较少，展示团队五维均值 · 满分 5.0')
      : '五维得分 = 团队内排名换算 · 第 1 名 5.0，末位 0.0（并列同分）';
    $('rPersonaDesc').textContent = per.desc;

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

  /* ---------- 04 年度贡献日历（GitLab 热力图） ---------- */
  let calMetric = 'contributions';
  const CAL_DAY = 86400000;
  function parseUTCDay(s) {
    const p = String(s).split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  }
  function utcDayStr(d) { return d.toISOString().slice(0, 10); }
  function calendarLayout() {
    const year = DATA.year;
    const from = `${year}-01-01`;
    const to = (DATA.calendar && DATA.calendar.windowTo) || DATA.dataEnd || `${year}-12-31`;
    const first = parseUTCDay(from);
    const last = parseUTCDay(to);
    const start = new Date(first.getTime() - first.getUTCDay() * CAL_DAY);
    const end = new Date(last.getTime() + (6 - last.getUTCDay()) * CAL_DAY);
    const cells = [];
    for (let t = start.getTime(); t <= end.getTime(); t += CAL_DAY) {
      const d = new Date(t);
      const ds = utcDayStr(d);
      cells.push({ date: ds, inYear: ds >= from && ds <= to });
    }
    const weeks = Math.ceil(cells.length / 7);
    return { year, from, to, start, end, weeks, cells };
  }
  function calThresholds(values) {
    const pos = values.filter(v => v > 0).sort((a, b) => a - b);
    if (!pos.length) return [0, 0, 0];
    const q = p => pos[Math.min(pos.length - 1, Math.floor(p * pos.length))];
    return [q(0.25), q(0.5), q(0.75)];
  }
  function renderCalendar(m) {
    const grid = $('rCalGrid'), months = $('rCalMonths');
    if (!grid || !months) return;
    const lay = calendarLayout();
    const cal = m.calendar || { contributions: {}, commits: {}, stats: {} };
    const metric = calMetric === 'commits' ? 'commits' : 'contributions';
    const isC = metric === 'commits';
    const map = cal[metric] || {};
    const th = calThresholds(Object.values(map));
    const unit = isC ? '次提交' : '次贡献';

    grid.style.gridTemplateColumns = `repeat(${lay.weeks}, minmax(0, 1fr))`;
    months.style.gridTemplateColumns = `repeat(${lay.weeks}, minmax(0, 1fr))`;

    const mlabels = [];
    for (let mo = 1; mo <= 12; mo++) {
      const d = new Date(Date.UTC(lay.year, mo - 1, 1));
      const idx = Math.round((d.getTime() - lay.start.getTime()) / CAL_DAY);
      const col = Math.floor(idx / 7) + 1;
      mlabels.push(`<span style="grid-column:${col} / span 2">${mo}月</span>`);
    }
    months.innerHTML = mlabels.join('');

    grid.innerHTML = lay.cells.map(c => {
      if (!c.inYear) return '<i class="cal-cell blank"></i>';
      const v = map[c.date] || 0;
      let lv = 0;
      if (v > 0) lv = v <= th[0] ? 1 : v <= th[1] ? 2 : v <= th[2] ? 3 : 4;
      return `<i class="cal-cell lv${lv}" title="${c.date} · ${fmt(v)} ${unit}"></i>`;
    }).join('');

    const stats = (cal.stats && cal.stats[metric]) || { total: 0, days: 0, streak: 0, bestDay: null };
    $('rCalTotalK').textContent = isC ? '年度提交' : '年度贡献';
    $('rCalDaysK').textContent = isC ? '提交活跃天' : '贡献活跃天';
    $('rCalStreakK').textContent = isC ? '最长连续提交' : '最长连续贡献';
    $('rCalTotal').dataset.count = String(stats.total);
    $('rCalTotal').textContent = fmt(stats.total);
    $('rCalDays').dataset.count = String(stats.days);
    $('rCalDays').textContent = fmt(stats.days);
    $('rCalStreak').dataset.count = String(stats.streak);
    $('rCalStreak').textContent = fmt(stats.streak);
    if (stats.bestDay) {
      $('rCalBest').textContent = stats.bestDay.date.slice(5);
      $('rCalBestSub').textContent = `${fmt(stats.bestDay.value)} ${unit}`;
    } else {
      $('rCalBest').textContent = '—';
      $('rCalBestSub').textContent = '暂无记录';
    }

    const tabs = $('rCalTabs');
    if (tabs) tabs.querySelectorAll('.cal-tab').forEach(b => {
      const on = b.dataset.metric === metric;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    $('rCalNote').textContent = isC
      ? '提交口径：2026 年全部提交（不含 merge 提交）'
      : 'GitLab 贡献日历口径：Push · Merge Request · Issue · Comment';
    const daysInYear = Math.round((parseUTCDay(`${lay.year}-12-31`) - parseUTCDay(`${lay.year}-01-01`)) / CAL_DAY) + 1;
    const pct = daysInYear ? Math.round((stats.days / daysInYear) * 100) : 0;
    $('rCalFoot').textContent = `${lay.year} 年 ${daysInYear} 天里，${visitorMode || m.teamFallback ? '团队' : '你'}有 ${stats.days} 天${isC ? '提交了代码' : '留下了贡献'} · 占比 ${pct}% · 数据截至 ${lay.to}`;
  }

  /* ---------- 05 年度构建与发布（云平台） ---------- */
  function pctStr(v) { return (v * 100).toFixed(1) + '%'; }
  function renderBuilds(m) {
    const body = $('rBuildBody');
    if (!body) return;
    const w = m.weilaiyun || { active: false };
    const t = DATA.weilaiyun || {};

    const low = isLowData(m);
    const teamView = !w.active || (low && !w.deploys);
    if (teamView) {
      const personalNote = w.active
        ? `你今年在云平台上构建了 ${fmt(w.builds)} 次，暂无发布记录。下面一起看看团队今年在云平台上留下的成绩。`
        : (low
            ? (m.commits ? `你写下的 ${fmt(m.commits)} 次提交，已经给了代码最好的去向。下面一起看看团队今年在云平台上留下的成绩。` : '你今年还没有在云平台上按下构建按钮——不过团队在云上很忙，下面一起看看大家的成绩。')
            : `云平台上暂无你的构建 / 发布记录。你写下的 ${fmt(m.commits)} 次提交，已经给了代码最好的去向。`);
      body.innerHTML = `
        <div class="build-empty">
          <b>${low ? '今年你的云平台记录较少' : '今年你的主场在代码里'}</b>
          <p>${personalNote}</p>
        </div>
        <div class="build-team">
          <div class="bt-k">团队今年在云平台上</div>
          <div class="bt-grid">
            <div><b data-count="${t.builds || 0}">${fmt(t.builds || 0)}</b><span>次构建</span></div>
            <div><b data-count="${t.deploys || 0}">${fmt(t.deploys || 0)}</b><span>次发布</span></div>
            <div><b data-count="${t.apps || 0}">${fmt(t.apps || 0)}</b><span>个应用</span></div>
            <div><b data-count="${t.teams || 0}">${fmt(t.teams || 0)}</b><span>个团队</span></div>
          </div>
          <div class="bt-foot">构建成功率 ${t.builds ? pctStr(t.buildSuccess / t.builds) : '—'} · 发布成功率 ${t.deploys ? pctStr(t.deployPublished / t.deploys) : '—'} · 数据截至 ${t.dataEnd || '—'}</div>
        </div>`;
      return;
    }

    const monthly = w.monthly || {};
    const months = [];
    for (let i = 1; i <= 12; i++) {
      const k = `${DATA.year}-${String(i).padStart(2, '0')}`;
      const mv = monthly[k] || { builds: 0, deploys: 0 };
      months.push({ i, builds: mv.builds || 0, deploys: mv.deploys || 0 });
    }
    const maxM = Math.max(1, ...months.map(x => Math.max(x.builds, x.deploys)));
    const bars = months.map((x, idx) => {
      const hb = x.builds > 0 ? Math.max(6, Math.round((x.builds / maxM) * 100)) : 0;
      const hd = x.deploys > 0 ? Math.max(6, Math.round((x.deploys / maxM) * 100)) : 0;
      return `<div class="bm-col" style="--d:${(idx * 0.035).toFixed(2)}s">
        <div class="bm-bars"><i class="bm-b" style="--h:${hb}%"></i><i class="bm-d" style="--h:${hd}%"></i></div>
        <span>${x.i}</span>
      </div>`;
    }).join('');

    const topB = w.topBuildApp, topD = w.topDeployApp;
    const teamTotal = (t.builds || 0) + (t.deploys || 0);
    const share = teamTotal ? Math.round(((w.builds + w.deploys) / teamTotal) * 1000) / 10 : 0;
    const foot = [];
    if (topB) foot.push(`最常构建「${esc(topB.name)}」${fmt(topB.count)} 次`);
    if (topD) foot.push(`最常发布「${esc(topD.name)}」${fmt(topD.count)} 次`);
    foot.push(`团队 ${t.teams || 0} 个团队 · ${fmt(t.apps || 0)} 个应用 · 全年 ${fmt(t.builds || 0)} 次构建 / ${fmt(t.deploys || 0)} 次发布`);
    foot.push(isLowData(m)
      ? `团队 ${t.membersActive || 0} 位伙伴在云端并肩作战 · 数据截至 ${t.dataEnd || '—'}`
      : `你贡献了团队 ${share}% 的构建与发布 · 数据截至 ${t.dataEnd || '—'}`);

    const appCover = Math.max(w.buildApps || 0, w.deployApps || 0);
    body.innerHTML = `
      <div class="build-hero">
        <div class="bh-cell">
          <span class="bh-k">构建 BUILD</span>
          <b><span data-count="${w.builds}">${fmt(w.builds)}</span><small>次</small></b>
          <em>成功 ${fmt(w.buildSuccess)} · 失败 ${fmt(w.buildFailure)} · 取消 ${fmt(w.buildCancel)}</em>
        </div>
        <div class="bh-cell">
          <span class="bh-k">发布 DEPLOY</span>
          <b><span data-count="${w.deploys}">${fmt(w.deploys)}</span><small>次</small></b>
          <em>已发布 ${fmt(w.deployPublished)} · 终止 ${fmt(w.deployTerminated)}${w.deployRollback ? ' · 回滚 ' + fmt(w.deployRollback) : ''}</em>
        </div>
      </div>
      <div class="build-grid">
        <div class="bg-card" style="--d:.05s"><div class="bg-k">构建成功率</div><div class="bg-v">${w.builds ? pctStr(w.buildSuccess / w.builds) : '—'}</div><div class="bg-s">${fmt(w.buildSuccess)} / ${fmt(w.builds)} 次成功</div></div>
        <div class="bg-card" style="--d:.1s"><div class="bg-k">发布成功率</div><div class="bg-v">${w.deploys ? pctStr(w.deployPublished / w.deploys) : '—'}</div><div class="bg-s">${fmt(w.deployPublished)} / ${fmt(w.deploys)} 次已发布</div></div>
        <div class="bg-card" style="--d:.15s"><div class="bg-k">覆盖应用</div><div class="bg-v">${fmt(appCover)}</div><div class="bg-s">构建 ${fmt(w.buildApps)} 个 · 发布 ${fmt(w.deployApps)} 个</div></div>
        <div class="bg-card" style="--d:.2s"><div class="bg-k">活跃天数</div><div class="bg-v">${fmt(w.activeDays)}</div><div class="bg-s">跨越 ${w.activeMonths || 0} 个月 · ${(w.firstDay || '—').slice(5)} → ${(w.lastDay || '—').slice(5)}</div></div>
      </div>
      <div class="build-chart-card" style="--d:.24s">
        <div class="bc-head"><span>月度构建 / 发布节奏</span><span class="bc-legend"><i class="lg-b"></i>构建 <i class="lg-d"></i>发布</span></div>
        <div class="build-months">${bars}</div>
      </div>
      <div class="build-foot">${foot.join('<br>')}</div>`;
  }

  /* ---------- 06 年度人格：五芒星雷达图（0.0 ~ 5.0 团队排名） ---------- */
  const DIM_ARCH = { feat: 'builder', fix: 'firefighter', merge: 'integrator', presence: 'evergreen', perDay: 'machine' };
  function buildRadar(dims, persona) {
    const cx = 160, cy = 150, R = 72, n = dims.length || 5;
    const pt = (i, r) => {
      const a = (-90 + i * 360 / n) * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    const f = v => v.toFixed(1);
    const ringPts = rad => dims.map((_, i) => pt(i, rad).map(f).join(',')).join(' ');
    let rings = '';
    for (let lv = 1; lv <= 5; lv++) {
      rings += `<polygon class="rd-ring${lv === 5 ? ' rd-ring-outer' : ''}" points="${ringPts(R * lv / 5)}"/>`;
    }
    const spokes = dims.map((_, i) => {
      const [x, y] = pt(i, R);
      return `<line class="rd-spoke" x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}"/>`;
    }).join('');
    const s = v => Math.max(0, Math.min(5, Number(v) || 0));
    const dataPts = dims.map((d, i) => pt(i, R * s(d.score) / 5).map(f).join(',')).join(' ');
    const dots = dims.map((d, i) => {
      const [x, y] = pt(i, R * s(d.score) / 5);
      return `<circle class="rd-dot" cx="${f(x)}" cy="${f(y)}" r="3.2"/>`;
    }).join('');
    const labelPos = [
      [160, 32, 'middle'], [238, 120, 'start'], [214, 204, 'start'],
      [106, 204, 'end'], [82, 120, 'end'],
    ];
    const labels = dims.map((d, i) => {
      const [x, y, anchor] = labelPos[i] || [160, 32, 'middle'];
      const top = DIM_ARCH[d.key] === persona.key && s(d.score) > 0;
      return `<g class="rd-label${top ? ' top' : ''}" text-anchor="${anchor}">
        <text class="rd-name" x="${x}" y="${y}">${esc(d.label)}</text>
        <text class="rd-score" x="${x}" y="${y + 21}">${s(d.score).toFixed(1)}</text>
      </g>`;
    }).join('');
    const fill = (persona.colors && persona.colors[1]) || 'var(--r-violet)';
    return `<svg class="radar-svg" viewBox="0 0 320 242" role="img" aria-label="五维能力雷达图" style="--rd-fill:${esc(fill)}">
      <g class="rd-grid">${rings}${spokes}</g>
      <polygon class="rd-area" points="${dataPts}"/>
      <g class="rd-dots">${dots}</g>
      <g class="rd-labels">${labels}</g>
    </svg>`;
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
    if (visitorMode) return;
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
      const pet = m.pet;
      const kind = pet.kind;
      // 破壳瞬间：宠物先在夕阳场景里现身，随后切到明亮结算页
      const centerY = Math.round(groundY * 0.55);
      const y = centerY - (PET_CENTER[kind] || 0);
      const petFx = spawnFx(FX[kind], Object.assign({ x: cx, y, seed: seed() }, petFxOpts(pet)), 'front', Infinity);
      petFx.ttl = Infinity;
    });
    later(1.7, showResult);
  }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function setPetTier(el, pet) {
    if (!el || !pet) return;
    const stars = Math.max(1, Math.min(5, pet.stars || 2));
    el.textContent = `${pet.tierName || '普通'} ${'★'.repeat(stars)}`;
    el.dataset.tier = String(pet.tier == null ? 3 : pet.tier);
  }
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
        else if (sec.id === 'secGroup') loadClaims();
        revealObs.unobserve(sec);
      }
    }, { root, threshold: 0.2 });
    for (const s of secs) if (!(alwaysIn || []).includes(s.id)) revealObs.observe(s);
  }
  // 结果页当前可见的屏：离开的屏暂停画布重绘（年度合影只在可见时跑动态宠物）
  function setupResultVis() {
    if (visObs) { visObs.disconnect(); visObs = null; }
    vis.hero = true; vis.photo = false; vis.group = false;
    const root = $('resultScroll');
    if (!root || typeof IntersectionObserver === 'undefined') { vis.photo = true; vis.group = true; syncGroupAnim(); return; }
    visObs = new IntersectionObserver(entries => {
      for (const en of entries) {
        const on = en.isIntersecting;
        if (en.target.id === 'secHero') vis.hero = on;
        else if (en.target.id === 'secPhoto') vis.photo = on;
        else if (en.target.id === 'secGroup') {
          vis.group = on;
          if (on) loadClaims();
        }
      }
      syncGroupAnim();
    }, { root, threshold: 0.25 });
    for (const id of ['secHero', 'secPhoto', 'secGroup']) {
      const el = $(id);
      if (el) visObs.observe(el);
    }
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

  function applyResultChrome() {
    viewport.classList.toggle('visitor', visitorMode);
    const photo = $('secPhoto');
    if (photo) photo.classList.toggle('hidden', visitorMode);
    $('rHeroKicker').textContent = visitorMode ? '2026 · 明叔团队年度团队回顾' : '破壳成功 · 你的 2026 年度宠物';
    $('rRankLabel').textContent = visitorMode ? '团队伙伴' : '团队排名';
    $('heroCue').innerHTML = visitorMode ? '上滑查看年度大合影 <span>↓</span>' : '上滑查看你的年度合影 <span>↓</span>';
    $('groupCue').innerHTML = visitorMode ? '继续上滑 · 查看团队寄语 <span>↓</span>' : '继续上滑 · 查看你的年度寄语 <span>↓</span>';
    const replay = $('replayBtn');
    if (replay) replay.textContent = visitorMode ? '再看一遍' : '再养一次';
  }

  /* ---------- 访客团队版：结果页（团队英雄区 + 年度大合影 + 团队寄语） ---------- */
  function showTeamResult() {
    const ts = teamStats();
    const w = ts.weilaiyun || {};
    const contribTotal = ts.calendarTeam.contributions || ts.calendar.stats.contributions.total;

    /* 顶部团队身份 */
    $('rWho').textContent = '明叔团队';
    $('rPetName').textContent = '团队年度报告';
    $('rPersonaName').textContent = '年度协同天团';
    $('rTagline').textContent = '一个人走得快，一群人走得远。';
    $('rPetTier').textContent = `${ts.members} 位伙伴`;
    $('rPetTier').dataset.tier = '0';
    $('rPetSticker').textContent = String(DATA.year).slice(2);
    $('rRankBig').textContent = `${ts.members} 位`;
    $('rRankSub').textContent = `${fmt(ts.commits)} 次提交 · ${fmt(ts.repos)} 个仓库 · ${ts.kinds} 种宠物`;

    /* 滚动字条 */
    const segs = [
      `<b>${fmt(ts.commits)}</b> 次提交`,
      `<b>${ts.members}</b> 位伙伴`,
      `<b>${fmt(ts.repos)}</b> 个仓库`,
      `<b>${fmt(contribTotal)}</b> 次年度贡献`,
      `<b>${fmt(w.builds || 0)}</b> 次构建`,
      `<b>${fmt(w.deploys || 0)}</b> 次发布`,
      ...(DATA.baihu && DATA.baihu.team ? [
        `<b>${fmt(DATA.baihu.team.testcases || 0)}</b> 条测试用例`,
        `<b>${fmt(DATA.baihu.team.smokeExecutions || 0)}</b> 次冒烟执行`,
      ] : []),
      `${ts.kinds} 种年度宠物`,
      `${DATA.year} 年度团队报告`,
    ];
    const tick = segs.join(' ★ ') + ' ★ ';
    $('rTicker').innerHTML = `<span>${tick}</span><span>${tick}</span>`;

    /* 团队寄语 */
    $('rQuote').textContent = '一个人可以走得很快，一群人才能走得更远。2026，感谢每一位并肩作战的明叔团队伙伴。';
    $('rSign').textContent = `—— ${DATA.year} 年的明叔团队`;

    showOnly('resultOv');
    setupReveal('resultScroll', ['secHero']);
    setupResultVis();
    startPetCard();
    startGroup();
    resultBurst('hero');
    sfx('fanfare');
  }

  function showResult() {
    state.screen = 'result';
    applyResultChrome();
    if (visitorMode) { showTeamResult(); return; }
    const m = member();
    const f = m.fun;
    const low = isLowData(m);
    const per = personaFor(m);
    const ts = teamStats();
    const bm = m.baihu || null;
    const bhActive = !!(bm && bm.active);

    /* 顶部身份 */
    $('rWho').textContent = '@' + m.id;
    $('rPetName').textContent = m.pet.name;
    setPetTier($('rPetTier'), m.pet);
    $('rPersonaName').textContent = per.name;
    $('rTagline').textContent = per.tagline;
    $('rPetSticker').textContent = low && bhActive && bm.rank ? '质量 #' + bm.rank : '#' + m.rank;
    $('rRankBig').textContent = low && bhActive && bm.rank ? '质量 #' + bm.rank : '#' + m.rank;
    $('rRankLabel').textContent = low && bhActive && bm.rank ? '质量贡献榜' : '团队排名';
    $('rRankSub').textContent = low
      ? (bhActive
          ? `${m.members} 人团队里，你在质量平台留下 ${fmt(bm.activityTotal)} 条质量记录`
          : `${m.members} 人团队里，今年和 ${ts.members} 位伙伴一起写下了 ${fmt(ts.commits)} 次提交`)
      : `${m.members} 人团队里，击败了 ${f.pctBeaten}% 的队友`;

    /* 滚动字条 */
    const segs = low ? (bhActive ? [
      ...(bm.testcases ? [`<b>${fmt(bm.testcases)}</b> 条测试用例`] : []),
      ...(bm.smokeExecutions ? [`<b>${fmt(bm.smokeExecutions)}</b> 次冒烟执行`] : []),
      ...(bm.releaseAsTester ? [`<b>${fmt(bm.releaseAsTester)}</b> 次上线验收`] : []),
      `<b>${ts.members}</b> 位伙伴并肩`,
      per.name,
      `<b>${fmt(ts.commits)}</b> 次团队提交`,
      '2026 年度宠物报告',
    ] : [
      `<b>${fmt(ts.commits)}</b> 次团队提交`,
      `<b>${fmt(ts.repos)}</b> 个仓库`,
      `<b>${ts.members}</b> 位伙伴并肩`,
      per.name,
      `<b>${fmt(ts.calendarTeam.contributions)}</b> 次年度贡献`,
      '2026 年度宠物报告',
    ]) : [
      `<b>${fmt(m.commits)}</b> 次提交`,
      `<b>${m.activeDays}</b> 天出勤`,
      `<b>${fmt(f.linesAdded)}</b> 行代码`,
      per.name,
      `团队 <b>#${m.rank}</b>`,
      m.quality.label,
      '2026 年度宠物报告',
    ];
    if (low) {
      const tw = DATA.weilaiyun || {};
      if (tw.builds) segs.splice(3, 0, `<b>${fmt(tw.builds)}</b> 次团队构建 · <b>${fmt(tw.deploys)}</b> 次团队发布`);
    } else if (m.weilaiyun && m.weilaiyun.active) {
      segs.splice(3, 0, `<b>${fmt(m.weilaiyun.builds)}</b> 次构建 · <b>${fmt(m.weilaiyun.deploys)}</b> 次发布`);
    }
    const tick = segs.join(' ★ ') + ' ★ ';
    $('rTicker').innerHTML = `<span>${tick}</span><span>${tick}</span>`;

    /* 寄语 */
    $('rQuote').textContent = low
      ? '一个人可以走得很快，一群人才能走得更远。2026，感谢每一位并肩作战的明叔团队伙伴。'
      : m.quote;
    $('rSign').textContent = low ? `—— 2026 年的明叔团队 · 致 ${m.name}` : `—— 2026 年的 ${m.name}`;

    showOnly('resultOv');
    setupReveal('resultScroll', ['secHero']);
    setupResultVis();
    startPetCard();
    startGroup();
    buildPhoto();
    resultBurst('hero');
    sfx('fanfare');
  }

  /* ============================================================
     交互
     ============================================================ */
  $('startBtn').addEventListener('click', function () { ensureAudio(); this.blur(); startRun(); });
  $('ssoLoginBtn').addEventListener('click', function () { ensureAudio(); this.blur(); startSsoLogin(); });
  $('logoutBtn').addEventListener('click', function () { this.blur(); logoutSso(); });
  $('prevMember').addEventListener('click', function () { ensureAudio(); this.blur(); visitorMode = false; memberIdx = (memberIdx - 1 + DATA.members.length) % DATA.members.length; showMember(); });
  $('nextMember').addEventListener('click', function () { ensureAudio(); this.blur(); visitorMode = false; memberIdx = (memberIdx + 1) % DATA.members.length; showMember(); });
  $('replayBtn').addEventListener('click', function () { ensureAudio(); this.blur(); startRun(); });
  $('switchBtn').addEventListener('click', function () { ensureAudio(); this.blur(); goIntro(); });
  const calTabsEl = $('rCalTabs');
  if (calTabsEl) calTabsEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.cal-tab');
    if (!btn) return;
    e.preventDefault();
    ensureAudio();
    calMetric = btn.dataset.metric === 'commits' ? 'commits' : 'contributions';
    renderCalendar(calendarSource());
  });
  const groupTabsEl = $('rGroupTabs');
  if (groupTabsEl) groupTabsEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.cal-tab');
    if (!btn) return;
    e.preventDefault();
    ensureAudio();
    setGroupMode(btn.dataset.mode);
  });
  const groupRefreshEl = $('rGroupRefresh');
  if (groupRefreshEl) groupRefreshEl.addEventListener('click', function () {
    this.blur();
    ensureAudio();
    loadClaims();
  });
  /* 年度大合影互动：点击合影页任意位置放烟花（按钮除外） */
  const secGroupEl = $('secGroup');
  if (secGroupEl) secGroupEl.addEventListener('click', function (e) {
    if (state.screen !== 'result' || !vis.group) return;
    if (e.target && e.target.closest && e.target.closest('button, a')) return;
    ensureAudio();
    const vr = viewport.getBoundingClientRect();
    const x = Math.round(clamp(((e.clientX - vr.left) / vr.width) * W, 8, W - 8));
    const y = Math.round(clamp(((e.clientY - vr.top) / vr.height) * H, 14, H - 14));
    if (spawnClickFirework(x, y)) sfx('firework', fwNext);
  });
  function syncMuteUi() {
    ['muteBtn0', 'muteBtn', 'muteBtn2', 'muteBtn3'].forEach(id => {
      const b = $(id);
      if (!b) return;
      b.classList.toggle('off', state.muted);
      b.textContent = state.muted ? '×' : '♪';
    });
  }
  function toggleMute() {
    state.muted = !state.muted;
    if (!state.muted) ensureAudio();
    syncMuteUi();
  }
  ['muteBtn0', 'muteBtn', 'muteBtn2', 'muteBtn3'].forEach(id => {
    const b = $(id);
    if (b) b.addEventListener('click', function () { this.blur(); toggleMute(); });
  });
  document.addEventListener('visibilitychange', function () {
    if (!bgmState.want) return;
    if (document.hidden) pauseBgm();
    else { ensureAudio(); resumeBgm(); }
  });

  $('hatchZone').addEventListener('pointerdown', function (e) {
    e.preventDefault();
    ensureAudio();
    if (visitorMode) { showResult(); return; }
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
      else if (state.screen === 'report' || state.screen === 'charge') {
        if (visitorMode) { if (state.screen === 'report') showResult(); }
        else beginCharge();
      }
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
    const grp = $('rGroupCrowd');
    if (state.screen === 'result' && grp && grp.children.length) renderGroup();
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
    if (state.screen === 'result') {
      if (vis.hero) renderPetCard();
      if (vis.photo) renderPhoto();
      renderGroupAnim();
    }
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
    if (photoState.active) for (const it of photoState.items) if (it.fx) it.fx.update(dt);
    if (groupAnim.active) for (const it of groupAnim.items) it.fx.update(dt);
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
     启动：优先从后端 Mongo 接口加载报告数据（GET /report），
     接口不可用（本地 file:// 打开 / 服务未启动 / 离线）时回退静态 data.js。
     ============================================================ */
  async function loadReportData() {
    try {
      const data = await groupFetch('/report', null, 3000);
      if (data && Array.isArray(data.members) && data.members.length) return data;
    } catch (e) {
      // 回退静态 data.js
    }
    return null;
  }

  /* ============================================================
     企业账号（SSO）扫码登录：识别用户 + 人员范围鉴权
     - 服务端启用 SSO 时（GET /auth/sso/config enabled=true），http(s) 访问先过登录门；
       file:// 本地打开或 ?debug=1 跳过登录门（保留 ?m= 调试）。
     - 登录回调落到 auth/callback，带 token 跳回主页面 ?sso_token=，
       这里 POST /auth/sso/verify 换取本地会话（JWT）并识别名单内成员。
     - 名单内成员 → 个人版；名单外 → 团队访客版（仅展示团队数据）。
     ============================================================ */
  const SSO_SESSION_KEY = 'pet_sso_session_v1';
  const SSO_NEXT_KEY = 'pet_sso_next_v1';
  const ssoState = {
    enabled: false,
    config: null,
    session: null,
    busy: false,
    error: '',
  };

  function readSsoSession() {
    try {
      const raw = localStorage.getItem(SSO_SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !s.accessToken) return null;
      if (s.expiresAt && s.expiresAt <= Date.now()) {
        localStorage.removeItem(SSO_SESSION_KEY);
        return null;
      }
      return s;
    } catch (e) { return null; }
  }
  function saveSsoSession(s) {
    ssoState.session = s;
    try { localStorage.setItem(SSO_SESSION_KEY, JSON.stringify(s)); } catch (e) { /* noop */ }
  }
  function clearSsoSession() {
    ssoState.session = null;
    try { localStorage.removeItem(SSO_SESSION_KEY); } catch (e) { /* noop */ }
  }
  function sessionFromVerify(res) {
    const expiresIn = Number(res.expiresIn) || 7 * 24 * 3600;
    return {
      accessToken: res.accessToken,
      tokenType: res.tokenType || 'Bearer',
      expiresIn: expiresIn,
      expiresAt: Date.now() + expiresIn * 1000,
      memberId: res.memberId || '',
      name: res.name || '',
      isMember: !!res.isMember,
      account: res.account || '',
      workcode: res.workcode || '',
      email: res.email || '',
    };
  }
  async function loadSsoConfig() {
    if (ssoState.config) return ssoState.config;
    try {
      const cfg = await groupFetch('/auth/sso/config', null, 2500);
      if (cfg && cfg.enabled) {
        ssoState.config = cfg;
        ssoState.enabled = true;
      }
    } catch (e) {
      // 服务端未启用 SSO / 静态托管无接口：不启用登录门
    }
    return ssoState.config;
  }
  async function verifySsoToken(token) {
    try {
      const res = await groupFetch('/auth/sso/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token }),
      }, 10000);
      if (res && res.accessToken) {
        saveSsoSession(sessionFromVerify(res));
        ssoState.error = '';
        return true;
      }
      ssoState.error = '登录验证失败，请重新扫码';
    } catch (e) {
      if (e && (e.status === 400 || e.status === 401)) {
        ssoState.error = '登录验证失败，凭证无效或已过期，请重新扫码';
      } else if (e && e.status === 503) {
        ssoState.error = '服务端未配置企业账号登录';
      } else {
        ssoState.error = '登录验证失败，请稍后重试';
      }
    }
    return false;
  }
  async function restoreSsoSession() {
    const cached = readSsoSession();
    if (!cached) return false;
    ssoState.session = cached;
    try {
      const me = await groupFetch('/auth/me', null, 2500);
      if (me && typeof me.isMember === 'boolean') {
        saveSsoSession(Object.assign({}, cached, {
          memberId: me.memberId || '',
          name: me.name || cached.name,
          isMember: !!me.isMember,
          account: me.account || cached.account,
          workcode: me.workcode || cached.workcode,
          email: me.email || cached.email,
        }));
      }
      return true;
    } catch (e) {
      if (e && e.status === 401) {
        clearSsoSession();
        return false;
      }
      return true; // 网络波动：沿用本地会话
    }
  }
  function applySsoIdentity() {
    const s = ssoState.session;
    if (s && s.isMember) {
      const idx = DATA.members.findIndex(m => m.id === s.memberId);
      if (idx >= 0) {
        memberIdx = idx;
        visitorMode = false;
        return;
      }
    }
    memberIdx = 0;
    visitorMode = true;
  }
  // 企业账号回跳时可能带 ?token= 与原始 query（redirect / param1），统一清理
  const SSO_QUERY_KEYS = ['sso_token', 'token', 'redirect', 'param1'];
  function stripSsoTokenSearch(search) {
    try {
      const sp = new URLSearchParams(search || '');
      SSO_QUERY_KEYS.forEach(k => sp.delete(k));
      const s = sp.toString();
      return s ? '?' + s : '';
    } catch (e) { return ''; }
  }
  function stripSsoTokenFromUrl() {
    try {
      const u = new URL(location.href);
      if (!SSO_QUERY_KEYS.some(k => u.searchParams.has(k))) return;
      SSO_QUERY_KEYS.forEach(k => u.searchParams.delete(k));
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
    } catch (e) { /* noop */ }
  }
  function syncSsoUi() {
    const session = ssoState.session;
    const logoutBtn = $('logoutBtn');
    if (logoutBtn) logoutBtn.classList.toggle('hidden', !session);
    const notice = $('ssoNotice');
    if (notice) {
      if (session && !session.isMember) {
        notice.textContent = `已通过企业账号登录：${session.name || session.account || '企业账号用户'} · 不在明叔团队名单内，已进入团队版`;
        notice.classList.remove('hidden');
      } else {
        notice.classList.add('hidden');
        notice.textContent = '';
      }
    }
    const errEl = $('loginErr');
    if (errEl) {
      errEl.textContent = ssoState.error || '';
      errEl.classList.toggle('hidden', !ssoState.error);
    }
    const btn = $('ssoLoginBtn');
    if (btn) btn.disabled = !!ssoState.busy;
    const main = $('ssoLoginMain');
    if (main) main.textContent = ssoState.busy ? '正在前往企业账号…' : '企业账号扫码登录 ▸';
  }
  function showLoginGate() {
    state.screen = 'intro';
    showOnly('loginOv');
    syncSsoUi();
  }
  async function startSsoLogin() {
    if (ssoState.busy) return;
    ssoState.busy = true;
    ssoState.error = '';
    syncSsoUi();
    try {
      const cfg = ssoState.config || await loadSsoConfig();
      if (!cfg || !cfg.enabled) throw new Error('企业账号登录未配置');
      try {
        sessionStorage.setItem(SSO_NEXT_KEY, location.pathname + stripSsoTokenSearch(location.search));
      } catch (e) { /* noop */ }
      const redirect = location.origin + sameOriginBasePath() + 'auth/callback';
      const loginUrl = String(cfg.loginUrl || '').replace(/\/+$/, '');
      location.href = `${loginUrl}/${cfg.appId}?redirect=${encodeURIComponent(redirect)}&param1=wrappedreport`;
    } catch (e) {
      ssoState.busy = false;
      ssoState.error = (e && e.message) || '登录服务不可用，请稍后重试';
      syncSsoUi();
    }
  }
  function logoutSso() {
    const cfg = ssoState.config;
    clearSsoSession();
    const back = location.origin + sameOriginBasePath();
    if (cfg && cfg.logoutUrl) location.href = `${cfg.logoutUrl}?path=${encodeURIComponent(back)}`;
    else location.href = back;
  }

  (async function boot() {
    if (DEBUG) {
      $('picker').classList.remove('hidden');
      $('switchBtn').classList.remove('hidden');
    }
    const remote = await loadReportData();
    if (remote) {
      DATA = remote;
      window.PET_DATA = DATA;
      teamCache = null;
      groupState.teamSize = DATA.members.length;
    }

    // 企业账号登录门：仅 http(s) 且服务端启用 SSO 时生效；file:// 本地打开与 ?debug=1 跳过
    let needLogin = false;
    if (/^https?:$/.test(location.protocol) && !DEBUG) {
      const cfg = await loadSsoConfig();
      if (cfg && cfg.enabled) {
        const ssoToken = params.get('sso_token') || params.get('token');
        if (ssoToken) {
          await verifySsoToken(ssoToken);
          stripSsoTokenFromUrl();
        } else {
          await restoreSsoSession();
        }
        if (ssoState.session) applySsoIdentity();
        else needLogin = true;
      }
    }
    if (!needLogin && !ssoState.session) {
      // 未启用 SSO / file:// / debug：保持原逻辑（?m= 选人，无则团队访客版）
      memberIdx = DATA.members.findIndex(m => m.id === params.get('m'));
      visitorMode = memberIdx < 0;
      if (memberIdx < 0) memberIdx = 0;
    }

    $('introYear').textContent = DATA.year;
    resize();
    if (needLogin) showLoginGate();
    else goIntro();
    requestAnimationFrame(loop);
    window.addEventListener('resize', function () {
      resize();
    });
  })();
})();
