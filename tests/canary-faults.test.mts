// Two faults of a run that throws partway (2026-11-27): the candidate model stayed selected on a reused instance, and what the case in hand had
// spent was left out of the night's budget. The real function is run against an in-memory store with a stand-in model; nothing touches the network.
import { utcDay } from '../src/lib/canaryBudget.ts';
import * as canary from '../netlify/functions/canary-nightly.mts';
import { PERSONA_CASES } from '../src/lib/personaEvalSet.ts';
import { ok } from './helpers.mts';

const ACCOUNT = '0'.repeat(32);
const CANDIDATE = '@cf/invented/candidate';
// The night's case order rotates with the date (caseOrder), and some cases are answered by the site with no model call, so a run losing one of those
// spends nothing. These checks need a lost case that did spend: the clock is set to a day whose rotation starts at the first case. It still advances.
const RealDate = Date;
const DAY_MS = 86_400_000;
const pinnedDay = Math.ceil(RealDate.parse('2026-12-01') / DAY_MS / PERSONA_CASES.length) * PERSONA_CASES.length;
const shift = pinnedDay * DAY_MS + DAY_MS / 2 - RealDate.now(); // midday, so no run crosses into the next day
globalThis.Date = class extends RealDate {
  constructor(...a: any[]) { if (a.length) super(...(a as [number])); else super(RealDate.now() + shift); }
  static now(): number { return RealDate.now() + shift; }
} as DateConstructor;
const day = utcDay();
const NIGHT = `canary/night-${day}`;
const real = { fetch: globalThis.fetch, setTimeout: globalThis.setTimeout, minutes: Date.prototype.getUTCMinutes, log: console.log, error: console.error };
let minute = 10;
let calls = 0;
const NEURONS = 7;

const memory = (seed: Record<string, unknown> = {}) => {
  const m = new Map<string, string>(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]));
  const control = { failSet: '' };
  canary.__useCanaryStoreForTests({
    async get(k: string) { return m.get(k) ?? null; },
    async set(k: string, v: string) { if (control.failSet && k.startsWith(control.failSet)) throw new TypeError('invented failure'); m.set(k, v); return { modified: true }; },
    async list({ prefix = '' }: { prefix?: string } = {}) { return { blobs: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  });
  return { m, control, read: (k: string): any => JSON.parse(m.get(k) ?? 'null') };
};
const run = async (): Promise<number> => {
  console.log = () => undefined;
  console.error = () => undefined;
  try { return (await canary.default()).status; } finally { console.log = real.log; console.error = real.error; }
};

try {
  Date.prototype.getUTCMinutes = () => minute;
  (globalThis as any).setTimeout = (fn: any, ms: number, ...a: any[]) => real.setTimeout(fn, ms < 15_000 ? 0 : ms, ...a);
  (globalThis as any).fetch = async (url: unknown) => {
    if (!String(url).startsWith(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/`)) throw new Error('unexpected address in a test');
    calls++;
    return new Response(JSON.stringify({ result: { response: 'I hear that.', usage: { neurons: NEURONS } } }), { status: 200 });
  };
  for (const k of Object.keys(process.env)) if (k.startsWith('COACH_')) delete process.env[k];
  Object.assign(process.env, { COACH_CANARY: 'on', CF_AI_ACCOUNT_ID: ACCOUNT, CF_AI_TOKEN: 'invented', COACH_TICKET_SECRET: 'invented-ticket-secret', COACH_FORM_CHECK: 'off', COACH_EXTRA_HOSTS: '' });

  const candidateNight = { day, allowance: 9000, tasks: [{ name: 'model', instructions: 'v2.1', model: CANDIDATE }], t: 0, c: 0, spent: 0, taskSpent: [0], compact: [[]], done: false };

  // ---- the candidate model does not stay selected
  let s = memory({ [NIGHT]: candidateNight });
  s.control.failSet = 'canary/runs/';
  let status = await run();
  ok('a run that throws during the candidate task answers 500', status === 500 && calls > 0, `${status} ${calls}`);
  ok('and with no model set before it, none is left set after it', process.env.COACH_MODEL === undefined, String(process.env.COACH_MODEL));
  process.env.COACH_MODEL = '@cf/invented/default';
  s = memory({ [NIGHT]: candidateNight });
  s.control.failSet = 'canary/runs/';
  await run();
  ok('and a model set before it is put back', process.env.COACH_MODEL === '@cf/invented/default', String(process.env.COACH_MODEL));
  delete process.env.COACH_MODEL;

  // ---- what the lost case spent is still counted
  s = memory();
  s.control.failSet = 'canary/runs/';
  calls = 0;
  status = await run();
  let night = s.read(NIGHT);
  ok('a case lost in the first run of a night still counts against the allowance', status === 500 && calls > 0 && night?.spent === calls * NEURONS && night.taskSpent.reduce((a: number, b: number) => a + b, 0) === night.spent, `${calls} calls, saved ${JSON.stringify(night && { spent: night.spent, taskSpent: night.taskSpent })}`);
  ok('the lost case itself is not recorded as played', night?.c === 0 && night.compact.every((c: unknown[]) => c.length === 0));
  await run();
  night = s.read(NIGHT);
  ok('and a second lost run adds to it', night?.spent === calls * NEURONS, `${calls} calls, saved ${night?.spent}`);
  s.control.failSet = '';
  minute = 55;
  await run();
  const ledger = s.read('canary/ledger');
  ok('the night\'s ledger holds every call, the lost ones included', calls > 0 && ledger?.[day] === calls * NEURONS, `${calls} calls, ledger ${JSON.stringify(ledger)}`);
} finally {
  Object.assign(globalThis, { fetch: real.fetch, setTimeout: real.setTimeout });
  Date.prototype.getUTCMinutes = real.minutes;
  globalThis.Date = RealDate;
  canary.__useCanaryStoreForTests(null);
}
