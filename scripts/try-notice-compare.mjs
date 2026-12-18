// Asks Gemma 4 and Clef to name one of the twenty shortlisted patterns, or none, in INVENTED messages, and counts each against the bar set beforehand.
// Run with: bash scripts/try-notice-compare.sh "<messages.json>" [--models gemma4,clef]. Prints counts and message ids only. The token is read from the environment and never printed.
import { readFileSync } from 'node:fs';
import { NOTICE_MODELS, noticePick, noticeReport, noticeRequest, noticeRows } from './notice-check.mjs';
import { timingLine } from './harm-check.mjs';

const args = process.argv.slice(2);
const path = args.find((a) => a.endsWith('.json'));
const named = args.includes('--models') ? String(args[args.indexOf('--models') + 1]).split(',') : null;
const models = NOTICE_MODELS.filter((m) => !named || named.includes(m.name));
const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT } = process.env;
if (!TOKEN || !ACCOUNT || !path || !models.length) { console.log('Use: bash scripts/try-notice-compare.sh "<messages.json>" [--models gemma4,clef]'); process.exit(2); }

const rows = noticeRows(JSON.parse(readFileSync(path, 'utf8')));
console.log(`${rows.filter((r) => r.want).length} messages showing a pattern, ${rows.filter((r) => !r.want).length} everyday ones.`);

for (const model of models) {
  console.log(`\n${model.id}`);
  const results = [], times = [];
  let tokensIn = 0, tokensOut = 0, stopped = null;
  for (const row of rows) {
    try {
      const sent = Date.now();
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/ai/run/${model.id}`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(noticeRequest(model, row.text)), signal: AbortSignal.timeout(120_000) });
      const text = await res.text();
      times.push(Date.now() - sent);
      if (!res.ok) { stopped = `Cloudflare answered ${res.status}: ${text.slice(0, 300)}`; break; }
      const reply = JSON.parse(text);
      const usage = (reply.result ?? reply).usage ?? {};
      tokensIn += usage.input_tokens ?? usage.prompt_tokens ?? 0;
      tokensOut += usage.output_tokens ?? usage.completion_tokens ?? 0;
      results.push({ id: row.id, want: row.want, got: noticePick(model, reply) });
    } catch (error) { stopped = error.message; break; }
    if (results.length % 20 === 0) console.log(`  ${results.length} done`);
  }
  if (stopped) { console.log(`Stopped after ${results.length} messages. ${stopped}`); continue; }
  console.log(noticeReport(results).join('\n'));
  const neurons = Math.round((tokensIn * model.perMillion[0] + tokensOut * model.perMillion[1]) / 1e6);
  console.log(`tokens: ${tokensIn} in, ${tokensOut} out, about ${neurons} Neurons (${Math.round(neurons / results.length)} a message).`);
  console.log(timingLine(times));
}
