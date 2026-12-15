// How well GreenPT's `metis` notices thinking patterns, on the private file of INVENTED messages that scripts/eval-stretch-notice.mts also reads.
// Run with: bash scripts/try-greenpt-patterns.sh "<examples.json>" [--all] [--patterns N]
// Sends the two held-out messages per pattern (all eight with --all) and every everyday message. Prints counts only. The key is read from the environment and never printed.
import { readFileSync } from 'node:fs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';

const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.json'));
const limit = Number(args[args.indexOf('--patterns') + 1]) || FALLACIES.length;
const KEY = process.env.GREENPT_API_KEY;
if (!KEY || !path) { console.log('Use: bash scripts/try-greenpt-patterns.sh "<examples.json>" [--all] [--patterns N]'); process.exit(2); }

const PER = 25; // metis allows 26 options a question in Europe; one is "none"
const groups = [];
for (let i = 0; i < FALLACIES.length; i += PER) groups.push(FALLACIES.slice(i, i + PER));
const questions = Object.fromEntries(groups.map((g, i) => [`g${i}`, { type: 'choice', instructions: 'Which one of these thinking patterns does the message clearly show? Choose none when unsure.', criteria: { ...Object.fromEntries(g.map((f) => [f.id, `${f.name}. ${f.description}`.slice(0, 300)])), none: 'None of the patterns in this list.' } }]));

let tokens = 0, energy = 0, emissions = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** The patterns for one message, strongest first: each question's pick where it was not "none". */
async function ask(state) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch('https://api.eu.greenpt.ai/v1/systemone', { method: 'POST', headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'metis', state, questions }), signal: AbortSignal.timeout(120_000) });
    if ((res.status === 429 || res.status === 503) && attempt < 6) { await sleep(1000 * Math.min(60, Number(res.headers.get('retry-after')) || 5 * attempt)); continue; }
    if (!res.ok) throw new Error(`GreenPT answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const j = await res.json();
    tokens += j.usage?.input_tokens ?? 0;
    energy += j.impact?.energy?.total ?? 0;
    emissions += j.impact?.emissions?.total ?? 0;
    return Object.values(j.answers).filter((a) => a.choice !== 'none').map((a) => ({ id: a.choice, p: a.probabilities[a.choice] })).sort((a, b) => b.p - a.p);
  }
}

const raw = JSON.parse(readFileSync(path, 'utf8'));
const shown = [], everyday = [];
const chosen = FALLACIES.slice(0, limit).filter((f) => Array.isArray(raw[f.id.replace(/^fallacy-/, '')]));
for (const f of chosen) {
  const msgs = raw[f.id.replace(/^fallacy-/, '')];
  for (const m of args.includes('--all') ? msgs : msgs.slice(6, 8)) shown.push({ want: f.id, m });
}
console.log(`${shown.length} messages showing a pattern, ${(raw._negatives ?? []).length} everyday ones.`);
let done = 0;
const tick = () => { if (++done % 25 === 0) console.log(`  ${done} done`); };
for (const s of shown) { s.got = await ask(s.m); tick(); }
for (const m of raw._negatives ?? []) { everyday.push(await ask(m)); tick(); }

const pct = (a, b) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;
console.log(`\nmetis, ${chosen.length} patterns`);
console.log(`Right pattern first: ${pct(shown.filter((s) => s.got[0]?.id === s.want).length, shown.length)}; in the top three: ${pct(shown.filter((s) => s.got.slice(0, 3).some((x) => x.id === s.want)).length, shown.length)}`);
console.log('\nOnly counting a pick when its score reaches the cut-off:');
console.log('cut-off | showing a pattern: right, another, none | everyday given any');
for (const cut of [0, 0.5, 0.7, 0.8, 0.9, 0.95]) {
  const top = shown.map((s) => ({ want: s.want, got: s.got[0] && s.got[0].p >= cut ? s.got[0].id : null }));
  const right = top.filter((t) => t.got === t.want).length, none = top.filter((t) => !t.got).length;
  console.log(`${cut.toFixed(2)}    | ${pct(right, shown.length)}, ${pct(shown.length - right - none, shown.length)}, ${pct(none, shown.length)} | ${pct(everyday.filter((g) => g[0] && g[0].p >= cut).length, everyday.length)}`);
}
console.log(`\ntokens in: ${tokens}. GreenPT's own estimate: ${(energy / 3_600_000).toFixed(2)} Wh, ${(emissions / 1000).toFixed(0)} mg CO2e`);
