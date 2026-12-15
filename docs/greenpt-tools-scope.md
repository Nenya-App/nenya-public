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
