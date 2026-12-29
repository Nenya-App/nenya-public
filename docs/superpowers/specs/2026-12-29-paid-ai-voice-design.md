# Paying for the AI voice: design

Status (2026-12-29): **waiting for the owner's approval. Nothing is built.** Model-drafted. Not legal or tax advice.

## Intent
Sell one thing: 100,000 characters of AI voice for coach replies, $5, one-time, US only, USD only, as earned revenue outside Fractured Atlas. The coach and the device voice stay free. No accounts. Nothing about the buyer is stored by Nenya.

Not in scope: subscriptions, invoices, tiers, merchandise, donations, live keys, production.

## What Stripe's planner gave
Planner result: Stripe-hosted Checkout, one-time payment, with a webhook. Products needed: **Payments** (Checkout). **Invoicing: not needed.** **Tax: not part of the planned integration** (see Sales tax).

## Approaches
| | | Trade-off |
|---|---|---|
| **A (recommended)** | Our own Stripe Checkout; hold, check the card's country, capture or cancel | Keeps card-only and the card check. About $4.55 of $5 kept. Sales tax is the seller's to handle. |
| B | Stripe Managed Payments (Stripe's Link is seller of record and handles sales tax) | 3.5% more, about $4.38 kept. Cannot set card-only (`payment_method_types` is unsupported); manual capture is not stated either way; buyers see Link; a name and billing address are required. |
| C | A, plus Stripe Tax | 0.5% where registered. Collects nothing until the seller has registered in a state. Can be added to A later. |

## Flow
1. **Buy.** `POST /api/voice-checkout`: origin check, `regionDecision` (US and territories), rate limit. Creates a Checkout Session:
   `mode=payment`, `ui_mode=hosted_page`, one inline price of 500 `usd`, `payment_method_types=[card]`, `wallet_options.link.display=never`, `adaptive_pricing.enabled=false`, `payment_intent_data.capture_method=manual`, `metadata.product=voice`, `expires_at` 30 minutes, `integration_identifier=hosted_web_0001`, `success_url` = the site with `#voice={CHECKOUT_SESSION_ID}` (a fragment, so it is not sent to our host's logs).
2. **Settle** (one function, used by the return page and the webhook, safe to run twice):
   retrieve the session with its payment; check product, amount and currency. If the payment is waiting for capture, read `payment_method.card.country`: in the US list, capture; anything else or unreadable, cancel. If already captured, continue. Never rely on the session's `payment_status`, which is not `paid` while the money is only held.
3. **Code.** `HMAC(VOICE_CODE_SECRET, payment id)`, 20 readable characters. The balance is stored under a one-way hash of the code, written only if absent: a number, nothing else.
4. **Show.** `POST /api/voice-claim` returns the code. The page removes the fragment from the address bar. It can be shown again only within an hour of buying and while unused. No cookie, nothing written to the device.
5. **Use.** The code is kept in tab memory. `/api/speak` takes the characters from the balance, sends only the text to the voice service, and gives the characters back if no audio comes.
6. **Webhook** `/api/voice-webhook`, signature checked on the raw body: `checkout.session.completed` settles; `charge.refunded` (any amount) and `charge.dispute.created` set the balance to zero.

If both the tab and the webhook fail, the hold lapses in about 7 days and nobody is charged.

## Parts
- `netlify/functions/voice-checkout.mts`, `voice-claim.mts`, `voice-webhook.mts`; `speak.mts` gains the code check and a paid daily cap separate from the free one.
- `src/lib/voiceSales.ts` (settle, code, balance). Balance store uses strong consistency and compare-and-set.
- The official `stripe` package, server side only.
- Page: a buy button, the code screen, a code box. No audio in sealed mode.
- Switch `VOICE_SALES`: unset is off everywhere. A live key is refused unless it is set to `live`.
- Tests with Stripe mocked: repeat claim, duplicate and late webhooks, non-US card, refund before fulfilment, two tabs spending at once.
- Keys: the owner puts a sandbox secret key and the webhook secret in `.env.local`. Never in chat.

## Checked against the scoping note
| Point | Result |
|---|---|
| Adaptive Pricing off | Confirmed in Stripe's docs: it does not apply to manual capture. Also set off. |
| Card only | `payment_method_types=[card]`. Apple Pay and Google Pay are cards and may appear. Link set to never. |
| Card country readable before capture | The field exists on the payment method. **To confirm in the sandbox** with US, Canadian and British test cards. |
| Cancelling a hold costs nothing | **Not stated** in the pages read. Stripe prices per successful transaction. A sandbox cancel showing no fee entry is evidence, not proof; ask Stripe support for a written answer before live. |
| Hold length | About 5 to 7 days (confirmed). Captured or cancelled at once here. |

## To check in the sandbox first
Card country on a held payment; no fee entry after a cancel; `{CHECKOUT_SESSION_ID}` works inside a fragment; whether the staging password blocks the webhook. Local webhook testing needs the Stripe CLI, which is not installed.

## Before any live sale (not part of this build)
Terms, Privacy and `docs/data-register.md` (list in the scoping note); Cloudflare Workers Paid; listen to the voices; refund wording.

## For a qualified person (none available; said once)
Sales tax on a digital service, **including the home state**, which Stripe Tax's monitoring does not cover; income and self-employment tax; whether the code counts as a gift certificate.
