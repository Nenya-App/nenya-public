// "Find a line near you" (/find-a-line): the places a person can choose, the words every copy of the list carries, and the plain-text copy.
// The numbers are in findLineData.ts, which is generated. Everything here runs on the visitor's device; the choice is never sent or saved.
import { CHECKED_ON, LINES } from './findLineData.ts';

export interface Contact { how: string; number: string; label?: string }
export interface Line { country: string; region?: string; name: string; note?: string; contacts: Contact[]; sources: string[] }

const ALL_COUNTRIES = [
  { code: 'AU', name: 'Australia' }, { code: 'CA', name: 'Canada' }, { code: 'FR', name: 'France' }, { code: 'DE', name: 'Germany' }, { code: 'IE', name: 'Ireland' },
  { code: 'NZ', name: 'New Zealand' }, { code: 'GB', name: 'United Kingdom' }, { code: 'US', name: 'United States' },
];
export const COUNTRIES = ALL_COUNTRIES.filter((c) => LINES.some((l) => l.country === c.code));

export const REGIONS: Record<string, string[]> = {
  US: ['Alabama', 'Alaska', 'American Samoa', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia', 'Guam', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Northern Mariana Islands', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Puerto Rico', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'US Virgin Islands', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'],
  CA: ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia', 'Nunavut', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon'],
};
export const REGION_WORD: Record<string, string> = { US: 'State or territory', CA: 'Province or territory' };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, m, d] = CHECKED_ON.split('-').map(Number);
export const CHECKED_WORDS = `${d} ${MONTHS[m - 1]} ${y}`;

export const CAVEAT = `These were listed on ${CHECKED_WORDS} and cannot be guaranteed. If you're in immediate danger, call your local emergency number.`;
export const HOW_MADE = 'A model drafted this list, and an automated check matched the numbers to their source pages. A person has not checked each one.';
export const NOT_CHECKED = 'The check did not cover opening hours, languages, keywords, menu choices or descriptions. Do not assume a line is open at all hours. The source page may say more.';

export const countryName = (code: string): string => ALL_COUNTRIES.find((c) => c.code === code)?.name ?? code;

/** The lines for a country: those of the chosen state or province, and those for the whole country. */
export function linesFor(country: string, region = ''): { local: Line[]; national: Line[] } {
  const here = LINES.filter((l) => l.country === country);
  return { local: region ? here.filter((l) => l.region === region) : [], national: here.filter((l) => !l.region) };
}

export const noLocalLine = (region: string): string => `No line for ${region} passed the check.`;

/** The headed groups to show: one choice of place, or with no country, everything. */
export function groupsFor(country = '', region = ''): { heading: string; lines: Line[] }[] {
  if (!country) {
    return COUNTRIES.flatMap((c) => [
      { heading: c.name, lines: linesFor(c.code).national },
      ...(REGIONS[c.code] ?? []).map((r) => ({ heading: `${r}, ${c.name}`, lines: linesFor(c.code, r).local })),
    ]).filter((g) => g.lines.length > 0);
  }
  const { local, national } = linesFor(country, region);
  const whole = { heading: REGIONS[country] ? `All of ${country === 'US' ? 'the United States' : countryName(country)}` : countryName(country), lines: national };
  return [...(region ? [{ heading: region, lines: local }] : []), whole];
}

export function buildText(country = '', region = ''): string {
  const out = ['FIND A LINE NEAR YOU', 'nenya.biz/find-a-line', '', CAVEAT, '', HOW_MADE, NOT_CHECKED, ''];
  for (const g of groupsFor(country, region)) {
    out.push('', g.heading.toUpperCase(), '');
    if (g.lines.length === 0) out.push(noLocalLine(g.heading), '');
    for (const l of g.lines) {
      out.push(l.name);
      if (l.note) out.push(`  ${l.note}`);
      for (const c of l.contacts) out.push(`  ${c.label ? `${c.label}: ` : ''}${c.how} ${c.number}`);
      for (const s of l.sources) out.push(`  Source: ${s}`);
      out.push(`  Listed and checked ${CHECKED_WORDS}`, '');
    }
  }
  out.push(CAVEAT, '');
  return out.join('\n');
}

export const fileName = (): string => `find-a-line-${CHECKED_ON}.txt`;
