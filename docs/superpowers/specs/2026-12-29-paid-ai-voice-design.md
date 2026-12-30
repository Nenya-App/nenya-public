# Paying for the AI voice: design

Status (2026-12-29): **approved by the owner for a sandbox build**, with Stripe Managed Payments and charge-then-refund. Model-drafted. Not legal or tax advice.

## Intent
Sell one thing: 100,000 characters of AI voice for coach replies, $5, one-time, US only, USD only, as earned revenue outside Fractured Atlas. The coach and the device voice stay free. No accounts. Nothing about the buyer is stored by Nenya.

Not in scope: subscriptions, invoices, tiers, merchandise, donations, live keys, production.

## Seller and why
The planner gave Stripe-hosted Checkout, one-time, with a webhook. No Invoicing. The owner chose **Stripe Managed Payments**: Stripe's Link is seller of record and handles sales tax, 3.5% on top (about $4.38 of $5 kept).
Tested in the sandbox on 2026-12-29: Managed Payments **refuses hold-then-charge** ("does not support separate authorization and capture"). So the card is charged, then **refunded if it is not a US card**. Some fees may not come back.
Also seen in that test: Managed Payments is enabled on the sandbox; it offers card and Cash App; Adaptive Pricing and automatic tax are on and cannot be set.

## Flow
1. **Buy.** `POST /api/voice-checkout`: origin, US connection, rate limit. Session: `mode=payment`, `managed_payments.enabled=true`, one inline price of 500 `usd`, `tax_behavior=exclusive` (buyer pays $5 plus any tax), an eligible digital tax code, `metadata.product=voice`, `expires_at` 30 minutes, `success_url` = `/coach#voice={CHECKOUT_SESSION_ID}` (a fragment, not sent to our host's logs). Checkout opens in a **new tab**, so the conversation is not lost.
2. **Settle** (return page and webhook, safe to run twice): the session must be complete, paid, `usd`, subtotal 500, product `voice`. A card must be from the US or a US territory; Cash App Pay is US only; anything else or unreadable is refunded. A refunded or disputed charge gets no code.
3. **Code.** `HMAC(VOICE_CODE_SECRET, a random reference)`, 20 readable characters, made before checkout; the reference is kept on the session and the payment. The code is on the item line ("… Code NVA-… (US cards only)"), so Stripe's invoice carries it; it does nothing until a US payment settles. Stripe and Link therefore hold the code next to the buyer's details. The balance is stored under a one-way hash of the code, written only if absent: a number, nothing else.
4. **Show.** `POST /api/voice-claim`. The page's main button makes a Nenya PDF of the code on the device (`src/lib/voiceCodePdf.ts`), and says the invoice from Link has it too. Shown again only within an hour of buying and while unused. The fragment stays in the address bar so a reload works, and is removed once the code can no longer be shown. No cookie, nothing written to the device.
5. **Use.** The code stays in tab memory. `/api/speak` takes the characters from the balance, sends only the text to the voice service, and gives them back if no audio comes.
**Look of Stripe's page** (owner's choice, 2026-12-29): brand colors only, set per session with `branding_settings`: cream `#F5F1ED`, gold button `#DDB88C`, rounded corners, Inter (Stripe offers none of the site's fonts). Session colors are not sent to Stripe: they are also the ID for "Save and return later". Tried in the sandbox on 2026-12-29: Stripe accepted all of it; cream (order summary only) and the description showed, but the **Pay button stayed Link's green**, not gold. The description is cut after about two lines until expanded.

6. **Webhook** `/api/voice-webhook`, signature checked on the raw body: `checkout.session.completed` settles; `charge.refunded` (any amount) and `charge.dispute.created` set the balance to zero.

## Parts
- `netlify/functions/voice-checkout.mts`, `voice-claim.mts`, `voice-webhook.mts`; `speak.mts` gains the code check and a paid daily cap separate from the free one.
- `src/lib/voiceSales.ts` (settle, code, balance). Balance store uses strong consistency and compare-and-set.
- The official `stripe` package, server side only.
- Page: a buy button, the code screen, a code box. No audio in sealed mode.
- Switch `VOICE_SALES`: unset is off everywhere. A live key is refused unless it is set to `live`.
- Tests with Stripe mocked: repeat claim, duplicate and late webhooks, non-US card, refund before fulfilment, two tabs spending at once.
- Keys: the owner puts a sandbox secret key and the webhook secret in `.env.local`. Never in chat.

## To check in the sandbox before anyone relies on it
- A test purchase shows the card country on the charge. **Link payments** may not show one, which would refund real US buyers.
- We can refund a Managed Payments charge ourselves, and what fees come back. (Answered below.)
- The tax code is the right one for an AI voice pack, and Stripe accepts the product as eligible (live eligibility is Stripe's review).
- `{CHECKOUT_SESSION_ID}` is filled in inside a fragment; the staging password does not block the webhook.

### Sandbox test purchase, 2026-12-29
Run with the two voice functions served locally and the balance in memory; not on Netlify, and not through the buy button.
- A US test card typed on the checkout page showed its card country (US) on the charge, and the return page showed a code. A card saved in Link is still untested.
- $5.00 plus $0.49 sales tax (a Minnesota address) = $5.49. The charge showed a $0.46 Stripe processing fee and the $0.49 tax withheld; no separate Managed Payments fee line appeared, so the 3.5% is unconfirmed.
- `{CHECKOUT_SESSION_ID}` was filled in inside the fragment. The card statement reads `LINK.COM* NENYA SANDBO`. Stripe's page collected name, email and billing address.
- A Canada test card was charged $5.65 ($0.65 tax), refunded in full by our own code, and got no code. The tax came back; the $0.55 processing fee did not, so each refused buyer costs Nenya about that much (sandbox figure).
- With the code on the item line, a further US test purchase showed the same code on the return page and on the session's line item, and the payment carried its reference. The emailed receipt itself has not been seen.
- Still open: live product eligibility, the webhook, the 3.5% fee.

## Before any live sale (not part of this build)
Terms, Privacy and `docs/data-register.md` (list in the scoping note); Cloudflare Workers Paid; listen to the voices; refund wording.

**Stripe page settings, live account (2026-12-29).** Done with the owner's yes: Terms and Privacy addresses (`nenya.biz/about/terms`), support page (`nenya.biz/about/contact-us`), and Checkout settings "Legal policies" on. Left: publish the paid-voice Terms and Privacy wording at that address, including the phone number Link asks for when a buyer saves their details; decide whether the public support address and phone are the ones buyers should see ("Contact information" is off); check the card statement text after a purchase; check the icon, logo and business name on a live checkout page. The sandbox has no public details unless products are activated there, so its page has no Terms link.

**Found later on 2026-12-29.** Managed Payments is not yet set up on the live account (its settings page still offers "Get started"), so live checkout would not work. The owner wants an agreement checkbox (`consent_collection.terms_of_service: 'required'`): not added yet, because Stripe refuses it without a Terms address in public details and the sandbox cannot take one without activating products. An embedded form was considered and dropped the same day: Stripe's hosted page stays (`2026-12-29-voice-buy-page-design.md`).

**Later the same day.** Managed Payments was set up on the live account, and live checkout now asks for the agreement box (test mode does not). What is left: `docs/voice-go-live.md`.

## For a qualified person (none available; said once)
Income and self-employment tax; whether the code counts as a gift certificate.
