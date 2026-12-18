// How well GreenPT's `metis` notices thinking patterns, on the private file of INVENTED messages that scripts/eval-stretch-notice.mts also reads.
// Run with: bash scripts/try-greenpt-patterns.sh "<examples.json>" [--all] [--patterns N] [--sample N]
// Sends the two held-out messages per pattern (all eight with --all) and every everyday message. Prints counts only. The key is read from the environment and never printed.
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { patternMessages, patternQuestions, patternReport, rankedPicks } from './pattern-questions.mjs';

const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.json'));
const limit = Number(args[args.indexOf('--patterns') + 1]) || FALLACIES.length;
const sample = args.includes('--sample') ? Number(args[args.indexOf('--sample') + 1]) || 10 : 0;
const KEY = process.env.GREENPT_API_KEY;
if (!KEY || !path) { console.log('Use: bash scripts/try-greenpt-patterns.sh "<examples.json>" [--all] [--patterns N] [--sample N]'); process.exit(2); }

const questions = patternQuestions();

let tokens = 0, energy = 0, emissions = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** The patterns for one message, strongest first. */
async function ask(state) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://api.eu.greenpt.ai/v1/systemone', { method: 'POST', headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'metis', state, questions }), signal: AbortSignal.timeout(120_000) });
    if ((res.status === 429 || res.status === 503) && attempt < 6) { await sleep(1000 * Math.min(60, Number(res.headers.get('retry-after')) || 5 * attempt)); continue; }
    if (!res.ok) throw new Error(`GreenPT answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const j = await res.json();
    tokens += j.usage?.input_tokens ?? 0;
    energy += j.impact?.energy?.total ?? 0;
    emissions += j.impact?.emissions?.total ?? 0;
    return rankedPicks(j.answers);
  }
}

const { patterns, shown, everyday: negatives } = patternMessages(path, { all: args.includes('--all'), limit, sample });
const everyday = [];
console.log(`${shown.length} messages showing a pattern, ${negatives.length} everyday ones.`);
let done = 0;
const tick = () => { if (++done % 25 === 0) console.log(`  ${done} done`); };
for (const s of shown) { s.got = await ask(s.m); tick(); }
for (const m of negatives) { everyday.push(await ask(m)); tick(); }

console.log(`\nmetis, ${patterns} patterns`);
console.log(patternReport(shown, everyday).join('\n'));
console.log(`\ntokens in: ${tokens}. GreenPT's own estimate: ${(energy / 3_600_000).toFixed(2)} Wh, ${(emissions / 1000).toFixed(0)} mg CO2e`);
