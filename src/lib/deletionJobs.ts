// For the scheduled deletion jobs (netlify/functions/*-cleanup.mts and *-expiry.mts): one deletion that fails must not stop the others.

/** What a failure may say in the logs: the kind of error only. Its message could hold a key or stored text. */
export const failureNote = (e: unknown): string => (e instanceof Error ? e.name : 'error');

/**
 * Runs a job's steps one after another, each on its own: one that fails is logged and the next still runs. Each step returns its
 * log line (counts only). Answers 204 when every step went through and 500 when any did not.
 */
export async function runSteps(job: string, steps: (() => Promise<string>)[]): Promise<Response> {
  let failed = false;
  for (const step of steps) {
    try {
      console.log(`${job}: ${await step()}`);
    } catch (e) {
      failed = true;
      console.error(`${job}: failed ${failureNote(e)}`);
    }
  }
  return new Response(null, { status: failed ? 500 : 204 });
}
