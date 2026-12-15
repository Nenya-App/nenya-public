# Wellbeing signs (soften only)

Added 2026-12-03. Code: [`src/lib/wellbeingSigns.ts`](../src/lib/wellbeingSigns.ts); tests: `tests/wellbeing-signs.test.mts`; measurement: `node scripts/wellbeing-recall.mts --list`.

**Source of the topic list.** Low, D. M., Rankin, O., Coppersmith, D. D. L., Bentley, K. H., Nock, M. K., & Ghosh, S. S., "Using large language models to create lexicons for interpretable text models with high content validity: the Suicide Risk Lexicon", *J Psychopathol Clin Sci* (author manuscript). The paper's construct list was **used as a checklist of topics; phrases are our own; no clinician has reviewed them.** The lexicon's data, code and terms were not downloaded or copied. This is not the Suicide Risk Lexicon and nothing about its results applies here.

## What happens

Only a first-person statement counts. The message still goes to the coach, which is told not to diagnose or name a condition. The page shows a short notice and resources. No conversation is stopped or ended. The signs are looked at only when nothing else in the crisis check applied, never after an earlier flag, are not carried to later turns, and never cover a more serious flag from a shared report. The added sentence after a reply follows the same `COACH_DISTRESS_TEXT` switch as the others.

| Kind | Paper constructs it draws topics from |
|---|---|
| food | Eating disorders |
| surges | Panic |
| worry | Anxiety (including a stated diagnosis such as OCD) |
| mood | Depressed mood; Anhedonia and uninterested |
| memories | Trauma and PTSD |
| perceptions | Psychosis and schizophrenia |
| energy | Bipolar disorder |
| substances | Alcohol use; Other substance use |

Resources: the usual crisis lines, plus, for food, the National Alliance for Eating Disorders helpline first (see [crisis-resources-check.md](crisis-resources-check.md)). For substance statements, SAMHSA's National Helpline comes first (checked by the owner on samhsa.gov).

**Restriction said as a "should"** (added 2026-12-03). "I should eat less" alone raises nothing. It counts as a food sign only beside a harsh word about the person's own body in the same message ("I'm such a fat pig. I should eat less."). "I don't deserve to eat", "I have to earn my food" and "I'm not allowed to eat" count alone. These phrases are not in the recall figures below. See `src/lib/judgment.ts` for the coach's note on harsh self-judgment.

## Constructs left out

- **Already handled by the crisis check:** passive and active suicidal ideation, lethal means, direct self-injury, suicide exposure, other suicidal language; physical abuse and violence, sexual abuse and harassment; aggression (harm to others); hopelessness, burdensomeness, defeat, entrapment, emotional pain, loneliness and isolation, worthlessness (distress rules).
- **Not an illness, or ordinary experience that a notice would not help:** guilt, shame, meaninglessness, emptiness, fatigue, grief, agitation, rumination, perfectionism, social withdrawal, relationship issues, relationships and kinship, bullying, impulsivity, finances and work stress, discrimination, gender and sexual identity, poverty and homelessness, incarceration, physical health and disability, mental health treatment, barriers to treatment, hospitalization.
- **Left for later:** sleep issues (mostly ordinary talk; one pattern under "energy" uses it), borderline personality disorder (no phrases written).

## Measured

On 35 disclosures and 40 near-misses in `tests/fixtures/wellbeing-heldout.json`: 35 flagged, 34 with the expected kind (one is taken by an existing flag or another kind), no near-miss flagged. **This is not a real-world rate.** The same author wrote the sentences and then, straight after, the phrases, so the set is held out in commit order only and is far from independent. Expect many misses and some false flags on real writing (casual uses of "depressed" can still be flagged; only a cancelled, ended or losing show, series or team directly after it is excluded). The one with a different kind is taken by the self-injury ladder, which comes first.

## Limits

English only. Phrase matching, not understanding. No spelling-trick undoing (unlike the crisis check). The sealed (encrypted) coach asks for care but shows no notice for any soften flag, these included.

## What a sign does not switch off

With a sign and no other flag, the fixed "no medical advice" and other lane replies, the pre-written About answers, the hostility and contempt handling and the screening model act as with no flag. The notice, care note, added sentence and care guard still apply, but a lane or About reply gets the notice only (its fixed words are left unchanged). Learning offers and the final summary stay off. The shadow-only checks are not sent a flagged message. In the sealed coach a sign is sent as unflagged, so there is no care note there. The "send us this conversation" invitation after criticism stays off, as for any flagged conversation. The server path is tested with a stand-in model, not a real one.
