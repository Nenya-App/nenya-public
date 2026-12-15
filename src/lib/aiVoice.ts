// The page's side of the AI voice (docs/coach-voice-scope.md): one queue, so that the AI voice and the device voice never talk over each other.
import { OWNER_TOKEN_KEY } from './deviceMemory.ts';

export type AiMode = 'off' | 'on' | 'owner';
export const aiMode = (raw: string | undefined): AiMode => (raw === 'on' || raw === 'owner' ? raw : 'off');

/** The owner's token, if the owner has put one in this browser. */
export const ownerToken = (): string => {
  try {
    return localStorage.getItem(OWNER_TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
};

/** Whether this visitor is offered the AI voice: everyone when the build says `on` (testing), only the owner's browser when it says `owner`. */
export const aiOffered = (mode: AiMode, token: string): boolean => mode === 'on' || (mode === 'owner' && !!token);

export function createQueue(onBusy: (busy: boolean) => void) {
  let round = 0;
  let waiting = 0;
  let tail: Promise<void> = Promise.resolve();
  return {
    /** Runs after everything queued before it. `stale` turns true once the queue is stopped. */
    push(job: (stale: () => boolean) => Promise<void>): Promise<void> {
      const mine = round;
      const stale = () => mine !== round;
      waiting++;
      onBusy(true);
      tail = tail.then(async () => {
        if (stale()) return;
        try { await job(stale); } catch { /* one item failing must not silence the rest */ }
        if (!stale() && --waiting === 0) onBusy(false);
      });
      return tail;
    },
    stop() {
      round++;
      waiting = 0;
      tail = Promise.resolve();
      onBusy(false);
    },
  };
}
