// The site's own copyright mark (owner, 2026-12-05): "© <the current year> Nenya", one year, never a typed-in one. The name is "Nenya" or "nenya.biz".
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
const footer = readFileSync('src/app/components/AppFooter.tsx', 'utf8');
ok('the footer shows the current year only', /<p>© \{new Date\(\)\.getFullYear\(\)\} Nenya<\/p>/.test(footer));
ok('"Nenya Project" is not used as a name in the site', !/Nenya Project/.test(footer));
ok('the CNVC credit keeps its own year', /Nonviolent Communication © 2023/.test(readFileSync('src/app/components/about/NVCMethod.tsx', 'utf8')));
