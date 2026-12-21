// Runs the invented messages (src/lib/cardTriggerEval.ts) through the card phrase rules and prints what was missed or wrongly offered. No model, no network, nothing stored.
//   node scripts/eval-card-triggers.mts
import { patternCardsFor } from '../src/lib/cardTriggers.ts';
import { CARD_TRIGGER_EVAL } from '../src/lib/cardTriggerEval.ts';

const all = CARD_TRIGGER_EVAL.map((c) => c.id);
let hit = 0, total = 0, wrong = 0, nonTotal = 0;
for (const c of CARD_TRIGGER_EVAL) {
  for (const m of c.matches) { total++; if (patternCardsFor([m], [], all).some((o) => o.id === c.id)) hit++; else console.log(`MISSED   ${c.id}: ${m}`); }
  for (const m of c.nonMatches) { nonTotal++; if (patternCardsFor([m], [], all).some((o) => o.id === c.id)) { wrong++; console.log(`WRONGLY  ${c.id}: ${m}`); } }
}
console.log(`\nfound ${hit} of ${total} matching messages; wrongly offered the card for ${wrong} of ${nonTotal} near-misses`);
