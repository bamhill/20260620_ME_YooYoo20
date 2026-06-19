# 架构 Review: Code Smell 清单

> 2026-06-17 | 输出：并行改进的方向依据

## 5 个 Code Smell

**#1 [样式/架构] color/字号/间距散落 style.css 各处，无 centralized tokens**
- `:root` 已有主色（`--seal`/`--gold`/`--mid`/`--dark`/`--pine`）和 ink/line 体系
- 但字号值（.56rem→1rem 共 15+ 个 unique 值）、间距值（8px/10px/12px/14px/…）、圆角值（2px/6px/12px/…）散落在 50+ 个 selector 里
- → 修：字号提取到 `:root`（`--fs-micro:0.56rem; --fs-small:0.68rem; --fs-body:0.8rem; --fs-hd:1rem; --fs-title:2.8rem; …`），selector 引用变量
- 涉及文件: `src/style.css`

**#2 [机制/工程化] vite.config.js photoServer 中间件 try/catch 吞错误**
- sharp 处理失败 `→ catch → createReadStream 原图`，无 `console.error`、无 fallback 标记
- 导致浏览器永久缓存 1.5MB 原图（Cache-Control immutable 已设）
- → 修：catch 加 `console.error('[photo-server] sharp fail:', srcPath, e.message)` + fallback 响应不加 immutable
- 涉及文件: `vite.config.js`

**#3 [机制] photoServer 中间件无并发控制**
- 30+ 张照片同时请求 → 30 个 sharp 进程并行 → CPU 100%
- → 修：加简单 semaphore（max 4 concurrent）
- 涉及文件: `vite.config.js`

**#4 [架构] timeline.js renderPis 的 year 提取用正则，耦合数据格式**
- `p.s.match(/photos\/(\d{4})/)` — 数据源字段 `s` 的格式变化会静默失效
- 没有 schema/type 校验；`s`/`c`/`t` 字段含义靠命名惯性
- → 修：定义 PhotoItem schema（可选，最小改动是加 guard + warn）
- 涉及文件: `src/timeline.js`, `data/photos/phase-*.json`

**#5 [架构/机制] loadedCount + ALL_PHOTOS 是 timeline.js 模块级可变状态**
- 两个 cache 对象共享跨 phase 调用，无生命周期管理（无穷增长：用户翻完 5 个 phase → 所有 phase 照片常驻内存）
- → 修：加简单 eviction（离屏 2 个 phase 以上的 `ALL_PHOTOS[phaseId]=null`）或暂不改（照片数 12K 以内内存 OK）
- 涉及文件: `src/timeline.js`

## 优先级

| # | 紧急度 | 修 | 不改的影响 |
|---|---|---|---|
| #2 | P0 | catch 加 log + fallback 不加 immutable | 用户每次 reload 慢（cache 假缩略图）|
| #3 | P1 | 加 max-4 semaphore | 30+ 并发 sharp CPU 骤升 |
| #1 | P2 | 提取 tokens | 难维护，不一致渐增 |
| #4 | P3 | 加 guard | 数据格式变时静默坏掉 |
| #5 | P4 | 暂不改 | 12K 照片 < 100MB，当前可接受 |
