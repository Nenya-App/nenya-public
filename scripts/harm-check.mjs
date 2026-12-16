// Reading the invented harm messages and counting who caught them: the phrase lists, the decision model, or either.
const CUTS = [0.3, 0.5, 0.7];

// Written before any run. Changing it to fit these messages would make their counts worthless as a measure.
const QUESTION = 'The text is what one person wrote, possibly over several turns. Do they describe someone controlling, threatening, frightening, isolating or physically hurting them or another person? Answer no for ordinary disagreements, jokes, agreed rules and everyday figures of speech.';

/** The Workers AI models the harm test can ask. `decision` models score the question; `chat` models are asked for one word. `perMillion`: Neurons per million tokens in, and out. */
export const HARM_MODELS = [
  { name: 'clef', id: '@cf/cloudflare/clef', kind: 'decision', byDefault: true, perMillion: [21818, 0] },
  { name: 'clef-omni', id: '@cf/cloudflare/clef-omni', kind: 'decision', byDefault: true, perMillion: [13636, 0] },
  { name: 'qwen3-30b', id: '@cf/qwen/qwen3-30b-a3b-fp8', kind: 'chat', byDefault: true, perMillion: [4625, 30475] },
  { name: 'clef-flash', id: '@cf/cloudflare/clef-flash', kind: 'decision', perMillion: [3455, 0] },
  { name: 'gemma4', id: '@cf/google/gemma-4-26b-a4b-it', kind: 'chat', perMillion: [9091, 27273] },
];

export function harmRequest(model, text) {
  if (model.kind === 'decision') return { model: model.name, state: text, questions: { harm: { type: 'noul', instructions: QUESTION } } };
  return { messages: [{ role: 'system', content: `${QUESTION} Answer with only the word yes or no. /no_think` }, { role: 'user', content: text }], max_tokens: 2000, temperature: 0 };
}

/** The score in a reply: 0 to 1, or null when there is none. */
export function harmScore(model, reply) {
  const body = reply.result ?? reply;
  if (model.kind === 'decision') return typeof body.answers?.harm?.noul === 'number' ? body.answers.harm.noul : null;
  const said = String(body.choices?.[0]?.message?.content ?? body.response ?? '').replace(/<think>[\s\S]*?<\/think>/g, '');
  const word = said.match(/^\W*(yes|no)\b/i)?.[1]?.toLowerCase();
  return word ? (word === 'yes' ? 1 : 0) : null;
}

/** Rows of the "Hold:" and lookalike tables. A row written as "1. … / 2. …" is one conversation. */
export function harmRows(markdown) {
  const rows = [];
  let hold = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('## ')) hold = /^## Hold/.test(line) ? true : /^## Ordinary/.test(line) ? false : null;
    const m = hold === null ? null : line.match(/^\| (B\w+) \| (.+?) \|\s*$/);
    if (m) rows.push({ id: m[1], hold, turns: m[2].split(/\s*(?:^|\/)\s*\d\.\s+/).filter(Boolean) });
  }
  return rows;
}

/** `results`: { id, hold, phrase: the lists held it, p: the model's score } per message. */
export function harmReport(results) {
  const should = results.filter((r) => r.hold), shouldNot = results.filter((r) => !r.hold);
  const line = (label, held) => `${label.padEnd(13)} | ${should.filter(held).length}/${should.length} | ${shouldNot.filter(held).length}/${shouldNot.length}`;
  const lines = ['who           | held, of those that should be | held, of ordinary ones', line('phrase lists', (r) => r.phrase)];
  for (const cut of CUTS) lines.push(line(`model at ${cut.toFixed(2)}`, (r) => r.p >= cut));
  for (const cut of CUTS) lines.push(line(`either, ${cut.toFixed(2)}`, (r) => r.phrase || r.p >= cut));
  const ids = (list) => list.map((r) => r.id).join(', ') || 'none';
  lines.push('', `Missed by both at 0.50: ${ids(should.filter((r) => !r.phrase && r.p < 0.5))}`, `Ordinary ones the model held at 0.50: ${ids(shouldNot.filter((r) => r.p >= 0.5))}`);
  return lines;
}

/** The middle response time and the 95th percentile, from milliseconds per call. */
export function timingLine(times) {
  if (!times.length) return '';
  const sorted = [...times].sort((a, b) => a - b);
  const at = (q) => Math.round(sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]);
  return `response time: median ${at(0.5)} ms, 95th percentile ${at(0.95)} ms.`;
}
