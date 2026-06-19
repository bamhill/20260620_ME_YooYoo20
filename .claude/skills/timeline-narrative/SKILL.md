---
name: timeline-narrative
description: |
  时间线叙事网站生成器——JSON 数据驱动的多阶段纪念/历程展示网站，侧边栏导航 +
  事件轴 + 照片墙 + 作品展示。适用于 XX 周年、人物成长纪念、机构历程回顾。
  TRIGGER: "做一个纪念网站"、"XX周年"、"成长历程"、"历程展示"、"时间线网站"、
  "timeline narrative"、"做一个XX的纪念站"、"做个时光轴"。
  DO NOT trigger on: 企业数字化历程（用 digitization-narrative）、学术编码（用 digitization-grounded-theory）。
---

# timeline-narrative — 时间线叙事网站生成器

生成一个零框架、单文件部署的全栈纪念网站：左侧阶段导航 + 中间大字封面 + 事件时间轴 + CSS 瀑布流照片墙 + 作品展示 + 结尾。

## 参考案例

| 项目 | 类型 | 阶段数 | 照片量 | 特色 |
|------|------|--------|--------|------|
| 悠悠二十载 | 个人成长纪念 | 5 阶段 (2007-2026) | 1525 张 | 婴童→成人，涂鸦/书法作品 |
| 信管30年 (JustInfo30) | 专业周年纪念 | 3 阶段 (1996-2026) | ~800 张 | 系史叙事，毕业照横滚 |

## 触发条件

- "做一个纪念网站"、"做一个人物成长网站"
- "XX周年纪念站"、"XX历程展示"
- "做一个时光轴网站"、"做一个和悠悠二十载类似的网站"
- 用户描述一个跨多年、分阶段的时间线叙事需求

## 输入参数（用户确认阶段）

| 参数 | 必填 | 说明 | 示例 |
|------|:--:|------|------|
| 主题/标题 | ✓ | 网站主标题 | "悠悠二十载" |
| 主角名称 | ✓ | 人物名或机构名 | "翁梓宸" |
| 时间跨度 | ✓ | 起止年份 | 2007-2026 |
| 阶段划分 | ✓ | 2-6个阶段，每阶段包含名称/年份/描述 | "萌芽 (2007-2010)" |
| 品牌色 | - | 主色调，默认绛红+古铜 | `#CC3329` |
| 照片目录 | ✓ | 照片按 `YYYYMM 类别 事件名/` 分文件夹 | `public/photos/` |
| 事件数据 | - | 里程碑事件（年份/月份/类型/标题） | events.json |
| 作品数据 | - | 涂鸦/书法/作文等，按年份归入阶段 | works.json |

## 处理逻辑

```
确认需求 → 从模板创建项目 → 填充 site.json + events.json
         → 组织照片到 public/photos/ → python scripts/rebuild-data.py
         → npm run build && node scripts/deploy.js → dist/index.html
```

1. 询问标题、主角、时间跨度、阶段划分
2. 从 `templates/` 复制脚手架到新项目
3. 根据用户信息编辑 `data/site.json` + `data/events.json`
4. 用户放入照片后运行 `rebuild-data.py` 生成照片索引 JSON
5. 构建: `npm run build && node scripts/deploy.js` → `dist/index.html`
6. 单文件可双击打开或部署到任意静态服务器

## 输出格式

```
{project}/
├── index.html              # Vite 入口 (纯 HTML 骨架)
├── src/
│   ├── main.js             # 入口：加载数据、渲染所有模块
│   ├── sidebar.js          # 左侧阶段导航 + 滚动同步
│   ├── hero.js             # 大字封面 + 印章
│   ├── origin.js           # 起源故事区
│   ├── timeline.js         # 阶段渲染 + 事件轴 + 照片墙 + 年份筛选
│   ├── quotes.js           # 寄语/引用
│   ├── ending.js           # 尾声
│   ├── lightbox.js         # 照片灯箱
│   ├── utils.js            # 共享工具
│   └── style.css           # 全部样式
├── data/
│   ├── site.json           # 站点配置 (hero/phases/quotes/ending)
│   ├── events.json         # 里程碑事件
│   ├── works.json          # 作品数据 (doodles/calligraphy/essays)
│   └── photos/             # 照片索引 JSON (由 rebuild-data.py 生成)
├── public/
│   ├── photos/             # 原始照片 (YYYYMM 类别 事件名/)
│   └── creation/           # 作品图片
├── scripts/
│   ├── rebuild-data.py     # 照片索引生成 + 去重
│   ├── generate-manifest.py# 从 F: 盘生成初始数据
│   ├── deploy.js           # 内联 JSON 数据 + file:// 兼容
│   └── resize-package.js   # 生成压缩版缩略图
├── vite.config.js          # Vite + viteSingleFile + sharp 缩略图中间件
└── package.json
```

## 关键设计决策

1. **单文件部署**: `vite-plugin-singlefile` 内联 JS/CSS，`deploy.js` 将 JSON 数据嵌入 `<head>` 中 `<script type="application/json">`，同时处理 `file://` 兼容性（移除 `type="module"`，移动 `<script>` 到 `</body>` 前）。

2. **照片懒加载**: 默认显示 30 张 + "+N 张" 按钮，按年份按需加载更多。`<img loading="lazy">` 屏幕外不加载。

3. **CSS 瀑布流**: 使用 `column-count: 4` 原生 CSS 列布局，不依赖 JS 计算位置。配合 `break-inside: avoid` 防止图片跨列断裂。

4. **年份筛选**: 点击事件轴年份 → 筛选该年照片 → 再点恢复默认视图。年份视图同样 30 张起步 + "+N" 展开。

5. **数据去重**: `rebuild-data.py` 确保 `-initial.json` 和 `-{year}.json` 不重叠，源头避免重复。

## 自定义指南

### 改阶段数
编辑 `data/site.json` → `phases` 数组 + `data/events.json` → 对应 `id`。
修改 `src/main.js` → `phaseRanges` 年份范围映射。

### 改配色
编辑 `src/style.css` → `:root` 中的 CSS 变量：`--seal`(主色), `--gold`(辅色), `--paper`(底色)。

### 加新模块
在 `src/` 新建 JS 文件，import 入 `main.js`，在 `init()` 中调用渲染。

## 与 digitization-narrative 的区别

| | timeline-narrative | digitization-narrative |
|------|------|------|
| 适用场景 | 人物成长/周年纪念 | 企业数字化历程 |
| 照片墙 | ✓ (核心功能) | - |
| 深色主题 | - | ✓ |
| 学术编码 | - | ✓ (需 grounded-theory) |
| 部署方式 | file:// 单文件 | Next.js static export |
