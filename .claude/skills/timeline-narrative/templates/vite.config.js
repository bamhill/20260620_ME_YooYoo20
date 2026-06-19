import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { createReadStream, existsSync } from 'fs';
import { mkdir, readFile, writeFile } from 'fs/promises';
import { join, extname, dirname } from 'path';
import sharp from 'sharp';

const PHOTO_ROOT = 'F:/20260520_Yooyoo20';
const LOCAL_PHOTO_ROOT = 'public';
const THUMB_WIDTH = 800;
const THUMB_CACHE = 'F:/20260520_Yooyoo20/.thumb-cache';
const SHARP_CONCURRENCY = 4; // max 4 concurrent resize at a time
let sharpActive = 0;

function photoServer() {
  return {
    name: 'photo-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/photos/')) return next();
        const urlPath = decodeURIComponent(req.url);
        // 优先本地 public/photos/，再 F: 盘
        var srcPath = join(LOCAL_PHOTO_ROOT, urlPath);
        if (!existsSync(srcPath)) srcPath = join(PHOTO_ROOT, urlPath);
        if (!existsSync(srcPath)) return next();

        const ext = extname(srcPath).toLowerCase();
        const mimeMap = {
          '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
          '.png': 'image/png', '.gif': 'image/gif',
          '.svg': 'image/svg+xml', '.webp': 'image/webp'
        };
        const mime = mimeMap[ext] || 'application/octet-stream';
        const isImage = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);

        // 非图片 → 直接 stream
        if (!isImage) {
          res.setHeader('Content-Type', mime);
          createReadStream(srcPath).pipe(res);
          return;
        }

        // 图片 → 缩略图 + 磁盘缓存
        const cacheKey = urlPath.replace(/[\/\\:?*"<>|]/g, '_').slice(1) + `_w${THUMB_WIDTH}.jpg`;
        const cachePath = join(THUMB_CACHE, cacheKey);

        try {
          let buf;
          if (existsSync(cachePath)) {
            buf = await readFile(cachePath);
          } else {
            // 并发限流：等待直到活跃 < max
            while (sharpActive >= SHARP_CONCURRENCY) await new Promise(r => setTimeout(r, 200));
            sharpActive++;
            try {
              buf = await sharp(srcPath).rotate().resize(THUMB_WIDTH).jpeg({ quality: 80 }).toBuffer();
              await mkdir(dirname(cachePath), { recursive: true });
              await writeFile(cachePath, buf);
            } finally {
              sharpActive--;
            }
          }
          res.setHeader('Content-Type', 'image/jpeg');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.setHeader('ETag', `"thumb-${cacheKey}"`);
          res.end(buf);
        } catch (e) {
          console.error('[photo-server] sharp fail:', srcPath, e.message);
          // fallback: 原图 stream，不加 immutable（不让浏览器缓存假缩略图）
          res.setHeader('Content-Type', mime);
          res.setHeader('Cache-Control', 'no-cache');
          createReadStream(srcPath).pipe(res);
        }
      });
    }
  };
}

export default defineConfig({
  root: '.',
  publicDir: 'public',
  base: './',
  define: {
    __DATA_PATH__: JSON.stringify('./data'),
  },
  plugins: [photoServer(), viteSingleFile()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    cssCodeSplit: false,
  },
  server: {
    port: 3000,
    open: true,
    fs: { allow: ['..', PHOTO_ROOT] },
  },
});