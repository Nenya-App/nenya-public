# Simpler lenses, part 1 (Pattern) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Behind `VITE_LENS_SIMPLE`, the Pattern lens is three cards (Now, Wish, Add) with explained choices, and the tapestry draws each word's own drawing.

**Architecture:** Pure definitions and data shaping in `src/lib/lensSimple.ts`; a three-card shell and a drawing-choice grid as reusable components; `SimplePatternLens` uses them and `InsightGatewayPage` renders it in place of the old page when the switch is on. The other seven lenses get their own plans after this one, reusing the shell.

**Tech Stack:** React, TypeScript, Vite; tests are `node tests/<name>.test.mts` using `ok()` from `tests/helpers.mts`.

**Spec:** `docs/superpowers/specs/2027-01-01-lens-simplify-design.md` (wireframe beside it).

## Global Constraints

- Say "lens" and "Pattern", never "gateway" or "insight", in anything a visitor reads. Saved ids (`insight`, `current*`, `potential*`) do not change.
- WCAG 2.2 AAA: real checkboxes with a label and description, targets at least 44 px, animation can be paused and stops under reduced motion, nothing carried by color or picture alone.
- No claim of clinical review or benefit. English only.
- With the switch off, every screen, report and PDF is as before.
- Nothing new is sent or counted.
- No browser checks; verify with `npm run check`.
- Work in this worktree; commit locally; never push. Each new file opens with a comment saying what it does and keeps (`CONTRIBUTING.md`).

## Review Focus

- A lens added with the old page (pattern words, no drawings), edited on the new one: the words stay in the report. (Task 2 test)
- Add with nothing chosen: every field is null, no "nothing chosen" lines. (Task 2 test)
- Going Next then Back: the free drawing is still on the pad. (Task 5 test)
- A saved tapestry using any of the 11 words draws. (Task 2 test)
- `VITE_LENS_SIMPLE=on` without the tray does nothing. (Task 1 test)

---

### Task 1: The switch

**Files:** Modify `src/lib/lensState.ts`, `netlify.toml` (`[context.dev.environment]`), `.env.development`, `docs/production-env.md`, `docs/coach-features.md`. Create `tests/lens-simple.test.mts`.

**Interfaces:** Produces `lensSimpleOn(env: Record<string, unknown> | undefined = import.meta.env): boolean`.

- [ ] **Step 1: Failing test** in `tests/lens-simple.test.mts`:

```ts
ok('simple lenses are off by default', !lensSimpleOn({}));
ok('they need the tray as well as the switch', !lensSimpleOn({ VITE_LENS_SIMPLE: 'on' }) && lensSimpleOn({ VITE_LENS_SIMPLE: 'on', VITE_LENS_TRAY: 'on' }));
```

- [ ] **Step 2:** `node tests/lens-simple.test.mts` fails (no export).
- [ ] **Step 3:** Add `lensSimpleOn` beside `activeLenses`; add `VITE_LENS_SIMPLE = "on"` to the two dev settings files and a row to each of the two docs (experiment, waiting on the owner's look; not set in production).
- [ ] **Step 4:** `node tests/lens-simple.test.mts` and `node tests/docs-drift.test.mts` pass.
- [ ] **Step 5:** Commit: `Add VITE_LENS_SIMPLE, off outside dev`.

### Task 2: Pattern's choices and saved data

**Files:** Create `src/lib/lensSimple.ts`. Modify `src/lib/lensActivities.ts`, `tests/lens-simple.test.mts`.

**Interfaces:** Produces:
- `interface SimpleChoice { id: string; label: string; example: string }`
- `PATTERN_MAIN: SimpleChoice[]` (id = shape id)
- `interface PatternState { shapes: string[]; clarity: number | null; depth: number | null; perspectives: string[]; description: string; drawing: string | null }`
- `buildPatternData(now: PatternState, wish: PatternState, layers: string[], initial: unknown): Record<string, unknown>`
- `TAPESTRY_SHAPES: Record<string, string>` in `lensActivities.ts` (pattern word to shape id)

`PATTERN_MAIN`, in order: `p-lines` Lines "furrows in a field"; `p-branching` Branching "a river splitting"; `p-concentric` Rings "ripples from a stone"; `p-spiral` Spiral "a snail shell"; `p-web` Web "a spider's web"; `p-tangled` Tangle "knotted string"; `p-cracked` Cracked "dry mud"; `p-unified` One whole "a full moon".

`TAPESTRY_SHAPES`: Linear `p-lines`, Branching `p-branching`, Circular `p-concentric`, Layered `p-layered`, Web-like `p-web`, Crystalline `p-hex`, Fractal `p-triangles`, Spiraling `p-spiral`, Fragmented `p-cracked`, Chaotic `p-tangled`, Unified `p-unified`.

`buildPatternData` returns the keys `InsightGatewayPage.handleNext` writes today (`currentPatternShapes`, `currentClarity`, `currentDepth`, `currentPerspectives`, `currentDescription`, `currentPatternDrawing`, the `potential*` twins, and `tapestryLayers` + `tapestryWords` only when layers exist), empty values as null. It copies `currentPatterns`, `currentPatternOther`, `currentPerspectiveOther` and their `potential*` twins from `initial` unchanged.

- [ ] **Step 1: Failing tests:**

```ts
const empty = { shapes: [], clarity: null, depth: null, perspectives: [], description: '', drawing: null };
ok('eight main drawings, each a real drawing with an example', PATTERN_MAIN.length === 8 && PATTERN_MAIN.every((c) => shapeById(c.id)?.label === c.label && c.example.length > 0));
ok('every tapestry word has a drawing', TAPESTRY_PATTERNS.every((w) => !!shapeById(TAPESTRY_SHAPES[w])));
ok('nothing chosen saves nulls and no tapestry', Object.values(buildPatternData(empty, empty, [], undefined)).every((v) => v === null) && !('tapestryLayers' in buildPatternData(empty, empty, [], undefined)));
const old = buildPatternData(empty, empty, [], { currentPatterns: ['Linear'], potentialPatternOther: 'knots' });
ok('words saved by the old page stay', (old.currentPatterns as string[])[0] === 'Linear' && old.potentialPatternOther === 'knots');
ok('layers are saved with their words', buildPatternData(empty, empty, ['Circular'], undefined).tapestryWords === 'base: circular');
```

- [ ] **Step 2:** `node tests/lens-simple.test.mts` fails.
- [ ] **Step 3:** Implement. Imports end in `.ts` so node can load them.
- [ ] **Step 4:** Test passes.
- [ ] **Step 5:** Commit: `Define Pattern's eight drawings and saved data`.

### Task 3: Descriptions visible in word lists

**Files:** Modify `src/app/components/TermInfo.tsx`, `src/app/components/WordPicker.tsx`. Test: `tests/lens-simple.test.mts`.

**Interfaces:** Produces `termDescription(category: SenseCategory, term: string): string | undefined` exported from `TermInfo.tsx` (the lookup `TermInfo` already does, used by both), and `WordPicker` prop `showDescriptions?: boolean`.

- [ ] **Step 1: Failing test** (source text, as other component tests):

```ts
ok('the word list can show each description in the open, tied to its checkbox', /showDescriptions/.test(picker) && /aria-describedby/.test(picker) && /export function termDescription/.test(info));
```

- [ ] **Step 2:** Fails.
- [ ] **Step 3:** With the prop on, each row shows the description under the word, the checkbox points to it with `aria-describedby`, the list is one column and the info button is left out. Perspective words' descriptions live in `TermInfo.tsx`, not `senseWords.ts`.
- [ ] **Step 4:** Passes; `node tests/word-bar.test.mts` passes.
- [ ] **Step 5:** Commit: `Let word lists show their descriptions`.

### Task 4: Three-card shell and drawing choices

**Files:** Create `src/app/components/ThreeCardLens.tsx`, `src/app/components/DrawingChoices.tsx`. Test: `tests/lens-simple.test.mts`.

**Interfaces:** Consumes `SimpleChoice`, `LensCardNav`, `AddToReport`. Produces:
- `ThreeCardLens(props: { name: string; opening: string; now: { question: string; body: ReactNode }; wish: { question: string; body: ReactNode }; summary: ReactNode; added: boolean; onAdd: () => void; onPutDown: () => void })`
- `DrawingChoices(props: { choices: SimpleChoice[]; selected: string[]; onToggle: (id: string) => void; idPrefix: string; legend: string })`

- [ ] **Step 1: Failing tests:**

```ts
ok('three cards with a counter, focus on the heading, and add or put down', /LensCardNav index=\{index\} total=\{3\}/.test(shell) && /heading\.current\?\.focus\(\)/.test(shell) && /<AddToReport/.test(shell));
ok('drawings are checkboxes with the name and example in view', /type="checkbox"/.test(grid) && /<fieldset/.test(grid) && /\{c\.example\}/.test(grid) && /min-h-11/.test(grid) && /prefers-reduced-motion|SHAPE_ANIM_CSS/.test(grid) && /aria-pressed=\{paused\}/.test(grid));
```

- [ ] **Step 2:** Fails.
- [ ] **Step 3:** Shell: the question is an `h2` at the top, the opening line on card 1 only, the card counter as in `WordCardLens.tsx`. Grid: two columns (one under 360 px); the picture is `aria-hidden`, drawn and animated as `ShapePicker` does (`animatedArt`, `SHAPE_ANIM_CSS`, measured `--len`), with its pause button.
- [ ] **Step 4:** Passes; `npm run typecheck` passes.
- [ ] **Step 5:** Commit: `Add the three-card lens shell and drawing choices`.

### Task 5: The Pattern lens

**Files:** Create `src/app/components/SimplePatternLens.tsx`. Modify `src/app/components/pages/InsightGatewayPage.tsx`. Test: `tests/lens-simple.test.mts`.

**Interfaces:** Consumes Tasks 1–4, `MoreDescriptions`, `LensPreview`, `DrawingCanvas`, `TapestryActivity`, `SnappingSlider`, `useAutoDescription`. Produces `SimplePatternLens({ initial, added, colors, onAdd, onPutDown })`, `onAdd` receiving `buildPatternData(...)`.

Copy:
- Now question "What shape does your thinking have?"; Wish "What shape would you like it to have?"; opening "Pick any that are close, or none. Imagining works."
- More label "More"; inside: "All drawings" (the 24, `DrawingChoices` with `shape.alt` as the example), Clarity ("Foggy: a misted window" to "Crystal clear: clean glass"), Depth ("Surface: the first thing that comes to mind" to "Profound: turned over many times"), perspective words (`showDescriptions`), drawing pad, tapestry (Now card only, when `lensTapestryOn()`), "In your own words".

- [ ] **Step 1: Failing tests:**

```ts
ok('the Pattern page hands over to the simple lens only with the switch, with no intro cards or body map there', /lensSimpleOn\(\) \? \(\s*<SimplePatternLens/.test(page));
ok('the drawing pad is given what is on it now, so Back keeps it', /initialDataUrl=\{now\.drawing\}/.test(lens) && /initialDataUrl=\{wish\.drawing\}/.test(lens));
ok('both drawing grids share one list and one warning', /warnFewerOnce\('insight'\)/.test(lens) && /<FewerWarning/.test(lens));
ok('the description follows the chosen drawings', /useAutoDescription\([^)]*shapeLabels/.test(lens));
ok('no body map, no pattern word list', !/BodyMap/.test(lens) && !/category="pattern"/.test(lens));
```

- [ ] **Step 2:** Fails.
- [ ] **Step 3:** Implement, following how `EssenceGatewayPage` renders `EssenceFlavour`. The old JSX stays for switch off (`tests/lens-activities.test.mts` reads it). The Add card lists Now and Wish drawing names, or "Nothing chosen".
- [ ] **Step 4:** `node tests/lens-simple.test.mts`, `node tests/lens-activities.test.mts`, `node tests/lens-tray-ui.test.mts`, `npm run typecheck` pass.
- [ ] **Step 5:** Commit: `Pattern in three cards behind VITE_LENS_SIMPLE`.

### Task 6: The tapestry draws its words

**Files:** Modify `src/app/components/LensActivities.tsx`, `src/lib/pdfActivities.ts`, `src/lib/nenyaPdfReport.ts`. Test: `tests/pdf-activities.test.mts`, `tests/lens-simple.test.mts`.

**Interfaces:** `drawTapestryThumb(doc, layers, x, y, size = 28, pngs?: ReadonlyMap<string, string>): number` (keys are shape ids). `TapestryPicture` is unchanged for callers.

- [ ] **Step 1: Failing tests:**

```ts
t = spy();
drawTapestryThumb(t.doc, ['Circular', 'Spiraling'], 0, 0, 28, new Map([['p-concentric', 'a'], ['p-spiral', 'b']]));
const imgs = t.calls.filter((c) => c.n === 'addImage');
ok('with pictures, each layer is its drawing, smaller than the one under it, with no fill over it', imgs.length === 2 && (imgs[1].a[4] as number) < (imgs[0].a[4] as number) && !t.calls.some((c) => c.n === 'setFillColor'));
```

and in `lens-simple.test.mts`: `ok('the woven picture uses see-through drawings with the switch on', /TAPESTRY_SHAPES\[l\]/.test(acts) && /lensSimpleOn\(\)/.test(acts));`

- [ ] **Step 2:** Both fail.
- [ ] **Step 3:** On screen, switch on: layer `i` is the drawing, centered, side `max(22%, 100% - i * 16%)`, no background; drawn with `animatedArt` and `SHAPE_ANIM_CSS`, paused by the existing button (class `shape-paused`); the `aria-label` stays the words. Switch off: as now. PDF: `nenyaPdfReport.ts` builds the PNGs for the layer shapes with its `shapeToPng` and passes them when the switch is on.
- [ ] **Step 4:** Both tests, `node tests/lens-preview.test.mts` and `npm run typecheck` pass.
- [ ] **Step 5:** Commit: `Draw the tapestry with each word's own drawing`.

### Task 7: Records and full check

**Files:** Modify `CHANGELOG.md`, `docs/README.md` (index rows for the spec, this plan and `docs/lens-card-inventory.md`), `docs/superpowers/specs/2027-01-01-lens-simplify-design.md` (status line).

- [ ] **Step 1:** Read `docs/device-memory.md`, `docs/data-register.md` and the lens sentences of `src/lib/legalDocument.ts` against `buildPatternData`'s keys; it adds none, so record "no change" in the CHANGELOG entry, or report what differs.
- [ ] **Step 2:** Add the entries.
- [ ] **Step 3:** `npm run check` passes.
- [ ] **Step 4:** Commit: `Record the simpler Pattern lens`, including the spec, wireframe, inventory and this plan.
