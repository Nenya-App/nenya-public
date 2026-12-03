# Design: the Stretch stance (Narya, Fire)

Status: **design, waiting for the owner's approval; nothing built.** Written 2026-12-03. It builds on `docs/coach-lenses-scope.md` and replaces that document's rule that Narya never challenges everyday self-blame.

## Intent
A third choice beside Reflect and Learn. It does what Reflect does and gently challenges **the thought pattern, never the person** (owner, 2026-12-03). It works on the thought; the person's worth and character are left alone.

**Not goals:** advice, diagnosis, arguing someone out of what they feel, tough love, naming what kind of person someone is, a course in thinking errors, or fixing Learn's repeated sentence (separate).

**It has failed if** a person feels corrected, told they are wrong, or pushed.

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **Question the thought, then offer one small step (chosen by the owner)** | Matches the original "one small stretch". Takes two exchanges to feel complete. |
| Question only | Gentlest and simplest; may read much like Reflect. |
| Name the pattern ("all-or-nothing") | Most distinct; can sound like a lecture or a diagnosis. |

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

If a message is both lighter and one of these, it always softens. The server enforces this: a "no" sent by the page cannot override it.

## Reflect and Learn
- Neither ever shows "Soften?".
- **In Learn, Stretch is not brought up unless the person asks to be challenged** ("push me", "challenge that thought"). Then the reply comes with a button, "Switch to Stretch", which they may ignore. It is not offered where Stretch would always soften. Stretch stays listed on the start screen.
- Reflect makes no offer. *Builder's proposal; the owner spoke of Learn.*

**Everyday self-judgment** ("I'm so stupid", "I should be better") does **not** soften and is not asked about: Stretch questions it gently (owner, 2026-12-03). Judgment of someone else ("my boss is an idiot") is treated the same way. *Builder's proposal.*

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
