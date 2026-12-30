# A buying page for the AI voice: design

Status (2026-12-29): **dropped by the owner before anything was built**; Stripe's hosted page stays. Model-drafted. Extends `2026-12-29-paid-ai-voice-design.md`.

## Intent
The buyer pays on a Nenya page that looks like Nenya, instead of on a separate Stripe page. Conversations must stay out of reach of Stripe's script.

Not in scope: live keys, deploying, changing what is sold, session colors (never sent to Stripe).

## Approaches
1. **Own page, `/voice`, holding the embedded form** (chosen by the owner). Stripe's script loads only there. Costs a new page and its own security rules.
2. **Form inside the coach page.** No new tab, but Stripe's script shares a page with the conversation and could read it. Rejected.
3. **Stripe's hosted page, as now.** Nothing to build; the page does not look like Nenya.

## What the buyer sees
1. In the coach, "Buy voice characters" opens `nenya.biz/voice` in a new tab, so the conversation stays.
2. `/voice` shows a Nenya heading, the price line now in the coach (with "United States only" and that Link is the seller), links to the Terms and Privacy Policy, and Stripe's form. The session is created when this page asks, not before.
3. After paying, that tab goes to the coach's code screen, as now (`/coach#voice=…`).
4. If the form cannot load, the page says so and that nothing was charged.

## Rules
- The coach page and every other page never load anything from Stripe or Link.
- Only `/voice` gets the looser security rules: Stripe's and Link's addresses (Stripe's CSP list for Stripe.js, Checkout and Link), and `payment` allowed in Permissions-Policy. Every other page keeps today's headers, checked by a test.
- Stripe.js is loaded from `js.stripe.com` with advanced fraud signals **off** (builder's call, for privacy; the cost is weaker card-testing protection, and the existing rate limit stays). Stripe still collects inside its own frame.
- Sales off (`VOICE_SALES` unset) or no publishable key: `/voice` says the voice is not on sale and loads nothing from Stripe.
- Colors and font stay as set (`branding_settings`).

## Parts
- `voice/index.html`, `src/voice/`; an entry in `vite.config.ts`; a redirect in `netlify.toml`; the page added to the existing every-page tests.
- `checkoutParams`: `ui_mode: 'embedded_page'`, `return_url` in place of `success_url`. `voice-checkout` returns the client secret, not a URL.
- A publishable key in a build variable. It is public; the owner sets test and live values, never in chat.
- Wording for the Privacy Policy (Stripe's script and cookies on `/voice`) added to `docs/drafts/terms-paid-voice-draft.md`; `docs/data-register.md` updated.

## To prove before relying on it
- Netlify can give one path a looser CSP. Two header rules that both match may both be enforced, which would block the form. Check on a preview build (needs the owner's yes to push).
- `return_url` accepts the `#voice=` fragment with `{CHECKOUT_SESSION_ID}`, and Managed Payments accepts `ui_mode: 'embedded_page'` (one sandbox session).
- Which cookies Stripe's script sets with fraud signals off, so the Privacy wording is true.

## Separate, still open
The agreement checkbox waits for a Terms address in the sandbox (or a decision to add it for live only).
