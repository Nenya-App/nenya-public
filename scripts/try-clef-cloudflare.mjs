// Clef-flash on Cloudflare Workers AI, on the private file of INVENTED messages. Run with: bash scripts/try-clef-cloudflare.sh "<examples.json>" [--sample N | --full]
// By default a sample: 10 patterns spread through the list and 20 everyday messages, against all 130 patterns. Prints counts only. The token is read from the environment and never printed.
import { patternMessages, patternQuestions, patternReport, rankedPicks } from './pattern-questions.mjs';

const NEURONS_PER_MILLION = 3455; // Cloudflare's price list, read 2026-12-16; 10,000 Neurons a day are free and shared with the live coach
const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.json'));
const sample = args.includes('--full') ? 0 : Number(args[args.indexOf('--sample') + 1]) || 10;
const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT } = process.env;
if (!TOKEN || !ACCOUNT || !path) { console.log('Use: bash scripts/try-clef-cloudflare.sh "<examples.json>" [--sample N | --full]'); process.exit(2); }

const questions = patternQuestions();
const { patterns, shown, everyday: negatives } = patternMessages(path, { sample });
let tokens = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(state) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/@cf/cloudflare/clef-flash`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'clef-flash', state, questions }), signal: AbortSignal.timeout(120_000) });
    const text = await res.text();
    // The daily allowance being used up will not clear by retrying.
    if ((res.status === 429 || res.status === 503) && attempt < 6 && !/neuron|daily/i.test(text)) { await sleep(5000 * attempt); continue; }
    if (!res.ok) throw new Error(`Cloudflare answered ${res.status}: ${text.slice(0, 300)}`);
    const j = JSON.parse(text);
    const body = j.result ?? j; // the REST API usually wraps the model's reply in "result"
    if (!body.answers) throw new Error(`No answers in Cloudflare's reply: ${text.slice(0, 300)}`);
    tokens += body.usage?.input_tokens ?? body.usage?.prompt_tokens ?? 0;
    return rankedPicks(body.answers);
  }
}

console.log(`${shown.length} messages showing a pattern, ${negatives.length} everyday ones.`);
const everyday = [];
let done = 0;
const tick = () => { if (++done % 10 === 0) console.log(`  ${done} done`); };
try {
  for (const s of shown) { s.got = await ask(s.m); tick(); }
  for (const m of negatives) { everyday.push(await ask(m)); tick(); }
} catch (error) {
  console.log(`Stopped after ${done} messages. ${error.message}`);
  process.exit(1);
}
console.log(`\n@cf/cloudflare/clef-flash, ${patterns} patterns asked about, against all of the list`);
console.log(patternReport(shown, everyday).join('\n'));
console.log(tokens ? `\ntokens in: ${tokens}, about ${Math.round((tokens * NEURONS_PER_MILLION) / 1e6)} Neurons.` : '\nCloudflare reported no token count; see Workers AI in the dashboard for Neurons used.');
