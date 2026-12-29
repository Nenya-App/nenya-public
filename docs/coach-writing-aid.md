# Writing aid beside the coach

Status (2026-12-24): dev and staging only. Off unless the build sets `VITE_WRITING_AID`.

| Setting | What the person sees | Uses a model | Counts as an exchange |
|---|---|---|---|
| unset (default) | The word lists, as before | No | n/a |
| `a` | The guided sentence builder (`src/coach/SentenceBuilder.tsx`) in place of the word lists: blanks for what happened, how it felt, what is needed and what is asked, making one sentence they can edit in the message box | No. It sends nothing | No. Using a sentence only edits the message box |
| `b` (and `COACH_WRITING_AID=b` on the server) | A "Draft one sentence for me" button beside Send. One press sends what they typed to the model once; the answer is one sentence put in the message box to change or throw away | Yes, once per press | Yes |

The two never show together. Stretch still shows the builder on its own, as before. Test: `tests/writing-aid.test.mts`.

## How version B works

- It goes through the coach's own route (`netlify/functions/coach.mts`, request field `aid: 'draft'`), so the region, humanity check, limits, scrubbing of identifiers and the signed ticket all apply as for a message.
- A stop-level message ends the conversation exactly as it does for a message. For any softer flag, a distress sign, a flagged shared report or hostility, no draft is made: the page shows the notice (where there is one), no model is called and no exchange is used.
- The model is given its own short instruction (one sentence, first person, only what the person wrote, at most 40 words), not the coach's instructions. The answer is cut to one line of at most 300 characters.
- The draft is kept in the conversation as a draft, labelled as written by an AI, and counts as one of the five exchanges. It is never sent as a message by itself.
- Not available in the encrypted ("sealed") mode.
- Tests: `tests/writing-aid.test.mts`, with the model stubbed. No model has been called for this feature.
