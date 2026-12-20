# Nenya: entry file for AI assistants

A free, accountless site for breathing and reflection (nenya.biz), with an optional AI coach. This file only says
where to look. When a document and the code disagree, the code is right.

## Before changing anything
- Work on `dev`, which deploys to staging. `main` is production. Do not push, merge to `main`, deploy or change a
  hosting setting unless the owner asks. Ask first before anything that cannot be undone.
- The repo folder may be linked to the production site in the Netlify CLI, so name the site in every command.
- Never put keys, tokens or anyone's personal details in files, commands or chat. Raw coaching transcripts are never
  added to the repository.
- Privacy claims are code claims: change what is sent, kept, counted or logged, and update the Terms process,
  `docs/device-memory.md` or `docs/data-register.md` with it.
- Do not claim a benefit: no study or user testing has been done. Do not say anything was clinician-reviewed.
- Use plain words. No AI translation: the site is English until real translators work on it.
- Approved terms for the owner's projects are kept privately, outside this repository: `~/Downloads/Definitions (private)/README.md`.
  Use a page's wording, treat a DRAFT page as not yet approved, and never copy its content into this repository.

## Check your work
- `npm run check` type-checks, runs every test and builds. It needs no network and no keys.
- One test: `node tests/<name>.test.mts`.

## Where to go
| Task | Start at |
| --- | --- |
| Set up, code style, adding a switch or function | `CONTRIBUTING.md` |
| What the site does and the folder layout | `README.md` ("Project layout") |
| Whether a document is current | `docs/README.md` (status column; newer documents are not all listed) |
| History, design and safety background | `docs/ai-handoff/README.md` (its state page is dated 2026-11-16) |
| A coach request from start to end | header of `netlify/functions/coach.mts` |
| Coach switches and whether they are shipped | `docs/coach-features.md` |
| Environment variables | `docs/production-env.md` |
| Branches and preview builds | `docs/branches-and-previews.md` |
| Safety and crisis wording | `src/lib/safetyFlags.ts`, `src/lib/distressText.ts`, `src/lib/careGuard.ts` |
| Terms and Privacy Policy | `src/lib/legalDocument.ts`, `docs/legal/README.md` |
| Scripts and what they need | `scripts/README.md` |
| Changes by release | `CHANGELOG.md` |
