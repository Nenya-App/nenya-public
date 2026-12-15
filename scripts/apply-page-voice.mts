// Runs after `vite build`. With VITE_PAGE_VOICE=on, builds /read-page.js (src/lib/pageReaderStatic.ts) and adds it to the built Why Nenya page.
// With the switch off, it does nothing.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';

if (process.env.VITE_PAGE_VOICE !== 'on') { console.log('apply-page-voice: off, nothing changed'); process.exit(0); }
await build({
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  build: { outDir: 'dist', emptyOutDir: false, lib: { entry: 'src/lib/pageReaderStatic.ts', formats: ['iife'], name: 'nenyaReadPage', fileName: () => 'read-page.js' } },
});
const page = 'dist/why-nenya.html';
const html = readFileSync(page, 'utf8');
if (!html.includes('</body>')) throw new Error(`${page}: no </body>`);
writeFileSync(page, html.replace('</body>', '<script src="/read-page.js" defer></script>\n</body>'));
console.log('apply-page-voice: read-page.js added to why-nenya.html');
