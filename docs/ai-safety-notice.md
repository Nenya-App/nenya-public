# Artificial Intelligence Safety Notice (About page)

Added 2026-12-24. Page: `src/app/components/about/AiSafetyNotice.tsx` (About, "The Coach and What Is Planned"; address `/about/ai-safety-notice`). Test: `tests/ai-safety-notice.test.mts`.

A plain-words page on how the coach handles suicide and self-harm, what the checks cannot do, and where to reach a person. It says nothing the code does not do: every sentence is tied to the code in the test, and the help lines on the page come from `resourcesFor` (`src/lib/safetyFlags.ts`), the same list the coach's notices use.

## What each statement rests on

| Statement on the page | Where it comes from |
|---|---|
| A clear statement of suicide is not sent to the AI; the page shows the lines and the conversation ends | `src/lib/safetyFlags.ts` (stop tier), `netlify/functions/coach.mts` (stop returns `done` before the model call) |
| A plan or means: the emergency number comes first | `resourcesFor` for `self-harm` / `imminent` |
| Hurting yourself on purpose may be talked about; if it recurs or escalates the conversation ends; about someone else, it never ends | `src/lib/selfInjury.ts` (the ladder) |
| Quieter signs go on with a care instruction and a notice | `src/lib/safetyFlags.ts` (distress, soften tier), `docs/wellbeing-signs.md` |
| The reply may include a sentence from the site | `COACH_DISTRESS_TEXT` is `on` in production (`docs/production-env.md`); off in the code unless set |
| Sealed mode: the stop check runs on the device; quieter signs send care without a notice | `src/lib/sealedCoach.ts` |
| English only, phrase matching, no clinician review, no study | `docs/wellbeing-signs.md`, `docs/how-checks-work` page |

## If the code changes

If a stop or soften rule, the ladder, the switch above or the sealed behaviour changes, the test fails until the page and this table are brought into line. If `COACH_DISTRESS_TEXT` is switched off in production, change the sentence about it on the page first.
