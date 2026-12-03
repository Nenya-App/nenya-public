// Turns the monthly check report into the public list for /find-a-line. Only rows the check marked CONFIRMED-RAW are listed, only numbers that
// the check matched whole, and only source pages that loaded. The wording of each line is written out in findLineCuration.mts.
import type { Line, Contact } from '../../src/lib/findLine.ts';

export interface Row { key: string; numbers: string[]; sources: string[]; confirmed: boolean }
export interface Curated { key: string; country: string; region?: string; name: string; note?: string; contacts: [how: string, number: string, label?: string][] }

/** The rows of the report's "## Entries" table. */
export function parseReport(text: string): Row[] {
  const from = text.indexOf('\n## Entries');
  if (from < 0) throw new Error('the report has no "## Entries" table');
  const rest = text.slice(from + 1);
  const end = rest.indexOf('\n## ');
  return rest.slice(0, end < 0 ? undefined : end).split('\n')
    .filter((l) => /^\| \S+\.md \|/.test(l))
    .map((l) => {
      const [file, entry, numbers, urls, result] = l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/\\\|/g, '|'));
      const failed = new Set([...result.matchAll(/(https?:\/\/\S+) -> (?:FAILED|BLOCKED)/g)].map((m) => m[1]));
      return {
        key: `${file}|${entry}`,
        // The report joins numbers with ", ".
        numbers: numbers.split(', '),
        sources: urls.split(' ').filter((u) => u && !failed.has(u)),
        confirmed: result === 'CONFIRMED-RAW' || result.startsWith('CONFIRMED-RAW '),
      };
    });
}

const digits = (s: string) => s.replace(/\D/g, '');
const national = (s: string) => (digits(s).length === 11 && digits(s).startsWith('1') ? digits(s).slice(1) : digits(s));

export function buildEntries(rows: Row[], curation: Curated[]): { entries: Line[]; unlisted: string[]; dropped: string[] } {
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const entries: Line[] = [];
  const dropped: string[] = [];
  for (const c of curation) {
    const row = byKey.get(c.key);
    if (!row?.confirmed || row.sources.length === 0) { dropped.push(`${c.key} (${c.name})`); continue; }
    const contacts: Contact[] = c.contacts.map(([how, number, label]) => {
      if (!row.numbers.some((n) => national(n) === national(number))) throw new Error(`${c.key}: ${number} was not matched whole by the check`);
      return label ? { how, number, label } : { how, number };
    });
    entries.push({ country: c.country, ...(c.region ? { region: c.region } : {}), name: c.name, ...(c.note ? { note: c.note } : {}), contacts, sources: row.sources });
  }
  const written = new Set(curation.map((c) => c.key));
  return { entries, dropped, unlisted: rows.filter((r) => r.confirmed && !written.has(r.key)).map((r) => r.key) };
}
