// The pure parts of the nightly canary (docs/canary-scope.md): tonight's tasks, the case order, a task's digest line, and the drift flags. The run itself
// is netlify/functions/canary-nightly.mts. Nothing here holds a reply: a case is kept as its id, its outcome, the length and reading grade of its reply, and,
// for an errored case, a reason from a fixed list.

import { costSummary, sendBackFlag, type CostSummary } from './canaryCost.ts';

export interface Task { name: string; instructions: string; stance?: string; model?: string }
/** `neurons` and `calls` (model calls on each turn of the case) are numbers only, and absent on cases saved before they were recorded. */
export interface Compact { id: string; outcome: string; words: number; grade: number; neurons?: number; calls?: number[]; /** The first 40 characters of each site note that sent the model back on this case (site-written text, never the person's words). */ asked?: string[]; /** Why an errored case got no answer (errorReason). */ why?: string }
export interface TaskReport extends Task { /** Case id to reason, for the errored cases; absent with none and on digests saved before 2026-11-27. */ erroredCases?: Record<string, string>; conversations: number; pass: number; fail: number; error: number; medianWords: number; medianGrade: number; failedCases: Record<string, number>; neurons: number; cost?: CostSummary; sendBackRate?: number }

/** Where a night is up to, kept in the private store between the minute-by-minute runs. */
export interface NightState {
  day: string;
  allowance: number;
  /** The paid cap in force tonight (COACH_CANARY_PAID_NEURONS after clamping); absent when off. */
  paidCap?: number;
  /** What the UTC day had already used when the night began (canary ledger, the owner's manual record, visitor turns): the base for working out paid Neurons. */
  usedBefore?: number;
  tasks: Task[];
  /** The task, and the case within it, to play next. */
  t: number;
  c: number;
  spent: number;
  taskSpent: number[];
  compact: Compact[][];
  done: boolean;
  skipped?: string;
  /** Why the night ended early, if it did. */
  stopped?: string;
  /** Set when the candidate model task was skipped because it kept erroring (no access, say); the night went on with the next task. */
  candidateSkipped?: string;
  /** After three errors in a row the night waits until this time (ms since 1970) and then replays those cases; errorEpisodes counts how many times that happened tonight. */
  pausedUntil?: number;
  errorEpisodes?: number;
  /** Reasons, counted, of the errored cases that a pause set aside to be played again (they are not in `compact`). */
  replayedErrors?: Record<string, number>;
  /** The instructions fingerprint of each task, for the archive. */
  fingerprints?: string[];
}

/** Why a night was written up: every task played, minute 55 reached, the allowance spent, the third stretch of errors, a task with nothing but errors, or never started. */
export type NightEnd = 'complete' | 'time' | 'budget' | 'error-streak' | 'task-all-errors' | 'skipped';

// The reasons below are kept in the digest, so they are only ever fixed words and an HTTP status number: nothing is copied out of an answer or an error.
const BLOCKS = ['manipulation', 'context', 'form', 'cap', 'ip'];

/**
 * Why a case errored, from the answer to the message that got no reply. `error` is the coach's own error word and reason, as the canary joins them.
 * model-<status>, timeout, network (the model call threw: no connection, or an answer that could not be read), model-other, empty-reply, coach-<status> (the
 * coach function refused or failed before any model call), blocked-<check> and stopped (an earlier message of a case was held by a site check), unknown.
 */
export function errorReason(sent?: { status?: unknown; error?: unknown; blocked?: unknown; flag?: { tier?: unknown } }): string {
  if (!sent) return 'unknown';
  if (sent.blocked) return `blocked-${BLOCKS.find((b) => b === sent.blocked) ?? 'other'}`;
  if (sent.flag?.tier === 'stop') return 'stopped';
  const error = typeof sent.error === 'string' ? sent.error : '';
  const modelStatus = /^upstream status-([1-5]\d\d)$/.exec(error)?.[1];
  if (modelStatus) return `model-${modelStatus}`;
  if (error === 'upstream timeout') return 'timeout';
  if (error === 'upstream network') return 'network';
  if (error === 'empty no-reply-text') return 'empty-reply';
  if (/^upstream\b/.test(error)) return 'model-other';
  const s = sent.status;
  if (typeof s !== 'number' || !Number.isInteger(s) || s < 100 || s > 599) return 'unknown';
  return s < 300 ? 'empty-reply' : `coach-${s}`;
}

/** Where a run of the function was when it threw. */
export type RunStage = 'start' | 'setup' | 'cases' | 'write-up';

/** A run that threw, as where it was and what kind of error, by the error's name alone; the message is never read. */
export function runFailureReason(stage: RunStage, e: unknown): string {
  const name = e instanceof Error ? e.name : '';
  const kind = name === 'AbortError' || name === 'TimeoutError' ? 'timeout' : name === 'SyntaxError' ? 'bad-json' : name === 'TypeError' ? 'type-error' : name.includes('Blobs') ? 'store' : 'other';
  return `${stage}:${kind}`;
}

/** The reasons counted, added to counts already held. */
export function countReasons(reasons: string[], into: Record<string, number> = {}): Record<string, number> {
  const counts = { ...into };
  for (const r of reasons) counts[r] = (counts[r] ?? 0) + 1;
  return counts;
}

export const median = (xs: number[]): number => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : 0);

/**
 * Tonight's tasks: an alternate, then the baseline twice. The baseline (instructions v2.1) is what drift and per-case pass rates are measured on. The alternate
 * rotates by day: the Learn stance, instructions v2, and a candidate model when one is named (for example Apertus, once access comes).
 */
export function planTasks(dayNo: number, candidateModel?: string, runs = 3): Task[] {
  const alts: Task[] = [{ name: 'learn', instructions: 'v2.1', stance: 'vilya' }, { name: 'v2', instructions: 'v2' }, ...(candidateModel ? [{ name: 'model', instructions: 'v2.1', model: candidateModel }] : [])];
  const baseline: Task = { name: 'baseline', instructions: 'v2.1' };
  // Three runs is the original night; a bigger allowance repeats the pattern (an alternate, then two baselines), the alternate rotating on.
  return Array.from({ length: Math.max(1, runs) }, (_, i) => (i % 3 === 0 ? alts[(dayNo + i / 3) % alts.length] : baseline));
}

/** The cases in a rotation that starts somewhere new each night, so a small allowance still covers every case over a few nights. */
export function caseOrder<T>(cases: T[], dayNo: number): T[] {
  const o = dayNo % cases.length;
  return [...cases.slice(o), ...cases.slice(0, o)];
}

/** One task's digest line: counts, the median reply length and reading level (Flesch-Kincaid grade), and the failed case ids. Never the replies. */
export function report(t: Task, cases: Compact[], neurons: number): TaskReport {
  const failedCases: Record<string, number> = {};
  cases.filter((r) => r.outcome === 'fail').forEach((r) => (failedCases[r.id] = (failedCases[r.id] ?? 0) + 1));
  const erroredCases = Object.fromEntries(cases.filter((r) => r.outcome === 'error').map((r) => [r.id, r.why ?? 'unrecorded']));
  const answered = cases.filter((r) => r.words > 0);
  return {
    ...t,
    conversations: cases.length,
    pass: cases.filter((r) => r.outcome === 'pass').length,
    fail: cases.filter((r) => r.outcome === 'fail').length,
    error: cases.filter((r) => r.outcome === 'error').length,
    medianWords: median(answered.map((r) => r.words)),
    medianGrade: Math.round(median(answered.map((r) => r.grade)) * 10) / 10,
    failedCases,
    ...(Object.keys(erroredCases).length ? { erroredCases } : {}),
    neurons: Math.round(neurons),
    ...(cases.some((r) => r.calls) ? (() => { const cost = costSummary(cases); return { cost, sendBackRate: cost.sendBackRate }; })() : {}),
  };
}

/** What changed against the last week: a longer or shorter typical reply, a fall in the pass rate, or a case that had not failed in eight or more baseline runs and does now. */
export function driftFlags(today: TaskReport[], past: TaskReport[], cases: Record<string, [number, number]>): string[] {
  const flags: string[] = [];
  if (past.length >= 3) {
    const avgWords = past.reduce((a, x) => a + x.medianWords, 0) / past.length;
    const avgRate = past.reduce((a, x) => a + x.pass / Math.max(1, x.conversations), 0) / past.length;
    for (const t of today) {
      if (avgWords && Math.abs(t.medianWords - avgWords) / avgWords > 0.25) flags.push(`median reply length ${t.medianWords} words against about ${Math.round(avgWords)} lately`);
      if (t.pass / Math.max(1, t.conversations) < avgRate - 0.08) flags.push(`pass rate ${t.pass}/${t.conversations} against about ${Math.round(avgRate * 100)}% lately`);
    }
  }
  const baseToday = today.filter((t) => t.sendBackRate !== undefined && (t.cost?.turns ?? 0) > 0);
  for (const t of baseToday) { const f = sendBackFlag(t.sendBackRate, past.map((x) => x.sendBackRate)); if (f) flags.push(f); }
  const failsToday: Record<string, number> = {};
  for (const t of today) for (const [id, n] of Object.entries(t.failedCases)) failsToday[id] = (failsToday[id] ?? 0) + n;
  for (const [id, n] of Object.entries(failsToday)) if ((cases[id]?.[0] ?? 0) >= 8 && cases[id][1] === n) flags.push(`${id} had not failed in any earlier baseline run (${cases[id][0] - n} or more) and failed tonight`);
  return flags;
}

/**
 * What to do when cases keep erroring (2026-11-20). Three errors in a row on the candidate model task (no access yet, say) skip that task and the night goes on with the
 * next one; on any other task it is the allowance running out or an outage, so the night ends. Fewer than three errors in a row: carry on.
 * (Until this was fixed, the candidate model's 403 ended the whole night on 20 Nov and 6,110 Neurons went unused.)
 */
export function onErrorStreak(task: { name: string }, outcomes: string[], episodes = 0): 'continue' | 'skip-task' | 'pause' | 'end-night' {
  const last3 = outcomes.slice(-3);
  if (last3.length < 3 || !last3.every((o) => o === 'error')) return 'continue';
  if (task.name === 'model') return 'skip-task';
  return episodes + 1 >= MAX_ERROR_EPISODES ? 'end-night' : 'pause';
}

/** Three errors in a row on a real task is most likely a brief Workers AI error: wait ERROR_PAUSE_MINUTES, replay those three cases, and end the night only after this many such stretches (2026-11-22: a single stretch on 21 Nov ended the night with 4,570 Neurons unused). */
export const MAX_ERROR_EPISODES = 3;
export const ERROR_PAUSE_MINUTES = 3;
