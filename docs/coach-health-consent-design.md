# Design: a separate consent box for health information

**Approved by the owner 2026-12-15 and built on dev behind `VITE_HEALTH_CONSENT=on`.** As built, withdrawing reloads the coach page, which clears the conversation. This is not legal advice, and no lawyer has reviewed the wording.

## Why
People tell the coach about their health and state of mind. Agreeing to the Terms is not explicit consent to that being processed ([GDPR Art. 9(2)(a)](https://gdpr-info.eu/art-9-gdpr/)). A box of its own is needed before opening in the EU, and it is good practice everywhere.

## What the visitor sees
On the screen before a conversation, just above "I understand, start": one box, unticked.

> ☐ I agree that what I type may include information about my health, including my mental health, and that Nenya may send it to [the service chosen] to write replies and to check for danger.

Beneath it, smaller:

> Your messages pass through our web host, Netlify, and go to [the service chosen]. Nenya does not store them. You can stop at any time and untick this box; what has already been sent cannot be called back. The coach cannot run without this.

## How it behaves
- "I understand, start" does nothing until the box is ticked, and says why.
- It is asked for each new conversation and kept only in the open page. Nothing is saved on the device.
- Choosing a different service clears the tick.
- During a conversation, "Stop and withdraw" ends it, and nothing more is sent.
- It is separate from the Terms agreement, the humanity check and "Send anyway".

## The server
The page sends which wording was agreed to, and for which service, with each request. The server refuses a request without it, **before reading the message**, so an old or altered page cannot skip the box. The same applies to the summary and to shared reflections.

We keep no record of who agreed, because we keep no accounts. What we can show is that the site does not process a message without the tick. A signed transcript notes the wording's date.

## Approaches
| | Trade-off |
|---|---|
| **A. Everyone sees the box (proposed)** | One flow to build and test; one more tap for US visitors |
| B. Only visitors placed in the EU or UK | Less friction, but a location guess decides who is asked, and there is nobody to ask there yet |
| C. A sentence added to "I understand, start" | No new control, but bundled consent does not count as explicit |

## Also changes
Terms Section 15 gains a short paragraph saying the above. The effective date moves and the outgoing text is archived, so returning visitors agree again.

## What it does not settle
- **GreenPT:** its terms still require a written amendment. This box does not replace it.
- **Other people:** nobody can consent for someone they mention. The advice to leave out identifying details stays.
- **Under 18s:** the coach allows 13 and older. Whether a young person's tick is enough, and from what age, differs by country and needs a lawyer before the EU.
- **The wording:** whether it is specific enough is a lawyer's question.

## Tests
No start without the tick; the server refuses a missing, old or wrong-service consent without reading the message; changing service clears it; withdrawing ends the conversation.
