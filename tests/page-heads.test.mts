// Each About page and Smithy guide has its own title and canonical link in the page's HTML (scripts/write-page-heads.mts), not only after the app runs.
import { readFileSync } from 'node:fs';
import { headFor, withHead } from '../src/lib/pageHeads.ts';
import { ABOUT_IDS, aboutPath } from '../src/lib/aboutRoutes.ts';
import { SMITHY_GUIDES } from '../src/lib/smithyData.ts';

let failed = 0;
const ok = (name: string, cond: boolean): void => { if (!cond) failed++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`); };

const home = readFileSync('index.html', 'utf8');
const terms = headFor('/about/terms')!;
ok('a page gets its title and its address with no trailing slash', terms.title === 'Terms of Use & Privacy Policy — Nenya' && terms.canonical === 'https://nenya.biz/about/terms');
ok('the Six Lenses page uses its address, not its id', headFor('/about/six-lenses')!.canonical === 'https://nenya.biz/about/six-lenses' && headFor('/about/six-lenses')!.title === 'The Six Lenses — Nenya');
ok('the About menu and a Smithy guide have their own heads', headFor('/about')!.title === 'About Nenya' && headFor('/about/smithy/what-you-need')!.title.endsWith(' — Nenya') && headFor('/about/smithy')!.title === 'The Smithy — Nenya');
ok('an address that is not an About page gets nothing', headFor('/nope') === null && headFor('/coach') === null);
ok('the home page, a guide that does not exist and the other pages are left to their own files', headFor('/') === null && headFor('/about/smithy/not-a-guide') === null && headFor('/find-a-line') === null);

const page = withHead(home, terms);
ok('the written page has one title, one canonical, and matching share-card title and address', (page.match(/<title>/g) ?? []).length === 1 && page.includes('<title>Terms of Use &amp; Privacy Policy — Nenya</title>') && (page.match(/rel="canonical"/g) ?? []).length === 1 && page.includes('<link rel="canonical" href="https://nenya.biz/about/terms" />') && page.includes('og:url" content="https://nenya.biz/about/terms"') && page.includes('og:title" content="Terms of Use &amp; Privacy Policy — Nenya"'));
ok('everything else in the page is unchanged', page.replace(/<title>[^<]*<\/title>/, '').split('\n').length === home.split('\n').length + 1 && page.includes('<div id="root"'));
let threw = false; try { withHead('<html></html>', terms); } catch { threw = true; }
ok('a home page that has changed shape stops the build instead of writing a bad page', threw);

const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const listed = [...sitemap.matchAll(/<loc>https:\/\/nenya\.biz(\/[^<]*)<\/loc>/g)].map((m) => m[1]!);
ok('every About page and approved guide in the sitemap gets a head', ABOUT_IDS.every((id) => listed.includes(aboutPath(id)) ? headFor(aboutPath(id)) !== null : true) && SMITHY_GUIDES.every((g) => headFor(`/about/smithy/${g.slug}`) !== null));
ok('the build writes them last, after the other build steps', /apply-page-voice\.mts && node scripts\/write-page-heads\.mts"/.test(readFileSync('package.json', 'utf8')));
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
