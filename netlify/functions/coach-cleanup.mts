// A small daily job: deletes the previous days' one-way daily-code records (the coach's, the palette button's and the word look-up's: c/, p/ and w/; see src/lib/connectionLimit.ts), so that
// none outlives about a day and a half, and receipt records before they are 30 days old (src/lib/receiptLog.ts), as the Terms promise. It holds no secrets and reads no message text.
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { cleanupConnectionRecords } from '../../src/lib/connectionLimit.ts';
import { cleanupReceiptRecords } from '../../src/lib/receiptLog.ts';
import { runSteps } from '../../src/lib/deletionJobs.ts';
import { cleanupApplications, type ApplyStore } from '../../src/lib/reviewerApply.ts';

let storeOverride: unknown = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s;
};

const store = () => (storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME))) as ReturnType<typeof getStore>;

// Each step on its own: if the daily codes cannot be cleaned, old receipt records still are.
export default (): Promise<Response> =>
  runSteps('coach-cleanup', [
    async () => `deleted ${await cleanupConnectionRecords(store())} old daily-code record(s)`,
    async () => `deleted ${await cleanupReceiptRecords(store())} old receipt record(s)`,
    // Reviewer applications nobody decided in 30 days (docs/reviewer-applications-design.md). Reads only the date received.
    async () => `deleted ${await cleanupApplications(store() as unknown as ApplyStore)} old reviewer application(s)`,
  ]);

// Literal values on purpose: Netlify reads this block by static analysis. 08:00 UTC is after the Minnesota day has
// turned over in both winter and summer time.
export const config = {
  schedule: '0 8 * * *',
};
