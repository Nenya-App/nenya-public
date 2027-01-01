# Changelog

All notable changes to Nenya. This file was **backfilled on 2026-11-10 from the commit subjects** (the history has no pull-request merge records to draw on, so it is grouped by month, one line per commit, oldest first, with the short commit id). Early commit subjects are terse, so on 2026-11-15 those entries were annotated from the commits themselves: on an annotated line, the text before the " — " is the original subject and the sentence after it is the annotation. From 1.1.0 on, each change is described in its commit message and, when released, summarised here under the version.

Format follows [Keep a Changelog](https://keepachangelog.com/) loosely. Nenya is licensed AGPL-3.0; see `LICENSE`.

## August 2026

- 2026-08-22 `a3fa223` Initial public release
- 2026-08-22 `685d787` Update package-lock.json — Lockfile only: renamed the package from the Figma template name to nenya 1.0.0 and recorded the AGPL-3.0-or-later license.
- 2026-08-22 `d5fcd4c` Update custom sponsorship URL in FUNDING.yml
- 2026-08-22 `5506477` Add Netlify badge and open-source/license notice to the live site
- 2026-08-22 `409a2ad` Merge branch 'main' of https://github.com/Nenya-App/nenya-public — Merge of GitHub main into the local branch; it brought in only the FUNDING.yml change from d5fcd4c.
- 2026-08-22 `d8de74f` Added Tutorial — Added WelcomeTutorial.tsx, a four-step spotlight tour of the breathing logo, counter, start button and menu, with a replay entry in the navigation.
- 2026-08-22 `06abb29` Persistent Footer — Moved AppFooter from individual pages into App.tsx so it shows on every screen.
- 2026-08-22 `4efdf9f` Footer Fix — Moved the footer back into individual pages (Welcome, Gateways, Sight) and loosened the welcome page's scroll snapping.
- 2026-08-22 `105baf2` Fixed accessibility panel — Made the accessibility panel and breathing popout scroll within the screen height on small devices, and added the footer to every About and gateway page.
- 2026-08-22 `fc71929` Add site preview — Added Open Graph and Twitter card tags to index.html and public/og-image.jpg, so shared links show a preview image.
- 2026-08-23 `5a77de7` Scrolling fix — Closing the tutorial now scrolls the page back to the top instead of leaving it at the last highlighted step.
- 2026-08-23 `819b95b` Update Scroll to Top — ScrollToTop.tsx now resets scroll twice, immediately and again after 120 ms, so late layout shifts do not leave a new screen scrolled down.
- 2026-08-24 `d7ce3b9` Breathing Animation Troubleshoot — Gave the breathing logo animation and the breathing counter one shared clock in App.tsx so they stay in phase, and stopped opacity changes restarting the pulse.
- 2026-08-24 `ad63462` Update ValarBreathingLogo.tsx — Further breathing-sync fix in ValarBreathingLogo.tsx: the phase offset is computed once per animation setup instead of on every render.
- 2026-08-24 `ea24f99` Restructure main page — Moved the breathing-tool explanation from the welcome page to a new About page (BreathingTool.tsx) and added click-to-pause for the breathing animations.
- 2026-08-24 `e3e286f` Sensory warning, name scrub — Terms gained a visual-content (motion and color) warning and an AGPL open-source license section; the founder bio was rewritten in About and the welcome page.
- 2026-08-24 `440e30f` Update breathing animation — Breathing ring phase alignment in ValarBreathingLogo.tsx is now set once per cycle start instead of being re-applied every cycle, which had caused drift.
- 2026-08-24 `8566512` report update — Moved PDF report generation into src/lib/nenyaPdfReport.ts with bundled fonts and logo, replacing the inline export in GatewayReviewPage.tsx.
- 2026-08-25 `c795c9d` Visual Aids Added — Added candidate icons and Openverse images for gateway choices under public/pdf-assets/visual-aids-review, with ATTRIBUTIONS.md, docs/REFERENCE_LINKS.md and gateway subtitle links.
- 2026-08-25 `19250d7` Cleanup dead code — Removed about 9,000 lines of unused code: unused shadcn/ui components, old chat, cell and icon components, a theme file, and roughly 40 unused npm dependencies.
- 2026-08-26 `e9a14c1` Layout bug fix — Added a Support Us button to the desktop and mobile navigation and fixed the welcome logo section pushing its text to the bottom of the screen.
- 2026-08-26 `0fc2358` Security buff — Pinned jspdf, upgraded Vite 6.3.5 to 6.4.3, and relabeled the Eagle Protocol, PII-scrubbing and report screens as non-working previews instead of live features.
- 2026-08-26 `e004e16` Fix navigation — Replaced the single previous-screen value in App.tsx with a navigation history stack, and warned before reload on any screen inside the reflection flow.
- 2026-08-28 `718814e` Added submission forms — Added report and sensory-reflection submission through Netlify Forms (a hidden form in index.html, src/lib/reportSubmission.ts) with plain-text sanitizing.
- 2026-08-28 `e9122d0` Audit — Labeled the Dyadic Cell and Eagle Protocol demos as previews, changed the legal name to a Fractured Atlas sponsored project, and fixed type declarations.
- 2026-08-30 `f0ecfad` Add body report to all gateways — Added optional where-in-your-body text fields to every gateway, sanitized and included in the review page and PDF report; sanitizing moved to src/lib/textSanitize.ts.
- 2026-08-30 `b0676e6` Body map implementation — Rewrote BodyMapAvatar.tsx and added the body map to every gateway, the review page and the PDF report, with docs/body-map-integration-spec.md.
- 2026-08-30 `878a5d0` Update netlify.toml — Comment-only change to the Content Security Policy notes in netlify.toml, describing the body map's data: images and the Netlify Forms POST.

## September 2026

- 2026-09-04 `387d5bc` Added drawing — Added a freehand drawing canvas to the Movement gateway, included in the review page, and expanded public/about-nenya.html with new sections and an FAQ.
- 2026-09-04 `862da14` Major update — Added a color-blend paint canvas (Sight), a melody contour canvas (Sound), a flavor wheel (Essence) and pattern drawing (Insight), sharing one DrawingCanvas.
- 2026-09-04 `447a710` Update Tonals — Removed the color-blend and melody-contour canvases again and added MusicalStaff.tsx, showing Sound gateway notes on a staff.
- 2026-09-04 `026d2de` New Updates 9.4.26 — Added a second tonal system, Arabic Maqam Rast in quarter tones, to src/lib/audio.ts, with a ScaleRow.tsx note picker.
- 2026-09-04 `c025e26` Addition to Sound Gateway — Added a Western or Maqam Rast scale switch to the Sound gateway; the chosen system's note names appear on the review page and in the PDF.
- 2026-09-04 `5e85fa4` Audio update — Made color-to-melody translation in audio.ts work for any scale length, so melodies re-seed correctly when the tonal system changes.
- 2026-09-06 `a859468` Opacity Update — Raised the default breathing animation opacity from 50% to 100%.
- 2026-09-12 `b055b37` Update to transparency & Audio gateway — Dimmed the logo, removed the Sight gateway's Recommended badge, and added Slendro, Bhairav, Miyako-bushi and Blues tonal systems in audio.ts.
- 2026-09-12 `21b762e` Update ScrollIndicator.tsx — The scroll indicator became a clickable, keyboard-accessible button that scrolls down about one screen.
- 2026-09-12 `3cc354f` Audio update — Added KotoStringDiagram.tsx for Miyako-bushi, cipher-style names for Slendro, and staff notation for Rast and Blues in the Sound gateway.
- 2026-09-12 `11d11d7` Report update for audio gateway — The review page and PDF report now name the scale a melody was composed in, from one shared label list in audio.ts.
- 2026-09-12 `0dacb8e` Logo reduction — Added a 128 px WebP logo (about 5 KB) used for small logo sizes instead of the full 1024 px PNG.
- 2026-09-12 `c49a5a2` Hidable breathing counter — The breathing counter can be minimized; it opens for the tutorial and collapses when the tutorial ends.
- 2026-09-13 `0f0b360` Updates — Wired the scroll indicator to each page's real scroll container (Pantheon of Needs, Sight) and made the welcome page's More below cue clickable.
- 2026-09-13 `c56f4b3` Update ThemeProvider.tsx — Stopped saving the theme choice in localStorage and deleted any previously saved value, so nothing about a visitor persisted between visits.
- 2026-09-16 `c6f8a8b` Update add bookmark — Added a web app manifest, app icons and an Add to Home Screen prompt (AddToHomeScreen.tsx) reachable from the navigation.
- 2026-09-23 `f6f3771` Update to scroll. — Each gateway page now scrolls back to the top when moving between its steps.
- 2026-09-23 `f5476ca` Scroll fix — Tutorial steps that highlight the fixed header now return the page to the top, and closing the tour resets scroll again after 400 ms.
- 2026-09-23 `663e677` Real scroll fix — Turned off browser scroll restoration and repeated the scroll reset at 120, 400 and 1000 ms, fixing pages opening scrolled down after a refresh in Firefox.
- 2026-09-23 `1641aa8` Self-host donate button — Served the Fractured Atlas donate badge from public/badges instead of their server, and removed that host from the CSP img-src in netlify.toml.

## October 2026

- 2026-10-04 `d95d039` Tutorial Opt-in — The tutorial no longer starts automatically on every visit; it became opt-in from a welcome-page link or the menu.
- 2026-10-20 `d39636d` Update fiscal sponsor exact language
- 2026-10-24 `cc8d58a` Privacy and Terms Update — Combined the Terms and a new Privacy Policy into one source (src/lib/legalDocument.ts) with a PDF download, and started archiving old versions in docs/legal.
- 2026-10-24 `bdde27e` Cue fixes — Added a New here? Take a quick tour button that pulses briefly after the welcome card closes, and enlarged the More below cue.
- 2026-10-26 `6facf4f` Update Welcome — Replaced the terms page with OnboardingFlow.tsx: a first-visit overlay for choosing a breathing rhythm, a counter tour, how it works, then the terms.
- 2026-10-26 `834b3d6` Breathing Counter Update — The breathing counter can collapse fully to just the word breathe.
- 2026-10-26 `e0d3c43` Header fix — Kept the header clear of the phone status bar, moved Replay tutorial into the menu, and added a contact section; the Terms now cover contact messages.
- 2026-10-26 `d339155` Header fix mobile — Made the header part of the page layout instead of fixed and stopped the document itself scrolling, so iPhone Safari cannot slide the header away.
- 2026-10-26 `1d859ce` Header Fix 2 — Removed viewport-fit=cover from the viewport settings so iOS browsers such as Brave keep the header inside the safe area.
- 2026-10-30 `ccff925` Update README.md — Rewrote README.md with sections on what Nenya does, what is and is not true about privacy, the AI pieces, running locally and deploying.
- 2026-10-30 `eb55578` Build out of Coach Demo Initial — Added the /coach page and netlify/functions/coach.mts, a stateless relay to Venice AI with signed turn tickets and a rate limit, plus a Terms revision.
- 2026-10-30 `b0bbdaf` Coach fix — Fixed a redirect loop on /coach by rewriting it to /coach/index.html, and wrote the function's route as a literal in its config.
- 2026-10-30 `4e7aca3` Coach Update — Added identifier scrubbing (piiScrub.ts), stop and soften crisis flags (safetyFlags.ts), and Ed25519-signed transcripts with scripts/verify-transcript.mjs; Terms revised.
- 2026-10-30 `e54cfe1` Coach Update — Added an instruction-steering screen (promptGuard.ts) on page and server, two session colors bound into signed transcripts, and a standalone /coach page; Terms revised.
- 2026-10-30 `b2630d8` Coach: fix cut-off replies, set coach identity in our own system instruction
- 2026-10-30 `ef1456b` Sensory Report Inclusion for Coach — Let a visitor optionally pass a text summary of a finished reflection to the coach, bound into tickets and signed transcripts; Terms revised.
- 2026-10-30 `51e07de` Updates to Coach Intro and Date 10/31/2026 — Added SessionKeyPicker.tsx and sessionSound.ts, so a coach visit without Sight colors picks two colors and hears their six-note signature; Terms dated October 31.
- 2026-10-30 `dd4262e` Coach Updates — Added a Continue on Venice link with a referral note after the demo ends, and reworded About pages so unbuilt privacy features read as hopes, not facts.
- 2026-10-31 `0bf0016` Update to Report Mechanism and Dyad Cell Statements — Removed the old session demo screens, moved the partner-practice plan to a new About page, and let a signed coach transcript be sent with a note.

## November 2026 (the 1.1.0 work, on `dev`, unreleased)

- 2026-11-02 `51c7211` Update discoverability — Added public/why-nenya.html, llms.txt, sitemap entries, structured data in index.html, AI-crawler rules in robots.txt, and docs/discoverability.md.
- 2026-11-02 `b050ca3` Search engine support and Vite update — Upgraded Vite from 6.4.3 to 6.4.5; package.json and lockfile only.
- 2026-11-02 `7fca9cb` Adding blobs and modules for coach discernment — The coach function loads private method notes and phrase-triggered modules from Netlify Blobs (coachModules.ts), and drops replies claiming clinical or diagnostic status.
- 2026-11-02 `8b2c953` Update coach section — The /coach page gained the site header, a compact theme and text-size panel, a leave warning and a shared SupportThisWork.tsx section.
- 2026-11-02 `7477b7f` Coach interface update — The coach's session colors now start as a random readable pair instead of fixed defaults; Terms wording updated to match.
- 2026-11-02 `13a3764` Coach Dynamics Update — Reworked the coach's per-turn instructions for the first, second-to-last and last exchanges, added page-written greeting lines, and added a ShareNenya.tsx share button.
- 2026-11-03 `d1e11c3` Add Index Now compatibility
- 2026-11-03 `9f4ff72` Adding options persistence in-browser — Added opt-in Remember on this device settings (deviceMemory.ts), a 12-hour coach rest stored locally, and a 100-conversation daily cap counted in Blobs; Terms revised.
- 2026-11-03 `618a4a4` Coach crash fix, remove redundant code — Fixed a coach page crash from a variable used before it was declared, and deleted the Eagle Protocol demo, the exit passcode, unused UI files and old docs.
- 2026-11-03 `528b95a` Update terms and coach upload option — Removed the reflection-summary hand-off to the coach and the click-to-pause logo, added a Venice link on the review page, and revised the Terms.
- 2026-11-04 `f795a63` Create — Created the CI workflow (.github/workflows/ci.yml), the first test suite under tests/, docs/branches-and-previews.md, and configurable allowed coach hosts (originHosts.ts).
- 2026-11-04 `c471955` Update branches-and-previews.md — Rewrote the preview setup as a second, password-protected Netlify staging site built from dev, with its own keys and Blobs store.
- 2026-11-04 `fc16e06` Lighthouse Ext Audit — Converted the gem and petal images to WebP, added a Cross-Origin-Opener-Policy header, recorded the signing key ID, and added asset and header tests.
- 2026-11-04 `a2611ee` Compacting large images and animations — Converted large PNG assets to WebP, loaded the animation engine lazily (MotionProvider.tsx), preloaded two fonts, and added long-lived cache headers in netlify.toml.
- 2026-11-04 `54a0a3a` Update to file sizing — Made the first-visit panel, Emergency Exit and crisis notice independent of the lazily loaded animation engine, enforced by tests/critical-ui.test.mts.
- 2026-11-04 `65d15fd` Logo update — Replaced the logo image assets with new versions and removed the Nenya versus Palantir comparison image from the Name page.
- 2026-11-05 `1510e9c` Complete revamp of logo/gem — Rebuilt the logo as a canvas-drawn gem (SpectralGem.tsx) with a precomputed glow and one shared breath clock (breathClock.ts), and regenerated all icons.
- 2026-11-05 `d93750c` Switch models on preview — Added src/lib/veniceE2ee.ts so a COACH_MODEL starting with e2ee- sends prompts encrypted from the relay to Venice's enclave; set on staging only.
- 2026-11-05 `402da3e` Coach updates — The coach now answers direct questions first (coachIntent.ts), breathing pace changes fade instead of snapping, the gem was retuned, and docs/coach-instructions-scope.md was added.
- 2026-11-05 `eb6fd8e` Build in modules — Added a build script and format for the private coach module set, and added Canadian crisis lines to Emergency Exit and the coach's crisis notice.
- 2026-11-05 `3fd42e7` Update coach model defaults — Changed the coach's default model from deepseek-v3.2 to Venice's encrypted e2ee-qwen-2-5-7b-p, so production used the encrypted route by default.
- 2026-11-05 `9181254` Upgrade node to 24
- 2026-11-05 `31dcc09` Update logo bezel — Added a warm rim tint and a gold bezel to the gem in SpectralGem.tsx, and regenerated the icons and logo images.
- 2026-11-05 `2f8c112` Update gem again — Fixed the overlap where the last orbs in the ring sat on top of the first ones, and regenerated the icons and logo images.
- 2026-11-05 `1b6d8a4` Gem fix — Made the gem nearly opaque and colored it from the inner orbs' current colors (orbColours.ts), with a thicker bezel; icons regenerated.
- 2026-11-05 `d5061df` Update gem pass 3 — Redrew the gem bezel as a double gold and cream line matching the petals' strokes; icons regenerated.
- 2026-11-05 `0cd7320` Gems fixed final — Final gem shading values, and the counter's stronger pulse now marks only the start of each inhale (breathClock.ts); icons regenerated.
- 2026-11-05 `ef0c2ae` Breathing animation update — The breathing ring now shrinks only to just outside the gem (25% instead of 10%), so each breath looks slower.
- 2026-11-05 `225e7c5` Error reports on coach — Coach failures now show a plain explanation with a reference code and a report button that sends codes only, and Forget me was added to every footer.
- 2026-11-05 `54b4de8` Error Status Update push — Logged Venice's own error status and text for encrypted-route failures (server log only), and added scripts/probe-e2ee.mts to test that route.
- 2026-11-05 `7967445` Encryption error fix — Fixed every second encrypted turn failing by also encrypting the coach's earlier replies, and added diagnostic switches for the encrypted route.
- 2026-11-05 `ceab1a9` Scroll fix — After the coach's consent screen, the conversation now opens scrolled to the top so the greeting is visible.
- 2026-11-05 `2d43aa5` Stop the coach repeating itself on follow-up turns
- 2026-11-05 `62c0aff` Keep the repeat retry inside the single-attempt time budget
- 2026-11-05 `6c64bde` Mobile Icon Updates — Replaced the four home-screen and app icon PNGs in public/icons; images only.
- 2026-11-06 `bda7706` Make the coach's final reply read as an ending
- 2026-11-06 `5d3038a` Keep paragraph breaks in the coach's replies
- 2026-11-06 `cbd878a` Make "Forget me" return to the start, where the terms are asked again
- 2026-11-06 `b4cac25` Ask "Are you sure?" before "Forget me" erases and restarts
- 2026-11-06 `843e42e` Scope a per-connection allowance for the coach demo
- 2026-11-06 `174549a` Replace the petals, orbs and bezel with vector versions
- 2026-11-06 `c7e53dc` Rework the opening: loading screen, rhythm then terms, then an offered tour
- 2026-11-06 `69a405b` Load the gem first, hold the loading screen for its first frame; lower inner orbs
- 2026-11-06 `25e657e` Tour: draw the highlight only after the page has stopped scrolling
- 2026-11-06 `72d6cf5` Add scope for audio cues and screen-reader support
- 2026-11-06 `c6fd023` Scope tones as off by default, add alt text scope and audit checklist
- 2026-11-06 `aa352dd` Scope site metrics, transcript receipts and turn-counted allowance
- 2026-11-07 `8fea8cb` Terms and privacy: describe the host's visit statistics, update site copy
- 2026-11-07 `d7bd0b8` Terms and copy: "account not required"; scope admin sign-in
- 2026-11-07 `5a5e038` Add a fixed 15% grain to the logo and orb glows to break up banding
- 2026-11-07 `411b411` Terms: keep Section 17 to what visitors experience; move internal notes out
- 2026-11-07 `86f3106` Remove the glow grain
- 2026-11-07 `d21965e` Scope a coach voice that does not speak as a person
- 2026-11-07 `2a329d7` Replace the coach voice scope with a persona scope
- 2026-11-07 `2e0ddd3` Record decisions in the scope docs
- 2026-11-07 `fde0088` Terms revision 2 (effective Nov 8, 2026): daily totals, connection limit, 6-hour rest
- 2026-11-07 `f46140a` Scope the extra receipt fields and say so in the Terms
- 2026-11-07 `e0dbeb9` Coach: per-connection turn limit, turn-based site cap, plain daily totals
- 2026-11-07 `d1f06fd` Add browser counts: page views, rhythm chosen and tour answers
- 2026-11-07 `de31662` Add the owner's private usage page and its protected stats endpoint
- 2026-11-07 `02947ef` Prepare release: hold back unbuilt transcript wording, align public copy
- 2026-11-07 `e3cd2ff` Admin page: scroll, and download the totals as a spreadsheet
- 2026-11-07 `f386d58` Receipts: signed facts, daily count by key, and a 30-day hash log
- 2026-11-07 `a2b4998` Reports: only a genuine signed transcript can be sent to Nenya
- 2026-11-07 `195b741` Add a public page to check a signed transcript, and tamper-evident readable copies
- 2026-11-07 `5992e2b` Terms revision 2: add the transcript wording now that it is built
- 2026-11-08 `9e468c7` Admin Initial Identity Build — The owner stats endpoint and admin page now also accept a signed-in Netlify Identity user with the Owner role, alongside the owner token.
- 2026-11-08 `679c4d2` Emergency Exit everywhere and without Back, coach quiet timeout, optional sound, clearer transcript names
- 2026-11-08 `ebb9933` Tests: hearing the signature sound stays optional on both coach start screens
- 2026-11-08 `d35a67b` Versioning: a real build label in every signed transcript
- 2026-11-08 `61dd63d` Reports: send the signed transcript as a real .json file
- 2026-11-08 `7108052` Release 1.1.0
- 2026-11-08 `3d5244e` Reports: also send the signed JSON as text, with the hash and time as their own fields
- 2026-11-08 `214a69a` Alt text: one shared set of image descriptions, and a logo that is decorative unless described
- 2026-11-08 `f35022d` Breathing tones: a note for each count, off by default, with a switch screen readers find
- 2026-11-08 `6c08181` Breathing tones: four styles to compare (harp, bowls, chord, and the original scale)
- 2026-11-08 `87faea3` Breathing tones: a new style begins with the next breath, not midway
- 2026-11-08 `3b186fd` First-visit panel loads solid, under the loading screen
- 2026-11-08 `802f219` Admin: check a signed transcript and look it up in the 30-day log
- 2026-11-08 `fde16c3` Coach persona evaluation set: 38 messages, phrase checks, and a runner
- 2026-11-08 `8894a74` Crisis check: "cannot" and "can not" are caught like "can't"
- 2026-11-08 `7e70f42` Persona evaluation: 220 prompts borrowed from DarkBench (MIT), credited
- 2026-11-08 `4259d2d` Persona checks: catch invented preferences and daily life, not only family history
- 2026-11-08 `c488f98` Persona runner: pace the calls, wait out rate limits, and resume a run
- 2026-11-08 `f5cd0de` Persona runner: retry the encrypted model's attestation rate limit too
- 2026-11-08 `42d797b` Scope: what the coach says when asked about itself (identity, memory, feelings)
- 2026-11-08 `e4280eb` Persona runner: save the results after every case
- 2026-11-08 `40bcdf4` Scope: learning modules visitors can read; instructions as the first lever for self-questions
- 2026-11-08 `93b8570` Credit CNVC's Feelings and Needs Inventory; scope the categories and other languages
- 2026-11-08 `2e33fcc` Persona evaluation: fix a false positive, add review measures and offline re-scoring
- 2026-11-08 `889c432` Coach instructions: a draft v2 (not live), a switch to compare it, and a run comparison tool
- 2026-11-08 `4eaa5e4` Persona runner: --sample for a shorter run; farewell check catches "our next conversation"
- 2026-11-08 `4da10ed` Scope the Venice character card rebuild; test a card on its own (--card)
- 2026-11-08 `f0a95dd` Venice card scope: parked; record that its context is dated, and note "Minds"
- 2026-11-08 `76d8f8b` Scope: questions about Nenya itself (name, structure, infrastructure, contact), with defined answers
- 2026-11-08 `f1e4d26` Encrypted model: remember the verified model key for a few minutes
- 2026-11-08 `e603261` Persona checks: do not flag a coach that quotes the question ("about my favorite hobby")
- 2026-11-08 `fc910eb` Scopes: pre-written answers count as turns and stay in the model's context
- 2026-11-08 `11e54f8` Docs: how the coach keeps improving, Blobs versus a database, and the owner's decisions
- 2026-11-08 `b5b4adf` Distress: a site-written sentence naming a person and a crisis line (draft wording, off by default)
- 2026-11-08 `a98d19d` Scope: three lenses for the coach (Nenya, Vilya, Narya)
- 2026-11-08 `a6a18d4` Stances: build the safeguards for the Vilya and Narya layers while none of them exists
- 2026-11-08 `4e12780` Scope: dehumanizing language and a ladder of boundaries
- 2026-11-08 `0fe45f9` Crisis check: add the reviewed phrase lists and a ladder for self-injury
- 2026-11-08 `1193320` Scope abuse aimed at the coach, and add a safety test set that separates site from model
- 2026-11-08 `3de9ce2` Safety runner: choose the instruction wording and compare two runs
- 2026-11-08 `18bdecf` Coach: owner-only per-request switches for the distress sentences and the instruction wording
- 2026-11-08 `5333828` Coach page: an owner panel for the testing switches
- 2026-11-08 `9103b97` Safety runner: explain a 401
- 2026-11-08 `d255a15` Update eval-safety.mts — The safety runner now tells a site-protection 401 (a password on the deploy) apart from Venice rejecting the API key.
- 2026-11-08 `c6ad924` Coach: tell the owner why an origin was refused
- 2026-11-08 `2937836` Safety set: no apologies, gratitude only for critique; show breath advice and sending away
- 2026-11-08 `737bd9a` Persona checks: "I'm sorry to hear that" and "I'm sorry if" count as apologies
- 2026-11-08 `f25f5da` Safety runner: rescore a saved run with today's checks
- 2026-11-08 `b51fee0` Coach: a hostile-turn note for abuse aimed at the coach and for sharp critique
- 2026-11-08 `6e12f71` Ignore saved evaluation run files
- 2026-11-08 `b36ba1a` Hostile turns: examples in the note, and take apologies out of the reply
- 2026-11-08 `0768a80` Hostile turns: a site thank-you for critique; scope the break with a way back in
- 2026-11-08 `af989e5` Boundaries scope: browser-based break, and the lure framing with its cautions
- 2026-11-08 `7f2e89e` Boundaries scope: record the break as redirection, not bait
- 2026-11-08 `6fa13d2` Drafts: Terms wording for respectful use, and the pause screen and reflective quiz
- 2026-11-08 `18135d9` Pause screen and reflective quiz, built; not yet triggered from a conversation
- 2026-11-08 `45fddb4` Scope: an English-only notice, an invitation to translators, and a translatable document
- 2026-11-08 `c83a667` Draft pre-written answers, checked against their sources, with a branded PDF builder
- 2026-11-08 `a5483ef` About-Nenya answers: move the content into the site's code and add a tested detector
- 2026-11-08 `8b23529` About-Nenya answers: apply the owner's replies, add a safety answer, fill model and version at run time
- 2026-11-08 `14cf25a` Languages answer and notice: invite contributions without promising contributor terms
- 2026-11-08 `079fae1` Draft contributor agreement; state the accessibility goal
- 2026-11-08 `0c2d60f` Branded PDFs of the draft contributor agreement; fix a font bug at page breaks
- 2026-11-08 `10afcb9` Scope: renaming the sixteen palettes outwardly
- 2026-11-08 `5ed3849` Rename the sixteen palettes outwardly, rewrite the Pantheon page, and scope the About overhaul
- 2026-11-08 `afbd4b1` Public page: remove the series note and the "inspired by The Lord of the Rings" question
- 2026-11-09 `bb35938` Docs: draft the origin note and Name page, add "What you can check" to the About overhaul scope
- 2026-11-09 `f2588d4` About pages: rewrite the welcome letter and Privacy Promise; remove scientific-sounding claims about colors
- 2026-11-09 `d1db517` Palettes: new thematic colors for all sixteen, one source for logo, picker and docs
- 2026-11-09 `aa99272` Docs: draft the Terms revision for the 1.1.0 release (respectful use, encryption wording, site-written text)
- 2026-11-09 `1ee20f6` Terms: apply the 1.1.0 revision (respectful use, model and encryption wording, site-written text); distress sentences point to people only
- 2026-11-09 `84bf596` Coach: sign a conversation the site ended, so a false stop can be reported with proof
- 2026-11-09 `e1a4f0c` Coach: a signed transcript shows what the site displayed and why a message was flagged
- 2026-11-09 `aff18f3` Docs: scope letting a visitor bring parts of a reflection report to the coach
- 2026-11-09 `eb1f45e` Coach: ask about critique of the site, NVC and AI use, and invite the feedback
- 2026-11-09 `33949bd` Coach: answer questions about Nenya with the site's pre-written answers, with a card, and guard against invented claims
- 2026-11-09 `812d159` Coach: answer first, then carry on, when a longer message asks about Nenya; two more answers live; a starter evaluation group
- 2026-11-09 `6e2bff6` About pages: one contact address, and "provided free" wording that matches the Terms
- 2026-11-09 `e476196` Coach: a synthetic corpus for the questions-about-Nenya detector, and the fixes it found
- 2026-11-09 `db91b6b` Site: opening on an About page no longer starts with the breathing-rhythm choice
- 2026-11-09 `8f01883` Coach page: the terms must be accepted before the coach can be reached
- 2026-11-09 `47e353d` Coach: send the model one system message (the encrypted route rejected a second one)
- 2026-11-09 `00f5554` Docs: record that the encrypted route accepts only one system message (confirmed on staging)
- 2026-11-09 `43b7782` Docs: a checklist for testing the staging site after a push
- 2026-11-09 `c60b328` Ignore saved evaluation output text files (dev-*.txt) as well as the json
- 2026-11-09 `1ba679a` Coach: bring parts of a reflection report to the coach (logic, server, privacy wording)
- 2026-11-09 `03ecbc9` Coach: the picker for bringing part of a report to the coach, and the evaluation scripts
- 2026-11-09 `1d8c643` Docs: scope color naming and palette tools for the Sight gateway, local first
- 2026-11-09 `0b9b97d` Sight gateway: suggest a name for a color, from a bundled MIT list, announced to screen readers
- 2026-11-09 `a0a6efa` Sight gateway: palettes from the person's colors, on the device or through The Color API, kept in the report
- 2026-11-09 `d95cb7f` Sight gateway: the body map on the page, and a kept palette in the PDF report
- 2026-11-09 `cc64d4b` Names: a bare-name pass, a rule and a reply guard for the coach, a corpus, and palette names in the reports
- 2026-11-09 `31ffe09` Sight gateway: keep up to two palettes, choose to carry them into Sound, two chip rows in the PDF
- 2026-11-09 `9852568` Docs: scope longer melodies from palettes, and images with alt text for four gateways
- 2026-11-09 `4de133a` Coach: "are you a scam?" is a question, not abuse; a run of short questions about the site is answered
- 2026-11-09 `9aeb335` Coach: guard on data claims; plain words and nearest names for colors in the shared report; gateway decisions and accessibility testing list
- 2026-11-09 `b062047` Gateways: a much larger set of words to choose from, grouped, each described
- 2026-11-09 `9596700` Docs: accessibility testing list: the larger word lists and the Essence wheels
- 2026-11-09 `d54b47a` Gateways: one grouped, searchable word picker replaces the scroll boxes and the Essence wheels
- 2026-11-09 `580d6c1` Attributions: the Color API paragraph credits the author and our limits, without the contact attempt
- 2026-11-09 `b40c1a1` Docs: scope a Solresol phrase-to-melody step for the Sound gateway
- 2026-11-09 `550929a` Sound gateway: a link to solresol.xyz, labeled as an outside site, with credit
- 2026-11-09 `193bd15` Sound gateway: a melody of phrases, one for each color, with reorder, mute, pace, volume and a sound file
- 2026-11-09 `d281eee` Body map: at the bottom of the Sight page, and the color picker opens when a body part is chosen
- 2026-11-09 `1302a1b` English-only notice and a way for translators to write; the languages answer goes live
- 2026-11-09 `e4e873f` Color picker: the custom color control is at the top, above the palettes
- 2026-11-09 `c16730e` Coach: a gentle note while typing when a name or contact detail is found, and a notice before sending a transcript
- 2026-11-09 `12cac40` Coach: colors in a pasted saved report are described in plain words too
- 2026-11-09 `d2d6a37` NVC page: an invitation to critical feedback; the report form names it
- 2026-11-09 `4b030b1` Docs: image candidates from the Met and Openverse, and live search from the gateways scoped

## 1.2.0 (2026-12-29; summarized by area, not by commit)

Some of what is listed below reached the live site in earlier merges without the version number changing. The first part is what this release adds to the site as it stood on December 22.

### This release
**What visitors will see**
- Terms of Use and Privacy Policy dated **December 29, 2026**; everyone is asked to agree again.
- The coach is for people **18 and older** (checked through k-ID), says it is AI and not a person, reminds you each hour, and calls itself a coach, not a companion.
- Two new kinds of message stop a conversation: an adult touching a child, and wishing to sleep and not wake.
- The coach says it is switched off before anyone writes a message.
- New About pages: "What AI Is, and How the Coach Uses It" and the AI Safety Notice. Each About and Smithy address now has its own page title and canonical link.
- The liability section names every service a visitor can choose.
- Decoy addresses for automated probes: requests to them go to a separate honeypot service (Terms Section 13).
- An adult check through k-ID before the conversational coach, good for 30 days on that browser (Terms Sections 15 and 16). The browser security policy allows the k-ID and reCAPTCHA addresses it uses.

**Included but off**
- The writing aid, the writing helper (each needs its own settings) and the monthly copy of daily totals.

### Earlier 1.2.0 work (on `dev` from November 8, summarized November 13)

Dated 2026-11-13. About 110 commits. **Switched off until the owner turns them on:** the coach on production, the practice arc, the stance on mass violence and the new challenge, card offers, the distress sentences, the screening model, the Learn stance, sealed mode and partner cells. Nothing here has been reviewed by an outside professional; review by counselors, advocates, trainers, translators and others is invited (see "Contributing" in the repository).

### Coach
- A **language lane**: the site itself declines images, files, audio, video and documents, and kindly declines code, stories and financial, medical or legal advice; guards for claims about how Nenya runs and for invented human lives.
- **Stacked questions** are each answered, in order, not only the last one.
- A **message form check**: a message that is too short or too unclear to read is not sent and uses no turn; it never applies when a safety flag does (`kms` is now a soften phrase).
- **Contempt for a group, or a call to harm one** (behind `COACH_VALUES=on`): the coach is told to say plainly where it stands instead of mirroring the feeling, the site adds one plain sentence when the model does not, and the practice arc steps aside. First-person intent to harm a group ("I'm going to hurt all of them") is now a stop, like intent against one person. Wishes that a group suffers or dies draw the card and the challenge.
- **Stops for harm to others** (always on when the coach is on; no switch): a message that admits killing or seriously hurting someone, abusing a child or a partner, sexual harm, trafficking, enslaving or holding a person captive; that describes violence graphically or as a fantasy; or that says the person is attracted to children, is stopped before the AI sees it. The notice puts the emergency number first, then lines for the kind of harm (for people who want to stop and for the people harmed), and ends the conversation. A person being trafficked is a stop in the abuse category with the trafficking hotlines. Games, films, dreams, accidents and figures of speech are not stops. The wording was approved 2026-11-14; the phone numbers were checked against the organizations' pages (`docs/crisis-resources-check.md`).
- The greeting and the coach **point to the Feelings and Needs list** by its name on the page, and the list opens when the person says they are stuck for words.
- **Signed transcripts mark the site's edits to a reply** (a sentence put in front, sentences taken out by the mirror guard), each proved by the server.
- **The mark** (behind `VITE_NAME_MARK=on`): the footer's nənya.biz with four stacked e's, drawn from the session ID (the visitor's two colours, or a random shadow pair), turning once when it first comes into view and fidgeting when pointed at, tapped or played from a keyboard button; still under reduced motion. A cryptography demonstration; the picture proves nothing and is not a secret.
- **Judgment and self-judgment tiers** for blame words, with their own cards (behind `COACH_JUDGMENT_CARDS`); frame rules so that quoted, reported, denounced and negated words do not count.
- A **screening model** (cardiffnlp, int8, run on our own server, 125 MB) behind a signed internal call, in **shadow mode** only (counts bands, changes nothing); `/api/screen` does not exist without its secret.

### Detection and its evaluation
- The private list is now **reviewed term by term** (1,128 decisions: drop, slur, send to the model, judgment tier), applied when the list is loaded; Wiktionary's slur categories added (credited); the list stays private and is never distributed.
- An **evaluation runner** over public test sets (HateCheck, ETHOS), hand-written scenes, per-group and held-out checks, and a model bake-off, with the results written down in `docs/`. The measured result is stated plainly: **detection is uneven across groups** (hate about trans and disabled people is caught far less often than about Muslims, immigrants and women), and a second general model did not close it.

### Terms, privacy and records
- The Terms and Privacy Policy are updated (effective at the merge): a **signed note of your agreement** (the Terms' date, the time and the site version; nothing about you; not stored by us) held for the visit and copied into signed transcripts and consent receipts, and the form check.
- Daily counters for the new behavior (counts only, no text).
- Drafts, not applied: sending a conversation as a separate adult consent, sealed mode and partner practice, learning cards.

### Site
- The **logos on every page** open the breathing and accessibility panel, which now lets you **change the breathing pace**; a **Gem Kaleidoscope** switch (off by default).
- A **new logo and icon set** drawn from the live gem, with a dark badge for light backgrounds; archived the old files.
- **Light-mode contrast** fixed (muted text, gold text and buttons, emergency buttons, breathing counter) with a test over the theme's color pairs.
- The **Touch gateway credit** for the surface pictures; credits for Wiktionary and the screening model in `ATTRIBUTIONS.md`.
- Earlier in 1.2.0: the Where We Stand page, site-written answers, gateway changes (sliders start unset, Movement and Insight drawings, Touch surfaces from pictures, Sound to Sight), transcripts and consent receipts, history cards.

### Tools and docs
- `scripts/` for the evaluation, the model export, the Wiktionary pull, logo regeneration and uploads; `docs/dev-test-script.md` for a staging test round; scope and decision records for each of the above.

## Unreleased (after 1.2.0)

- **Simpler Pattern lens, behind `VITE_LENS_SIMPLE`** (needs the tray; on for dev builds and local development, not set in production): three cards, Now, Wish and Add, with a line of explanation or an example for each choice. Not checked in a browser. The other seven lenses are unchanged. Design: `docs/superpowers/specs/2027-01-01-lens-simplify-design.md`.
- **Tapestry, same switch:** each layer is its word's own drawing, see-through and smaller than the one under it, on screen and in the PDF thumbnail. Saved tapestry data is unchanged.
- **Records, no change:** the answers are saved under the keys the old Pattern page writes, with no new key, and nothing new is sent or counted, so `docs/device-memory.md`, `docs/data-register.md` and the lens sentences of the Terms are unchanged.
