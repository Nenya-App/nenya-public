# Scoring panel and reviewer codes (design, not built)

Status (2026-12-15): **awaiting the owner's approval.** Owner's choices so far: scoring goes with the transcript submission; invited reviewers first, a shorter version for everyone later.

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

## Switch and order
Off unless `VITE_COACH_REVIEW=on` and `COACH_REVIEW=on`; staging first. Terms get a short reviewer paragraph before production. Build order, each with tests: codes and allowance; the `review` field; the panel; the admin view.

## Approaches considered
Scoring inside the transcript tools (chosen: reuses consent, storage and deletion); a separate review page (smoother, but a second path to secure); replies prepared in advance (comparable between reviewers, but not tied to a reviewer's own submission; could be added later).

## For the owner to decide
1. 60 messages a day per code?
2. May the 24 situations be public in this repository? They are all invented.
3. Should reviewers see each other's scores? Proposed: no.
