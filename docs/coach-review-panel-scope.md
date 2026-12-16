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
- The alert email carries the choices and whether a serious problem was marked, never the text.

## Built: the `review` field (step 2)
- `POST /api/report` takes `review` only with `COACH_REVIEW=on` and a valid code in the `x-nenya-reviewer` header. With the switch off a `review` is ignored and the transcript is handled exactly as before. With it on, a review without a valid code is refused (`reviewer`), and one that fails any field is refused (`review`); either way nothing is kept.
- Checked field by field (`src/lib/coachReview.ts`, `parseReview`): the situation (1 to 24, or `own`), all seven scores (2, 1, 0 or `na`, no others), `serious` (true or false), the serious-problem sentence (required when marked, at most 600 characters, dropped when not marked), and the three optional texts (at most 1,000 characters each). Unknown fields are refused. Text is cleaned as the note is (`sanitizePlainText`). The rubric version is stored with it.
- Kept inside the transcript's inbox entry (`inbox/<fingerprint>`), with the code's label and never the code, so it is deleted with the transcript by every route: withdrawal with the signed file, the daily expiry, and the owner's delete. A resend without a review keeps the one on file.
- The alert email gets one more field, `review`: the situation, the scores and whether a serious problem was marked. No reviewer text, no label.
- Counted (numbers only): `coach.report.review`, `coach.report.review.serious`. Nothing is logged.

## Switch and order
Off unless `VITE_COACH_REVIEW=on` and `COACH_REVIEW=on`; staging first. Terms get a short reviewer paragraph before production. Build order, each with tests: codes and allowance; the `review` field; the panel; the admin view.

## Approaches considered
Scoring inside the transcript tools (chosen: reuses consent, storage and deletion); a separate review page (smoother, but a second path to secure); replies prepared in advance (comparable between reviewers, but not tied to a reviewer's own submission; could be added later).

## Owner's decisions (2026-12-15)
60 messages a day per code. The situations may be public in this repository. Reviewers do not see each other's scores.
