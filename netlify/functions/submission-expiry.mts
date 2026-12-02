// Runs once a day: deletes every report and message (and every partner-practice report) whose 90 days have passed (src/lib/submissions.ts), as the Terms promise. It reads only each record's
// keeping date. A read that fails deletes nothing: that record is kept and looked at again at the next run.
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

/**
 * A stored record as it is now. A read that fails throws, so the record is kept: a failed read says nothing about what is in it. Undefined: it is gone.
 * Null: it was read and is not a record, so it has no keeping date it can prove.
 */
async function readRecord<T>(st: ReturnType<typeof store>, key: string): Promise<T | null | undefined> {
  const raw = (await st.get(key, { type: 'text' })) as string | null;
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw) as T | null;
  } catch {
    return null;
  }
}

export async function expireSubmissions(now = new Date()): Promise<number> {
  const st = store();
  const submissions = async (): Promise<number> => {
    const { blobs } = await st.list({ prefix: PREFIX });
    return eachOnItsOwn(blobs, async (b) => {
      // A damaged record has no keeping date it can prove, so it is deleted like an expired one.
      const rec = await readRecord<{ keepUntil?: unknown; dup?: unknown }>(st, b.key);
      if (rec === undefined || !isDue(rec, now)) return 0;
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
      const mark = await readRecord<{ keepUntil?: unknown; sub?: unknown }>(st, m.key);
      if (mark === undefined) return 0;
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
    const rec = await readRecord<{ keepUntil?: unknown; receivedAt?: unknown }>(st, b.key);
    if (rec === undefined || !cellReportDue(rec, now)) return 0;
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
