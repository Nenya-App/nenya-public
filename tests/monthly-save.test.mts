// A private monthly copy of the plain daily totals (numbers by event name and day, nothing else), kept for the yearly report.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { monthBefore, daysOfMonth, saveMonth, readMonth, monthKey } = await import('../src/lib/monthlySave.ts');
const { eventKey } = await import('../src/lib/counters.ts');

const makeStore = () => {
  const m = new Map<string, string>();
  return {
    async getWithMetadata(k: string) { const x = m.get(k); return x === undefined ? null : { data: x, etag: '1' }; },
    async set(k: string, v: string, o: any) { if (o.onlyIfNew && m.has(k)) return { modified: false }; m.set(k, v); return { modified: true }; },
    async list(o: { prefix: string }) { return { blobs: [...m.keys()].filter((k) => k.startsWith(o.prefix)).map((key) => ({ key })) }; },
    peek: (k: string) => m.get(k),
    keys: () => [...m.keys()],
  };
};

ok('the month before is worked out in Minnesota time: 2027-01-01 03:00 UTC is still 31 December there, so the month is November', monthBefore(new Date('2027-01-01T03:00:00Z')) === '2026-11');
ok('on 1 February the month before is January, and across a year end it is December', monthBefore(new Date('2027-02-01T15:00:00Z')) === '2027-01' && monthBefore(new Date('2027-01-01T15:00:00Z')) === '2026-12');
ok('a month has its real number of days, leap years too', daysOfMonth('2027-02').length === 28 && daysOfMonth('2028-02').length === 29 && daysOfMonth('2026-12')[30] === '2026-12-31');
ok('the key is plain: a month and nothing about anyone', monthKey('2026-12') === 'monthly/2026-12' && !/[a-z]{3,}@/i.test(monthKey('2026-12')));

const store = makeStore();
await store.set(eventKey('2026-12-03', 'coach.turn.sent'), '7', { onlyIfNew: true });
await store.set(eventKey('2026-12-04', 'coach.turn.sent'), '2', { onlyIfNew: true });
await store.set(eventKey('2026-12-04', 'page.view.home'), '11', { onlyIfNew: true });
await store.set(eventKey('2027-01-02', 'coach.turn.sent'), '99', { onlyIfNew: true });
await store.set(eventKey('2026-12-05', 'not.a.real.event'), '5', { onlyIfNew: true });

const saved = await saveMonth(store, '2026-12');
const copy = JSON.parse(store.peek('monthly/2026-12') ?? 'null');
ok('saving a month writes one copy with that month\'s days and nothing from other months', saved === 'saved' && copy.month === '2026-12' && copy.days['2026-12-03']['coach.turn.sent'] === 7 && copy.days['2026-12-04']['page.view.home'] === 11 && !copy.days['2027-01-02']);
ok('the copy holds only numbers by day and event name: no unknown events, no other fields', !JSON.stringify(copy).includes('not.a.real.event') && Object.keys(copy).sort().join() === 'days,month,savedOn' && /^\d{4}-\d{2}-\d{2}$/.test(copy.savedOn));
ok('saving again does not overwrite the first copy', (await saveMonth(store, '2026-12')) === 'exists' && JSON.parse(store.peek('monthly/2026-12')!).days['2026-12-03']['coach.turn.sent'] === 7);
ok('a month with no counts at all is not saved as an empty copy (nothing to keep)', (await saveMonth(store, '2026-10')) === 'empty' && store.peek('monthly/2026-10') === undefined);
ok('a saved month reads back, and a month never saved reads as nothing', (await readMonth(store, '2026-12'))?.days['2026-12-04']['coach.turn.sent'] === 2 && (await readMonth(store, '2026-09')) === null);
ok('a malformed month is refused, so no odd key can be made', (await saveMonth(store, '2026-13')) === 'refused' && (await saveMonth(store, '../x')) === 'refused' && (await readMonth(store, '../x')) === null);

// The scheduled function and the owner's view.
const fn = readFileSync('netlify/functions/counts-monthly-save.mts', 'utf8');
ok('the function runs once a month on the 1st, saves the month before, and does nothing unless COUNTS_MONTHLY_SAVE is "on"', /schedule: '[^']* 1 \* \*'/.test(fn) && /monthBefore\(/.test(fn) && /COUNTS_MONTHLY_SAVE/.test(fn) && /!== 'on'/.test(fn));
ok('it reads the site\'s own store only and calls no outside service', /getStore\(/.test(fn) && !/fetch\(|https?:\/\//.test(fn.replace(/^\/\/.*$/gm, '')));
const stats = readFileSync('netlify/functions/stats.mts', 'utf8');
ok('the owner can read a saved month from the existing stats route (same owner check)', /searchParams\.get\('month'\)/.test(stats) && /readMonth\(/.test(stats) && stats.indexOf('readMonth(') > stats.indexOf('if (!(await allowed(req)))'));
