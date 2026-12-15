# Design: the guided sentence builder for Stretch (short design, 2026-12-15)

Status: **approved by the owner 2026-12-15 (judgment flag on by default, dismissible). Phase 1 built; phase 2 (the optional restate button) not started and needs its own approval.** Branch: `claude/stretch` (not on dev or staging).

## Owner's direction, 2026-12-15
- The feelings and needs selector "needs work". It should work more like the private cell translation tool the owner and Claude explored, "in a bit more of a madlibs way", with guided tools for judgment or observation.
- It is the more expansive Stretch set. The current word panel stays for Reflect and Learn.
- Approach chosen (question: who restates a judgment): **both layered, guided version first.**

## Intent
Someone in Stretch builds a message from a sentence with blanks, and each blank helps with its own piece. The main help is telling an observation (what a camera would catch) from a judgment, and finding a feeling and a need that are close.

## Goals
- A fill-in sentence: *When I see or hear ___, I feel ___, because I need ___. Would you be willing to ___?* Every blank is optional and the person can type freely in any of them.
- Observation blank: a plain reminder ("Would a camera have caught this?") and a quiet flag when the text has common judgment shapes ("always", "never", "should", "lazy", "selfish", a label for a person). The flag asks; it never blocks or corrects.
- Feeling and need blanks: the current word lists, opened from the blank (not from a separate panel).
- Request blank: a reminder that a request is something one could say yes or no to, now, and is not a demand.
- The result is written into the message box as one editable sentence. Nothing is sent until the person sends the message, and the coach is not told which blanks were used (same promise as today, `docs/coach-practice-arc-scope.md`).
- Phase 1 (this build) sends nothing and uses no model. Phase 2, later and separately approved: a "help me restate this" button on the observation blank that sends only that blank's text through the coach route, only when pressed, and offers a few observation versions.

## Non-goals and anti-goals
- Not on Reflect or Learn. The existing panel there is unchanged.
- Not the two-person cell tool (sending and receiving translations). That stays "not available yet".
- Not a grader. If someone feels corrected, told they are wrong, or pushed, it has failed (same bar as Stretch itself). The judgment flag is a question, never a verdict, and can be dismissed for the rest of the session.
- No claim of benefit: nobody has studied this tool.

## Constraints
- Dev and staging only until the owner says otherwise. Stretch itself is not on dev yet.
- English only, with structure ready for real translators.
- Accessibility to WCAG 2.2 AAA: every blank is a labelled field, flags are polite status text, nothing depends on colour, touch targets at least 44 px.
- Word lists are the CNVC inventory already credited and linked. The judgment-word list is authored fresh and kept short; it is a pointer, not a classifier.

## Approaches considered
1. Guided, no model. Private and simple, but cannot rewrite a judgment.
2. Coach-assisted. Can restate, but is a model call and needs the terms to cover it.
3. **Both, layered (chosen).** Phase 1 is approach 1. Phase 2 adds approach 2 as an optional button in Stretch only.

## Decided by the owner
Stretch-only; both layered; guided first.

## Left to the builder (Claude's calls, marked for checking)
- Component: a new `SentenceBuilder` in `src/coach/`, shown in place of `WordPanel` when the stance is Stretch (`narya`). It reuses `feelingsNeeds.ts` and writes through the same box-edit path.
- Judgment flags: a small pure function in `src/lib/` with tests, matched on whole words, so it can be tested without the page.
- Wording of the reminders and flags is drafted by Claude and goes to the owner to approve or edit before it is final.
- Tests first, then `npm run check`, one commit per finished change.

## Decided at approval, 2026-12-15
1. The design as written.
2. The judgment question is on by default and can be dismissed ("Stop pointing these out"), for the rest of that visit.

## Still for the owner
The wording on the page (blank labels, hints, the judgment question, the cue words in `src/lib/judgmentFlags.ts`) is Claude's draft and is waiting for the owner to read and edit.
