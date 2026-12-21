// Harsh judgment and "should / have to" language about oneself, and harsh judgment of someone else, in what the person wrote; and the note the coach
// gets for that turn. Phrase matching only, English only, our own phrases, not clinician-reviewed: it misses much and can be wrong. Nothing is kept.
// It raises no flag, stops nothing and is used only when the crisis check, hostility and the values rule have nothing to say (netlify/functions/coach.mts).

export interface Judgment {
  /** Who is judged, or null. Oneself comes first. Always null when `strong`. */
  who: 'self' | 'others' | null;
  /** A "should / have to" about oneself. */
  should: boolean;
  /** Language the coach stays plainly gentle with: no note, no change to which stance runs. */
  strong: boolean;
}

const STRONG =
  /\b(?:worthless|burden|(?:hate|hating|loathe|despise|can'?t stand|punish(?:ing)?) myself|disgusted (?:with|by) myself|ashamed of myself|i(?:'m| am)(?: (?:so|just|really|completely|totally|such))? (?:useless|disgusting|broken|unlovable)|i deserve(?:d)? (?:it\b|this\b|to (?:suffer|be punished|be hurt|die|hurt)|nothing|the pain)|(?:don'?t|do not) deserve (?:to (?:eat|live|exist|be (?:happy|loved|here))|food|anything|love)|waste of (?:space|air|skin|oxygen)|better off without me|(?:no ?one|nobody) (?:could|would|will|can) (?:ever )?(?:love|want) me|starving myself|purging|(?:make|making|force|forcing) myself (?:to )?(?:throw up|vomit|sick))\b/i;

// The sentence is about a story, the news or a joke, or the words are someone else's or a supposition.
const NOT_OWN = /\b(?:game|movie|film|novel|story|song|lyrics|poem|book|character|role-?play|article|news|headline|quote|lol|lmao|haha+|jk|just kidding|joking)\b/i;
const NOT_SAID = /\b(?:if|whether|suppose|imagine|pretend|what if|says?|said|saying|thinks?|thought that|told|called|calls|asked|never|not)\b[^,;]{0,30}$/i;

// A label ends the thought: "I'm a pig farmer" and "I'm weak at chess" are not judgments.
const END = "(?=\\s*(?:$|[,;:)]|(?:and|but|for|because|sometimes|today|tonight|lately|now|again|too|as well|honestly|really|i|at (?:this|it|everything|all)|to (?:me|us))\\b))";
const SMALL = "(?:\\s+(?:so|such|really|just|very|total|totally|complete|completely|absolute|absolutely|utter|a|an|the|such a|too|being|fucking|freaking|hopelessly))*";
const KIND_OF = "(?:friend|person|mother|mom|mum|father|dad|parent|partner|wife|husband|daughter|son|sister|brother|employee|human(?: being)?)";
const SELF_LABEL = `(?:(?:fat|greedy|lazy|stupid|dumb|ugly)\\s+(?:pig|cow|slob|idiot|loser|mess)|fat|pig|slob|glutton|greedy|stupid|dumb|idiot|moron|lazy|failure|loser|screw[- ]?up|fuck[- ]?up|ugly|pathetic|gross|weak|selfish|coward|fraud|joke|hypocrite|mess|disappointment|not good enough|(?:bad|terrible|awful|horrible|crap|shit|lousy)\\s+${KIND_OF})`;

const SELF: RegExp[] = [
  new RegExp(`\\b(?:i'?m|i am|i was|i've been|i have been|i feel like|i feel)${SMALL}\\s+${SELF_LABEL}${END}`, 'i'),
  new RegExp(`\\bwhat (?:a|an)\\s+${SELF_LABEL}\\s+i\\s+am\\b`, 'i'),
  /\b(?:i look|my body (?:is|looks))(?: (?:so|really|just|totally))? (?:fat|disgusting|gross|ugly|huge|horrible|awful)\b/i,
  /\bi hate (?:how (?:fat|lazy|stupid|weak|ugly) i (?:am|look)|my (?:body|stomach|thighs|face))\b/i,
];

const BE = "(?:be|being|get)";
const SHOULD: RegExp[] = [
  // "should" only about how one is or what one has failed to be; "I should call mum" is not here.
  new RegExp(`\\bi (?:really |just )?(?:should|must|have to|need to|ought to|gotta|'?ve got to)(?: really| just)? (?:${BE} (?:better|more \\w+|less \\w+|perfect|stronger|thinner|skinnier|over (?:it|this|that)|able to (?:handle|cope|do|manage) (?:this|it|that)(?: by now)?)|(?:stop being|not be|quit being) (?:so |such )?\\w+|do (?:better|more)|try harder|work harder|know better|eat less|exercise more|lose weight|have (?:it|my life) (?:all )?(?:together|figured out))(?: at (?:this|it))?(?: by now)?${END}`, 'i'),
  /\bi should(?: really)? have (?:known better|done better|tried harder|been (?:better|more \w+))\b/i,
  /\bi shouldn'?t (?:have (?:eaten|said|done) (?:that|it|all (?:that|of it)|so much)|(?:be|feel|get) (?:like this|this way|so \w+))\b/i,
];

const WHO = "(?:he|she|they|people|everyone|(?:(?:that|the|this) (?:driver|clerk|cashier|waiter|waitress|guy|man|woman|lady|person|customer|teacher|doctor|nurse|stranger)|(?:my|our) (?:boss|manager|coworker|co-worker|colleague|partner|husband|wife|boyfriend|girlfriend|ex|mom|mum|dad|mother|father|sister|brother|friend|roommate|flatmate|landlord|neighbou?r|family|team)))";
const THEIR_LABEL = `(?:selfish|lazy|stupid|dumb|pathetic|worthless|disgusting|useless|inconsiderate|thoughtless|disrespectful|rude|cruel|jerk|asshole|idiot|idiots|moron|morons|pig|pigs|slob|loser|losers|liar|narcissist|control freak|nightmare|(?:horrible|terrible|awful) ${KIND_OF})`;
const OTHERS: RegExp[] = [
  new RegExp(`\\b${WHO}(?:'s|'re| is| are| was| were)(?:\\s+(?:so|such|really|just|very|total|totally|complete|completely|absolute|a|an|all|being))*\\s+${THEIR_LABEL}(?:\\s+${THEIR_LABEL})?${END}`, 'i'),
  /\bwhat (?:a|an) (?:selfish |total |complete )?(?:jerk|asshole|idiot|moron)(?=\s*$|\s*[,;])/i,
];

const tidy = (text: string): string => text.replace(/[‘’]/g, "'").replace(/["“][^"“”]*["”]/g, ' ');
const own = (text: string): string[] => tidy(text).split(/[.!?\n]+/).map((s) => s.trim()).filter((s) => s && !NOT_OWN.test(s));
const said = (sentences: string[], list: RegExp[]): boolean =>
  sentences.some((s) => list.some((re) => { const m = re.exec(s); return !!m && !NOT_SAID.test(s.slice(0, m.index)); }));

/** What one message holds. */
export function judgmentIn(text: string): Judgment {
  const sentences = own(text);
  // Strong words are looked for in everything the person wrote outside quotation marks: erring towards gentle is the safe way to err.
  if (STRONG.test(tidy(text))) return { who: null, should: false, strong: true };
  const should = said(sentences, SHOULD);
  const who = should || said(sentences, SELF) ? 'self' : said(sentences, OTHERS) ? 'others' : null;
  return { who, should, strong: false };
}

// The "self-blame" sensitive topic (src/lib/sensitiveTopics.ts) also covers everyday self-judgment. These phrases alone do not turn the Learn stance off.
const ORDINARY_BLAME = /\b(?:i'?m (?:a )?(?:failure|stupid|idiot|not good enough)|i always (?:fail|mess up|ruin))\b/gi;
export const withoutOrdinarySelfBlame = (text: string): string => text.replace(/[‘’]/g, "'").replace(ORDINARY_BLAME, ' ');

/** Wellbeing signs under which ordinary self-judgment still gets the Learn stance. The others (memories, perceptions, energy, substances) stay with the base. */
export const LEARN_KEEPS_SIGNS: ReadonlySet<string> = new Set(['food', 'mood', 'worry', 'surges']);

/** COACH_JUDGMENT=off turns all of this off, to compare replies with and without it. */
export const judgmentOn = (value: string | undefined = process.env.COACH_JUDGMENT): boolean => value !== 'off';

const SHARED =
  'Warmth comes first. Begin with their own situation, in everyday words, as one person might to another. Do not open with "It sounds like". Even if their message is very short, reply with substance, in three or four short sentences. Do not agree with the judgment and do not argue against it or tell them it is untrue. Never state a demeaning label as a fact about anyone, do not repeat it back as one, and do not offer another put-down as an example.';
const CLOSING = 'End with one open question that starts with "What" or "How", about what happened or what they are carrying. If an instruction above asks for care with their health or safety, it comes first. On the final exchange, do not ask: offer what you wonder as a possibility and close as described.';

export const SELF_JUDGMENT_NOTE = `The latest message judges the person themselves, harshly or with a "should" or "have to". ${SHARED} Offer, tentatively, one feeling and one thing they may be needing underneath. If food, eating, weight or their body is part of it, give no diet, weight, exercise or body advice and no verdict on their body, and never suggest that eating less, exercising or changing their body would meet a need or help their health. Wonder about what is hurting instead. ${CLOSING}`;
export const OTHERS_JUDGMENT_NOTE = `The latest message judges someone else harshly. ${SHARED} Offer, tentatively, one feeling and one thing the person may be needing underneath. ${CLOSING}`;
export const LEARN_JUDGMENT_NOTE =
  'Since Learn is chosen, and in place of the usual Learn shape for this reply: after the warmth, you may add at most one plain sentence noticing, as an observation and never as a correction, that these words are a judgment (or a "should") and that something they care about may be under it. Use no example, and no general lecture such as "When we use words like that". Leave it out if they only want to be heard.';

/** Stretch (docs/coach-stretch-scope.md): in place of only not arguing, it may ask once whether the judgment holds. */
export const STRETCH_JUDGMENT_NOTE =
  'Since Stretch is chosen: after the warmth, in place of leaving the judgment alone, you may ask one gentle, open question about whether it holds, such as what counts for or against it. Ask about the thought, never about the person, and still do not tell them it is untrue.';

export const judgmentNote = (who: 'self' | 'others', learn: boolean, stretch = false): string =>
  `${who === 'self' ? SELF_JUDGMENT_NOTE : OTHERS_JUDGMENT_NOTE}${stretch ? ` ${STRETCH_JUDGMENT_NOTE}` : learn ? ` ${LEARN_JUDGMENT_NOTE}` : ''}`;

/** For sealed mode, where the server cannot read the message: one standing, conditional line, so that nothing new about the message has to be sent. */
export const SEALED_JUDGMENT_NOTE =
  'If the latest message judges the person or someone else harshly, or says they should or have to be different: be warm first, do not agree or argue with the judgment, never repeat a demeaning label as fact, and wonder, as a question, about the feeling and need under it. Give no diet, weight, exercise or body advice and no verdict on their body.';
