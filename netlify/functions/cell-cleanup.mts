// Hourly: deletes every partner-practice cell older than three hours (netlify/functions/cell.mts), whether or not the two
// people closed it. It reads only each cell's opening time; it holds no secrets and cannot read any message.
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { eachOnItsOwn, failureNote } from '../../src/lib/deletionJobs.ts';
import { CELL_MAX_AGE_MS, closeCell } from './cell.mts';

type Store = ReturnType<typeof getStore>;

let storeOverride: Store | null = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s as Store | null;
};

/** Deletes the cells whose time is up. Returns how many. */
export async function cleanupCells(s: Store, now = Date.now()): Promise<number> {
  const { blobs } = await s.list({ prefix: 'cell/' });
  const boxes = new Set(blobs.map((b) => b.key.split('/')[1]).filter(Boolean));
  return eachOnItsOwn([...boxes], async (box) => {
    const meta = (await s.get(`cell/${box}/meta`, { type: 'json' })) as { created?: number } | null;
    // A cell with no opening time is a leftover from an interrupted close: delete it too.
    if (meta && typeof meta.created === 'number' && now - meta.created <= CELL_MAX_AGE_MS) return 0;
    if (!(await closeCell(s, box))) throw new Error('part of a cell was not deleted');
    return 1;
  });
}

export default async (): Promise<Response> => {
  try {
    const n = await cleanupCells(storeOverride ?? getStore({ name: `${storeNameFrom(process.env.COACH_STORE_NAME)}-cells`, consistency: 'strong' }));
    console.log(`cell-cleanup: deleted ${n} cell(s)`);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(`cell-cleanup: failed ${failureNote(e)}`);
    return new Response(null, { status: 500 });
  }
};

export const config = {
  schedule: '@hourly',
};
