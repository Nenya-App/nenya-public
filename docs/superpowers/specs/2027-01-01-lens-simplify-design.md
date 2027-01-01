# Simpler lenses: design (2027-01-01)

**Status: approved by the owner, 2027-01-01. Pattern and the tapestry are built behind `VITE_LENS_SIMPLE`; they are not on the live site and have not been checked in a browser. The other seven lenses are not built.** Card-by-card facts behind it: `docs/lens-card-inventory.md`.

## Intent

The owner: the lenses are "overly complicated which makes them inaccessible", with unexplained choices and up to 10 cards, several redundant. Every lens becomes three cards, and every choice is explained or exemplified.

## Goals and non-goals

- Three cards per lens: Now, Wish, Add.
- One main choice on Now and on Wish; everything else closed under "More".
- Every choice has a visible line of text, not hover text and not only an info button.
- WCAG 2.2 AAA: real radios or checkboxes with a label and description, targets 44 px or larger, animation can be paused and stops under reduced motion, nothing carried by color or picture alone.
- Not in scope: new lenses, the tray, the coach, the older flow with the tray switched off.
- No claim of clinical review or benefit; no translation.

## Approaches

Card shape: **3 cards (chosen)**; 2 cards (now and wish together: fewer steps, longer card); 5 cards (separate words cards: shorter cards, more steps).

How to build (builder's call, not the owner's decision): one shared three-card component fed by a definition per lens, as Nature and Story already work (`WordCardLens.tsx`). The other way, editing each page in place, keeps seven separate layouts.

## The shared shape

| Card | Contents |
|---|---|
| 1. Now | heading as a question; one opening line; 8 choices with examples; "More" (closed) |
| 2. Wish | the same 8 choices and "More" |
| 3. Add | what was chosen, in words; Add to my report / Put this down |

- The three intro cards go. The card counter reads "Card n of 3".
- Sight takes one color per state and Touch one surface, as their saved data does now. The other lenses take any number, with the existing three-choice soft limit. Nothing is required, including in Sound.
- "Put this down" stays in the header. The heading is at the top of the card.
- "Now" and "Wish" are the only names for the two states.
- The body map buttons and the Sight body map card go. The map stays on the tray.

## Main choices (new wording for the owner to correct)

| Lens | Now question | Choices: example |
|---|---|---|
| Sight | What color is it? | Deep blue: the sea at dusk. Soft green: new leaves. Warm yellow: a lamp in a window. Orange: embers. Red: a ripe berry. Purple: a violet. Grey: an overcast sky. Near black: a night with no moon. Also "Any other color" and "Surprise me" |
| Sound | What does it sound like? | Warm: a cello played low. Bright: a small bell. Hollow: tapping an empty jar. Breathy: air through a flute. Metallic: keys jangling. Steady: a clock ticking. Flowing: a stream. Irregular: rain on a roof |
| Touch | What would it feel like to touch? | Eight surface pictures. Cotton: a worn T-shirt. Denim: jeans. Bark: a tree trunk. Marble: a cool countertop. Sand: a dry beach. Grass: a lawn underfoot. Snow: a fresh drift. Gravel: a driveway |
| Essence | What is its flavor or scent? | Sweet: honeysuckle. Sharp: lemon peel. Salty: sea air. Bitter: orange pith. Smoky: a campfire. Earthy: soil after rain. Floral: a garden in bloom. Green: cut grass |
| Movement | How is it moving? | Drawings. Rising: steam going up. Falling: a leaf dropping. Swaying: a branch in wind. Spiral out: a shell's curl opening. Pushing: leaning into a door. Scattering: seeds blown off. Held fast: a tight knot. Still: a pond with no wind |
| Pattern | What shape does your thinking have? | Drawings. Lines: furrows in a field. Branching: a river splitting. Rings: ripples from a stone. Spiral: a snail shell. Web: a spider's web. Tangle: knotted string. Cracked: dry mud. One whole: a full moon |
| Nature (off live) | If it were something in nature, what would it be? | Eight words from the existing nature lists, two from each, with their existing descriptions |
| Story (off live) | What is happening? | Eight words from the "what changes" list with their existing descriptions, including "Nothing changes" |

Wish asks the same thing as "What would you like it to be?" in the lens's own words.

Essence examples are smells and places, not meals, because `src/lib/flavour.ts` says no food or hunger language. "Lemon peel" and "orange pith" are the closest to food; the owner may swap them.

## Under "More", per lens

| Lens | Kept under "More" | Removed |
|---|---|---|
| Sight | name box; intensity; light words; full color picker; palette (Wish card only) | body map |
| Sound | "Make a melody" (compose, playback sounds, scales, save file); pitch and volume; all timbre and rhythm words; own words box | R, G, B labels; the "Continue" that needed a finished melody; body map |
| Touch | all 283 surfaces; 5 sliders; vibration; own words box | sphere or flat circle choice (always a sphere); body map |
| Essence | 5 taste dials and the five-pointed figure; all taste and scent words; own words box | the "start from" card with its "Need an idea?" prompts; the 6 note checkboxes (citrus, toasted and herbal are not among the 8; Citrus and Herbal remain in the scent words); mouth feel; what lingers; "anything to change or add" |
| Movement | all 24 drawings; energy; speed; quality words; drawing pad; path (Now only); own words box | direction words (the drawings cover them); body map |
| Pattern | all 24 drawings; clarity; depth; perspective words; drawing pad; tapestry (Now only); own words box | pattern words (the drawings cover them); body map |
| Nature, Story | the full lists, grouped by the former four topics; own words box | the separate topic cards; the typed wish line (the Wish card replaces it) |

Every item under "More" gets one visible line as well:
- Sliders get an example at each end (for example Intensity: "Faint: a candle across a room. Strong: noon sun").
- The 5 playback sounds and 6 scales get one factual sentence each, written from `src/lib/audio.ts`.
- All 24 drawings show their existing description under the name.
- Word lists show each word's existing description beside it instead of behind an info button.

All of these sentences are listed for the owner to correct before they go on the live site.

## The Add card, where it differs

| Lens | Add card also has |
|---|---|
| Essence | the editable tasting note, filled from the chosen flavors, and "one small thing" to try today |
| Nature, Story | the editable summary box |
| Others | nothing more |

## Tapestry

The current patterns do not match their words (spiral draws as rays, fractal as dots, unified as a solid block), and each solid layer hides all but a 14 px edge of the ones under it.

- Each layer uses the existing Pattern drawing: Linear = Lines, Branching = Branching, Circular = Rings, Layered = Layers over, Web-like = Web, Crystalline = Honeycomb, Fractal = Triangles in triangles, Spiraling = Spiral, Fragmented = Cracked, Chaotic = Tangle, Unified = One whole.
- Layers are see-through, each smaller than the one below, so all stay visible.
- Layers draw themselves as the drawings already do; pause button and reduced motion as now.
- Saved tapestry data is unchanged. The PDF thumbnail (`nenyaPdfReport.ts`) uses the same drawings. The simple Pattern lens's slider preview shows the chosen drawing (the first one, if several); `PATTERN_BG` is unchanged, for the old page.

## Data, report and Terms

- Existing saved keys are kept for everything that stays, so drafts read as before.
- Removed inputs are still read and still printed in a report if a saved draft holds them.
- New saved fields: Essence needs a list of flavors for Now and one for Wish; Nature and Story need Wish choices. The clean functions (`cleanV2`, `cleanWordCards`) drop unknown keys, so both are extended. The new words are printed in the report and passed to the coach handoff.
- Untouched inputs are left out of the report: an unchosen Sight color (today it is saved as black or white, and stays saved that way so drafts restore), untouched Essence dials (no "nothing yet" or "Started from" lines), and a melody the person did not open.
- Nothing new is counted or sent on its own. The Terms say lens totals are counted per lens; that is unchanged. The builder checks the Terms, `docs/device-memory.md` and `docs/data-register.md` against the Essence field before release.

## Sound's melody

- "Make a melody" sits under "More" on the Now card; one six-note melody covers both states.
- It is in the report only when the person opened it and played or changed it.
- The `melody` array is always saved (empty when unused), because Edit restores Sound only when it is there. "Bring this to Sight" stays with the melody.
- "Start from my melody's colors" stays under "More" in Sight.

## What the builder must wire

- The Movement preview takes its direction from the direction words, which go away: each drawing is given a direction.
- The description and summary boxes fill from words only today: they fill from the main choices too.
- The Essence tasting note is built from the dials and notes today: it is built from the chosen flavors, then any dials set.
- Tests match the current page text, so the old pages stay behind the switch rather than being edited in place.
- `VITE_LENS_SIMPLE` needs the tray on. It does not turn Nature or Story on.
- Nature and Story have one "own words" box per state; a saved draft's four topic boxes are still printed.

## Release

- Behind a new switch, `VITE_LENS_SIMPLE`: on for dev, off on the live site until the owner has looked.
- One lens at a time, Pattern first, then Movement, Sound, Touch, Essence, Sight, Nature, Story.
- Checked by `npm run check`. No browser checks unless the owner asks.

## New wording to check (Pattern)

Copied from the code. Wording the old pages already had is not listed, except "In your own words", which other pages use and is new on this lens. Text in {braces} is filled with the person's choices.

Headings and lines:
- "Now"
- "Wish"
- "What shape does your thinking have?"
- "What shape would you like it to have?"
- "Pick any that are close, or none. Imagining works."
- "What you chose"

The eight main drawings (name: example):
- "Lines": "furrows in a field"
- "Branching": "a river splitting"
- "Rings": "ripples from a stone"
- "Spiral": "a snail shell"
- "Web": "a spider's web"
- "Tangle": "knotted string"
- "Cracked": "dry mud"
- "One whole": "a full moon"

Under "More":
- "More"
- "All drawings"
- "Foggy: a misted window"
- "Crystal clear: clean glass"
- "Surface: the first thing that comes to mind"
- "Profound: turned over many times"
- "A blank space for a shape of your own. If you add this lens, the picture is saved with it."
- "In your own words"
- "This box fills with what you choose until you write in it."

On the Add card:
- "Nothing chosen"
- "Drawings: {names}"
- "Perspective: {words}"
- "Chosen earlier: {words}"
- "Clarity: {word}"
- "Depth: {word}"
- "A drawing of your own"
- "In your own words: {text}"
- "Tapestry: {words}"

In the report (review page, downloads and what may be brought to the coach), above the answers of a state that has no pattern words:
- "Now Pattern:"
- "Wish Pattern:"
