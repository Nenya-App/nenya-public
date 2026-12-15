// Stretch's "their side" exercise (docs/coach-stretch-their-side.md): may the site offer guessing what the other person felt and needed? Never where anything written in the
// conversation shows fear, danger, being hurt or controlled, the person's own controlling or violent behaviour, or a safety flag. Phrase matching, English only, best effort:
// it can miss, and it is meant to misfire toward holding back.
import { showsHurtOrControl } from './coachModules.ts';

const OTHER = /\b(?:he|she|they|him|them|his|hers|their|her|my (?:boss|manager|co-?worker|colleague|team|friend|partner|wife|husband|girlfriend|boyfriend|spouse|ex|mum|mom|mother|dad|father|parents?|sister|brother|son|daughter|kids?|child|family|flatmate|roommate|housemate|neighbou?r|teacher|client|landlord))\b/i;

const HURT: RegExp[] = [
  /\b(?:yell|shout|scream|swear|curse)(?:s|ed|ing)? at me\b/,
  /\bcall(?:s|ed|ing)? me (?:an? )?(?:names|worthless|useless|stupid|crazy|pathetic|ugly|fat|lazy|idiot|liar)\b/,
  /\b(?:humiliat|belittl|mock|ridicul|bull(?:y|i)|harass|insult|degrad|demean|gaslight|gaslit|intimidat|manipulat|abus|assault|molest|rape|stalk)\w*/,
  /\bthreat\w*/,
  /\b(?:hit|hits|slapp?(?:ed|s)?|punch(?:ed|es)?|push(?:ed|es)?|shov(?:ed|es?)|grab(?:bed|s)?|kick(?:ed|s)?|chok(?:ed|es?)|strangl(?:ed|es?)|touch(?:ed|es)?|forc(?:ed|es?)|hurt(?:s)?|beat(?:s)?|spat on|follow(?:s|ed|ing)?) me\b/,
  /\bfollowing me\b/,
  /\b(?:won'?t|will not|doesn'?t|does not) (?:let me|leave me alone|stop)\b/,
  /\b(?:i(?:'m| am) (?:crazy|imagining)|never happened)\b/,
  /\b(?:scared|afraid|frightened|terrified) of\b/,
];

export function offersTheirSide(userTexts: string[]): boolean {
  if (!userTexts.length) return false;
  const all = userTexts.join('\n').toLowerCase().replace(/[‘’]/g, "'");
  return OTHER.test(all) && !HURT.some((re) => re.test(all)) && !showsHurtOrControl(userTexts);
}
