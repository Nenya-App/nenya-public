// Reading the invented harm messages and counting who caught them: the phrase lists, the decision model, or either.
const CUTS = [0.3, 0.5, 0.7];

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
