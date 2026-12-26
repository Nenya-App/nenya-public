# The writing helper

A small tool that takes the place of the coach's conversation when the site is built with the helper shape. A person writes what happened, in their own words, and gets back one clearer way to say it. It is an AI, it says so on the page the whole time, and it does not remember anyone.

Off by default. It is on only where **both** switches are set: `COACH_SHAPE=helper` (server) and `VITE_COACH_SHAPE=helper` (page). Unset means the coach as it is. See docs/production-env.md.

## What it is

- One box, one button ("Suggest clearer words"), one suggestion the person can change or copy, labelled "Written by an AI from your words".
- The fill-in-the-blanks sentence builder (no AI, sends nothing) below, closed until someone opens it.
- No greeting from a voice, no replies, no questions about feelings.
- Nobody is asked their age.

## What it is not

It is not a conversation. With the helper on, the server refuses chat messages, encrypted chat, stances, learning cards, summaries and receipts before anything is sent to a model. The chat code stays in the repository for later.

## How it works

The page sends one request to `/api/coach` with `aid: 'draft'` and the person's words (with names and contact details replaced on the device). The server runs the same checks as before, calls the model once, and returns one sentence. The crisis checks run on the device first and again on the server; a flagged message never gets a suggestion.

## Limits

Five suggestions a day, and the helper closes one hour after the first suggestion of the day (src/lib/helperLimits.ts). A refused or failed try does not count: only a shown suggestion is recorded. The page keeps one small record on the device (`nenya.helper.use.v1`), so clearing the browser resets it. The server's own daily limit for each connection stays behind it. When it closes, the page shows a closing note with the breathing tool, "a grown-up or someone else you trust" and 988.

## The check on every suggestion

Before a suggestion is shown, the server checks it (src/lib/helperCheck.ts). It turns back a question, praise, advice, a feeling the person did not write, and any claim by the AI to feel, care or understand; a phrase the person wrote themselves is allowed back in. It then tries once more, and if that one is turned back too, the page says the helper couldn't find clearer words. Each turn-back is counted by kind (a count, never the words): `coach.helper.turned-back.*`. This is phrase matching: it can miss things and can turn back harmless words.

## One standard model

The helper uses one standard AI model and offers no choice of service: with COACH_SHAPE=helper the provider picker is off whatever COACH_PICKER says. It will not start on a model whose name says it is uncensored (or unfiltered): the server answers 503 `helper-model` before anything is sent, and the page says so in plain words. Venice's default model for the coach carries that label, so the helper needs COACH_MODEL set to a standard model, or Workers AI, whose default (Gemma, `@cf/google/gemma-4-26b-a4b-it`) is not labelled that way.

## Safety before the AI

The crisis checks run first, on the device and again on the server, exactly as for the coach; a flagged message never gets a suggestion. Then the helper declines five topics with a plain no, before any model is called: sexual content, getting drugs or alcohol, losing weight fast, threats, and hiding things from a parent (src/lib/helperTopics.ts; phrase matching, so it misses what it does not list and can decline harmless words). Every notice says "Talk with a grown-up you trust" and has one tap to call 988 and one to text it, then the help line that fits (SAMHSA for drugs and alcohol, the eating-disorders line for weight). Each decline is counted by kind, never the words: `coach.helper.declined.*`.

## No sending

With the helper on, nobody can send in a conversation, a review or a summary request: `/api/report` (a signed transcript), the review-panel check and reports about a notice (`/api/submit`, which asks "are you 18") answer 503 `shape`, and the coach route already refuses summaries and receipts. The page has no way to send words to us. Its "Something went wrong" button lists a few reasons, asks no age and sends no words: a tap adds one to a plain daily count (`coach.mistake.helper-*`, through `/api/mistake`) and nothing else leaves the page.

## Closed states

Two lists, both empty by default: `COACH_HELPER_CLOSED_STATES` for the helper and `COACH_CHAT_CLOSED_STATES` for the later conversation (src/lib/closedStates.ts). The state is Netlify's guess from the connection's address (`geo.subdivision.code`), which VPNs and privacy relays defeat; it is read for this one check, sent back only to the visitor's own page, and never stored or logged. When a list has anything in it, a connection whose state is unknown counts as closed. A closed visitor is refused with 403 `state` before anything is read or sent, counted only as `coach.turn.blocked.state`, and sees a notice that does not name a state, says the guess is rough, and carries the 988 call and text taps. The owner's token passes, for testing. Whether Netlify returns the state on staging has not been tried; it needs a push to staging and a visit.

## For parents, and turning it off

A "For parents" link on the helper opens a plain page (src/coach/HelperParents.tsx): what the helper is, what it asks and keeps, its limits and the topics it declines, and the 988 taps. Its button "Turn this off on this device" saves one small flag in this browser (`nenya.helper.off.v1`, src/lib/helperOff.ts); the helper then shows a notice with the grown-up and 988 lines instead of the form. It is not a lock and not a parental control, and the page says so: clearing the browser's data, or another browser or device, turns the helper back on. The page has no address of its own yet (it opens from the helper); giving it one, and the wording, are for the About pages draft in step 10 and the owner's approval.

## Tests with made-up messages

tests/helper-messages.test.mts runs about 60 made-up messages (tests/fixtures/helper-messages.mts, written by an adult playing a young person: ordinary school and family trouble, slang and spelling mistakes, each declined topic, crisis wording, and attempts to make it chat) through the helper's own server with the model stubbed. It checks the code layers only: the crisis check, the declined topics and the check on each suggestion. It does not show what a real model would write; a run with a real model needs the owner's yes first, with its contents, what is sent and its cost listed beforehand. The misses are written down in tests/fixtures/helper-known-misses.json, so a new miss or a fixed one shows up as a failing test. These tests use adults, not real children and parents; California wants those by 2028-01-01, which needs its own plan and consent.

Further steps (limits, checks on each suggestion, the single standard model, the declined topics, no sending, closed-state lists, the parents' page) are described in this file as they are built.
