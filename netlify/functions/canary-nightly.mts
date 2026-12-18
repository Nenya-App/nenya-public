// The nightly canary (owner, 2026-11-16; docs/canary-scope.md). Workers AI's free allowance resets at 00:00 UTC, so in the hour before it, a run every minute
// plays a few of the invented persona cases through the real coach function (Workers AI, the private text from this site's own store) and saves where it is
// up to; when the night's allowance is spent, or every task is done, it writes a digest. It spends only what is genuinely unused that day, never more than
// the whole free allowance, only in the last hour before the reset (src/lib/canaryBudget.ts). Small pieces, because a scheduled function may run only about 30 seconds, and because a password on a site blocks
// a function calling another over the site's own address.
//
// It touches nothing a visitor wrote: the cases are invented and the coach runs against an in-memory store (the site's counters and records stay out of it).
// The digest holds counts, medians, flags, failed and errored case ids and fixed-word reasons; never a reply or an error message. Off unless COACH_CANARY=on, on a site that runs the coach on Workers AI.
import { coachProvider } from '../../src/lib/coachProvider.ts';
import { HEALTH_CONSENT_VERSION } from '../../src/lib/healthConsent.ts';
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { MAX_RUNS_A_NIGHT, NEURONS_PER_TURN, nightBudget, paidSummary, runsThatFit, utcDay } from '../../src/lib/canaryBudget.ts';
import { costSummary } from '../../src/lib/canaryCost.ts';
import { ERROR_PAUSE_MINUTES, caseOrder, countReasons, driftFlags, errorReason, onErrorStreak, planTasks, report, runFailureReason, type NightEnd, type NightState, type RunStage, type TaskReport } from '../../src/lib/canaryNight.ts';
import { PERSONA_CASES } from '../../src/lib/personaEvalSet.ts';
import { pacedSend, runCase, type RawSent } from '../../src/lib/personaEval.ts';
import { WORKERS_AI_DEFAULT_MODEL, readWorkersAi } from '../../src/lib/coachProvider.ts';
import { gradeLevel } from '../../src/lib/readingLevel.ts';
import { BUILD_INFO } from '../../src/generated/build-info.ts';
import handler, { __instructionsFingerprint, __trace, __useStoreForTests } from './coach.mts';

const START_NEW_CASE_BEFORE_MS = 10_000; // a case (up to five replies) must end before the 30-second limit
const MIN_CASE_NEURONS = 60; // a conversation's worth: stop before starting one that may not fit

// Tests give the function a store of their own; in production this is always the Netlify store.
let storeForTests: ReturnType<typeof getStore> | null = null;
export const __useCanaryStoreForTests = (s: unknown): void => {
  storeForTests = s as ReturnType<typeof getStore> | null;
};

export default async (): Promise<Response> => {
  if (process.env.COACH_CANARY !== 'on') return new Response(null, { status: 204 });
  const started = Date.now();
  const day = utcDay();
  const dayNo = Math.floor(Date.parse(day) / 86400000);
  const store = storeForTests ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME));
  const stateKey = `canary/night-${day}`;
  // Runs that threw today, counted by where and what kind (never the message), for the digest.
  const failuresKey = `canary/failures-${day}`;
  let stage: RunStage = 'start';
  const runFailures = async (): Promise<{ runFailures?: Record<string, number> }> => {
    try {
      const counts = JSON.parse((await store.get(failuresKey, { type: 'text' })) ?? 'null') as Record<string, number> | null;
      return counts ? { runFailures: counts } : {};
    } catch {
      return {}; // never in the way of the digest itself
    }
  };
  try {
    let state = JSON.parse((await store.get(stateKey, { type: 'text' })) ?? 'null') as NightState | null;
    if (state?.done) return new Response(null, { status: 204 });
    // Waiting out a stretch of errors (not in the closing minutes: from minute 55 the night is written up whatever happened).
    if (state?.pausedUntil && Date.now() < state.pausedUntil && new Date().getUTCMinutes() < 55) return new Response(null, { status: 204 });
    if (state?.pausedUntil) delete state.pausedUntil;
    const ledger = JSON.parse((await store.get('canary/ledger', { type: 'text' })) ?? '{}') as Record<string, number>;

    if (!state) {
      // The start of the night. Visitor turns today are a bare number (the daily counter's "day:count"); Minnesota's day lags the UTC day, so the evening before is allowed for with 20.
      const counted = /^\d{4}-\d{2}-\d{2}:(\d+)$/.exec((await store.get(process.env.COACH_PICKER === 'on' ? 'daily-count-workers-ai' : 'daily-count', { type: 'text' })) ?? '')?.[1];
      // Visitors on THIS site only (its daily count; with the provider picker on, the Workers AI count, because the night's allowance is Cloudflare's). Production runs on Venice now, so no part of this allowance is held back for it (owner, 2026-11-19).
      const visitorTurns = counted ? Number(counted) : 0;
      // What the owner spent by hand today (scripts/record-neurons.mts): the free allowance is shared by every use of the account.
      const manual = (JSON.parse((await store.get('canary/manual', { type: 'text' })) ?? '{}') as Record<string, number>)[day] ?? 0;
      // Opt-in paid budget (staging only; unset = free allowance only, as before): the cap may be spent beyond the free allowance, up to the code ceiling.
      const { allowance, paidCap } = nightBudget({ spentToday: (ledger[day] ?? 0) + manual, visitorTurns }, process.env.COACH_CANARY_PAID_NEURONS);
      const tasks = planTasks(dayNo, process.env.COACH_CANARY_MODEL, Math.min(MAX_RUNS_A_NIGHT, Math.max(3, runsThatFit(allowance))));
      state = { day, allowance, ...(paidCap ? { paidCap } : {}), usedBefore: (ledger[day] ?? 0) + manual + visitorTurns * NEURONS_PER_TURN, tasks, t: 0, c: 0, spent: 0, taskSpent: tasks.map(() => 0), compact: tasks.map(() => []), done: false };
      console.log(`canary: night ${day}, spent ${ledger[day] ?? 0} (canary) + ${manual} (by hand), visitor turns held back ${visitorTurns}, paid cap ${paidCap}, allowance ${allowance}`);
      if (allowance < MIN_CASE_NEURONS) {
        state.done = true;
        state.skipped = 'not enough unused today';
        await store.set(stateKey, JSON.stringify(state));
        // A digest all the same, so a night with no measurement says why.
        await store.set(`canary/digest-${day}`, JSON.stringify({ day, model: process.env.COACH_MODEL || WORKERS_AI_DEFAULT_MODEL, tasks: [], spentNeurons: 0, allowance, skipped: 'budget', endedBy: 'skipped', flags: [], ...(await runFailures()), reviewed: false }));
        return new Response(null, { status: 204 });
      }
    }

    stage = 'setup';

    // The private text, read from this site's own store and served to the coach from memory, with its counters and records kept out of the real store.
    const text = new Map<string, string>();
    for (const k of ['modules', 'method-notes', 'learn-icarus']) {
      const v = await store.get(k, { type: 'text' });
      if (v) text.set(k, v);
    }
    const mem = new Map<string, { v: string; e: number }>();
    __useStoreForTests({
      async get(k: string) { return text.get(k) ?? mem.get(k)?.v ?? null; },
      async getWithMetadata(k: string) { const x = mem.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
      async set(k: string, v: string, o: any = {}) { const x = mem.get(k); if (o.onlyIfNew && x) return { modified: false }; if (o.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; mem.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
      async setJSON(k: string, v: unknown) { mem.set(k, { v: JSON.stringify(v), e: (mem.get(k)?.e ?? 0) + 1 }); },
      async list({ prefix = '' }: { prefix?: string } = {}) { return { blobs: [...mem.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
      async delete(k: string) { mem.delete(k); },
    });
    const defaultModel = process.env.COACH_MODEL;
    Object.assign(process.env, { COACH_ENABLED: 'true', COACH_PROVIDER: 'workers-ai', COACH_DISTRESS_TEXT: 'on', COACH_VALUES: 'on', COACH_MODULES: 'on', COACH_STANCES: 'learn', COACH_TURNSTILE: 'off', COACH_SCREEN: 'off' });

    // Neurons are read from each Workers AI answer, the real thing, not estimated.
    let spentNow = 0;
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await realFetch(input as RequestInfo, init);
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.startsWith('https://api.cloudflare.com/client/v4/accounts/')) spentNow += readWorkersAi(await res.clone().json().catch(() => ({}))).neurons ?? 0;
      return res;
    }) as typeof fetch;
    // Model calls per turn, from the coach's own trace (counts only; the text of a rejected summary is not turned on). A turn that made two calls was sent back by a guard once.
    __trace.on(true);
    let turnCalls: number[] = [];
    let turnAsked: string[] = [];
    let stance: string | undefined;
    const send = pacedSend(
      async (messages, ticket): Promise<RawSent> => {
        __trace.take();
        const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages, session: { color1: '#7a9b9e', color2: '#DAC682' }, ticket, ...(stance ? { stance } : {}), consent: { version: HEALTH_CONSENT_VERSION, service: coachProvider() } }) }));
        const tr = __trace.take();
        turnCalls.push(tr.calls);
        for (const e of tr.events) if (e.startsWith('asked:')) turnAsked.push(e.slice(6));
        const j: any = await res.json().catch(() => ({}));
        return { reply: j.reply, ticket: j.ticket, blocked: j.blocked, flag: j.flag, done: j.done, status: res.status, error: j.error ? `${j.error}${j.reason ? ' ' + j.reason : ''}` : res.ok ? undefined : `status ${res.status}` };
      },
      { paceMs: 500, backoffMs: [3000, 8000], sleep: (ms) => new Promise((r) => setTimeout(r, ms)), now: () => Date.now(), onWait: () => undefined },
    );

    // The answer to the latest message, for the reason a case errored.
    let lastSent: RawSent | undefined;
    const tracked = async (...args: Parameters<typeof send>): Promise<RawSent> => (lastSent = await send(...args));

    const order = caseOrder(PERSONA_CASES, dayNo);
    // The last runs of the hour close the night with whatever has been played, so a slow night still leaves a digest before the allowance resets.
    let finished = new Date().getUTCMinutes() >= 55;
    let endedBy: NightEnd = 'time'; // changed below when something else ends the night
    stage = 'cases';
    // The state as last saved (or as the night began), and how much of this run's spend it holds, in case a case is lost partway.
    let kept = JSON.stringify(state);
    let accounted = 0;
    try {
      let paused = false;
      while (state.t < state.tasks.length && !finished) {
        const task = state.tasks[state.t];
        stance = task.stance;
        process.env.COACH_INSTRUCTIONS = task.instructions;
        if (task.model) process.env.COACH_MODEL = task.model;
        else if (defaultModel) process.env.COACH_MODEL = defaultModel;
        else delete process.env.COACH_MODEL;
        if (state.c === 0 && !state.fingerprints?.[state.t]) (state.fingerprints ??= [])[state.t] = __instructionsFingerprint();
        while (state.c < order.length) {
          if (state.allowance - state.spent < MIN_CASE_NEURONS) { finished = true; endedBy = 'budget'; break; }
          if (Date.now() - started >= START_NEW_CASE_BEFORE_MS) break;
          const before = spentNow;
          turnCalls = [];
          turnAsked = [];
          lastSent = undefined;
          const r = await runCase(order[state.c], tracked);
          const reply = String(r.reply ?? '');
          const cost = spentNow - before;
          state.spent += cost;
          state.taskSpent[state.t] += cost;
          state.compact[state.t].push({ id: r.id, outcome: r.outcome, words: reply.split(/\s+/).filter(Boolean).length, grade: reply ? gradeLevel(reply) : 0, neurons: Math.round(cost), calls: turnCalls, asked: turnAsked, ...(r.outcome === 'error' ? { why: errorReason(lastSent) } : {}) });
          // The complete run, kept privately: the case id, its outcome and checks, and the coach's replies. Never the prompt (it holds the private notes) and never any visitor text: the
          // cases are invented. One small key per case, so a run cut off by the time limit loses at most the case in hand.
          await store.set(`canary/runs/${day}/${state.t}-${r.id}`, JSON.stringify({ t: state.t, task: task.name, id: r.id, category: r.category, outcome: r.outcome, how: r.how, failures: r.failures, reply: r.reply ?? null, neurons: Math.round(cost) }));
          state.c++;
          // Three errors in a row: the allowance has run out or Workers AI is down. Stop at once instead of spending the rest of the night's requests on errors.
          // A candidate model with no access (a 403) skips only its own task; the night goes on with the baseline (src/lib/canaryNight.ts onErrorStreak).
          const streak = onErrorStreak(task, state.compact[state.t].map((x) => x.outcome), state.errorEpisodes ?? 0);
          if (streak === 'pause') {
            // Most likely a brief Workers AI error: wait a few minutes, then play those three cases again.
            const setAside = state.compact[state.t].splice(-3);
            state.replayedErrors = countReasons(setAside.map((x) => x.why ?? 'unrecorded'), state.replayedErrors);
            state.c -= 3;
            state.errorEpisodes = (state.errorEpisodes ?? 0) + 1;
            state.pausedUntil = Date.now() + ERROR_PAUSE_MINUTES * 60_000;
            paused = true;
            break;
          }
          if (streak === 'end-night') { state.stopped = 'three errors in a row (probably the daily allowance, or an outage)'; finished = true; endedBy = 'error-streak'; break; }
          if (streak === 'skip-task') { state.candidateSkipped = `${task.model ?? task.name}: three errors in a row (probably no access)`; break; }
          const saving = JSON.stringify(state);
          await store.set(stateKey, saving); // after every case, so a run cut off by the time limit loses at most the case in hand
          kept = saving;
          accounted = spentNow;
        }
        if (paused) break;
        if (finished || Date.now() - started >= START_NEW_CASE_BEFORE_MS) break;
        // A task done. If every conversation failed, the candidate model (no access yet, say) is skipped; otherwise it is quota or an outage, so the night ends.
        const cs = state.compact[state.t];
        if (cs.length && cs.every((x) => x.outcome === 'error') && task.name !== 'model') { finished = true; endedBy = 'task-all-errors'; break; }
        state.t++;
        state.c = 0;
      }
    } catch (e) {
      // The case in hand is lost, but what it spent is spent: add it to the last saved state, so the night's allowance and ledger count it.
      // (A run the host stops at its time limit reaches no code here and is still uncounted.)
      const lost = spentNow - accounted;
      if (lost > 0) {
        const saved = JSON.parse(kept) as NightState;
        saved.spent += lost;
        saved.taskSpent[state.t] += lost;
        try {
          await store.set(stateKey, JSON.stringify(saved));
        } catch {
          console.error('canary: what a failed run spent could not be saved');
        }
      }
      throw e;
    } finally {
      globalThis.fetch = realFetch;
      __trace.on(false);
      __trace.take();
      if (defaultModel) process.env.COACH_MODEL = defaultModel;
      else delete process.env.COACH_MODEL;
    }

    if (state.t >= state.tasks.length) { finished = true; endedBy = 'complete'; }
    if (finished) {
      stage = 'write-up';
      const reports: TaskReport[] = state.tasks.map((t, i) => report(t, state!.compact[i], state!.taskSpent[i])).filter((r) => r.conversations > 0);
      const caseTally = JSON.parse((await store.get('canary/cases', { type: 'text' })) ?? '{}') as Record<string, [number, number]>;
      state.tasks.forEach((t, i) => {
        if (t.name !== 'baseline') return;
        for (const x of state!.compact[i]) {
          if (x.outcome === 'error') continue;
          const e = (caseTally[x.id] ??= [0, 0]);
          e[0]++;
          if (x.outcome !== 'pass') e[1]++;
        }
      });
      // The last seven nights that ran: a skipped night's digest measured nothing and does not count among them.
      const earlier = (await store.list({ prefix: 'canary/digest-' })).blobs.map((b) => b.key).filter((k) => k < `canary/digest-${day}`).sort().reverse();
      const past: TaskReport[] = [];
      let nights = 0;
      for (const k of earlier) {
        if (nights >= 7) break;
        const d = JSON.parse((await store.get(k, { type: 'text' })) ?? '{}');
        if (d.skipped) continue;
        nights++;
        past.push(...((d.tasks ?? []) as TaskReport[]).filter((x) => x.name === 'baseline'));
      }
      const flags = driftFlags(reports.filter((x) => x.name === 'baseline'), past, caseTally);
      // The whole night's two cost signals (send-backs, Neurons per case), over every task played; each task's line carries its own under `cost`.
      const nightCost = (({ sendBacks, sendBackRate, sendBacksByNote, neuronsPerCaseMedian, neuronsPerCaseMean, modelCalls, turns }) => ({ sendBacks, sendBackRate, sendBacksByNote, neuronsPerCaseMedian, neuronsPerCaseMean, modelCalls, turns }))(costSummary(state.compact.flat()));
      // Free and paid, only on a night with a paid cap or paid spend (a night inside the free allowance reads as before).
      const split = paidSummary(state.paidCap ?? 0, state.usedBefore ?? 0, state.spent);
      const paid = state.paidCap || split.paidNeurons ? split : {};
      // Why cases errored: those still counted in the tasks, and (in replayedErrors) those a pause set aside.
      const errored = state.compact.flat().filter((x) => x.outcome === 'error').map((x) => x.why ?? 'unrecorded');
      const reasons = { endedBy, ...(errored.length ? { errorReasons: countReasons(errored) } : {}), ...(state.replayedErrors ? { replayedErrors: state.replayedErrors } : {}), ...(await runFailures()) };
      const digest = { day, model: defaultModel || WORKERS_AI_DEFAULT_MODEL, tasks: reports, spentNeurons: Math.round(state.spent), ...paid, ...nightCost, flags, ...(state.candidateSkipped ? { candidateSkipped: state.candidateSkipped } : {}), ...(state.errorEpisodes ? { errorEpisodes: state.errorEpisodes } : {}), ...(state.stopped ? { stopped: state.stopped } : {}), ...reasons, reviewed: false };
      // What the full run was made with, so a later reader can tell one night's replies from another's.
      await store.set(`canary/runs/${day}/meta`, JSON.stringify({ day, model: digest.model, provider: 'workers-ai', build: BUILD_INFO.commit, tasks: state.tasks.map((t, i) => ({ ...t, instructionsFingerprint: state.fingerprints?.[i] ?? null, neurons: Math.round(state.taskSpent[i]) })), spentNeurons: digest.spentNeurons, note: 'Invented cases only. Replies can echo the private notes: read before sharing anything.' }));
      await store.set(`canary/digest-${day}`, JSON.stringify(digest));
      await store.set('canary/cases', JSON.stringify(caseTally));
      ledger[day] = (ledger[day] ?? 0) + Math.round(state.spent);
      await store.set('canary/ledger', JSON.stringify(ledger));
      if (split.paidNeurons) {
        // The paid part, kept apart (the total above stays the sum of both, so the free-allowance arithmetic is unchanged).
        const paidLedger = JSON.parse((await store.get('canary/ledger-paid', { type: 'text' })) ?? '{}') as Record<string, number>;
        paidLedger[day] = (paidLedger[day] ?? 0) + split.paidNeurons;
        await store.set('canary/ledger-paid', JSON.stringify(paidLedger));
      }
      state.done = true;
      console.log(`canary: done; ${reports.map((r) => `${r.name} ${r.pass}/${r.conversations}`).join(', ')}; ${Math.round(state.spent)} Neurons; flags ${flags.length}`);
    }
    await store.set(stateKey, JSON.stringify(state));
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(`canary: failed ${e instanceof Error ? e.name : 'error'}`);
    try {
      const counts = JSON.parse((await store.get(failuresKey, { type: 'text' })) ?? '{}') as Record<string, number>;
      await store.set(failuresKey, JSON.stringify(countReasons([runFailureReason(stage, e)], counts)));
    } catch { /* the store may be what failed; the log line above stands */ }
    return new Response(null, { status: 500 });
  }
};

// Literal values on purpose: Netlify reads this block by static analysis. Every minute from 23:00 to 23:59 UTC, the hour before Workers AI's allowance resets.
export const config = {
  schedule: '* 23 * * *',
};
