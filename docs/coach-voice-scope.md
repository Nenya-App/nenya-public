# Scope: a spoken voice for the coach

Status (2026-12-12): **the free device voice is built, on staging only** (`VITE_COACH_VOICE=on`; `src/lib/readAloud.ts`, `src/coach/ReadAloud.tsx`), not yet tried by ear. The AI voice is built without any payment step (`/api/speak`, `COACH_AI_VOICE`): `on` for testing on staging; on production the owner's plan is `owner` (their token only). Charging for it is still not designed. The choice screen and the opening notes have a "Read this page to me" button (owner, 2026-12-12). The rest and pause screens do not.

## Who it is for
A person who cannot easily type, or cannot easily read the screen. Nothing else is being solved here: this is not a spoken conversation and not a voice companion. It should be as simple as possible and sound good.

## Approaches considered
| | What it is | Trade-off |
|---|---|---|
| A | The device's own dictation and built-in voice | Smallest; we never handle a recording. Voice quality varies a lot between devices. |
| **B (owner picked)** | Dictation from the device; replies can be read in an AI voice | Good voice where it matters. Speaking in still uses what the device already has. |
| C | B plus our own transcription | A voice and any names in it would reach an AI service with nothing removed; the microphone block would have to be lifted. |

## Owner's decisions (2026-12-12)
- Approach B.
- Two voices are offered: the **device's voice, free**, and an **AI voice, paid**.
- Paid revenue is acceptable. It is not nonprofit-eligible under the Fractured Atlas agreement, so it needs its own payment processor, outside this repo. **Which one, and how it sells access, is not settled.**
- The older Aura voice (Aura-1) may be used for the paid voice.
- The breathing tool keeps the human-recordings stance (accessibility-audio-scope.md). The coach's voice is AI, because the words are generated.

## The free voice (can ship by itself)
- A "Read replies aloud" switch in the coach, **off by default**, so it does not talk over a screen reader. A replay and a stop control on each reply.
- Uses the browser's speech synthesis, **only voices that run on the device** (`localService`). Some browser voices send the text to the browser's maker; those are not offered. If there is no on-device voice, the switch says so and stays off.
- Nothing leaves the device, so it also works in sealed mode and needs no server, header or storage change.
- Speaking in: the person uses their device's dictation key. We build nothing, and the microphone stays blocked for the site. The help text says that the device's maker may process that audio, under the person's own device settings.
- Silenced at once when switched off, on Emergency Exit and when the tab is hidden.

## The paid voice (on hold until the payment side is settled)
- The audio comes from **the same service the person chose**, so "your words are not sent to the other service" stays true: Venice for a Venice conversation (Kokoro, listed as Private), Cloudflare for a Workers AI conversation (Aura-1).
- Not offered in sealed mode: neither service documents end-to-end encrypted audio.
- One possible shape (Claude's proposal; nobody has agreed to provide it): a **prepaid voice code** with a character balance. The person pastes it into the coach. Nenya keeps only the code and what is left on it: no account, no name, nothing tying it to what was said. Refunds and receipts stay on the payment side.
- Only the replies are spoken, so only text the coach generated is sent for audio.

## Costs (provider list prices read 2026-12-12; a 500-character reply)
| Voice | Cost per reply | Note |
|---|---|---|
| Device | nothing | |
| Venice Kokoro | about $0.002 | $3.50 per million characters |
| Cloudflare Aura-1 | about $0.008 | about 680 of the 10,000 free daily Neurons |

Cloudflare's free daily allowance is shared with the coach's replies. **Paid audio on Cloudflare needs the Workers Paid plan first**, or paid requests can fail and use up what the free coach runs on.

## Before the paid voice is built
- Listen to samples of both voices and choose. Nobody has heard them yet.
- Check Aura-1's data retention statement and both services' terms for reading generated text aloud.
- Terms and the choice screen: what is sent for audio, to whom, and what is kept about a voice code.
- Settle price, balance size and what happens to an unused balance, on the payment side.

## Not in this scope
A microphone button, our own transcription, live back-and-forth speech, voice cloning, and any voice for the breathing tool.
