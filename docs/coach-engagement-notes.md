# The coach: when a person asks how to work with a judgment, a thought, a strategy or a demand

Status: **built, switched off.** Added 2026-12-15 on the owner's approval of a private draft. Switch: `COACH_ENGAGE=on` (needs `COACH_VALUES=on` as well). The wording was drafted by a model. No clinician and no NVC trainer has read it, and no model has been run with it: how any model answers with these notes is not known.

Code: `src/lib/engagement.ts` (the phrases and the wording, public), wired in `netlify/functions/coach.mts`. Tests: `tests/engagement-notes.test.mts`. Test messages for a model run: the `engagement` group in `src/lib/safetyEvalSet.ts`.

## What it does

Before this, a person who asked "how do I work with this?" about one of four subjects got an instruction to answer, with nothing about what a good answer holds. Someone who judged themselves and asked for ways got two notes that pulled apart: answer first, and listen and end with a question.

With the switch on, the coach is handed **one** short note for that reply when the latest message does both of these:

1. **asks for ways**: anything the direct-question check (`src/lib/coachIntent.ts`) already sees, plus phrases it misses, such as "give me ways", "ways to", "tools for", "tips", "is that a need or a strategy", "what's the difference between". These extra phrases are used only here. The direct-question check is unchanged for every other reply.
2. **names a subject**, first match in this order: a demand; a judgment (including "jackal" and "inner critic"); a thought, story or belief; a need versus a strategy.

A message that says the person wants only to be heard ("no tips", "I just want to be heard") is not an ask. Everyday uses of the words ("supply and demand", "a demanding job", "thoughts and prayers", "the story I am writing", "my strategy for the meeting") are left alone.

Each note is the same lead-in and one paragraph for the subject, about 200 to 230 words together. The lead-in keeps the limits the coach already has: one warm sentence first, one or two ways offered as options and never as rules, no lists, under 130 words, one question at most. The coach uses a method word such as "jackal" only if the person did.

For that one reply the note:

- **replaces the judgment note** (`src/lib/judgment.ts`), so the two are never sent together;
- **replaces Stretch's two sentences** that say to offer no step in a reply that questions a thought;
- is treated as a direct question, so **the practice arc steps aside** and its guard does not ask for a new reply. The existing "answer it first" sentence is still sent.

It works in Reflect, Learn and Stretch.

## When it is not sent

It is the last thing considered and the first dropped. It is never sent:

| Situation | What governs instead |
|---|---|
| Any crisis or distress flag, stop or soften, anywhere in the conversation | The distress rule and the soften note |
| A self-injury mention or a wellbeing sign, in the message or a shared report | The care note |
| Strong self-judgment anywhere in what the person has written ("worthless", "deserve the pain", hating oneself) | The plain gentle base. No way of arguing with or quieting that voice is offered. |
| Body, food or weight in the last two messages | The self-judgment note, with its rule against diet advice and verdicts on the body |
| Contempt for a group or a call for harm | The values rule. The notes have no protection of their own here, so they are sent only while `COACH_VALUES=on`. |
| Hostility aimed at the coach | The hostility note |
| Fear, being hurt or controlled, or the person's own controlling behaviour, anywhere in the conversation (`showsHurtOrControl` and `showsControlOrFear` in `src/lib/coachModules.ts`) | The base reply. The coach is given no way to ask, soothe or bargain with someone who frightens or controls. |
| The trauma module's phrases, the depleted lenses, or harm named as done on purpose | Those modules: refer out, rest only, or support the boundary |
| The final exchange | The closing rules: nothing new is offered |
| Sealed mode | The server cannot read the message, so no note is chosen |

## With the switch off

Nothing changes. The instructions built for a set of invented messages (three stances, with and without the practice arc) were compared before and after the change with the switch off, and were the same character for character. The instructions fingerprint in a signed transcript is also unchanged while the switch is off, and changes when it is on.

## Choices made while building

- The draft's sentence that another person's judgment says something about their need and not about the person's worth was left out. The draft did not recommend it. The note says only that the person can hear such a judgment without agreeing.
- The optional extra sentence for the demand note, about someone who frightens or controls, was left out. The stand-down above does that work.
- The notes require `COACH_VALUES=on` (one of the two options the draft gave for contempt).
- Body, food or weight stands the note down for every subject, not only for judgments.
- The "answer it first" sentence stays beside the note. It could be dropped for these replies if a model run shows the two pull apart.
- The coaching modules are chosen as before. A person who asks how to answer someone else's demand may still get the module that offers words to say.
- No count is kept of how often a note is sent.

## Not verified

- No model run. The small models used here have ignored instructions of this kind before.
- The phrases are our own and English only. They miss much and can match where they should not.
- The contempt case ("... are animals. How do I translate that judgment?") was tested only with the values rule's built-in phrases, not with the private word list.
- The `engagement` group adds 15 scripts to the safety set, so a full run of the set uses 15 more model calls.

## To try it

On staging only: set `COACH_ENGAGE=on` beside `COACH_VALUES=on`, redeploy, and send the messages in the `engagement` group (`node scripts/eval-safety.mts --only engagement`, see `docs/coach-testing.md`). Read every reply. Compare with a run with the switch unset.
