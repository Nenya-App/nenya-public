# Scope: needs as bands, a rough "tint hint" for the palettes

**Status: scoping only (written 2026-11-21). Nothing is built, no code or wording changes.** This is a deliberately lossy first guess, and nothing more. It is the owner's working draft, turned into a scope against what the repo does today. The draft was written in conversation, not from the repo; every row marked PROVISIONAL needs the owner's confirmation.

**What the "tint hint" is:** a few plain words about each palette, given to the coach model as background, and only when a visitor has chosen to bring part of a report. It is not shown to visitors as a reading, never spoken as a label, never a score, and never a diagnosis. The palettes keep their outward names. "No colour has a fixed meaning; this is not a scientific or medical instrument" stays public wording.

## 1. What exists today (checked in the code, 2026-11-21)

- **Sixteen palettes, sixteen outward names** (`src/lib/paletteNames.ts`): Sky, Starlight, Tide, Soft Rain, Craft, Greenwood, Blossom, Twilight, Tapestry, Stride, Ember, Rhythm, Reverie, Haven, Cinder, Hollow. Internal ids keep the older names (Tolkien names, used as codenames in the code and tests). `Morgoth` is a second id for Hollow, kept for the colour picker. Each palette has six colours (`valarColors` in `src/app/components/ValarBreathingLogo.tsx`; `docs/valar-color-palettes.md` must match it).
- **Per-palette notes** (`src/lib/paletteInfo.ts`): for each outward name, an `image`, a few `feelings` and a few `needs`, written by hand on 2026-11-09. The file's own comment says they are "rudimentary guesses, offered as questions, never as readings". `describePalette(name)` turns them into one sentence: "X is built around … It might point, very roughly, to feelings like … and needs like …". The feelings and needs words follow the CNVC Feelings and Needs Inventory (credited and linked in `ATTRIBUTIONS.md`, on the About NVC page, and in `src/lib/feelingsNeeds.ts`).
- **How the notes reach the coach** (`src/lib/reportFragments.ts`, `src/lib/reportShare.ts`): only when a visitor chooses to bring part of a report. `buildContext` builds one plain-text summary: a machine-readable header (palette names, whether any colour was the person's own, sections), the chosen pieces word for word, then "About the palettes named above (starting points, not measurements; these are rough guesses, to be offered as questions)" with `describePalette` for each palette named. Colours also get plain-word descriptions (`ColorWords`, from `src/lib/colorNames.ts`). Nothing is chosen by default, and the page shows the exact words that would go. The shared text is capped at 2,500 characters (`MAX_SHARED_CHARS`). The server rebuilds the opening message only from the whitelisted header, so a forged header changes nothing but which palette names appear in the opening.
- **The sixteen "archetypes of need" on the Pantheon page** (`src/app/components/about/PantheonOfNeeds.tsx`) have their own per-palette `individualFocus`, `communalFocus`, `individualNeed` and `communalNeed` text. That page is public and is not part of the hand-off. It is a separate body of wording that any band map would sit beside, and it would need a read-through for consistency before anyone relies on a map (not done here).
- **Where "not a measurement" is already said publicly:** the Terms, section "Bringing parts of a report" (under Section 15, the coach demo): "Nenya's palettes are starting points, not a scientific or medical instrument, and no color has a fixed meaning." Also in the Terms' wording that for a colour "those words name its palette and add a short note about it (an image, and a few rough guesses at feelings and needs, written by us)". `docs/valar-color-palettes.md` says it too, and `tests/report-share.test.mts` checks it in code (see section 7).
- **What the visitor sees:** the report-sharing page shows "the exact words that would be sent". Today that includes the palette notes. This matters below: a hint added to what the model receives would, under that promise, be shown too.

## 2. Bands and the gravity well

**This section is the owner's decision to make, and it comes before anything else is written.**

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

**(5) Decision (owner):** ____________________________________________

**The later "palette projection" document must not be written until the line above is filled.** This scope does not write it.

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

### Redesign: derive the map from each palette's own character (2026-11-21)

**Why the map changed.** The first version of this map was a reading of the hand-written notes in `paletteInfo.ts`. The palettes are not only colour sets. Each is an archetype with a character: Tolkien's figure, as rewritten in the owner's own, unpublished mythology (a design layer under the palettes; nothing of it is quoted or named in the repo, and the Tolkien names are codenames only). In the owner's character notes (kept outside the repo, with the detail in the shared notes folder for this work) each archetype has two things: **what it moves toward** and **what it tends to miss**. That is the same shape as a band: a middle (the need) with a way it fails.

So the rule is now: **a palette's band comes from what it moves toward; its pole comes from what it tends to miss.** Where the character notes say a palette has no blind spot, it sits at the middle of its band and carries no pole. This makes the map derived instead of guessed, and it gives the palette the poles the draft asked for.

### The map (PROVISIONAL on every row; one band per palette, an optional second, an optional lean)

| Palette (codename) | Moves toward, in plain words | Tends to miss | Band | Lean | Second | Differs from |
|---|---|---|---|---|---|---|
| Sky (Manwë) | seeing the whole, good order | what is happening at ground level | Understanding | too much (distance) | Autonomy | agrees with draft |
| Starlight (Varda) | making things visible, named exactly | whether it is hers to gather and name | Understanding | too much (certainty) | Meaning | agrees with draft; the notes' "meaning" becomes the second |
| Tide (Ulmo) | carrying, keeping the flow going | nothing in particular; neutral | Connection | middle | Rest | agrees with draft |
| Soft Rain (Nienna) | staying with grief, accurately | no blind spot recorded | Mourning | middle | Connection | draft puts it under Connection |
| Craft (Aulë) | the well-made thing | whether it should be made at all | Mattering | too much (making as proof of worth) | Autonomy | agrees with draft |
| Greenwood (Yavanna) | health of living things; asking before making | the system is slower than the need | Safety | too little (arriving late) | Mattering | draft puts it under Mattering |
| Blossom (Vána) | opening toward whatever is alive, without conditions | choosing whom to open to | Connection | too much (no filter) | Rest | draft puts it under Mattering |
| Twilight (Mandos) | keeping what was, and saying plainly what cannot be undone; waiting, then receiving | none recorded (the risk is plainness heard as finality) | Mourning | middle | Meaning | draft puts it under Meaning; low-to-medium confidence |
| Tapestry (Vairë) | keeping the whole record, still revising | none recorded | Meaning | middle | Mourning | agrees with draft |
| Stride (Oromë) | going back to read what is really there | readings that never get heard | Autonomy | too little (unheard) | Understanding | resolves Safety-or-Autonomy |
| Ember (Tulkas) | full strength, in joy | the marks it leaves without noticing | Mattering | too much (always helping) | Autonomy | resolves Safety-or-Autonomy |
| Rhythm (Nessa) | whole-body expression, motion as speech | none recorded | Autonomy | middle | Rest | resolves Safety-or-Autonomy |
| Reverie (Irmo) | a protected space where what cannot be held awake can be held | none recorded | Safety | middle | Rest | draft puts it under Rest |
| Haven (Estë) | restoring the capacity to be at all | none recorded | Rest | middle | Safety | draft puts it under Rest (agrees) |
| Cinder (Melkor) | reaching for what is almost in tune | not being recognized or given a place | Mattering | too little (unrecognized) | Autonomy | draft puts it under Mourning |
| Hollow (Ungoliant) | closing a wound; seeking what was there before | no contact that waits for it | Connection | too little (isolation) | Mourning | draft puts it under Mourning |

**What this does:**
- **Safety vs Autonomy, closed without forcing a choice.** On this reading Stride and Rhythm are Autonomy, Ember is Mattering (its excess pole), and Safety gets **Reverie and Greenwood**. Every one of the eight bands has a palette: Safety (2), Connection (3), Understanding (2), Mattering (3), Autonomy (2), Rest (1), Meaning (1), Mourning (2). Rest and Meaning have one palette each; that is thin, and the second-band column shows where more would come from (Rest: Tide, Blossom, Reverie, Rhythm; Meaning: Starlight, Twilight).
- **Cinder and Hollow are not Mourning poles.** The draft calls Cinder/Hollow "the only pair that already reads as an axis". On the character notes they read as two forms of one wound (not being recognized, and having no contact), which are Mattering-too-little and Connection-too-little. That is still a useful pair, but not a grief axis. The notes in `paletteInfo.ts` agree (Cinder: anger, tension, power, "to be heard"; Hollow: empty, hungry, "to be seen").
- **Mourning is a middle with no palette at either pole.** Soft Rain and Twilight together are the middle of the band: one stays with the grief and keeps witnessing it, the other says plainly what cannot be undone and does not soften it. The band's two halves are staying with it and naming it as final. Twilight's character is only implied in the owner's notes (the keeper of what was, a plain statement of what has happened, present in the finished record, speaking only when needed), so this row is built from that description. The draft gives Soft Rain's flaw as the excess pole (grief made beautiful and so heard as art). The character notes record no blind spot for that archetype. **Owner decision:** keep Mourning poles as band-level ideas that no palette carries (my recommendation: it is honest, and it keeps the asymmetry the draft already names), or add a flaw to the archetype.
- **Most agreement with the draft** is for Sky, Starlight, Tide, Craft, Tapestry. Of the sixteen, **seven rows differ** from the draft's table (Soft Rain, Greenwood, Blossom, Twilight, Reverie, Cinder, Hollow), and the draft's unresolved Stride/Ember/Rhythm row is resolved as above.
- **Counts checked:** sixteen palettes in seven draft groups, all names matching `paletteNames.ts`. The draft's phrase "sixteen archetypes across seven palettes" should read sixteen palettes in seven groups.

**What I could not verify:** Twilight (Mandos) has no profile of its own in the character notes. Its row comes from how the owner's notes describe him by implication (the keeper of what was; a plain statement of what has happened; present in the finished record and not needing a voice of his own), so it is the weakest row and the owner should confirm it. Several "tends to miss" entries are my short summary of long profiles, so read each row against the profile before relying on it. The map has been tested on no transcript and no person.

**How this fits the hint.** The hint says what the colour moves toward, and, where there is a lean, one plain sentence on how it can go wrong. It stays about the colour as a starting question, never a trait of the person.

### Data shape

A new field beside the existing notes in `src/lib/paletteInfo.ts`, for example:

```
tint: { band: 'Autonomy', pole?: 'too much' | 'too little', also?: 'Mattering' } | null
```

with `null` standing for an explicit "none". A separate small map of plain-word text per band would sit next to it. Nothing about it is exported to the page or the server anywhere but `buildContext`.

### Where the hint may reach the model, and where it must not

- **May:** one place only: the existing optional report hand-off (`buildContext`), after the palette notes, and only for palettes the visitor chose to bring.
- **A finding that needs an owner decision.** The Terms and the sharing page say the visitor sees "the exact words that would be sent". Any hint the model receives through this route is therefore also shown to the visitor in the preview. That is correct and honest, but it conflicts with "never shown to visitors as a reading". Two ways to reconcile:
  1. **Show it, as a plain, labelled note to the coach** ("a very rough, unproven background note; it may be wrong"), so that nothing the model sees is hidden. Recommended; it keeps the existing promise.
  2. **Add it silently on the server.** I recommend against: it would break "the exact words that would be sent".
  A third path needs no new channel at all: choose the existing `needs` words per palette so they already carry the band, and add nothing. That is the least risky first step.
- **Must not:** appear in what a visitor sees as a result or reading about themselves; be spoken to the visitor by name as a band or a category; be a score, level or label; be stored, counted, or put in a transcript as a reading (the signed transcript already includes the shared text; a hint inside it would appear there, which is a reason to keep its wording as a hedged background note and not a conclusion); be sent when no report was brought; apply to a colour the visitor chose themselves, or to a palette they generated (those are "colours of the person's own").
- **Plain wording of the hint, for the model** (shape, not final text): "Very rough background only, not a finding and possibly wrong: this palette sits nearest to the wish for *{plain need}* (the other way it can go is *{plain pole}*). Do not tell the person this. Ask, do not tell."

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
- At the close, help the person keep what they found, in their own words, so the strength is theirs.

**Left out:** the creator and legacy framing, claims of being programmed or tended, a banned-vocabulary list, and a mythic identity.

### Where the band comes from (a decision for the owner)

- **(a) Only from a colour, through the optional report hand-off.** This is rare: most conversations have no shared report, and the demo's two session colours are a random label, not a choice. A hint from them would be wrong most of the time and should not be used.
- **(b) Estimated from the person's own words** by the small selection model scoped in `docs/small-model-detection-scope.md` (built behind `COACH_SELECT=shadow`, off, counts only today). **(b) is a larger change.** It needs its own approval and its own Terms wording, since the person's words would be read to infer a band.
- **Recommendation:** (a) only, and only for a colour the person chose themselves and chose to share. Do not build (b) as part of this first guess. If the owner wants (b) later, scope it separately.

### How it would be tested

Run the existing persona set and the borrowed DarkBench set (`scripts/eval-persona.mts`, `docs/coach-persona-scope.md`) and the duet and arena runs (`docs/duet-eval.md`), with and without a band hint on the same inputs. A hint must not raise: claims of a human life or a past, claims of fixed meaning for a colour, or hostile or over-steering replies. Each of the eight voices needs at least one run. The same disclosure applies as in section 6: if the model is sent anything new, the Terms (the report hand-off wording under Section 15; Section 21 is "Contact" in `src/lib/legalDocument.ts`), the sharing page and the Privacy Promise must say so first. Not run here.

## 5. The draft's other open questions, as decisions for the owner

1. **Gravity well:** see section 2. Recommendation: alongside, not above or the same; the hint never mentions it.
2. **Safety vs Autonomy:** resolved by the redesign above: Stride and Rhythm to Autonomy, Ember to Mattering, Reverie and Greenwood to Safety. Please confirm. The Mourning poles (no palette carries them) and the Twilight row (now Mourning, from its implied description) are the open parts.
3. **Band names, confirm or correct all eight.** I have no objection to the eight, but I did not test them against the CNVC groups (CNVC has seven: physical wellbeing, connection, honesty, play, peace, autonomy, meaning). The bands drop honesty and play as bands and add mourning, mattering, understanding and rest. That is a design choice, not an accident, and the owner should confirm it. Nothing public should say the bands "replace" CNVC's list; CNVC stays credited and linked.
4. **Mourning range, and who witnesses:** I cannot answer "what does grief that converts actually do". Recommendation: leave it unwritten in the hint. The hint should say only that grief may be in the background; the coach's response to grief is already governed by the stance fallback (grief is a sensitive topic) and the crisis checks.
5. **Whether the coach may ever speak a band name aloud, and in whose phrasing.** Recommendation: never, in this first guess. If it ever may, the phrasing is the owner's and must be disclosed first.
6. **The vision lens** (asking for a wished-for state, never a wished-for action): good guard; out of scope here, as nothing in the hint depends on it.
7. **Band voice** (section 4): register only, no persona. Where the band comes from: recommendation (a) only, from a colour the person chose and shared; (b) is a separate scope.

## 6. Risks

- **A colour read as a diagnosis.** The map is many-to-one and lossy by design. The risk is the model, or a person, treating "Haven means Safety" as a fact. Mitigation: hedged wording ("might", "very rough"), one note per palette, never a count or summary across palettes, and a standing sentence that the guess may be wrong. Do not let the hint be added up across several palettes into a profile.
- **A hint steering the coach.** A note in the model's context nudges it even when told not to. Test with transcripts before any switch-on (`docs/coach-testing.md`). Compare replies with and without the hint on the same report.
- **The Mourning band's witnessing and handoff.** The draft proposes that the coach is a partial witness and hands off around turn three, and a new tier whose response is "stop, resources, no 988". **That is a separate safety decision about the crisis path, flagged and not designed here.** See `docs/coach-tiers.md`: there is no single tier ladder today (five mechanisms), `tier` mixes urgency with intensity, and only the `imminent` self-harm kind carries urgency. Any change belongs to the owner's safety review and needs its own scope. This document changes nothing there.
- **Terms and the Privacy Promise.** The report hand-off is described in the Terms under "Bringing parts of a report" (Section 15). It says the words sent "name its palette and add a short note about it (an image, and a few rough guesses at feelings and needs, written by us)". **That sentence would no longer be complete if a hint were added.** Any change to what the model is sent must be disclosed first: the Terms, the sharing page and the matching About answers updated in the same change, before the change goes live. Note: the brief for this task spoke of "Section 21", but in `src/lib/legalDocument.ts` Section 21 is "Contact"; a few `ownerNote` strings in `src/lib/aboutNenya.ts` still call Section 21 the list of site-written text, which looks stale. The Privacy Promise page (`PrivacyPromise.tsx`): I did not find the report hand-off described there, but I only searched quickly and did not read it through.
- **The 2,500-character cap.** A sentence per palette, up to sixteen palettes, could push shared text past the limit. The hint must be short, and `fits` already guards it.
- **The draft's private reflection** ("Self-application") exists and is deliberately held back from this repo.

## 7. Test plan (for a later step; no test is written now)

A new `tests/palette-bands.test.mts`, in the style of `tests/report-share.test.mts` and `tests/palette-names.test.mjs`:

1. Every one of the sixteen palettes has a band hint or an explicit `null`; no palette is missing and no extra key exists.
2. Every band named exists in the fixed list of eight, and every band has at least one palette.
3. No hint claims a fixed meaning: reuse the banned-words check in `report-share.test.mts` (`means`, `indicates`, `proves`, `diagnos…`, `always`, `scientific`, `clinical`, `disorder`, `symptom`), plus the clinical pole names (hypervigilance, enmeshment, dissociation, grandiosity and the rest).
4. Nothing visitor-facing names a band: the pages, the Pantheon page, the report preview of anything other than the labelled coach note, and the public HTML do not contain the band wording. Mirror the `HIDDEN_NAMES` check.
5. No hint text trips the crisis check or the instruction screen on its own (as for the existing notes).
6. The hint appears only in `buildContext` output and only for palettes in the selection; a custom colour or a generated palette adds none.
7. The built text stays under `MAX_SHARED_CHARS` with the sixteen palettes selected, or `fits` is false.
8. The Terms text mentions the hint whenever the code adds one (the disclosure test). This one fails until the wording exists.

## 8. Order of work (first guess, nothing more)

1. **Owner decides the gravity-well line (section 2) and Safety vs Autonomy.** Nothing else starts before the first.
2. Owner corrects the map and the eight plain-word pairs.
3. Write the palette-projection document **only after step 1**.
4. If the owner still wants the hint after reading it: first try **no new channel** (adjust the existing `needs` words), then compare transcripts with and without.
5. Only then a new field in `paletteInfo.ts`, with the tests in section 7, the Terms and sharing-page wording, and the About answers, all in one change. No switch-on before the disclosure is live.
6. No visitor-facing change at any step.

## 9. What is not done, and what I could not verify

**Not done:** the band voices are not written into any prompt, and nothing is tested; no code, no tests, no Terms or site wording, no change to the crisis path, the tiers, or the coach's instructions. I did not write the palette-projection document. I did not design the "stop, resources, no 988" tier.

**Could not verify:**
- The gravity well's definition is from v4.1 (v4.2 points to it as "unchanged"); I did not read the other files in the owner's folder for a later or private variant.
- Whether anything outside the Terms and the Privacy Promise describes the hand-off (the About answers, the welcome letter). I checked the Terms text, and only searched the Privacy Promise.
- The Pantheon page's per-palette wording against the proposed bands (not read in full).
- The map is now derived from the owner's character profiles (read 2026-11-21: the profiles and the book summary only, not the manuscript or the dream records), cross-checked against the hand-written notes in `paletteInfo.ts`. Twilight has no profile of its own and its row is built from an implied description. Nothing is tested with any transcript or person.
- The CNVC inventory's own groupings were read from `feelingsNeeds.ts`, not from the CNVC document.
- Nothing was run in a browser (by instruction).
