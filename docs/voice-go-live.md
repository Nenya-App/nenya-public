# Selling the AI voice for real: what is left

State on 2026-12-29. Model-drafted. Design: `superpowers/specs/2026-12-29-paid-ai-voice-design.md`. Nothing here has taken a real payment.

## Done in the live Stripe account
- Managed Payments set up ("Ready to use"; it turns "active" after the first sale).
- One product: "Nenya AI voice, 100,000 characters (US cards only)", $5 once, tax added on top, category General electronically supplied services (`txcd_10000000`). The code does **not** use this product: each checkout describes its own item, so a change to the product changes nothing on the payment page.
- Terms, Privacy and support addresses; legal links on.

## Left, in order
1. **Approve the Terms and Privacy wording.** It is written, on the other branch below, behind the sales switch (dated January 2, 2027). Live buyers are asked to tick that they agree to it.
2. **Upgrade to Cloudflare Workers Paid**, and listen to both voices.
3. **Bring in the other branch** (`claude/vibrant-lichterman-4026c7`): it holds the Terms wording and the daily checkout limit. Then regenerate `public/mind-facts.txt` with sales on, so it does not only say "free".
4. **Merge and deploy** the code (owner asks for it). `npm run env:review` and `production-env.md` still say not to sell in production: update them in the same change.
5. **Webhook** (owner): in Stripe, Developers, add a destination `https://nenya.biz/api/voice-webhook` with events `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`.
6. **Netlify production variables** (owner; never paste a value into chat or a file):
   - `STRIPE_SECRET_KEY`: a live key. A restricted key is safer (Checkout Sessions write, PaymentIntents read, Refunds write; untested).
   - `STRIPE_WEBHOOK_SECRET`: from step 5.
   - `VOICE_CODE_SECRET`: a new long random value. Keep a copy: changing it breaks the codes of purchases made before.
   - `VOICE_SALES` = `live`, `VITE_VOICE_SALES` = `on`, `VITE_COACH_VOICE` = `on`. Then redeploy.
7. **One real purchase** with your own card: the page shows the terms box, the code arrives, the invoice carries it, a reply is read aloud. Then refund it and check the code stops working.

## Worth knowing
- Tax category: the owner chose on 2026-12-29 to keep `txcd_10000000` (General electronically supplied services). The account's preset differs; the code sends its own with each checkout.
- Refund requests are set to "Refund without emailing me": Link refunds eligible requests by itself.
- The agreement box has not been seen on a payment page. The sandbox cannot show it (no Terms address). If Stripe refuses it, "Buy voice characters" fails; step 7 finds that.
