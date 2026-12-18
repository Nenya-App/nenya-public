# The three coach services side by side

A working comparison for the owner (2026-12-15), not wording for the site. Sources: the Terms and choice screen text, the code, and the providers' pages read this week. "Says" means the company's claim, which we cannot check unless noted.

## Privacy and trust
| | Venice AI | Cloudflare Workers AI | GreenPT |
|---|---|---|---|
| Who and where | Venice AI | Cloudflare | GreenPT, Netherlands; we use its European address |
| Can the service read your message? | Relays encrypted data to a secure environment; we check its proof (one part failing is logged, not stopped) | Yes | Yes |
| Training | Terms say no | Says no | Says no |
| Keeping | See its privacy policy | Says text is not kept after the request, unless law requires | Says memory only; records without text for 90 days; backup period not given |
| Sealed ("Private" chat) mode | Yes, the only one | No | No |

Before any of them, our server replaces identifiers and checks for crisis, the same for all three.

## The coach itself
| | Venice AI | Cloudflare Workers AI | GreenPT |
|---|---|---|---|
| Model | Gemma 4 26B, "Uncensored" | Gemma 4 26B | `green-l-raw`; listed as based on Mistral Small 3.2 24B |
| Built-in refusals | Few | The model's own | The model's own |
| How well tried | Production default for a month | Compared in our November trial; production default | **Not tried yet**; GreenPT lists it as not recommended |

## Audio
| | Venice AI | Cloudflare Workers AI | GreenPT |
|---|---|---|---|
| Device voice and dictation (free) | Yes | Yes | Yes |
| AI voice | Built (Kokoro) | Built (Aura-1; Aura-2 proposed) | No voice model found |
| Speech-to-text by the service | Not designed; not checked | Not designed; not checked | Designed, not built |

## Cost and limits
| | Venice AI | Cloudflare Workers AI | GreenPT |
|---|---|---|---|
| How it is paid | Per use, from the key's credit | Free daily allowance, shared with the nightly test | Per use, from credits |
| List price | Not checked | About 25 Neurons a turn of 10,000 free a day | €0.25 in, €0.80 out per million tokens for `green-l` (check `-raw`) |
| Daily limit | Its own | Its own | Its own |

## What only each one offers
- **Venice:** the encrypted mode and sealed chat.
- **Cloudflare:** no per-use bill within the free allowance, and the longest testing here.
- **GreenPT:** a European company and European processing, a different model family, speech-to-text (planned) and the decision model (to be tested).

## Gaps to close before showing people a comparison
Try `green-l-raw` with the same test messages as the others; check Venice's and Cloudflare's speech-to-text and prices; confirm GreenPT's claim about where it processes.
