# Scope: breathing and look choices in the report and the coach's opening

Status: approved by the owner; both steps are built (2026-11-28). Step 2 is behind `VITE_BREATHING_SHARE`. The owner approved the Terms sentence below, the opening line ("I see you shared some of your breathing and look choices from nenya.biz…") and the picker's note on 2026-11-28; the switch is on for the dev preview only, to be tried there. Before the live site: move the Terms' effective date, archive the outgoing text, and set the variable. Written 2026-11-28 from the owner's direction. In step 1 a pasted saved report ignores the choices section, and a saved file holding only choices cannot be pasted into the coach.

## Why
Choosing a pace, a sound and colours is a small way of finding out what matters to someone and where they are right now. A person can keep those choices with their report, and, if they tick them, bring them to the coach as something to talk about. The coach may then offer guesses, as questions.

## Decided by the owner (2026-11-28)
- Breathing choices stay in the person's own download by default. The coach gets them only if the person chooses.
- The coach's opening screen offers "I'd like to talk about…" with several picks from the report, breathing choices included.
- Offered: pace, tones, strength, size, colours, gem and leaves. Vision mode, text size and Stop motion are never offered.
- One checkbox for each choice.
- A choice counts as selected if it was pressed or changed during this visit (even when it is the default), or is remembered from earlier and differs from the default. Untouched defaults are left out.

## Approaches considered
| Approach | Trade-off |
|---|---|
| **Add the choices to the existing report picker and bring it to the front (proposed)** | One place, one consent, the exact words shown before anything is sent. |
| A separate question about breathing on the opening screen | Simple to build; two pickers and two consents on a screen that is already long. |
| One "My breathing choices" box | Shortest screen; the person cannot send one choice without the rest (the owner chose one box each). |

## What can be offered
| Choice | Default | Written as, for example |
|---|---|---|
| Pace (a named pace or the person's own) | Steady, 6 in 6 out | Pace: 4 in, 8 out (Longer exhale) |
| Breathing tones | Off | Breathing tones: on |
| Tone style | Bowls | Tone style: Harp |
| Breathing strength | 50% | Breathing strength: 70% |
| Animation size | Standard | Animation size: large |
| Breathing colours | Original | Breathing colours: Night |
| Orb colours | Original | Orb colours: one palette, by name |
| Outer glow | Orb's palette | Outer glow: random colours |
| Gem sides | 8 | Gem: 10 sides |
| Leaves | 6 | Leaves: 8 |

**Never offered** (my calls beyond the three the owner named, for the same reason: they often answer a need of the body or the senses): every motion choice (the on and off switches for the breathing and the orbit, kaleidoscope, inner lights, outer ring movement, leaf sway, logo shown), light or dark theme, tone volume, and whether the counter shows. Size and strength are offered as the owner chose, although they can also reflect eyesight; they go only when ticked.

## How it would work
1. **A record of picks for the visit.** The site notes which controls the person used. It is held in memory, not saved, and cleared by "Forget me" and Emergency Exit. Today a stored default cannot be told from one the person chose, so this is new. The settings panel's "Apply Changes" must mark only the controls that changed.
2. **Downloads.** The text and PDF report gain a "Breathing and look choices" section holding only selected choices. It is left out when there are none. A person who made no reflection but made choices can still download them (my call).
3. **The coach's opening screen.** "I'd like to talk about…", open rather than folded, in two groups: from your reflection, and from your breathing and look choices. Checkboxes, none ticked. A dropdown would be harder on a phone and with a screen reader. As today, the exact words are shown, then "Share these" or "No thanks". It appears with breathing choices alone, on `/coach` too. Pasting a saved report stays folded.
4. **What the coach is told.** These are display and pacing choices the person made, not a measurement of anything. It may guess, as a question, at what mattered to them or where they are, and asks which fits. It must not state a mood, health or ability from them, and must not recommend a faster pace or longer holds.
5. **The checks.** The words go through the same identifier, instruction and crisis checks as the rest of a shared report, within the same 2,500 characters. The server's list of allowed section names gains "Breathing", so page and server ship together.

## Terms
Something new would reach the AI service, so Section 15 needs a sentence (earlier notes call it Section 21). Approved by the owner on 2026-11-28: "If you tick them, choices you made for the breathing tool, such as your pace or colours, are sent with the words you share and checked the same way."

## Build order
1. The record of picks, and the new section in the downloads. Nothing new is sent.
2. The coach's opening picker, the server's list, the coach's instructions and the Terms sentence, behind a switch that is off until the sentence is approved and it has been tried on staging.

Builds on `claude/one-page-record` (report downloads on the coach screens) and `claude/report-use` (the coach naming what was shared and offering ideas). The combined summary (`docs/combined-summary-scope.md`) can use the same pieces.

## What it is not
Not a personality or mood test, and not advice about which pace is good for anyone. No scores. Nothing stored or sent without a tick and a button.

## Left to the build
Component names and layout; the exact wording of each line; tests that untouched defaults are left out, that the never-offered settings cannot appear, that nothing is sent unticked, and that "Forget me" clears the record; keyboard and screen-reader use (aim: WCAG 2.2 AAA).

## Not verified
Whether a model's guesses from these choices are useful or welcome; how the longer picker reads on a phone or with a screen reader; anything legal.
