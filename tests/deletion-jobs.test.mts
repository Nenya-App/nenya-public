// The four scheduled deletion jobs, run as jobs: each file's default export (what the host calls) against a store in memory. For each, something
// past its time goes, something within its time stays, and what is logged is counts only. The schedule each job declares is compared with
// docs/data-register.md. The handlers read the clock themselves, so the records are dated from the time the test runs. All text is invented.
import { readFileSync } from 'node:fs';
import submissionJob, * as submissionExpiry from '../netlify/functions/submission-expiry.mts';
import coachJob, * as coachCleanup from '../netlify/functions/coach-cleanup.mts';
import transcriptJob, * as transcriptExpiry from '../netlify/functions/transcript-expiry.mts';
import cellJob, * as cellCleanup from '../netlify/functions/cell-cleanup.mts';
import { CELL_MAX_AGE_MS } from '../netlify/functions/cell.mts';
import { capDay } from '../src/lib/dailyCap.ts';
import { eventKey } from '../src/lib/counters.ts';
import { jobStore, runJob } from './job-store.mts';
import { ok } from './helpers.mts';

const MIN = 60000;
const DAY = 86400000;
const iso = (offset: number) => new Date(Date.now() + offset).toISOString();
const day = (daysAgo: number) => capDay(new Date(Date.now() - daysAgo * DAY));
const sameKeys = (m: Map<string, string>, keys: string[]) => JSON.stringify([...m.keys()].sort()) === JSON.stringify([...keys].sort());
const left = (m: Map<string, string>) => [...m.keys()].sort().join(' ');

// ── submission-expiry
{
  const s = jobStore();
  submissionExpiry.__useStoreForTests(s);
  const text = 'invented words that must never be logged';
  s.put('submissions/past', { report: text, keepUntil: iso(-MIN), dup: 'submission-dup/past' });
  s.put('submission-dup/past', { keepUntil: iso(-MIN), sub: 'submissions/past' });
  s.put('submissions/within', { report: text, keepUntil: iso(MIN * 10), dup: 'submission-dup/within' });
  s.put('submission-dup/within', { keepUntil: iso(MIN * 10), sub: 'submissions/within' });
  s.put('submissions/unreadable', `{ ${text}`);
  s.put('submission-dup/orphan', { keepUntil: iso(DAY), sub: 'submissions/gone' });
  s.put('cell-report/past', { receivedAt: iso(-91 * DAY), keepUntil: iso(-MIN), messages: [{ by: 'a', text }] });
  s.put('cell-report/within', { receivedAt: iso(-89 * DAY), keepUntil: iso(DAY), messages: [{ by: 'a', text }] });
  s.put('cell-report/undated-past', { receivedAt: iso(-91 * DAY), messages: [] });
  s.put('cell-report/undated-within', { receivedAt: iso(-89 * DAY), messages: [] });
  s.put('transcript/not-this-jobs', { keepUntil: iso(-DAY) });

  const r = await runJob(submissionJob);
  const counted = eventKey(day(0), 'submission.deleted.expired');
  ok(
    'submission-expiry: the handler deletes what is past 90 days (reports, messages, partner-practice reports, unreadable records, stray markers) and keeps the rest',
    sameKeys(s.m, ['submissions/within', 'submission-dup/within', 'cell-report/within', 'cell-report/undated-within', 'transcript/not-this-jobs', counted]),
    left(s.m),
  );
  ok('submission-expiry: the expired total counts the two submissions', s.m.get(counted) === '2');
  ok(
    'submission-expiry: it answers 204 and logs two lines of counts, with no key and no text',
    r.status === 204 && r.threw === undefined && JSON.stringify(r.lines) === JSON.stringify(['submission-expiry: deleted 2 submission(s) past 90 days', 'submission-expiry: deleted 2 partner-practice report(s) past 90 days']),
    JSON.stringify(r.lines),
  );
  const again = await runJob(submissionJob);
  ok('submission-expiry: a second run deletes nothing more', again.status === 204 && again.lines.every((l) => / deleted 0 /.test(l)) && s.m.size === 6);

  s.list = async () => {
    throw new Error('submissions/within invented words');
  };
  const down = await runJob(submissionJob);
  ok(
    'submission-expiry: with the store unreachable it answers 500, deletes nothing, and logs only the kind of error',
    down.status === 500 && s.m.size === 6 && down.lines.length === 2 && down.lines.every((l) => /^submission-expiry: failed (Error|SomeNotDeleted \(deleted 0, failures \d+, first Error\))$/.test(l)),
    JSON.stringify(down.lines),
  );
}

// ── coach-cleanup
{
  const s = jobStore();
  coachCleanup.__useStoreForTests(s);
  const code = 'f'.repeat(32);
  const hash = (c: string) => c.repeat(64);
  const gone = [`c/${day(1)}/${code}`, `c/${day(1)}/g-${code}`, `p/${day(1)}/${code}`, `w/${day(3)}/${code}`, `r/${day(29)}/${hash('d')}`, `r/${day(30)}/${hash('e')}`, `r/${day(200)}/${hash('b')}`];
  const stays = [`c/${day(0)}/${code}`, `c/${day(0)}/g-${code}`, `p/${day(0)}/${code}`, `w/${day(0)}/${code}`, `r/${day(0)}/${hash('c')}`, `r/${day(28)}/${hash('a')}`];
  const others = [`m/${day(40)}/coach.turn.sent`, `p-total/${day(40)}`, `w-total/${day(40)}`, `guestbook/${day(40)}/x`, 'daily-count', 'transcript/x', 'submissions/x'];
  for (const k of [...gone, ...stays, ...others]) s.put(k);

  const r = await runJob(coachJob);
  ok('coach-cleanup: the handler deletes earlier days’ one-way codes (c/, p/, w/) and receipt records from 29 days ago or earlier', gone.every((k) => !s.has(k)), left(s.m));
  ok('coach-cleanup: today’s codes, receipt records up to 28 days old, and everything else stay', sameKeys(s.m, [...stays, ...others]), left(s.m));
  ok(
    'coach-cleanup: it answers 204 and logs counts, with no code and no fingerprint',
    r.status === 204 && r.threw === undefined && /\b4 old daily-code record\(s\)/.test(r.lines.join('\n')) && /\b3 old receipt record\(s\)/.test(r.lines.join('\n')) && r.lines.every((l) => /^coach-cleanup: deleted [\w\s()-]+$/.test(l) && !l.includes(code) && !/[0-9a-f]{16}/.test(l)),
    JSON.stringify(r.lines),
  );

  s.list = async () => {
    throw new Error(`c/${day(1)}/${code}`);
  };
  const down = await runJob(coachJob);
  ok(
    'coach-cleanup: with the store unreachable it answers 500, deletes nothing, and logs only the kind of error',
    down.status === 500 && s.m.size === stays.length + others.length && down.lines.length === 2 && down.lines.every((l) => /^coach-cleanup: failed (Error|SomeNotDeleted \(deleted 0, failures \d+, first Error\))$/.test(l)),
    JSON.stringify(down.lines),
  );
}

// ── transcript-expiry
{
  const s = jobStore();
  transcriptExpiry.__useStoreForTests(s);
  const text = 'invented words that must never be logged';
  const h = { past: '1'.repeat(64), within: '2'.repeat(64), asked: '3'.repeat(64), open: '4'.repeat(64), shown: '5'.repeat(64) };
  const record = (hash: string, over: Record<string, unknown>) => ({ hash, receivedAt: iso(-40 * DAY), uses: ['publish'], keep: '30d', keepUntil: iso(-MIN), status: 'active', publication: 'public', updatedAt: iso(-40 * DAY), ...over });
  const copies = (hash: string) => [`inbox/${hash}`, `witnessed/${hash}`, `public/${hash}`, `overlap/c/code-${hash[0]}/${hash}`, `overlap-keys/${hash}`];
  const add = (hash: string, over: Record<string, unknown>) => {
    s.put(`transcript/${hash}`, record(hash, over));
    for (const k of copies(hash)) s.put(k, k.startsWith('overlap-keys/') ? [`overlap/c/code-${hash[0]}/${hash}`] : { readable: text });
  };
  add(h.past, {});
  add(h.within, { keepUntil: iso(DAY) });
  add(h.asked, { status: 'deletion-requested', keep: 'until-asked', keepUntil: null });
  add(h.open, { keep: 'until-asked', keepUntil: null });
  add(h.shown, { keepUntil: iso(100 * DAY), publicUntil: iso(-MIN) });

  const r = await runJob(transcriptJob);
  const marker = (hash: string) => JSON.parse(s.m.get(`transcript/${hash}`)!);
  ok(
    'transcript-expiry: the handler deletes every copy of a transcript past its time, and of one whose owner asked, leaving a marker',
    [h.past, h.asked].every((x) => copies(x).every((k) => !s.has(k)) && marker(x).status === 'deleted' && marker(x).uses.length === 0 && !JSON.stringify(marker(x)).includes(text)),
    left(s.m),
  );
  ok('transcript-expiry: one within its time, and one kept until asked, keep every copy', [h.within, h.open].every((x) => copies(x).every((k) => s.has(k)) && marker(x).status === 'active'));
  ok(
    'transcript-expiry: a public copy past its showing time comes down while the transcript itself stays',
    !s.has(`public/${h.shown}`) && s.has(`inbox/${h.shown}`) && marker(h.shown).status === 'active' && marker(h.shown).publication === 'withdrawn',
  );
  ok('transcript-expiry: it answers 200 with two counts and nothing else, and logs nothing', r.status === 200 && r.threw === undefined && r.body === '{"deleted":2,"manual":0}' && r.lines.length === 0, r.body);

  add(h.past, {});
  const realDelete = s.delete.bind(s);
  s.delete = async (k: string) => {
    if (k === `inbox/${h.past}`) throw new Error(`${k} ${text}`);
    return realDelete(k);
  };
  const failed = await runJob(transcriptJob);
  ok(
    'transcript-expiry: a deletion that does not go through is counted, the record stays due, and nothing about it is logged or returned',
    failed.status === 200 && failed.body === '{"deleted":0,"manual":1}' && failed.lines.length === 0 && s.has(`inbox/${h.past}`) && marker(h.past).status === 'active',
    failed.body,
  );
}

// ── cell-cleanup
{
  const s = jobStore();
  cellCleanup.__useStoreForTests(s);
  const box = { past: 'a'.repeat(32), within: 'b'.repeat(32), leftover: 'c'.repeat(32) };
  const cell = (id: string) => [`cell/${id}/meta`, `cell/${id}/a/hello`, `cell/${id}/b/hello`, `cell/${id}/a/log`, `cell/${id}/b/log`, `cell/${id}/share`];
  const add = (id: string, created: number | null) => {
    for (const k of cell(id)) if (!k.endsWith('/meta')) s.put(k, [{ ct: 'aW52ZW50ZWQ=' }]);
    if (created !== null) s.put(`cell/${id}/meta`, { created });
  };
  add(box.past, Date.now() - CELL_MAX_AGE_MS - MIN);
  add(box.within, Date.now() - CELL_MAX_AGE_MS + MIN);
  add(box.leftover, null);

  const r = await runJob(cellJob);
  ok('cell-cleanup: the handler deletes a cell older than three hours, and a leftover with no opening time, whole', CELL_MAX_AGE_MS === 3 * 60 * MIN && [box.past, box.leftover].every((id) => cell(id).every((k) => !s.has(k))), left(s.m));
  ok('cell-cleanup: a cell within three hours keeps every part', sameKeys(s.m, cell(box.within)), left(s.m));
  ok('cell-cleanup: it answers 204 and logs one count, with no mailbox name', r.status === 204 && r.threw === undefined && JSON.stringify(r.lines) === '["cell-cleanup: deleted 2 cell(s)"]', JSON.stringify(r.lines));

  s.list = async () => {
    throw new Error(`cell/${box.within}/meta`);
  };
  const down = await runJob(cellJob);
  ok('cell-cleanup: with the store unreachable it answers 500, deletes nothing, and logs only the kind of error', down.status === 500 && s.m.size === 6 && JSON.stringify(down.lines) === '["cell-cleanup: failed Error"]', JSON.stringify(down.lines));
}

// ── schedules, as declared and as written down
const register = readFileSync(new URL('../docs/data-register.md', import.meta.url), 'utf8');
const jobs = [
  { name: 'submission-expiry', declared: submissionExpiry.config.schedule, schedule: '@daily', word: 'daily' },
  { name: 'coach-cleanup', declared: coachCleanup.config.schedule, schedule: '0 8 * * *', word: 'daily' },
  { name: 'transcript-expiry', declared: transcriptExpiry.config.schedule, schedule: '@daily', word: 'daily' },
  { name: 'cell-cleanup', declared: cellCleanup.config.schedule, schedule: '@hourly', word: 'hourly' },
];
for (const j of jobs) {
  // Every place the register names a job with how often it runs must agree with what the job declares.
  const said = [...register.matchAll(new RegExp(`\`${j.name}\` \\((daily|hourly)`, 'g'))].map((x) => x[1]);
  ok(`${j.name}: declares ${j.schedule}, and the data register calls it ${j.word}`, j.declared === j.schedule && said.length > 0 && said.every((w) => w === j.word), `${j.declared} / ${said.join(',')}`);
}
