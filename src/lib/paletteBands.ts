// The "tint hint" (docs/palette-bands-scope.md, sections 3 and 7; PROVISIONAL until the owner confirms the map): a few plain words about which band of need a palette
// sits toward, and which end of it, given to the coach as very rough background. Off unless the build has VITE_PALETTE_BANDS=on (a build switch, off by default,
// not set anywhere; docs/production-env.md). The map itself is in src/lib/paletteInfo.ts (`tint`); this file holds the plain-word text and builds the note.
// Who may call it: only buildContext (src/lib/reportFragments.ts), the optional report hand-off, for palettes the visitor chose to bring and no others. It is never
// shown as a reading, never spoken as a label, never a score, never added up across palettes, and a colour of the person's own gets none. The words are what the
// visitor sees in the "exact words that would be sent" preview, so nothing is hidden (owner decision pending; recommended in the scope). The gravity well is not
// part of it (decided 2026-11-21: it becomes an ICARUS lens module instead). No colour has a fixed meaning; this is not a scientific or medical instrument.
import { PALETTE_INFO, type Band, type Pole } from './paletteInfo.ts';

export const paletteBandsOn = (): boolean => import.meta.env?.VITE_PALETTE_BANDS === 'on';

/** The eight bands, as the scope's draft names them (the owner is to confirm or correct every name). */
export const BANDS: readonly Band[] = ['Safety', 'Connection', 'Understanding', 'Mattering', 'Autonomy', 'Rest', 'Meaning', 'Mourning'];

/** Plain words per band: the need, and what each end can look like. Plain speech only; the draft's clinical pole names stay in private papers. */
export const BAND_TEXT: Record<Band, { need: string } & Record<Pole, string>> = {
  Safety: { need: 'safety', 'too much': 'being guarded past need and unable to stand down', 'too little': 'being unprotected, with no floor' },
  Connection: { need: 'connection', 'too much': 'having no separate self', 'too little': 'being alone' },
  Understanding: { need: 'understanding', 'too much': 'working it out as a way to keep distance', 'too little': 'being misread' },
  Mattering: { need: 'mattering', 'too much': 'feeling indispensable and carrying everything', 'too little': 'feeling interchangeable' },
  Autonomy: { need: 'autonomy', 'too much': 'choice without commitment', 'too little': 'feeling boxed in, with no move available' },
  Rest: { need: 'rest', 'too much': 'switching off, with rest as an absence', 'too little': 'running on empty' },
  Meaning: { need: 'meaning', 'too much': 'importance inflated', 'too little': 'nothing seeming to matter' },
  Mourning: { need: 'grieving', 'too much': 'staying inside the loss', 'too little': 'the loss skipped, or stated but not felt' },
};

/** One hedged line for one palette, or '' for a name that is not one of the sixteen. */
export function tintLine(name: string): string {
  const t = PALETTE_INFO[name]?.tint;
  if (!t) return '';
  const w = BAND_TEXT[t.band];
  return `${name}: very roughly toward the ${t.pole} end of ${w.need}, which can look like ${w[t.pole]}.`;
}

/** The note for the palettes named: one standing sentence, then one line each. Empty when none is a palette. */
export function bandNote(names: readonly string[]): string {
  const lines = names.map(tintLine).filter(Boolean);
  if (!lines.length) return '';
  return `Very rough background only, not a finding and possibly wrong. One line per palette, not to be added up into a profile of the person. Do not tell the person this; ask, do not tell.\n${lines.join('\n')}`;
}
