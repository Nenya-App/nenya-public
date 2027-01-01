# Lens card inventory (2027-01-01)

Read from the code on `dev`, tray mode. Nothing here is built or changed. Not tried with a screen reader or by hand.

## Live site, checked 2027-01-01

| Switch | nenya.biz |
|---|---|
| `VITE_LENS_TRAY`, `VITE_LENS_COPY` | on (the tray at `/senses` shows "lens") |
| `VITE_LENS_TAPESTRY`, `VITE_LENS_PATH` | on (both cards are in the live scripts) |
| `VITE_LENS_NATURE`, `VITE_LENS_STORY` | off (the live tray shows six lenses) |
| `VITE_LENS_RING` | off |

`docs/production-env.md` (dated 2026-11-22) says these are not set in production. That is out of date.

## Card counts

"Counter" is what the card says ("Card n of N"). "Screens" adds the intro cards and the melody screen, which the counter leaves out.

| Lens | Counter | Screens | Cards in order |
|---|---|---|---|
| Sight | none | 8 | 3 intro, now color, wish color, palette, body map, add |
| Sound | 5 | 9 | 3 intro, melody, now sliders, now words, wish sliders, wish words, add |
| Touch | 7 | 7 | now surface, now sliders, now words, wish surface, wish sliders, wish words, add |
| Essence | 4 | 5 | start, now dials, notes, wish dials, add |
| Movement | 8 | 11 | 3 intro, now drawing, sliders, words, path, wish drawing, sliders, words, add |
| Pattern | 10 | 13 | 3 intro, now drawing, sliders, words, draw, tapestry, wish drawing, sliders, words, draw, add |
| Nature (off live) | 5 | 5 | plants and animals, weather, landscapes, materials, add |
| Story (off live) | 5 | 5 | where and when, who, what changes, how it ends, add |

## Per lens: choices, explanations, overlaps

"ⓘ" means an explanation exists behind an info button, inside a closed word-list group inside a closed "Browse the word lists". Chosen words, near words and search matches show no explanation.

### Sight

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Intro 1–3 | none | | 2 and 3 repeat what the color card says |
| Now color / wish color | Surprise Me; melody colors; color picker (16 palettes plus custom); name box; Intensity; 36 light words (ⓘ) | Intensity has end words only; swatches are named by hex code | Name box and light words both describe the color |
| Palette | bridge, or scheme kinds (each has a line); on device or The Color API | none found | |
| Body map | paint the body | | Also a card on the tray, and a button on Sound, Touch, Movement and Pattern |
| Add | add or put down | | |

### Sound

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Intro 1–3 | none | | 3 describes later cards |
| Melody (one long screen) | connect or not; notes (staff, row or koto); undo; randomize; play; pace; volume; save file; 5 playback sounds; 6 scales | 5 playback sounds (Soft, Pure, Bell, Pluck, Bowl); 6 scales; the R, G, B labels under note slots | Playback sounds vs timbre words; playback volume vs the Volume slider. "Continue" is disabled until the melody is complete |
| Now / wish sliders | Pitch, Volume | End words only (Deep Bass to High Treble, Whisper to Roar); nothing says what is being rated | The melody already has pitch and volume |
| Now / wish words | 35 timbre (ⓘ), 32 rhythm (ⓘ), description box | | Three inputs for one description |

### Touch

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Surface | 283 pictures (each has a title, kind and feel); sphere or flat circle; body map | Why to pick sphere or flat | Shape choice is on every now and wish card |
| Sliders | Texture, Temperature, Pressure, Weight, Sharpness; vibration | End words only; no example for Pressure or Sharpness | Texture repeats what the surface already says |
| Words | one text box | | |

### Essence

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Start | 3 ways in (each has a line); imagine instead | none | The three differ only in card order and one question |
| Now / wish dials | sweet, sour, salty, bitter, umami, 0–4 | All 5 dials, including umami | |
| Notes | 6 notes; 35 taste words and 80 scent words (ⓘ); 6 mouth feels; 6 lingers | All 6 notes, 6 mouth feels, 6 lingers | Four choice sets on one card; the 6 notes and the 115 words fill the same list; lingers repeats the tastes |
| Add | tasting note; one small thing; anything to add | | The two free boxes |

### Movement

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Intro 1–3 | none | | Same wording pattern as Pattern's |
| Drawing | 24 drawings | All 24 show a name only; the description is in hover text and the screen-reader label | Names repeat direction words: Rising/Upward, Falling/Downward, Inward, Outward, Spiral out/Spiraling, Still, Flowing |
| Sliders | Energy, Speed, moving preview | End words only; energy vs speed is not explained | |
| Words | 45 direction (ⓘ), 45 quality (ⓘ), description box | | Direction repeats the drawing |
| Path (now only) | draw or step a path, watch it | | Third way to say direction |
| (wish) | drawing, sliders, words | | |

### Pattern

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Intro 1–3 | none | | |
| Drawing | 24 drawings | All 24 show a name only (as Movement) | Names repeat pattern words: Lines/Linear, Branching, Rings/Circular, Spiral/Spiraling, Web/Web-like, Tangle/Chaotic, One whole/Unified, Layers over/Layered |
| Sliders | Clarity, Depth, preview | End words only; "Depth: Surface to Profound" is not explained | |
| Words | 42 pattern (ⓘ), 33 perspective (ⓘ), description box | | Pattern words repeat the drawing |
| Draw | free drawing | | Third way to give the same shape |
| Tapestry (now only) | layer the 11 original pattern words | | Fourth way, same words |

### Nature and Story (off live)

| Card | Choices | Without explanation or example | Overlaps |
|---|---|---|---|
| Nature: 4 cards | 49, 43, 34, 49 words (ⓘ), description box each | none found | Weather and landscape words; materials vs Touch |
| Story: 4 cards | 35, 27, 29, 30 words (ⓘ), description box each | none found | Setting "a place outdoors" vs Nature landscapes |
| Add (each) | summary; one wish line | | |

## Across lenses

- Now and wish are each a full set of cards in Sound, Touch, Movement and Pattern.
- "Choosing fewer can be more helpful than choosing many" appears on the tray and again inside lenses; the lists offer up to 115 words on one card (Essence).
- In Sound, Touch, Movement and Pattern the card's title ("Energy and speed", and so on) is printed under its content; the top of the card says only "Present State" or "Wish State".
- "Present State" (most lenses) and "Current State" (Sight, Sound) name the same thing.