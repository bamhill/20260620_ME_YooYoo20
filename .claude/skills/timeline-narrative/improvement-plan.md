# Skill Improvement Plan: timeline-narrative

## Priority Summary
- **High Priority**: 2 items
- **Medium Priority**: 3 items
- **Low Priority**: 1 item

## High Priority

### 1. 添加 Agent 执行清单
**File**: SKILL.md — 新增加章节
**Dimension**: Organization
**Impact**: +5 points

**Current**: 处理逻辑是流程图伪代码，agent 不知道具体先做什么后做什么。

**Suggested**: 在 ## 处理逻辑 后新增：

```markdown
## Agent 执行清单

- [ ] 询问标题、主角、时间跨度、阶段划分
- [ ] 从 `templates/` 复制 src/ scripts/ index.html package.json vite.config.js 到目标目录
- [ ] 从 `templates/data/` 复制 site.json events.json works.json 到 data/
- [ ] 编辑 data/site.json：phases 数组、hero、quotes、ending
- [ ] 编辑 data/events.json：每个阶段的里程碑事件
- [ ] 组织照片到 public/photos/（YYYYMM 类别 事件名/）
- [ ] 运行 `npm install`
- [ ] 运行 `python scripts/rebuild-data.py`
- [ ] 运行 `npm run build && node scripts/deploy.js`
- [ ] 验证 `dist/index.html` 可双击打开
```

### 2. Frontmatter 补充英文触发词
**File**: SKILL.md:3-8
**Dimension**: Description
**Impact**: +3 points

**Current**:
```yaml
description: |
  时间线叙事网站生成器——JSON 数据驱动的多阶段纪念/历程展示网站...
  TRIGGER: "做一个纪念网站"、"XX周年"...
```

**Suggested**: 开头加一句 "This skill should be used when the user asks to build a timeline narrative memorial website, growth journey site, or institutional anniversary site." 然后接中文。

## Medium Priority

### 3. 提取关键设计决策到 references/
**File**: 新建 `references/design-decisions.md`
**Dimension**: Organization
**Impact**: +3 points

把 SKILL.md 中 ## 关键设计决策 章节移到 references/design-decisions.md，正文保留一句话概括 + 链接。

### 4. 自定义指南加代码示例
**File**: SKILL.md:102-112
**Dimension**: Style
**Impact**: +2 points

改阶段数、改配色的说明太简略。加一个具体示例：

```markdown
### 改阶段数（示例：从5阶段改为3阶段）
1. 编辑 `data/site.json` → `phases` 数组，删除后2个阶段对象
2. 编辑 `data/events.json` → 删除对应 id 的事件组
3. 编辑 `src/main.js` → `phaseRanges` 删除后2行
```

### 5. 添加模板文件完整性检查
**File**: SKILL.md — 或新建 `references/template-checklist.md`
**Dimension**: Structure
**Impact**: +2 points

列出模板中每个文件的作用和是否必须：
| 文件 | 必须 | 说明 |
|------|:--:|------|
| src/main.js | ✓ | 入口 |
| src/timeline.js | ✓ | 照片墙核心 |
| src/lightbox.js | - | 可选，照片灯箱 |
| scripts/generate-manifest.py | - | 仅当从 F: 盘导入时需要 |

## Low Priority

### 6. 处理逻辑用 mermaid 流程图
**File**: SKILL.md:44-48
**Dimension**: Style
**Impact**: +1 point

文本流程图改为 mermaid，更直观。

## Quick Wins
1. 加执行清单（15 分钟）→ +5 分，升到 B+  (91)
2. 加英文触发词（5 分钟）→ +3 分
3. 提取 references/（10 分钟）→ +3 分

## Estimated Time
- High: 20 min
- Medium: 30 min  
- Low: 5 min
- **Total**: ~1 hour

## Expected Score
- Current: **86 (B)**
- After High: **91 (A-)**
- After All: **95 (A)**
