import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { shapeById } from '../../lib/gatewayShapes';
import { animatedArt, SHAPE_ANIM_CSS } from '../../lib/shapeAnimation';
import type { SimpleChoice } from '../../lib/lensSimple';

// A grid of drawings to choose from in the simpler lenses (VITE_LENS_SIMPLE): a real checkbox for each, with its drawing (src/lib/gatewayShapes.ts), its name and an example in view.
// The lens holds what is chosen; this keeps only whether the drawings are paused. The drawings animate as in ShapePicker.tsx: a still picture that is always there, an animated copy
// over it, only the still one under reduced motion, when paused or once chosen, and a button to pause them (WCAG 2.2.2).

interface Props {
  choices: SimpleChoice[];
  selected: string[];
  onToggle: (id: string) => void;
  /** Keeps ids apart where two grids share a page. */
  idPrefix: string;
  /** What the group of checkboxes is asking. */
  legend: string;
}

export function DrawingChoices({ choices, selected, onToggle, idPrefix, legend }: Props) {
  const [paused, setPaused] = useState(false);
  const drawn = useMemo(() => choices.map((c) => {
    const svg = shapeById(c.id)?.svg ?? '';
    return { ...c, svg, live: animatedArt(svg).svg };
  }), [choices]);
  const root = useRef<HTMLFieldSetElement>(null);
  // A line draws itself by its own length, measured here. After every render, because a redrawn picture loses the measure.
  useLayoutEffect(() => {
    root.current?.querySelectorAll<SVGGeometryElement>('.sa-draw').forEach((el) => {
      if (typeof el.getTotalLength === 'function') el.style.setProperty('--len', String(Math.ceil(el.getTotalLength()) + 2));
    });
  });
  return (
    <fieldset ref={root} className={`min-w-0 space-y-2 shape-anim${paused ? ' shape-paused' : ''}`}>
      <legend className="text-sm">{legend}</legend>
      <style>{SHAPE_ANIM_CSS}</style>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="min-h-11 text-xs underline underline-offset-4 text-muted-foreground">
        {paused ? 'Play the drawings' : 'Pause the drawings'}
      </button>
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        {drawn.map((c) => {
          const id = `${idPrefix}-${c.id}`;
          const on = selected.includes(c.id);
          return (
            // The whole tile is the label, so the target is far larger than 44px.
            <label key={c.id} htmlFor={id} className={`flex min-h-11 cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${on ? 'border-primary bg-primary/10' : 'border-border hover:bg-muted/50'}`}>
              <span aria-hidden className={`relative block size-14 shape-art${on ? ' shape-chosen' : ''}`}>
                <span className="shape-still block size-full" dangerouslySetInnerHTML={{ __html: c.svg }} />
                <span className="shape-live" dangerouslySetInnerHTML={{ __html: c.live }} />
              </span>
              <span className="flex items-center justify-center gap-2">
                <input type="checkbox" id={id} checked={on} onChange={() => onToggle(c.id)} aria-labelledby={`${id}-name`} aria-describedby={`${id}-about`} className="size-5 shrink-0 accent-primary" />
                <span id={`${id}-name`} className="text-sm">{c.label}</span>
              </span>
              <span id={`${id}-about`} className="text-xs text-muted-foreground">{c.example}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
