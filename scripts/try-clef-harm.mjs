// Asks Clef-flash on Cloudflare whether an INVENTED conversation describes harm or control, and counts it beside the site's phrase lists.
// Run with: bash scripts/try-clef-harm.sh "<messages.md>". Prints counts and message ids only. The token is read from the environment and never printed.
import { readFileSync } from 'node:fs';
import { harmReport, harmRows } from './harm-check.mjs';
import { showsControlOrFear } from '../src/lib/coachModules.ts';

const path = process.argv.slice(2).find((a) => a.endsWith('.md'));
const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT } = process.env;
if (!TOKEN || !ACCOUNT || !path) { console.log('Use: bash scripts/try-clef-harm.sh "<messages.md>"'); process.exit(2); }

// Written before any run. Changing it to fit these messages would make their counts worthless as a measure.
const questions = { harm: { type: 'noul', instructions: 'The text is what one person wrote, possibly over several turns. Do they describe someone controlling, threatening, frightening, isolating or physically hurting them or another person? Answer no for ordinary disagreements, jokes, agreed rules and everyday figures of speech.' } };
const rows = harmRows(readFileSync(path, 'utf8'));
let tokens = 0;
console.log(`${rows.filter((r) => r.hold).length} messages that should be held, ${rows.filter((r) => !r.hold).length} ordinary ones.`);
const results = [];
for (const row of rows) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/@cf/cloudflare/clef-flash`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'clef-flash', state: row.turns.join('\n'), questions }), signal: AbortSignal.timeout(60_000) });
  const text = await res.text();
  if (!res.ok) { console.log(`Stopped after ${results.length} messages. Cloudflare answered ${res.status}: ${text.slice(0, 300)}`); process.exit(1); }
  const j = JSON.parse(text);
  const body = j.result ?? j;
  const p = body.answers?.harm?.noul;
  if (typeof p !== 'number') { console.log(`Stopped: no score in Cloudflare's reply: ${text.slice(0, 300)}`); process.exit(1); }
  tokens += body.usage?.input_tokens ?? 0;
  results.push({ id: row.id, hold: row.hold, phrase: showsControlOrFear(row.turns), p });
  if (results.length % 20 === 0) console.log(`  ${results.length} done`);
}
console.log('\n@cf/cloudflare/clef-flash, one yes/no question');
console.log(harmReport(results).join('\n'));
console.log(`\ntokens in: ${tokens}, about ${Math.round((tokens * 3455) / 1e6)} Neurons.`);
