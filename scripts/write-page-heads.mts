// Runs after `vite build`. Every About page and Smithy guide is the same app, so the host serves one home page for all of them. This writes a
// copy of the built home page for each of those addresses, with that page's own title and canonical link already in the HTML:
//   /about/terms  ->  dist/about/terms.html   (the host serves /about/terms from terms.html)
// A file, not a folder with index.html, because the host redirects a folder's address to one ending in a slash, and the official address has none.
// The app loads over each copy and behaves exactly as before. Pages that already have their own file are left alone.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { headFor, withHead } from '../src/lib/pageHeads.ts';

const dist = 'dist';
const home = readFileSync(join(dist, 'index.html'), 'utf8');
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/nenya\.biz(\/[^<]*)<\/loc>/g)].map((m) => m[1]!);
let written = 0;
for (const p of paths) {
  const head = headFor(p);
  if (!head) continue;
  const file = join(dist, `${p}.html`);
  if (existsSync(file) || existsSync(join(dist, p, 'index.html'))) continue;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, withHead(home, head));
  written++;
}
console.log(`write-page-heads: ${written} page${written === 1 ? '' : 's'} written`);
