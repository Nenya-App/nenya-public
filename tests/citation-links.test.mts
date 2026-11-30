// Web sources are cited as web.archive.org copies. A source with no copy keeps its entry as text, with its DOI printed where we have it, and no link.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { ok } from './helpers.mts';

const vite = await createServer({ configFile: './vite.config.ts', server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
const { ReferenceList } = await vite.ssrLoadModule('/src/app/components/about/AboutReferences.tsx');
const html = renderToStaticMarkup(createElement(ReferenceList, { pageId: 't', items: [{ n: 1, text: 'A B (2000). A title. A journal.', doi: '10.1000/xyz' }] }));
await vite.close();
ok('a DOI is shown as plain text', html.includes('doi:10.1000/xyz'));
ok('an entry with no archived copy has no link', !/<a\b/.test(html) && !html.includes('doi.org'));

// Pages whose sources have all been looked up. WAITING: an archived copy exists and a person has not yet checked it.
const PAGES = ['AboutTheFounder.tsx', 'BreathingTool.tsx', 'EvolvedLeadership.tsx', 'Mellonamin.tsx', 'NVCMethod.tsx', 'NamePhilosophy.tsx', 'PantheonOfNeeds.tsx',
  'PowerOfColor.tsx', 'PrivacyPromise.tsx', 'SixGateways.tsx', 'SupportUs.tsx', 'Structure.tsx', 'WhereWeStand.tsx', 'biosocialReferences.ts'];
const WAITING = new Set(['https://pmc.ncbi.nlm.nih.gov/articles/PMC5721258',
  'https://bidenwhitehouse.archives.gov/briefing-room/statements-releases/2021/04/24/statement-by-president-joe-biden-on-armenian-remembrance-day/']);
const read = (f: string) => readFileSync(new URL('../src/app/components/about/' + f, import.meta.url), 'utf8');
for (const f of PAGES) {
  const entries = read(f).split('\n').filter((l) => /\bn:\s*\d+,\s*text:/.test(l) || /^\s*\{ text: /.test(l));
  const live = entries.flatMap((l) => [...l.matchAll(/href: (['"])(https?:\/\/[^'"]+)\1/g)].map((m) => m[2]))
    .filter((u) => !/^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(u) && !WAITING.has(u));
  ok(`${f}: every reference link is an archived copy`, live.length === 0, live.slice(0, 3).join(' '));
  const dois = entries.flatMap((l) => [...l.matchAll(/doi: (['"])([^'"]*)\1/g)].map((m) => m[2]));
  ok(`${f}: every printed DOI is a bare DOI`, dois.every((d) => /^10\.\d{4,9}\/[^\s?#]+$/.test(d) && !/\.pdf$|\/pdf$|\/full$|\/download$/.test(d)), dois.filter((d) => !/^10\.\d{4,9}\/[^\s?#]+$/.test(d)).join(' '));
}
const biosocial = read('BioSocialDesign.tsx');
ok('the further-reading list shows DOIs and no links', /doi:\{r\.doi\}/.test(biosocial) && !/href=\{r\.href\}/.test(biosocial) && !/may need payment/.test(biosocial));
