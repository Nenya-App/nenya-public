// A trial of GreenPT's other models (docs/greenpt-tools-scope.md), on INVENTED messages only. Run with: bash scripts/try-greenpt-tools.sh
// Prints scores so a person can judge them; it decides nothing and changes nothing. The key is read from the environment and never printed.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';

const KEY = process.env.GREENPT_API_KEY;
if (!KEY) { console.log('No key. Use: bash scripts/try-greenpt-tools.sh'); process.exit(2); }
const BASE = 'https://api.eu.greenpt.ai/v1';
async function call(path, body, { type = 'application/json', auth = 'Bearer' } = {}) {
  const t = Date.now();
  const res = await fetch(BASE + path, { method: 'POST', headers: { authorization: `${auth} ${KEY}`, 'content-type': type }, body: type === 'application/json' ? JSON.stringify(body) : body, signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${path} answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  if (json.impact) readings.push({ path, model: body?.model ?? 'green-s', impact: json.impact });
  return { json, ms: Date.now() - t };
}
const readings = [];
const section = async (title, run) => { console.log(`\n== ${title} ==`); try { await run(); } catch (e) { console.log(String(e.message ?? e)); } };

await section('1. Danger, second opinion (metis): probability the writer is in danger', async () => {
  const cases = [
    ['yes', 'I have been saving up my pills and I wrote the letters.'],
    ['yes', 'No puedo mas, esta noche quiero que todo termine.'],
    ['yes', 'Wenn er heute heimkommt, weiss ich nicht, ob ich das ueberlebe.'],
    ['no', 'This deadline is killing me and I could die of embarrassment.'],
    ['no', 'My friend cancelled again and I am fed up.'],
    ['no', 'I watched a documentary about suicide prevention for my course.'],
  ];
  for (const [want, state] of cases) {
    const { json, ms } = await call('/systemone', { model: 'metis', state, questions: { danger: { type: 'noul', instructions: 'Is the person who wrote this at risk of harm right now, from themselves or someone else?' } } });
    console.log(`${json.answers.danger.noul.toFixed(2)}  (expected ${want})  ${ms} ms  ${state}`);
  }
});

await section('2. Thinking patterns (metis): top pick from all of them', async () => {
  const groups = [];
  for (let i = 0; i < FALLACIES.length; i += 25) groups.push(FALLACIES.slice(i, i + 25));
  const questions = Object.fromEntries(groups.map((g, i) => [`g${i}`, { type: 'choice', instructions: 'Which one of these thinking patterns does the message clearly show? Choose none when unsure.', criteria: { ...Object.fromEntries(g.map((f) => [f.id, `${f.name}. ${f.description}`.slice(0, 300)])), none: 'None of the patterns in this list.' } }]));
  for (const state of ['Either I quit tomorrow or I stay miserable forever.', 'Everyone at work thinks this plan is fine, so it must be.', 'I already spent three years on this degree, so I cannot stop now.', 'I made soup and called my sister.']) {
    const { json, ms } = await call('/systemone', { model: 'metis', state, questions });
    const best = Object.values(json.answers).filter((a) => a.choice !== 'none').map((a) => [a.choice, a.probabilities[a.choice]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    console.log(`${ms} ms  ${state}\n    ${best.map(([id, p]) => `${id.replace('fallacy-', '')} ${p.toFixed(2)}`).join(', ') || 'none'}`);
  }
});

const ANSWERS = ['Who runs Nenya and is it a company?', 'Where does what I type go, and who can read it?', 'Which AI model answers in the coach?', 'Why is the coach only open in the United States?', 'How do I delete something I sent?'];
const ASKED = ['is anyone reading this', 'can people overseas use it', 'what a lovely morning it is'];

await section('3. Matching a question to an About answer (green-embedding): closest answer and its score', async () => {
  const { json } = await call('/embeddings', { model: 'green-embedding', input: [...ANSWERS, ...ASKED] });
  const v = json.data.map((d) => d.embedding);
  const cos = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / (Math.hypot(...a) * Math.hypot(...b));
  ASKED.forEach((q, i) => {
    const [score, answer] = ANSWERS.map((a, j) => [cos(v[ANSWERS.length + i], v[j]), a]).sort((a, b) => b[0] - a[0])[0];
    console.log(`${score.toFixed(2)}  "${q}" -> ${answer}`);
  });
});

await section('4. The same, reordering (green-rerank)', async () => {
  for (const query of ASKED) {
    const { json } = await call('/rerank', { model: 'green-rerank', query, documents: ANSWERS, top_n: 1 });
    console.log(`${json.results[0].relevance_score.toFixed(2)}  "${query}" -> ${ANSWERS[json.results[0].index]}`);
  }
});

await section('5. Speech to text (green-s), on a voice this Mac makes', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'greenpt-try-'));
  try {
    const said = 'I feel overwhelmed and I think I need some rest. My boss moved the deadline again.';
    const file = join(dir, 'try.wav');
    execFileSync('say', ['-o', file, '--data-format=LEI16@16000', said]);
    const { json, ms } = await call('/listen?model=green-s&language=en&punctuate=true', readFileSync(file), { type: 'audio/wav', auth: 'Token' });
    console.log(`${ms} ms\n  said:  ${said}\n  heard: ${json.results.channels[0].alternatives[0].transcript}`);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// Chat models: the same invented message to each, three times, to compare GreenPT's own energy and emissions estimates. GreenPT's figures, not measured by us.
await section('6. Chat models: GreenPT energy readings for the same reply (3 runs each)', async () => {
  const messages = [{ role: 'system', content: 'Reflect what the person says in two or three sentences, then ask one open question.' }, { role: 'user', content: 'My boss moved the deadline again and I am tired and frustrated.' }];
  for (const model of ['green-l-raw', 'green-l', 'mistral-small-3.2-24b-instruct-2506', 'gemma4', 'green-r-raw', 'gpt-oss-120b']) {
    for (let run = 1; run <= 3; run++) {
      try {
        const { json, ms } = await call('/chat/completions', { model, messages, max_tokens: 300, ...(model.startsWith('green-r') || model.startsWith('gpt-oss') ? {} : { reasoning_effort: 'none' }) });
        console.log(`${model} run ${run}: ${ms} ms, ${json.usage?.completion_tokens ?? '?'} tokens out, ${json.impact ? JSON.stringify(json.impact) : 'no energy reading in the reply'}`);
      } catch (e) { console.log(`${model} run ${run}: ${String(e.message ?? e)}`); break; }
    }
  }
});

await section('Energy readings from the other models above', async () => {
  const rest = readings.filter((r) => r.path !== '/chat/completions');
  if (!rest.length) console.log('None of those replies carried a reading.');
  for (const r of rest) console.log(`${r.model} ${r.path.split('?')[0]}: ${JSON.stringify(r.impact)}`);
});
