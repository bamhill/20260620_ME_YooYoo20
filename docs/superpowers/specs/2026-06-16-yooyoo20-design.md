# YooYoo 20 — 悠悠二十载生日纪念站 · 最终设计

**日期**: 2026-06-16 | **状态**: 已确认 | **参考**: JustInfo30 架构 + 上版 YooYoo20 设计精华

## 一、项目定位

给儿子悠悠（翁梓宸，2007.06.05 出生）的 20 岁生日单页纪念站。
制作人：妈妈。叙事声音：第三人称记录 + 每阶段末妈妈直接对悠悠说话（C 模式）。
核心感受目标：被记录的震撼 + 对自己的重新发现 + "妈妈爱你"。

## 二、技术栈

| 层 | 选型 | 来源 |
|---|---|---|
| 构建 | Vite 6 + vite-plugin-singlefile | JustInfo30 |
| 语言 | 原生 JS (ES modules)，零框架 | JustInfo30 |
| 数据 | site.json + events.json + photos.json | JustInfo30 数据驱动模式 |
| 主题 | CSS 自定义属性，单主题暖色纸纹 | 上版继承 |
| 缩略图 | Sharp 生成 | JustInfo30 |
| 部署 | 单 HTML，file:// 可用 | JustInfo30 |
| 设计 | frontend-design + minimalist-ui + ui-ux-pro-max | 本次引入 |

## 三、五阶段

| # | 命名 | 学段 | 年份 | 圆点色 | 色值 |
|---|---|---|---|---|---|
| 0 | 垂髫·初见 | 小娃娃 | 2007.06—2010.08 | 朱印 | `#c8795c` |
| 1 | 孩提·学步 | 幼儿园 | 2010.09—2013.08 | 金 | `#b8895e` |
| 2 | 幼学·知新 | 小学 | 2013.09—2019.08 | 棕 | `#9e7a58` |
| 3 | 青衿·問道 | 中学 | 2019.09—2025.06 | 墨褐 | `#6b5e55` |
| 4 | 弱冠·探微 | 大学 | 2025.06— | 松绿 | `#5c7d6e` |

## 四、布局架构（侧边栏 + 内容区）

左侧 340px 固定侧边栏：书法水印"悠" → 五阶段圆点时间线（可点击导航）→ 印章 footer
右侧内容区：垂直滚动，IntersectionObserver 联动侧边栏高亮

```
┌─────────────┬──────────────────────────────────┐
│  Sidebar    │  Content                         │
│  340px      │                                  │
│  书法水印   │  [Hero]    开屏大字 + 水印年份    │
│  阶段导航   │  [Origin]  诞生故事               │
│  ● 垂髫     │  [Phase 0] 垂髫·初见              │
│  ● 孩提     │    年标题 → 月卡片 → 事件轴        │
│  ● 幼学     │    照片瀑布流                      │
│  ● 青衿     │    创作时光（涂鸦+作文）            │
│  ● 弱冠     │    翰墨（书法）                    │
│  印章footer │    爸爸妈妈的记录                   │
│             │    印记（荣誉）                    │
│             │    💬 妈妈的话 ← 每阶段末           │
│             │  ... (Phase 1..4 同上结构)         │
│             │  [Certificates] 证书时间轴          │
│             │  [Quotes]   悠悠的话（便签卡片）     │
│             │  [Ending]   尾声 + 父母寄语          │
└─────────────┴──────────────────────────────────┘
```

## 五、配色系统

```css
--paper:       #f9f3e8    /* 暖纸底 */
--paper-deep:  #efe0cc
--ink:         #2e2925    /* 墨色正文 */
--ink-light:   #5c4f44
--ink-faint:   #8a7a68
--seal:        #c8795c    /* 朱印 — stage 0 */
--gold:        #b8895e    /* 金 — stage 1 */
--mid:         #9e7a58    /* 棕 — stage 2 */
--dark:        #6b5e55    /* 墨褐 — stage 3 */
--pine:        #5c7d6e    /* 松绿 — stage 4 */
```

## 六、视觉设计规范

- **纸纹背景**: SVG feTurbulence 噪点叠加（opacity 0.04），暖纸底色
- **照片墙**: column-count masonry，gap 3-6px，sepia(0.06) 暖化
- **分隔线**: gradient（transparent → color → transparent）
- **印章元素**: 圆形 border + 宋体字 + opacity 0.55
- **标题**: STSong / SimSun / 宋体，字距 0.1-0.4em，无斜体
- **正文**: PingFang SC / Microsoft YaHei，系统字体栈
- **禁止**: 白色边框、斜体、冷色调、数码感
- **动画**: IntersectionObserver 滚动渐入，hover 微动，非花哨
- **加载屏**: 大字年份 + 进度条淡化

## 七、模块架构（15 个文件）

| 模块 | 职责 | 设计来源 |
|---|---|---|
| `main.js` | 入口 + 加载 JSON + 渲染调度 + 侧边栏联动 | JustInfo30 改编 |
| `theme.js` | CSS 变量初始化 | JustInfo30 |
| `hero.js` | 开屏大字 "悠悠二十载" + 水印 "悠" + 弹跳箭头 | 上版精华 |
| `sidebar.js` | 左侧固定导航 + 五阶段圆点 + 滚动高亮联动 | 上版改编 |
| `origin.js` | 诞生故事（出生 + 回家 + 早期照片） | 上版精华 |
| `timeline.js` | 五阶段渲染：年标题 + 月封面卡片 + 事件轴 + 照片墙 | 上版精华 |
| `masonry.js` | column-count 瀑布流 + 分类筛选（生活/好友/学习） | JustInfo30 |
| `lightbox.js` | 照片灯箱（方向键导航 / Escape 关闭） | JustInfo30 |
| `artworks.js` | 创作时光（涂鸦+作文）+ 翰墨（书法） | 上版独有 |
| `certificates.js` | 学习证书 + 文体证书网格 | 上版改编 |
| `records.js` | 爸爸妈妈的记录（每阶段右侧浮栏） | 上版独有 |
| `quotes.js` | 悠悠的话（童言便签卡片，仿手写笔记本） | 上版独有 |
| `mom-note.js` | 💬 妈妈的话（每阶段末，第二人称对悠悠说） | **新增** |
| `ending.js` | 尾声 + 成长统计 + "爸爸 & 妈妈 永远爱你" + 印章 | 上版精华 |
| `style.css` | 全部样式 + 纸纹 + 排版 + 动效 | 上版精华 |
| `utils.js` | 共享工具函数 | JustInfo30 |

## 八、叙事结构（每阶段内部）

```
[阶段标题] 垂髫·初见
[阶段描述] 来到这个世界的最初六年……
[年份标题] 2007 年
  [月卡片] 6月·出生 | 7月·回家 | 10月·百露 | ...
  [事件轴] 2007.06.05 出生 / 2007.07 第一次回家 / ...
  [照片瀑布流] 按年月组织的照片
[创作时光] 涂鸦 + 作文（仅在有的阶段）
[翰墨] 书法作品（仅在有的阶段）
[爸爸妈妈的记录] 右侧浮栏
[印记] 荣誉里程碑
[💬 妈妈的话] ← 每阶段最末，妈妈直接对悠悠说的一段话
```

## 九、数据文件

### site.json — 站点配置
site.json 是唯一的"内容结构文件"，包含 hero、origin、5 个 phase、ending 的全部文字内容和结构配置。由人工编写和维护，是所有渲染模块的数据源。

### events.json — 详细事件
从 `！！时间脉络Y20.docx` 解析生成。结构：
```json
[{ "id": "phase-0", "events": [{ "year": "2007", "month": "06", "title": "出生", "detail": "...", "type": "成长", "media": "" }] }]
```

### photos.json — 照片清单
Python 脚本扫描 `F:\20260520_Yooyoo20\photos\` 生成。
文件夹命名 `YYYYMM_类别_事件名` 自动拆解年月/分类/事件。
照片原文件保留 F: 盘，仅缩略图进入项目。

## 十、内容资产清单

| 资产 | 位置 | 数量 | 状态 |
|---|---|---|---|
| 时间脉络 docx | 当前项目根 | 1 个 (14.8KB) | 待解析 |
| 照片 | F:\20260520_Yooyoo20\photos\ | 13,342 张 | 已按年月分类 |
| 作品·涂鸦 | F:\20260520_Yooyoo20\02 作品\00 涂鸦\ | 15+ 张 | 已就位 |
| 作品·书法 | F:\20260520_Yooyoo20\02 作品\01 书法\ | 10+ 张 | 已就位 |
| 作品·作文 | F:\20260520_Yooyoo20\02 作品\02 作文\ | 2 张 | 已就位 |
| 悠悠的话 | F:\20260520_Yooyoo20\03 悠悠的话\ | 5 个 txt | 已转录 |
| 证书 | F:\20260520_Yooyoo20\04 证书\ | 30+ 张 | 已就位 |
| 视频 | F:\20260520_Yooyoo20\00_悠悠视频及其他\ | 若干 | 待评估 |

## 十一、构建流程

1. `python scripts/generate-manifest.py` → 扫描 F: 盘 photos/ → photos.json (13K+ 条目)
2. `python scripts/parse-docx.py` → 解析时间脉络 docx → events.json
3. `node scripts/generate-thumbnails.js` → Sharp 从 F: 盘读取 → 生成缩略图到 public/
4. `npm run dev` → Vite dev server（开发调试）
5. `npm run build` → Vite + singlefile → dist/index.html（file:// 可用）

## 十二、设计 Skill 调用计划

| 阶段 | Skill | 用途 |
|---|---|---|
| 实施前 | `superpowers:writing-plans` | 编写详细实施计划 |
| UI 构建 | `frontend-design` | 主构建，出有辨识度的页面 |
| 设计系统 | `ui-ux-pro-max` | 配色/字体/间距/圆角系统级把控 |
| 纸纹质感 | `minimalist-ui` | 暖色纸纹、宋体排版、留白节奏 |
| 品质把关 | `high-end-visual-design` | 确保不像模板，有高级感 |
| 代码审查 | `claude-scholar:code-review-excellence` | 每次模块完成后审查 |
| 测试验证 | `superpowers:verification-before-completion` | 构建后全链路验证 |
