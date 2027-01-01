# Voice Tiers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sell a Basic ($5) and a Premium ($8) voice pack, let the buyer choose a voice and hear a sample first, and read xAI replies softly with pauses.

**Architecture:** One voice list shared by page and server. The tier is part of the code (`NVA-` or `NVP-`), so balances are stored as today. A `VOICE_TIERS` switch keeps the live site unchanged until the owner turns it on.

**Tech Stack:** TypeScript, React, Netlify Functions and Blobs, Stripe Checkout (Managed Payments), Venice and Cloudflare speech APIs. Tests are plain `node tests/<name>.test.mts` files using `ok()` from `tests/helpers.mts`.

**Spec:** `docs/superpowers/specs/2026-12-30-voice-tiers-design.md`

## Global Constraints
- Work on a branch from `origin/dev`. Do not push, merge or deploy without the owner asking. Sales are live, and a merge to `main` deploys.
- With `VOICE_TIERS` / `VITE_VOICE_TIERS` unset, page, checkout and Terms behave as today.
- Basic: 500 cents, `NVA-`. Premium: 800 cents, `NVP-`. 100,000 characters each. Premium includes the Basic voices.
- A voice always comes from the conversation's service.
- Privacy claims are code claims. Plain words. No claim of benefit, clinician review or lawyer review.
- Never log or store a voice code, session id or reply text. Keys never go in files or chat.
- `npm run check` passes before every commit.

## Review Focus
1. A code sold before this change, typed without `NVA-`: still works as Basic (Task 1).
2. A premium voice asked for with a Basic code by a hand-made request: refused, nothing spent (Task 2).
3. Reply text that itself contains `[laugh]` or `<whisper>`: never acted on by xAI (Task 2).
4. The voice is changed after a reply was heard: the new voice is fetched, not the old audio replayed (Task 4).
5. A refund of a Premium pack: the `NVP-` code is voided, not the `NVA-` one (Task 3).

---

### Task 1: Voice list and tiered codes

**Files:** Create `src/lib/voiceCatalog.ts`, `tests/voice-catalog.test.mts`. Modify `src/lib/voiceBalance.ts`.

**Interfaces (produces):**
```ts
export type Tier = 'basic' | 'premium';
export type VoiceModel = 'kokoro' | 'xai' | 'aura-1' | 'aura-2';
export interface PaidVoice { id: string; model: VoiceModel; voice: string; provider: 'venice' | 'workers-ai'; tier: Tier; label: string }
export const PAID_VOICES: PaidVoice[];                 // id is `${model}:${voice}`
export const PRICE_CENTS: Record<Tier, number>;        // { basic: 500, premium: 800 }
export const voicesFor: (provider: string, tier: Tier) => PaidVoice[];   // premium includes basic
export const defaultVoice: (provider: string, tier: Tier) => PaidVoice;  // af_sky, athena (aura-1), eve, asteria (aura-2)
export const shortlist: (provider: string) => PaidVoice[];               // as named in the spec
// voiceBalance.ts
export function codeFor(secret: string, ref: string, tier?: Tier): string;  // default 'basic', unchanged value
export const tierOfCode: (code: string) => Tier;
```

- [ ] **Step 1: Write the failing test**
```ts
const n = (m: string) => PAID_VOICES.filter((v) => v.model === m).length;
ok('the picked voices', n('kokoro') === 20 && n('aura-1') === 6 && n('xai') === 24 && n('aura-2') === 27);
ok('premium includes basic, on the same service only', voicesFor('venice', 'premium').length === 44 && voicesFor('venice', 'basic').length === 20 && voicesFor('workers-ai', 'premium').length === 33);
ok('defaults', defaultVoice('venice', 'basic').voice === 'af_sky' && defaultVoice('workers-ai', 'basic').voice === 'athena' && defaultVoice('venice', 'premium').voice === 'eve' && defaultVoice('workers-ai', 'premium').id === 'aura-2:asteria');
ok('Kokoro names say accent and speaker', PAID_VOICES.find((v) => v.id === 'kokoro:af_heart')!.label === 'Heart, US woman');
const a = codeFor('s', 'r'), p = codeFor('s', 'r', 'premium');
ok('tiers', a.startsWith('NVA-') && p.startsWith('NVP-') && a.slice(4) !== p.slice(4) && tierOfCode(p) === 'premium');
ok('typed back', normalizeCode(p.toLowerCase()) === p && normalizeCode(a.slice(4)) === a);
ok('the basic value is what was already sold', a === codeFor('s', 'r', 'basic'));
```
Before editing `voiceBalance.ts`, also pin one literal: run `codeFor('s','r')` and assert that exact string.
- [ ] **Step 2:** `node tests/voice-catalog.test.mts`; expect module not found.
- [ ] **Step 3:** Implement. Premium HMAC input is `voice-code|premium|${ref}`; basic stays `voice-code|${ref}`. `normalizeCode` strips `NVA` or `NVP` and keeps the tier. Kokoro labels come from the prefix (`af` US woman, `am` US man, `bf` British woman, `bm` British man); others are the capitalised name.
- [ ] **Step 4:** Test passes. **Step 5:** `npm run check`; commit "Add the voice list and premium codes".

### Task 2: Speaking in the chosen voice

**Files:** Create `src/lib/voiceDelivery.ts`. Modify `netlify/functions/speak.mts`, `tests/voice-functions.test.mts`.

**Interfaces:** Consumes Task 1. Request body gains `voice?: string` (a `PaidVoice.id`). Produces `directed(text: string): string`.

- [ ] **Step 1: Failing tests**
```ts
ok('soft, with a pause between paragraphs', directed('One.\n\nTwo.') === '<soft>One. [pause] Two.</soft>');
ok('tags already in the text are removed', directed('a [laugh] <whisper>b</whisper>') === '<soft>a b</soft>');
```
and through `handleSpeak`, using the file's existing fetch capture: a premium code with `voice: 'xai:eve'` sends `model: 'tts-xai-v1'`, `voice: 'eve'`, `input` wrapped in `<soft>`, and spends `text.length` only; a Basic code with `xai:eve` answers 403 `voice` and the balance is unchanged; `xai:eve` in a Cloudflare conversation answers 403 `voice`; `aura-2:thalia` posts to `.../@cf/deepgram/aura-2-en` with `speaker: 'thalia'` and no tags; a paid request with no `voice` and tiers off sends today's request exactly.
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement. Check the voice before `spend`. A code request with no `voice` uses today's default when `VOICE_TIERS` is unset, else `defaultVoice(provider, tier)`. A Premium code works whether or not the switch is on. The unpaid test path ignores `voice`. Apply `directed()` to xAI only, after the proof check and `forSpeech`.
- [ ] **Step 4:** Tests pass. **Step 5:** commit "Speak in the chosen voice, softly for xAI".

### Task 3: Selling the two tiers

**Files:** Modify `src/lib/voiceSales.ts`, `netlify/functions/voice-checkout.mts`, `netlify/functions/voice-webhook.mts`, `tests/voice-sales.test.mts`, `tests/voice-functions.test.mts`.

**Interfaces:** `checkoutParams(origin, secret, now?, ref?, live?, tier: Tier | null = null)`. `null` means tiers off: today's names and price. Metadata `voice_tier` goes on the session and the payment. Checkout body `{ tier?: 'basic' | 'premium' }`.

- [ ] **Step 1: Failing tests:** premium params have `unit_amount` 800, a name starting `Nenya AI voice Premium, 100,000 characters. Code NVP-` and `voice_tier: 'premium'` in both metadata; basic has 500 and `Basic`; `null` deep-equals today's params. `settle` grants an `NVP-` code for a premium session with `amount_subtotal` 800; refuses a premium session at 500; grants `NVA-` for a session with no `voice_tier` at 500. A refund event whose payment has `voice_tier: 'premium'` voids the `NVP-` code. The handler answers 400 to an unknown tier, and ignores `tier` when `VOICE_TIERS` is unset.
- [ ] **Step 2:** Run; they fail.
- [ ] **Step 3:** Implement; `settle` takes the expected amount from `PRICE_CENTS[tier]`. The description gains one sentence naming what the tier includes.
- [ ] **Step 4:** Tests pass. **Step 5:** commit "Sell Basic and Premium voice packs".

### Task 4: Picker and samples

**Files:** Create `src/coach/VoicePicker.tsx`, `public/voice-samples/*.mp3` (77 files), `tests/voice-picker.test.mts`. Modify `src/coach/ReadAloud.tsx`.

**Interfaces:** Consumes Tasks 1 to 3. Produces `sampleUrl(v: PaidVoice): string` in `voiceCatalog.ts`: `/voice-samples/${model}-${voice}.mp3`.

- [ ] **Step 1:** Gate: read both services' terms and record in the spec that generated audio may be published. If either forbids it or is unclear, stop and ask the owner.
- [ ] **Step 2: Failing test:** every `PAID_VOICES` entry has a file of over 1,000 bytes at `public` + `sampleUrl(v)`, and `public/voice-samples` holds nothing else; `ReadAloud.tsx` sends `voice` in the speak body, keys the heard-audio cache by voice and text, and renders `VoicePicker` only when `VITE_VOICE_TIERS === 'on'`.
- [ ] **Step 3:** Copy the 77 picked files from `~/Desktop/nenya-voice-samples` (`<model>-<voice>.mp3`).
- [ ] **Step 4:** Implement: shortlist, "Show all voices", a play button per voice (one sample at a time, stopping any reading), premium voices marked and not selectable with a Basic code, two buy buttons with prices, one code box. xAI samples were recorded without tags: record the 24 again with `directed()` so a sample matches what is sold (needs the owner's Venice key).
- [ ] **Step 5: Speed slider, test first.** `ReadAloud.tsx` shows a range input labelled `Speed` (min 0.7, max 1, step 0.05, start 1) only for a Kokoro or Aura voice; xAI plays at 1. Play the paid audio and the samples through one `HTMLAudioElement` with `preservesPitch = true` and `playbackRate` set from the slider (an `AudioBufferSourceNode`'s rate would lower the pitch). Source is a blob URL, revoked after use, so add `blob:` under `media-src` in `netlify.toml`'s policy. Play a silent clip on the same press that turns reading on, or phones refuse later playback. The speed stays in component state. Test: the source has those attributes and no storage write for it, and the policy allows `blob:` media. Try it on a real iPhone on staging.
- [ ] **Step 6:** Tests pass; try it in the browser pane with `VITE_COACH_VOICE`, `VITE_VOICE_SALES` and `VITE_VOICE_TIERS` on, at desktop and phone widths. **Step 7:** commit "Let buyers choose and hear a voice".

### Task 5: Words, Terms and settings

**Files:** Modify `src/lib/legalDocument.ts`, `src/lib/paidVoiceNote.ts`, `src/lib/voiceInstructions.ts`, `src/lib/envReview.ts`, `netlify.toml`, `docs/data-register.md`, `docs/production-env.md`, `docs/coach-features.md`, `docs/voice-go-live.md`, `docs/legal/README.md`; add an archive file; extend `tests/voice-terms.test.mts`, `tests/paid-voice-note.test.mts`.

- [ ] **Step 1:** Archive the Terms in force (`docs/legal/README.md`).
- [ ] **Step 2: Failing tests:** tiers on, the Terms name both prices, both code types, what Premium includes and the date `January 4, 2027` (proposed; confirm with the owner, and change it to the go-live day); `serverTermsDate({ VITE_VOICE_TIERS: 'on', VITE_VOICE_SALES: 'on' })` agrees; tiers off, text and date are unchanged. The site sentence with tiers on: "One extra is paid: an AI voice that reads the coach’s replies aloud, from $5 for 100,000 characters, for adults in the United States."
- [ ] **Step 3:** Implement. The tiers date is checked first in `termsDateFor`. Replace `VOICE_CHOICE` when tiers are on. Add `VITE_VOICE_TIERS` to the dev context in `netlify.toml`.
- [ ] **Step 4:** Tests pass; commit "Describe the two voice tiers". Send the owner the new Terms wording to approve.

## After the tasks (owner)
On `nenyastaging`: set sandbox Stripe keys, `VOICE_SALES=test`, the sales and tiers switches, then buy each tier and listen on both services. Then decide the date and turn `VOICE_TIERS` and `VITE_VOICE_TIERS` on in production.
