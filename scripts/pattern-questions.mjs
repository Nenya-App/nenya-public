// The pattern-noticing questions and invented messages, shared by the GreenPT and self-hosted runs so both ask the same thing.
import { readFileSync } from 'node:fs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';

const PER = 25; // metis allows 26 options a question in Europe; one is "none"

export function patternQuestions() {
  const groups = [];
  for (let i = 0; i < FALLACIES.length; i += PER) groups.push(FALLACIES.slice(i, i + PER));
  return Object.fromEntries(groups.map((g, i) => [`g${i}`, { type: 'choice', instructions: 'Which one of these thinking patterns does the message clearly show? Choose none when unsure.', criteria: { ...Object.fromEntries(g.map((f) => [f.id, `${f.name}. ${f.description}`.slice(0, 300)])), none: 'None of the patterns in this list.' } }]));
}

/** `n` items spread evenly through a list, the same ones every time. */
const spread = (list, n) => (n >= list.length ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]));

/** The two held-out messages per pattern (all eight with `all`) and every everyday message, from the private file of invented examples.
 *  With `sample`, only that many patterns and twice as many everyday messages, for a cheap first look. */
export function patternMessages(path, { all = false, limit = FALLACIES.length, sample = 0 } = {}) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  const shown = [];
  const written = FALLACIES.slice(0, limit).filter((f) => Array.isArray(raw[f.id.replace(/^fallacy-/, '')]));
  const chosen = sample ? spread(written, sample) : written;
  for (const f of chosen) {
    const msgs = raw[f.id.replace(/^fallacy-/, '')];
    for (const m of all ? msgs : msgs.slice(6, 8)) shown.push({ want: f.id, m });
  }
  return { patterns: chosen.length, shown, everyday: sample ? spread(raw._negatives ?? [], sample * 2) : (raw._negatives ?? []) };
}

/** The patterns for one message, strongest first: each question's pick where it was not "none". */
export function rankedPicks(answers) {
  return Object.values(answers).filter((a) => a.choice !== 'none').map((a) => ({ id: a.choice, p: a.probabilities[a.choice] })).sort((a, b) => b.p - a.p);
}

/** The counts, as lines. `shown`: { want, got } per message showing a pattern; `everyday`: the picks for each everyday message. */
export function patternReport(shown, everyday) {
  const pct = (a, b) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;
  const lines = [`Right pattern first: ${pct(shown.filter((s) => s.got[0]?.id === s.want).length, shown.length)}; in the top three: ${pct(shown.filter((s) => s.got.slice(0, 3).some((x) => x.id === s.want)).length, shown.length)}`,
    '', 'Only counting a pick when its score reaches the cut-off:', 'cut-off | showing a pattern: right, another, none | everyday given any'];
  for (const cut of [0, 0.5, 0.7, 0.8, 0.9, 0.95]) {
    const top = shown.map((s) => ({ want: s.want, got: s.got[0] && s.got[0].p >= cut ? s.got[0].id : null }));
    const right = top.filter((t) => t.got === t.want).length, none = top.filter((t) => !t.got).length;
    lines.push(`${cut.toFixed(2)}    | ${pct(right, shown.length)}, ${pct(shown.length - right - none, shown.length)}, ${pct(none, shown.length)} | ${pct(everyday.filter((g) => g[0] && g[0].p >= cut).length, everyday.length)}`);
  }
  return lines;
}
