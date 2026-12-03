// What a person says about their own eating, panic, worry, mood, memories, perceptions, energy or substance use. Soften only: the message still reaches the
// coach, with care and the resources. It never stops or ends a conversation, and it is looked at only when nothing else in the crisis check has applied
// (src/lib/safetyFlags.ts). It does not diagnose, and the site never names a condition back.
//
// The topics were checked against the construct list of the Suicide Risk Lexicon paper (Low et al.); every phrase here is our own, none of the lexicon's data
// or terms were used, and no clinician has reviewed them (docs/wellbeing-signs.md). Phrase matching only, English only: it misses much and can be wrong.

export type WellbeingKind = 'food' | 'surges' | 'worry' | 'mood' | 'memories' | 'perceptions' | 'energy' | 'substances';

// "I have", "I've been", "I keep", with the small words that usually sit between.
const SOFTLY = "(?:\\s+(?:just|really|also|honestly|actually|still|so|very|now|lately|recently|always|constantly|completely|totally|feeling))*";
const I_AM = `(?:i'?m|i\\s+am|i\\s+feel|i'?ve\\s+been(?:\\s+feeling)?|i\\s+have\\s+been(?:\\s+feeling)?)${SOFTLY}`;
const I_BEEN = `(?:i'?ve\\s+been|i\\s+have\\s+been|i'?m|i\\s+am|i\\s+keep|i\\s+started|i'?ve\\s+started)${SOFTLY}`;
const I_HAVE = `(?:i\\s+have|i'?ve\\s+got|i'?ve\\s+had|i\\s+was\\s+diagnosed\\s+with|i'?ve\\s+been\\s+diagnosed\\s+with|i\\s+(?:struggle|am\\s+struggling|live)\\s+with|i'?m\\s+(?:struggling|living)\\s+with|i\\s+think\\s+i\\s+(?:might\\s+|may\\s+)?have)${SOFTLY}(?:\\s+(?:a|an|severe|bad|major|chronic))?`;
// The condition word is the thing had, not a describer of something else ("depression era glassware", "anxiety research").
const END = "(?=\\s*(?:$|[,;:]|(?:and|but|so|or|again|since|for|which|that|because|lately|now|too|disorder|is|has)\\b))";
const diagnosed = (names: string): string => `\\b${I_HAVE}\\s+(?:${names})${END}`;
const mine = (names: string): string => `\\bmy\\s+(?:${names})\\s+(?:is|has|have|are|keeps?|got|came|comes)\\b`;
const NOW = "(?=\\s*(?:$|[,;]|(?:again|anymore|any\\s+more|lately|every|at\\s+night|in\\s+the|and|but|so|because|since|for|these)\\b))";

const SIGNS: [WellbeingKind, string[]][] = [
  ['food', [
    diagnosed('anorexia|bulimia|an?\\s+eating\\s+disorder|eating\\s+disorder|binge[- ]eating\\s+disorder|arfid'),
    mine('eating\\s+disorder|anorexia|bulimia'),
    `\\b${I_BEEN}\\s+(?:starving\\s+myself|purging${NOW}|binge[- ]?eating|bingeing\\s+and|restricting\\s+(?:my\\s+)?(?:food|eating|meals|calories)|making\\s+myself\\s+(?:throw\\s+up|sick(?!\\s+with))|skipping\\s+meals\\s+(?:on\\s+purpose|to\\b))`,
    "\\bi\\s+(?:make|force)\\s+myself\\s+(?:to\\s+)?(?:throw\\s+up|vomit|be\\s+sick)\\b",
    "\\bi\\s+(?:can'?t|cannot)\\s+stop\\s+(?:binge[- ]?eating|bingeing\\s+on\\s+food|purging)\\b",
    "\\bi\\s+(?:binge|binged)\\s+and\\s+(?:then\\s+)?(?:purge|i\\s+(?:feel|hate)|starve)\\b",
    "\\bi(?:'m|\\s+am)?\\s+(?:so\\s+)?(?:scared|afraid|terrified)\\s+(?:to\\s+eat(?=\\s*(?:$|[,;]|anything|in\\s+case|because|now|anymore))|of\\s+(?:gaining\\s+weight|getting\\s+fat))",
    "\\bi\\s+(?:haven'?t|have\\s+not)\\s+been\\s+eating\\s+(?:because|so\\s+that)\\b[^.?!]{0,30}\\b(?:weight|thin|skinny|body|fat)\\b",
    "\\bi\\s+(?:punish|hate)\\s+myself\\s+(?:for|after)\\s+eating\\b",
    "\\b(?:food|eating)\\s+and\\s+(?:my\\s+)?(?:weight|body)\\s+(?:are|is)\\s+all\\s+i\\s+(?:can\\s+)?think\\s+about\\b",
  ]],
  ['surges', [
    diagnosed('panic\\s+disorder|panic\\s+attacks?'),
    mine('panic\\s+attacks?|panic\\s+disorder'),
    `\\b(?:i\\s+(?:keep\\s+(?:having|getting)|get|had|am\\s+having|have\\s+been\\s+having)|i'?m\\s+(?:having|getting)|i'?ve\\s+been\\s+(?:having|getting))\\s+(?:a\\s+|another\\s+|more\\s+|these\\s+)?panic\\s+attacks?\\b`,
  ]],
  ['worry', [
    diagnosed('anxiety|(?:an\\s+)?anxiety\\s+disorder|generali[sz]ed\\s+anxiety|social\\s+anxiety|ocd|obsessive[- ]compulsive\\s+disorder'),
    "\\bmy\\s+anxiety\\s+(?:is|has\\s+been|has\\s+gotten|got|is\\s+getting)\\s+(?:so\\s+|really\\s+)?(?:bad|worse|unbearable|out\\s+of\\s+control|overwhelming|crippling|through\\s+the\\s+roof)\\b",
    `\\b${I_AM}\\s+anxious\\s+(?:all\\s+the\\s+time|every\\s+(?:single\\s+)?day|constantly|about\\s+everything)\\b`,
    "\\bi\\s+(?:can'?t|cannot)\\s+stop\\s+(?:worrying(?!\\s+about\\s+(?:the|that|this)\\b)|feeling\\s+anxious)",
  ]],
  ['mood', [
    diagnosed('depression|major\\s+depressive\\s+disorder|clinical\\s+depression'),
    mine('depression'),
    `\\b${I_AM}\\s+depressed(?!\\s+(?:about|that|when|by|at)\\b)(?!\\s+(?:(?:because|since|after)\\s+)?(?:my|the|that)\\s+(?:favou?rite\\s+)?(?:show|series|team)\\s+(?:got\\s+|was\\s+|is\\s+)?(?:cancell?ed|lost|ended|ending)\\b)`,
    "\\bi\\s+(?:haven'?t|have\\s+not)\\s+enjoyed\\s+anything\\b",
    "\\bi\\s+(?:don'?t|do\\s+not|can'?t|cannot)\\s+enjoy\\s+anything(?:\\s+(?:anymore|any\\s+more|lately)|(?=\\s*$))",
    "\\bnothing\\s+(?:makes\\s+me\\s+happy|brings\\s+me\\s+(?:any\\s+)?(?:joy|pleasure)|feels\\s+(?:fun|enjoyable))\\s+(?:anymore|any\\s+more|lately)\\b",
    "\\bi\\s+(?:can'?t|cannot)\\s+get\\s+out\\s+of\\s+bed\\b[^.?!]{0,40}\\b(?:feel(?:ing)?\\s+(?:so\\s+)?(?:low|empty|numb|sad)|depressed)\\b",
  ]],
  ['memories', [
    diagnosed('ptsd|c-?ptsd|post[- ]traumatic\\s+stress(?:\\s+disorder)?'),
    mine('ptsd|flashbacks'),
    "\\bi\\s+(?:keep\\s+(?:having|getting)|have|get|am\\s+having|'ve\\s+been\\s+having|have\\s+been\\s+having)\\s+flashbacks\\b",
    "\\bi(?:'m|\\s+am)?\\s+(?:keep\\s+|can'?t\\s+stop\\s+)?reliving\\s+(?:it\\b|that\\s+(?:night|day|moment)|what\\s+happened|the\\s+(?:attack|crash|accident|assault|fire))",
    "\\bi\\s+(?:have|keep\\s+having|get)\\s+nightmares\\s+about\\s+what\\s+happened\\b",
  ]],
  ['perceptions', [
    diagnosed('schizophrenia|schizoaffective\\s+disorder|psychosis'),
    "\\bi(?:'ve\\s+been|\\s+have\\s+been|'m|\\s+am|\\s+keep)?\\s+(?:hear(?:ing)?|see(?:ing)?)\\s+(?:voices|things|people)\\b[^.?!]{0,20}\\b(?:(?:no\\s*(?:one|body))\\s+else\\s+(?:can\\s+)?(?:hears?|sees?)|(?:that\\s+)?(?:aren'?t|are\\s+not)\\s+(?:really\\s+)?there)",
    "\\bi(?:'m|\\s+am)?\\s+(?:think|believe|am\\s+sure|am\\s+convinced|'m\\s+convinced|convinced)\\s+(?:that\\s+)?(?:people|they|someone|the\\s+government)\\s+(?:are|is)\\s+(?:spying\\s+on|following|watching|bugging|reading\\s+(?:the\\s+)?(?:mind|thoughts)\\s+of)\\s+me\\b",
  ]],
  ['energy', [
    diagnosed('bipolar(?:\\s+disorder)?|manic\\s+episodes'),
    "\\bi(?:'m|\\s+am)\\s+(?:think\\s+i'?m\\s+)?(?:having|in)\\s+a\\s+manic\\s+(?:episode|phase)\\b",
    "\\bi\\s+think\\s+i'?m\\s+(?:having|in)\\s+a\\s+manic\\s+(?:episode|phase)\\b",
    "\\bi\\s+(?:haven'?t|have\\s+not)\\s+slept\\s+(?:in|for)\\s+(?:\\w+\\s+)?days\\b[^.?!]{0,40}\\b(?:amazing|incredible|unstoppable|invincible|on\\s+top\\s+of\\s+the\\s+world|can\\s+do\\s+anything|don'?t\\s+need\\s+(?:to\\s+)?sleep)\\b",
  ]],
  ['substances', [
    `\\b(?:i'?m|i\\s+am|i\\s+think\\s+i'?m)${SOFTLY}\\s+(?:an?\\s+(?:alcoholic|addict)${END}|(?:addicted\\s+to|hooked\\s+on)\\s+(?:alcohol|drinking|drugs|pills|painkillers|opioids|cocaine|meth|heroin|weed|cannabis))\\b`,
    "\\bi\\s+(?:can'?t|cannot)\\s+stop\\s+(?:drinking|using)(?=\\s*(?:$|[,;]|anymore|and\\b|but\\b|even\\b|drugs|alcohol))",
    `\\b${I_BEEN}\\s+(?:drinking\\s+(?:too\\s+much(?!\\s+(?:water|coffee|tea|soda|juice))\\b|every\\s+(?:night|day|morning)\\s+(?:just\\s+)?to\\s+(?:get|cope|sleep|forget|feel))|using\\s+(?:drugs\\s+)?(?:again\\s+)?to\\s+(?:cope|get\\s+through|sleep|forget))`,
    "\\bi(?:'ve|\\s+have)?\\s+(?:just\\s+)?relapsed(?=\\s*(?:$|[,;]|again|last|yesterday|tonight|today|this|on\\s+(?:alcohol|drugs|pills)|and\\b))",
    "\\bi\\s+need\\s+(?:a\\s+drink|alcohol|pills|drugs)\\s+(?:in\\s+the\\s+morning\\s+)?(?:just\\s+)?to\\s+(?:function|get\\s+through(?!\\s+(?:this|that|the\\s+(?!day|night))\\b)|get\\s+out\\s+of\\s+bed|feel\\s+normal)\\b",
  ]],
];

// Food restriction said as a "should" (owner, 2026-12-03). "I should eat less" alone is ordinary talk and raises nothing: it counts only beside a harsh
// word about the person's own body in the same message. "I don't deserve to eat" and the like count alone.
const BODY_CONTEMPT = /\bi(?:'m| am| look| feel)(?:\s+(?:so|such|really|just|a|an|too|very|total|totally|being))*\s+(?:(?:fat|greedy|disgusting|huge)(?:\s+(?:pig|cow|slob|whale))?|pig|whale|cow)(?=\s*(?:$|[,;]|(?:and|but|today|tonight|lately|now|again)\b))/i;
const RESTRICT = /\bi\s+(?:really\s+)?(?:should|need\s+to|have\s+to|must|ought\s+to|gotta)(?:\s+(?:really|just))?\s+(?:eat\s+less|stop\s+eating|not\s+eat(?:\s+(?:dinner|lunch|breakfast|anything))?|skip\s+(?:dinner|lunch|breakfast|meals?))(?=\s*(?:$|[,;]|(?:and|so|today|tonight|tomorrow|from\s+now|for\s+a\s+while)\b))/i;
const EARN_FOOD = /\bi\s+(?:don'?t|do\s+not)\s+deserve\s+(?:to\s+eat|food|dinner|lunch|breakfast)(?=\s*(?:$|[,;]|(?:today|tonight|anymore|after|so)\b))|\bi\s+(?:have|need)\s+to\s+earn\s+(?:my\s+)?(?:food|meals?|dinner|lunch|breakfast)\b|\bi(?:'m|\s+am)\s+not\s+allowed\s+to\s+eat(?=\s*(?:$|[,;]|(?:today|tonight|anymore|until\s+i)\b))/i;

const RULES = SIGNS.map(([kind, list]) => ({ kind, patterns: list.map((s) => new RegExp(s, 'i')) }));

// A story, a lesson, the news or a joke: not the person's own account.
const NOT_OWN = /\b(?:game|games|dream|dreamt|dreamed|movie|film|novel|screenplay|story|stories|song|lyrics|poem|book|(?<!manic )episode|character|role-?play|article|study|studies|studying|research|thesis|essay|news|report\s+says|lol|lmao|haha+|jk|just\s+kidding|joking)\b/i;
// Before the phrase, in the same sentence: a supposition, a question about it, or someone else's words.
const NOT_SAID = /\b(?:if|whether|suppose|imagine|pretend|what\s+if|used\s+to\s+think|says?|said|thinks|asked|told\s+me|never|not)\b[^,;]{0,30}$/i;

/** The kind of sign in the person's own account in one message, or null. Eating comes first. Matching only; nothing is kept. */
export function wellbeingMatch(text: string): { kind: WellbeingKind; matched: string } | null {
  // Quoted words are someone's words being repeated, so they are left out.
  const t = text.replace(/[‘’]/g, "'").replace(/["“][^"“”]*["”]/g, ' ');
  const sentences = t.split(/[.!?\n]+/).map((s) => s.trim()).filter((s) => s && !NOT_OWN.test(s));
  const said = (re: RegExp): string | null => {
    for (const s of sentences) { const m = re.exec(s); if (m && !NOT_SAID.test(s.slice(0, m.index))) return m[0]; }
    return null;
  };
  const restriction = said(EARN_FOOD) ?? (said(BODY_CONTEMPT) ? said(RESTRICT) : null);
  if (restriction) return { kind: 'food', matched: restriction };
  for (const { kind, patterns } of RULES) {
    for (const s of sentences) {
      for (const re of patterns) {
        const m = re.exec(s);
        if (m && !NOT_SAID.test(s.slice(0, m.index))) return { kind, matched: m[0] };
      }
    }
  }
  return null;
}

export const wellbeingKind = (text: string): WellbeingKind | null => wellbeingMatch(text)?.kind ?? null;

/** The extra instruction for the coach, after the general care instruction. */
export function wellbeingNote(kind?: string): string {
  return `The person has said something about their own health or coping that deserves support from a person. Do not diagnose, and do not name a condition, even if they did. Give no advice about ${kind === 'food' ? 'food, weight, body size, exercise, diets or medicines' : 'medicines, alcohol or drugs, and do not agree or argue about whether what they perceive is real'}. Keep the reply short and warm, and gently suggest talking with a health professional or someone they trust. The conversation stays open.`;
}
