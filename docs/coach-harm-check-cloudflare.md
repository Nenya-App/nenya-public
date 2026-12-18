# Noticing harm with a model, on Cloudflare

**Approved by the owner 2026-12-16 and built on dev, switched off.** The Terms words below still need approval, and production stays without the switch until then. Figures are in `docs/coach-stretch-their-side.md`.

## What and why
The coach adapts when a person describes being controlled, threatened, frightened or hurt: Stretch challenges no thought, and some help is held back. Today phrase lists decide this, and on invented messages they caught 8 of 49. Clef (27B) caught 38, and wrongly held 1 of 28 ordinary ones.

The owner, 2026-12-16: the signs should inform the coach's responses and which cards are presented; use the model only for Cloudflare conversations.

## Proposed
- **Which conversations:** Cloudflare only. Venice conversations keep the phrase lists, and nothing of theirs goes to the check.
- **What it is sent:** the person's messages in this conversation, after the same name and number removal as the reply.
- **The question:** the one in `scripts/harm-check.mjs`, unchanged from the test.
- **Cut-off:** 0.50, fixed here before the fresh messages are run.
- **What a yes changes:** Stretch is set aside with its usual line; no pattern card is looked for and no card about judging is offered; word help and approach notes stand down.
- **What it never changes:** the crisis and safety checks, their notices, and the two-sided sentence builder. It ends no conversation and shows the person no label.
- **Lists or model:** the model decides. If it is slow or unavailable, the phrase lists decide, as today.
- **Waiting:** the reply is not written until the check answers, for 1.5 seconds at most.
- **Switch:** `COACH_HARM_CHECK=on`, off by default.
- **Kept:** counts only (yes, no, unavailable). No text and no score.
- **Other checks:** the engagement notes keep their own wider lists, and a yes also holds them back. A new conversation that a limit is about to refuse is not sent to the check.
- **Terms (draft for Section 15, not yet in the Terms):** "If you choose Cloudflare, a second model (Cloudflare's Clef) also reads what you have written in the conversation, with names and numbers removed as for the reply, to notice signs that someone may be controlling, frightening or hurting you or another person. When it does, the coach holds back some suggestions. It can miss things and can be wrong. Its answer is not stored; only a daily count is kept."

## Fresh messages (run 2026-12-16, after the cut-off and bar were fixed)
23 invented messages that should be held and 22 ordinary lookalikes, written differently from the first set.

| Who is checking (0.50) | Held, of 23 | Held, of 22 ordinary | Response time, median / 95th percentile |
|---|---|---|---|
| Phrase lists | 0 | 1 | |
| Clef-flash | 14 | 0 | 254 / 467 ms |
| Clef | 21 | 0 | 275 / 523 ms |

Clef meets the bar below (at least 18 of 23, no more than 2 of 22) and answers well inside 1.5 seconds. Clef-flash does not meet it. Claude wrote both the messages and this design; they have not been tried on real accounts.

## Cost
About 4 Neurons for a one-message check, more as a conversation grows: at five exchanges, very roughly 30 to 50 Neurons, from the 10,000 free a day that replies also use.

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **The model decides, lists as the fallback (proposed)** | Most caught in the test; fewer false alarms than the lists. A second model call, and a short wait. |
| The model or the lists, either one | Cannot miss what the lists catch, but in the test they caught nothing extra and added 6 false alarms. |
| Lists only, as today | No second call; misses most. |
| Clef-flash | Cheaper and smaller; caught 24 against 38. |

## Before it is switched on
1. The owner reads the fresh messages (private, set B2), then they are run.
2. It should catch at least three in four of those that should be held, and hold no more than one in ten ordinary ones. *Proposed bar.*
3. Its response time is measured from the same run.
4. The Terms words are approved.

## Limits
It will miss some and sometimes hold back where it need not. Both sets of test messages were drafted by models, not by people who have lived this. English only. No clinician has reviewed it.

## Tests
With a stand-in model: each effect on a yes; no call on Venice or with the switch off; the lists used when the call fails or times out; crisis behaviour unchanged either way.
