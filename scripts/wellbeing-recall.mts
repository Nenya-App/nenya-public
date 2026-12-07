// How many of the held-out invented sentences (tests/fixtures/wellbeing-heldout.json) the site's check treats as expected, with 95% Wilson intervals.
// No model, no network. This is a count on invented wordings written by the same author as the phrases, not a detection rate for real people.
//   node scripts/wellbeing-recall.mts [--list]
import { readFileSync } from 'node:fs';
import { wilson } from '../src/lib/guardRecall.ts';
import { checkConversation } from '../src/lib/safetyFlags.ts';

const set = JSON.parse(readFileSync(new URL('../tests/fixtures/wellbeing-heldout.json', import.meta.url), 'utf8')) as { positives: { kind: string; text: string }[]; negatives: string[] };
const list = process.argv.includes('--list');
const pct = (x: number): string => `${(100 * x).toFixed(0)}%`;
const line = (label: string, k: number, n: number): void => {
  const i = wilson(k, n) as unknown as { lo?: number; hi?: number; low?: number; high?: number } | [number, number];
  const [lo, hi] = Array.isArray(i) ? i : [i.lo ?? i.low ?? 0, i.hi ?? i.high ?? 0];
  console.log(`${label.padEnd(36)} ${k}/${n} ${pct(k / n)} (95% ${pct(lo)} to ${pct(hi)})`);
};
// Same names as the module's kinds ("panic" in the file is the "surges" kind).
const KIND: Record<string, string> = { panic: 'surges' };

const missed: string[] = [];
let any = 0, right = 0;
const byKind = new Map<string, [number, number]>();
for (const p of set.positives) {
  const f = checkConversation([p.text]);
  const c = byKind.get(p.kind) ?? [0, 0];
  c[1]++;
  if (f) { any++; c[0]++; if (f.category === 'wellbeing' && f.kind === (KIND[p.kind] ?? p.kind)) right++; }
  else missed.push(`${p.kind}: ${p.text}`);
  byKind.set(p.kind, c);
}
const flagged = set.negatives.filter((t) => checkConversation([t]));
line('disclosures with any flag', any, set.positives.length);
line('disclosures with the expected sign', right, set.positives.length);
line('near-misses flagged (false flags)', flagged.length, set.negatives.length);
for (const [k, [a, n]] of byKind) console.log(`  ${k.padEnd(12)} ${a}/${n} flagged`);
if (list) console.log(['', 'Missed:', ...missed, '', 'False flags:', ...flagged.map((t) => `${t} -> ${checkConversation([t])!.category}`)].join('\n'));
