# Scope: opening the coach outside the United States

**Draft, 2026-12-15. Nothing has changed on the site.** This is a reading of public pages, not legal advice, and no lawyer has reviewed it.

## Where things stand
The coach is closed outside the US and its territories because Venice's terms say its service is meant for people there ([`src/lib/coachRegion.ts`](../src/lib/coachRegion.ts)). We found no such limit in the Cloudflare or GreenPT pages we read. Outside the US the coach would run on Cloudflare only, with Venice staying US-only.

People may mention their health, including their state of mind. Most of what follows comes from that.

## Cloudflare
Its [AI Acceptable Use Policy](https://www.cloudflare.com/service-specific-terms-other-terms/) has no ban on health or wellbeing uses. It requires a lawful basis and notices for what people type, and telling people they are talking to AI. A use that supports consequential decisions about people, healthcare included, needs a risk assessment and human oversight; a practice coach that decides nothing is probably outside that, which is our judgement. It may apply geographic limits, and a model maker's own territorial limits carry through. Check the model's licence.

## European Union (and, with the same structure, the UK)
| Duty | What it would mean for us |
|---|---|
| [GDPR Art. 3(2)](https://gdpr-info.eu/art-3-gdpr/) | A free service offered to people there is covered |
| [Art. 9](https://gdpr-info.eu/art-9-gdpr/): health data | Explicit consent, asked for on its own before the first message |
| [Art. 27](https://gdpr-info.eu/art-27-gdpr/): representative | A named representative in the EU, and [one in the UK](https://www.legislation.gov.uk/eur/2016/679/article/27). The exemption needs processing to be occasional, not large-scale sensitive data, and low-risk, all three. A paid service; price not researched |
| [Art. 30](https://gdpr-info.eu/art-30-gdpr/): records | A written record of what is processed and why |
| [Art. 35](https://gdpr-info.eu/art-35-gdpr/): impact assessment | Required for large-scale sensitive data; sensible to write anyway |
| [AI Act Art. 50](https://artificialintelligenceact.eu/article/50/) | People are told at the start that it is AI. In force since 2 August 2026 |
| UK fee | Organisations using personal data [pay the ICO](https://ico.org.uk/for-organisations/data-protection-fee/) unless exempt. Whether that reaches us is not checked |

## Other places
| Place | What we know |
|---|---|
| Canada | [PIPEDA](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/pipeda_brief/) generally does not apply to non-profits outside commercial activity. Whether it reaches a US site is not stated. A paid feature could change this. Quebec's law: not read |
| New Zealand | Health information is [treated as highly sensitive](https://www.privacy.org.nz/responsibilities/working-with-sensitive-information/) and needs extra care. Whether the law reaches a site abroad: not checked |
| Australia | Not read (the regulator's page refused the fetch). Health services may be excluded from the small-business exemption; check before opening |
| Switzerland | Not read |
| Everywhere else | Not looked at. Sanctioned countries stay closed |

## Choices
| | What it takes |
|---|---|
| A. A short list first: Canada (without Quebec) and New Zealand | Updated Terms, a consent box, local crisis lines checked, the two open points above answered |
| B. Add the EU and UK | A, plus two representatives, the records and the impact assessment |
| C. Everywhere but Europe | Quickest to build, but opens to many places nobody has looked at |

**Proposed: A, then B.** The earlier question's "all but EU/UK/CH" option (C) was suggested before this reading; A is narrower and is now what we would suggest.

## Also needed in any of them
- Terms and About wording that says where the coach is open (now "only the United States" in several places).
- The crisis card checked for each country opened.
- Cloudflare-only routing outside the US, enforced by the server.
- Questions for a lawyer or clinic: whether the representative exemption could apply, and whether this wording of consent is enough.
