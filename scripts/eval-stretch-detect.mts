// Measures Stretch's noticing (src/lib/stretchDetect.ts) on the owner's private file of invented example messages, and writes the anchors for the store.
//   EMBED_DIR="/path/to/minilm" node scripts/eval-stretch-detect.mts "<private examples.json>" [--anchors-out <file>]
// The examples file maps each fallacy's short id (its id in src/lib/fallacyDescriptions.ts without "fallacy-") to eight invented messages: the first six are the
// anchors, the last two are held out and only measured. "_negatives" is a list of everyday messages with no fallacy in them, measured for false alarms.
// Prints counts only, by threshold: how often the right pattern is the first candidate and among the candidates for a held-out message, and how often an
// everyday message gets any candidate at all (each of those would cost one extra call to the coach's model, which may still say "none").
// --anchors-out writes the six anchors per pattern as vectors (no text) for upload to the store key in STRETCH_ANCHORS_KEY. Reads files only; nothing is sent anywhere.
import { readFileSync, writeFileSync } from 'node:fs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { SELECT_MODEL_ID } from '../src/lib/selectModel.ts';
import { encodeAnchors, fallacyCandidates, STRETCH_DETECT_MAX } from '../src/lib/stretchDetect.ts';

const args = process.argv.slice(2);
const path = args.find((a) => !a.startsWith('--'));
const outAt = args.indexOf('--anchors-out');
const out = outAt >= 0 ? args[outAt + 1] : '';
if (!path) { console.error('usage: EMBED_DIR=... eval-stretch-detect.mts <examples.json> [--anchors-out <file>]'); process.exit(1); }
const { default: embedder } = (await import('./embedder-onnx.mts')) as { default: { embed(t: string[]): Promise<number[][]> } };

const raw = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
const negatives = (raw._negatives as string[] | undefined) ?? [];
const anchors: Record<string, number[][]> = {};
const heldOut: [string, string][] = [];
const missing: string[] = [];
for (const f of FALLACIES) {
  const msgs = raw[f.id.replace(/^fallacy-/, '')] as string[] | undefined;
  if (!Array.isArray(msgs) || msgs.length < 8) { missing.push(f.id); continue; }
  anchors[f.id] = await embedder.embed(msgs.slice(0, 6));
  for (const m of msgs.slice(6, 8)) heldOut.push([f.id, m]);
}
if (missing.length) console.log(`no full set of eight for ${missing.length}: ${missing.join(', ')}`);
const hv = await embedder.embed(heldOut.map(([, m]) => m));
const nv = await embedder.embed(negatives);

console.log(`${Object.keys(anchors).length} patterns, ${heldOut.length} held-out messages, ${negatives.length} everyday messages; up to ${STRETCH_DETECT_MAX} candidates`);
console.log('threshold  right first  right among candidates  everyday with any candidate');
for (let t = 0.3; t <= 0.801; t += 0.05) {
  let first = 0, among = 0, fa = 0;
  hv.forEach((v, i) => { const c = fallacyCandidates(v, anchors, { threshold: t }); if (c[0]?.id === heldOut[i][0]) first++; if (c.some((x) => x.id === heldOut[i][0])) among++; });
  for (const v of nv) if (fallacyCandidates(v, anchors, { threshold: t }).length) fa++;
  const pct = (n: number, d: number) => `${n}/${d} (${d ? Math.round((100 * n) / d) : 0}%)`;
  console.log(`${t.toFixed(2)}       ${pct(first, hv.length).padEnd(13)}${pct(among, hv.length).padEnd(23)}${pct(fa, nv.length)}`);
}
if (out) {
  writeFileSync(out, JSON.stringify(encodeAnchors(anchors, SELECT_MODEL_ID)));
  console.log(`anchors written to ${out} (vectors only)`);
}
