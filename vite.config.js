import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

async function contentFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await contentFiles(path));
    else if (entry.name.endsWith('.json')) files.push(path);
  }
  return files;
}

function emitContent() {
  return {
    name: 'emit-content-packages',
    async buildStart() {
      for (const file of await contentFiles(join(process.cwd(), 'content'))) {
        this.emitFile({
          type: 'asset',
          fileName: `content/${relative(join(process.cwd(), 'content'), file)}`,
          source: await readFile(file)
        });
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [
    emitContent(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,json}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html'
      }
    })
  ]
});
