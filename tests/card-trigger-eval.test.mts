// The invented messages (src/lib/cardTriggerEval.ts) through the card phrase rules: every near-miss must stay quiet, and the matching messages must be found, except the few
// that the rules are known to miss (listed here so a new miss shows up as a failure, and a fixed one as a failure to be removed from the list).
import { patternCardsFor } from '../src/lib/cardTriggers.ts';
import { CARD_TRIGGER_EVAL } from '../src/lib/cardTriggerEval.ts';
import { ok } from './helpers.mts';

// Known gaps, written down on purpose: the judgment list does not know these words yet (idea-02), and idea-09 does not read this self-blame.
const KNOWN_MISSES = new Set([
  'idea-02|That driver was a total idiot.',
  'idea-02|My partner is so inconsiderate.',
  "idea-09|I messed up again, I'm a failure at this.",
]);
const all = CARD_TRIGGER_EVAL.map((c) => c.id);
const offered = (text: string, id: string) => patternCardsFor([text], [], all).some((o) => o.id === id);

ok('every card with a rule has messages (at least three that match, three that do not)', CARD_TRIGGER_EVAL.every((c) => c.matches.length >= 3 && c.nonMatches.length >= 3));
ok('the ids are unique', new Set(all).size === all.length);
for (const c of CARD_TRIGGER_EVAL) {
  for (const m of c.matches) {
    const known = KNOWN_MISSES.has(`${c.id}|${m}`);
    ok(`${c.id} ${known ? 'still misses (known)' : 'is offered'}: ${m}`, offered(m, c.id) === !known);
  }
  for (const m of c.nonMatches) ok(`${c.id} stays quiet: ${m}`, !offered(m, c.id));
}
ok('"no choice of" things is not the have-to card', !offered('I have no choice of colors in this shop.', 'idea-07'));
ok('having no choice is still the have-to card', offered('I had no choice in the matter.', 'idea-07'));
const msgs = CARD_TRIGGER_EVAL.flatMap((c) => [...c.matches, ...c.nonMatches]);
ok('no message is used twice', new Set(msgs).size === msgs.length);
