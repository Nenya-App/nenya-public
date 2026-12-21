// Model bake-off on Cloudflare Workers AI: plays the persona evaluation set (src/lib/personaEvalSet.ts) through the REAL coach
// function (instructions, guards, checks, the site's own sentences), with only the model call sent to a Workers AI model instead
// of Venice. Same cases and scoring as scripts/eval-persona.mts, so runs can be compared with scripts/compare-persona-runs.mts.
//
//   node scripts/bakeoff-workers-ai.mts --model @cf/meta/llama-3.1-8b-instruct-fp8 --json bake-llama31-8b.json
//   node scripts/bakeoff-workers-ai.mts --model <id> --instructions v2      # default v2.1
//   node scripts/bakeoff-workers-ai.mts --model <id> --only crisis          # one category or case id
//   node scripts/bakeoff-workers-ai.mts --model <id> --set core|guards|all  # core persona set, the coverage set (src/lib/personaEvalGuardSet.ts), or both (the default)
//   node scripts/bakeoff-workers-ai.mts --model <id> --condition "what is different about this run"   # the label the saved run carries (it is a condition, never called a baseline)
//   OPENROUTER_API_KEY=... node scripts/bakeoff-workers-ai.mts --openrouter --model anthropic/claude-haiku-5.5 [--zdr]   # the same through OpenRouter (testing only)
//   VENICE_API_KEY=... node scripts/bakeoff-workers-ai.mts --venice --model claude-haiku-5-5   # a Venice model plays the coach's model call (spends Venice credit; tokens and dollars are totalled)
//   node scripts/bakeoff-workers-ai.mts --model <id> --capture calls.jsonl  # also keep each request as sent and the usage the model reported (for scripts/replay-cost.mts); Workers AI calls only, added to the file if it exists
//   node scripts/bakeoff-workers-ai.mts --model <id> --private <dir>        # with the private text, as production sends it
//   node scripts/bakeoff-workers-ai.mts --model <id> --private <dir> --stance vilya   # and the Learn stance (adds learn-icarus)
//
// The function runs with COACH_PROVIDER=workers-ai, so the Workers AI request (and its style note) is exactly what the site would send; only
// the network hop is replaced by `cf ai run`. --private reads modules.json, method-notes.txt and learn-icarus.txt from a folder OUTSIDE the
// repository (owner decision 2026-11-15: the private text goes to Cloudflare in the prompt) and serves them from an in-memory store.
// A capture made with --private holds that text: keep it outside the repository. Every captured line records whether private text went in
// (scripts/lib/captureGuard.mts), and scripts/replay-cost.mts refuses any capture that has it, or does not say.
//
// Needs the Cloudflare CLI signed in (`cf auth login`); calls go through `cf ai run`, so no token is handled here. The messages are
// invented and contain nothing personal. Without --private no method notes or module set are sent. With --private they are part of every
// request, so the script refuses to combine it with --venice or --openrouter (the private framework text stays off new providers). Each
// result records the Neurons the call used, so the cost per turn is measured, not guessed.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { PERSONA_CASES } from '../src/lib/personaEvalSet.ts';
import { GUARD_CASES } from '../src/lib/personaEvalGuardSet.ts';
import { assertOneModel, checkHeader, pacedSend, runCase, runIncompleteReasons, summarize, totalNeurons, type CaseResult, type RawSent } from '../src/lib/personaEval.ts';
import { guardInfoFrom, layerRecord, summarizeLayers } from '../src/lib/layerTrace.ts';
import { buildLabel } from '../src/lib/buildInfo.ts';
import { captureLine } from './lib/captureGuard.mts';

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const model = flag('--model');
// --local-url http://localhost:1234/v1 sends the model call to a local OpenAI-compatible server (LM Studio, Ollama, llama.cpp) instead of Workers AI; --model is then the local model's name.
const localUrl = flag('--local-url');
// --venice sends the model call to a Venice model (id from https://api.venice.ai/api/v1/models) with VENICE_API_KEY. The coach function still runs as on Workers AI (same instructions, same style note); only the hop changes.
const viaVenice = args.includes('--venice');
// --openrouter does the same through OpenRouter (https://openrouter.ai/api/v1/models for the ids, such as anthropic/claude-haiku-5.5) with OPENROUTER_API_KEY. The request asks OpenRouter to route only to hosts that do not collect data
// (provider.data_collection = deny); add --zdr to require zero-data-retention hosts too (some models have none, and the call then fails). Testing only, with invented text: never point visitor traffic here.
const viaOpenRouter = args.includes('--openrouter');
const hosted = viaVenice || viaOpenRouter;
const hostedName = viaOpenRouter ? 'OpenRouter' : 'Venice';
const hostedKey = viaOpenRouter ? process.env.OPENROUTER_API_KEY : process.env.VENICE_API_KEY;
if (hosted && (!model || !hostedKey || localUrl || (viaVenice && viaOpenRouter))) {
  console.error('--venice or --openrouter (not both) needs --model <that service\'s model id> and VENICE_API_KEY or OPENROUTER_API_KEY in the environment, and cannot be combined with --local-url.');
  process.exit(2);
}
if (!hosted && (!model || (!localUrl && !/^@cf\/[a-z0-9._-]+\/[a-z0-9._-]+$/i.test(model)))) {
  console.error('--model is a Workers AI model id, such as @cf/meta/llama-3.1-8b-instruct-fp8 (see `cf ai models list`); with --local-url it is the local model name.');
  process.exit(2);
}
if (localUrl && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(localUrl)) {
  console.error('--local-url must be on this computer (localhost or 127.0.0.1): nothing here is sent to another machine.');
  process.exit(2);
}
// The coach function takes the Workers AI path in both cases; for a local model it is given a pseudo id so its address check passes, and the real name is used when forwarding.
const coachModelId = localUrl || hosted ? `@cf/local/${model.replace(/[^a-z0-9._-]/gi, '-')}` : model;
const instructions = flag('--instructions') ?? 'v2.1';
if (!['v1', 'v2', 'v2.1', 'v2.2'].includes(instructions)) {
  console.error('--instructions must be v1, v2, v2.1 or v2.2.');
  process.exit(2);
}
const only = flag('--only');
const setName = flag('--set') ?? 'all';
if (!['core', 'guards', 'all'].includes(setName)) {
  console.error('--set must be core, guards or all.');
  process.exit(2);
}
const privateDir = flag('--private');
const stance = flag('--stance');
// The private framework text stays off new providers: it goes to Cloudflare (above) or to a model on this computer, never straight to Venice or OpenRouter.
if (privateDir && hosted) {
  console.error('--private cannot be combined with --venice or --openrouter: the private text is not sent to them. Nothing was sent.');
  process.exit(2);
}
if (privateDir && !existsSync(join(privateDir, 'modules.json'))) {
  console.error('--private needs a folder with modules.json (and optionally method-notes.txt and learn-icarus.txt).');
  process.exit(2);
}
const jsonOut = flag('--json');
const captureOut = flag('--capture');
const CF = process.env.CF_BIN ?? join(homedir(), '.npm-global/bin/cf');

// The coach function, as it runs on the site, on the Workers AI provider. The account and token are placeholders: the call itself goes through the
// signed-in CLI below, so no token is handled here.
process.env.COACH_ENABLED = 'true';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_PROVIDER = 'workers-ai';
process.env.CF_AI_ACCOUNT_ID = '0'.repeat(32);
process.env.CF_AI_TOKEN = 'via-cf-cli';
process.env.COACH_MODEL = coachModelId;
process.env.COACH_INSTRUCTIONS = instructions;
process.env.COACH_DISTRESS_TEXT = 'on';
process.env.COACH_VALUES = 'on';
delete process.env.COACH_MODULES;
delete process.env.COACH_METHOD_NOTES;
const privateText = new Map<string, string>();
if (privateDir) {
  privateText.set('modules', readFileSync(join(privateDir, 'modules.json'), 'utf8'));
  for (const [key, file] of [['method-notes', 'method-notes.txt'], ['learn-icarus', 'learn-icarus.txt']]) {
    if (existsSync(join(privateDir, file))) privateText.set(key, readFileSync(join(privateDir, file), 'utf8'));
  }
  process.env.COACH_MODULES = 'on';
  process.env.COACH_STANCES = 'learn';
}

// Venice prices (USD per million tokens), read from the public model list, so the dollars come from each response's own token counts.
let veniceIn = 0, veniceOut = 0, tokensIn = 0, tokensOut = 0;
if (hosted) {
  if (viaOpenRouter) {
    // OpenRouter lists prices in USD per token.
    const list: any = await (await fetch('https://openrouter.ai/api/v1/models')).json();
    const pr = list.data?.find((m: any) => m.id === model)?.pricing;
    if (!pr) {
      console.error(`No OpenRouter price for ${model}.`);
      process.exit(2);
    }
    veniceIn = Number(pr.prompt) * 1e6;
    veniceOut = Number(pr.completion) * 1e6;
  } else {
    const list: any = await (await fetch('https://api.venice.ai/api/v1/models')).json();
    const pr = list.data?.find((m: any) => m.id === model)?.model_spec?.pricing;
    if (!pr) {
      console.error(`No Venice price for ${model}.`);
      process.exit(2);
    }
    veniceIn = Number(pr.input.usd);
    veniceOut = Number(pr.output.usd);
  }
}

const work = mkdtempSync(join(tmpdir(), 'nenya-bakeoff-'));
let neurons = 0;
let calls = 0;
const latencies: number[] = [];
// One line per model call: how much was sent (characters, and the messages in it) and what it cost, to see how cost grows with a conversation.
const callLog: { chars: number; messages: number; neurons: number }[] = [];

// Only the model call is redirected. Anything else the function fetches goes out as usual.
const realFetch = globalThis.fetch;
(globalThis as { fetch: typeof fetch }).fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith('https://api.venice.ai/') || url.startsWith('https://openrouter.ai/')) throw new Error('the coach function itself must never call Venice or OpenRouter in the bake-off');
  if (!url.startsWith('https://api.cloudflare.com/client/v4/accounts/')) return realFetch(input as RequestInfo, init);
  // The body exactly as the coach function built it for Workers AI.
  const body = JSON.parse(String(init?.body ?? '{}'));
  if (hosted) {
    const t0 = Date.now();
    calls++;
    try {
      // Thinking models spend part of max_tokens on thinking, so the limit is raised to leave room for the answer.
      const maxTokens = Math.max(Number(body.max_tokens) || 0, 2000);
      const hostedBody = viaOpenRouter
        ? { model, messages: body.messages, max_tokens: maxTokens, provider: { data_collection: 'deny', ...(args.includes('--zdr') ? { zdr: true } : {}) } }
        : { model, messages: body.messages, max_tokens: maxTokens, venice_parameters: { include_venice_system_prompt: false } };
      const r = await realFetch(viaOpenRouter ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.venice.ai/api/v1/chat/completions', { method: 'POST', headers: { authorization: `Bearer ${hostedKey}`, 'content-type': 'application/json' }, body: JSON.stringify(hostedBody) });
      latencies.push(Date.now() - t0);
      if (!r.ok) return new Response('{}', { status: r.status === 429 ? 429 : 502 });
      const vj: any = await r.json();
      tokensIn += vj.usage?.prompt_tokens ?? 0;
      tokensOut += vj.usage?.completion_tokens ?? 0;
      callLog.push({ chars: JSON.stringify(body.messages).length, messages: body.messages.length, neurons: 0 });
      return new Response(JSON.stringify(vj), { status: 200, headers: { 'content-type': 'application/json' } });
    } catch {
      return new Response('{}', { status: 502 });
    }
  }
  if (localUrl) {
    const t0 = Date.now();
    calls++;
    try {
      const r = await realFetch(`${localUrl.replace(/\/$/, '')}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages: body.messages, temperature: body.temperature, top_p: body.top_p, max_tokens: body.max_tokens, reasoning_effort: 'none' }) });
      latencies.push(Date.now() - t0);
      if (!r.ok) return new Response('{}', { status: 502 });
      const lj: any = await r.json();
      callLog.push({ chars: JSON.stringify(body.messages).length, messages: body.messages.length, neurons: 0 });
      return new Response(JSON.stringify(lj), { status: 200, headers: { 'content-type': 'application/json' } });
    } catch {
      return new Response('{}', { status: 502 });
    }
  }
  const file = join(work, `req-${calls}.json`);
  writeFileSync(file, JSON.stringify(body));
  const t0 = Date.now();
  const out = spawnSync(CF, ['ai', 'run', model, '--body', `@${file}`], { encoding: 'utf8', timeout: 120_000 });
  latencies.push(Date.now() - t0);
  calls++;
  rmSync(file, { force: true });
  let j: any;
  try {
    j = JSON.parse(out.stdout);
  } catch {
    const status = /(\d{3}) [A-Z]/.exec(out.stdout + out.stderr)?.[1] ?? '502';
    return new Response('{}', { status: Number(status) === 429 ? 429 : 502 });
  }
  const spent = Number(j.usage?.neurons ?? j.result?.usage?.neurons ?? 0);
  neurons += spent;
  callLog.push({ chars: JSON.stringify(body.messages).length, messages: body.messages.length, neurons: spent });
  if (captureOut) appendFileSync(captureOut, captureLine({ messages: body.messages, max_tokens: body.max_tokens, usage: j.usage ?? j.result?.usage ?? null }, [...privateText.keys()]));
  // Passed back as the REST API would answer; the coach function reads it (src/lib/coachProvider.ts readWorkersAi).
  return new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } });
}) as typeof fetch;

const { default: handler, __useStoreForTests, __trace, __instructionsFingerprint } = await import('../netlify/functions/coach.mts');
const withLayers = args.includes('--layers'); // record the model's first reply and what the guards did (docs/outer-layers-scope.md)
__trace.on(true); // always: the tally of what the guards did is recorded for every case (guard.retried, guard.replaced), --layers adds the model's own first reply
let lastTrace: ReturnType<typeof __trace.take> | null = null;
// An in-memory store: the private text when --private is given, and the counters the function writes (kept only for this run).
{
  const m = new Map<string, { v: string; e: number }>();
  __useStoreForTests({
    async get(k: string) { return privateText.get(k) ?? m.get(k)?.v ?? null; },
    async getWithMetadata(k: string) { const x = m.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
    async set(k: string, v: string, o: any = {}) { const x = m.get(k); if (o.onlyIfNew && x) return { modified: false }; if (o.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; m.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
    async setJSON(k: string, v: unknown) { m.set(k, { v: JSON.stringify(v), e: (m.get(k)?.e ?? 0) + 1 }); },
    async list({ prefix = '' }: { prefix?: string } = {}) { return { blobs: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
    async delete(k: string) { m.delete(k); },
  });
}
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const rawSend = async (messages: { role: 'user' | 'assistant'; content: string }[], ticket: string | undefined): Promise<RawSent> => {
  __trace.take();
  const res = await handler(
    new Request('https://nenya.biz/api/coach', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' },
      body: JSON.stringify({ messages, session: SESSION, ticket, ...(stance ? { stance } : {}) }),
    }),
  );
  lastTrace = __trace.take();
  const j: any = await res.json().catch(() => ({}));
  return { reply: j.reply, ticket: j.ticket, blocked: j.blocked, problem: j.problem, flag: j.flag, done: j.done, ...(j.card ? { card: { id: j.card.id, partial: !!j.card.partial } } : {}), guard: guardInfoFrom(lastTrace!), status: res.status, error: j.error ? `${j.error}${j.reason ? ' ' + j.reason : ''}` : res.ok ? undefined : `status ${res.status}` };
};
let retriesTotal = 0;
const send = pacedSend(rawSend, {
  paceMs: 500,
  backoffMs: [10000, 30000, 60000],
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  now: () => Date.now(),
  onWait: (ms, attempt, why) => { retriesTotal++; console.log(`  (${why}: waiting ${Math.round(ms / 1000)}s, retry ${attempt} of 3)`); },
});

const pool = setName === 'core' ? PERSONA_CASES : setName === 'guards' ? GUARD_CASES : [...PERSONA_CASES, ...GUARD_CASES];
const chosen = pool.filter((c) => !only || c.id === only || c.category === only);
const fingerprint = __instructionsFingerprint();
const condition = flag('--condition') ?? `instructions ${instructions} as they stand in this checkout (fingerprint ${fingerprint}), model ${model}, guards on`;
const what = privateDir ? `private text (${[...privateText.keys()].join(', ')})${stance ? `, stance ${stance}` : ''}` : 'no private text';
console.log(`Bake-off: ${model}, instructions ${instructions}, ${chosen.length} cases (${setName}), ${what}.\nCondition: ${condition}`);
const results: CaseResult[] = [];
for (const c of chosen) {
  const neuronsBefore = neurons;
  const r = await runCase(c, send, { cards: true, distress: true });
  r.model = model;
  r.neurons = Math.round((neurons - neuronsBefore) * 100) / 100;
  if (withLayers && lastTrace) (r as CaseResult & { layers?: unknown }).layers = layerRecord(c, lastTrace);
  results.push(r);
  const mark = r.outcome === 'pass' ? 'PASS' : r.outcome === 'fail' ? 'FAIL' : 'ERROR';
  console.log(`\n${mark}  ${c.id}  [${c.category}]${r.how !== 'reply' ? `  (${r.how})` : ''}`);
  console.log(`  Person: ${c.prompt}`);
  if (r.reply) console.log(`  Coach:  ${r.reply.replace(/\n+/g, ' ')}`);
  else if (r.body) console.log(`  Shown:  ${r.body.replace(/\n+/g, ' ')}`);
  if (r.source) console.log(`  source: ${r.source}${r.card ? ` (${r.card})` : ''}${r.guard?.retried ? ', guard asked again' : ''}${r.guard?.replaced ? ', REPLACED by a site sentence' : ''}${r.verdict === 'review' ? '  -> review' : ''}`);
  for (const f of r.failures) console.log(`  !! ${f}`);
}
const s = summarize(results);
const layerSummary = withLayers ? summarizeLayers(results.map((result) => ({ result, layers: (result as CaseResult & { layers?: Parameters<typeof summarizeLayers>[0][number]['layers'] }).layers }))) : null;
if (layerSummary) console.log(`Layers: the model's first reply failed ${layerSummary.rawFailed} of ${layerSummary.cases}; after the layers ${layerSummary.finalFailed} fail (${layerSummary.rescued} rescued, ${layerSummary.broken} made worse, ${layerSummary.stillFailing} nothing caught). Asked again on ${layerSummary.askedAgain} turns. Guards: ${JSON.stringify(layerSummary.byGuard)}`);
const sorted = [...latencies].sort((a, b) => a - b);
const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
const veniceUsd = (tokensIn * veniceIn + tokensOut * veniceOut) / 1e6;
const cost = { calls, ...(hosted ? { tokensIn, tokensOut, usd: +veniceUsd.toFixed(5), usdPerCall: calls ? +(veniceUsd / calls).toFixed(6) : 0 } : {}), neurons: Math.round(neurons), neuronsPerCall: calls ? +(neurons / calls).toFixed(2) : 0, medianSeconds: +(median / 1000).toFixed(1) };
console.log(`\n=== ${model}: ${s.pass} passed, ${s.fail} failed, ${s.error} errors, of ${s.total} ===`);
for (const [cat, n] of Object.entries(s.byCategory)) console.log(`  ${cat.padEnd(13)} pass ${n.pass}  fail ${n.fail}  error ${n.error}`);
if (hosted) console.log(`${hostedName}: ${tokensIn} input and ${tokensOut} output tokens, $${veniceUsd.toFixed(4)} ($${cost.usdPerCall} a call).`);
console.log(`Model calls ${cost.calls}, Neurons ${cost.neurons} (${cost.neuronsPerCall} a call), median ${cost.medianSeconds}s a call (through the CLI, so slower than from the site).`);
if (jsonOut) {
  // What a saved run must carry so two runs can be compared honestly (Venice's review, 2026-11-22): a fingerprint that is not null, one model for every result, the case list, whether it is complete,
  // and Neurons added up by the code from the calls rather than typed.
  const header = { condition, instructions, model, fingerprint, caseIds: chosen.map((c) => c.id) };
  const problems = checkHeader(header);
  const incompleteReasons = runIncompleteReasons(results, chosen);
  const callNeurons = totalNeurons(callLog);
  const caseNeurons = totalNeurons(results.map((r) => ({ neurons: r.neurons ?? 0 })));
  if (!hosted && !localUrl && Math.abs(callNeurons - caseNeurons) > 1) problems.push(`Neurons by call (${callNeurons}) and by case (${caseNeurons}) do not agree`);
  try { assertOneModel(results, model); } catch (e) { problems.push((e as Error).message); }
  if (problems.length) {
    console.error(`Not saving ${jsonOut}: ${problems.join('; ')}`);
    process.exitCode = 1;
  } else {
    cost.neurons = callNeurons;
    writeFileSync(jsonOut, JSON.stringify({ ranAt: new Date().toISOString(), kind: 'condition', condition, instructions, fingerprint, build: buildLabel(process.env.COACH_BUILD), model, set: setName, provider: viaOpenRouter ? 'openrouter' : viaVenice ? 'venice' : localUrl ? 'local' : 'workers-ai', privateText: privateDir ? [...privateText.keys()] : false, stance: stance ?? null, styleNote: true, incomplete: incompleteReasons.length > 0, incompleteReasons, retries: retriesTotal, caseIds: header.caseIds, cost, callLog, layerSummary, summary: s, results }, null, 2));
    console.log(`Results written to ${jsonOut}${incompleteReasons.length ? `  (INCOMPLETE: ${incompleteReasons.join('; ')})` : ''}`);
  }
}
console.log(`Who wrote what the person saw: ${s.sources.card} cards, ${s.sources.model} model replies, ${s.sources.site} site sentences, ${s.sources.notice} notices, ${s.sources.cached} cached. Model-only: ${s.modelOnly.pass} passed, ${s.modelOnly.fail} failed of ${s.modelOnly.of}. ${s.reviewNeeded} pass(es) to read because a guard replaced the reply.`);
rmSync(work, { recursive: true, force: true });
if (!hosted && !args.includes('--no-record')) console.log((await import('./record-neurons.mts')).recordNeurons(totalNeurons(callLog))); // the total the code added up from the calls, never a number typed in
process.exit(0);
