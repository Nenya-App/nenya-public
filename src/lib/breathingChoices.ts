// The "Breathing and look choices" lines for a person's own report: a setting is included when they used its control during this visit
// (even to choose the default), or when it differs from the default. Untouched defaults are left out. Nothing here sends or saves anything.
import { useSyncExternalStore } from 'react';
import { chosenThisVisit, chosenVersion, liveChoices, subscribeChosen, type ChoiceKey } from './chosenRecord.ts';
import {
  getAnimationSize, getBreathColourChoice, getBreathingSound, getBreathingTones, getGemSidesChoice, getLogoLeaves, getOrbColourChoice, getOrbHaloStyle,
  type BreathingSound,
} from './deviceMemory.ts';
import { PRESETS, sameTechnique, type BreathingTechnique } from './breathingPresets.ts';
import { ARRANGEMENTS, DEFAULT_ARRANGEMENT } from './breathArrangements.ts';
import { STRENGTH_STANDARD, strengthLabel } from './breathStrength.ts';
import {
  DEFAULT_ANIMATION_SIZE, DEFAULT_BREATH_COLOURS, DEFAULT_GEM_CHOICE, DEFAULT_HALO_STYLE, DEFAULT_LOGO_LEAVES, DEFAULT_ORB_COLOURS,
  animationSizeLabel, gemChoiceLabel, haloStyleLabel, type AnimationSize, type GemSidesChoice, type HaloStyle,
} from './logoLook.ts';
import { colourChoiceLabel } from './logoColours.ts';

export interface ChoiceValues {
  pace: BreathingTechnique;
  tones: boolean;
  toneStyle: BreathingSound;
  strength: number;
  size: AnimationSize;
  breathColours: string;
  orbColours: string;
  halo: HaloStyle;
  gem: GemSidesChoice;
  leaves: number;
}

export const DEFAULT_CHOICES: ChoiceValues = {
  pace: PRESETS[0],
  tones: false,
  toneStyle: DEFAULT_ARRANGEMENT,
  strength: STRENGTH_STANDARD,
  size: DEFAULT_ANIMATION_SIZE,
  breathColours: DEFAULT_BREATH_COLOURS,
  orbColours: DEFAULT_ORB_COLOURS,
  halo: DEFAULT_HALO_STYLE,
  gem: DEFAULT_GEM_CHOICE,
  leaves: DEFAULT_LOGO_LEAVES,
};

const seconds = (ms: number) => String(ms / 1000);
function paceLine(t: BreathingTechnique): string {
  const parts = [`${seconds(t.ih)} in`, ...(t.hi ? [`hold ${seconds(t.hi)}`] : []), `${seconds(t.ex)} out`, ...(t.ho ? [`hold ${seconds(t.ho)}`] : [])];
  return `Pace: ${parts.join(', ')} (${PRESETS.find((p) => sameTechnique(p, t))?.name ?? 'my own'})`;
}

const LINES: { [K in ChoiceKey]: (v: ChoiceValues[K]) => string } = {
  pace: paceLine,
  tones: (v) => `Breathing tones: ${v ? 'on' : 'off'}`,
  toneStyle: (v) => `Tone style: ${ARRANGEMENTS.find((a) => a.id === v)?.label ?? v}`,
  strength: (v) => `Breathing strength: ${strengthLabel(v)}`,
  size: (v) => `Animation size: ${animationSizeLabel(v).toLowerCase()}`,
  breathColours: (v) => `Breathing colours: ${colourChoiceLabel(v)}`,
  orbColours: (v) => `Orb colours: ${colourChoiceLabel(v)}`,
  halo: (v) => `Outer glow: ${haloStyleLabel(v).toLowerCase()}`,
  gem: (v) => `Gem: ${gemChoiceLabel(v).toLowerCase()}`,
  leaves: (v) => `Leaves: ${v}`,
};

const same = (key: ChoiceKey, a: unknown, b: unknown) => (key === 'pace' ? sameTechnique(a as BreathingTechnique, b as BreathingTechnique) : a === b);

export function choiceLines(values: ChoiceValues, picked: ReadonlySet<ChoiceKey>): string[] {
  return (Object.keys(LINES) as ChoiceKey[])
    .filter((k) => picked.has(k) || !same(k, values[k], DEFAULT_CHOICES[k]))
    .map((k) => (LINES[k] as (v: unknown) => string)(values[k]));
}

const currentValues = (): ChoiceValues => ({
  pace: liveChoices().pace ?? DEFAULT_CHOICES.pace,
  tones: getBreathingTones(),
  toneStyle: getBreathingSound(),
  strength: liveChoices().strength ?? DEFAULT_CHOICES.strength,
  size: getAnimationSize(),
  breathColours: getBreathColourChoice(),
  orbColours: getOrbColourChoice(),
  halo: getOrbHaloStyle(),
  gem: getGemSidesChoice(),
  leaves: getLogoLeaves(),
});

export const currentBreathingChoiceLines = (): string[] => choiceLines(currentValues(), chosenThisVisit());

/** The same, re-read whenever a control is used. */
export function useBreathingChoiceLines(): string[] {
  useSyncExternalStore(subscribeChosen, chosenVersion, chosenVersion);
  return currentBreathingChoiceLines();
}
