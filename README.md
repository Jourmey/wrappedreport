# WRAPPED REPORT · 2026 年度养成计划

**把一年的提交喂给一颗蛋，看它破壳而出。**

一份移动端优先（402 × 874）的「养成系宠物蛋」个人年度报告：纯静态前端、无后端、无构建依赖，数据由 `web/pet/data.js` 注入。

`HTML` · `CSS` · `Vanilla JS` · `Canvas 2D` · `pixelfx`

---

## 报告预览

> 15 张截图均由虚构示例数据（团队「明叔团队」，成员 `?m=demo`）在 402 × 874（2x）视口下实际运行截取，存放于 [`docs/screenshots/`](docs/screenshots/)。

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
<img src="docs/screenshots/05-calendar.webp" width="220" alt="年度贡献日历"><br>
<b>05 · 年度贡献日历</b><br>
<sub>53 周热力图 · 贡献 / 提交双口径</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/06-builds.webp" width="220" alt="年度构建与发布"><br>
<b>06 · 年度构建与发布</b><br>
<sub>构建 / 发布双栏 + 12 个月双柱图</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/07-baihu.webp" width="220" alt="质量数据平台"><br>
<b>07 · 质量数据平台</b><br>
<sub>个人质量足迹 + 团队质量总览</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/07-traits.webp" width="220" alt="年度人格"><br>
<b>08 · 年度人格</b><br>
<sub>五维雷达图 + 人格 / 宠物</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/08-hatch.webp" width="220" alt="孵化时刻"><br>
<b>09 · 孵化时刻</b><br>
<sub>10 条能量签 + 长按蛋提示</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/09-hatch-hold.webp" width="220" alt="长按蛋注入"><br>
<b>10 · 长按蛋注入</b><br>
<sub>能量流轰进蛋体 + 专属像素特效</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/10-hatch-boom.webp" width="220" alt="破壳瞬间"><br>
<b>11 · 破壳瞬间</b><br>
<sub>对称礼炮 + 魔法阵 + 闪白</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/11-result-hero.webp" width="220" alt="破壳成功"><br>
<b>12 · 破壳成功</b><br>
<sub>年度宠物肖像卡 + 团队排名</sub>
</td>
</tr>
<tr>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/12-photo.webp" width="220" alt="年度合影"><br>
<b>13 · 年度合影</b><br>
<sub>你 + 3 位队友同框（未孵化显示蛋占位）</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/13-group.webp" width="220" alt="年度大合影"><br>
<b>14 · 年度大合影</b><br>
<sub>真实团体照站位 + 动态像素宠物 + 点击烟花</sub>
</td>
<td align="center" valign="top" width="33%">
<img src="docs/screenshots/14-result-quote.webp" width="220" alt="年度寄语"><br>
<b>15 · 年度寄语</b><br>
<sub>年度寄语 + 「再养一次」</sub>
</td>
</tr>
</table>

---

## 体验流程

1. **封面** — 点击「开始孵化 ▸」，进入年度数据长卷
2. **数据长卷** — `scroll-snap` 整屏上滑：年度数字 → 年度主战场 → 活跃节奏 → 年度贡献日历 → 年度构建与发布 → 质量数据平台 → 年度人格
3. **孵化时刻** — 画风切到暗色夕阳像素场景，**长按蛋体**把 10 条数据注入蛋里（约 6.5 秒，松手暂停、可续按）
4. **破壳成功** — 蛋壳破开，揭晓年度宠物、团队排名与年度寄语
5. **年度合影 / 年度大合影** — 和 3 位关联队友同框；全团队按真实团体照多排错落站好，点击画面可放烟花
6. **年度寄语** — 引用体寄语与 `2026 GRADUATED` 印章，可「再养一次」

---

## 亮点

- **双画风叙事**：明亮纸质编辑风（封面 / 数据长卷 / 结果页）↔ 暗色夕阳像素场景（孵化时刻），情绪曲线「铺垫 → 高能 → 揭晓」
- **贡献热力图**：GitLab 风格 53 周 × 7 天方格，支持「贡献 / 提交」双口径切换，分级阈值按个人当年数值四分位动态计算
- **年度构建与发布**：构建 / 发布双栏 hero、成功率 / 应用覆盖 / 活跃天数卡与 12 个月双柱图；无记录时展示空状态与团队全年数据
- **质量数据平台**：个人质量足迹（测试用例 / 上线验收 / 冒烟执行 / 提交 Bug / 需求 PRD / AI 用例）+ 团队质量总览；测试同学等「代码提交少、质量活跃」的成员首页数字改用个人质量指标
- **长按蛋体注入**：蛋体即操作区，不遮挡能量条；虚线感应圈 + 气泡文案三态反馈（长按 / 注入中 / 继续长按）
- **一条数据一个专属特效**：10 条能量签各自绑定 `pixelfx` 像素特效，注入完成瞬间在蛋体上方爆发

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

- **年度人格系统**：5 种家族（`builder` 基建狂魔、`firefighter` 救火队长、`integrator` 合并大师、`evergreen` 稳定输出机、`machine` 高产输出王），由五维能力（功能创造 / 修复救火 / 代码合并 / 出勤稳定 / 高产输出）中排名最高的一维决定，并生成五芒星雷达图（每维按团队内排名换算 0.0~5.0）
- **宠物角色库（4 个等级 × 39 种像素角色 × 4 套配色 = 156 个角色）**：底层 `pixelfx` 原有 12 种像素角色 + 自绘 27 种同风格像素角色，每个带多阶段动作编排，按等级（传说 / 史诗 / 精英 / 普通）分配
- **年度合影**：五维相近 + 业务关联的 3 位队友与你同框，未孵化队友显示淡色像素蛋占位
- **年度大合影**：纸质相框 + 逐像素绘制的像素夕阳背景，全团队多排错落站位（前排 C 位为团队负责人），已孵化宠物实时动画，支持「全部队友 / 只看已孵化」切换与点击放烟花
- **纯静态零依赖**：数据内联为 `window.PET_DATA`，`file://` 直接打开也能运行；全部尺寸使用 `cqw` / `cqh` 适配移动端，支持 `prefers-reduced-motion`
- **WebAudio 合成音效**：右上角 `♪` 一键静音，无外部音频文件

---

## 快速开始

```bash
# 直接打开（无 data.js 时自动回退到示例数据 data.example.js）
open web/pet/index.html

# 或起一个静态服务器
python3 -m http.server 8000
# → http://localhost:8000/web/pet/index.html?m=demo
```

> 想换成自己的数据时，按 [`data.example.js`](web/pet/data.example.js) 的结构生成 `web/pet/data.js` 覆盖即可（该文件已被 `.gitignore` 忽略，不会入库）。
>
> 在线预览：在仓库 Settings → Pages 选择 `master` 分支根目录部署后，访问 `https://<你的 GitHub 用户名>.github.io/wrappedreport/web/pet/index.html?m=demo` 即可（示例数据会自动兜底）。

> 建议用手机或 Chrome DevTools 移动设备模拟（402 × 874）查看。

| URL 参数 | 说明 |
|----------|------|
| `?m=<成员 id>` | 选择成员，匹配 `PET_DATA.members[].id`，缺省第一位（示例为 `demo`） |
| `?debug=1` | 显示封面人员选择器与结果页「换一位同学」按钮（默认隐藏） |

> 本仓库**仅包含前端代码与样式**，不含真实数据与采集/构建脚本。示例数据为虚构团队「明叔团队」，其中成员、仓库、服务与数字均为虚构，仅用于展示页面效果。

<details>
<summary><b>数据结构（window.PET_DATA）</b></summary>

```js
window.PET_DATA = {
  year: 2026,
  dataEnd: '2026-12-25',
  generatedAt: '2026-12-27',
  calendar: {
    windowFrom: '2026-01-01', windowTo: '2026-12-25',
    team: { contributions: 11488, commits: 8345, contributionDays: 359, commitDays: 359 },
  },
  weilaiyun: { dataEnd: '2026-12-23', apps: 28, teams: 3, builds: 0, deploys: 0, topBuildApps: [], topDeployApps: [] },
  baihu: { dataEnd: '2026-12-25', team: { testcases: 0, smokeExecutions: 0, releaseAsDev: 0, releaseAsTester: 0 }, top: {} },
  team: { commits: 8345, members: 12, repos: 12, activeDays: 359 },
  members: [{
    id: 'demo', name: '林小满', hasRealName: true,
    commits: 1280, merges: 286, activeDays: 214,
    rank: 1, members: 12,
    firstDay: '2026-01-05', lastDay: '2026-12-24', repoCount: 20,
    topRepos: [{ name: 'aurora-dashboard', commits: 212 }],
    bestDay: { date: '2026-01-19', commits: 10, weekday: '一' },
    bestMonth: { month: 11, commits: 268 },
    monthly: [/* 12 个月 */], weekdays: [/* 周日至周六 */], bestWeekday: '周二', streak: 9,
    counts: { feat: 132, fix: 78, refactor: 24, docs: 96, test: 42, chore: 28, other: 30 },
    categories: [{ label: '新功能', count: 132 }],
    fun: { linesAdded: 38460, linesDeleted: 10240, nightPct: 24, coffee: 81, avgPerDay: 6.1,
           pctBeaten: 82, teamCommits: 8345, teamShare: 15.3, activePct: 58 },
    persona: { key: 'machine', name: '高产输出王', tagline: '...', desc: '...',
               colors: ['#55C6F5', '#FFD23F'], traits: [{ key: 'feat', label: '功能创造', score: 4.2, raw: 0.42 }] },
    quality: { role: 'dev', label: '上线守护者', value: 97, unit: '次服务上线', source: '质量平台' },
    baihu: { active: true, testcases: 0, smokeExecutions: 120, releaseAsDev: 97 },
    calendar: { contributions: { '2026-01-05': 8 }, commits: { '2026-01-05': 6 }, stats: {} },
    weilaiyun: { active: true, builds: 138, deploys: 120, monthly: {} },
    pet: { kind: 'ghost', name: '鎏金幽灵', desc: '...', tier: 0, tierName: '传说', stars: 5, variant: 0, leader: false, leaderRank: null },
    quote: '数字不是全部，但每一个认真写下的 commit，背后都是一个把事做完的人。',
    mates: [{ type: 'similar', id: 'chenmu', pct: 70, label: '最像你' }],
  }],
};
```

- `pet.kind`：39 种像素角色（如 `ghost` / `fox` / `eyeball` / `jellyfish` / `butterfly` / `octopus` / `crab` / `slime` / `mushroom` / `bee` / `bird` / `dragon` 等）
- `persona.key`：`builder` / `firefighter` / `integrator` / `evergreen` / `machine`

完整样例见 [`web/pet/data.example.js`](web/pet/data.example.js)。

</details>

---

## 项目结构

```text
web/pet/
├── index.html          # 封面 / 报告长卷（8 屏）/ 结果页（4 屏）+ 特效叠加层
├── style.css           # 双画风样式，cqw / cqh 响应式
├── pet.js              # 像素绘制、滚动叙事、长按注能、特效调度、合影与结算
├── data.example.js     # 虚构示例数据（团队「明叔团队」）
├── data.js             # 真实数据（gitignored）
├── pixelfx.bundle.js   # pixelfx 像素特效打包产物
├── entry.js            # pixelfx 打包入口（esbuild 参考）
└── auth/callback/      # 可选登录回调页（静态托管时不会触发）

vendor/pixelfx/         # 像素特效库（MIT，含 39 种 critter 角色）
docs/screenshots/       # README 截图（webp，示例数据实拍）
```

## 技术栈

纯原生 HTML / CSS / JS，无框架、无构建步骤；Canvas 2D 绘制像素蛋与宠物；特效来自 [pixelfx](vendor/pixelfx/README.md)（MIT，Copyright © 2026 Patch）；CSS 容器查询单位 + `scroll-snap`；WebAudio 合成音效。

---

<sub>示例数据中的团队、成员、仓库、服务与数字均为虚构，仅用于展示页面效果。</sub>
