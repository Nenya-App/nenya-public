# Provider picker (staging only)

Asked for by the owner on 2026-12-11: "the differences between them are self-evident and should be presented at entry to the coach. These should be clearly laid out at the choice point and follow the whole conversation. If users want to switch providers they have to start a new conversation."

## What it does

With the picker on, a visitor who reaches the coach first sees a screen that sets Venice AI and Cloudflare Workers AI side by side (who receives the words, encryption, what the service says it does, limits). They choose one. The choice holds for the whole conversation. To use the other service they start a new conversation (the page's "Start a new conversation" link, which leaves and re-enters the coach).

## Switches (off by default; nothing changes when off)

- Server: `COACH_PICKER=on`. Build: `VITE_COACH_PICKER=on`. They are set together; `src/lib/envReview.ts` flags a mismatch.
- Both services must be configured to be offered: `VENICE_API_KEY` for Venice; `CF_AI_ACCOUNT_ID`, `CF_AI_TOKEN` (and the model URL it derives) for Workers AI. A service that is not configured is not shown. If only one is configured the picker skips the screen and uses it.

## How the choice is held

- The page puts `provider` into the `session` object it sends. The server (`netlify/functions/coach.mts`) binds it into every ticket, so it cannot change mid-conversation; a switch gives 400 `ticket`, an omitted or unknown choice gives 400 `provider`. Nothing is sent before that check.
- There is no fallback to the other service when one fails or has used its daily allowance. The page says so and the visitor may begin again with the other.
- Each service has its own model (`COACH_MODEL` applies only to the service whose id shape it matches), its own daily counter (`daily-count-venice`, `daily-count-workers-ai`) and its own optional limit (`COACH_DAILY_CAP_VENICE`, `COACH_DAILY_CAP_WORKERS_AI`, falling back to `COACH_DAILY_CAP`).
- Sealed ("Private") mode stays Venice-only; the mode chooser says so. Signed transcripts gain `meta.provider`; the signed `session` stays just the two colors.
- Stats sums the counters; the nightly canary reads the Workers AI counter.

## Wording (draft for the owner's approval)

All choice-point wording is in `src/lib/providerChoice.ts` (one source for the screen, the conversation's header line and the tests). Each claim is one the Terms (Section 15) already make for that service; `tests/provider-picker-page.test.mts` checks the models and the encryption statements against the Terms. The Terms variant (December 11, 2026) is in `src/lib/legalDocument.ts` behind `VITE_COACH_PICKER`. No clinician or lawyer has reviewed it.

## Not done

- Not on production. Production keeps its own switches; turn the picker on there only after the owner approves the wording and the Terms.
- The About page's coach questions answer from the service the visitor chose (the server fills them per request); other static About pages name both services in a picker build.
