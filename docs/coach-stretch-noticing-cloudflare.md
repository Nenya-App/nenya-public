# Stretch: noticing thinking patterns with Clef-flash

**Draft for the owner's approval, 2026-12-16. Nothing here is built.** It changes one part of `docs/coach-stretch-scope.md`: who notices the pattern.

## What the person sees
In Stretch, on Cloudflare, a reply may come with a button that opens a card about one thinking pattern. It is the card offer the site already has: ignoring it is fine, and there are at most two in a conversation. The coach's reply is not changed by it.

On Venice there are no pattern cards from noticing. Cards offered from the site's own phrase lists stay on both.

## Today
With `COACH_STRETCH_CARDS=on` (dev and staging only), the coach's own model is sent the latest message and all the pattern names, and names one or none. It has not been measured the way Clef-flash has.

## Proposed
- **Who notices:** `@cf/cloudflare/clef-flash`, when the conversation's service is Cloudflare. It replaces the coach's-own-model call there.
- **What it is sent:** the latest message only, after the same name and number removal as the reply, with the pattern names and descriptions.
- **When a card is offered:** the strongest pattern scores 0.70 or higher.
- **When it is not asked at all:** Stretch softened or was set aside, any safety or wellbeing sign, two cards already offered, or anything in the conversation about fear, being hurt, controlled or threatened, or the person's own violent behaviour (the same hold-back as "guess their side", `docs/coach-stretch-their-side.md`). The last one is new for cards.
- **If the call fails or the allowance is used up:** no card, and the reply is unaffected.
- **Turning it off:** unset `COACH_STRETCH_CARDS`. For the person, the card is a button they can ignore.
- **Wording to add:** the Terms (Section 15) and the Cloudflare card on the choice screen say that, in Stretch, a second model at Cloudflare reads the latest message to suggest a card. The owner approves the words.

## What the test showed
On 40 invented messages Clef-flash matched `metis` closely (`docs/greenpt-tools-scope.md`). At 0.70 it offered a card for 8 of 20 pattern messages, 6 of them the intended one, and none of 20 everyday messages. The larger run was `metis`'s, not Clef-flash's: 1 everyday message in 129.

## Cost
About 21 Neurons for each checked message, from the 10,000 free a day that replies also use. A conversation can make up to five checks (about 105 Neurons).

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **Clef-flash on Cloudflare only (proposed)** | Measured, and Venice users' words stay away from Cloudflare. Venice users get fewer cards. |
| Clef-flash for everyone | Same cards on both, but a Venice user's words would also go to Cloudflare. |
| The coach's own model on both, as built now | No second model and no new wording, but its accuracy is unmeasured. |

## Before the live site
1. Run new invented messages, not the ones the 0.70 cut-off was read from.
2. The owner reads and approves the pattern cards, and they are uploaded to the live store.
3. The Terms wording is approved.

No clinician has reviewed this, and the pages keep saying so. The hold-back is English phrase matching and can miss.

## Tests
Invented messages, with a stand-in for Cloudflare: a card at 0.70 and none below it; no call on Venice, when Stretch softened, on a safety sign, for each hold-back case, or after two cards; a failed call leaves the reply as it was.
