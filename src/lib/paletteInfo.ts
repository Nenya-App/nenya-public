// A few plain words about each of the sixteen palettes: the image it is built around, and a few feelings and needs it MIGHT point to. These are
// rudimentary guesses, offered as questions, never as readings: no colour has a fixed meaning, the palettes are simple starting points, and Nenya is
// not a scientific or medical instrument. They are written by hand (2026-11-09; the words for feelings and needs follow the Feelings and Needs
// Inventory credited in docs/about-nenya-questions-scope.md) and are used when a person chooses to share part of a report with the coach
// (src/lib/reportShare.ts) so the coach has more than a name to work from. Keyed by the palette's outward name (src/lib/paletteNames.ts).
// `tint` (docs/palette-bands-scope.md, section 3, PROVISIONAL, owner to confirm every row): the band of need and the end of it that the palette sits toward,
// from the owner's character notes. Two palettes per band, one at each end. It is a rough guess for the optional report hand-off only (src/lib/paletteBands.ts,
// behind VITE_PALETTE_BANDS, off), never shown as a reading, never a trait of the person, and nothing in the page or the Pantheon reads it.

export type Band = 'Safety' | 'Connection' | 'Understanding' | 'Mattering' | 'Autonomy' | 'Rest' | 'Meaning' | 'Mourning';
export type Pole = 'too much' | 'too little';

export interface PaletteInfo {
  image: string;
  feelings: string[];
  needs: string[];
  tint: { band: Band; pole: Pole };
}

export const PALETTE_INFO: Record<string, PaletteInfo> = {
  Sky: { image: 'wind, clouds and high light', feelings: ['spacious', 'clear', 'distant', 'free'], needs: ['perspective', 'freedom', 'clarity', 'order'], tint: { band: 'Autonomy', pole: 'too much' } },
  Starlight: { image: 'stars and silver in a dark night', feelings: ['hopeful', 'awed', 'small', 'quietly bright'], needs: ['meaning', 'hope', 'beauty', 'orientation'], tint: { band: 'Understanding', pole: 'too much' } },
  Tide: { image: 'deep sea, foam and moving water', feelings: ['moved', 'deep', 'restless', 'calm'], needs: ['flow', 'connection', 'depth', 'release'], tint: { band: 'Autonomy', pole: 'too little' } },
  'Soft Rain': { image: 'rain, mist and tender grey', feelings: ['sad', 'tender', 'grieving', 'soft'], needs: ['comfort', 'mourning', 'compassion', 'to be witnessed'], tint: { band: 'Mourning', pole: 'too much' } },
  Craft: { image: 'a forge, iron and stone', feelings: ['determined', 'steady', 'absorbed'], needs: ['competence', 'purpose', 'making things', 'contribution'], tint: { band: 'Meaning', pole: 'too much' } },
  Greenwood: { image: 'leaf, fruit, grain and bark', feelings: ['nourished', 'grounded', 'patient'], needs: ['growth', 'nourishment', 'belonging to the living world', 'care'], tint: { band: 'Safety', pole: 'too little' } },
  Blossom: { image: 'a spring meadow in flower', feelings: ['joyful', 'light', 'hopeful', 'playful'], needs: ['play', 'renewal', 'beauty', 'freshness'], tint: { band: 'Connection', pole: 'too much' } },
  Twilight: { image: 'last light, ash and the record of what happened', feelings: ['solemn', 'wistful', 'reflective'], needs: ['acceptance', 'remembrance', 'closure', 'honesty'], tint: { band: 'Mourning', pole: 'too little' } },
  Tapestry: { image: 'thread, dye and gold', feelings: ['reflective', 'connected to a longer story'], needs: ['meaning', 'continuity', 'belonging', 'understanding'], tint: { band: 'Mattering', pole: 'too little' } },
  Stride: { image: 'a forest trail, a horn and dawn', feelings: ['eager', 'brave', 'alert'], needs: ['adventure', 'courage', 'movement', 'autonomy'], tint: { band: 'Understanding', pole: 'too little' } },
  Ember: { image: 'strong fire, gold and laughter', feelings: ['energized', 'defiant', 'joyful', 'fierce'], needs: ['vitality', 'strength', 'play', 'to stand up for something'], tint: { band: 'Mattering', pole: 'too much' } },
  Rhythm: { image: 'dance, a spring lawn and a swift deer', feelings: ['lively', 'free', 'playful'], needs: ['movement', 'spontaneity', 'freedom', 'joy'], tint: { band: 'Meaning', pole: 'too little' } },
  Reverie: { image: 'dream, moon, garden and midnight', feelings: ['dreamy', 'imaginative', 'restful'], needs: ['rest', 'imagination', 'inner life', 'peace'], tint: { band: 'Rest', pole: 'too much' } },
  Haven: { image: 'mist, a calm lake and warm sand', feelings: ['safe', 'tired', 'soothed'], needs: ['rest', 'safety', 'healing', 'care'], tint: { band: 'Rest', pole: 'too little' } },
  Cinder: { image: 'fire and frost, ash and iron', feelings: ['tense', 'conflicted', 'angry', 'numb'], needs: ['power', 'to be heard', 'release', 'integrity'], tint: { band: 'Safety', pole: 'too much' } },
  Hollow: { image: 'the void, silver web and hunger', feelings: ['empty', 'hungry', 'exhausted', 'cold'], needs: ['nourishment', 'connection', 'to be seen', 'warmth'], tint: { band: 'Connection', pole: 'too little' } },
};

/** One plain sentence about a palette, with the guesses marked as guesses. */
export function describePalette(name: string): string {
  const p = PALETTE_INFO[name];
  if (!p) return '';
  return `${name} is built around ${p.image}. It might point, very roughly, to feelings like ${p.feelings.join(', ')} and needs like ${p.needs.join(', ')}.`;
}
