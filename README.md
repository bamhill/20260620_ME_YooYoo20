# 悠悠二十载 · 时间线叙事网站生成器

> 填 JSON、放照片、一条命令，生成双击即开的纪念网站。已用于个人成长纪念（悠悠二十载）和专业周年纪念（信管30年）。

## 解决的问题

给重要的人或机构做纪念网站，通常要写前端代码、配服务器、手动排版照片。这个工具把整个过程简化成了三件事：

1. 填 JSON 配置文件（标题、阶段、事件、寄语）
2. 按 `YYYYMM 类别 事件名/` 放照片
3. 跑一条命令，生成单文件 HTML，双击即开

![悠悠二十载](00_origin/yy20_0.jpg)

*悠悠二十载——个人成长纪念（5阶段，12000+张照片）*

![信管30年](00_origin/info30_0.png)

*信管30年——专业周年纪念（3阶段）*

## 快速使用

### 方式一：Claude Code Skill（推荐）

在 Claude Code 中说：

```
"做一个纪念网站，类似悠悠二十载"
"生成一个 XX 周年纪念站"
```

AI 会按照模板引导你填写信息、组织照片、生成网站。

### 方式二：手动使用模板

```bash
git clone https://github.com/bamhill/20260620_ME_YooYoo20.git
cd YooYoo20
npm install

# 1. 编辑 data/site.json（标题、阶段、寄语）
# 2. 编辑 data/events.json（里程碑事件）
# 3. 放照片到 public/photos/（YYYYMM 类别 事件名/）
# 4. 生成照片索引
python scripts/rebuild-data.py

# 5. 构建
npm run build && node scripts/deploy.js

# 6. 打开 dist/index.html
```

## 项目结构

```
├── src/                    # 通用 JS/CSS（11个模块，不需要改）
│   ├── main.js             # 入口：加载数据、渲染
│   ├── timeline.js         # 阶段渲染 + 事件轴 + 照片墙
│   ├── sidebar.js          # 左侧阶段导航
│   ├── hero.js             # 大字封面 + 印章
│   └── ...                 # lightbox / quotes / ending
├── data/                   # JSON 配置（改这里即可）
│   ├── site.json           # 站点标题、阶段、配色
│   ├── events.json         # 里程碑事件
│   └── works.json          # 作品数据（涂鸦/书法）
├── scripts/
│   ├── rebuild-data.py     # 照片索引生成 + 去重
│   └── deploy.js           # 内联数据 + file:// 兼容
├── .claude/skills/
│   └── timeline-narrative/ # Claude Code Skill
└── dist/index.html         # 产出：单文件，双击即开
```

## 功能特色

- ✅ **JSON 数据驱动**：改内容不改代码，悠悠和信管30年共用同一套 JS
- ✅ **CSS 瀑布流照片墙**：column-count 原生布局，不依赖 JS 计算
- ✅ **事件轴**：年份圆点 + hover 卡片，点击筛选年份照片
- ✅ **按需加载**：默认 30 张 + "+N 张" 按钮，`<img loading="lazy">`
- ✅ **单文件部署**：所有数据内联到 HTML，双击即开
- ✅ **file:// 兼容**：无需服务器，U 盘拷走就能看
- ✅ **可复用 Skill**：`timeline-narrative` 供 Claude Code 调用

## 两个案例

| | 悠悠二十载 | 信管30年 (JustInfo30) |
|------|-----------|---------------------|
| 类型 | 个人成长纪念 | 专业周年纪念 |
| 阶段 | 5 阶段 (2007-2026) | 3 阶段 (1996-2026) |
| 照片 | 12000+ 张 | ~800 张 |
| 主题 | 宣纸暖色 | 深色科技风 |
| 代码 | 90% 相同 | 90% 相同 |

## 环境

- Node.js 18+ / Python 3.10+
- `npm install`（Vite + sharp + vite-plugin-singlefile）

---

**仓库地址：** https://github.com/bamhill/20260620_ME_YooYoo20

**悠悠二十年，从皱巴巴到笃悠悠。永远爱你。**
