// "Find a line near you" (/find-a-line): the rules the committed list and its page must keep. The list is generated from private working files
// (scripts/build-find-line.mts); these checks use only the committed files and made-up rows, never the private ones.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { ok } from './helpers.mts';
import { buildEntries, parseReport } from '../scripts/lib/findLine.mts';
import { CHECKED_ON, LINES } from '../src/lib/findLineData.ts';
import { CAVEAT, HOW_MADE, NOT_CHECKED, COUNTRIES, REGIONS, linesFor, buildText, fileName } from '../src/lib/findLine.ts';

const src = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

// ── The generator keeps only what the check confirmed ──
const report = `# x
| entry | page(s) |
|---|---|
| Not an entry row | https://example.org/ |
## Entries
| file | entry | number(s) | URL(s) | result |
|---|---|---|---|---|
| a.md | Good | 1-800-111-2222, 969 | https://a.example.org/ https://b.example.org/ | CONFIRMED-RAW - https://b.example.org/ -> FAILED (TLS certificate error) |
| a.md | Absent | 1-800-333-4444 | https://a.example.org/ | NOT-IN-RAW - absent: 1-800-333-4444 |
| a.md | Blocked | 1-800-555-6666 | https://a.example.org/ | BLOCKED - x |
## URL fetch log
| URL | status | note |
`;
const rows = parseReport(report);
ok('every entry row of the report is read, and no other table', rows.length === 3);
const one = (key: string, number: string) => [{ key, country: 'US', name: 'N', contacts: [['Call', number]] }] as any;
const built = buildEntries(rows, [...one('a.md|Good', '800-111-2222'), ...one('a.md|Absent', '1-800-333-4444'), ...one('a.md|Blocked', '1-800-555-6666')]);
ok('only confirmed rows are listed', built.entries.length === 1 && built.entries[0].contacts[0].number === '800-111-2222');
ok('a source page that did not load is not cited', built.entries[0].sources.join() === 'https://a.example.org/');
let threw = false;
try { buildEntries(rows, one('a.md|Good', '1-800-969-4357')); } catch { threw = true; }
ok('a number the check matched only in pieces is refused', threw);
ok('a confirmed row nobody has written up is reported, not silently dropped', buildEntries(rows, []).unlisted.join() === 'a.md|Good');

// ── The committed list ──
const iso = /^\d{4}-\d{2}-\d{2}$/;
ok('the list carries the date of the check', iso.test(CHECKED_ON) && LINES.length > 50);
ok('every line has a name, a number made only of digits and phone punctuation, and an https source', LINES.every((l) => l.name && l.contacts.length > 0 && l.contacts.every((c) => c.how && /^\+?[\d (][\d ()-]*\d$/.test(c.number)) && l.sources.length > 0 && l.sources.every((s) => /^https:\/\/\S+$/.test(s))));
ok('every line is in a listed country, and a region only where that country has them', LINES.every((l) => COUNTRIES.some((c) => c.code === l.country) && (!l.region || (REGIONS[l.country] ?? []).includes(l.region))));
ok('every listed country has a line', COUNTRIES.every((c) => LINES.some((l) => l.country === c.code)));
ok('no line appears twice', new Set(LINES.map((l) => `${l.country}|${l.region ?? ''}|${l.name}`)).size === LINES.length);
const words = JSON.stringify(LINES);
ok('no drafting remark, status word or aggregator is carried over', !/UNVERIFIED|VERIFIED|CONFIRMED|NOT-IN-RAW|BLOCKED|draft|owner|Mind\b|search result|snippet|findahelpline/i.test(words));
ok('no line states opening hours or languages', !/24\s?\/\s?7|24[ -]hours?|\b\d{1,2}\s?(am|pm)\b|around the clock|anytime|English|French|Spanish|language/i.test(words));
ok('what the check did not confirm on 2026-12-02 is left out', CHECKED_ON !== '2026-12-02' || (!/867-979-3333|0800 567 567|647-8833|1800 247 000|1800 700 700|0800 83 85 87|1-888-568-1112|1-877-266-4357/.test(words) && !LINES.some((l) => l.region === 'Nunavut') && !COUNTRIES.some((c) => c.code === 'ZA')));

// ── Choosing a place ──
ok('a state gives its own lines and, separately, the national ones', linesFor('US', 'Iowa').local.every((l) => l.region === 'Iowa') && linesFor('US', 'Iowa').local.length > 0 && linesFor('US', 'Iowa').national.every((l) => !l.region));
ok('a state with no line that passed still gives the national ones', linesFor('US', 'Florida').local.length === 0 && linesFor('US', 'Florida').national.length > 0);
ok('the US and Canada list every state, province and territory', REGIONS.US.length === 56 && REGIONS.CA.length === 13);

// ── The words every copy carries ──
ok('the caveat is the owner\'s sentence', CAVEAT === 'These were listed on 2 December 2026 and cannot be guaranteed. If you\'re in immediate danger, call your local emergency number.' || CHECKED_ON !== '2026-12-02');
ok('it says who made the list and what was checked', /model drafted/.test(HOW_MADE) && /automated check/.test(HOW_MADE) && /person has not checked each one/.test(HOW_MADE) && /hours/.test(NOT_CHECKED));
const text = buildText('CA', 'Ontario');
ok('the plain-text copy has the caveats, the date, the numbers and their sources', text.includes(CAVEAT) && text.includes(HOW_MADE) && text.includes(NOT_CHECKED) && text.includes('1-866-531-2600') && text.includes('Source: https://') && text.includes('checked 2 December 2026') && !text.includes('Alberta'));
ok('the whole list can be copied too, and the file name carries the date', buildText().includes('Australia') && buildText().includes('Ontario') && fileName() === `find-a-line-${CHECKED_ON}.txt`);

// ── The page ──
const vite = await createServer({ configFile: './vite.config.ts', mode: 'test', server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
const { FindLineView } = await vite.ssrLoadModule('/src/findline/FindLinePage.tsx');
const noop = () => {};
const view = (country: string, region: string) => renderToStaticMarkup(createElement(FindLineView, { country, region, onCountry: noop, onRegion: noop })).replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const empty = view('', ''), iowa = view('US', 'Iowa'), florida = view('US', 'Florida');
await vite.close();
ok('before a choice the caveats show and no number does', empty.includes(CAVEAT) && empty.includes(HOW_MADE) && !empty.includes('tel:'));
ok('country and state are labelled native choosers', /<label[^>]*for="line-country"/.test(iowa) && /<select[^>]*id="line-region"/.test(iowa));
ok('a choice shows numbers, source links and the date', iowa.includes('href="tel:') && iowa.includes('href="https://yourlifeiowa.org/"') && iowa.includes('Checked 2 December 2026') && iowa.includes('(opens in a new tab)'));
ok('an empty state says so plainly', florida.includes('No line for Florida passed the check'));
const page = src('src/findline/FindLinePage.tsx') + src('src/findline/main.tsx') + src('src/lib/findLine.ts');
ok('the choice stays on the device: nothing is fetched, stored, located or put in the address', !/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie|geolocation|navigator\.language|history\.(push|replace)State|URLSearchParams|location\.(search|hash)|countEvent|countPageView|<form/.test(page));
ok('it prints, and downloads a text copy', /window\.print\(\)/.test(page) && /text\/plain/.test(page) && /@media print/.test(src('src/styles/globals.css')));
ok('it has the exit, the guard and the footer', /<EmergencyExitDock show/.test(page) && /<MinimalFooter/.test(page) && /guardBackAfterExit\(\)/.test(page));
ok('the page does not name an aggregator', !/findahelpline/i.test(page + src('find-a-line/index.html')));

// ── How it is reached ──
const html = src('find-a-line/index.html');
ok('the page is built, served and listed', /find-a-line\/index\.html/.test(src('vite.config.ts')) && /from = "\/find-a-line"\s*\n\s*to = "\/find-a-line\/index\.html"/.test(src('netlify.toml')) && src('public/sitemap.xml').includes('<loc>https://nenya.biz/find-a-line</loc>') && src('public/llms.txt').includes('https://nenya.biz/find-a-line'));
ok('its HTML declares English, allows zoom, loads the exit guard first and says what to do without scripts', /<html lang="en"/.test(html) && !/maximum-scale=1[."]/.test(html) && html.indexOf('/exit-guard.js') < html.indexOf('type="module"') && html.includes('/exit-guard.js') && /<noscript>[\s\S]*local emergency number/.test(html));
for (const f of ['src/app/components/EmergencyExit.tsx', 'src/coach/FlagNotice.tsx', 'src/coach/BreathFirst.tsx']) ok(`${f.split('/').pop()} links to the page`, src(f).includes('<FindLineLink'));
ok('the link opens in a new tab, so a conversation or reflection is not lost, and says so', /href="\/find-a-line"[\s\S]*target="_blank"[\s\S]*opens in a new tab/.test(src('src/app/components/FindLineLink.tsx')));
