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

Further steps (limits, checks on each suggestion, the single standard model, the declined topics, no sending, closed-state lists, the parents' page) are described in this file as they are built.
