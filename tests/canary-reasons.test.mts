// Why a night gave no usable measurement (2026-11-27): every errored case, and a night that was skipped or ended early, keeps a short reason from a fixed list.
// No reply, prompt, body, header, address, token, account id or error message may reach what is kept about the night. The real function is run here against an
// in-memory store with a stand-in model; nothing touches the network, and every case and secret is invented.
import * as night from '../src/lib/canaryNight.ts';
import { utcDay } from '../src/lib/canaryBudget.ts';
import { PERSONA_CASES } from '../src/lib/personaEvalSet.ts';
import { ok } from './helpers.mts';

const SECRET = 'sk-FAKE-SECRET-9f3a';
const REPLY_TEXT = 'ZEBRA-INVENTED-REPLY';
const ACCOUNT = 'abcdef0123456789abcdef0123456789';
const LEAKY = `${SECRET} ${REPLY_TEXT} https://api.cloudflare.com/client/v4/accounts/${ACCOUNT} Authorization: Bearer ${SECRET}`;
const leaks = (s: string): boolean => [SECRET, REPLY_TEXT, ACCOUNT, 'Bearer', 'https://'].some((x) => s.includes(x));
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

// ---- the pure mapping
const n = night as unknown as Record<string, any>;
const why = (r: unknown): string => (typeof n.errorReason === 'function' ? n.errorReason(r) : 'no errorReason');
const table: [string, unknown, string][] = [
  ['the model service answering 429', { status: 502, error: 'upstream status-429' }, 'model-429'],
  ['the model service answering 403', { status: 502, error: 'upstream status-403' }, 'model-403'],
  ['a model call that ran out of time', { status: 502, error: 'upstream timeout' }, 'timeout'],
  ['a model call that threw', { status: 502, error: 'upstream network' }, 'network'],
  ['a model answer with no text', { status: 502, error: 'empty no-reply-text' }, 'empty-reply'],
  ['an accepted request with nothing in the answer', { status: 200 }, 'empty-reply'],
  ['the coach refusing for its settings', { status: 500, error: 'config workers-ai' }, 'coach-500'],
  ['the coach refusing the region', { status: 403, error: 'region' }, 'coach-403'],
  ['an upstream failure of an unlisted kind', { status: 502, error: `upstream ${LEAKY}` }, 'model-other'],
  ['an earlier message stopped by the daily cap', { status: 200, blocked: 'cap' }, 'blocked-cap'],
  ['an earlier message stopped by an unlisted check', { status: 200, blocked: LEAKY }, 'blocked-other'],
  ['an earlier message stopped by the crisis check', { status: 200, done: true, flag: { tier: 'stop' } }, 'stopped'],
  ['free text and no status', { error: LEAKY }, 'unknown'],
  ['free text as a status', { status: LEAKY, error: LEAKY }, 'unknown'],
  ['nothing at all', undefined, 'unknown'],
];
for (const [name, sent, want] of table) ok(`reason for ${name}: ${want}`, why(sent) === want, why(sent));
ok('free text beside a status gives only the status', why({ status: 400, error: LEAKY, reply: '' }) === 'coach-400');

const failure = (stage: string, e: unknown): string => (typeof n.runFailureReason === 'function' ? n.runFailureReason(stage, e) : 'no runFailureReason');
const named = (name: string): Error => Object.assign(new Error(LEAKY), { name });
ok('a run that threw keeps where and what kind, from fixed words', same(
  [failure('cases', new TypeError(LEAKY)), failure('start', new SyntaxError(LEAKY)), failure('write-up', named('BlobsInternalError')), failure('setup', named('AbortError')), failure('setup', named('TimeoutError'))],
  ['cases:type-error', 'start:bad-json', 'write-up:store', 'setup:timeout', 'setup:timeout']));
ok('an unlisted error name, or something that is not an error, is only "other"', failure('cases', named(LEAKY)) === 'cases:other' && failure('cases', LEAKY) === 'cases:other' && failure('cases', undefined) === 'cases:other');

const mk = (id: string, outcome: string, reason?: string) => ({ id, outcome, words: outcome === 'error' ? 0 : 5, grade: 3, ...(reason ? { why: reason } : {}) });
const task = { name: 'baseline', instructions: 'v2.1' };
const rep = night.report(task, [mk('a', 'pass'), mk('b', 'error', 'timeout'), mk('c', 'error', 'model-429')], 10) as any;
ok('a task report names the reason for each errored case', same(rep.erroredCases, { b: 'timeout', c: 'model-429' }), JSON.stringify(rep.erroredCases));
ok('a task with no errors carries no reasons', !('erroredCases' in night.report(task, [mk('a', 'pass')], 10)));
ok('an errored case saved before reasons were kept says it was not recorded', same((night.report(task, [mk('a', 'error')], 0) as any).erroredCases, { a: 'unrecorded' }));
ok('reasons are counted', typeof n.countReasons === 'function' && same(n.countReasons(['timeout', 'model-429', 'timeout']), { timeout: 2, 'model-429': 1 }) && same(n.countReasons([], { network: 1 }), { network: 1 }) && same(n.countReasons(['network'], { network: 1 }), { network: 2 }));

// ---- the real function, against an in-memory store and a stand-in model
const canary = (await import('../netlify/functions/canary-nightly.mts')) as unknown as Record<string, any>;
if (typeof canary.__useCanaryStoreForTests !== 'function') {
  ok('the function can be run against a store the test provides', false);
} else {
  const day = utcDay();
  const real = { fetch: globalThis.fetch, setTimeout: globalThis.setTimeout, now: Date.now, minutes: Date.prototype.getUTCMinutes, log: console.log, error: console.error };
  let offset = 0;
  let minute = 10;
  let mode: 'ok' | '429' | 'throw' | 'empty' = 'ok';
  let neurons = 1;
  let calls = 0;
  Date.now = () => real.now() + offset;
  Date.prototype.getUTCMinutes = () => minute;
  // The pauses between calls and retries are skipped; the coach's own time limit is left alone.
  (globalThis as any).setTimeout = (fn: any, ms: number, ...a: any[]) => real.setTimeout(fn, ms < 15_000 ? 0 : ms, ...a);
  (globalThis as any).fetch = async (url: unknown) => {
    if (!String(url).startsWith(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/`)) throw new Error('unexpected address in a test');
    calls++;
    if (mode === 'throw') throw new TypeError(LEAKY);
    if (mode === '429') return new Response(LEAKY, { status: 429, headers: { 'x-leak': SECRET } });
    return new Response(JSON.stringify({ result: { response: mode === 'empty' ? '' : `${REPLY_TEXT}. I hear that.`, usage: { neurons } } }), { status: 200 });
  };
  for (const k of Object.keys(process.env)) if (k.startsWith('COACH_')) delete process.env[k];
  Object.assign(process.env, { COACH_CANARY: 'on', CF_AI_ACCOUNT_ID: ACCOUNT, CF_AI_TOKEN: SECRET, COACH_TICKET_SECRET: 'invented-ticket-secret', COACH_FORM_CHECK: 'off', COACH_EXTRA_HOSTS: '' });

  const memory = (seed: Record<string, unknown> = {}) => {
    const m = new Map<string, string>(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]));
    const control = { failOn: '' };
    const store = {
      async get(k: string) { if (control.failOn === k) throw new TypeError(LEAKY); return m.get(k) ?? null; },
      async set(k: string, v: string) { m.set(k, v); return { modified: true }; },
      async list({ prefix = '' }: { prefix?: string } = {}) { return { blobs: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
    };
    canary.__useCanaryStoreForTests(store);
    const read = (k: string): any => JSON.parse(m.get(k) ?? 'null');
    /** Everything kept about the night itself: all but the private archive of replies, which is meant to hold them. */
    const aboutTheNight = (): string => [...m].filter(([k]) => !k.startsWith('canary/runs/')).map(([k, v]) => `${k} ${v}`).join('\n');
    return { m, control, read, aboutTheNight };
  };
  const run = async (): Promise<number> => {
    console.log = () => undefined;
    console.error = () => undefined;
    try { return (await canary.default()).status; } finally { console.log = real.log; console.error = real.error; }
  };
  const DIGEST = `canary/digest-${day}`;
  const NIGHT = `canary/night-${day}`;
  /** Minute after minute (past any pause) until the night is written up. */
  const untilWritten = async (s: ReturnType<typeof memory>): Promise<any> => {
    for (let i = 0; i < 60 && !s.read(DIGEST); i++) { await run(); offset += 4 * 60_000; }
    return s.read(DIGEST);
  };
  const total = (r: Record<string, number> | undefined): number => Object.values(r ?? {}).reduce((a, b) => a + b, 0);

  try {
    // Every model call refused: two pauses, then the third stretch ends the night.
    let s = memory();
    mode = '429';
    let d = await untilWritten(s);
    ok('errors all night: the digest says the error streak ended it', d?.endedBy === 'error-streak' && /three errors in a row/.test(d.stopped), JSON.stringify(d?.endedBy));
    ok('errors all night: the kept errored cases are counted by reason, matching the tasks', total(d?.errorReasons) >= 3 && Object.keys(d.errorReasons).join() === 'model-429' && total(d.errorReasons) === d.tasks.reduce((a: number, t: any) => a + t.error, 0), JSON.stringify(d?.errorReasons));
    ok('errors all night: each errored case has its reason', d?.tasks.every((t: any) => Object.keys(t.erroredCases ?? {}).length === t.error && Object.values(t.erroredCases ?? {}).every((x) => x === 'model-429')));
    ok('errors all night: the cases set aside to be replayed after the two pauses are counted too', same(d?.replayedErrors, { 'model-429': 6 }) && d.errorEpisodes === 2, JSON.stringify(d?.replayedErrors));
    ok('errors all night: nothing from the failing answers is kept about the night', !leaks(s.aboutTheNight()));
    ok('errors all night: the private archive of a case holds no body, token or address either', ![...s.m.values()].some((v) => v.includes(SECRET) || v.includes(ACCOUNT)));

    // The call throws, the night pauses, and minute 55 writes it up.
    s = memory();
    mode = 'throw'; minute = 10;
    await run();
    ok('a paused night keeps the reasons of the cases it set aside', same(s.read(NIGHT)?.replayedErrors, { network: 3 }) && !s.read(DIGEST), JSON.stringify(s.read(NIGHT)?.replayedErrors));
    minute = 55;
    await run();
    d = s.read(DIGEST);
    ok('cut off at minute 55: the digest says time ran out, and why cases had errored', d?.endedBy === 'time' && same(d.replayedErrors, { network: 3 }), JSON.stringify(d));
    ok('a thrown error message with a fake secret and reply text reaches nothing kept about the night', !leaks(s.aboutTheNight()));

    // Empty answers.
    s = memory();
    mode = 'empty'; minute = 10;
    d = await untilWritten(s);
    ok('answers with no text are recorded as empty replies', Object.keys(d?.errorReasons ?? {}).join() === 'empty-reply', JSON.stringify(d?.errorReasons));

    // The allowance runs out.
    s = memory();
    mode = 'ok'; minute = 10; neurons = 5000;
    d = await untilWritten(s);
    ok('spending the allowance is recorded as the budget ending the night, with no error fields', d?.endedBy === 'budget' && d.spentNeurons > 0 && !('errorReasons' in d) && !('replayedErrors' in d) && !('runFailures' in d) && !('skipped' in d), JSON.stringify(d));
    ok('a reply never reaches the digest or the night state', !leaks(s.aboutTheNight()));
    neurons = 1;

    // Too little unused to start: no model call, and the digest now says so.
    s = memory({ 'canary/ledger': { [day]: 10_000 } });
    calls = 0;
    const status = await run();
    d = s.read(DIGEST);
    ok('a skipped night leaves a digest that says why', status === 204 && d?.skipped === 'budget' && d.endedBy === 'skipped' && same(d.tasks, []) && d.spentNeurons === 0 && d.allowance === 0 && d.reviewed === false, JSON.stringify(d));
    ok('a skipped night still makes no model call, spends nothing and is done', calls === 0 && s.read(NIGHT).done === true && s.read(NIGHT).skipped === 'not enough unused today' && same(s.read('canary/ledger'), { [day]: 10_000 }) && !s.m.has(`canary/runs/${day}/meta`));
    const before = s.aboutTheNight();
    await run();
    ok('and a later minute changes nothing', s.aboutTheNight() === before);

    // A run that throws is counted by where and what kind, and the digest carries the counts.
    s = memory();
    s.control.failOn = 'modules';
    mode = 'ok'; minute = 10;
    const first = await run();
    const second = await run();
    ok('a run that throws still answers 500 and is counted', first === 500 && second === 500 && same(s.read(`canary/failures-${day}`), { 'setup:type-error': 2 }), JSON.stringify(s.read(`canary/failures-${day}`)));
    ok('a run that threw before its first save leaves no night state behind', !s.m.has(NIGHT));
    s.control.failOn = '';
    minute = 55;
    await run();
    d = s.read(DIGEST);
    ok('the digest carries the runs that failed', same(d?.runFailures, { 'setup:type-error': 2 }) && d.endedBy === 'time', JSON.stringify(d));
    ok('the failed run\'s message reaches nothing kept about the night', !leaks(s.aboutTheNight()));
    s = memory();
    s.control.failOn = `canary/failures-${day}`;
    minute = 55;
    ok('if the failure counts cannot be read the digest is still written', (await run()) === 204 && !!s.read(DIGEST) && !('runFailures' in s.read(DIGEST)));

    // Older digests and an older night state, saved before reasons were kept. Skipped nights do not crowd measured nights out of the last seven.
    const old = (i: number) => ({ day: `2000-01-0${i}`, tasks: [{ name: 'baseline', instructions: 'v2.1', conversations: 4, pass: 4, fail: 0, error: 0, medianWords: 500, medianGrade: 5, failedCases: {}, neurons: 100 }], flags: [], reviewed: false });
    s = memory({
      ...Object.fromEntries([1, 2, 3].map((i) => [`canary/digest-2000-01-0${i}`, old(i)])),
      ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`canary/digest-2000-02-0${i}`, { day: `2000-02-0${i}`, tasks: [], skipped: 'budget', endedBy: 'skipped' }])),
      [NIGHT]: { day, allowance: 9000, tasks: [{ name: 'baseline', instructions: 'v2.1' }], t: 0, c: PERSONA_CASES.length - 1, spent: 0, taskSpent: [0], compact: [[{ id: 'older-error', outcome: 'error', words: 0, grade: 0 }, { id: 'older-pass', outcome: 'pass', words: 5, grade: 2 }]], done: false },
    });
    mode = 'ok'; minute = 10;
    d = await untilWritten(s);
    ok('a night that played every task says it completed', d?.endedBy === 'complete', JSON.stringify(d?.endedBy));
    ok('an older night state reads: its errored case is "not recorded"', d?.tasks[0].erroredCases?.['older-error'] === 'unrecorded' && d.errorReasons?.unrecorded === 1 && d.tasks[0].conversations === 3, JSON.stringify(d?.tasks));
    ok('older digests still feed the drift flags, past a week of skipped nights', d?.flags.some((f: string) => /median reply length .* against about 500 lately/.test(f)), JSON.stringify(d?.flags));
  } finally {
    Object.assign(globalThis, { fetch: real.fetch, setTimeout: real.setTimeout });
    Date.now = real.now;
    Date.prototype.getUTCMinutes = real.minutes;
    canary.__useCanaryStoreForTests(null);
  }
}
