# Selling the AI voice for real: what is left

State on 2026-12-29. Model-drafted. Design: `superpowers/specs/2026-12-29-paid-ai-voice-design.md`. Nothing here has taken a real payment.

## Done in the live Stripe account
- Managed Payments set up ("Ready to use"; it turns "active" after the first sale).
- One product: "Nenya AI voice, 100,000 characters (US cards only)", $5 once, tax added on top, category General electronically supplied services (`txcd_10000000`). The code does **not** use this product: each checkout describes its own item, so a change to the product changes nothing on the payment page.
- Terms, Privacy and support addresses; legal links on.

## Left, in order
1. **Approve the Terms and Privacy wording.** It is written, in `src/lib/legalDocument.ts`, behind the sales switch (dated December 30, 2026). Live buyers are asked to tick that they agree to it.
2. **Listen to both voices.** Cloudflare Workers Paid is on the Apiary account (owner, 2026-12-29). Check that `CF_AI_ACCOUNT_ID` in Netlify is that account's ID and that `CF_AI_TOKEN` belongs to it.
3. **Regenerate `public/mind-facts.txt` with sales on**, so it does not only say "free".
4. **Merge and deploy** the code (owner asks for it). `npm run env:review` and `production-env.md` still say not to sell in production: update them in the same change.
5. **Webhook** (owner): in Stripe, Developers, add a destination `https://nenya.biz/api/voice-webhook` with events `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`.
6. **Netlify production variables** (owner; never paste a value into chat or a file):
   - `STRIPE_SECRET_KEY`: a live key. A restricted key is safer (Checkout Sessions write, PaymentIntents read, Refunds write; untested).
   - `STRIPE_WEBHOOK_SECRET`: from step 5.
   - `VOICE_CODE_SECRET`: a new long random value. Keep a copy: changing it breaks the codes of purchases made before.
   - `VOICE_SALES` = `live`, `VITE_VOICE_SALES` = `on`, `VITE_COACH_VOICE` = `on`. Then redeploy.
7. **One real purchase** with your own card: the page shows the terms box, the code arrives, the invoice carries it, a reply is read aloud. Then refund it and check the code stops working.

## The two tiers (Basic and Premium)
Added 2026-12-30. Design: `superpowers/specs/2026-12-30-voice-tiers-design.md`. Both switches are off in production.

1. **Approve the new Terms and Privacy wording and its date.** It is in `src/lib/legalDocument.ts`, behind `VITE_VOICE_TIERS`, dated January 1, 2027. That is the planned release day (owner, 2027-01-01). If the release slips, change it to the go-live day, in `termsDateFor`, in the Section 3 sentence about codes bought earlier, in the tests, in the name of the archive file (`legal/archive/terms-and-privacy-until-2027-01-01.md`) and the line inside it that names the date, in this version's row in `legal/README.md`, and in the `VITE_VOICE_TIERS` row of `production-env.md`.
2. **Staging.** The `dev` build sets `VITE_VOICE_TIERS` itself. Set `VOICE_TIERS` = `on` and `VITE_VOICE_TIERS` = `on` in that site's settings, so the functions have them too (a value in `netlify.toml` reaches the build only).
3. **Production: switch `VOICE_TIERS` on before or together with `VITE_VOICE_TIERS`, never `VITE_VOICE_TIERS` alone.** With the page's switch only, the page offers Premium but its checkout is refused, so nothing is sold or charged for it (the Basic button still sells a $5 pack). The simplest way: set both, then redeploy once. `VITE_VOICE_TIERS` must reach the functions as well as the build.
4. **Turning it off after a Premium pack has sold:** turn `VOICE_TIERS` off (and `VITE_VOICE_TIERS`, then redeploy). Do not redeploy an older build: it does not know `NVP-` codes, so a Premium buyer's code would stop working. Turned off, `NVP-` codes keep working, but their buyers lose the Premium voices they paid for and the Terms stop describing Premium: whether to refund them or give notice is the owner's call.
5. **Before the merge to `main`, not before the switch:** check that both services allow their generated audio to be published as the samples. The recordings are in `public/`, so anyone can fetch them once `main` deploys, whatever the switches say; staging reached without a password raises the same question. **Venice voices (Kokoro, xAI):** on 2026-12-30 the owner read Venice's terms as allowing it; Venice has not answered in writing, and the terms apply each model maker's own terms too. Kokoro's licence (Apache 2.0) allows it. **Aura voices (Cloudflare):** Deepgram's terms of 2026-08-06 (read in part on 2026-12-30) let you use generated audio outside their services if it is not presented as human and is disclosed as AI-generated (section 3.5), which the picker does. The owner judged these fine to publish.
6. **Before the switch:** try an Aura-2 and an xAI voice through the site.

## The buying page, /voice (2027-01-01)
- Set `VITE_STRIPE_PUBLISHABLE_KEY` in Netlify (Builds) **before** the release, or nothing can be bought.
- Untested: one sandbox session with `ui_mode: embedded_page` under Managed Payments, and on a preview build that `/voice` gets the headers from `netlify/edge-functions/voice-headers.ts` and shows the form.

## Worth knowing
- The Terms in force before the sale are saved as `legal/archive/terms-and-privacy-until-2026-12-30.md`. The sales text is dated December 30, 2026 (owner, 2026-12-29).
- At most 50 checkouts are started a day, all visitors together (`VOICE_DAILY_CHECKOUTS` changes it).
- Tax category: the owner chose on 2026-12-29 to keep `txcd_10000000` (General electronically supplied services). The account's preset differs; the code sends its own with each checkout.
- Link's refund setting was "Refund without emailing me" (Link refunds eligible requests by itself, without seeing whether the code was used). The owner decided on 2027-01-01 that refunds need approval: change it in the Dashboard under Managed Payments settings. Stripe's docs say it may still refund in some cases.
- A buyer can refund an unused pack within 30 days at `/coach#voice-refund` (`netlify/functions/voice-refund.mts`). It needs the key to read PaymentIntents and write Refunds. It finds only packs bought after it went live (the payment then carries `voice_code_hash`); older ones are refunded by hand. Untested against Stripe.
- The agreement box has not been seen on a payment page. The sandbox cannot show it (no Terms address). If Stripe refuses it, "Buy voice characters" fails; step 7 finds that.
