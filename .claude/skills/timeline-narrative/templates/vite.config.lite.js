import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  base: './',
  define: {
    __DATA_PATH__: JSON.stringify('./data/photos-lite'),
    __FULL_MODE__: 'false',
  },
  plugins: [viteSingleFile()],
  build: {
    outDir: 'dist-lite',
    assetsDir: 'assets',
    cssCodeSplit: false,
  },
  server: {
    port: 3001,
    open: false,
    fs: { allow: ['..'] },
  },
});
