# DRAFT: Terms and Privacy wording for the paid AI voice

Status (2026-12-29): **in `src/lib/legalDocument.ts` behind `VITE_VOICE_SALES=on`** (the owner asked for it to be added), dated December 30, 2026 in that build; not live anywhere. Model-drafted; no lawyer has reviewed it. Where this page and the code differ, the code is right.
Facts are from the code on this branch, a Stripe sandbox, and Stripe's "How Managed Payments works" page, read 2026-12-29.

The owner approved the refund wording now in `src/lib/legalDocument.ts` ("What you pay for", "Refunds" and the fingerprint sentence under Privacy) on 2027-01-01. It replaces the Refunds paragraph further down this page.

## Choices the owner accepted (2026-12-29)
Each is written into the text below.

| # | Question | Decided |
| --- | --- | --- |
| A | When do you refund? | Nothing used: within 30 days, on the site (`/coach#voice-refund`), by email or through Link. Otherwise only if the voice does not work, or the law requires. Not for what a reply says, or how a voice reads it (owner, 2027-01-01). |
| B | Does a code expire? | No. |
| C | If Nenya stops offering the voice? | 30 days' notice in these Terms, then unused packs are refunded where Link still allows it. |
| D | Someone loses the code and the invoice? | Write from the email they paid with; you look up the purchase in Stripe and send the code. |
| E | May you look up a balance? | Only to help with a problem or a refund. |

C and D are promises you would have to keep by hand: no script or button does either today.

## Facts checked on 2026-12-29
- **Venice, speech.** Its Kokoro page says: "This model is private and no prompt data is stored in any capacity." (docs.venice.ai/models/kokoro-text-to-speech). No page read says anything about training on speech input.
- **Cloudflare, speech.** Its data page (modified 2026-10-16) says it does not train on what Workers AI processes and does not keep it once the request is done, with limited exceptions. The Aura-1 page lists zero data retention and marks it a partner model; Deepgram's own terms were not read.
- **Link.** Terms: https://link.com/terms (effective 2026-12-21; has "Sold Through Link Terms"). Privacy: https://link.com/privacy. For US residents those terms have an arbitration agreement and California law.
- **Stripe.** No requirement was found for what a seller's own terms must say. This was a reading of its Managed Payments docs, not of its services agreement. A support email must be set in the Dashboard.

## Still to do
- Put the Terms and Privacy addresses in the Stripe Checkout settings, and check the support email there (owner).
- A qualified person (none available): income tax; whether a code is a gift certificate, which would affect B and C.

## New section: The paid AI voice (Terms)
**What you buy.** 100,000 characters of an AI voice that reads the coach's replies aloud, for USD $5 once, plus any sales tax. It is not a subscription. The coach and your device's own voice stay free. Spaces and punctuation count, and the coach's greeting and closing lines are read in the same voice and count too. Hearing the same reply again on the same open page is not charged again.

**Who can buy.** Adults, 18 or older, connected from the United States or its territories, paying with a card issued there or with Cash App. A payment from another card is refunded and no code is given.

**Who sells it.** Link, Stripe's payment service, is the seller (the "merchant of record"). It takes your payment, sends your receipt and invoice, and handles payment questions, refunds and disputes under its own terms (https://link.com/terms). Those terms, not Section 10 here, cover your dealings with Link; for US residents they include an arbitration agreement. Your card statement shows "LINK.COM*" followed by Nenya's name. The voice itself is provided by Nenya.

**Your code.** You get a code to paste into the coach. It is shown after payment, you can download it as a PDF, and it is on your invoice. Anyone who has it can use what is left on it, so keep it private. It does not expire. If you lose the PDF and the invoice, write to info@nenya.biz from the email you paid with and we will look for your purchase.

**Refunds.** If you have used none of the characters, you can ask for a refund within 30 days, at info@nenya.biz or through Link. If the voice does not work and we cannot fix it, ask us. Link may also refund a purchase under its own rules. **Any refund or payment dispute, even of part of the amount, ends the code and whatever is left on it.** Nothing here limits refund rights the law gives you.

**What can go wrong.** The voice can mispronounce, sound unnatural or be unavailable; your device's voice is then used. Characters are returned to your code when no sound is made. There is also a daily limit for all visitors together; when it is reached, try again the next day. It does not work in the sealed chat.

**If we stop offering it.** We will say so in these Terms at least 30 days ahead. Unused packs bought by then will be refunded where Link still allows it.

## Changes to existing sections
| Section | Now | Proposed |
| --- | --- | --- |
| 1 | "Nenya is a free space…" | Add: "One extra is paid: an AI voice for the coach's replies (see The paid AI voice)." |
| 8 | "Nenya is free and provided 'as is'…" | "Nenya, including the paid AI voice, is provided 'as is' and 'as available.'" Keep the rest. |
| 9 | Limit of USD $100 | No change. The last sentence already keeps consumer rights. |
| 10 | "We collect no contact details, so we cannot notify you directly." | "We do not keep a contact list, so we do not notify you directly." |
| 12, fourth bullet | Things that leave your device only when you choose | Add to the list: "the paid AI voice (Section 15)". |
| 15, limits | Daily limits for the coach | Add: "The paid AI voice has its own daily limit." |

## Privacy: add to Section 15, "The AI voice"
If you choose the AI voice, the words of each reply read aloud, and of the coach's greeting and closing lines, are sent through our server to the service running your conversation, which turns them into sound. A reply can repeat what you told the coach. We do not store the words or the sound; the sound stays in your open page until you close it. Venice AI says its speech model stores no prompt data. Cloudflare says it does not train on what it processes and does not keep it once the request is done; the exceptions it lists are for storage features we do not use for the voice. We cannot check this ourselves. GreenPT has no voice, so a GreenPT conversation uses your device's voice.

## Privacy: new part, "Buying the voice"
**What Link and Stripe collect.** You pay on a page run by Stripe, not on nenya.biz. Link collects your name, email, billing address and payment details, and your phone number if you choose to save your details with Link, under its own terms and privacy policy (https://link.com/privacy). Your invoice also holds your voice code, so the code is stored there beside those details.

**What we can see.** As the business whose product you bought, we can see your purchase in our Stripe account, including your name, email, billing address and code. We use this for support, refunds and our tax and business records. We do not add it to any mailing list, sell it, or connect it to anything you typed to the coach.

**What we keep ourselves.** For each code, a number: the characters left, filed under a one-way fingerprint of the code. No name, email or words. Because we can see your code in your purchase, we could work out its balance; we do that only to help you with a problem or a refund. We also keep a daily total of characters spoken, which identifies no one. Netlify, our host, logs connection details for these requests as for any other (Section 13).

**Your code on your device.** The coach holds it only while the page is open. The page you return to after paying keeps a payment reference in its address, so a reload can show the code again for up to an hour while it is unused.

**How long.** The number is kept, also after it reaches zero; nothing removes it today. Link and Stripe keep purchase records as their terms and tax law require.

**Legal basis (GDPR).** Art. 6(1)(b), to provide what you bought; 6(1)(c), tax records; 6(1)(a), your choice to have a reply read aloud.

**Your rights.** For purchase details, ask Link, or write to info@nenya.biz. We cannot delete records that tax law requires to be kept.

**Not a donation.** Voice sales are Nenya's own earned income. They are not donations, do not go through Fractured Atlas and are not tax-deductible. (Add to Section 11.)

## Other places that say "free" or describe payment
- `src/lib/aboutNenya.ts`: the pre-written answers to "is this free?" and "is there a paid version" (and then `public/mind-facts.txt`, which is generated).
- `src/app/components/SupportThisWork.tsx` and `about/Structure.tsx` ("It is free today").
- `src/coach/ReadAloud.tsx`: "With the AI voice, the words of the reply are sent to…" still fits.

## Before sales are switched on for the live site
Archive the Terms in force at that moment (`docs/legal/README.md`), and check that December 30, 2026 is still the date you want.
