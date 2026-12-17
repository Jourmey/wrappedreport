# WRAPPED REPORT · 2026 年度养成计划

> 一份「养成系宠物蛋」个人年度报告 —— 把这一年的每一次提交、每一行代码喂给蛋，看它破壳而出。

纯静态前端 · 无后端 · 无构建依赖 · 移动端竖屏（402 × 874 设计稿）

![破壳成功 · 年度宠物](docs/screenshots/09-result-hero.webp)

---

## 目录

- [这是什么](#这是什么)
- [报告流程与截图](#报告流程与截图)
- [交互与设计亮点](#交互与设计亮点)
- [快速开始](#快速开始)
- [数据格式](#数据格式)
- [项目结构](#项目结构)
- [技术栈](#技术栈)
- [致谢与许可](#致谢与许可)

---

## 这是什么

**WRAPPED REPORT** 是一份面向团队个人的年度总结（类似「年度听歌报告」），最终形态是一颗**宠物蛋**：

1. 打开封面，看到一颗贴着 `NO. 2026` 标签的像素蛋；
2. 上滑翻过 4 屏年度数据长卷（年度数字 / 年度主战场 / 活跃节奏 / 年度人格）；
3. 在「孵化时刻」**长按蛋体**，把这一年的 10 条关键数据一条条化作能量流轰进蛋里；
4. 能量注满、蛋壳破开，揭晓你的**年度宠物**与**年度人格**；
5. 最后是一段属于你的年度寄语。

> **本仓库仅包含前端代码与样式**，不含任何真实成员数据与数据采集/构建脚本。页面所需数据在运行时从 `web/pet/data.js` 读取（该文件已被 `.gitignore` 忽略，需自行生成或放置）。仓库内附一份**虚构的示例数据** `web/pet/data.example.js` 供本地预览与截图使用。

---

## 报告流程与截图

> 以下截图均使用示例数据 `?m=demo` 在 402 × 874（2x）视口下实际运行截取，存放在 [`docs/screenshots/`](docs/screenshots/)。

### 01 · 封面：打开你的年度宠物蛋

![封面](docs/screenshots/01-intro.webp)

- 明亮纸质编辑风（米白纸底 + 高饱和色块 + 硬阴影），与破壳结果页同一套视觉语言。
- 中央是一张略微倾斜、贴着胶带的像素蛋卡（Canvas 实时绘制，96 × 128 像素底图放大），右上角是 `NO. 2026` 与贴纸。
- 点击底部青柠色「开始孵化 ▸」进入报告长卷。
- 底部跑马灯文案：`2026 年度养成计划 ★ 每一次提交 都是养分 ★ 打开你的年度宠物蛋 ★`。

### 02 · 年度数字（长卷第 1 屏）

![年度数字](docs/screenshots/02-numbers.webp)

一屏彩色数字卡片，浓缩全年的量化成绩：

| 指标 | 说明 |
|------|------|
| 代码提交 | 全年 commit 总数 |
| 活跃出勤 | 有提交的天数 |
| 修复 Bug | 标题命中修复类关键词的提交 |
| 新功能 | 标题命中功能类关键词的提交 |
| 合并提交 | merge commit 数 |
| 代码守护者 | 质量守护相关指标（修复与重构） |
| 探索仓库 | 有提交的仓库数 |
| 灵感咖啡 | 趣味估算项 |
| 写下的代码 | 按提交行数统计的代码量（估算） |
| 深夜作战占比 | 深夜时段提交占比（估算） |

底部 `82%` 大字条展示「击败了多少队友」的排名百分比。

### 03 · 年度主战场（长卷第 2 屏）

![年度主战场](docs/screenshots/03-repos.webp)

- 用 `#1` 徽章 + 大卡片高亮**最常出没的教室**（提交最多的仓库）及其提交次数、占全年比例。
- 下方是 Top 仓库条形榜，以及全年足迹：覆盖仓库数、起止日期。
- 整屏为明黄色底，配合硬阴影卡片。

### 04 · 活跃节奏（长卷第 3 屏）

![活跃节奏](docs/screenshots/04-rhythm.webp)

- 12 个月能量曲线柱状图（峰值月份用橙色高亮）。
- 四张摘要卡：**巅峰月份**、**巅峰一天**、**最长连续在线**、**最常出现的日子**。
- 底部是周一至周日提交分布柱状图（最常出现的星期用粉色高亮）。
- 整屏为薄荷绿底。

### 05 · 年度人格（长卷第 4 屏）

![年度人格](docs/screenshots/05-traits.webp)

- 根据提交类型占比、出勤稳定度、日均提交量，匹配 5 种年度人格之一（例：`高产输出王` → 年度宠物「高产水母」）。
- 展示人格标签、宠物描述、四维特征条（高产输出 / 出勤稳定 / 功能创造 / 代码合并）和一段人格解读。
- 底部提示「数据铺垫完毕 · 继续下滑开启孵化时刻 ↓」，引导进入暗色像素场景。

### 06 · 孵化时刻 · 待注入

![孵化时刻](docs/screenshots/06-hatch.webp)

- 画风切换为**暗色夕阳像素场景**：紫色星空、落日、地平线与像素蛋。
- 右侧竖排 10 条「能量签」，每条对应一项年度数据（全年出勤、全年提交、修复 Bug、新功能……）。
- 蛋体上覆盖虚线感应圈与「长按蛋注入」气泡提示，底部是进度条 `0 / 10 条数据已注入`。

### 07 · 孵化时刻 · 长按蛋注入中

![长按蛋注入中](docs/screenshots/07-hatch-hold.webp)

- 直接**长按蛋体**（感应圈内）开始注入，无需按钮：感应圈变为实线高亮，气泡文案变为「正在注入能量…」。
- 每约 0.65 秒完成一条能量签：能量流从数据条飞向蛋体，同时触发该条数据专属的 pixelfx 像素特效；松手即暂停，可继续长按续满。
- 全部 10 条注入完成（约 6.5 秒）后自动进入破壳阶段。

### 08 · 破壳瞬间

![破壳瞬间](docs/screenshots/08-hatch-boom.webp)

- 能量注满后蛋壳破开：两侧礼炮以屏幕中线对称喷发礼花，魔法阵、闪电、冲击波等特效叠加。
- 画面闪白后进入明亮的结果页。

### 09 · 破壳成功 · 年度宠物

![破壳成功](docs/screenshots/09-result-hero.webp)

- 回到明亮纸质编辑风：顶部 `破壳成功 · 你的 2026 年度宠物`，大字展示年度宠物名（例：「高产水母」）与人格标签。
- 中央宠物肖像卡（与封面同款卡面，但展示破壳后的宠物像素画，右上角贴排名贴纸）。
- 下方徽章展示团队排名与击败比例，跑马灯滚动关键词，顶部有用户名。
- 背景叠加对称烟花与彩带。

### 10 · 年度寄语

![年度寄语](docs/screenshots/10-result-quote.webp)

- 上滑进入寄语屏：引用体年度寄语、署名、`2026 GRADUATED` 印章。
- 操作按钮：「再养一次」（重新开始）与「换一位同学 ▸」（仅在 `?debug=1` 时显示）。
- 页脚标注数据来源与数据截至日期。

---

## 交互与设计亮点

- **双画风叙事**：封面 / 数据长卷 / 结果页为明亮纸质编辑风（米白纸底 `#F3EEE3` + 墨黑 `#161412` + 青柠 / 阳光黄 / 粉 / 天蓝高饱和色块 + 硬阴影）；孵化时刻切换为暗色夕阳像素场景，形成「数据铺垫 → 高能孵化 → 破壳揭晓」的情绪曲线。
- **整屏滚动长卷**：报告页使用 CSS `scroll-snap` 一屏一屏上滑，无需「下一步」按钮。
- **长按蛋体注入能量**：不遮挡数据条，蛋体本身就是操作区；带虚线感应圈、气泡提示与按住 / 暂停 / 继续三态反馈，进度条实时显示 `N / 10 条数据已注入`。
- **一条数据一个专属特效**：10 条能量签各自绑定一个 `pixelfx` 像素特效（见下表），注入完成瞬间在蛋体上方爆发。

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

- **年度人格系统**：5 种原型（`builder` 基建狂魔 → 基建史莱姆、`firefighter` 救火队长 → 救火之灵、`integrator` 合并大师 → 协作之蝶、`evergreen` 稳定输出机 → 常青蛙、`machine` 高产输出王 → 高产水母），由提交类型占比、出勤稳定度与日均提交量自动计算，附带四维特征条与寄语。
- **响应式与适配**：全部尺寸基于容器单位（`cqw` / `cqh`）与 `env(safe-area-inset-*)`，适配刘海屏；支持 `prefers-reduced-motion` 降级动画。
- **音效开关**：右上角 `♪` 按钮可静音（WebAudio 合成音效，无外部音频文件）。
- **零依赖运行**：数据内联为 `data.js`（`window.PET_DATA`），直接 `file://` 双击打开也能完整运行。

---

## 快速开始

项目是纯静态前端，不需要安装依赖，也不需要构建。

**第一步：放入数据文件**

仓库不包含数据文件，请先把示例数据复制为 `data.js`：

```bash
cp web/pet/data.example.js web/pet/data.js
```

（接入真实数据时，用同样格式的 `window.PET_DATA = {...}` 覆盖 `web/pet/data.js` 即可。）

**第二步：打开页面**

方式一：直接打开文件

```bash
open web/pet/index.html
```

方式二：起一个静态文件服务器（推荐，方便手机同局域网访问）

```bash
python3 -m http.server 8000
# 浏览器打开：
#   http://localhost:8000/web/pet/index.html?m=demo
# 手机（同一 Wi-Fi）：
#   http://<你的电脑局域网 IP>:8000/web/pet/index.html?m=demo
```

> 建议在手机或 Chrome DevTools 的移动设备模拟（402 × 874）中查看，桌面宽屏下内容按 402 × 874 比例缩放显示。

### URL 参数

| 参数 | 说明 |
|------|------|
| `?m=<成员 id>` | 指定查看哪位成员的报告，匹配 `PET_DATA.members[].id`，缺省为列表第一位。示例数据中的 id 为 `demo` |
| `?debug=1` | 调试模式：显示封面的人员选择器与结果页的「换一位同学」按钮（正式使用时默认隐藏，一人一报告） |

---

## 数据格式

`web/pet/data.js` 内容形如：

```js
window.PET_DATA = {
  year: 2026,
  dataEnd: '2026-12-04',
  generatedAt: '2026-12-17',
  team: { commits: 3200, members: 12, repos: 24, activeDays: 210 },
  members: [
    {
      id: 'demo',
      name: 'demo',
      commits: 528,
      merges: 42,
      activeDays: 86,
      rank: 3,
      members: 12,
      firstDay: '2026-01-08',
      lastDay: '2026-12-04',
      repoCount: 5,
      topRepos: [{ name: 'aurora-dashboard', commits: 212 }, /* ... */],
      bestDay: { date: '2026-11-18', commits: 64, weekday: '三' },
      bestMonth: { month: 11, commits: 268 },
      monthly: [/* 12 个月的提交数 */],
      weekdays: [/* 周一至周日的提交数 */],
      bestWeekday: '周二',
      streak: 9,
      counts: { feat: 132, fix: 78, refactor: 24, docs: 96, test: 42, chore: 28, other: 30 },
      categories: [/* [{ label, count }] */],
      fun: {
        linesAdded: 38460, linesDeleted: 10240, nightPct: 24,
        coffee: 81, avgPerDay: 6.1, pctBeaten: 82,
        teamCommits: 3200, teamShare: 16.5, activePct: 24,
      },
      persona: {
        key: 'machine', name: '高产输出王', tagline: '...', desc: '...',
        colors: ['#55C6F5', '#FFD23F'],
        traits: [{ label: '高产输出', value: 0.82 }, /* ... */],
      },
      quality: { label: '代码守护者', value: 132, unit: '次修复与重构', source: '质量守护', sourceEnd: null },
      pet: { kind: 'jellyfish', name: '高产水母', desc: '...' },
      quote: '...',
    },
  ],
};
```

- `pet.kind` 支持 `slime` / `wisp` / `butterfly` / `frog` / `jellyfish`，对应 Canvas 实时绘制的宠物形象。
- `persona.key` 支持 `builder` / `firefighter` / `integrator` / `evergreen` / `machine`，决定配色与人格文案。
- 完整可运行样例见 [`web/pet/data.example.js`](web/pet/data.example.js)。

---

## 项目结构

```text
.
├── README.md
├── docs/
│   └── screenshots/            # 本 README 使用的 10 张报告截图（webp，示例数据）
├── web/
│   └── pet/                    # ★ 年度养成计划 · 宠物蛋报告（当前主产品）
│       ├── index.html          #   页面结构：intro / report(5 屏) / result(2 屏) + 特效叠加层
│       ├── style.css           #   双画风样式（明亮编辑风 + 暗色像素场景），cqw/cqh 响应式
│       ├── pet.js              #   核心逻辑：蛋与宠物像素绘制、滚动叙事、长按注能、特效调度、结算
│       ├── data.example.js     #   虚构示例数据（window.PET_DATA），本地预览用
│       ├── data.js             #   真实数据文件（gitignore，不随仓库分发）
│       ├── pixelfx.bundle.js   #   pixelfx 像素特效打包产物
│       └── entry.js            #   pixelfx 打包入口（esbuild 参考）
└── vendor/
    └── pixelfx/                # 像素特效库（MIT）
```

---

## 技术栈

- **纯原生 HTML + CSS + JavaScript**，无框架、无运行时依赖、无构建步骤。
- **Canvas 2D**：蛋与宠物像素画实时绘制（96 × 128 像素底图按容器单位放大），特效绘制在独立透明叠加层 `#fxOverlay` 上。
- **pixelfx**（[`vendor/pixelfx`](vendor/pixelfx/README.md)，MIT）：像素风粒子特效库，仅打包了报告用到的特效子集（`web/pet/pixelfx.bundle.js`，由 esbuild 生成）。
- **CSS 容器查询单位**（`cqw` / `cqh`）+ `scroll-snap` + CSS 动画，配合 `prefers-reduced-motion` 降级。
- **WebAudio** 合成音效（无外部音频资源）。

---

## 致谢与许可

- 像素特效来自 [`vendor/pixelfx`](vendor/pixelfx/README.md)（MIT License，Copyright © 2026 Patch）。
- 示例数据中的成员、仓库与数字均为虚构，仅用于展示页面效果。
