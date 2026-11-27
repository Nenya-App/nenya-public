// For the scheduled deletion jobs (netlify/functions/*-cleanup.mts and *-expiry.mts): one deletion that fails must not stop the others.

/** Part of a run went through and part did not. It carries the two counts and the kind of the first failure, and nothing else. */
export class SomeNotDeleted extends Error {
  done: number;
  failures: number;
  firstKind: string;
  constructor(done: number, failures: number, firstKind: string) {
    super(`deleted ${done}, failures ${failures}, first ${firstKind}`);
    this.name = 'SomeNotDeleted';
    this.done = done;
    this.failures = failures;
    this.firstKind = firstKind;
  }
}

const kindOf = (e: unknown): string => (e instanceof Error ? e.name : 'error');

/**
 * Handles every item, each on its own: one that throws does not stop those after it. `one` returns how many deletions it made. Returns the
 * total, or, if any item threw, throws SomeNotDeleted at the end, so the run is still reported as failed. Calls may be nested.
 */
export async function eachOnItsOwn<T>(items: readonly T[], one: (item: T) => Promise<number>): Promise<number> {
  let done = 0;
  let failures = 0;
  let firstKind = '';
  for (const item of items) {
    try {
      done += await one(item);
    } catch (e) {
      if (e instanceof SomeNotDeleted) {
        done += e.done;
        failures += e.failures;
        firstKind ||= e.firstKind;
      } else {
        failures++;
        firstKind ||= kindOf(e);
      }
    }
  }
  if (failures) throw new SomeNotDeleted(done, failures, firstKind);
  return done;
}

/** What a failure may say in the logs: the kind of error and, where known, the counts. Any other message could hold a key or stored text. */
export const failureNote = (e: unknown): string => (e instanceof SomeNotDeleted ? `${e.name} (${e.message})` : kindOf(e));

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
