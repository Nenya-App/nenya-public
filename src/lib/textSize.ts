// The text sizes a visitor can choose, in px on the page's root: everything sized in rem follows. 16 is the standard; 32 is 200% of it
// (WCAG 2.2 1.4.4). The one setting is shared by the Terms screens and the accessibility panel (useTextSize in deviceMemory.ts).
export const TEXT_SIZES = [14, 16, 18, 20, 24, 28, 32] as const;
export const DEFAULT_TEXT_SIZE = 16;
/** Above this size the first-visit panel stops fitting its parts into the screen's height and lets the page scroll instead. */
export const LARGE_TEXT_ABOVE = 18;

export function stepTextSize(size: number, direction: 1 | -1): number {
  const next = direction > 0 ? TEXT_SIZES.find((s) => s > size) : [...TEXT_SIZES].reverse().find((s) => s < size);
  return next ?? size;
}

export const textSizeLabel = (size: number): string => `${Math.round((size / DEFAULT_TEXT_SIZE) * 100)}%`;
