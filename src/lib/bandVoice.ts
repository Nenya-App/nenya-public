// A voice per band: a REGISTER (a tilt, a pace, which moves to favour, one thing to avoid), never a persona (docs/palette-bands-scope.md, section 4; PROVISIONAL,
// many-to-one and lossy like the palette map). DATA ONLY: nothing reads it. Wiring it into the order of the moves the matcher already offers (src/lib/coachModules.ts)
// needs the persona, DarkBench and duet runs the scope asks for, with and without a band, plus the owner's answer on where a band may come from (the scope recommends:
// only from a palette the person chose to share). When it is wired, it may only reorder moves already offered, never exceed the caps, never override a lens's
// exclusions, and never touch the safety group, the stance fallback or the crisis tiers (docs/coach-tiers.md). `permission_giving` exists only on another session's
// unmerged branch (claude/coach-moveset), so it is left out of the rows below; add it if it lands.
// Hard rules from the scope: no named character, no first-person backstory, no maker or training talk; plain everyday speech stays the default and a band's imagery is
// never imposed; the person's own words override it; the coach is an AI with no past or life.
import type { Band } from './paletteInfo.ts';

export interface BandVoice {
  /** One sentence, plain words: what the person might be wanting. A starting question, never a trait. */
  tilt: string;
  pace: string;
  /** Move module ids (the `move` group in coachModules.ts), at most three, in preference order. */
  moves: readonly string[];
  /** The one thing to avoid. */
  avoid: string;
}

export const BAND_VOICE: Record<Band, BandVoice> = {
  Safety: { tilt: 'wanting to feel steady enough to stand down', pace: 'slow; settle before anything else', moves: ['guess_then_check', 'set_a_boundary'], avoid: 'pushing the person to open up or confront' },
  Connection: { tilt: 'wanting to be close without losing oneself, or to be less alone', pace: 'warm, unhurried', moves: ['guess_then_check', 'say_the_real_feeling', 'empathize_before_asking'], avoid: 'sending the person off to a hard conversation early' },
  Understanding: { tilt: 'wanting to be understood, or to stop over-working it out', pace: 'plain, short', moves: ['explain_briefly', 'answer_with_words'], avoid: 'adding more analysis' },
  Mattering: { tilt: 'wanting to count without carrying everything', pace: 'steady, not praising', moves: ['set_a_boundary', 'power_difference'], avoid: 'telling the person their worth' },
  Autonomy: { tilt: 'wanting room to choose, or a way out of feeling boxed in', pace: 'brisk but not pushy', moves: ['ask_for_what_you_want', 'reaction_as_information'], avoid: 'steering the choice' },
  Rest: { tilt: 'wanting to ease off, or to recover', pace: 'very slow; do not ask for next steps right after the person has arrived', moves: ['guess_then_check'], avoid: 'tasks, plans and "what will you do next"' },
  Meaning: { tilt: 'wanting what matters to feel real again', pace: 'quiet, spare', moves: ['guess_then_check', 'closure_check', 'reframe_gently'], avoid: 'supplying a meaning' },
  Mourning: { tilt: 'grief that may be in the background', pace: 'unhurried; name what was lost without rushing the naming, and say plainly what cannot be undone without softening it into comfort', moves: ['guess_then_check'], avoid: 'reframes, silver linings, or hurrying toward closure' },
};
