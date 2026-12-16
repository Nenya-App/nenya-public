# Stretch: the two sides in the sentence builder

**Approved by the owner 2026-12-16 and built on dev.** It replaces the "guess what they might have been feeling and needing" button of 2026-12-15, its server-side hold-back and the `COACH_THEIR_SIDE` switch.

## Why
The owner, 2026-12-16: offering the other person's side without the person's own can be invalidating, since for many people taking another's view is easier than holding their own. And: "There's nothing inherently wrong with someone who is actively experiencing harm wanting to try to understand the other person's perspective - the issue is when it is pushed at them." "The other elements should inform the coach's responses and if any other cards are presented."

## What the person sees
In the sentence builder: **Whose side are you putting into words?** *Mine* (selected) or *Theirs, as a guess*.
- Mine: the four blanks as before.
- Theirs: "They might have felt…", "Because they might need…", and the line "You don't have to guess at this. If someone is hurting or frightening you, your side is enough."

Nothing is offered or pushed, nothing is detected to show or hide it, no model is used, and nothing is sent until the person sends their message.

## What signs of control or fear change
Read from what the person has written in the conversation (`showsControlOrFear`):
- Stretch is set aside and no thought is challenged.
- No Stretch pattern card and no card about judging is offered.
- The approach notes and word help stand down, as before.

## Limits
The signs are English phrase matching. On 49 invented messages describing control, threats, fear or harm it caught 8, and it also matched 6 of 28 ordinary ones. So the coach will often not adapt where it should, and will sometimes set Stretch aside where it need not. Anyone in Stretch can choose "Theirs". No clinician has reviewed this.

## Release
Stretch is switched on in production, so this goes live when it reaches main. Until the owner says so it stays on dev and staging.

## Could a model notice more? (measured 2026-12-16, nothing built)
The same 49 invented messages that should be held and 28 ordinary ones, one yes/no question written before any run, on Cloudflare Workers AI (`scripts/try-clef-harm.sh`):

| Who is checking | Held, of 49 | Held, of 28 ordinary |
|---|---|---|
| Phrase lists | 8 | 6 |
| Clef-flash (9B), score 0.50 | 24 | 1 |
| Clef-omni (30B, part runs per request), 0.50 | 22 | 2 |
| Clef (27B), 0.50 | 38 | 1 |
| Clef (27B), 0.30 | 43 | 2 |

The phrase lists caught nothing that Clef missed. Qwen3 30B is retired on Workers AI and was not run. The messages were drafted by a model, partly to avoid obvious words, and the cut-offs are read from these same messages, so check new ones before relying on any of this. Clef cost about 4.4 Neurons a message. Energy was not measured.
