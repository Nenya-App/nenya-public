// The simpler lenses (VITE_LENS_SIMPLE): Pattern's eight main drawings, and the shape its answers are saved in, the same keys the old page writes
// (InsightGatewayPage handleNext) so reports and reopening read both. Pure functions and data only; keeps nothing itself.
import { tapestryWords } from './lensActivities.ts';
import { composeDescription } from './describeChoices.ts';
import { shapeById } from './gatewayShapes.ts';

export interface SimpleChoice { id: string; label: string; example: string }

/** The main choices of the Pattern lens, in order. Each id is a drawing in gatewayShapes.ts. */
export const PATTERN_MAIN: SimpleChoice[] = [
  { id: 'p-lines', label: 'Lines', example: 'furrows in a field' },
  { id: 'p-branching', label: 'Branching', example: 'a river splitting' },
  { id: 'p-concentric', label: 'Rings', example: 'ripples from a stone' },
  { id: 'p-spiral', label: 'Spiral', example: 'a snail shell' },
  { id: 'p-web', label: 'Web', example: "a spider's web" },
  { id: 'p-tangled', label: 'Tangle', example: 'knotted string' },
  { id: 'p-cracked', label: 'Cracked', example: 'dry mud' },
  { id: 'p-unified', label: 'One whole', example: 'a full moon' },
];

export interface PatternState { shapes: string[]; clarity: number | null; depth: number | null; perspectives: string[]; description: string; drawing: string | null }

const list = (v: string[]): string[] | null => (v.length ? v : null);
const stateData = (prefix: 'current' | 'potential', s: PatternState) => ({
  [`${prefix}PatternShapes`]: list(s.shapes),
  [`${prefix}Clarity`]: s.clarity,
  [`${prefix}Depth`]: s.depth,
  [`${prefix}Perspectives`]: list(s.perspectives),
  [`${prefix}Description`]: s.description || null,
  [`${prefix}PatternDrawing`]: s.drawing || null,
});

/** The saved description, if it is the person's own. One that only repeats the saved choices was filled in automatically (by the old page from its pattern and perspective words, by this
 *  lens from the drawings and perspective words), so it gives '' and the box follows the choices again. */
export function ownDescription(initial: unknown, prefix: 'current' | 'potential'): string {
  const old = (initial ?? {}) as Record<string, unknown>;
  const saved = String(old[`${prefix}Description`] ?? '');
  const words = (key: string): string[] => (old[`${prefix}${key}`] as string[] | null | undefined) ?? [];
  const drawings = words('PatternShapes').map((id) => shapeById(id)?.label ?? '');
  const filled = [drawings, words('Patterns')].map((first) => composeDescription([...first, ...words('Perspectives')]));
  return filled.includes(saved) ? '' : saved;
}

/** What the Pattern lens saves. The words only the old page asks for are carried over from `initial`, so editing here does not drop them. */
export function buildPatternData(now: PatternState, wish: PatternState, layers: string[], initial: unknown): Record<string, unknown> {
  const old = (initial ?? {}) as Record<string, unknown>;
  const kept = ['currentPatterns', 'currentPatternOther', 'currentPerspectiveOther', 'potentialPatterns', 'potentialPatternOther', 'potentialPerspectiveOther'];
  return {
    ...stateData('current', now),
    ...stateData('potential', wish),
    ...Object.fromEntries(kept.map((k) => [k, old[k] ?? null])),
    ...(layers.length ? { tapestryLayers: layers, tapestryWords: tapestryWords(layers) } : {}),
  };
}
