// A deletion job meets something it cannot read or delete. One failure must not stop the other deletions of that run; the run must still say it
// did not finish, in counts only. All text is invented.
import submissionJob, { __useStoreForTests as useSubmissions } from '../netlify/functions/submission-expiry.mts';
import coachJob, { __useStoreForTests as useCoach } from '../netlify/functions/coach-cleanup.mts';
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
