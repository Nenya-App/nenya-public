// Measures how Stretch notices patterns on the site (owner's choice of 2026-12-08: the coach's own model picks one of all 130 informal fallacies, or none), on the owner's
// private file of invented messages. The same instruction the site sends (confirmInstruction in src/lib/stretchStance.ts), one message at a time. Invented text only.
//   node scripts/eval-stretch-notice.mts "<private examples.json>" --local <model id>      a model served by LM Studio on this computer (nothing leaves it)
//   node scripts/eval-stretch-notice.mts "<private examples.json>" --venice <model id>     Venice, with your own VENICE_API_KEY in the environment (spends credit)
// Options: --all (all eight messages per pattern, not only the two held out), --patterns N (only the first N patterns, for a cheap first look).
// The examples file is the one scripts/eval-stretch-detect.mts reads. Prints counts only: for messages written to show a pattern, how often the model named that one,
// another one, or none; for everyday messages, how often it named any (each of those would be a card offered for nothing); and the tokens reported.
import { readFileSync } from 'node:fs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { ALL_FALLACY_IDS, confirmInstruction, parseConfirm } from '../src/lib/stretchStance.ts';

const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.json'));
const flag = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const local = flag('--local');
const venice = flag('--venice');
const limit = Number(flag('--patterns')) || FALLACIES.length;
if (!path || (!local && !venice)) { console.error('usage: eval-stretch-notice.mts <examples.json> --local <model> | --venice <model> [--all] [--patterns N]'); process.exit(1); }
if (venice && !process.env.VENICE_API_KEY) { console.error('set VENICE_API_KEY first (your own key, through a hidden prompt)'); process.exit(1); }
const url = local ? 'http://127.0.0.1:1234/v1/chat/completions' : 'https://api.venice.ai/api/v1/chat/completions';
const model = (local ?? venice)!;
const system = confirmInstruction(ALL_FALLACY_IDS);

let tokensIn = 0, tokensOut = 0;
async function ask(text: string): Promise<string | null> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(venice ? { authorization: `Bearer ${process.env.VENICE_API_KEY}` } : {}) },
    body: JSON.stringify({ model, temperature: 0, max_tokens: 30, messages: [{ role: 'system', content: system }, { role: 'user', content: text }], ...(local ? { reasoning_effort: 'none' } : { venice_parameters: { include_venice_system_prompt: false } }) }),
  });
  if (!res.ok) throw new Error(`the model answered ${res.status}`);
  const j = (await res.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
  tokensIn += j.usage?.prompt_tokens ?? 0;
  tokensOut += j.usage?.completion_tokens ?? 0;
  return parseConfirm(j.choices?.[0]?.message?.content ?? '', ALL_FALLACY_IDS);
}

const raw = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
const negatives = (raw._negatives as string[] | undefined) ?? [];
let right = 0, other = 0, none = 0, n = 0, fa = 0;
for (const f of FALLACIES.slice(0, limit)) {
  const msgs = raw[f.id.replace(/^fallacy-/, '')] as string[] | undefined;
  if (!Array.isArray(msgs)) continue;
  for (const m of args.includes('--all') ? msgs : msgs.slice(6, 8)) {
    const got = await ask(m);
    n++;
    if (got === f.id) right++; else if (got) other++; else none++;
  }
  process.stdout.write('.');
}
for (const m of negatives) if (await ask(m)) fa++;
const pct = (a: number, b: number) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;
console.log(`\n${model}, ${Math.min(limit, FALLACIES.length)} patterns`);
console.log(`messages written to show a pattern: named it ${pct(right, n)}, named another ${pct(other, n)}, named none ${pct(none, n)}`);
console.log(`everyday messages given a pattern: ${pct(fa, negatives.length)}`);
console.log(`tokens: ${tokensIn} in, ${tokensOut} out (${Math.round(tokensIn / Math.max(1, n + negatives.length))} in per message)`);
