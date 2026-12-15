# Scope: speaking a message, and paid audio without an account

Status (2026-12-15): **a draft for the owner's approval. Nothing here is built.** It adds to coach-voice-scope.md and changes one of its decisions.

## Intent
For a person who cannot easily type or read: an AI voice reads replies, and speech-to-text puts spoken words into the message box. These cost money to run, so they can be paid for, with no account, and in a way that does not let our server connect a purchase to what was said.

The free device voice and the device's own dictation stay free and stay offered first.

## Owner's decisions (2026-12-15)
- Add speech-to-text with GreenPT. This reverses the 2026-12-12 choice of the device's dictation only.
- Pay with **blind-signed passes**.
- The first version sells **audio only**. Conversations stay at 5 exchanges.

## Goals, and what this is not
- No account, name or email on our side.
- Our server cannot tell which purchase a pass came from.
- Not a spoken conversation or voice companion. No live two-way speech, no voice cloning, nothing for the breathing tool, no longer conversations yet.
- Not a payment system that holds or moves value. The payment processor takes the money; we sign passes.

## Which audio each conversation gets
A conversation's words go only to the service the person chose, as now.

| Service | AI voice reads replies | Speak a message |
|---|---|---|
| Venice AI | yes (Kokoro) | device dictation only |
| Cloudflare | yes (Aura-1) | device dictation only |
| GreenPT | no model for it | yes (GreenPT's speech-to-text) |

Sealed mode has neither. Adding transcription on Venice or Cloudflare is a later question.

## Speaking a message
1. The person presses "Record", speaks, presses "Stop". Nothing records before the press, and a visible sign shows while it does. A recording stops by itself at 60 seconds.
2. The recording goes through our function to GreenPT (`POST https://api.greenpt.ai/v1/listen`; the European address for it must be confirmed). We do not store or log it.
3. The words appear in the message box. The person reads, edits, and sends them like typed text, so the existing name removal and checks apply **to the text**.

What the person must be told before the first recording: **their voice, with any names spoken, reaches GreenPT with nothing removed.** GreenPT says it discards audio after transcription; we cannot check that. The site's `Permissions-Policy` must change from `microphone=()` to `microphone=(self)`.

## Passes
A pass is a random number with our signature on it. One pass is worth one fixed amount: proposed, 500 characters of AI voice or one minute of speech. Passes are sold only in fixed packs.

**Buying**
1. The browser makes the random numbers and scrambles ("blinds") them.
2. The person pays on the processor's own page.
3. The browser sends the scrambled numbers with the order reference. Our server asks the processor whether that order is paid and unused, and signs without seeing the numbers.
4. The browser unscrambles. It now holds passes the server has never seen.

The browser saves its numbers **before** paying, and the server keeps the order reference with a fingerprint of what it signed, so a closed tab can ask again and get the same signatures, and nothing more.

**Using**
A request for audio carries a pass. The server checks the signature, records the pass as used (one atomic write, so it cannot be spent twice), then calls the service. If the service fails, the pass is released.

**Built from** RSA blind signatures (RFC 9474), using a maintained library for blinding and signing and the browser's own signature check. We write no cryptography of our own. Signing keys are secrets set by the owner; the key is changed rarely, because everyone holding passes from one key is one crowd to hide in.

**Keeping them.** In the browser, with a "Save my passes to a file" button. Cleared storage or a lost file means lost passes.

## What this does not hide
Say all of this on the page that sells them.
- The processor knows who paid, and the card statement shows it.
- Our server sees the audio or text that arrives with a pass, and several passes used in one visit are visibly from one visit.
- Network address and timing could suggest a link, most of all while very few people buy. **With one buyer the signature hides nothing in practice.**

## Approaches considered
| | What it is | Trade-off |
|---|---|---|
| Prepaid code | A code with a balance | Simplest, and refundable. All uses are linked, and possibly to the purchase. |
| **Blind-signed passes (picked)** | Single-use signed numbers | Purchase and use cannot be linked by the signature. More work; lost passes and refunds are hard. |
| A Privacy Pass issuer run by someone else | A standard service | No issuer we know of sells paid passes to a small site; another party to trust. |

For transcription: the device's dictation (no work, stays free) or GreenPT's (picked: works where the device has none). Live streaming transcription was left out: it is more work and reads like a voice chat.

## Costs
GreenPT lists speech-to-text at about €0.23 to €0.28 per hour of recorded audio before tax (read 2026-12-15), so under half a cent a minute. Voice costs are in coach-voice-scope.md. Card fees will be far larger than these on a small purchase, so price by the pack. Price and pack size are not decided.

## Open questions for the owner
1. **Emergency Exit:** does it erase stored passes? Erasing loses money; keeping them leaves a trace of the visit on the device. Proposed: keep nothing in the browser unless the person chooses to, and say so at purchase.
2. **Refunds:** passes cannot be matched to a purchase once issued. Proposed: refundable only if never issued; otherwise say "not refundable" before payment, if the law and the processor allow it.
3. **Expiry:** proposed none. Rules on prepaid value may forbid it; check.

## Before building
- Ask Fractured Atlas how earned income must be handled.
- Confirm that the processor (Zoho was expected) has a hosted payment page and a server-side way to confirm an order.
- Confirm GreenPT's European speech address, its terms on audio, and which recording formats it accepts from Safari, Firefox and Chrome.
- Terms and the choice screen: audio sent to GreenPT, passes, refunds, what is stored. A new effective date.

## Order of work
1. Speech-to-text on staging, with no payment, behind a switch (on production: owner token only).
2. Passes on staging with the processor's test mode.
3. Terms, then production on the owner's word.
