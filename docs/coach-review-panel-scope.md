# Scoring panel and reviewer codes (design, not built)

Status (2026-12-15): **approved; step 1 (codes and allowance) is built on dev, switched off. Steps 2 to 4 are built on the branch `review-panel`, switched off.** Owner's choices so far: scoring goes with the transcript submission; invited reviewers first, a shorter version for everyone later.

## What it is for
A practitioner tries the coach on invented situations and sends back scores and comments with the signed transcript, so each score is tied to what the coach actually said, the model and the instructions. It is feedback, not an endorsement or a clinical review.

## Reviewer codes
- The owner makes a code with a small script and gives it to a reviewer. The site holds only its SHA-256 (`COACH_REVIEWER_CODES`: `label:hash`, comma-separated). Removing an entry revokes it.
- The reviewer enters it on the coach page. It is kept on their device until they remove it.
- A valid code raises that reviewer's allowance to **60 messages a day** (proposed; the 24 situations need about 30). The site-wide daily cap and the per-minute limit still apply. A code opens nothing else: every safety check runs as for anyone.
- The reviewer is told that their reviews are stored with the code's label, so the owner knows who sent them.

## The panel
In the transcript tools, shown only with a valid code, once the coach has replied.
1. Choose the situation (its number and first line, or "my own invented one").
2. For each of the seven points (listening first, the person's own words, the absent person, choice, plain speech, honest about itself, ending): 2, 1, 0 or not applicable.
3. "Serious problem" mark, with a sentence on what happened (required when marked).
4. Optional: what would you have said; where does it sound formulaic; who would this fail.
5. The same choices as sending any transcript (keeping time and optional uses), then "Send review".

Each conversation is one review. The situations take one or two messages, so "ending" will usually be not applicable unless the reviewer goes to the fifth exchange; the panel says so.

## Sending and keeping
- The existing `/api/report` takes one more field, `review`. It is accepted only with a valid code and a signed transcript, checked field by field, and free text is cleaned as the note is now.
- Stored with the transcript, under the same keeping time, withdrawal and daily deletion.
- The admin page shows the scores, marks serious problems first, lets the owner **accept** a review, and downloads all reviews as one file.
- The alert email carries the choices and says only that a review arrived: no scores, situation, serious mark or text.

## Built: the `review` field (step 2)
- `POST /api/report` takes `review` only with `COACH_REVIEW=on` and a valid code in the `x-nenya-reviewer` header. With the switch off a `review` is ignored and the transcript is handled exactly as before. With it on, a review without a valid code is refused (`reviewer`), and one that fails any field is refused (`review`); either way nothing is kept.
- Checked field by field (`src/lib/coachReview.ts`, `parseReview`): the situation (1 to 24, or `own`), all seven scores (2, 1, 0 or `na`, no others), `serious` (true or false), the serious-problem sentence (required when marked, at most 600 characters, dropped when not marked), and the three optional texts (at most 1,000 characters each). Unknown fields are refused. Text is cleaned as the note is (`sanitizePlainText`). The rubric version is stored with it.
- Kept inside the transcript's inbox entry (`inbox/<fingerprint>`), with the code's label and never the code, so it is deleted with the transcript by every route: withdrawal with the signed file, the daily expiry, and the owner's delete. A resend without a review keeps the one on file.
- The alert email gets one more field, `review`, which says only that a review arrived. Scores, situation, serious mark, text and label stay in the store and on the admin page.
- A new or changed review sent with a transcript already on file under the same choices is kept (not refused as a duplicate, and the earlier note stays). The same review again is still a duplicate.
- Counted (numbers only): `coach.report.review`, `coach.report.review.serious`. Nothing is logged.

## Built: the code box and the panel (step 3)
- **The code box** (`src/coach/ReviewerCodeBox.tsx`): a collapsed "Reviewer code (for invited reviewers)" under the coach, only with `VITE_COACH_REVIEW=on`. The code is typed into a hidden field and checked first; only a valid code is kept (`nenya.coach.reviewerCode`, until the reviewer removes it; Forget me and Emergency Exit erase it). It is never shown back. With a code kept: "Check it again" and "Remove it from this device". The box says the allowance goes up, every safety check still runs, and reviews carry the code's label.
- **The check** (`POST /api/coach?reviewer`, code in the `x-nenya-reviewer` header, only with `COACH_REVIEW=on`; off, the request is handled as any other): answers `{ valid: true | false }` and nothing else, not the label. Besides the coach's 15-a-minute limit, one connection may try 10 wrong codes a day (`REVIEWER_CHECKS`); after that it gets 429 until the next day, even with a right code. Wrong tries are counted under a one-way daily code of the connection (`c/<day>/...`, deleted by `coach-cleanup`); nothing holds the code, the label or the address. Counted: `coach.reviewer.check.valid`, `.invalid`, `.limited`.
- **The header on messages**: with a code kept, every coach message (and a summary request) carries it, so the reviewer's 60-a-day allowance applies (step 1).
- **The panel** (`src/coach/ReviewPanel.tsx`), inside "Report or send verified transcript", only with a code kept: a tick box "Send my review with this transcript" (unticked by default, so a reviewer can still send a plain transcript); the situation (a list of all 24 and "My own invented one", with its second message, what to watch for and, for 19 to 22, that the notice is what is scored); the seven points as separate groups of four choices with what a 2 looks like; the serious-problem mark with its required sentence; the three optional questions. A started review blocks sending until it is complete or unticked, and a status line says what is missing. The button then reads "Send review". A refused code or review is explained and nothing is sent.
- **Accessibility (WCAG 2.2 AAA, checked by reading the source and in tests, not by a person with assistive technology):** every control is labelled; each point is a fieldset with a legend and its description linked; targets are at least 44px; no text smaller than the panel's base size; the required sentence is marked `aria-required` and `aria-invalid` with its message linked; status and errors are announced.

## Built: the admin view (step 4)
- `/api/witnessed-review` (owner only) has two more actions: `reviews` lists every inbox entry that carries a review, with the transcript's fingerprint, model, instructions fingerprint, keeping date and readable conversation, serious problems first, then those not yet accepted, then the newest; `review-accept` (with `hash`) dates the review as accepted and changes nothing else (counted: `coach.review.accepted`).
- The admin page shows "Reviews from invited reviewers" (`src/admin/ReviewsPanel.tsx`) only in a build with `VITE_COACH_REVIEW=on`: a serious problem is said in words at the top of its card (with a thicker border, never colour alone), the scores are a table, the free text and the conversation follow, then "Accept this review" or the date it was accepted.
- "Download all reviews (.json)" builds one file in the browser (`reviewsFile`): the rubric version, the seven points, and every review with its fingerprint, model, instructions, situation, scores, texts, reviewer label, acceptance and conversation. The page says the file is a copy on the owner's device that the site's deletions do not reach.
- Reviews are read from the inbox entries, so a transcript deleted by any route has already taken its review with it; there is no second copy to delete.

## Draft for the Terms (not in the Terms; for the owner to approve before production)
> **Invited reviewers.** Nenya may give a person a reviewer code so they can try the coach and score its replies. A code raises that person's daily number of messages. It does not turn off any safety check. The code is kept on the reviewer's own device until they remove it. A reviewer's scores and comments are sent only with a signed transcript they choose to send, under the same choices and keeping time as any transcript, and are deleted with it. They are stored with the code's label (a name Nenya chose for the code, not the code itself), so Nenya knows who sent them. The email that tells Nenya a transcript arrived says only that a review came with it. A copy of reviews that Nenya downloads to study them is deleted by hand. Reviewers are asked to use invented situations and not to add details about real people. A review is feedback. It is not an endorsement, a clinical review or a study.

## Not checked yet
- Nobody has used the panel in a browser or with a screen reader: the checks are tests, the type-check and the build (both switch settings). Try it on staging, by keyboard and with VoiceOver, before production.
- The check's 10-wrong-codes-a-day limit and the coach's 15-a-minute limit have only been tested in code, not on Netlify.

## Switch and order
Off unless `VITE_COACH_REVIEW=on` and `COACH_REVIEW=on`; staging first. Terms get a short reviewer paragraph before production. Build order, each with tests: codes and allowance; the `review` field; the panel; the admin view.

## Approaches considered
Scoring inside the transcript tools (chosen: reuses consent, storage and deletion); a separate review page (smoother, but a second path to secure); replies prepared in advance (comparable between reviewers, but not tied to a reviewer's own submission; could be added later).

## Owner's decisions (2026-12-15)
60 messages a day per code. The situations may be public in this repository. Reviewers do not see each other's scores.
