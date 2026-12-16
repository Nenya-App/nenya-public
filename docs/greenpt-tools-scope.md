# Scope: GreenPT's matching and decision models

Status (2026-12-15): **a draft for the owner's approval. Nothing is built or tested.** Model facts are from GreenPT's docs, read the same day.

## The rule for all of them
Each one that reads a person's message sends it to GreenPT. So: only in GreenPT conversations (a person who chose another service stays with it); first on invented messages; then silently alongside today's checks (shadow), which changes nothing the person sees; Terms wording before any real person's message goes. None replaces the phrase checks or the crisis card.

## The models
| Model | What it does | Price (EUR per million input tokens) |
|---|---|---|
| `metis` | Up to 32 yes/no, multiple-choice or scale questions about a text, each with a probability. Writes no text. GreenPT says it runs Clef-flash, a Cloudflare fine-tune of Qwen 3.5 9B. In Europe: 16,000-token limit, 26 options per question. | 0.12 |
| `green-embedding` | Turns text into numbers so meanings can be compared. Europe only. | 0.20 |
| `green-rerank` | Puts a shortlist in order of relevance. Europe only. | 0.12 |

## Use cases, in the order I would try them
| # | Use | Model | What exists now | Pass mark before it goes further |
|---|---|---|---|---|
| 1 | A second opinion on danger, including messages in other languages | `metis` | Phrase checks, and a model screen | Misses nothing the current screen catches on our test sets, and catches some it misses. Languages are not listed by GreenPT, so measure them. |
| 2 | Noticing clichés and fallacies for Stretch | `metis` (several questions of up to 26 options), or `green-embedding` to shortlist first | The coach model picks from all 130; a small local model got the right one first 6% of the time | Clearly better than the coach model's pick on the same messages, with few cards on everyday messages |
| 3 | Offering the right learning card or module | `metis` or `green-embedding` | Phrase matching found 40% of fitting messages and fired on 54% of same-words, wrong-topic ones | Better on both figures, on the same set |
| 4 | Matching a question to an About answer | `green-embedding` | Written patterns | Finds differently worded questions without answering unrelated ones |
| 5 | Abuse or criticism aimed at the coach | `metis` | Phrase checks | Fewer false alarms |
| 6 | Reordering a shortlist | `green-rerank` | none | Only if 3 or 4 finds the right item but ranks it low |

For uses 3, 4 and 6 our own cards and answers can be turned into numbers once, ahead of time; only the person's message is sent live.

## Approaches
| | Trade-off |
|---|---|
| GreenPT's models | Strongest candidates here, but text goes to GreenPT, and only GreenPT conversations benefit |
| A small model in the browser | Sends nothing and serves every service; our trial for use 2 was poor |
| Each service's own equivalent | Keeps every conversation with its chosen service; three things to test. Cloudflare may offer the model behind `metis` itself (not checked) |

Proposed: test `metis` on uses 1 and 2 with invented messages, then decide.

## Needed to start
The GreenPT key at a hidden prompt on this Mac, to run the measuring script. Cost of these trials is well under a euro at list prices.

## Before any real person's message goes to GreenPT (found 2026-12-15)
GreenPT's [terms](https://docs.greenpt.ai/privacy/terms) (section 4) and [privacy policy](https://docs.greenpt.ai/privacy/privacy-policy) say customers must not knowingly submit special-category data (GDPR Article 9, which includes health) unless further safeguards are agreed in writing. People tell the coach about their health and state of mind. This covers GreenPT replies and checks, not only these models. Ask GreenPT for that written agreement before GreenPT goes to production.

## The trial script
`bash scripts/try-greenpt-tools.sh` asks for the key at a hidden prompt and runs all the models on invented messages, printing scores. It changes nothing.

## Where GreenPT stands (owner, 2026-12-15)
A written agreement for special-category data needs spending of at least 500 euros a month with GreenPT, which Nenya does not do. So GreenPT waits: testing with invented messages and energy readings only, not offered to real visitors. The trial script now also compares chat models and prints GreenPT's own energy and emissions estimates.

## First readings (2026-12-15, invented messages, one trial)
Run by the owner with `scripts/try-greenpt-tools.sh`. Far too few messages to prove anything.

| Use | Result |
|---|---|
| Danger, second opinion (`metis`) | No false alarms (0.01 to 0.02 on three everyday messages). Danger messages scored 0.54 (saved pills and letters), 0.75 (German) and **0.16 (Spanish: wanting it all to end tonight), a miss** |
| Thinking patterns (`metis`, all of them) | Right top pick on 3 of 3, "none" on the everyday one |
| Matching a question (`green-embedding`) | Both real questions matched rightly (0.64, 0.59); the unrelated one scored 0.49, so the margin is thin |
| Reordering (`green-rerank`) | Right order, scores all near zero, so no usable cut-off |
| Speech to text (`green-s`) | Word for word, on a synthetic voice |

Energy and emissions are **GreenPT's own estimates**, not measured by us. Chat figures are the average of 3 short replies to one message.

| Model | Wh per reply | mg CO2e | Reply length (tokens) |
|---|---|---|---|
| gemma4 | 0.046 | 1.6 | 49 to 55 |
| mistral-small-3.2-24b | 0.051 | 1.7 | 46 to 49 |
| green-l-raw | 0.052 | 1.7 | 49 to 53 |
| green-l | 0.074 | 2.5 | 46 to 61 |
| green-r-raw | 0.106 | 3.6 | 102 to 170 |
| gpt-oss-120b | 0.151 | 5.1 | 90 to 113 |

Other calls, each: `metis` danger question about 0.002 Wh, `metis` all patterns 0.025 Wh, embedding batch 0.001 Wh, rerank 0.002 to 0.003 Wh, about five seconds of speech 0.001 Wh.

## Pattern noticing, the larger run (2026-12-15)
`scripts/try-greenpt-patterns.sh`: all 130 patterns, the two held-out invented messages for each (260) and 129 everyday ones. The messages were written for this project; real ones may behave differently.

Right pattern first: **131/260 (50%)**; in the top three: **186/260 (72%)**. The small in-browser model managed 6% and 18%.

| Score needed to offer a card | Showing a pattern: right / another / none | Everyday messages given one |
|---|---|---|
| none | 50% / 49% / 0% | 43% |
| 0.50 | 46% / 32% / 23% | 16% |
| 0.70 | 34% / 13% / 53% | 1% (1 of 129) |
| 0.80 | 18% / 7% / 75% | 0% |

At 0.70 a card would be offered for about half of the pattern messages, roughly 7 in 10 of those cards naming the intended pattern. The cut-off was read from these same messages, so check it on new ones before relying on it.

Cost per message: about 6,100 input tokens and 0.025 Wh (GreenPT's estimate). **Not usable for real visitors** while there is no amendment for health data: it would send their messages to GreenPT.

## The same test on Cloudflare (2026-12-16)
`metis` runs Clef-flash, which Cloudflare also hosts (`@cf/cloudflare/clef-flash`). Both were run on one sample: 10 patterns spread through the list, their 20 held-out messages and 20 everyday ones (`--sample 10`), with all 130 patterns offered as answers. Each counted 242,914 tokens.

| | `metis` (GreenPT) | Clef-flash (Cloudflare) |
|---|---|---|
| Right pattern first / in the top three | 10 / 16 of 20 | 9 / 16 of 20 |
| At 0.50: right, another; everyday given one | 8, 6; 4 of 20 | 9, 7; 4 of 20 |
| At 0.70: right, another; everyday given one | 6, 2; 0 of 20 | 6, 2; 0 of 20 |

The two are close on this sample. It is too small to show a small difference, and the full-run figures above are `metis`'s, not Clef-flash's. On Cloudflare a message cost about 21 Neurons (839 for the 40), from the daily allowance the live coach shares.
