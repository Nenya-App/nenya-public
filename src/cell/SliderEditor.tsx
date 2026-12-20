// The speaker's optional need steps (docs/dyad-rephrase-scope.md sections 3 and 9, decision 4): one small group for each word the speaker marked as a need,
// an unticked "Include this" box, and five steps in words as radio buttons (no drag, no bar, no number). Nothing is chosen at the start, nothing is sent
// unless the speaker both ticks and chooses, and the hearer has no such control.
import type { RephraseController } from '../lib/rephraseController';
import { WORDS } from '../lib/rephraseWords';
import type { Slider } from '../lib/rephraseProtocol';
import { Quiet } from './rephraseShared';

export function SliderEditor({ ctl }: { ctl: RephraseController }) {
  const needs = ctl.needWords();
  if (!needs.length) return null;
  const pick = ctl.drafts.sliderPick;
  return (
    <section aria-labelledby="rp-sl" className="space-y-2">
      <h4 id="rp-sl" className="text-base">{WORDS.sliderTitle}</h4>
      <Quiet>{WORDS.sliderHelp}</Quiet>
      {needs.map((n) => {
        const p = pick.get(n);
        return (
          <fieldset key={n} className="grid gap-1 rounded-lg border-2 border-border p-2">
            <legend className="px-1 text-sm font-bold">{n}</legend>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <input type="checkbox" className="size-6 shrink-0" checked={!!p?.on} onChange={(e) => ctl.includeSlider(n, e.target.checked)} />
              {WORDS.sliderInclude}
            </label>
            {WORDS.sliderSteps.map((label, i) => (
              <label key={label} className="flex min-h-11 items-center gap-3 text-sm">
                <input type="radio" name={`rp-sl-${n}`} className="size-6 shrink-0" checked={p?.level === i} onChange={() => ctl.setSlider(n, i as Slider['level'])} />
                {label}
              </label>
            ))}
          </fieldset>
        );
      })}
    </section>
  );
}
