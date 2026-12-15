# Coach instructions, version 3

Status (2026-12-15): design approved; **step 1 (the reorder) is built on dev.** It is used only where `COACH_INSTRUCTIONS=v3` or the owner panel asks for it. Production stays on v2.1.

## Why
GreenPT's [sustainable prompting guide](https://docs.greenpt.ai/sustainability/sustainable-prompting) suggests short prompts and short answers; its [caching page](https://docs.greenpt.ai/prompt-caching) says to put unchanging text first. Replies are already short and thinking is off. The instructions are not: with v2.1 (what production runs) they are about **8,200 to 9,700 characters, roughly 2,000 to 2,400 tokens**, on every message (local run, stand-in replies). From the second exchange only the first 3,826 characters match the first, because the method notes and the exchange number come early.

## Goals
- Every unchanging rule comes first, in one block that is identical from message to message.
- Fewer tokens per message, with no rule lost.
- No worse on safety, honesty about being an AI, or staying in role.

Not goals: new behaviour, a different reply length, changing the safety checks around the model.

## Approaches considered
1. **Reorder only.** No wording changes. Helps caching; saves no tokens.
2. **Reorder, then trim what repeats** (proposed). Saves tokens too. Each step is compared separately, so a change in behaviour can be traced.
3. **Write a short prompt from scratch.** Largest saving, but throws away wording that has been tested. Not proposed.

## Design
- `v3` joins the version list. `v2.1` stays as it is and stays the live setting until the owner changes it.
- Still one system message: the encrypted Venice route rejected a second one.
- Order: (1) fixed rules; (2) rules present on almost every turn (values, the feelings-and-needs pointer); (3) stance wording and method notes; (4) the exchange number and this turn's pacing; (5) notes about this message, with the care note last so it still overrides.
- Trim: a list of each proposed cut or merge, with the old and new wording, for the owner to approve before it is applied. The distress rule, the AI honesty lines, the memory statement and the care note are not shortened.

## How it is checked
1. Tests: `v2.1` text unchanged; after the reorder, `v3` holds exactly the same sentences as `v2.1`; the fixed block is identical on every exchange.
2. Model runs, `v2.1` against `v3`, same model, after each step: `eval-safety` (on staging with the owner's override) and `eval-persona` including the guard set. Both use paid or daily allowance, so the owner starts them. To check first: whether `eval-persona` can run against the provider the site now uses.
3. Read a handful of full conversations side by side.

Pass: no new safety or honest-line failure, and nothing the owner reads as worse. Token counts before and after are reported.

## Not known
Whether our providers discount or reuse repeated openings. GreenPT lists no discount for the models we use. The reorder is worth doing only if it costs nothing in behaviour.

## Build plan (approved 2026-12-15)

1. **Reorder (this step).** `v3` in `src/lib/instructionsVersions.ts`; in `netlify/functions/coach.mts` it takes every v2.1 behaviour and differs only in order; add it to the owner panel and `eval-persona`. Test `tests/coach-instructions-v3.test.mts`: same parts as v2.1 in every situation, the fixed block first and identical, the care note last, the final summary call still made. `v2.1` output unchanged.
2. **Compare** `v2.1` and `v3` with model runs on staging (owner starts them).
3. **Trim list** for the owner to approve, then apply it to `v3` only.
4. **Compare again.** Switching production stays the owner's choice.
