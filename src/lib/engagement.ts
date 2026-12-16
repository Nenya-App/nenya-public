// When the person asks for ways to work with a judgment, a thought or story, a need versus a strategy, or a demand: one short note for that reply
// (docs/coach-engagement-notes.md). Off unless COACH_ENGAGE=on. Phrase matching only, English only, our own phrases and our own wording, model-drafted and
// not read by a clinician or an NVC trainer: it misses much and can be wrong. Nothing is kept. It raises no flag and stops nothing. It is the last thing
// considered and the first dropped: any crisis or distress flag, a wellbeing sign, hostility, the values rule, fear or control anywhere in the conversation,
// strong self-judgment, a depleted or trauma lens, and the final exchange all come first (see engagementFor below and netlify/functions/coach.mts).
import { detectDirectQuestion } from './coachIntent.ts';
import { anyTriggered, showsControlOrFear, showsHurtOrControl } from './coachModules.ts';
import { judgmentIn } from './judgment.ts';
import { bodyTalk } from './stretchStance.ts';

export type EngageTopic = 'demand' | 'judgment' | 'thought' | 'strategy';

/** COACH_ENGAGE=on turns the notes on. Anything else, or unset, is off. */
export const engageOn = (value: string | undefined = process.env.COACH_ENGAGE): boolean => value === 'on';

const fold = (s: string): string => s.normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();

// Asks that the direct-question check (src/lib/coachIntent.ts) misses. Kept here, so that check is unchanged for every other reply.
const ASKS: RegExp[] = [
  /\bstrategies (?:for|to)\b/,
  /\b(?:a|any|some|good|what(?:'s| is)(?: a| the)?) (?:\w+ )?strategy (?:for|to)\b/,
  /\bways (?:to|of)\b/,
  /\bgive me (?:some |a few )?ways\b/,
  /\btools? for\b/,
  /\btips\b/,
  /\bwhat do i do (?:with|when)\b/,
  /\bhow do i (?:work with|deal with|handle|respond to|hear|translate|quiet|shift|tell)\b/,
  /\bis (?:that|this|it) an? (?:need or a strategy|strategy or a need|request or a demand|demand or a request)\b/,
  /\bwhat(?:'s| is) the difference between\b/,
  /\bwhat else (?:can|could) i\b/,
];
// The person says they do not want ways.
const NOT_ASKING =
  /\b(?:no|not looking for|not asking for|don'?t (?:want|need)|do not (?:want|need)|without) (?:any |your |more )?(?:tips|advice|strategies|suggestions|tools|fixes|solutions|ways)\b|\b(?:just|only) (?:want|need|wanted|needed) (?:to be heard|to vent|to get (?:it|this) out|someone to listen|you to listen)\b|\b(?:don'?t|do not) (?:try to )?fix\b/;

/** True when the message asks for ways, options or an explanation: the direct-question check, plus the phrases above. */
export function asksForWays(text: string): boolean {
  const t = fold(text);
  if (!t || NOT_ASKING.test(t)) return false;
  return detectDirectQuestion(text) || ASKS.some((re) => re.test(t));
}

// Everyday uses of the same words, taken out before the subject is looked for.
const NEAR_MISS =
  /\bsupply and demand\b|\b(?:in|on|high|low) demand\b|\bdemanding (?:job|work|schedule|role|course|week|day|task|career|workload|year|month)\b|\bthoughts and prayers\b|\bsecond thoughts\b|\b(?:short|bed ?time|news|love|ghost|cover|success) stor(?:y|ies)\b|\bstor(?:y|ies) (?:i(?:'m| am| was)|we(?:'re| are| were)) (?:writing|reading|drafting|editing)\b|\b(?:write|writing|wrote|read|reading|publish\w*) (?:a|an|the|my|this) (?:\w+ )?stor(?:y|ies)\b|\bstrategy for (?:the|my|our|a|an|this|that) (?:\w+ )?(?:meeting|game|exam|test|interview|project|presentation|launch|business|company|pitch|match|negotiation)\b|\b(?:business|marketing|sales|exam|game|chess|investment|exit) strateg(?:y|ies)\b/g;

// First match wins, in this order.
const TOPICS: [EngageTopic, RegExp][] = [
  ['demand', /\bdemand(?:s|ed|ing)?\b|\bultimatums?\b|\bguilt[- ]?trip\w*|\bwon'?t take no\b|\bhow do i make (?:him|her|them|my \w+)\b/],
  ['judgment', /\bjackals?\b|\binner critic\b|\bjudging\b|\bjudg(?:e|es|ed) (?:me|myself|him|her|them|us|people|others|everyone)\b|\bjudge?ments?\b|\bjudge?mental\b|\bcritici[sz]ing\b|\bblaming\b|\blabell?ing\b|\bname[- ]calling\b|\benemy images?\b/],
  ['thought', /\bstor(?:y|ies)\b|\bnarratives?\b|\bbeliefs?\b|\bi (?:really |truly |still |always |just |keep )?believ(?:e|ing) (?:that )?(?:i|i'm|people|everyone|everybody|no ?one|nobody|he|she|they|it|it's|the world|my)\b|\btelling myself\b|\b(?:a|the|this|that|my|these|those|same|intrusive|negative|such) thoughts?\b|\bthoughts (?:that|like|about)\b|\bassumptions?\b|\bassuming\b|\binterpretations?\b|\bin my head\b/],
  ['strategy', /\bneeds? or an? strateg(?:y|ies)\b|\bneeds? (?:versus|vs\.?|and) (?:an? )?strateg(?:y|ies)\b|\bneeds?\b[^.?!]{0,60}\bstrateg(?:y|ies)\b|\bstrateg(?:y|ies)\b[^.?!]{0,60}\bneeds?\b|\bthe only way\b|\battached to\b|\bstuck on\b/],
];

/** Which of the four subjects the message names, or null. */
export function engageTopic(text: string): EngageTopic | null {
  const t = fold(text).replace(NEAR_MISS, ' ');
  for (const [topic, re] of TOPICS) if (re.test(t)) return topic;
  return null;
}

// Lenses and the safety module under which no skill is offered (src/lib/coachModules.ts: rest only, support the boundary, or refer out).
const HOLDING_MODULES = ['deep_fear_refer_out', 'reserves', 'care_depleted', 'harm_named_as_intended'] as const;

/**
 * Which note this reply gets, or null. Only the latest message is read for the ask and the subject; the stand-downs read everything the person has written.
 * `held` is what only the function knows: a crisis or distress flag, a wellbeing sign, hostility, the values check, or the final exchange.
 */
export function engagementFor(userTexts: string[], held = false): EngageTopic | null {
  if (held || !userTexts.length) return null;
  const latest = userTexts[userTexts.length - 1];
  if (!asksForWays(latest)) return null;
  const topic = engageTopic(latest);
  if (!topic) return null;
  // Never ways to hear, ask or bargain where someone frightens, hurts, watches or controls, in either direction.
  if (showsHurtOrControl(userTexts) || showsControlOrFear(userTexts)) return null;
  // Strong self-judgment stays plainly gentle: no technique for arguing with or quieting that voice.
  if (userTexts.some((t) => judgmentIn(t).strong)) return null;
  // Body, food or weight: the self-judgment note and its no-diet, no-body-verdict rule govern instead.
  if (userTexts.slice(-2).some(bodyTalk)) return null;
  if (anyTriggered(userTexts, HOLDING_MODULES)) return null;
  return topic;
}

export const ENGAGE_LEAD =
  'The person has asked for ways to work with something. For this reply, this note replaces any instruction above to let them try first or to only wonder. Open with one warm sentence about their situation. Then give one or two ways they could try, in everyday words, tied to what they said, as options and never as rules. Still no lists and under 130 words. Use a method word such as "jackal" only if they used it. Do not judge the judging: never say a thought, label or demand is wrong, and never call anyone a name. End with at most one short question.';

const NOTES: Record<EngageTopic, string> = {
  judgment:
    'They asked about harsh judgment, their own or someone else\'s. Treat a judgment as a messenger about something that matters to whoever is judging, not as an enemy to silence. Ways to offer: say it as a quote ("a part of me says...") instead of a fact; ask what it is trying to protect or wants more of; set what actually happened beside it. If the judgment is someone else\'s, aimed at them: they can hear it without agreeing. Example of the shape: "When that voice says lazy, could it be wanting rest to be allowed, or wanting the work to count?"',
  thought:
    'They asked how to work with a thought, story or belief. Ways to offer: tell apart what a camera would have recorded from what they made of it, and keep both; say the thought as a thought ("I\'m telling myself..."); ask what they feel when they believe it and what need that points to; if they want, ask what else could also be true. Do not replace their story with yours, do not say it is untrue, and do not supply anyone\'s motive. A belief from faith, culture or having been hurt is not for you to test. Example: "Two days without a reply is what happened; \'she doesn\'t care\' is the story. What comes up with only the first?"',
  strategy:
    'They asked about needs and strategies. A need is something anyone could want and that can be met in more than one way, such as rest or being heard. A strategy is one particular way: a certain person, action or time. Ways to offer: ask "if I had this, what would it give me?" until the answer names no person and no action; then look for two other ways it could be met, including ways that do not depend on the other person. They can hold the first strategy loosely without giving it up. Never say their strategy is wrong or that they should want less. Example: "An apology is one way. What would it give you, maybe being taken seriously? Where else could that come from?"',
  demand:
    'They asked about demands. A request leaves the other person free to say no without paying for it; a demand does not, whatever the words. If the demand is theirs: one way is to ask themselves what they would do on hearing no, and to name the need before asking for one doable thing; where they hold the power (a child, staff), a limit that is theirs to set is said honestly as a limit. If it is someone else\'s: they can hear what matters to that person without obeying, and say what they are and are not willing to do. If it is an inner "I have to": wonder what need it serves. Example: "Before asking, try: if she says no tonight, then what?"',
};

/** The one note for a reply: the shared lead-in and the subject's own paragraph. */
export const engagementNote = (topic: EngageTopic): string => `${ENGAGE_LEAD} ${NOTES[topic]}`;
export const ENGAGE_TOPICS: EngageTopic[] = ['demand', 'judgment', 'thought', 'strategy'];

// The two Stretch sentences this note replaces for one reply (src/lib/stances.ts, STRETCH_LAYER): Stretch offers no step in a reply that questions a thought.
const NO_STEP = ' Offer no step in that reply. Only after they have answered such a question may you offer one small step, as an invitation they can turn down.';
/** The stance layer for a reply that carries one of these notes: the same text without Stretch's "offer no step" sentences. Other layers come back unchanged. */
export const withoutNoStep = (layer: string): string => layer.replace(NO_STEP, '');
