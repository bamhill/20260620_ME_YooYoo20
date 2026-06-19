// Resize photos for gift package — 800px wide, JPEG quality 80
import { mkdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import sharp from 'sharp';

const SRC = 'dist';
const DST = '悠悠二十载_压缩版';
const WIDTH = 800;

async function* walk(dir) {
  const { readdir } = await import('fs/promises');
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

async function main() {
  let count = 0, skipped = 0;
  for await (const f of walk(SRC)) {
    const rel = f.replace(SRC + '\\', '').replace(SRC + '/', '');
    const dst = join(DST, rel);

    // Copy non-image files as-is
    const ext = rel.split('.').pop().toLowerCase();
    if (!['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      await mkdir(dirname(dst), { recursive: true });
      const { copyFile } = await import('fs/promises');
      await copyFile(f, dst);
      skipped++;
      continue;
    }

    // Resize image
    await mkdir(dirname(dst), { recursive: true });
    try {
      const buf = await sharp(f).rotate().resize(WIDTH).jpeg({ quality: 80 }).toBuffer();
      const { writeFile } = await import('fs/promises');
      await writeFile(dst, buf);
      count++;
      if (count % 100 === 0) console.log(`  ${count} photos resized...`);
    } catch (e) {
      console.error(`  FAIL: ${rel} — ${e.message}`);
      // Fallback: copy original
      const { copyFile } = await import('fs/promises');
      await copyFile(f, dst);
    }
  }
  console.log(`Done: ${count} photos resized, ${skipped} files copied`);
}

main().catch(e => { console.error(e); process.exit(1); });
