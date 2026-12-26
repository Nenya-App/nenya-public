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

Further steps (limits, checks on each suggestion, the single standard model, the declined topics, no sending, closed-state lists, the parents' page) are described in this file as they are built.
