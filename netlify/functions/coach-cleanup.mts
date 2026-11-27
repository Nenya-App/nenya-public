// A small daily job: deletes the previous days' one-way daily-code records (the coach's, the palette button's and the word look-up's: c/, p/ and w/; see src/lib/connectionLimit.ts), so that
// none outlives about a day and a half, and receipt records older than 30 days (src/lib/receiptLog.ts), as the Terms promise. It holds no secrets and reads no message text.
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { cleanupConnectionRecords } from '../../src/lib/connectionLimit.ts';
import { cleanupReceiptRecords } from '../../src/lib/receiptLog.ts';

let storeOverride: unknown = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s;
};

export default async (): Promise<Response> => {
  try {
    const store = (storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME))) as ReturnType<typeof getStore>;
    const n = await cleanupConnectionRecords(store);
    const r = await cleanupReceiptRecords(store);
    console.log(`coach-cleanup: deleted ${n} old daily-code record(s) and ${r} old receipt record(s)`);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(`coach-cleanup: failed ${e instanceof Error ? e.name : 'error'}`);
    return new Response(null, { status: 500 });
  }
};

// Literal values on purpose: Netlify reads this block by static analysis. 08:00 UTC is after the Minnesota day has
// turned over in both winter and summer time.
export const config = {
  schedule: '0 8 * * *',
};
