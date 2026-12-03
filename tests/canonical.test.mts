// Each address names itself as the official one. A fixed home-page canonical in the shared page told search engines every About page was a copy of "/".
import { readFileSync } from 'node:fs';
import { canonicalUrl, setCanonical } from '../src/lib/aboutRoutes.ts';
import { ok } from './helpers.mts';

const read = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
ok('the shared page names no canonical address', !/rel="canonical"/.test(read('index.html')));
ok('the home address', canonicalUrl('/') === 'https://nenya.biz/');
ok('an About page names itself, without a trailing slash', canonicalUrl('/about/terms/') === 'https://nenya.biz/about/terms');

// A stand-in document: one head that can hold the link.
let link: { rel?: string; href?: string; setAttribute(k: 'rel' | 'href', v: string): void } | null = null;
(globalThis as any).document = {
  querySelector: () => link,
  createElement: () => ({ setAttribute(this: any, k: string, v: string) { this[k] = v; } }),
  head: { appendChild: (n: any) => { link = n; } },
};
setCanonical('/about/terms');
ok('the link is added when the page has none', (link as any)?.rel === 'canonical' && (link as any)?.href === 'https://nenya.biz/about/terms');
const first = link;
setCanonical('/');
ok('and reused afterwards', link === first && (link as any).href === 'https://nenya.biz/');

ok('the About pages set it', /setCanonical\(path\)/.test(read('src/app/components/AboutNenya.tsx')));
ok('the Smithy guides set it', /setCanonical\(smithyPath\(/.test(read('src/app/components/about/Smithy.tsx')));
ok('the rest of the app sets it', /setCanonical\(/.test(read('src/app/App.tsx')));
ok('the plain summary page names itself', /<link rel="canonical" href="https:\/\/nenya\.biz\/about-nenya\.html"/.test(read('public/about-nenya.html')));
