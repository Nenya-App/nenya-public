// The writing helper's limits: five suggestions a day, and it closes an hour after the first one. A refused or failed try does not count. Kept on the device only.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const L = await import('../src/lib/helperLimits.ts');
const page = readFileSync('src/coach/WritingHelper.tsx', 'utf8');
const T0 = new Date(2026, 11, 26, 10, 0, 0).getTime();
const MIN = 60_000;

ok('five a day and one hour are the settings', L.HELPER_DAILY_LIMIT === 5 && L.HELPER_WINDOW_MS === 60 * MIN);
ok('before any use it is open with five left', JSON.stringify(L.helperStatus(null, T0)) === JSON.stringify({ open: true, left: 5 }));

let use = L.recordUse(null, T0);
ok('the first suggestion starts the hour and leaves four', use.used === 1 && use.firstAt === T0 && (L.helperStatus(use, T0 + MIN) as any).left === 4);
for (let i = 2; i <= 5; i++) use = L.recordUse(use, T0 + i * MIN);
ok('after the fifth, it is closed: the sixth try shows the closing note', L.helperStatus(use, T0 + 6 * MIN).open === false && (L.helperStatus(use, T0 + 6 * MIN) as any).why === 'used-up');
const one = L.recordUse(null, T0);
ok('59 minutes after the first it is still open', L.helperStatus(one, T0 + 59 * MIN).open === true);
ok('the sixty-first minute shows the closing note, even with suggestions left', (L.helperStatus(one, T0 + 61 * MIN) as any).why === 'hour');
ok('it stays closed for the rest of the day', L.helperStatus(one, T0 + 5 * 60 * MIN).open === false);
const tomorrow = new Date(2026, 11, 27, 9, 0, 0).getTime();
ok('the next day starts fresh', JSON.stringify(L.helperStatus(use, tomorrow)) === JSON.stringify({ open: true, left: 5 }));
ok('a refused or failed try is simply not recorded: the page records only a shown suggestion', /recordUse\(/.test(page) && page.indexOf("out.kind === 'suggestion'") < page.indexOf('recordUse('));

// Kept on the device: one small record, nothing else, and it survives bad data.
const mem = new Map<string, string>();
const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
L.saveUse(store, use);
ok('the record round-trips and is the only thing written', mem.size === 1 && L.loadUse(store)?.used === 5);
store.setItem(L.HELPER_USE_KEY, '{"junk":true}');
ok('bad stored data counts as no use', L.loadUse(store) === null);
ok('clearing the browser (the stored record gone) resets it', (mem.delete(L.HELPER_USE_KEY), L.helperStatus(L.loadUse(store), T0).open === true));
ok('the closing note is the draft one, with a grown-up and 988', /That was the fifth one\. The breathing tool is below\./.test(L.HELPER_CLOSING_USED) && /grown-up or someone else you trust/.test(L.HELPER_CLOSING_USED) && /call or text 988/.test(L.HELPER_CLOSING_USED));
ok('the page shows the closing note in place of the box when closed, and watches the clock', /HELPER_CLOSING_/.test(page) && /setInterval\(/.test(page));
