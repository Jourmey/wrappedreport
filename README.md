# WRAPPED REPORT · 2026 年度养成计划

**把一年的提交喂给一颗蛋，看它破壳而出。**

一份移动端优先（402 × 874）的「养成系宠物蛋」个人年度报告：纯静态前端、无后端、无构建依赖，数据由 `web/pet/data.js` 注入。

`HTML` · `CSS` · `Vanilla JS` · `Canvas 2D` · `pixelfx`

---

## 报告预览

> 10 张截图均由示例数据 `?m=demo` 在 402 × 874（2x）视口下实际运行截取，存放于 [`docs/screenshots/`](docs/screenshots/)。

<table>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/01-intro.webp" width="220" alt="封面"><br>
<b>01 · 封面</b><br>
<sub>像素蛋卡 + 「开始孵化」</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/02-numbers.webp" width="220" alt="年度数字"><br>
<b>02 · 年度数字</b><br>
<sub>一屏彩色数据瓷砖 + 击败百分比</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/03-repos.webp" width="220" alt="年度主战场"><br>
<b>03 · 年度主战场</b><br>
<sub>主力仓库 #1 + Top 仓库榜</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/04-rhythm.webp" width="220" alt="活跃节奏"><br>
<b>04 · 活跃节奏</b><br>
<sub>12 个月曲线 + 巅峰日 + 星期分布</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/05-traits.webp" width="220" alt="年度人格"><br>
<b>05 · 年度人格</b><br>
<sub>人格 / 宠物 + 四维特征条</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/06-hatch.webp" width="220" alt="孵化时刻"><br>
<b>06 · 孵化时刻</b><br>
<sub>10 条能量签 + 长按蛋提示</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/07-hatch-hold.webp" width="220" alt="长按蛋注入"><br>
<b>07 · 长按蛋注入</b><br>
<sub>能量流轰进蛋体 + 专属像素特效</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/08-hatch-boom.webp" width="220" alt="破壳瞬间"><br>
<b>08 · 破壳瞬间</b><br>
<sub>对称礼炮 + 魔法阵 + 闪白</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/09-result-hero.webp" width="220" alt="破壳成功"><br>
<b>09 · 破壳成功</b><br>
<sub>年度宠物肖像卡 + 团队排名</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/10-result-quote.webp" width="220" alt="年度寄语"><br>
<b>10 · 年度寄语</b><br>
<sub>年度寄语 + 「再养一次」</sub>
</td>
<td align="center" valign="top" width="33%"></td>
<td align="center" valign="top" width="33%"></td>
</tr>
</table>

---

## 体验流程

1. **封面** — 点击「开始孵化 ▸」，进入年度数据长卷
2. **数据长卷** — `scroll-snap` 整屏上滑：年度数字 → 年度主战场 → 活跃节奏 → 年度人格
3. **孵化时刻** — 画风切到暗色夕阳像素场景，**长按蛋体**把 10 条数据注入蛋里（约 6.5 秒，松手暂停、可续按）
4. **破壳成功** — 蛋壳破开，揭晓年度宠物、团队排名与年度寄语，可「再养一次」

## 亮点

- **双画风叙事**：明亮纸质编辑风（封面 / 数据长卷 / 结果页）↔ 暗色夕阳像素场景（孵化时刻），情绪曲线「铺垫 → 高能 → 揭晓」
- **长按蛋体注入**：蛋体即操作区，不遮挡能量条；虚线感应圈 + 气泡文案三态反馈（长按 / 注入中 / 继续长按）
- **一条数据一个特效**：10 条能量签各自绑定 pixelfx 像素特效，注入完成瞬间在蛋体上方爆发
- **年度人格系统**：按提交类型占比、出勤稳定度、日均提交量匹配 5 种人格与宠物（基建史莱姆 / 救火之灵 / 协作之蝶 / 常青蛙 / 高产水母）
- **纯静态零依赖**：数据内联为 `window.PET_DATA`，`file://` 直接打开也能运行；全部尺寸使用 `cqw` / `cqh` 适配移动端，支持 `prefers-reduced-motion`
- **WebAudio 合成音效**：右上角 `♪` 一键静音，无外部音频文件

<details>
<summary><b>能量签 → pixelfx 特效对照表</b></summary>

| 能量签 | 特效 | 说明 |
|--------|------|------|
| 全年出勤 | `healingBloom` | 治愈花朵绽放 |
| 全年提交 | `collectBurst` | 收集爆发 |
| 修复 Bug | `zapHit` | 电击命中 |
| 新功能 | `manaBurst` | 奥术能量爆发 |
| 合并提交 | `hitSpark` | 命中火花 |
| 质量守护 | `snowflakeBurst` | 雪花绽放 |
| 探索仓库 | `cartoonPow` | 漫画风 POW |
| 连续出勤 | `magicCircleCast` | 魔法阵施放 |
| 巅峰单日 | `critHit` | 暴击 |
| 深夜作战 | `plasmaExplosion` | 等离子爆炸 |

</details>

---

## 快速开始

```bash
# 直接打开（无 data.js 时自动回退到示例数据 data.example.js）
open web/pet/index.html

# 或起一个静态服务器
python3 -m http.server 8000
# → http://localhost:8000/web/pet/index.html?m=demo
```

> 想换成真实数据时，按 [`data.example.js`](web/pet/data.example.js) 的结构生成 `web/pet/data.js` 覆盖即可（该文件已被 `.gitignore` 忽略，不会入库）。
>
> 在线预览：在仓库 Settings → Pages 选择 `master` 分支根目录部署后，访问 `https://<你的 GitHub 用户名>.github.io/wrappedreport/web/pet/index.html?m=demo` 即可（示例数据会自动兜底）。

> 建议用手机或 Chrome DevTools 移动设备模拟（402 × 874）查看。

| URL 参数 | 说明 |
|----------|------|
| `?m=<成员 id>` | 选择成员，匹配 `PET_DATA.members[].id`，缺省第一位（示例为 `demo`） |
| `?debug=1` | 显示封面人员选择器与结果页「换一位同学」按钮（默认隐藏） |

> 本仓库**仅包含前端代码与样式**，不含真实数据与采集/构建脚本。真实数据请按 [`data.example.js`](web/pet/data.example.js) 的结构生成 `web/pet/data.js`（已被 `.gitignore` 忽略）。

<details>
<summary><b>数据结构（window.PET_DATA）</b></summary>

```js
window.PET_DATA = {
  year: 2026,
  dataEnd: '2026-12-04',
  team: { commits: 3200, members: 12, repos: 24, activeDays: 210 },
  members: [{
    id: 'demo', name: 'demo',
    commits: 528, merges: 42, activeDays: 86,
    rank: 3, members: 12,
    firstDay: '2026-01-08', lastDay: '2026-12-04', repoCount: 5,
    topRepos: [{ name: 'aurora-dashboard', commits: 212 }],
    bestDay: { date: '2026-11-18', commits: 64, weekday: '三' },
    bestMonth: { month: 11, commits: 268 },
    monthly: [/* 12 个月 */], weekdays: [/* 周一至周日 */], bestWeekday: '周二', streak: 9,
    counts: { feat: 132, fix: 78, refactor: 24, docs: 96, test: 42, chore: 28, other: 30 },
    categories: [{ label: '新功能', count: 132 }],
    fun: { linesAdded: 38460, linesDeleted: 10240, nightPct: 24, coffee: 81, avgPerDay: 6.1,
           pctBeaten: 82, teamCommits: 3200, teamShare: 16.5, activePct: 24 },
    persona: { key: 'machine', name: '高产输出王', tagline: '...', desc: '...',
               colors: ['#55C6F5', '#FFD23F'], traits: [{ label: '高产输出', value: 0.82 }] },
    quality: { label: '代码守护者', value: 132, unit: '次修复与重构', source: '质量守护' },
    pet: { kind: 'jellyfish', name: '高产水母', desc: '...' },
    quote: '...',
  }],
};
```

- `pet.kind`：`slime` / `wisp` / `butterfly` / `frog` / `jellyfish`
- `persona.key`：`builder` / `firefighter` / `integrator` / `evergreen` / `machine`

完整样例见 [`web/pet/data.example.js`](web/pet/data.example.js)。

</details>

---

## 项目结构

```text
web/pet/
├── index.html          # intro / report(5 屏) / result(2 屏) + 特效叠加层
├── style.css           # 双画风样式，cqw / cqh 响应式
├── pet.js              # 像素绘制、滚动叙事、长按注能、特效调度、结算
├── data.example.js     # 虚构示例数据
├── data.js             # 真实数据（gitignored）
├── pixelfx.bundle.js   # pixelfx 像素特效打包产物
└── entry.js            # pixelfx 打包入口（esbuild 参考）

vendor/pixelfx/         # 像素特效库（MIT）
docs/screenshots/       # README 截图（webp）
```

## 技术栈

纯原生 HTML / CSS / JS，无框架、无构建步骤；Canvas 2D 绘制像素蛋与宠物；特效来自 [pixelfx](vendor/pixelfx/README.md)（MIT，Copyright © 2026 Patch）；CSS 容器查询单位 + `scroll-snap`；WebAudio 合成音效。

---

<sub>示例数据中的成员、仓库与数字均为虚构，仅用于展示页面效果。</sub>
