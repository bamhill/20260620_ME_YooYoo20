# Timeline Narrative 模板

## 快速开始

1. 复制模板到新项目目录
2. 编辑 `data/site.json` — 填写标题、阶段、寄语
3. 编辑 `data/events.json` — 填写里程碑事件
4. 把照片放到 `public/photos/` 下，按 `YYYYMM 类别 事件名/` 分文件夹
5. 把作品图片放到 `public/creation/` 下
6. 运行: `npm install && python scripts/rebuild-data.py && npm run build && node scripts/deploy.js`
7. 打开 `dist/index.html`

## 照片文件夹命名规则

```
public/photos/
  200706 生活 出生/      ← YYYYMM + 空格 + 类别 + 空格 + 事件名
    DSCN1738.JPG
  200801 生活 暴雪/
    ...
```

## 参考案例

- **悠悠二十载**: 20260601_ME_YooYoo — 个人成长纪念 (5阶段, 1525张照片)
- **信管30年**: 20260522_JustInfo30 — 专业周年纪念 (3阶段, ~800张照片)
