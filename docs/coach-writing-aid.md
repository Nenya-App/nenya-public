# Writing aid beside the coach

Status (2026-12-24): dev and staging only. Off unless the build sets `VITE_WRITING_AID`.

| Setting | What the person sees | Uses a model | Counts as an exchange |
|---|---|---|---|
| unset (default) | The word lists, as before | No | n/a |
| `a` | The guided sentence builder (`src/coach/SentenceBuilder.tsx`) in place of the word lists: blanks for what happened, how it felt, what is needed and what is asked, making one sentence they can edit in the message box | No. It sends nothing | No. Using a sentence only edits the message box |
| `b` | (added in the next change) one drafted sentence | Yes, once per press | Yes |

The two never show together. Stretch still shows the builder on its own, as before. Test: `tests/writing-aid.test.mts`.
