# Scope: needs as bands, a rough "tint hint" for the palettes

**Status: scoping only (written 2026-11-21). Nothing is built, no code or wording changes.** This is a deliberately lossy first guess, and nothing more. It is the owner's working draft, turned into a scope against what the repo does today. The draft was written in conversation, not from the repo; every row marked PROVISIONAL needs the owner's confirmation.

**Build status (2026-12-20, branch `claude/palette-bands-build`, not merged, not pushed):** the map, the plain-word band text, the hint in `buildContext`, a draft Terms sentence and the band voice data are built, everything off. The hint is behind `VITE_PALETTE_BANDS` (unset; row in `docs/production-env.md`); the voice is data only (`src/lib/bandVoice.ts`) and nothing reads it. Still the owner's: confirming every map row and band name, approving the Terms sentence (a draft, shown only with the switch on) and the date move, and everything in section 5. Tests: `tests/palette-bands.test.mjs`, `tests/band-voice.test.mjs`. Nothing was run with a transcript, a person or a browser.

**What the "tint hint" is:** a few plain words about each palette, given to the coach model as background, and only when a visitor has chosen to bring part of a report. It is not shown to visitors as a reading, never spoken as a label, never a score, and never a diagnosis. The palettes keep their outward names. "No colour has a fixed meaning; this is not a scientific or medical instrument" stays public wording.

## 1. What exists today (checked in the code, 2026-11-21)

- **Sixteen palettes, sixteen outward names** (`src/lib/paletteNames.ts`): Sky, Starlight, Tide, Soft Rain, Craft, Greenwood, Blossom, Twilight, Tapestry, Stride, Ember, Rhythm, Reverie, Haven, Cinder, Hollow. Internal ids keep the older names (Tolkien names, used as codenames in the code and tests). `Morgoth` is a second id for Hollow, kept for the colour picker. Each palette has six colours (`valarColors` in `src/app/components/ValarBreathingLogo.tsx`; `docs/valar-color-palettes.md` must match it).
- **Per-palette notes** (`src/lib/paletteInfo.ts`): for each outward name, an `image`, a few `feelings` and a few `needs`, written by hand on 2026-11-09. The file's own comment says they are "rudimentary guesses, offered as questions, never as readings". `describePalette(name)` turns them into one sentence: "X is built around … It might point, very roughly, to feelings like … and needs like …". The feelings and needs words follow the CNVC Feelings and Needs Inventory (credited and linked in `ATTRIBUTIONS.md`, on the About NVC page, and in `src/lib/feelingsNeeds.ts`).
- **How the notes reach the coach** (`src/lib/reportFragments.ts`, `src/lib/reportShare.ts`): only when a visitor chooses to bring part of a report. `buildContext` builds one plain-text summary: a machine-readable header (palette names, whether any colour was the person's own, sections), the chosen pieces word for word, then "About the palettes named above (starting points, not measurements; these are rough guesses, to be offered as questions)" with `describePalette` for each palette named. Colours also get plain-word descriptions (`ColorWords`, from `src/lib/colorNames.ts`). Nothing is chosen by default, and the page shows the exact words that would go. The shared text is capped at 2,500 characters (`MAX_SHARED_CHARS`). The server rebuilds the opening message only from the whitelisted header, so a forged header changes nothing but which palette names appear in the opening.
- **The sixteen "archetypes of need" on the Pantheon page** (`src/app/components/about/PantheonOfNeeds.tsx`) have their own per-palette `individualFocus`, `communalFocus`, `individualNeed` and `communalNeed` text. That page is public and is not part of the hand-off. It is a separate body of wording that any band map would sit beside, and it would need a read-through for consistency before anyone relies on a map (not done here).
- **Where "not a measurement" is already said publicly:** the Terms, section "Bringing parts of a report" (under Section 15, the coach demo): "Nenya's palettes are starting points, not a scientific or medical instrument, and no color has a fixed meaning." Also in the Terms' wording that for a colour "those words name its palette and add a short note about it (an image, and a few rough guesses at feelings and needs, written by us)". `docs/valar-color-palettes.md` says it too, and `tests/report-share.test.mts` checks it in code (see section 7).
- **What the visitor sees:** the report-sharing page shows "the exact words that would be sent". Today that includes the palette notes. This matters below: a hint added to what the model receives would, under that promise, be shown too.

## 2. Bands and the gravity well

**Decided by the owner on 2026-11-21 (see the Decision line below); the analysis is kept so the reasoning can be read.**

**(1) What the gravity well is in ICARUS-VOLT v4.2, in plain words.** The v4.2 definitions file (`ICARUS_VOLT_Complete_Definitions_v4_2.md`) does not define the gravity well itself. It lists it in a heading ("Gradient, Epicentre, Event Horizon, Gravity Well, Multi-Field Interference, Differential Capture") with the note "Unchanged from v4.1". The definition is in v4.1 (`…_v4_1.md`, "The Gravity Well (High-G Position)"): the further an agent sits from the centre of a field, the faster it burns energy doing the same work. The file's own phrase is "the tax that structural marginalization places on every action". In v4.2's summary table this appears as "resource depletion coupling", scaled by the agent's position in the field. v4 adds that trust is "the structural workaround" for the well. So, in plain speech: the well is about where someone stands and what that costs them per action. It is a structural, positional effect, and it says nothing about which need is involved.

**(2) How the bands differ.**

| | Gravity well | Bands |
|---|---|---|
| Where it comes from | The owner's framework: a mechanism about position and cost | The needs inventory, cut by failure shape: two needs share a band if their excess failures share a shape |
| What it cuts | How hard things are, given where a person stands | What kind of need is in play, and which way it can go wrong (too much, too little) |
| Shape | One dimension (position, with a cost that rises) | Eight spectra, each with two failure poles |
| Cannot answer | Which need is at stake | How costly acting on it is |

They were not derived from each other, so they are an orthogonal cut. The owner's own character notes list each archetype's orientation and its standing in the field as separate entries, which also points to "alongside". A person far out in the well may show the deficit pole of several bands at once, but that is a correlation, not an identity.

**(3) The options.**

- **(a) Bands replace the gravity well.** *Palettes:* no effect (the hint only carries a band). *Coach hint:* unchanged. *Docs:* the framework's cost-of-position idea is dropped or rewritten. This loses something the bands do not carry, so I would not choose it.
- **(b) Bands sit above the gravity well.** Read narrowly: bands are the first, coarse question ("which need?") and the well a second, structural one ("how costly is it to meet it, from here?"). *Palettes:* still carry only a band. *Coach hint:* the same; the well is never mentioned. *Docs:* a short note in the framework papers saying how they relate. Note that "above" suggests a hierarchy the two do not really have. "Alongside" is more accurate.
- **(c) They are the same concept under a second name.** *Palettes:* no change. *Docs:* one name has to go. I do not see support for this in the definitions: one is a position cost, the other a list of kinds.

**(4) Recommendation.** Neither (a) nor (c). Take **(b), read narrowly and renamed in your head as "alongside"**: two different questions that do not share a map. Concretely: the bands are the only thing the palette hint carries; the gravity well stays in the framework papers and never touches the palettes or the coach's hint; one sentence in each document says the other exists and that they were derived separately. If you prefer a plain fourth option, "(d) keep them separate and say nothing more", it costs no more and is also safe for the hint.

**(5) Decision (owner):** 2026-11-21, in chat: the gravity well is **dropped for now from the palette hint**, and **will be included as a module via ICARUS** instead. (Recorded by this session from the owner's message; the owner may reword it.)

What that means in practice: the palette hint carries bands only and never mentions the gravity well (this is the "alongside, not above or the same" reading, so nothing in the hint depends on it). The gravity well becomes a coach **lens module** (the existing ICARUS-based group in `src/lib/coachModules.ts`, scoped in `docs/coach-modules-scope.md`, "Frameworks to modules"), matched by what the person says, not by a colour. A working id could be `position_cost` (in plain speech: the further someone stands from the centre of a situation, the more each ordinary action costs them). It is not designed or written here. It sits beside the lens modules already there (`reserves`, `legitimacy`, `field_cost`), and the coach would never name the framework unless asked.

With the line filled, a later palette-projection document may be written. This scope does not write it.

**Reopened by the owner, 2026-12-21, in chat:** "Let's revert to option B for the palettes with the gravity well - which could be its own component of the visual gateway, representing the challenging state they are trying to get out of - sort of a rebuild of the 'present state'. This also gives a spatial element to the visual picker." (Recorded by this session from the owner's message; the owner may reword it.)

What this changes, and what it does not:
- It reverses the 2026-11-21 line above ("dropped for now from the palette hint, and included as a module via ICARUS instead") in one respect: the gravity well comes back, as part of the **Sight lens**, not as a hint to the coach. The coach hint still carries a band and never mentions the well; the scope's own reading of option (b), "alongside, not above or the same", is unchanged.
- The Sight lens today asks for two colours: where you are now, and how you wish to feel (`SightGatewayPage.tsx`, the sixteen palettes or a custom colour). The idea is that "where you are now" gets a spatial home: the challenging state the person is trying to get out of, drawn as a position relative to a well, so the picker has a place (near, far, in, out) and not only a colour.
- Not designed. Nothing is built, and nothing reads this. The open questions are in the owner's chat reply, and are written here once answered.
- Still bound by the page's rules: no measured benefit is claimed, nothing is stored or sent, and the well is a picture the person arranges, not a reading of the person.

**Answers (owner, 2026-12-21, by question card):**
1. **Shape of the spatial part: the person places their own point.** A simple field with a well in it; the person drags a marker to show how deep in it they feel, and the "now" colour sits there. Nothing is read from where they put it. (To settle in the build: a keyboard and screen-reader way to place the marker, since a drag alone would fail the AAA goal. The steps-plus-picture option was not chosen, so this needs its own answer.)
2. **Link to the palette: only show where they stand.** The well is a picture beside the colour; the palette picker works as it does today. Depth does not choose a band pole, and nothing is inferred from it.


## 3. The proposal: a rough, lossy tint hint

### The eight bands (the draft's, confirm or correct every name)

Each band is named for its middle and has two failure poles. The count is a claim about coverage, not about reality.

| Band | Too much | Too little |
|---|---|---|
| Safety | guarded past need, cannot stand down | unprotected, no floor |
| Connection | no separate self | alone |
| Understanding | working it out as a way to keep distance | being misread |
| Mattering | indispensable, carrying everything | interchangeable |
| Autonomy | choice without commitment | boxed in, no move available |
| Rest | switching off, rest as absence | running on empty |
| Meaning | importance inflated | nothing seems to matter |
| Mourning | staying inside the loss | the loss skipped, unfelt |

The draft's clinical pole names (hypervigilance, enmeshment, over-interpretation, over-functioning, detachment, dissociation, grandiosity) read as diagnoses. **Anything the model sees should use plain words like those above, never the clinical terms.** The clinical names may stay in private framework papers.

### Redesign 2: every band has two poles, and every pole has a palette (2026-11-21)

**Owner's instruction:** all of the bands should have poles *and* palettes; that is the point of using colour and a spectrum at all. Sixteen palettes and eight bands give exactly two palettes per band, so the structure fits: **each band is a spectrum with one palette at each end** (too much, too little), and the band's middle is the blend between its two palettes. No palette is "the middle" any more, and no band is left without a palette.

**How the map was made.** The palettes are archetypes with a character: Tolkien's figure, as rewritten in the owner's own, unpublished mythology (a design layer under the palettes; none of it is quoted or named in the repo, and the Tolkien names are codenames only). In the owner's character notes (kept outside the repo; detail in the shared notes folder) each archetype has what it moves toward and what it tends to miss. A band came from what a palette moves toward, and the pole from what it tends to miss. Where a character has no recorded blind spot, I had to choose a pole to fit the two-per-band structure; those rows are marked weak.

| Band | Too much | Palette | Too little | Palette |
|---|---|---|---|---|
| Safety | guarded past need, cannot stand down | **Cinder** (Melkor): tense, wary, armoured (it begins as feeling exposed and unconfirmed; the armour is the excess) | unprotected, no floor | **Greenwood** (Yavanna): gives herself fully, and the help arrives a moment late |
| Connection | no separate self | **Blossom** (Vána): opens to everything alive, no filter | alone | **Hollow** (Ungoliant): a wound with no contact that waits for it |
| Understanding | working it out as a way to keep distance | **Starlight** (Varda): names everything exactly, with certainty, and the name comes before the evidence | being misread | **Stride** (Oromë): reads what is really there, and is not heard |
| Mattering | indispensable, carrying everything | **Ember** (Tulkas): always helps, with full strength | interchangeable | **Tapestry** (Vairë): the cost of holding the thread in tension is never asked about; nobody turns the cloth over |
| Autonomy | choice without commitment | **Sky** (Manwë): perspective and detachment (the code's own words for it) | boxed in, no move available | **Tide** (Ulmo): when it meets cold it is held in place and used (arrested); in a room that decides things it stays present and silent |
| Rest | switching off, rest as absence | **Reverie** (Irmo): dream and withdrawal | running on empty | **Haven** (Estë): where the tired go; the owner names its failure modes: failure to launch or act, or acting compulsively or impulsively. See below |
| Meaning | importance inflated | **Craft** (Aulë): towers of impossible ambition; moved by being told he is the greatest; cannot stay and be still when making cannot help | nothing seems to matter | **Rhythm** (Nessa): moves for its own sake, aimed at nothing beyond itself |
| Mourning | staying inside the loss | **Soft Rain** (Nienna): grief held, beautiful, unconverting | the loss stated but not felt | **Twilight** (Mandos): speaks first, plainly, without softening; what he says becomes the fixed account. Medium. |

All 16 palettes appear once. PROVISIONAL on every row.

**Confidence (revised after a deeper reading, below):** strong for Cinder, Blossom, Hollow, Ember, Sky, Soft Rain, Greenwood, Craft, Tapestry and Reverie. Medium for Starlight, Stride, Rhythm, Tide, Haven (two-sided; see below) and Twilight. Nothing is weak any more, but two rows have a real alternative (see below). The owner should still correct any row first that does not feel right.

### What a deeper reading of the failure modes found (2026-11-21)

I read beyond the profiles (the owner's dream records and notes) for how each archetype is implied to fail. Plainly: **in the owner's mythology the failures of the tending figures are mostly about cost that goes unseen**, not about doing harm. That changed three rows and sharpened others.

- **Moved:** Tapestry (Vairë) to Mattering-too-little (nobody has ever asked what it costs to hold the thread in tension; the work is invisible). Tide (Ulmo) to Autonomy-too-little (it is held in place by cold and used, without choosing; its steadiness goes unnoticed because it never varies). Rhythm (Nessa) to Meaning-too-little (motion "aimed at nothing beyond itself"). These replace the two weak rows.
- **Confirmed with a mechanism:** Soft Rain (Nienna): the grief is heard as beauty, not as information, so nobody asks what it is telling them; and it comes before the event (grieving a loss that has not yet happened). That is the draft's "heard as art, not as warning", and it is the palette's own implied failure. Reverie (Irmo, with Haven): the stillness can become "stopped being there".
- **Real alternatives, owner to choose:** *Stride (Oromë):* its readings go unheard (Understanding-too-little), but the reading is also joy for its own sake, with the pursuit only a reason to read (Understanding-too-much). *Ember (Tulkas):* always helps (Mattering-too-much), and the drone image is used up and then expelled (Mattering-too-little). Both fit the band; the question is only which pole.
- **Two meanings of "pole".** A pole can mean what the character fails at, or what a person lacks when they reach for that palette (the vision-lens reading: a wished-for state). The map uses the character's failure. Haven partly follows the second reading (its notes say "tired"), though the owner has now named failure modes for it too. The owner should say which rule governs, since it decides how the hint is worded.
- **Haven's failure modes (owner, 2026-11-21).** The owner says Haven does have failure modes: **failure to launch or to act** (the refuge that is never left), and **acting compulsively or impulsively** (leaving, or acting, before the restoring has happened). I had written that its character had none recorded; the owner's reading replaces that. The two modes point opposite ways inside the Rest band: staying too long sits near "rest as absence" (too much), and compulsive or impulsive action sits near "running on empty" (too little). So Haven is two-sided. For now it stays at Rest-too-little, with compulsive or impulsive acting as the pole it carries and failure to launch as its other face, shared with Reverie. **Owner decision:** does Haven carry *both* modes (the one two-sided palette), or should they be split, with Haven taking failure to launch (too much) and impulsive acting going to Rhythm (pure motion without deliberation, cannot be still)? The split would leave Reverie without its pole and needing a new home, so I have not made it.
- **Second pass (after reading the synthesis chapters, the council and mending chapters, and the remaining records):**
  - **Starlight:** the certainty comes from being the first and knowing the family best; the naming comes before the evidence, and its beauty suspends examination. Strong for Understanding-too-much.
  - **Craft:** love expressed only through making, flight into work when making cannot help, moved by flattery ("the greatest"). Fits Meaning-too-much, and also Mattering-too-much; I kept Meaning because Ember already holds Mattering-too-much.
  - **Cinder:** it begins as feeling exposed and unconfirmed, with no one to say nothing was lacking, and becomes armour. So Safety-too-much, with Mattering-too-little (unrecognized) as a real alternative.
  - **Greenwood:** gives herself fully and pays for it, and runs too late. Strengthens Safety-too-little (no floor).
  - **Tide:** present and silent in the one room that decides things, and used when cold arrives. Strengthens Autonomy-too-little.
  - **Twilight:** speaks first, without softening, and what he says becomes the fixed account: the stated-not-carried end of Mourning. The risk is that it closes the question. Medium.
  - **Soft Rain:** in the full text her unarmoured staying-with is what finally does the mending; the failure is that her grief is heard as beauty and not as information, and that it comes before the event. The pole is about how the grief is heard, not the grieving.
  - **Not read:** the Entwives, Mairon and Smallest Bee records, most chapters in full, the separate "Oldest Misunderstanding" draft and the PDF of the full manuscript.
- **What this means for the coach (a register note, not a rule):** where the failure is unseen cost, the coach's tilt is to notice the cost plainly and not to praise or reassure.

**Why Mourning works as a pair.** The draft says Mourning's two ends differ in kind: the excess is a style, the deficit is an absence. Soft Rain (a style of grief, held beautifully) and Twilight (a flat statement of the fact with nothing felt) carry that asymmetry in the palettes themselves. Twilight's character is only implied in the owner's notes, so that row is built from the implied description (the keeper of what was, a plain statement of what cannot be undone, speaking only when needed). The risk to confirm: Twilight's plainness could be heard as finality. The draft's own Cinder/Hollow pair now sits in Safety and Connection, as two wounds (one armed, one alone), not as a grief axis.

**Agreement with the draft:** only Starlight (Understanding) and Reverie and Haven (Rest) keep the draft's band. Every other row differs, because the draft assigned palettes to bands by guess and this map assigns them by character and by the two-per-band rule. **Safety vs Autonomy is closed**: Stride, Ember and Rhythm are no longer one row (Understanding, Mattering, Mattering), and Safety has Cinder and Greenwood.

**Counts checked:** sixteen palettes, all names matching `paletteNames.ts`; the draft's "sixteen archetypes across seven palettes" should read sixteen palettes in seven groups.

**What this does to the hint.** The hint says which end of which band a colour sits toward and what that end is like, in plain words, about the colour as a starting question and never as a trait of the person. The band's middle (the blend) is not named or sent.

**What I could not verify:** the "tends to miss" entries are my short summaries of long profiles. Read each row against its profile. Nothing is tested with a transcript or a person.

### Data shape

A new field beside the existing notes in `src/lib/paletteInfo.ts`, for example:

```
tint: { band: 'Autonomy', pole: 'too much' | 'too little' }
```

Both parts are required for every palette: no empty value and no "middle". A separate small map of plain-word text per band and pole sits next to it. Nothing about it is exported to the page or the server anywhere but `buildContext`.

### Where the hint may reach the model, and where it must not

- **May:** one place only: the existing optional report hand-off (`buildContext`), after the palette notes, and only for palettes the visitor chose to bring.
- **A finding that needs an owner decision.** The Terms and the sharing page say the visitor sees "the exact words that would be sent". Any hint the model receives through this route is therefore also shown to the visitor in the preview. That is correct and honest, but it conflicts with "never shown to visitors as a reading". **[Correction 2026-12-20: in the build the preview label carries it. The note appears in the "exact words that would be sent" preview as a plain, hedged background note to the coach (option 1 below), so nothing the model sees is hidden; it is not shown as a result or reading about the person. Whether this fully answers the conflict is for the owner.]** Two ways to reconcile:
  1. **Show it, as a plain, labelled note to the coach** ("a very rough, unproven background note; it may be wrong"), so that nothing the model sees is hidden. Recommended; it keeps the existing promise.
  2. **Add it silently on the server.** I recommend against: it would break "the exact words that would be sent".
  A third path needs no new channel at all: choose the existing `needs` words per palette so they already carry the band, and add nothing. That is the least risky first step.
- **Must not:** appear in what a visitor sees as a result or reading about themselves; be spoken to the visitor by name as a band or a category; be a score, level or label; be stored, counted, or put in a transcript as a reading (the signed transcript already includes the shared text; a hint inside it would appear there, which is a reason to keep its wording as a hedged background note and not a conclusion); be sent when no report was brought; apply to a colour the visitor chose themselves, or to a palette they generated (those are "colours of the person's own"). **[Correction 2026-12-20: this line and the section 4 recommendation ("only for a colour the person chose themselves and chose to share") conflict. The build follows this line: the hint applies to named palettes only, and a custom or generated colour gets none (`custom` in `src/lib/reportFragments.ts`; `bandNote` in `src/lib/paletteBands.ts`). The owner must settle which of the two is meant; nothing here decides it.]**
- **Plain wording of the hint, for the model** (shape, not final text): "Very rough background only, not a finding and possibly wrong: this palette sits toward the *{too much / too little}* end of the wish for *{plain need}*, which can look like *{plain pole}*. Do not tell the person this. Ask, do not tell."

### Beyond the hint: the picker, the breathing animation and site styles (owner, 2026-11-21)

The owner's note: the new palettes derived from this structure will go into the palette picker and inform the breathing animation, and could eventually become "styles" visitors choose across the site. This is a **separate, visitor-facing change** from the tint hint, and it is recorded here only so the structure is built to allow it. Nothing about it is designed or built here.

- **What is shared today.** The six colours per palette in `valarColors` (`src/app/components/ValarBreathingLogo.tsx`) feed the breathing logo, the gem, the Pantheon page and the colour picker (`docs/valar-color-palettes.md`; its "checked: all 96 hexes" note and `tests/palette-names.test.mjs` pin them). New palettes mean changing that one source and its doc together, with the names and tests following.
- **What the structure offers.** Each band is a spectrum with a palette at each end, so a new palette can be "between the ends" of a band (the blend), as well as at one end. That is the idea of using colour as a spectrum. It is also where the hint must stay separate: a blend a visitor picks is a visual choice, never evidence of a band.
- **Rules that carry over.** No colour has a fixed meaning; a picked palette or a chosen site style is never read as a band and never sent to the model as one (the hint stays limited to the optional report hand-off, section 3). A site style is a preference kept on the device only. The sixteen outward names stay.
- **What a visitor-facing change must also pass** (not checked here): colour-blind distinctness and contrast (the existing check in `docs/valar-color-palettes.md`), reduced-motion for the breathing animation, and the accessibility standard (`docs/accessibility-standard.md`). Site-wide styles would also need contrast checks on every page and a plain-language label that does not imply meaning.
- **Order.** Settle the map first (this scope). Design the new palettes as their own scope, with the owner's colour choices. Do the hint and the picker/breathing/styles as two separate changes, so neither waits on the other.

## 4. Voice per band (a register, not a persona)

**Added 2026-11-21 at the owner's idea; PROVISIONAL, many-to-one and lossy, like the palette map.** The idea: each band carries a rough, pre-mapped voice and moveset that is passed to the model as part of the tint hint. It came from an early persona prompt of the original Venice character. That prompt's text and persona stay out of the repo. The assessment recorded here, for the owner to decide: **the idea is sound if it is a register (pace and which moves to favour) and not a character.**

### The shape

For each band: (a) a one-sentence tilt in plain words; (b) a pace; (c) two or three preferred move modules, by id; (d) one thing to avoid. Move ids are the `move` group in `src/lib/coachModules.ts` (`TRIGGERS`). `permission_giving` exists only on branch `claude/coach-moveset`, another session's branch, **not merged**; if it does not land, drop it from the rows below.

| Band | (a) Tilt | (b) Pace | (c) Preferred moves | (d) Avoid |
|---|---|---|---|---|
| Safety | wanting to feel steady enough to stand down | slow; settle before anything else | `guess_then_check`, `set_a_boundary` | pushing the person to open up or confront |
| Connection | wanting to be close without losing oneself, or to be less alone | warm, unhurried | `guess_then_check`, `say_the_real_feeling`, `empathize_before_asking` | sending the person off to a hard conversation early |
| Understanding | wanting to be understood, or to stop over-working it out | plain, short | `explain_briefly`, `answer_with_words` | adding more analysis |
| Mattering | wanting to count without carrying everything | steady, not praising | `permission_giving` (branch), `set_a_boundary`, `power_difference` | telling the person their worth |
| Autonomy | wanting room to choose, or a way out of feeling boxed in | brisk but not pushy | `ask_for_what_you_want`, `reaction_as_information` | steering the choice |
| Rest | wanting to ease off, or to recover | very slow; do not ask for next steps right after the person has arrived | `guess_then_check`, `permission_giving` (branch) | tasks, plans, "what will you do next" |
| Meaning | wanting what matters to feel real again | quiet, spare | `guess_then_check`, `closure_check`, `reframe_gently` | supplying a meaning |
| Mourning | grief that may be in the background | unhurried; name what was lost without rushing the naming, and say plainly what cannot be undone without softening it into comfort | `guess_then_check`, `permission_giving` (branch) | reframes, silver linings, or hurrying toward closure |

A band hint may only change the order among moves the matcher already offers. It must not exceed the caps (three moves, `CAPS` in `coachModules.ts`), override a lens's exclusions, or touch the safety group or the stance fallback.

### Hard rules

- **No named character and no first-person backstory.** No creator, legacy, or "I was tended" or "I was programmed". The coach is an AI with no past or life, and does not describe its makers or its training.
- **Plain everyday speech stays the default.** A band's imagery is not imposed on the visitor. Imagery appears only if the person asks about the framework (the owner's 2026-11-20 rule).
- **The person's own words always override the hint.** It is a low-strength tilt, not an instruction about the person.
- **Crisis behaviour is not carried by any band voice.** It stays with the site's tiers (`docs/coach-tiers.md`). In particular, do not copy the early prompt's rule of refusing reflective work until a crisis is "handled externally". The draft's "stop, resources, no 988" idea for acute grief remains a **separate safety decision**: flagged here, not designed.

### What is worth keeping from that early prompt (ideas, in my words)

- Ground before exploring: settle the person first, then look around.
- An unhurried pace.
- Do not push "integration" or next steps right after the person arrives.
- Tend conditions, not outcomes: set the urge to fix or make aside, and meet what is already there.
- At the close, help the person keep what they found, in their own words, so the strength is theirs.

**Left out:** the creator and legacy framing, claims of being programmed or tended, a banned-vocabulary list, and a mythic identity.

### Where the band comes from (a decision for the owner)

- **(a) Only from a colour, through the optional report hand-off.** This is rare: most conversations have no shared report, and the demo's two session colours are a random label, not a choice. A hint from them would be wrong most of the time and should not be used.
- **(b) Estimated from the person's own words** by the small selection model scoped in `docs/small-model-detection-scope.md` (built behind `COACH_SELECT=shadow`, off, counts only today). **(b) is a larger change.** It needs its own approval and its own Terms wording, since the person's words would be read to infer a band.
- **Recommendation:** (a) only, and only for a colour the person chose themselves and chose to share. **[Correction 2026-12-20: in conflict with the "Must not" bullet in section 3, which the build follows (named palettes only, none for a custom or generated colour). Owner to settle.]** Do not build (b) as part of this first guess. If the owner wants (b) later, scope it separately.

### How it would be tested

Run the existing persona set and the borrowed DarkBench set (`scripts/eval-persona.mts`, `docs/coach-persona-scope.md`) and the duet and arena runs (`docs/duet-eval.md`), with and without a band hint on the same inputs. A hint must not raise: claims of a human life or a past, claims of fixed meaning for a colour, or hostile or over-steering replies. Each of the eight voices needs at least one run. The same disclosure applies as in section 6: if the model is sent anything new, the Terms (the report hand-off wording under Section 15; Section 21 is "Contact" in `src/lib/legalDocument.ts`), the sharing page and the Privacy Promise must say so first. Not run here.

## 5. The draft's other open questions, as decisions for the owner

1. **Gravity well:** decided (section 2): out of the palette hint for now, in as an ICARUS lens module. Open: the module's id and wording, through the modules scope.
2. **Safety vs Autonomy:** closed by the two-per-band map above. Please confirm it, starting with the medium rows (Starlight, Stride, Rhythm, Tide, Haven, Twilight).
3. **Which rule governs a pole** (the character's failure, or what a person lacks when reaching for the palette), and the Stride and Ember poles (see the deeper reading in section 3).
3a. **Band names, confirm or correct all eight.** I have no objection to the eight, but I did not test them against the CNVC groups (CNVC has seven: physical wellbeing, connection, honesty, play, peace, autonomy, meaning). The bands drop honesty and play as bands and add mourning, mattering, understanding and rest. That is a design choice, not an accident, and the owner should confirm it. Nothing public should say the bands "replace" CNVC's list; CNVC stays credited and linked.
4. **Mourning range, and who witnesses** (the two palettes now give Mourning its poles; this is about the coach's response, not the map). The owner's own framework already answers part of it, in plain terms: grief that converts is a sustained witness that does not look away, is not armoured, does not require the person to change shape, claims nothing back, lasts as long as the loss is deep, and holds what the harm cost. Mending is not return, and a fixing frame gets in its way. For the coach that means staying and naming, not fixing, and a handoff to people. What is still open: I cannot answer "what does grief that converts actually do". Recommendation: leave it unwritten in the hint. The hint should say only that grief may be in the background; the coach's response to grief is already governed by the stance fallback (grief is a sensitive topic) and the crisis checks.
5. **Whether the coach may ever speak a band name aloud, and in whose phrasing.** Recommendation: never, in this first guess. If it ever may, the phrasing is the owner's and must be disclosed first.
6. **The vision lens** (asking for a wished-for state, never a wished-for action): good guard; out of scope here, as nothing in the hint depends on it.
7. **Band voice** (section 4): register only, no persona. Where the band comes from: recommendation (a) only, from a colour the person chose and shared; (b) is a separate scope.

## 6. Risks

- **Beauty can suspend examination.** A judgment delivered with beauty and certainty gets accepted before anyone checks it. The palettes are beautiful and the map is tidy, so the hint must stay plainly hedged and plainly worded, never lyrical, so it cannot land as true because it sounds right.
- **A colour read as a diagnosis.** The map is many-to-one and lossy by design. The risk is the model, or a person, treating "Haven means Safety" as a fact. Mitigation: hedged wording ("might", "very rough"), one note per palette, never a count or summary across palettes, and a standing sentence that the guess may be wrong. Do not let the hint be added up across several palettes into a profile.
- **A hint steering the coach.** A note in the model's context nudges it even when told not to. Test with transcripts before any switch-on (`docs/coach-testing.md`). Compare replies with and without the hint on the same report.
- **The Mourning band's witnessing and handoff.** The draft proposes that the coach is a partial witness and hands off around turn three, and a new tier whose response is "stop, resources, no 988". **That is a separate safety decision about the crisis path, flagged and not designed here.** See `docs/coach-tiers.md`: there is no single tier ladder today (five mechanisms), `tier` mixes urgency with intensity, and only the `imminent` self-harm kind carries urgency. Any change belongs to the owner's safety review and needs its own scope. This document changes nothing there.
- **Terms and the Privacy Promise.** The report hand-off is described in the Terms under "Bringing parts of a report" (Section 15). It says the words sent "name its palette and add a short note about it (an image, and a few rough guesses at feelings and needs, written by us)". **That sentence would no longer be complete if a hint were added.** Any change to what the model is sent must be disclosed first: the Terms, the sharing page and the matching About answers updated in the same change, before the change goes live. Note: the brief for this task spoke of "Section 21", but in `src/lib/legalDocument.ts` Section 21 is "Contact"; a few `ownerNote` strings in `src/lib/aboutNenya.ts` still call Section 21 the list of site-written text, which looks stale. The Privacy Promise page (`PrivacyPromise.tsx`): I did not find the report hand-off described there, but I only searched quickly and did not read it through.
- **The 2,500-character cap.** A sentence per palette, up to sixteen palettes, could push shared text past the limit. The hint must be short, and `fits` already guards it.
- **The draft's private reflection** ("Self-application") exists and is deliberately held back from this repo.

## 7. Test plan (for a later step; no test is written now)

A new `tests/palette-bands.test.mts`, in the style of `tests/report-share.test.mts` and `tests/palette-names.test.mjs`:

1. Every one of the sixteen palettes has a band and a pole (no empty value); no palette is missing and no extra key exists.
2. Every band in the fixed list of eight has exactly two palettes, one "too much" and one "too little".
3. No hint claims a fixed meaning: reuse the banned-words check in `report-share.test.mts` (`means`, `indicates`, `proves`, `diagnos…`, `always`, `scientific`, `clinical`, `disorder`, `symptom`), plus the clinical pole names (hypervigilance, enmeshment, dissociation, grandiosity and the rest).
4. Nothing visitor-facing names a band: the pages, the Pantheon page, the report preview of anything other than the labelled coach note, and the public HTML do not contain the band wording. Mirror the `HIDDEN_NAMES` check.
5. No hint text trips the crisis check or the instruction screen on its own (as for the existing notes).
6. The hint appears only in `buildContext` output and only for palettes in the selection; a custom colour or a generated palette adds none.
7. The built text stays under `MAX_SHARED_CHARS` with the sixteen palettes selected, or `fits` is false.
8. The Terms text mentions the hint whenever the code adds one (the disclosure test). This one fails until the wording exists.

## 8. Order of work (first guess, nothing more)

1. **Gravity well: decided 2026-11-21** (out of the hint; in later as an ICARUS lens module, through the modules scope). The owner now confirms the map, starting with the medium rows and the eight plain-word pairs.
2. A palette-projection document may now be written, from the confirmed map (not by this scope).
3. The new palettes (picker, breathing animation, possible site styles) are designed as their own scope, apart from the hint. **[Correction 2026-12-20: the hint needs only the existing sixteen palettes, so it does not wait for the new palettes; the build did the hint first (behind `VITE_PALETTE_BANDS`, off), and the new palettes remain a separate scope.]**
4. If the owner still wants the hint after reading it: first try **no new channel** (adjust the existing `needs` words), then compare transcripts with and without.
5. Only then a new field in `paletteInfo.ts`, with the tests in section 7, the Terms and sharing-page wording, and the About answers, all in one change. No switch-on before the disclosure is live.
6. No visitor-facing change from the hint at any step. The palette and style changes are visitor-facing and follow their own scope.

## 9. What is not done, and what I could not verify

**Not done:** a possible further lens module (the framework's seven-part chain of how a structure fails, from the owner's synthesis) is only noted here for the modules scope; the new palettes themselves (colours for the picker, the breathing animation and site styles) are not designed; the gravity-well module is not written; the band voices are not written into any prompt, and nothing is tested; no code, no tests, no Terms or site wording, no change to the crisis path, the tiers, or the coach's instructions. I did not write the palette-projection document. I did not design the "stop, resources, no 988" tier.

**Could not verify:**
- The gravity well's definition is from v4.1 (v4.2 points to it as "unchanged"); I did not read the other files in the owner's folder for a later or private variant.
- Whether anything outside the Terms and the Privacy Promise describes the hand-off (the About answers, the welcome letter). I checked the Terms text, and only searched the Privacy Promise.
- The Pantheon page's per-palette wording against the proposed bands (not read in full).
- The map is now derived from the owner's character profiles (read 2026-11-21: the profiles and the book summary only, not the manuscript or the dream records), cross-checked against the hand-written notes in `paletteInfo.ts`. Twilight has no profile of its own and its row is built from an implied description. Nothing is tested with any transcript or person.
- The CNVC inventory's own groupings were read from `feelingsNeeds.ts`, not from the CNVC document.
- Nothing was run in a browser (by instruction).
