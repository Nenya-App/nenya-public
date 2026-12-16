// The pattern-noticing questions and invented messages, shared by the GreenPT and self-hosted runs so both ask the same thing.
import { readFileSync } from 'node:fs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';

const PER = 25; // metis allows 26 options a question in Europe; one is "none"

export function patternQuestions() {
  const groups = [];
  for (let i = 0; i < FALLACIES.length; i += PER) groups.push(FALLACIES.slice(i, i + PER));
  return Object.fromEntries(groups.map((g, i) => [`g${i}`, { type: 'choice', instructions: 'Which one of these thinking patterns does the message clearly show? Choose none when unsure.', criteria: { ...Object.fromEntries(g.map((f) => [f.id, `${f.name}. ${f.description}`.slice(0, 300)])), none: 'None of the patterns in this list.' } }]));
}

/** The two held-out messages per pattern (all eight with `all`) and every everyday message, from the private file of invented examples. */
export function patternMessages(path, { all = false, limit = FALLACIES.length } = {}) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  const shown = [];
  const chosen = FALLACIES.slice(0, limit).filter((f) => Array.isArray(raw[f.id.replace(/^fallacy-/, '')]));
  for (const f of chosen) {
    const msgs = raw[f.id.replace(/^fallacy-/, '')];
    for (const m of all ? msgs : msgs.slice(6, 8)) shown.push({ want: f.id, m });
  }
  return { patterns: chosen.length, shown, everyday: raw._negatives ?? [] };
}
