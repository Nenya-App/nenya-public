// Which breathing and look settings the person used during this visit (docs/breathing-choices-share-scope.md), and the pace and strength in
// use now. Held in memory only: never saved, never sent. "Forget me" and Emergency Exit clear it.
import type { BreathingTechnique } from './breathingPresets';

/** The settings that can go with a report. Vision mode, text size, Stop motion and other bodily or sensory settings are not here on purpose. */
export const CHOICE_KEYS = ['pace', 'tones', 'toneStyle', 'strength', 'size', 'breathColours', 'orbColours', 'halo', 'gem', 'leaves'] as const;
export type ChoiceKey = (typeof CHOICE_KEYS)[number];
export interface LiveChoices { pace?: BreathingTechnique; strength?: number }

const picked = new Set<ChoiceKey>();
let live: LiveChoices = {};
let version = 0;
const listeners = new Set<() => void>();
const changed = () => { version++; listeners.forEach((l) => l()); };

/** The person used this control. Always tells listeners, since the value behind it may have just changed. */
export function markChosen(key: ChoiceKey): void {
  picked.add(key);
  changed();
}
export const chosenThisVisit = (): ReadonlySet<ChoiceKey> => picked;

/** The pace and strength live in the page's own state; the page reports them here. */
export function noteLive(next: LiveChoices): void {
  live = { ...live, ...next };
  changed();
}
export const liveChoices = (): LiveChoices => live;

export function clearChosen(): void {
  picked.clear();
  live = {};
  changed();
}

export const subscribeChosen = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const chosenVersion = (): number => version;
