// Runs once a day: deletes every report and message (and every partner-practice report) whose 90 days have passed (src/lib/submissions.ts), as the Terms promise. It reads only each record's
// keeping date. If the store cannot be reached, nothing is lost: the same records are due tomorrow.
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { addCount } from '../../src/lib/counters.ts';
import { eachOnItsOwn, runSteps } from '../../src/lib/deletionJobs.ts';
import type { CounterStore } from '../../src/lib/dailyCap.ts';
import { CELL_REPORT_PREFIX, DUP_PREFIX, PREFIX, cellReportDue, isDue } from '../../src/lib/submissions.ts';

let storeOverride: unknown = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s;
};
const store = () => (storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME))) as ReturnType<typeof getStore>;

export async function expireSubmissions(now = new Date()): Promise<number> {
  const st = store();
  const submissions = async (): Promise<number> => {
    const { blobs } = await st.list({ prefix: PREFIX });
    return eachOnItsOwn(blobs, async (b) => {
      // An unreadable record has no keeping date it can prove, so it is deleted like an expired one.
      let rec: { keepUntil?: unknown; dup?: unknown } | null = null;
      try {
        rec = (await st.get(b.key, { type: 'json' })) as { keepUntil?: unknown; dup?: unknown } | null;
      } catch {
        rec = null;
      }
      if (!isDue(rec, now)) return 0;
      await st.delete(b.key);
      if (rec && typeof rec.dup === 'string' && rec.dup.startsWith(DUP_PREFIX)) await st.delete(rec.dup);
      try {
        await addCount(st as unknown as CounterStore, 'submission.deleted.expired', now);
      } catch {
        /* the deletion is what matters */
      }
      return 1;
    });
  };
  // Duplicate markers (src/lib/submissions.ts): any that has reached its date, or whose submission is gone (however it went), is deleted too, so a marker never outlives
  // the submission it guards. Markers are not counted in the returned number.
  const markers = async (): Promise<number> => {
    const { blobs } = await st.list({ prefix: DUP_PREFIX });
    await eachOnItsOwn(blobs, async (m) => {
      let mark: { keepUntil?: unknown; sub?: unknown } | null = null;
      try {
        mark = (await st.get(m.key, { type: 'json' })) as { keepUntil?: unknown; sub?: unknown } | null;
      } catch {
        mark = null;
      }
      const orphan = !mark || typeof mark.sub !== 'string' || (await st.get(mark.sub)) === null;
      if (orphan || isDue(mark, now)) await st.delete(m.key);
      return 0;
    });
    return 0;
  };
  return eachOnItsOwn([submissions, markers], (part) => part());
}

/** Partner-practice reports (cell-report/<id>) are deleted 90 days after they were filed. The "reports kept" total (cell.report.verified) is a plain count of reports received and is not lowered. */
export async function expireCellReports(now = new Date()): Promise<number> {
  const st = store();
  const { blobs } = await st.list({ prefix: CELL_REPORT_PREFIX });
  return eachOnItsOwn(blobs, async (b) => {
    let rec: { keepUntil?: unknown; receivedAt?: unknown } | null = null;
    try {
      rec = (await st.get(b.key, { type: 'json' })) as { keepUntil?: unknown; receivedAt?: unknown } | null;
    } catch {
      rec = null;
    }
    if (!cellReportDue(rec, now)) return 0;
    await st.delete(b.key);
    return 1;
  });
}

// Each step on its own: if reports and messages cannot be expired, partner-practice reports still are.
export default (): Promise<Response> =>
  runSteps('submission-expiry', [
    async () => `deleted ${await expireSubmissions()} submission(s) past 90 days`,
    async () => `deleted ${await expireCellReports()} partner-practice report(s) past 90 days`,
  ]);

export const config = { schedule: '@daily' };
