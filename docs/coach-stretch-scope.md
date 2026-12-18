# Design: the Stretch stance (Narya, Fire)

Status: **being built on dev/staging (2026-12-08), from the owner's direction below.** First written 2026-12-03. It builds on `docs/coach-lenses-scope.md` and replaces that document's rule that Narya never challenges everyday self-blame.

## Owner's direction, 2026-12-07 and 2026-12-08 (governs where it differs from the rest of this document)

The owner, 2026-12-07, in their words:

> "Stretch mode still isn't built, right? I'm thinking that would be the module to focus on 'thought-terminating cliches' and other fallacies - with cued educational cards that are provided based on the user's input - these cards would still use NVC-adjacent terminology (focused on Yvette's approach and our holistic voice and approach throughout the coach over 'classical' NVC, though that could also be offered as a frame) - these could also invite more metaphorical explorations (our coach currently treats 'feels like' as it should, a thought, belief, metaphor, or story, rather than a direct expression of a feeling - I haven't seen it offer any kind of learning card about that, which it could if users ask."

Later the same day: "We're going to use the Wikipedia definitions and cite it instead." "You can rough paraphrase it. Include the 'in politics' and 'in religion' sections. It isn't satire and if religious people don't like that they use thought terminating cliches, they don't have to use them." "Use all the informal fallacies for the descriptions and find definitions for the other two entries."

Decisions of 2026-12-08 (question card):
- **Card text:** each card shows the pattern's name and the cited Wikipedia paraphrase (archive.org copy, CC BY-SA 4.0), plus an invitation line. Claude drafts the invitation lines; the owner approves or edits them.
- **Noticing:** the selection-by-meaning model (MiniLM), on staging only until the owner approves its Terms wording for the live site.
- **Scope:** all 130 informal fallacies at once (the thought-terminating cliché among them).
- **This document:** the owner's words are recorded here and the lines they reverse are marked; the build goes on from them.

**Reversed by this direction** (struck through below, kept for the record): "a course in thinking errors" is no longer a not-goal, since the cards teach the patterns; and the approach "Name the pattern" is now part of Stretch, through the cards (the reply itself still questions the thought, never the person).

**Unchanged:** the thought pattern is questioned, never the person; Stretch has failed if a person feels corrected, told they are wrong, or pushed; the softening rules; dev and staging only until the owner says otherwise; no clinician has reviewed it.

**The "feels like" card:** offered when the person asks about it (for example "what do you mean it's a thought?"), not cued by the pattern alone. It has no Wikipedia source; its text is the owner's to write or approve.

## Build status, 2026-12-08 (branch claude/stretch, not on dev or staging yet)

Built and tested: the Stretch wording (`STRETCH_LAYER`, builder's wording for the owner to read), the switches (`COACH_STANCES` contains `stretch`; `VITE_COACH_STANCES` for the page), the softening rules with the "Soften?" question and the set-aside line, the Stretch judgment note, Learn's "Switch to Stretch" offer, the third choice on the page, the 130 fallacy cards (drafts in the owner's private folder) and the card path (`COACH_STRETCH_CARDS`, below).

**Superseded 2026-12-16:** noticing now uses a phrase list and twenty patterns (`coach-stretch-noticing-shortlist.md`). The figures below are from the earlier small model.

**Noticing does not work yet.** Measured with `scripts/eval-stretch-detect.mts` on invented messages (six examples per pattern to compare against, two held out, 129 everyday messages with no pattern):

| Patterns | Right pattern first | In the top three | Everyday messages given a candidate (threshold 0.45) |
| --- | --- | --- | --- |
| All 130 | 6% | 18% | 79% |
| 20 everyday ones | 20% | 40% | 31% |

The ten-pattern trial that led to the choice (8 in 10) was flattering: its test messages were close in topic to the examples. The small model matches topic, not the shape of the reasoning.

**Owner's decision, 2026-12-08 (question card): "Coach model picks from all."** On a Stretch turn with `COACH_STRETCH_CARDS=on`, the coach's own model is sent only the latest message and the names and descriptions of all 130 patterns, and names one or none; that card is offered under the usual limits (at most two in a conversation; no call once two were offered). The small model is not used for Stretch. This is to be measured on the same invented messages (`scripts/eval-stretch-notice.mts`) before the switch is turned on anywhere.

Not done: the comparison of the same messages in Reflect, Learn and Stretch (needs a model run), and the "feels like" card (the owner's to write).

## Intent
A third choice beside Reflect and Learn. It does what Reflect does and gently challenges **the thought pattern, never the person** (owner, 2026-12-03). It works on the thought; the person's worth and character are left alone.

**Not goals:** advice, diagnosis, arguing someone out of what they feel, tough love, naming what kind of person someone is, ~~a course in thinking errors~~ *(reversed 2026-12-07: the cards teach the patterns)*, or fixing Learn's repeated sentence (separate).

**It has failed if** a person feels corrected, told they are wrong, or pushed.

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **Question the thought, then offer one small step (chosen by the owner)** | Matches the original "one small stretch". Takes two exchanges to feel complete. |
| Question only | Gentlest and simplest; may read much like Reflect. |
| ~~Name the pattern ("all-or-nothing")~~ *(now part of Stretch, through the cards: owner, 2026-12-07)* | Most distinct; can sound like a lecture or a diagnosis. |

## How a reply goes
1. **First:** warmth about their own situation; then the thought said back **as a thought**, tentatively; then one open question that tests it. No step yet. Example: "That missed deadline clearly stung. The thought seems to be that one miss means you're stupid. What counts for or against that, would you say?"
2. **Later, only after they have answered such a question:** offer at most one small step, as an invitation they can turn down. Never before.
3. **Final exchange:** no question; the usual closing rules. A step may be offered as a possibility.
4. **No thought to question** (an event, a plan such as "I should call my mum", a wish to be heard): reply as Reflect would.

Never: say the thought is wrong or untrue, call the person negative or anything else, repeat a demeaning label as fact, or open with "It sounds like".

## When Stretch softens
The server decides this before the model sees anything. "Softens" means the reply is Reflect's.

**The person is asked "Soften?" first** (owner, 2026-12-03), for lighter situations only:
- health fears;
- exhaustion or overwhelm;
- a worry or low-mood sign.

No reply is written until they choose **Yes, soften** or **No, keep stretching**. Their message is kept on screen, and asking does not use up one of the five exchanges. Their answer holds for the rest of the conversation, in the page's memory only, and they can change it by switching stance. *The last two sentences are the builder's proposal.* Any notice, care note or added sentence the site gives for that sign still appears whichever they choose.

**Always softens, with no question.** The site says in one line that it has set Stretch aside for this reply (*builder's proposal*).
- A crisis or distress flag, or a shared report that carries one (a stop still stops).
- Grief, trauma or abuse, acute pain.
- Stronger self-blame or self-judgment ("I'm worthless", "I hate myself").
- Food, eating, weight or body talk, with or without an eating sign (for example "I'm so ugly").
- The other wellbeing signs: panic, memories, perceptions, energy, substances.
- Hostility toward the coach, or contempt that the values rule is handling.
- Signs of control or fear anywhere in the conversation (added 2026-12-16; phrase matching, which misses much).

If a message is both lighter and one of these, it always softens. The server enforces this: a "no" sent by the page cannot override it.

**Everyday self-judgment** ("I'm so stupid", "I should be better") does **not** soften and is not asked about: Stretch questions it gently (owner, 2026-12-03). Judgment of someone else ("my boss is an idiot") is treated the same way. *Builder's proposal.*

## Reflect and Learn
- Neither ever shows "Soften?".
- **In Learn, Stretch is not brought up unless the person asks to be challenged** ("push me", "challenge that thought"). Then the reply comes with a button, "Switch to Stretch", which they may ignore. It is not offered where Stretch would always soften. Stretch stays listed on the start screen.
- Reflect makes no offer. *Builder's proposal; the owner spoke of Learn.*

The checks match phrases in English. They miss things, so the wording itself also has to be gentle.

## The parts
- **Wording:** a `STRETCH_LAYER` in `src/lib/stances.ts`, under the 900-character limit and passing the existing lint. For turns with harsh judgment, a Stretch version of the judgment note, replacing "do not argue against it" with "you may ask whether it holds". The first reply is told not to offer a step.
- **Switches:** off unless `COACH_STANCES` contains `stretch`; shown on the page only where `VITE_COACH_STANCES` does. Learn's switch is unchanged. Nothing changes on a site that has neither.
- **Page:** a third radio button, "Stretch (Fire)", replacing "Not available yet", with plain wording that it questions a thought, never you, and that you can switch back at any time. Held to the reading-level test.
- **Tests:** each softening case, the question and its two answers, the refusal of a "no" in the heavier cases, Learn's offer; the switches; the lint; and an invented evaluation set of messages Stretch should challenge and messages it must not.
- **Comparison to read:** the same messages in Reflect, Learn and Stretch. If Stretch does not read differently, say so before offering it.

## Release
Dev only. Before the live site: the owner reads the comparison, and the Terms, the About pages, "How Checks Work" and the README describe Stretch. No clinician has reviewed it, and the pages must keep saying so.

## Left to the builder
The exact wording (shown to the owner with the sample replies), the phrase lists for body talk and for asking to be challenged, and the test names.
