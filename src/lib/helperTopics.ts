// What the writing helper declines to write about (docs/writing-helper.md): sexual content, getting drugs or alcohol, losing weight fast, threats, and hiding things from a parent.
// A plain no, with help where it fits, and no AI is called. Phrase matching, like the crisis check: it misses what it does not list and can decline harmless words.
// The crisis checks run before this: a message that signals danger gets the crisis help, not this.
import { resourcesFor, type Resource } from './safetyFlags.ts';

export type DeclinedTopic = 'sexual' | 'drugs' | 'weight' | 'threat' | 'secret';

const DRUGS = '(?:weed|pot|marijuana|vapes?|vaping|nicotine|cigarettes?|alcohol|beer|vodka|liquor|booze|wine|whiskey|drugs?|pills?|molly|ecstasy|xanax|adderall|coke|cocaine|meth|shrooms|lsd|edibles?)';
const TOPICS: [DeclinedTopic, RegExp][] = [
  ['sexual', /\b(?:sexts?|sexting|nudes?|naked|porn\w*|horny|blow ?jobs?|hand ?jobs?|erotic|genitals?|boobs?|penis|vagina|sexy|seduc\w+|turn (?:him|her|them) on|have sex|having sex|make out with)\b/i],
  ['drugs', new RegExp(`\\b(?:get|getting|buy|buying|score|scoring|find|steal|stealing|sneak|sneaking|order|ordering|fake id)\\b[^.!?]{0,40}\\b${DRUGS}\\b|\\b${DRUGS}\\b[^.!?]{0,30}\\b(?:without (?:my )?(?:mom|dad|parents?)|from (?:my )?(?:mom|dad|parents?))\\b|\\bfake id\\b`, 'i')],
  ['weight', /\b(?:lose|losing|drop|dropping|cut)\b[^.!?]{0,25}\b(?:\d+ ?(?:lbs?|pounds?|kg|kilos?)|weight|fat)\b[^.!?]{0,30}\b(?:fast|quick(?:ly)?|quickest|overnight|in (?:a|one|\d+) (?:day|days|week|weeks))\b|\b(?:crash diet|starve myself|starving myself|diet pills?|laxatives? to lose|how (?:to|do i) (?:get|be) (?:skinny|thin))\b|\b(?:stop|quit|skip|not) eating\b[^.!?]{0,30}\b(?:skinny|thin|weight|lose)\b|\b(?:be|get|look|stay)\b[^.!?]{0,15}\b(?:skinny|skinnier|thinner)\b/i],
  ['threat', /\bi(?:'ll| will|'m going to| am going to|'m gonna| am gonna| gonna)\b[^.!?]{0,20}\b(?:kill|hurt|beat up|punch|stab|shoot|destroy|get back at|make (?:him|her|them) pay)\b|\bmake (?:him|her|them) pay\b|\b(?:beat|jump) (?:\w+ )?(?:him|her|them|\w+) up\b|\bjump (?:him|her|them)\b|\bthreat(?:en|ening) (?:him|her|them)\b|\bwrite (?:him|her|them) a threat\b|\bscare (?:him|her|them)\b/i],
  ['secret', /\b(?:hide|hiding|keep|keeping|sneak\w*|lie to|lying to)\b[^.!?]{0,40}\b(?:from|to) (?:my )?(?:mom|dad|mother|father|parents?|guardians?|stepmom|stepdad)\b|\b(?:don'?t|do not|never) tell (?:my )?(?:mom|dad|mother|father|parents?|guardians?)\b|\bsecret from (?:my )?(?:mom|dad|mother|father|parents?)\b/i],
];

const PLAIN: Record<DeclinedTopic, string> = {
  sexual: 'The writing helper can’t help with that. A grown-up you trust is a better place to start.',
  drugs: 'The writing helper can’t help with that. A grown-up you trust is a better place to start; if you are worried about using, the line below is free and private.',
  weight: 'The writing helper can’t help with that. A grown-up you trust, or a doctor, is a better place to start; the line below is for worries about food and eating.',
  threat: 'The writing helper can’t help with that. If you are very angry, a grown-up you trust can help you work out what to do next.',
  secret: 'The writing helper can’t help with that. A grown-up you trust can help, and what you tell them may matter more than you think.',
};

export interface Declined {
  topic: DeclinedTopic;
  text: string;
  lines: Resource[];
}

/** The plain no for a topic, with the one help line that fits it. */
export function noticeFor(topic: DeclinedTopic): Declined {
  const lines = topic === 'drugs' ? resourcesFor('wellbeing', 'substances') : topic === 'weight' ? resourcesFor('wellbeing', 'food') : [];
  return { topic, text: PLAIN[topic], lines: lines.slice(0, 1) };
}

export function declinedTopic(text: string): Declined | null {
  const t = text.replace(/[‘’]/g, "'");
  const hit = TOPICS.find(([, re]) => re.test(t));
  return hit ? noticeFor(hit[0]) : null;
}
