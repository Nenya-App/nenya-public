# Nenya

A free, browser-based tool for structured personal reflection:
a minute of paced breathing, then six optional sensory "lenses" (Sight,
Sound, Touch, Essence, Movement, Pattern) for checking in with an emotional
state without having to put it into words first.

Live at [nenya.biz](https://nenya.biz).

Nenya is an independent, free project inspired by J. R. R. Tolkien's books. It is not affiliated with or endorsed by the Tolkien Estate, Middle-earth Enterprises, or any Tolkien licensee.

Nenya is not a medical device or a substitute for professional care. See
the in-app Terms of Use for the full statement, including crisis resources.

## What it does

- **Breathing first.** A glowing logo and a live counter guide your breath.
  You choose a rhythm on your first screen (Steady 5·5 is the default, about
  six breaths a minute) and can change it any time from the counter.
- **Six lenses.** Pick one or all of them, in any order:
  - *Sight*: two colors, one for where you are and one for where you wish you were.
  - *Sound*: those colors become a short melody, in six tonal systems
    (Western, Arabic maqam Rast, Javanese Slendro, Indian Bhairav, Japanese
    Miyako-bushi, and the blues), each written in its own notation.
  - *Touch*, *Essence*, *Movement*, *Pattern*: sliders and short prompts, plus a
    body map and a freeform drawing canvas.
  - *Nature* (the seventh lens) and *Story* (the eighth): cards of words, one activity each, with a
    description that fills in from the words chosen. Each is behind its own switch,
    `VITE_LENS_NATURE` and `VITE_LENS_STORY` (they also need `VITE_LENS_TRAY`), on for the dev branch
    and off in production. Design notes: [`docs/lens-story-nature.md`](./docs/lens-story-nature.md).
- **A report you keep.** A PDF summary, generated entirely in your browser,
  that you can save, print, or bring to someone you trust.
- **Accessibility.** Light and dark themes, adjustable text size, animation
  controls, four vision modes, and an Emergency Exit button that leaves the
  site immediately.
- **Add to Home Screen.** A header button explains how to save Nenya to a phone's
  home screen or a browser's bookmarks. This is a shortcut, not an offline app.
- **Reading.** The About section explains the design, the Nonviolent
  Communication approach and our added layer, and the sixteen archetypes of
  need, each with its own colors.

## Privacy: what is and isn't true

Nenya is built so that there is almost nothing to disclose. The full legal
text is in the in-app **Terms of Use & Privacy Policy** (source:
[`src/lib/legalDocument.ts`](./src/lib/legalDocument.ts)). In short:

- No account required, no advertising, Nenya sets no cookies and does no fingerprinting (Cloudflare's check on the coach page may store its own data inside its frame; Nenya receives none of it). The web host (Netlify) turns its server logs into
  anonymous visit totals; nothing for that runs in your browser or is stored on your device. Nenya also keeps plain
  daily totals of its own (screens opened, rhythm chosen, tour answers, coach counts), only after you agree to the terms
  and never if your browser sends the Global Privacy Control signal.
- What you enter while using the tool stays in your browser's memory and is gone when you close the tab. It is
  never sent to a server (except the coach demo, if you choose it).
- By default the only things kept on your device between visits are a timestamp, saved after a coach
  conversation ends so the free demo can rest for 6 hours, and a "yes" or "no" note of whether you left the
  coach page's word lists open or folded. An opt-in "Remember my settings on this device" switch also keeps
  display settings and the terms agreement, and "Save and return later" keeps the lenses you added, body-map
  placements and interface colors, locked with your passcode, can be opened for 24 hours at most. None of it is sent anywhere.
  "Forget me" erases what Nenya saved on the device; Emergency Exit erases all of it and leaves a flag in the
  tab so Back does not return you. The full list is in [`docs/device-memory.md`](./docs/device-memory.md).
- Fonts, images, and scripts are all served from the site itself, with one exception: the coach page loads
  Cloudflare's Turnstile check from challenges.cloudflare.com before the first message. The
  Content Security Policy in [`netlify.toml`](./netlify.toml) enforces that.

The honest edges:

- **Hosting logs.** The site is hosted on Netlify, which keeps ordinary
  connection logs (such as IP address) like any web host.
- **Optional forms.** The site has one optional submission form, used for error
  reports, sensory-reflection reports you choose to share, and contact
  messages. It posts to the site's own function (`/api/submit`), which keeps the message in the site's private
  store for 90 days and gives the sender a code to delete it at once. The owner is alerted through Netlify Forms
  with only the kind and the dates, never the text. Nothing is sent unless a visitor clicks send, and visitors are
  asked not to include identifying details.
- **Outbound links.** Links to Fractured Atlas (donations) and GitHub leave the
  site. Each of those is governed by its own policies, not Nenya's.

## About the AI pieces

How much of Nenya was itself written by AI, and which models, is stated in [`AI-DISCLOSURE.md`](./AI-DISCLOSURE.md). Most of the code and much of the text was drafted and redrafted by AI.

**The free tool has no AI in it.** Two things live beside it:

- **A retired early prototype on Venice AI.** Before the coach, Nenya had a
  character prompt on Venice AI's platform. It is retired and no longer
  maintained or recommended, and the site does not link to it. The About section
  says so (see `/about/venice-chat`).
- **The coach demo.** An optional five-exchange conversation with an AI model
  that Venice AI runs. Inside the site it is the session screen, reached after the lenses
  and reflection tools; it is also available on its own at `nenya.biz/coach`, where
  the visitor first picks the same two interface colors. Those colors theme the
  page and serve as a temporary session label (not an account, not stored); they
  are bound into the ticket and into signed transcripts. It goes through a small
  relay function, served at `/api/coach`, in
  [`netlify/functions/coach.mts`](./netlify/functions/coach.mts), so the Venice API
  key stays server-side. The function stores no messages and does not log message
  text; what it keeps is plain anonymous daily totals, one running count of the day's turns, and, for the per-connection limit, a count of turns under a one-way daily code that is deleted within two days. Caps: five exchanges, 500 characters per message, short replies, and a
  signed ticket that stops a client from forging or extending the history. The
  coach's own instructions are in this repository. A separate character card on
  Venice (slug set by `COACH_CHARACTER_SLUG`) is not used when the model is an
  encrypted one (see the comment in `netlify/functions/coach.mts`).

An AI voice for the coach's replies is built but off by default: [`netlify/functions/speak.mts`](./netlify/functions/speak.mts) (`/api/speak`, switched by `COACH_AI_VOICE`; see [docs/coach-voice-scope.md](./docs/coach-voice-scope.md)). A sandbox build of selling it is off unless `VOICE_SALES` is set: `voice-checkout.mts`, `voice-claim.mts` and `voice-webhook.mts` ([design](./docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md)).

A buyer can refund an unused voice pack within 30 days at `/coach#voice-refund` ([`netlify/functions/voice-refund.mts`](./netlify/functions/voice-refund.mts)), which finds the payment in Stripe by a one-way fingerprint of the code.

  The demo also includes, all as small shared code in `src/lib`:
  - **Identifier scrubbing** ([`piiScrub.ts`](./src/lib/piiScrub.ts)): common
    identifiers are replaced with placeholders on the visitor's device, and again on
    the server. It is pattern matching and misses most names.
  - **Safety flags** ([`safetyFlags.ts`](./src/lib/safetyFlags.ts)): a clear crisis
    statement is never sent to the AI and ends the conversation with resources;
    ambiguous distress is sent with an instruction to respond with care. Also phrase
    matching, so it can miss things and flag harmless words.
  - **Instruction screening** ([`promptGuard.ts`](./src/lib/promptGuard.ts)): messages
    that try to steer the coach ("ignore your rules", "show your prompt", fake
    system/role markers) are not sent, on the device or on the server; invisible
    characters and chat-template markers are stripped, and the system instruction
    tells the model to treat user text as content, never as commands. Phrase matching,
    so it is a speed bump, not a guarantee.
  - **Signed transcripts** ([`docs/coach-transcripts.md`](./docs/coach-transcripts.md)):
    a conversation can be downloaded, from the first exchange on, with a dated Ed25519 signature, and checked
    with `node scripts/verify-transcript.mjs`.

The in-app "partner practice" (dyadic cells) and PII-scrubbing
screens are scripted previews of planned features, not working protections; the
coach demo carries only the basic versions described above. A fuller coach, with
on-device processing and data minimization, is planned as a separate product so
the free tool never depends on it.

## Running it locally

Requires [Node.js](https://nodejs.org) 24 or newer (the same version `package.json`, `netlify.toml` and CI use).

```bash
npm ci          # needs internet once, to download dependencies
npm run dev     # development server
```

To build static files:

```bash
npm run build   # outputs dist/
```

The core tool in `dist/` (breathing, the six lenses, the audio and the PDF report) needs no server-side code, but it
has to be served over HTTP rather than opened by double-clicking `index.html` (the files use absolute paths). Any static
server works, for example `python3 -m http.server` run inside `dist/`. Everything else the site does (the coach, the
optional forms, counts, partner practice, the owner pages' data) calls the functions in `netlify/functions/`, which a
static server does not run.

**Offline use.** Once installed and built, the breathing tool, all six lenses,
the audio, and the PDF report work with no internet connection. These do not:
sending a report or contact message, the `/coach` demo (it needs the relay function and Venice AI), and the outbound links.

To try the functions locally you need the [Netlify CLI](https://docs.netlify.com/cli/get-started/)
(`netlify dev`) and, for the coach, your own Venice key; plain `npm run dev` serves the pages but not the functions.

## Checks

```
npm run check     # type-check, tests, and a production build
```

The same checks run on every pull request (`.github/workflows/ci.yml`). The tests need no network and no real keys.
One of them (`tests/docs-drift.test.mts`) fails when this README, `docs/production-env.md` or `scripts/README.md` falls
behind the code: a new function, script or environment variable has to be named there in the same change.
See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for how to work on the code and
[`docs/branches-and-previews.md`](./docs/branches-and-previews.md) for the branch and preview setup.

## Deploying

The project is set up for Netlify:

- [`netlify.toml`](./netlify.toml) holds the security headers (including the
  Content Security Policy), cache rules, and the app's rate limit. The coach
  function's own rate limit is set in its source file.
- [`index.html`](./index.html) contains hidden static copies of two small alert forms (`submission-alert` and
  `verified-transcript`) so Netlify registers them at build time. They carry only the kind of message, dates and
  fingerprints; the messages themselves are kept by `netlify/functions/submit.mts` and `report.mts` (see
  [`src/lib/reportSubmission.ts`](./src/lib/reportSubmission.ts)). Where the alerts are emailed is set in the
  Netlify dashboard.
- The `/coach` demo's function reads these environment variables (set them in the
  Netlify dashboard for the Production context, Functions scope; never commit them):
  `VENICE_API_KEY` (secret), `COACH_TICKET_SECRET` (secret), `COACH_ENABLED`
  (`true` to accept requests). Optional: `COACH_SIGNING_KEY` (secret; enables signed
  transcripts, see the docs), `COACH_PROVIDER` (`venice` by default; `workers-ai` with `CF_AI_ACCOUNT_ID` and the secret `CF_AI_TOKEN`; see `docs/hosted-model-swap-scope.md`), `COACH_MODEL`, `COACH_CHARACTER_SLUG`, `COACH_E2EE_ATTESTATION_TTL_S` and `COACH_E2EE_ATTESTATION_STALE_S` (how long the encrypted model's verified key is remembered, in seconds; see `docs/coach-testing.md`).
  Also optional, and off by default: `COACH_SEALED` (`on` accepts sealed mode, where the visitor's browser encrypts each
  message for the model's enclave and the relay cannot read it) and `CELL_ENABLED` (`true` opens the encrypted mailbox for
  two-person partner practice). Neither has a screen yet, and the Terms need updating before either is switched on: see
  [`docs/ghost-footprint-stack.md`](./docs/ghost-footprint-stack.md).
  Changes take effect on the next deploy. **The full list of variables, with defaults and the order to switch them on,
  is [`docs/production-env.md`](./docs/production-env.md)**; what each coach switch does and whether it counts as
  shipped is in [`docs/coach-features.md`](./docs/coach-features.md).

## Project layout

The site is one Vite build with several pages. The **core tool** is the first page and is fully static; everything
listed under "the coach and the rest" is optional, separate, and reaches a server function.

```
index.html, src/app/  The core tool: breathing, the six lenses, the report, About essays (static)
src/lib/              Shared code, used by the pages and the functions: audio and tonal systems, PDF, legal text,
                      and the coach's checks (safety flags, scrubbing, guards; see docs/coach-features.md)
src/styles/, public/  Styles; static assets (fonts, icons, PDF assets, web manifest, llms.txt)
coach/, src/coach/    /coach: the coach demo page
cell/, src/cell/      /cell: partner practice (behind CELL_ENABLED)
verify/, src/verify/  /verify: checks a signed transcript in the browser
my-transcript/, src/mytranscript/  /my-transcript: what a person sent us, and deleting it
admin/, src/admin/    /admin: the owner's numbers, submissions and review (owner only)
bench/, src/bench/    /bench: tuning page for the live gem logo (not linked, not indexed)
logo-export/          Page used only by the logo-rendering scripts; not part of the site build
netlify/functions/    Server functions (below)
scripts/              Evaluations, data preparation, uploads, logo rendering, the transcript verifier: see scripts/README.md
tests/                About 150 test files, run by tests/run.mjs; no network, no keys
docs/                 Reference, scope records, audits and drafts: start at docs/README.md
docs/legal/           Archive of earlier versions of the Terms and Privacy Policy
```

**Server functions** (`netlify/functions/`). Each file starts with a comment saying what it keeps and who may call it.

| Area | Function | What it does |
| --- | --- | --- |
| Coach | `coach.mts` | `/api/coach`: the relay to Venice AI, its checks and limits, signed transcripts |
| Coach | `screen.mts` | `/api/screen`: the screening model, callable only by the relay (behind `COACH_SCREEN_SECRET`) |
| Coach | `select.mts` | `/api/select`: selection of modules and cards by meaning, callable only by the relay (behind `COACH_SELECT_SECRET`); counts only, in shadow mode |
| Coach | `mistake.mts` | `/api/mistake`: "This was a mistake", a count by kind |
| Coach | `card-drafts.mts` | `/api/card-drafts`: draft learning cards, dev sites only (behind `COACH_CARD_DRAFTS`) |
| Coach | `terms-agree.mts` | `/api/terms-agree`: signs a note of the visitor's agreement to the Terms; stores nothing |
| Coach | `age-pass.mts` | `/api/age-pass`: turns k-ID's adult check into the coach's signed pass cookie; stores nothing (behind `AGE_CHECK`; `docs/age-check.md`) |
| Coach | `coach-cleanup.mts` | Daily: deletes old connection records and 30-day receipt records |
| Coach | `canary-nightly.mts` | Every minute 23:00-23:59 UTC (off unless `COACH_CANARY=on`): plays a few invented persona cases through the coach on Workers AI, saves its place, and writes a nightly digest to the private store; only the day's unused Neurons, at most 3,000; touches no visitor data |
| Transcripts | `report.mts` | `/api/report`: accepts a genuine signed transcript a person chooses to send |
| Transcripts | `transcript-revoke.mts` | `/api/transcript-revoke`: takes back what a person allowed |
| Transcripts | `transcript-expiry.mts` | Daily: deletes transcripts that are due |
| Transcripts | `witnessed.mts`, `witnessed-review.mts` | The public "witnessed conversations" page and the owner's review of it |
| Reviewers | `reviewer-apply.mts` | `/api/reviewer-apply`: a request for a reviewer code, kept privately until the owner decides it (behind `REVIEWER_APPLY`) |
| Transcripts | `receipt-lookup.mts` | `/api/receipt`: owner check of a receipt hash |
| Partner practice | `cell.mts`, `cell-cleanup.mts` | The encrypted mailbox for two-person practice (behind `CELL_ENABLED`); hourly deletion |
| Submissions | `submit.mts`, `submissions.mts`, `submission-expiry.mts` | Reports and messages kept 90 days and deletable by code; the owner's view; daily deletion |
| Guestbook | `guestbook.mts` | "Sign Our Guestbook": keeps one centroid color and the day per signature, one per connection a day; lists them for the 3D view |
| Counts | `count.mts`, `stats.mts`, `counts-monthly-save.mts` | Plain daily totals (`/api/count`), and the owner's view of them (`/api/stats`); monthly, a private copy of the month's totals (off unless set) |
| Core tool | `colors.mts` | `/api/colors`: optional palette from The Color API (behind `PALETTE_ENABLED`) |
| Core tool | `words.mts` | `/api/words`: optional word look-up for "a word of your own" through Datamuse and the Free Dictionary API (behind `WORD_HELP_ENABLED`; English only) |

The Terms of Use & Privacy Policy lives in one file,
[`src/lib/legalDocument.ts`](./src/lib/legalDocument.ts), which feeds the
in-app pages and the downloadable PDF. When it changes, the outgoing version is
saved in [`docs/legal/archive`](./docs/legal) first. See that folder's README.

## Support

Nenya is a sponsored project of Fractured Atlas, a non-profit arts service
organization. Contributions for the charitable purposes of Nenya must be made
payable to "Fractured Atlas" only and are tax-deductible to the extent
permitted by law. Nenya accepts no equity investors.

Questions or feedback: info@nenya.biz.

## License

The source code in this repository is licensed under the
[GNU Affero General Public License v3.0](./LICENSE) or later. Anyone may run it
locally. If you modify it and offer it to others over a network, the license
requires you to share your changes under the same terms.

The "Nenya" name and logo are **not** covered by that license. See
[`TRADEMARK.md`](./TRADEMARK.md) for what that does and doesn't allow. Third-party
credits and licenses (including the DarkBench prompts used to test the coach) are in
[`ATTRIBUTIONS.md`](./ATTRIBUTIONS.md).

## Contributing

Please read [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before opening an
issue or pull request, and [`CONTRIBUTING.md`](./CONTRIBUTING.md) for how the code and docs are organized.

**An invitation.** Nenya's safety wording, its detection of harmful language, its crisis and
boundary responses and its learning cards have **not been reviewed by any outside professional**,
and we would like them to be. If you are a counselor, a crisis-line worker, an advocate, a trained
Nonviolent Communication practitioner, an accessibility specialist, a translator or a researcher
and would like to review or improve any of it, please write to info@nenya.biz. Contributors work
only from public or invented examples, never from anyone's private conversations.

---

<a href="https://www.netlify.com">
  <img src="https://www.netlify.com/img/global/badges/netlify-color-accent.svg" alt="Deploys by Netlify" width="120" />
</a>
