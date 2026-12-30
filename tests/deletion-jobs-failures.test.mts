// A deletion job meets something it cannot read or delete. One failure must not stop the other deletions of that run; the run must still say it
// did not finish, in counts only. All text is invented.
import submissionJob, { __useStoreForTests as useSubmissions } from '../netlify/functions/submission-expiry.mts';
import coachJob, { __useStoreForTests as useCoach } from '../netlify/functions/coach-cleanup.mts';
import transcriptJob, { __useStoreForTests as useTranscripts } from '../netlify/functions/transcript-expiry.mts';
import cellJob, { __useStoreForTests as useCells } from '../netlify/functions/cell-cleanup.mts';
import { capDay } from '../src/lib/dailyCap.ts';
import { jobStore, runJob } from './job-store.mts';
import { ok } from './helpers.mts';

const MIN = 60000;
const DAY = 86400000;
const iso = (offset: number) => new Date(Date.now() + offset).toISOString();
const day = (daysAgo: number) => capDay(new Date(Date.now() - daysAgo * DAY));
/** Makes the store fail for the keys or prefixes that match, with the key in the error, as a real client might. */
const breakStore = (s: ReturnType<typeof jobStore>, op: 'get' | 'delete' | 'list', matches: (k: string) => boolean) => {
  const real = (s[op] as (...a: unknown[]) => Promise<unknown>).bind(s);
  (s as Record<string, unknown>)[op] = async (arg: unknown, ...rest: unknown[]) => {
    const k = typeof arg === 'string' ? arg : (arg as { prefix: string }).prefix;
    if (matches(k)) throw new Error(`store failed for ${k}`);
    return real(arg, ...rest);
  };
};
const noKeys = (lines: string[]) => lines.every((l) => !/\/|store failed|[0-9a-f]{16}/.test(l));

// ── one step of a job fails: the later steps still run
{
  const s = jobStore();
  useSubmissions(s);
  s.put('submissions/past', { keepUntil: iso(-MIN) });
  s.put('cell-report/past', { keepUntil: iso(-MIN) });
  breakStore(s, 'list', (p) => p === 'submissions/');
  const r = await runJob(submissionJob);
  ok('submission-expiry: when reports and messages cannot be listed, partner-practice reports past 90 days are still deleted', !s.has('cell-report/past') && s.has('submissions/past'));
  ok(
    'submission-expiry: that run answers 500 and logs the failure and the count, with no key',
    r.status === 500 && r.threw === undefined && r.lines.some((l) => l.startsWith('submission-expiry: failed ')) && r.lines.includes('submission-expiry: deleted 1 partner-practice report(s) past 90 days') && noKeys(r.lines),
    JSON.stringify(r.lines),
  );
}
{
  const s = jobStore();
  useCoach(s);
  const receipt = `r/${day(40)}/${'a'.repeat(64)}`;
  s.put(`c/${day(2)}/x`);
  s.put(receipt);
  breakStore(s, 'list', (p) => p === 'c/');
  const r = await runJob(coachJob);
  ok('coach-cleanup: when the daily codes cannot be listed, receipt records past 30 days are still deleted', !s.has(receipt) && s.has(`c/${day(2)}/x`), [...s.m.keys()].join(' '));
  ok(
    'coach-cleanup: that run answers 500 and logs the failure and the count, with no key',
    r.status === 500 && r.threw === undefined && r.lines.some((l) => l.startsWith('coach-cleanup: failed ')) && r.lines.some((l) => /deleted 1 old receipt record\(s\)/.test(l)) && noKeys(r.lines),
    JSON.stringify(r.lines),
  );
}

// ── one record fails: the other records of the same run are still deleted
{
  const s = jobStore();
  useSubmissions(s);
  for (const k of ['a', 'b']) s.put(`submissions/${k}`, { keepUntil: iso(-MIN) });
  for (const k of ['a', 'b']) s.put(`cell-report/${k}`, { keepUntil: iso(-MIN) });
  s.put('submission-dup/orphan', { keepUntil: iso(DAY), sub: 'submissions/gone' });
  breakStore(s, 'delete', (k) => k === 'submissions/a' || k === 'cell-report/a');
  const r = await runJob(submissionJob);
  ok('submission-expiry: when one record cannot be deleted, the later ones still are', s.has('submissions/a') && !s.has('submissions/b') && s.has('cell-report/a') && !s.has('cell-report/b'), [...s.m.keys()].join(' '));
  ok('submission-expiry: and stray markers are still swept', !s.has('submission-dup/orphan'));
  ok(
    'submission-expiry: that run answers 500 and says how many were deleted and how many were not',
    r.status === 500 && r.lines.length === 2 && r.lines.every((l) => l === 'submission-expiry: failed SomeNotDeleted (deleted 1, failures 1, first Error)') && noKeys(r.lines),
    JSON.stringify(r.lines),
  );
}
{
  const s = jobStore();
  useSubmissions(s);
  s.put('submission-dup/a', { keepUntil: iso(-MIN), sub: 'submissions/unreachable' });
  s.put('submission-dup/b', { keepUntil: iso(-MIN), sub: 'submissions/gone' });
  breakStore(s, 'get', (k) => k === 'submissions/unreachable');
  const r = await runJob(submissionJob);
  ok('submission-expiry: when one marker cannot be checked, the later markers are still deleted, and the run answers 500', !s.has('submission-dup/b') && s.has('submission-dup/a') && r.status === 500 && noKeys(r.lines), JSON.stringify(r.lines));
}
{
  // A read that fails says nothing about the record: it is kept, and the next run tries again. (A record that reads but is damaged is still deleted: tests/deletion-jobs.test.mts.)
  const s = jobStore();
  useSubmissions(s);
  const live = ['submissions/live', 'cell-report/live', 'submission-dup/live'];
  s.put(live[0], { keepUntil: iso(DAY), dup: live[2] });
  s.put(live[1], { keepUntil: iso(DAY) });
  s.put(live[2], { keepUntil: iso(DAY), sub: live[0] });
  s.put('submissions/past', { keepUntil: iso(-MIN) });
  breakStore(s, 'get', (k) => live.includes(k));
  const r = await runJob(submissionJob);
  ok('submission-expiry: a report, a partner-practice report and a marker that cannot be read for a moment are kept', live.every((k) => s.has(k)), [...s.m.keys()].join(' '));
  ok('submission-expiry: and the others past their time are still deleted', !s.has('submissions/past'));
  ok('submission-expiry: that run answers 500, with counts only', r.status === 500 && r.lines.every((l) => /^submission-expiry: failed SomeNotDeleted \(deleted \d+, failures \d+, first Error\)$/.test(l)) && noKeys(r.lines), JSON.stringify(r.lines));
}
{
  const s = jobStore();
  useCoach(s);
  const keys = ['c', 'p', 'w'].flatMap((p) => [`${p}/${day(2)}/a`, `${p}/${day(2)}/b`]);
  const receipts = ['a', 'b'].map((c) => `r/${day(40)}/${c.repeat(64)}`);
  for (const k of [...keys, ...receipts]) s.put(k);
  breakStore(s, 'delete', (k) => k === keys[0] || k === receipts[0]);
  const r = await runJob(coachJob);
  ok('coach-cleanup: when one record cannot be deleted, every other old code and receipt record still is', JSON.stringify([...s.m.keys()].sort()) === JSON.stringify([keys[0], receipts[0]].sort()), [...s.m.keys()].join(' '));
  ok('coach-cleanup: that run answers 500 with counts only', r.status === 500 && JSON.stringify(r.lines) === JSON.stringify(['coach-cleanup: failed SomeNotDeleted (deleted 5, failures 1, first Error)', 'coach-cleanup: failed SomeNotDeleted (deleted 1, failures 1, first Error)', 'coach-cleanup: deleted 0 old reviewer application(s)']) && noKeys(r.lines), JSON.stringify(r.lines));
}
{
  const s = jobStore();
  useCoach(s);
  s.put(`c/${day(2)}/a`);
  s.put(`w/${day(2)}/a`);
  breakStore(s, 'list', (p) => p === 'p/');
  s.put(`p/${day(2)}/a`);
  const r = await runJob(coachJob);
  ok('coach-cleanup: when one kind of code cannot be listed, the others are still cleaned', !s.has(`c/${day(2)}/a`) && !s.has(`w/${day(2)}/a`) && s.has(`p/${day(2)}/a`) && r.status === 500, [...s.m.keys()].join(' '));
}
{
  // A transcript record that cannot be read comes first in the list, as one would on every run.
  const s = jobStore();
  useTranscripts(s);
  const h = { broken: '1'.repeat(64), due: '3'.repeat(64) };
  const record = (hash: string) => ({ hash, receivedAt: iso(-40 * DAY), uses: [], keep: '30d', keepUntil: iso(-MIN), status: 'active', publication: 'none', updatedAt: iso(-40 * DAY) });
  s.put(`transcript/${h.broken}`, '{ invented words that are not JSON');
  s.put(`transcript/${h.due}`, record(h.due));
  s.put(`inbox/${h.due}`);
  const r = await runJob(transcriptJob);
  ok('transcript-expiry: a record that cannot be read does not stop a later due transcript from being deleted', !s.has(`inbox/${h.due}`) && JSON.parse(s.m.get(`transcript/${h.due}`)!).status === 'deleted');
  const thrown = r.threw instanceof Error ? `${r.threw.name} ${r.threw.message}` : '';
  ok('transcript-expiry: that run still fails, and the error says only how many', /^SomeNotDeleted /.test(thrown) && !/invented|not JSON|[0-9a-f]{16}|\//.test(thrown) && r.lines.length === 0, thrown);
  ok('transcript-expiry: the deletion that did go through is counted', [...s.m.entries()].some(([k, v]) => k.endsWith('/transcript.deleted') && v === '1'));
  ok('transcript-expiry: the unreadable record is left as it is', s.has(`transcript/${h.broken}`));
}
{
  // One copy of a due transcript cannot be deleted: the other copies go in the same run, and it is not marked as done.
  const s = jobStore();
  useTranscripts(s);
  const hash = '2'.repeat(64);
  s.put(`transcript/${hash}`, { hash, receivedAt: iso(-40 * DAY), uses: ['publish'], keep: '30d', keepUntil: iso(-MIN), status: 'active', publication: 'public', updatedAt: iso(-40 * DAY) });
  s.put(`overlap-keys/${hash}`, [`overlap/c/code/${hash}`]);
  for (const k of [`inbox/${hash}`, `witnessed/${hash}`, `public/${hash}`, `overlap/c/code/${hash}`]) s.put(k);
  breakStore(s, 'delete', (k) => k === `inbox/${hash}`);
  const r = await runJob(transcriptJob);
  ok(
    'transcript-expiry: when one copy cannot be deleted, the waiting copy, the public copy and the overlap codes still are',
    s.has(`inbox/${hash}`) && !s.has(`witnessed/${hash}`) && !s.has(`public/${hash}`) && !s.has(`overlap/c/code/${hash}`) && !s.has(`overlap-keys/${hash}`),
    [...s.m.keys()].join(' '),
  );
  ok('transcript-expiry: and the record stays due, counted as not deleted', JSON.parse(s.m.get(`transcript/${hash}`)!).status === 'active' && r.body === '{"deleted":0,"manual":1}', r.body);
}
{
  const s = jobStore();
  useCells(s);
  const broken = 'a'.repeat(32);
  const due = 'b'.repeat(32);
  s.put(`cell/${broken}/meta`, '{ invented words that are not JSON');
  s.put(`cell/${due}/meta`, { created: Date.now() - 4 * 60 * MIN });
  s.put(`cell/${due}/a/log`, []);
  const r = await runJob(cellJob);
  ok('cell-cleanup: a cell that cannot be read does not stop a later one past three hours from being deleted', !s.has(`cell/${due}/meta`) && !s.has(`cell/${due}/a/log`) && s.has(`cell/${broken}/meta`), [...s.m.keys()].join(' '));
  ok('cell-cleanup: that run answers 500 with counts only', r.status === 500 && JSON.stringify(r.lines) === '["cell-cleanup: failed SomeNotDeleted (deleted 1, failures 1, first SyntaxError)"]', JSON.stringify(r.lines));
}
{
  // A part of a cell cannot be deleted: the run must not report that cell as deleted.
  const s = jobStore();
  useCells(s);
  const stuck = 'a'.repeat(32);
  const due = 'b'.repeat(32);
  for (const id of [stuck, due]) {
    s.put(`cell/${id}/meta`, { created: Date.now() - 4 * 60 * MIN });
    s.put(`cell/${id}/a/log`, []);
    s.put(`cell/${id}/b/log`, []);
  }
  breakStore(s, 'delete', (k) => k === `cell/${stuck}/a/log`);
  const r = await runJob(cellJob);
  ok('cell-cleanup: when part of a cell cannot be deleted, its other parts and the other cells still are', JSON.stringify([...s.m.keys()]) === JSON.stringify([`cell/${stuck}/a/log`]), [...s.m.keys()].join(' '));
  ok(
    'cell-cleanup: and the run answers 500, counting only the cell that was deleted whole',
    r.status === 500 && JSON.stringify(r.lines) === '["cell-cleanup: failed SomeNotDeleted (deleted 1, failures 1, first Error)"]',
    `${r.status} ${JSON.stringify(r.lines)}`,
  );
}
