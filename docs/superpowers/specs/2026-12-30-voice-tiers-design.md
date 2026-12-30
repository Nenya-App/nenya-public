# Paid AI voice: Basic and Premium, with a choice of voice

Status (2026-12-30): design written from the owner's choices, approved by the owner; reading style added the same day. Nothing here is built. It
changes `2026-12-29-paid-ai-voice-design.md`, which stays right about everything not named below.

## Why
The owner tried the paid voice and wants better voices, a choice between them, and a sample of each before buying.

## Decided by the owner
- Two tiers, Basic and Premium, on each service: all four speech models.
- The voices below, picked after listening (`scripts/voice-samples.mts`). The xAI voices were by far the best.
- Basic $5 and Premium $8. Premium includes the Basic voices. One code works on both services.

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **A. Price by tier** (chosen) | Clear prices; two things to buy |
| B. One pack, premium voices use characters faster | Free to switch; hard to explain |
| C. One price, different pack sizes | Simple checkout; Premium looks like less |
| D. xAI voices only | Simplest; nothing to sell in Cloudflare conversations |

## The tiers
100,000 characters each, one-time, US only, as now.

| Tier | Price | Code starts | Venice conversations | Cloudflare conversations |
| --- | --- | --- | --- | --- |
| Basic | $5 | `NVA-` | Kokoro, 20 voices | Aura-1, 6 voices |
| Premium | $8 | `NVP-` | xAI, 24 voices, and the Basic ones | Aura-2, 27 voices, and the Basic ones |

- **Kokoro:** af_aoede af_heart af_nicole af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_lily bm_fable bm_george bm_lewis
- **Aura-1:** angus arcas athena zeus helios stella
- **xAI:** altair ara atlas carina castor celeste cosmo eve helios helix iris kepler leo lumen luna lux naksh orion rex rigel sal ursa zagan zenith
- **Aura-2:** amalthea apollo arcas aries asteria athena callista cora cordelia delia draco electra hyperion iris janus jupiter minerva neptune odysseus orion pandora phoebe pluto saturn thalia theia vesta

A voice always comes from the service the conversation runs on, so "your words are not sent to the other service" stays
true.

## What a visitor sees
- Under **Read replies aloud**, a voice is already chosen, with a few more beside it and **Show all voices** below.
- Each voice has a name and a play button. Kokoro names say accent and speaker ("Heart, US woman"). Premium voices are
  marked.
- Two buy buttons, Basic and Premium, and one box that takes either kind of code.
- With a Basic code, Premium voices can be played as samples but not chosen.
- Samples are fixed recordings stored on the site, so playing one costs nothing and sends nothing to an AI service. They
  are the recordings as made when the owner picked the voices (owner, 2026-12-30): none was recorded again, so the xAI
  samples lack the soft tags that replies get, and can sound different from a reply.
- The voice can be changed while a conversation is running. Nothing already bought is stopped; the change applies from the
  next thing read, which is fetched in the new voice.
- A balance belongs to the code and carries over between conversations. The page keeps the code, the chosen voice and the
  speed in memory only, so the code is pasted again after the page is reopened or a new conversation is started.
- The shortlist (my proposal): Premium `eve`, `ara`, `leo`, `rex` and Basic `af_heart`, `am_michael` on Venice; Premium
  `asteria`, `thalia`, `orion`, `apollo` and Basic `athena`, `arcas` on Cloudflare.

## How it works
- **One list** of voices (id, name, model, service, tier), used by the page and the server. The server refuses a voice
  that is not on it, not of the conversation's service, or Premium with a Basic code.
- **The tier is in the code** (`NVA-` or `NVP-`), so stored balances do not change and codes already sold keep working as
  Basic. A Premium code is worked out separately, so editing the prefix gives a code that does not exist.
- **Checkout** takes the tier. The tier is kept in the session's and the payment's metadata, names the line item and sets
  the price `settle()` expects. No tier means Basic, so a payment already under way still settles. A refund voids the
  code of the right tier.
- **Default voice:** Basic `af_sky` on Venice and `athena` on Cloudflare (the current `asteria` Aura-1 voice was not
  picked). Premium `eve` and `asteria` (Aura-2).
- **Reading style:** xAI voices read softly, with a pause between paragraphs (the owner heard `<soft>` and `[pause]` work
  through Venice). The server adds the tags after it has checked the reply, removes any that were already in the text, and
  does not count them against the buyer's balance.
- **Other models:** no tags, punctuation changes or speed sent to the service; the owner heard them and they sounded worse.
  Instead the page has a **Speed** slider for Kokoro and Aura voices, from 0.7 to 1.0 (my proposal), that slows playback in
  the browser without lowering the pitch. It takes effect at once, on replies and samples, costs nothing, sends nothing and
  is not remembered after the page closes.
- Discount codes, the daily limits and the 30-minute checkout are unchanged. A discount code applies to either tier.

## Words and Terms
- The Terms and Privacy Policy describe both tiers, their prices and what each includes. New effective date (the day it
  goes live), outgoing text archived first, so visitors agree again. No lawyer has reviewed either text.
- Update the paid-voice sentence used across the site, the Stripe description and the data register.

## Release
Sales are live, and a merge to `main` deploys. So the change sits behind a new switch, `VOICE_TIERS` (with
`VITE_VOICE_TIERS` for the build), off in production. Off, the site behaves as it does today. The owner tries it on
staging, then turns it on.

## To check before building or releasing
- Both services allow their generated audio to be published as samples.
- Whether Terms or other pages name the current voice models.
- Aura-2 and xAI through the functions: the sample script has made audio with them, the site has not.
- Whether anyone besides the owner has bought a code (the design keeps such codes working either way).

## Not in this change
Voice cloning, trying a voice with your own text before buying, moving a balance between tiers.
