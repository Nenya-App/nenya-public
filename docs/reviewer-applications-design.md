# Reviewer applications (design, not built)

Status (2026-12-30): approved by the owner and built on `dev` (not pushed). Codes expire (30 days by default; the owner picks 0 to 365 days, 0 for none) because the owner asked on 2026-12-30. A cap on total uses was considered and not built: it needs a write on every conversation start, and the 60 a day limit and the expiry already bound a code. Switched off unless `REVIEWER_APPLY=on` (server) and `VITE_REVIEWER_APPLY=on` (build), staging first. Builds on `docs/coach-review-panel-scope.md`.

## What it is for
A person who wants to review the coach asks for a reviewer code on the site. The owner approves or declines on the admin page. Approving makes the code. Nothing is sent by the site: the owner gives the code to the reviewer.

## The form
- A page at `/about/reviewer-code` (an About page, in the sitemap) with: name or what to call them, email, what they do and what they would like to look at (short text), "I am 18 or older", and a tick to accept the reviewer agreement, which is shown on the page with its versioned links (see below).
- It asks them to leave out anything about clients or real people. Honeypot field; Turnstile is not used.
- Submitting sends one `POST /api/reviewer-apply`. The answer is the same whether or not the person has applied before. Rate-limited per connection, and at most 10 applications a day are kept from everyone together (2026-12-29); past that the page says requests are full for today. That cap means someone can use up a day’s places. Daily counts show refusals and hits on the hidden bot field.

## Keeping applications
- Stored in the site's private storage as `reviewer-apply/<random id>`: the fields above, the agreement version and the date it was accepted, and the date received. No IP address or other connection detail is kept.
- Deleted when the owner decides (approve or decline), and in any case 30 days after receipt (the daily cleanup).
- An approved applicant's name, email and agreement record are copied into the code's record (below), so the owner can contact them and shows what they agreed to, until the code is revoked and the owner deletes it.
- The notice email through the web host's form service is not used: no email from the site says anything about an application.

## The admin page
- A queue "Reviewer applications": each shows the fields and the agreement version. Buttons: Approve (asks for a label, letters, digits and hyphens), Decline.
- Approve makes a random code, stores its SHA-256 under `reviewer-code/<label>`, with the applicant's contact and agreement record, and shows the code once on the screen. It is never stored or shown again. The owner sends it by hand.
- A list "Codes made here": label, date made, expiry, contact, agreement record, Revoke now. Revoke deletes the entry: the code stops working at once. Stored reviews are not deleted by it.
- Owner only, the same gate as the rest of the admin page.

## Using a code
- `reviewerFor` also looks up the hash of the given code in the store entries, so a code approved here works at once and a revoked one stops at once, with no redeploy. The existing `COACH_REVIEWER_CODES` environment list still works (it holds the `estelle` and `reviewer-one` entries) and is checked first. Every use stays as now: 60 messages a day, the adult check applies, no safety check is skipped.
- It becomes asynchronous in `coach.mts` and `report.mts` (three call sites).

## The agreement shown on the form
- The text is a file in this repository (`src/lib/reviewerAgreement.ts`), with a version number and the table of versioned links pinned to the commit the build was made from, so the page and the stored record say exactly what was accepted.
- The owner's private draft is the source for the wording; it goes in only after the owner approves it.

## Terms
- With the switch on, the Terms' reviewer paragraph and the "what stays on your device" section say that an application holds the applicant's name, email, answers and agreement record for up to 30 days, and what happens on approval. The Terms date question is the owner's, and a lawyer's.

## Tests
Form refusals (missing tick, under 18, too long, bad email, honeypot); the same answer for every submission; nothing but the listed fields stored; expiry after 30 days; admin only; approve makes a working code shown once and only its hash is kept; revoke stops it at once; the old environment codes still work; counts only (`reviewer.apply`, `.approved`, `.declined`, `.revoked`).

## Not decided
- Whether the Terms date should move when VITE_REVIEWER_APPLY goes on for the live site (the owner's call). The switch does not move it.
