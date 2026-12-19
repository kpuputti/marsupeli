import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

// Writes the list of built files (and a version made from their contents)
// into dist/sw.js, so the service worker can cache the whole game at install.
function precache() {
  let outDir;
  return {
    name: 'marsupeli-precache',
    apply: 'build',
    configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
    closeBundle() {
      const files = [];
      const walk = (dir) => {
        for (const f of readdirSync(dir)) {
          const p = join(dir, f);
          if (statSync(p).isDirectory()) walk(p);
          else files.push(relative(outDir, p).split(sep).join('/'));
        }
      };
      walk(outDir);
      const list = files.filter((f) => f !== 'sw.js' && f !== 'index.html' && !f.endsWith('.map')).sort();
      const hash = createHash('sha1');
      for (const f of [...list, 'index.html']) hash.update(f).update(readFileSync(join(outDir, f)));
      const head = `self.__PRECACHE = ${JSON.stringify(list.map((f) => `./${f}`))};\nself.__VERSION = '${hash.digest('hex').slice(0, 10)}';\n`;
      const sw = join(outDir, 'sw.js');
      writeFileSync(sw, head + readFileSync(sw, 'utf8'));
    },
  };
}

export default defineConfig({
  root: 'game',
  base: process.env.VITE_BASE ?? '/marsupeli/',
  plugins: [precache()],
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { port: 5173, host: true },
  preview: { port: 4173 },
  test: {
    root: '.',
    include: ['test/unit/**/*.test.js'],
    environment: 'node',
  },
});
