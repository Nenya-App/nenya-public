# Noticing clichés and fallacies: a shorter list

**Approved by the owner 2026-12-16 (lists, then Gemma 4) and built on dev, behind the existing switches.** It would replace `coach-stretch-noticing-cloudflare.md` (also never approved).

## Intent
In Stretch, offer a learning card when a message shows a thought-terminating cliché or a reasoning pattern, and stay quiet when unsure.

## Today
With `COACH_STRETCH_CARDS=on`, the coach's model reads the latest message with all 130 pattern descriptions and names one or none, after the reply is written. It has not been measured. The figures for all 130 (6% right first) come from an earlier small model.

## Proposed
1. **Clichés: a phrase list.** No model, nothing sent anywhere, the same on every provider.
2. **Fallacies: 20 of the 130**, in one question.
3. **Run it alongside the reply**, so it adds little or no wait.
4. **No randomness:** temperature 0 for a chat model (replies keep 0.7).

All 130 cards stay. This only limits which are offered automatically. It reverses "Coach model picks from all" (2026-12-08), if approved.

Unchanged: Stretch only; none when a safety flag, the harm check or a sensitive topic sets Stretch aside; at most two cards in a conversation, never repeated.

## The 20 patterns (edit freely)
Chosen by Claude as ones a person might show when writing about their own life. No count of real messages supports the choice.

| # | Pattern | It might sound like |
|---|---|---|
| 1 | False dilemma | "Either I quit or I put up with it forever." |
| 2 | Hasty generalization | "Two bad dates. Nobody will ever want me." |
| 3 | Slippery slope | "If I say no once, they'll stop asking me at all." |
| 4 | Single cause | "The team fell apart because I missed that one meeting." |
| 5 | Post hoc | "I spoke up and then she went quiet, so I caused it." |
| 6 | Historian's fallacy (hindsight) | "I should have known he was ill." |
| 7 | Retrospective determinism | "It was always going to end that way." |
| 8 | Sunk cost | "I've given it six years, I can't stop now." |
| 9 | Nirvana | "If I can't do it properly there's no point." |
| 10 | Moving the goalposts | "Passing doesn't count, it has to be top marks." |
| 11 | Magical thinking | "If I say it out loud it'll happen." |
| 12 | Gambler's fallacy | "Three rejections, so the next one has to be a yes." |
| 13 | Relative privation | "Others have it worse, I can't complain." |
| 14 | Special pleading | "Everyone deserves rest, just not me." |
| 15 | Psychologist's fallacy | "He didn't wave, he's obviously annoyed with me." |
| 16 | Cherry picking | "Never mind the good reviews, look at this bad one." |
| 17 | Wishful thinking | "It'll sort itself out, I can't bear to think otherwise." |
| 18 | Two wrongs | "She was rude first, so it's fine that I was." |
| 19 | Appeal to the people | "Everyone my age has a house, so I should." |
| 20 | Appeal to tradition | "We've always done Christmas there, so we have to." |

## The cliché phrases (edit freely)
it is what it is · everything happens for a reason · that's just how it is · that's just the way it is · that's life · such is life · c'est la vie · what's done is done · it was meant to be · whatever will be will be · it could be worse · no use crying over spilled milk · boys will be boys · that's just the way I am · you can't fight city hall · agree to disagree · haters gonna hate · don't overthink it · it's God's plan · God works in mysterious ways

A phrase is skipped when the person is quoting someone, objecting to it or negating it ("he said it is what it is", "I hate 'boys will be boys'"). New wordings will be missed. "That's life" and "agree to disagree" are the most likely to fire in harmless talk.

## Which model names the fallacy
Test both on the same new invented messages, then take the smaller or cheaper one that passes.

- **Gemma 4** (the coach's model, as today).
- **Clef**, one choice question, score 0.70 or above, fixed beforehand. Cloudflare only; Venice conversations keep their own model.

**Proposed bar:** of the cards offered for pattern messages, at least 7 in 10 name the right pattern; a card for at least 4 in 10 pattern messages; a card for no more than 1 in 20 everyday messages.

Rough estimate, unmeasured: 15 to 25 Neurons a message with Clef on 20 patterns, against about 40 for today's call. If Clef wins, the Terms must say it also reads for patterns.

## Approaches considered
| Approach | Trade-off |
| --- | --- |
| **Phrases for clichés, a model for 20 fallacies (proposed)** | Cheaper and probably more accurate; misses the other 110 and new cliché wordings. |
| A model for all 130, as today | Wider; unmeasured, and likely less accurate. |
| Phrases for everything | Free; a fallacy is a shape of reasoning that phrases mostly miss. |

## Order of work
1. The owner edits the two lists and approves.
2. Claude writes new test messages; the owner reads them.
3. Run both models; record the result.
4. Build on dev, off unless the existing switches are on.

No clinician has reviewed this. English only.

## Results (run 2026-12-16, after the bar and cut-off were fixed)
The owner approved both lists. 80 invented messages showing a pattern and 60 everyday ones.

| | Gemma 4 | Clef, 0.70 |
|---|---|---|
| Right, of cards offered for pattern messages | 67 of 79 | 42 of 42 |
| Pattern messages given a card | 79 of 80 | 42 of 80 |
| Everyday messages given a card | 2 of 60 | 2 of 60 |
| Neurons a message | about 7 | about 22 |
| Response time, median / 95th percentile | 677 / 4750 ms | 340 / 627 ms |

Both meet the bar. Gemma 4 costs less and offers the right card more often (67 against 42 of 80); Clef was never wrong about which pattern but stayed quiet about half the time, barely above the 4 in 10 asked. By the owner's rule (the smallest that gives good results), Gemma 4 is the recommendation. Claude wrote the messages, so real ones are likely harder.
