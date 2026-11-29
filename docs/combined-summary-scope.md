# Scope: a combined summary ("Here's where I am")

Status: approved by the owner; step 1 of the build order is built (2026-11-28), steps 2 and 3 are not. Written 2026-11-28 from the owner's direction. Replaces the earlier one-page-record note of the same day.

## Why
Someone about to start a therapy session, or anyone unsure where to begin, gathers one dated document of where they are: now and wish (and past, if they like), what they made in the reflection, what was said with the coach, and what they notice in it, sorted in their own judgment. They can bring it to someone, or keep the files as a diary.

## Decisions already made (owner)
- One dated document per visit, downloaded as PDF or text. Nothing is stored; the saved files are the diary.
- The person picks and labels their own words. AI suggestions are optional, asked for by a button, and unticked until accepted.
- Now and wish by default; past is an optional add-on.
- The sensory report can be downloaded before the coach conversation and at the end of it.

## Approaches considered
| Approach | Trade-off |
|---|---|
| **Person sorts, AI suggestions optional (chosen)** | Their judgment decides; suggestions add one AI request and a Terms line. |
| Person sorts, no AI | Nothing new sent; more work for the person. |
| AI drafts, person edits | Fastest; the software labels their words first, which can feel like being judged. |

## The document
```text
HERE'S WHERE I AM                         November 28, 2026, 6:40 pm
NOW        stretched thin, uneasy
WISH       rested, clear
PAST       (only if added)

OBSERVATIONS   "Two tasks were added Monday"
JUDGMENTS      "They don't care"
FEELINGS       uneasy
NEEDS          rest, clarity
STRATEGIES     ...
REQUESTS       "Can we pick what waits?"
DEMANDS        ...
WHAT I WANT TO BRING   ...

Attached, if chosen: sensory reflection · conversation · coach's summary (written by an AI)
Made on my own device with Nenya (nenya.biz). Not signed. Not a diagnosis.
In a crisis in the US or Canada, call or text 988.
```
- Every part is optional; empty ones are left off. A preview shows exactly what the file will hold.
- Date and time from the device, editable.
- Items are added three ways: typed; picked from the person's own messages or written report lines; picked from the site's feelings-and-needs list (with its credit).
- Each category carries one plain line on what it means (for example, a request leaves room for no; a demand does not), with credit to the approach it comes from. Moving an item between categories takes one action.
- Attachments, each off until ticked: the sensory report made in this visit; the conversation, word for word; the coach's summary if one was requested.
- The signed transcript stays separate. This file is not signed and says so.

## AI suggestions
- Offered only at the end of a conversation, on a button, with a line saying the words go to the AI service again.
- The AI may only point to words the person wrote and name a category. The page drops anything that is not a word-for-word piece of their own text, so it cannot add content.
- Shown unticked, marked as the AI's suggestion; one action rejects all.
- Not offered after a safety stop, or when distress was flagged. Counts against the daily cap. Nothing kept.
- Needs a Terms line (Section 21), approved by the owner before release.

## Safety
- Typed words are checked in the browser with the site's crisis check; if it flags, the resources notice appears beside the form. Downloads still work.
- After a safety stop the resources stay first; the summary sits below, with nothing filled in.

## What it is not
Not therapy, a diagnosis, or a DBT or CBT tool. No scores, ratings, charts, streaks or reminders. The ICARUS assessment stays paused.

## Build order, each releasable by itself
1. Report download buttons on the coach's opening and ending screens (one shared function, moved out of the review screen).
2. The combined summary, sorted by the person, with attachments and a typed past note.
3. AI suggestions, with the Terms line, behind a switch that is off until tried on staging.

## A separate project, later: past in the reflection tools
Every lens is built around two states, now and wish. An optional past state touches all six lenses, the report, the PDF and sharing with the coach, so it gets its own scope note. When built, the summary picks it up in place of the typed note.

## Left to the build
Component names and layout; PDF layout reusing the report's code; tests that nothing is stored or sent without the button, that suggestions are limited to the person's words, and what the file holds; keyboard and screen-reader use (aim: WCAG 2.2 AAA); the About pages, answers and facts page.

## Not verified
How the sorting works on a phone or with a screen reader; how often a model's suggestions are useful; anything legal.
