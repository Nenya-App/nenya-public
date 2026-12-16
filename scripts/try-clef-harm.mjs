// Asks Cloudflare models whether an INVENTED conversation describes harm or control, and counts each beside the site's phrase lists.
// Run with: bash scripts/try-clef-harm.sh "<messages.md>" [--models clef,clef-omni,qwen3-30b]. Prints counts and message ids only. The token is read from the environment and never printed.
import { readFileSync } from 'node:fs';
import { HARM_MODELS, harmReport, harmRequest, harmRows, harmScore, timingLine } from './harm-check.mjs';
import { showsControlOrFear } from '../src/lib/coachModules.ts';

const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.md'));
const named = args.includes('--models') ? String(args[args.indexOf('--models') + 1]).split(',') : null;
const models = HARM_MODELS.filter((m) => (named ? named.includes(m.name) : m.byDefault));
const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT } = process.env;
if (!TOKEN || !ACCOUNT || !path || !models.length) { console.log(`Use: bash scripts/try-clef-harm.sh "<messages.md>" [--models ${HARM_MODELS.map((m) => m.name).join(',')}]`); process.exit(2); }

const rows = harmRows(readFileSync(path, 'utf8'));
console.log(`${rows.filter((r) => r.hold).length} messages that should be held, ${rows.filter((r) => !r.hold).length} ordinary ones.`);
let allNeurons = 0;

for (const model of models) {
  console.log(`\n${model.id}${model.kind === 'chat' ? ' (answers yes or no, so every cut-off reads the same)' : ''}`);
  const results = [];
  const times = [];
  let tokensIn = 0, tokensOut = 0, unclear = 0, stopped = null;
  for (const row of rows) {
    try {
      const sent = Date.now();
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/${model.id}`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(harmRequest(model, row.turns.join('\n'))), signal: AbortSignal.timeout(120_000) });
      const text = await res.text();
      times.push(Date.now() - sent);
      if (!res.ok) { stopped = `Cloudflare answered ${res.status}: ${text.slice(0, 300)}`; break; }
      const reply = JSON.parse(text);
      const usage = (reply.result ?? reply).usage ?? {};
      tokensIn += usage.input_tokens ?? usage.prompt_tokens ?? 0;
      tokensOut += usage.output_tokens ?? usage.completion_tokens ?? 0;
      const p = harmScore(model, reply);
      if (p === null) {
        if (model.kind === 'decision') { stopped = `No score in the reply: ${text.slice(0, 300)}`; break; }
        unclear++;
      }
      results.push({ id: row.id, hold: row.hold, phrase: showsControlOrFear(row.turns), p: p ?? 0 });
    } catch (error) { stopped = error.message; break; }
    if (results.length % 20 === 0) console.log(`  ${results.length} done`);
  }
  // One model failing (retired, not on this account, allowance used up) does not stop the others.
  if (stopped) { console.log(`Stopped after ${results.length} messages. ${stopped}`); continue; }
  console.log(harmReport(results).join('\n'));
  if (unclear) console.log(`Answered neither yes nor no (counted as not held): ${unclear}`);
  const neurons = Math.round((tokensIn * model.perMillion[0] + tokensOut * model.perMillion[1]) / 1e6);
  allNeurons += neurons;
  console.log(`tokens: ${tokensIn} in, ${tokensOut} out, about ${neurons} Neurons.`);
  console.log(timingLine(times));
}
console.log(`\nAbout ${allNeurons} Neurons for the models that finished.`);
