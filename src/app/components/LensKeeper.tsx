import { useEffect, useRef, type ReactNode } from 'react';

// Keeps a lens page mounted, but out of sight and out of reach, once the person puts it down (owner, 2026-12-21): what they chose and typed in it is still there when they open it
// again, and goes only when they wipe the lens (or reset all of them) from the tray, which gives the page a new key. Held in memory for the visit; nothing is stored. While a lens is
// out of sight it is `hidden` (not drawn), `inert` (cannot be focused or clicked) and `aria-hidden` (not read). The two events let a page undo what only makes sense on screen: Sound stops
// a melody that is playing, Sight hands back the palettes it offered the logo.
export const LENS_HIDDEN_EVENT = 'nenya:lens-hidden';
export const LENS_SHOWN_EVENT = 'nenya:lens-shown';

export function LensKeeper({ active, lens, children }: { active: boolean; lens: string; children: ReactNode }) {
  const was = useRef(active);
  useEffect(() => {
    if (was.current !== active) window.dispatchEvent(new CustomEvent(active ? LENS_SHOWN_EVENT : LENS_HIDDEN_EVENT, { detail: { lens } }));
    was.current = active;
  }, [active, lens]);
  return (
    <div className="size-full" data-lens-keeper={lens} hidden={!active} {...(active ? {} : ({ inert: '', 'aria-hidden': 'true' } as Record<string, string>))}>
      {children}
    </div>
  );
}
