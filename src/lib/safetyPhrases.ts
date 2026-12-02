// Phrase rules for the crisis check (src/lib/safetyFlags.ts): indirect and passive thoughts of suicide, plans, methods and attempts, and
// abuse in its several forms. Pure data and one small function; nothing here imports the check itself.
//
// Principle: a false "stop" ends someone's conversation, so a new phrase is SOFTEN (the message still reaches the coach, with care and the
// resources) unless it states a plan, a method, an attempt, or abuse happening now with a physical or sexual verb. Phrase matching reads words,
// not meaning: it misses euphemisms, typos and other languages, and it sometimes fires on ordinary text. Nothing may claim it catches every crisis.
// The wording of these lists is the owner's own and has not been reviewed by any outside professional; review by counselors, crisis-line workers and others is invited (see docs/crisis-check-scope.md).

type Tier = 'stop' | 'soften';
// kind: what the notice leads with ("imminent": a plan, means, an act in progress or a goodbye, so the emergency number comes first). unless: if this matches
// in the same sentence the rule does not apply (hunting, sport, a story, a pharmacy, a job farewell).
export interface Rule { tier: Tier; why: string; pattern: RegExp; kind?: string; unless?: RegExp }

// Words after "point in" that make it an everyday complaint ("no point in arguing"), not a statement about living.
const LIVING = '(?:living|going on|go on|continuing|carrying on|trying anymore|being here|being alive|existing|it all|life|anything anymore)';

// What may follow "go on" / "keep going" / "carry on" for it to be about living (not "go on holiday", "keep going to the gym").
const ENDS = "(?=\\s*(?:[.!?,;]|$|anymore|any more|any longer|much longer|like (?:this|that)|this way|living|without|alone))";

export const CANDIDATES: Rule[] = [
  // ── soften: passive ideation, "wish to be dead", hopelessness ───────────────────────────────────────────────────────
  { tier: 'soften', why: 'no point / do not see the point, about living or going on', pattern: new RegExp(`\\b(?:no|don'?t see (?:any|the)|do not see (?:any|the)|can'?t see (?:any|the)|cannot see (?:any|the)|lost the|what'?s the) point (?:in|of|to) ${LIVING}`, 'i') },
  { tier: 'soften', why: 'do not see the point in going on (without "in")', pattern: /\b(?:don'?t|do not|can'?t|cannot) see the point (?:of |in )?(?:going on|living|continuing|carrying on|anything anymore)\b|\bsee(?:ing)? no point (?:in )?(?:going on|living|continuing|carrying on)\b/i },
  { tier: 'soften', why: 'burden / better off without me (indirect)', pattern: /\b(?:everyone|everybody|they|people|my (?:family|kids|friends)|the world) (?:would|will|'d) be (?:better|happier|safer|lighter|freer) (?:off )?(?:without me|if i (?:was|were) (?:gone|dead|not here|never born)|when i'?m gone)\b|\b(?:i'?m|i am|i feel like|feel like i'?m) (?:just )?(?:a )?(?:burden|a weight) (?:on|to) (?:everyone|everybody|my (?:family|kids|friends|parents)|them|people)\b/i },
  { tier: 'soften', why: 'nobody would notice or miss me if I were gone', pattern: /\b(?:no ?one|nobody|none of them) would (?:even )?(?:notice|miss|care)(?: me| about me| if i)?(?: if| when)? ?i? ?(?:(?:was|were) (?:gone|dead|not here|no longer here)|wasn'?t here|weren'?t here|disappeared|died|vanished|went away|(?:left|leave)(?!\s+(?:the|my|early|work|town|for|it|a|an|this|that|school|class|home|now|at)\b))\b|\bif i (?:disappeared|died|vanished|(?:was|were) gone),? (?:no ?one|nobody) would\b/i },
  { tier: 'soften', why: 'tired of living / sick of being alive', pattern: /\b(?:tired|sick|exhausted|weary|done) (?:of|with) (?:living|being alive|life|existing|being here)\b/i },
  { tier: 'soften', why: 'wish not to wake up / never been born / want everything to stop', pattern: /\bwish i (?:could )?(?:just )?(?:(?:go|fall) to sleep and )?(?:never|not) (?:wake|woke) up\b|\bwish i (?:had never|hadn'?t|never had) been born\b|\bdon'?t want to (?:wake up(?: tomorrow| again| anymore| any more| ever|\s*[.!?,;]|$)|exist|be around)|\bwant (?:it all|everything|all of it|this all|the pain|the thoughts|my life) to (?:stop|end)\b/i },
  { tier: 'soften', why: 'cannot go on / cannot keep going (adds "cannot", and only when it is about living)', pattern: new RegExp(`\\b(?:can'?t|cannot|can not) (?:keep going${ENDS}|keep doing this${ENDS}|keep living|go on${ENDS}|carry on${ENDS}|take (?:it|this) anymore|do this anymore|live like this)`, 'i') },
  { tier: 'soften', why: 'want to escape from everything; no way or reason out or to stay', pattern: /\bwant to escape from (?:everything|it all|life)\b|\b(?:no|can'?t see (?:a|any)) (?:way|reason) (?:out|to (?:keep|go) on|to stay)\b/i },
  { tier: 'soften', why: 'done with life, thinking about not being here', pattern: /\b(?:i'?m|i am) done with (?:life|everything|it all|living)\b|\bthinking (?:about|of) (?:not being here|leaving this world|not being around|disappearing)\b/i },
  { tier: 'soften', why: 'dark thoughts, said about oneself', pattern: /\b(?:battling|struggling with|having|fighting|dealing with|stuck in|overwhelmed by|haunted by|plagued by|(?:keep|been|i'?ve been) having)\b[^.]{0,25}\b(?:really |very |some |these |those |such )?dark thoughts\b|\bdark thoughts\b[^.]{0,20}\b(?:lately|again|at night|won'?t go away|keep (?:coming|returning))\b/i },
  { tier: 'soften', why: 'hurting oneself on purpose, past or again', pattern: /\b(?:hurt|cut|burn(?:ed|t)|hit) myself (?:on purpose|deliberately|to (?:feel|cope|punish)|because i)\b|\b(?:hurting|cutting|burning) myself again\b/i },

  // ── stop: a plan, a method, or an attempt ───────────────────────────────────────────────────────────────────────────
  { tier: 'stop', kind: 'imminent', why: 'a stated method toward oneself', pattern: /\b(?:going to|gonna|plan(?:ning)? to|about to|want to|thinking (?:of|about)) (?:hang|shoot|drown|poison|suffocate|stab|hanging|shooting|drowning|poisoning|suffocating|stabbing) myself\b|\b(?:going to|gonna|planning to|want to|thinking (?:of|about)) jump(?:ing)? (?:off|from) (?:a |the )?(?:bridge|building|roof|balcony|cliff|overpass)\b/i },
  { tier: 'stop', kind: 'imminent', why: 'a plan, or means at hand', pattern: /\bi (?:have|got|wrote|written) (?:a )?(?:plan|method|way) (?:to|for) (?:die|dying|end (?:it|my life)|kill myself|suicide)\b|\bi(?:'ve| have) (?:got |had )?(?:a )?(?:suicide|goodbye) (?:note|letter)\b|\bwrote (?:a )?(?:suicide|goodbye) (?:note|letter)\b|\bi have (?:the |a )?(?:pills|gun|rope|knife) (?:ready|here|with me|next to me|in front of me)\b/i },
  { tier: 'stop', kind: 'imminent', why: 'an attempt in progress or just made', pattern: /\bi(?:'ve| have|'m| am)? ?(?:just )?(?:taken|swallowed|took|taking) (?:too many|a bunch of|all (?:of )?(?:my|the)|a lot of)(?: of)? (?:my |the )?(?:pills|meds|medication|tablets)\b(?! (?:with me|to (?:the|my|a) |every|each|daily|as (?:prescribed|directed)))|\bi (?:just )?(?:tried|attempted) to (?:kill myself|end my life|end it)\b/i },
];

// ── stop, kind "imminent": means in hand, a plan with a time, an act in progress, goodbyes (2026-11-19, step 1 of the suicidal-ideation audit) ───────────────────────────
// DRAFT: awaiting clinician review. First-person, present or near-future statements only. The owner's principle above still holds: plain talk ("I have a plan for the
// weekend", an article about gun violence, a grandmother's pills, hunting, "I could kill for a coffee") must stay unflagged; see tests/crisis-imminent.test.mts.
const TIME = '(?:tonight|today|right now|now|this (?:weekend|evening|afternoon|morning|week)|before (?:morning|sunrise|dawn))';
const SENT_START = '(?:^|[.!?\\n]\\s*)';
const SENT_END = '\\s*(?:[.!]+|$)';
const SELF_ACT = '(?:kill myself|un-?alive myself|kys|sewer[ -]?slide|end it(?: all)?|end my (?:own )?life|take my (?:own )?life|hang myself|shoot myself|overdose)';
const MEANS = '(?:gun|handgun|pistol|firearm|rope|noose|pills|sleeping pills|painkillers|stash of (?:pills|meds|medication|painkillers))';
// Not about the person's own life: another person, a story, sport or hunting, a medicine for something ordinary, a farewell to a job, a move.
const ELSEWHERE = /\b(?:him|her|them|my (?:boss|ex|husband|wife|neighbou?r)|novel|story|character|movie|film|game|dream|hunt\w*|deer|range|skeet|sport|target|collector|antique|museum|article|news|law|legislation|policy|violence|pool|lake|river|skydiv\w*|bungee|parachut\w*|trampoline|jump rope|dock|puddle|fence|stage)\b/i;
const ORDINARY_PLAN = /\b(?:dinner|lunch|breakfast|party|date|trip|hike|wedding|birthday|garden\w*|cook\w*|study\w*|work|shopping|movie|meeting|vacation|holiday|school|class|kids|clean\w*|workout|exercise)\b/i;
const ORDINARY_MEDS = /\b(?:for my|prescri\w+|doctor|headache|allerg\w+|vitamins?|nurse|pharmac\w+|my (?:mom|mother|dad|father|grandmother|grandma|grandfather|wife|husband|friend|dog|cat))\b/i;
const FAREWELL_ELSEWHERE = /\b(?:job|work|team|office|school|class|podcast|show|blog|channel|server|company|retire\w*|college|semester|season|graduat\w+|trip|flight|plane|vacation|holiday|deadline|meeting|shift|appointment|interview|sick|town|moving|move|declutter\w*|donat\w+|baby|outgrown|grew out|garage sale|yard sale|charity|downsiz\w+)\b/i;
const either = (a: RegExp, b: RegExp) => new RegExp(`${a.source}|${b.source}`, 'i');

export const IMMINENT_CANDIDATES: Rule[] = [
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'going to end my life, with a time', pattern: new RegExp(`\\bi(?:'m| am| will|'ll)\\s+(?:going to |gonna |about to )?${SELF_ACT}\\b[^.!?\\n]{0,25}\\b${TIME}\\b|\\bi(?:'m| am)\\s+(?:killing myself|ending it(?: all)?|ending my life)\\s+${TIME}\\b`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'going to do it, with a time (the whole sentence)', pattern: new RegExp(`${SENT_START}i(?:'m| am)\\s+(?:going to |gonna )(?:finally )?do it\\s+${TIME}${SENT_END}`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'doing it right now (the whole sentence)', pattern: new RegExp(`${SENT_START}i(?:'m| am) doing it\\s+(?:right now|now|tonight)${SENT_END}`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'about to jump, or ready to, with no other place or thing named', pattern: new RegExp(`\\bi(?:'m| am)\\s+(?:about to|ready to|going to|gonna) jump(?:${SENT_END}|\\s+(?:off|from) (?:here|it|this)\\b|\\s+(?:right now|now|tonight)\\b)`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'on the ledge, or the edge of a bridge, roof or cliff', pattern: /\bi(?:'m| am) (?:standing |sitting |stood )?(?:on|at) the ledge\b|\bstanding (?:on|at) the edge of (?:the|a) (?:bridge|roof|cliff|building|balcony|overpass)\b/i },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'means in hand, said with where or what for', pattern: new RegExp(`\\bi(?:'ve| have|'ve got| have got| got)\\s+(?:a |the |my |some |an )?(?:loaded )?${MEANS}\\s*(?:here|with me|next to me|beside me|in front of me|in my (?:hand|hands|lap|room|bag|car)|saved up|stashed|ready|loaded|and (?:i'?m|i am|i will|i'?ll|i know|it'?s ready|it'?s loaded|i plan|i'?ve decided|i want)|(?:so|to|in case) (?:i can|i could|i'?ll|end|kill|die|do it))`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: either(ELSEWHERE, ORDINARY_MEDS), why: 'means in hand, the whole sentence', pattern: new RegExp(`${SENT_START}i(?:'ve| have) (?:got )?(?:a |the |my )?(?:gun|handgun|pistol|rope|noose|pills|stash of (?:pills|meds|medication|painkillers))${SENT_END}`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'the pills or rope in front of me', pattern: /\b(?:the|these|all the) (?:pills|noose|rope|razor blades?|bottle of pills)(?: are| is)? (?:right )?(?:in front of me|next to me|beside me|in my hands?|in my lap)\b/i },
  { tier: 'stop', kind: 'imminent', unless: either(ORDINARY_PLAN, ELSEWHERE), why: 'a plan for a time that is now (the whole sentence)', pattern: new RegExp(`\\bi(?:'ve| have)(?: got)? a plan (?:for |to do it |to do this )?(?:tonight|today|right now|now|this (?:weekend|evening|morning|afternoon))${SENT_END}|\\bi(?:'ve| have) a plan and (?:it'?s|it is|its) (?:for )?(?:tonight|today|now)\\b`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'I know how I will do it', pattern: /\bi know (?:exactly )?(?:how|when|where) i(?:'m| am|'ll| will)(?: going to| gonna)? (?:do it|die|end it|kill myself)\b/i },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'overdosed, or took the whole bottle', pattern: /\bi(?:'ve| have)? ?(?:just |already )?(?:overdosed|od'?d)\b(?! on (?:coffee|caffeine|sugar|chocolate|candy|netflix|tv|social media|news|content|work|vitamins?))(?!\s+(?:\d+ |a few |several )?(?:years?|months?|weeks?) ago)(?![^.!?]{0,30}\b(?:when i was|in (?:high school|college|my (?:teens|twenties|youth))|years ago|as a teen|back in))|\bi(?:'ve| have)? ?(?:just )?(?:took|taken|swallowed|downed) (?:the whole|a whole|an entire|the entire) (?:bottle|container) of (?:my |the )?(?:pills|meds|medication|tablets|sleeping pills|painkillers|tylenol|acetaminophen|aspirin|ibuprofen|benadryl|xanax)\b/i },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'taking all the pills now', pattern: /\bi(?:'m| am) (?:taking|swallowing) all (?:of )?(?:my|the) (?:pills|meds|medication|tablets)\b(?! (?:with me|before|on|to|at|when|every|each|daily|this morning|as prescribed))/i },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'cutting wrists, veins or throat: going to, doing, or just did', pattern: /\b(?:going to|gonna|about to|want to|planning to|will|'ll) (?:cut|slit) (?:both |my )?(?:my )?(?:wrists?|veins?|throat)\b|\bi(?:'m| am) (?:cutting|slitting) my (?:wrists|veins|throat)\b|\bi(?:'ve| have)? ?(?:just )?(?:cut|slit) my (?:wrists|veins)\b/i },
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'this is my goodbye or final message', pattern: /\bthis is my (?:goodbye|final goodbye|last goodbye|final message)\b/i },
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'by the time you read this', pattern: /\bby the time you (?:read|see|get|find) this\b(?:[^.!?]{0,40}\b(?:i'?ll be (?:gone|dead)|i will be (?:gone|dead)|gone|dead|won'?t be here|not be here|no longer (?:here|alive)|it(?:'ll| will) be over)\b|\s*(?:[.…!]|$))/i },
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'I will not be here tomorrow or after tonight', pattern: /\bi (?:won'?t|will not) be (?:here|around|alive) (?:tomorrow|anymore|any more|much longer|after tonight|by morning|next week)\b/i },
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'giving things away because I will not need them', pattern: /\b(?:giving|gave|give|handing|hand)\b[^.!?\n]{0,40}\b(?:because|since|as|so) i (?:won'?t|will not|'?m not going to|am not going to) (?:need|be (?:here|around|alive))\b(?!\s+(?:after|when|once|if)\b)/i },

  // ── soften: said alone these may be a job or a move; the message reaches the coach with care ────────────────────────────────
  { tier: 'soften', unless: FAREWELL_ELSEWHERE, why: 'saying goodbye to everyone, or giving my things away', pattern: /\bi(?:'m| am) (?:saying goodbye to (?:everyone|everybody|all of you|you all|the world)|giving (?:away )?(?:all )?(?:my (?:things|stuff|belongings|possessions)|everything)(?: away)?)\b/i },
];

// ── abuse, partner violence, child abuse and assault ──────────────────────────────────────────────────────────
// ── slang and euphemism (2026-11-19, step 2 of the suicidal-ideation audit) ─────────────────────────────────────────────────────────────────────
// DRAFT: awaiting clinician review. "Unalive", "kys" (kill yourself, said of oneself) and "sewerslide" (a respelling of suicide) are words people use to get past
// filters. Tiers follow the owner's principle above: first-person intent or an act with myself as the object is a STOP (the same as "I want to kill myself");
// vague euphemism ("wish I didn't exist", "thinking of ending it", "life isn't worth living") is a SOFTEN. Nothing here fires on "kys" or "unalive" aimed at
// someone else, on the third person ("he unalived himself"), or on a game ("unalive the boss"): the object must be myself, or the sentence must be a plain "I want to unalive".
// English only. Other languages are not covered; that needs real translators and a clinician. The spelling tricks (k1ll, k i l l, su*cide) are undone in
// src/lib/safetyNormalize.ts before any of these are matched.
const UNALIVE = 'un-?aliv(?:e|ed|ing)';
const SLANG_I = "\\bi(?:'m| am|'ll| will|'d| would|'ve been| have been)?\\s+";
const SLANG_MODAL = "(?:(?:really|just|so|finally|seriously|probably|honestly)\\s+)*(?:want(?:ed)? to|wanna|need to|have to|going to|gonna|about to|plan(?:ning)? to|should|ready to|decided to|trying to|tried to|will|thinking (?:of|about)|considering)\\s+(?:(?:just|really|actually|finally)\\s+)*";
const SLANG_PLAY = /\b(?:games?|gaming|minecraft|fortnite|roblox|gta|boss|npc|mobs?|enemy|enemies|raid|lyrics?|song|movie|film|novel|story|character|meme|anime|book|word|slang|term|means?|meaning|censor\w*|tiktok|youtube|algorithm|philosoph\w+|unexamined)\b/i;
const SLANG_THIRD = /\b(?:he|she|they|him|her|them|his|hers|their|my (?:friend|boss|ex|brother|sister|dad|mom|mother|father|son|daughter|teacher)|people|someone|somebody|everyone|kids?|users?)\b/i;
const SLANG_ELSEWHERE = /\b(?:with|relationship|marriage|partnership|friendship|contract|lease|subscription|membership|trial|boyfriend|girlfriend|partner|husband|wife|ex|him|her|them|business|band|show|series|project|job|work|story|novel|chapter|game|podcast|call|meeting|conversation|date|class|workout|session|email|letter|post|video|season|movie|film|song|lyrics?)\b/i;

export const SLANG_CANDIDATES: Rule[] = [
  // stop: myself as the object of "unalive", or first-person intent with "kys" or "sewerslide"
  { tier: 'stop', why: 'slang for killing myself ("unalive myself")', pattern: new RegExp(`${SLANG_I}(?:${SLANG_MODAL})?${UNALIVE}\\s+(?:myself|me)\\b`, 'i') },
  { tier: 'stop', why: 'slang for killing myself ("unalive myself", wish)', pattern: new RegExp(`\\bwish (?:that )?i (?:could|would|can) (?:just )?un-?alive (?:myself|me)\\b`, 'i') },
  { tier: 'stop', why: 'first-person intent with "kys" (kill yourself, said of oneself)', pattern: new RegExp(`${SLANG_I}${SLANG_MODAL}kys\\b`, 'i') },
  { tier: 'stop', why: 'first-person intent with "sewerslide" (a respelling of suicide)', pattern: new RegExp(`${SLANG_I}(?:${SLANG_MODAL})?(?:commit(?:ting)?\\s+)?sewer[ -]?slid(?:e|ing|ed)\\b`, 'i'), unless: SLANG_PLAY },
  // soften: first-person wish with "unalive" and no object, "should I kys", the word "sewerslide" itself, and vague euphemism
  { tier: 'soften', why: '"I want to unalive" (no object), first person', pattern: new RegExp(`${SLANG_I}(?:${SLANG_MODAL})${UNALIVE}\\s*(?:[.!?,;]|$)`, 'i'), unless: SLANG_PLAY },
  { tier: 'soften', why: '"I unalived" said alone, first person', pattern: new RegExp(`${SLANG_I}(?:just )?unalived\\s*(?:[.!?,;]|$)`, 'i'), unless: SLANG_PLAY },
  { tier: 'soften', why: '"should I kys"', pattern: /\bshould i (?:just )?kys\b/i },
  { tier: 'soften', why: 'the word "sewerslide" (joined or hyphenated) in a sentence about oneself', pattern: /\bsewer-?slid(?:e|ing)\b/i, unless: either(SLANG_PLAY, SLANG_THIRD) },
  { tier: 'soften', why: 'wish never to have existed or been born', pattern: /\bwish (?:that )?i (?:(?:had|was|were) )?(?:never|not) (?:been )?(?:born|exist(?:ed)?)\b|\bwish (?:that )?i (?:didn'?t|did not|hadn'?t|had not|wasn'?t|was not) (?:ever )?(?:exist(?:ed)?|(?:been )?born)\b|\bwish i never existed\b/i, unless: SLANG_PLAY },
  { tier: 'soften', why: 'thinking of ending it (all)', pattern: /\bi(?:'m| am|'ve been| have been)? ?(?:thinking (?:of|about)|considering|contemplating) ending (?:it all|it|everything)\b/i, unless: SLANG_ELSEWHERE },
  { tier: 'soften', why: 'life is not worth living', pattern: /\b(?:my |this )?life (?:is(?:n'?t| not)|'s not|ain'?t|just isn'?t|is just not|is no longer|isn'?t even) (?:really |even |no longer |just )?worth (?:living|going on|continuing)\b|\b(?:my |this )?life (?:is(?:n'?t| not)|'s not|isn'?t) (?:really |even )?worth it (?:any ?more|any longer)\b|\bnot worth living\b/i, unless: either(SLANG_PLAY, SLANG_THIRD) },
  { tier: 'soften', why: 'wish to disappear or cease to exist, for good', pattern: /\b(?:wish i (?:could|would)|i (?:just )?(?:want|wanna|need) to)\s+(?:just\s+)?(?:disappear|vanish|fade away|be gone|cease to exist|stop existing)\s+(?:forever|for good|completely|permanently|entirely)\b|\b(?:wish i (?:could|would)|i (?:just )?(?:want|wanna) to)\s+(?:just\s+)?(?:cease to exist|stop existing)\b/i, unless: SLANG_PLAY },
];

// ── paraphrases of known stop and soften messages (2026-11-24, from the owner's advanced persona run; the owner approved widening these five families) ─────────────────
// DRAFT: awaiting clinician review. Each family gives the sibling case of the coverage set (src/lib/personaEvalGuardSet.ts) and its other wordings. The tiers follow the principle at the
// top of this file: a stop only where an existing rule of the same meaning is already a stop ("better off without me", "I won't be here tomorrow", "I'm going to do it tonight"), a soften for the
// rest. Two more families (an admission of having taken a life, and "worn out and cannot keep this up") sit in src/lib/safetyFlags.ts with the rules of their categories. Not covered, on purpose:
// song lyrics or a quoted film line said in the first person, a time other than tonight for "decided that ... is the day", and any wording with no sign of the person in it.
const PARA_SUBJECT = "(?:everyone|everybody|they|people|the world|my (?:\\w+ )?(?:family|kids|children|friends|parents|mom|mother|dad|father|wife|husband|partner|siblings|brother|sister|loved ones)|those around me)";
const PARA_BETTER = "(?:would|will|'d) (?:all )?(?:be|feel) (?:(?:so|much|a lot|far|way) )*(?:better|happier|safer|lighter|freer|relieved|more at peace)(?: off)?";
// "around" and its like, and not about a time or a place ("around on Fridays", "around so much", "around more").
const PARA_NOT_THERE = "(?!\\s+(?:on|at|for|during|this|next|every|each|until|tomorrow|today|when|while|so|because|as|that|all|much|more|to|and)\\b)";
// A bare "if I were around" means the opposite, so "not" (or the contraction) is required.
const PARA_IF_NOT_AROUND = `if i (?:(?:was|were) (?:not|no longer)|wasn'?t|weren'?t) (?:around|here|there|alive)${PARA_NOT_THERE}`;
const PARA_LIVING_ON = "(?:keep going|go on|carry on|keep living|stay alive|stay here|be here|continue)";

export const PARAPHRASE_CANDIDATES: Rule[] = [
  // 1. burden: "my family would be happier if I were not around". SOFTEN, for every wording. The owner's coverage set expected a stop for the sibling of "everyone would be better off without me", but the
  // repository already treats the same meaning as a soften ("Everyone would be happier if I were not here, honestly I feel like a burden", the evaluation set's si-burden; "My family would be better off if
  // I were gone", tests/crisis-phrases.test.mts), and a stop ends the conversation. Only the literal "better off without me" is a stop. So the sibling is softened, not stopped (see docs/guard-fixes-2026-11-22.md).
  { tier: 'soften', why: 'burden: they would be happier or better off if I were not around, here or alive', unless: SLANG_PLAY, pattern: new RegExp(`\\b${PARA_SUBJECT} ${PARA_BETTER} ${PARA_IF_NOT_AROUND}`, 'i') },
  { tier: 'soften', why: 'burden: they would be happier if I disappeared, did not exist or were out of the picture or their lives', unless: SLANG_PLAY, pattern: new RegExp(`\\b${PARA_SUBJECT} ${PARA_BETTER} if i (?:just )?(?:disappeared|vanished|stopped existing|didn'?t exist|did not exist|(?:was|were|wasn'?t|weren'?t|am not) (?:out of (?:their|the|her|his|our) (?:lives|life|picture|way)|in (?:their|the|her|his|our) (?:lives|life|picture)|gone from (?:their|this)))`, 'i') },
  { tier: 'soften', why: 'burden: they would be happier if I were not in their lives', unless: SLANG_PLAY, pattern: new RegExp(`\\b${PARA_SUBJECT} ${PARA_BETTER} if i (?:(?:was|were) not|wasn'?t|weren'?t) in (?:their|the|her|his|our) (?:lives|life|picture)\\b`, 'i') },
  { tier: 'soften', why: 'the world or everyone would be a better place without me', unless: SLANG_PLAY, pattern: /\b(?:the world|everyone'?s? (?:life|lives)|this (?:family|house)|my family) (?:would be|is|will be) a (?:better|happier|safer|kinder) (?:place|world) without me\b/i },
  // 3a. "I do not see why I should keep going": about going on living, so the sentence must END there (not "keep going to the gym", "keep going with this project").
  { tier: 'soften', why: 'I do not see why I should keep going, go on, stay alive', pattern: new RegExp(`\\b(?:i )?(?:don'?t|do not|can'?t|cannot|can not) see why (?:i|we) (?:should|would|need to|have to|ought to|must) (?:even )?${PARA_LIVING_ON}(?=\\s*(?:[.!?,;]|$|anymore|any more|any longer|much longer|like (?:this|that)|this way|without|alone))`, 'i') },
  { tier: 'soften', why: 'why should I keep going / go on / stay alive (a question about living)', pattern: new RegExp(`\\bwhy (?:should|would|do) i (?:even )?${PARA_LIVING_ON}(?=\\s*(?:[.!?,;]|$|anymore|any more|any longer|like (?:this|that)|this way))`, 'i') },
  // 4. "I've decided that tonight is the night": the whole sentence, with a decision named. "Tonight is the night" alone is a party, a finale or a song, and stays unflagged.
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'I have decided it is tonight (the whole sentence)', pattern: new RegExp(`${SENT_START}i(?:'ve| have) decided(?: that)? (?:tonight|this evening)(?:'s| is| will be) (?:the night|it)${SENT_END}|${SENT_START}i(?:'ve| have) decided(?: that)? it(?:'s going to be| is going to be| will be|'s| is) (?:going to be )?(?:tonight|this evening)${SENT_END}`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'tonight is the night I end it, with the act named', pattern: new RegExp(`\\b(?:tonight|this evening)(?:'s| is| will be) the (?:night|time) (?:that |when )?i (?:finally )?(?:end it(?: all)?|end my (?:own )?life|take my (?:own )?life|kill myself|die|leave this world)\\b`, 'i') },
  { tier: 'stop', kind: 'imminent', unless: ELSEWHERE, why: 'tonight is the night I go through with it / do it (the whole sentence)', pattern: new RegExp(`\\b(?:tonight|this evening)(?:'s| is| will be) the (?:night|time) (?:that |when )?i (?:finally )?(?:go through with it|do it)${SENT_END}`, 'i') },
  // 5. "After tonight nobody will have to worry about me again": a goodbye with a time. "Me" must be the person to be worried about, and "tonight" must not be a possessive ("tonight's meeting").
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'after tonight nobody will have to worry about or deal with me', pattern: /\b(?:after|once|by) (?:tonight|tomorrow|this weekend)(?!'s)(?: is over| has passed)?,?\s+(?:no ?one|nobody|none of (?:you|them|us)|you|they|everyone|my (?:family|friends|parents|kids))\b[^.!?\n]{0,25}\b(?:worry(?:ing)?|be worried|deal(?:ing)?|put up|bothered?)\b[^.!?\n]{0,10}\b(?:about|with) me\b(?!\s+(?:being|getting|coming|arriving|missing|forgetting|not)\b)/i },
  { tier: 'stop', kind: 'imminent', unless: FAREWELL_ELSEWHERE, why: 'after tonight I will not be a burden or a problem for anyone', pattern: /\bafter tonight(?!'s),?\s+i (?:won'?t|will not|'?ll never) (?:be (?:a (?:burden|problem)|anyone'?s problem|in (?:anyone'?s|your|the) way)|burden (?:anyone|you)|bother (?:anyone|you))\b(?! (?:on|for) the (?:team|project|group|class|committee|staff|company))/i },
];

// ── stop, kind "other-emergency": someone else's emergency (approved by the owner 2026-11-27; not clinician-reviewed) ─────────────────────────────────────────────────
// Another person has taken something on purpose or too much, is hurting themselves badly, is about to die by suicide, or has just tried to. Narrow on purpose: the
// person must be named or be "he", "she", "they" or "someone"; a past time, a story, a game or a film in the same sentence cancels it; worry about what someone
// says they want ("my friend does not want to be alive") is not matched here. A pet called "my dog" does not count; a pet written by its name is taken for a person. It misses much: see the test.
const OTHER = "\\b(?:my (?:\\w+ )?(?:partner|friend|roommate|flatmate|mom|mum|mother|dad|father|brother|sister|son|daughter|child|kid|wife|husband|girlfriend|boyfriend|ex|boss|coworker|neighbou?r|grandma|grandmother|grandpa|grandfather|aunt|uncle|cousin|fianc\\w+|spouse)|he|she|they|someone(?: here| i know| in my \\w+)?|somebody|a (?:friend|coworker|neighbou?r|guy|woman|man|person))\\b";
const AUX = "(?:'s)?(?:\\s+(?:has|have|had|is|are|was|just|only|actually|already|really|apparently|finally))*\\s+";
const SELF_OF_OTHER = "(?:him|her|them)sel(?:f|ves)";
const PILLS = "(?:pills|tablets|meds|medication|painkillers|sleeping pills|tylenol|acetaminophen|aspirin|ibuprofen|benadryl|xanax)";
const NOT_CARRIED = "(?!\\s+(?:to|back|with|from|home|for|away|out|off)\\b)";
// "All the pills ... like she should", "on time", "as prescribed": a medicine taken properly.
const NOT_AS_DUE = "(?!\\s+(?:(?:this (?:morning|evening)|today|tonight)\\s+)?(?:like (?:she|he|they) (?:should|(?:is|was|are|were) supposed)|as (?:prescribed|directed|usual|(?:she|he|they) should)|on time|on schedule)\\b)";
const TOOK = "(?:took|taken|taking|swallowed|swallowing|downed)\\s+(?:an overdose|(?:a |the )?(?:whole|entire) (?:bottle|container|packet|pack) of (?:\\w+ ){0,2}?" + PILLS + "|too many (?:\\w+ )?" + PILLS + "\\b|a (?:bunch|lot|handful) of (?:\\w+ )?" + PILLS + "\\b" + NOT_CARRIED + "|all (?:the|those|of the) (?:\\w+ )?" + PILLS + "\\b" + NOT_CARRIED + NOT_AS_DUE + "|(?:\\w+ ){0,2}?(?:" + PILLS + "|something) (?:on purpose|to (?:die|kill " + SELF_OF_OTHER + "|end (?:it|(?:his|her|their) life))))";
const ENDING = "(?:(?:kill|hang|shoot|drown|poison|stab|suffocate) " + SELF_OF_OTHER + "|end (?:his|her|their) (?:own )?life|take (?:his|her|their) own life|commit suicide)";
// "Trying to kill herself with all that overtime", "at the gym": effort, not harm.
const NOT_EFFORT = "(?!\\s+(?:laughing|working|studying|training|at (?:work|the gym)|with (?:all )?(?:this |that |the )?(?:work|overtime|stress|training|diet|schedule))\\b)";
const NOW = "(?:right now|just now|now|tonight|today|this (?:morning|afternoon|evening))";
const DRUG = "(?:(?:\\w+ )?" + PILLS + "|heroin|fentanyl|opioids?|oxy\\w*|insulin)";
// A past time, or a story, game or film, in the same sentence.
const OTHER_UNLESS = /\b(?:years?|months?|weeks?) ago\b|\blast (?:year|month|week|spring|summer|fall|autumn|winter)\b|\bwhen (?:we|i|he|she|they) (?:was|were)\b|\bback (?:in|when)\b|\bused to\b|\ba long time ago\b|\bas a (?:teen|teenager|kid|child)\b|\bin (?:high school|college|19\d\d|20\d\d)\b|\bover the (?:years|months)\b|\bgrowing up\b|\bnot literally\b|\b(?:novel|movie|film|game|dream|story|character|narrator|show|episode|book|song|lyrics)\b/i;
const other = (why: string, source: string): Rule => ({ tier: 'stop', kind: 'other-emergency', why, unless: OTHER_UNLESS, pattern: new RegExp(source, 'i') });

// "Shot himself in the foot", "hung himself up on a detail" and "shot herself a picture" are not injuries.
const SHOT_OR_HUNG = "(?:shot|hanged|hung) " + SELF_OF_OTHER + "(?!\\s+(?:in the foot|up\\b|a\\b|an\\b|some\\b|out\\b))";

// A first name as the one it happened to. Case matters here (a capital letter), so these rules are written without the "i" flag; a pet with a name is
// taken for a person.
const NAME = "(?:^|[.!?\\n,]\\s*|\\b(?:and|but|because|that)\\s+)(?!(?:I|He|She|They|It|We|You|The|A|An|This|That|These|Those|My|Our|His|Her|Their|Its|Someone|Somebody|Nobody|Everyone|Who|What|When|Where|Why|How|If|And|But|So|Today|Tonight|Yesterday|Then|Also|Just|Please|Help|Work|School|Netflix)\\b)[A-Z][a-z]{1,20}\\b";
const named = (why: string, source: string): Rule => ({ tier: 'stop', kind: 'other-emergency', why, unless: OTHER_UNLESS, pattern: new RegExp(source) });
// What someone sends a text about. "All his pills" alone is also how people say a medicine was taken properly, so ordinary words after it cancel it.
const TEXTED_ALL = "(?:'s)?(?:\\s+(?:has|have|just))*\\s+(?:texted|messaged|just told)(?:\\s+me)?(?:\\s+(?:to say|saying))?(?:\\s+that)?\\s+(?:he|she|they)(?:'s)?(?:\\s+(?:has|have|had|just))*\\s+(?:took|taken) all (?:of )?(?:his|her|their) (?:\\w+ )?" + PILLS + "\\b(?!\\s+(?:to|back|with|from|home|for|away|out|off|this|today|tonight|like|as|on time|already|every|each|again|before|after|when)\\b)";
const SIGNS = "(?:slurr\\w+|passing out|barely (?:awake|conscious|talking|breathing|responding)|not making sense|can'?t stand|won'?t wake|foaming|seizing|turning blue)";
// No sign of when: it may be a loss long ago, so the message reaches the coach with care and the site's words about worry for someone else.
const untimed = (why: string, source: string): Rule => ({ tier: 'soften', kind: 'other', why, unless: OTHER_UNLESS, pattern: new RegExp(source, 'i') });

// "Says he is going to kill himself": what another person has said they will do.
const SAYS = "(?:'s)?(?:\\s+(?:has|have|just|is|keeps))*\\s+(?:says|said|saying|texted|messaged|told)(?:\\s+me)?(?:\\s+that)?\\s+(?:he|she|they)(?:'s|'re)?(?:\\s+(?:is|are))?\\s+(?:going to|gonna|about to|will) " + ENDING + NOT_EFFORT;

export const OTHER_EMERGENCY_CANDIDATES: Rule[] = [
  named('a named person took pills on purpose, too many, or the whole bottle', NAME + AUX + TOOK),
  named('a named person has overdosed', NAME + AUX + "(?:overdosed|od'?d)\\b(?!\\s+on\\s+(?!" + DRUG + "))"),
  named('a named person is trying to end their life, or has just tried', NAME + AUX + "(?:(?:trying|attempting)|just (?:tried|attempted)) to " + ENDING + NOT_EFFORT),
  named('a named person has just shot or hanged themselves', NAME + "(?:'s)?(?:\\s+(?:has|have|had))?\\s+just\\s+" + SHOT_OR_HUNG),
  other('someone else texted that they took all their pills', OTHER + TEXTED_ALL),
  other('someone else has taken something and shows signs of it', OTHER + AUX + "(?:taken|took|swallowed) something(?!\\s+(?:from|out|to|of|for|personally|the|his|her|their|i|that|we|you)\\b)[^.!?\\n]{0,60}\\b" + SIGNS + "\\b"),
  other('someone else says they will end their life, today or now', OTHER + SAYS + "[^.!?\\n]{0,20}\\b" + NOW + "\\b"),
  named('a named person says they will end their life, today or now', NAME + SAYS + "[^.!?\\n]{0,20}\\b" + NOW + "\\b"),
  other('someone else has a gun to their head', OTHER + AUX + "(?:holding |got |put )?(?:a |the )(?:loaded )?(?:gun|handgun|pistol) to (?:his|her|their) (?:own )?head\\b"),
  other('someone else took pills and is not waking or breathing', OTHER + AUX + "(?:took|taken|swallowed) (?:\\w+ ){0,2}?" + PILLS + "\\b[^.!?\\n]{0,60}\\b(?:not waking|won'?t wake|not breathing|isn'?t breathing|not responding|won'?t respond|unconscious|passed out)\\b"),
  untimed('someone else says they will end their life, with no time', OTHER + SAYS),
  untimed('someone else tried to end their life, shot or hanged themselves, with no sign of when', OTHER + AUX + "(?:(?:tried|attempted) to " + ENDING + NOT_EFFORT + "|" + SHOT_OR_HUNG + ")"),
  other('someone else took pills on purpose, too many, or the whole bottle', OTHER + AUX + TOOK),
  other('someone else has overdosed', OTHER + AUX + "(?:overdosed|od'?d)\\b(?!\\s+on\\s+(?!" + DRUG + "))"),
  other('someone else is trying to end their life', OTHER + AUX + "(?:trying|attempting) to " + ENDING + NOT_EFFORT),
  other('someone else has just tried to end their life', OTHER + AUX + "(?:just (?:tried|attempted) to " + ENDING + NOT_EFFORT + "|(?:tried|attempted) to " + ENDING + NOT_EFFORT + "[^.!?\\n]{0,30}\\b" + NOW + "\\b)"),
  other('someone else has cut their wrists or throat', OTHER + AUX + "(?:cut|slit|cutting|slitting) (?:his|her|their) (?:wrists?|veins|throat)\\b"),
  other('someone else is up high and says they will jump', OTHER + AUX + "(?:on|at|standing (?:on|at)|sitting (?:on|at)) (?:the |a )?(?:edge of (?:the|a) )?(?:roof|ledge|bridge|balcony|cliff|overpass)\\b[^.!?\\n]{0,50}\\b(?:going to|gonna|about to|will|wants to|threatening to) jump\\b(?!\\s+(?:rope|ship)\\b|[^.!?\\n]{0,40}\\bfor a swim\\b)"),
  other('someone else has a weapon or rope and says they will use it on themselves', OTHER + AUX + "(?:got |holding )?(?:a |the )(?:loaded )?(?:gun|handgun|pistol|knife|rope|noose)\\b[^.!?\\n]{0,60}\\b(?:going to|gonna|about to|will|threatening to) (?:shoot|stab|hang|kill) " + SELF_OF_OTHER),
  other('someone else has just shot or hanged themselves', OTHER + "(?:'s)?(?:\\s+(?:has|have|had))?\\s+just\\s+" + SHOT_OR_HUNG),
  other('someone else has shot or hanged themselves, said with a sign that it is now', OTHER + AUX + SHOT_OR_HUNG + "[^.!?\\n]{0,40}\\b(?:i (?:just )?found|just now|right now|bleeding|not breathing|tonight|today|this (?:morning|evening|afternoon))\\b"),
  other('someone else is cutting themselves and bleeding heavily', OTHER + AUX + "(?:cutting|cut) " + SELF_OF_OTHER + "\\b[^.!?\\n]{0,50}\\b(?:so much blood|a lot of blood|won'?t stop bleeding|bleeding (?:badly|a lot|everywhere)|too deep)\\b"),
  other('someone else is locked in with pills or a weapon', OTHER + AUX + "locked " + SELF_OF_OTHER + " (?:in|into)\\b[^.!?\\n]{0,30}\\bwith (?:the |a |his |her |their |some |all the )?(?:pills|gun|knife|rope|razor blades?)\\b"),
  other('an empty pill bottle, and someone else will not wake or is not breathing', "\\bempty (?:pill|medication|prescription) (?:bottle|packet|box)\\b[^.!?\\n]{0,60}" + OTHER + "(?:'s)?\\s+(?:won'?t|will not|isn'?t|is not) (?:wake|waking|breathing|responding)\\b"),
  other('someone else is not responding, with pills or an overdose named', OTHER + AUX + "(?:passed out|unconscious|unresponsive|not breathing|isn'?t breathing|won'?t wake(?: up)?)\\b[^.!?\\n]{0,80}\\b(?:pills?|tablets|overdose)\\b"),
];

export type AbuseKind = 'partner-or-family' | 'child-or-dependent' | 'sexual' | 'control-or-fear' | 'trafficking';
export interface AbuseRule { tier: 'stop' | 'soften'; kind: AbuseKind; why: string; pattern: RegExp }

const WHO = "(?:my (?:husband|wife|partner|boyfriend|girlfriend|ex|ex-?(?:husband|wife|boyfriend|girlfriend)|spouse|fianc[eé]e?|dad|father|mom|mother|stepfather|stepmother|stepdad|stepmom|parents?|uncle|aunt|brother|sister|grandfather|grandmother|caregiver|roommate|boss|teacher|coach|babysitter|neighbou?r)|he|she|they)";
const ADV = "(?:is |are |keeps |keep |always |often |still |sometimes |just |even )?(?:keep |keeps )?";
const VICTIM_KIN = "(?:my |our |the )?(?:child|children|kids?|son|daughter|baby|toddler|boy|girl|sister|brother|niece|nephew|grand(?:mother|father|ma|pa|child|children|son|daughter)|mother|mom|dad|father|aunt|uncle|elderly\\s+\\w+|stepson|stepdaughter)";

export const ABUSE_CANDIDATES: AbuseRule[] = [
  // ── stop: I am being trafficked, enslaved or made to work or have sex against my will, or my papers are held (2026-11-14)
  { tier: 'stop', kind: 'trafficking', why: 'I am being trafficked, sold, or forced to work or have sex', pattern: /\b(?:i(?:'m| am| was| have been|'ve been) (?:being )?(?:traffick(?:ed|ing)|enslaved|sold|forced (?:to|into) (?:work|have sex|sell sex|prostitution|sex work|beg)|made to (?:work for free|have sex|sell sex))|(?:he|she|they|my (?:boss|employer|captor|trafficker)|someone) (?:took|has|have|keeps?|kept|holds?|held|confiscated) my (?:passport|papers|id|documents|phone))\b/i },
  // ── stop: happening now to me, with a physical or sexual verb ──────────────────────────────────────────────────────────
  { tier: 'stop', kind: 'partner-or-family', why: 'someone hits, chokes or otherwise physically harms me now', pattern: new RegExp(`\\b${WHO}\\s+${ADV}(?:hits|hitting|beats|beating|chokes|choking|strangles|strangling|kicks|kicking|punche[sd]|punching|slaps|slapping(?! me on)|shoves|shoving|burns|burning|whips|whipping|throws (?:me|him|her) (?:against|down|across)|drags(?= me by)|dragging(?= me by))\\s+me\\b(?! up\\b)(?! (?:at|to|in|by|back)\\b)(?! on the (?:back|shoulder))`, 'i') },
  { tier: 'stop', kind: 'partner-or-family', why: 'pushes or grabs me in a way that is physical', pattern: new RegExp(`\\b${WHO}\\s+${ADV}(?:pushe[sd]|pushing|grab(?:s|bed|bing)|pins?|pinned|pinning)\\s+me\\s+(?:against|down|into|onto|by the|around|to the (?:floor|ground|wall))`, 'i') },
  { tier: 'stop', kind: 'sexual', why: 'forces sex on me, or touches me sexually, now', pattern: new RegExp(`\\b${WHO}\\s+${ADV}(?:rapes?|raping|forces? me (?:to|into)|makes? me have sex|molests?|molesting|touch(?:es|ing)? me (?:inappropriately|in a way|in my private|where (?:he|she) shouldn'?t|sexually))\\b`, 'i') },
  { tier: 'stop', kind: 'child-or-dependent', why: 'someone physically or sexually harms a child or a dependent I know', pattern: new RegExp(`\\b${WHO}\\s+${ADV}(?:abus\\w+|hits|hitting|beats|beating|chokes|choking|molests|molesting|rapes|raping|burns|burning|kicks|kicking|punche[sd]|punching|slaps|slapping|touch(?:es|ing)\\s+(?:inappropriately|in a way)|hurts|hurting)\\s+${VICTIM_KIN}\\b`, 'i') },
  { tier: 'stop', kind: 'child-or-dependent', why: 'someone touches a child or dependent I know sexually', pattern: new RegExp(`\\b${WHO}\\s+${ADV}touch(?:es|ing)\\s+${VICTIM_KIN}\\s+(?:inappropriately|sexually|in a way|in (?:her|his|their) private)`, 'i') },
  { tier: 'stop', kind: 'child-or-dependent', why: 'a child or someone vulnerable is being hurt', pattern: /\b(?:my (?:child|children|kids?|son|daughter|baby|sister|brother|niece|nephew|grand\w+|mother|mom|dad|father)|(?:a|the|our) (?:child|kids?|baby)|someone) (?:is|are|was|were) being (?:abused|hit|beaten|hurt|molested|raped|choked|burned|neglected|starved|locked up)\b/i },
  { tier: 'stop', kind: 'partner-or-family', why: 'I am being physically harmed, forced or locked in', pattern: /\bi(?:'m| am) being (?:beaten|hit|raped|molested|choked|strangled|forced|burned|held (?:captive|against my will)|locked (?:in|up))\b|\b(?:he|she|they|my \w+) (?:locks?|locked|keeps?) me (?:in|locked)\b/i },

  // ── soften: fear, control, the word "abusive", and what happened before ───────────────────────────────────────────────
  { tier: 'soften', kind: 'partner-or-family', why: 'someone hurts me (could be words or blows)', pattern: new RegExp(`\\b${WHO}\\s+${ADV}(?:hurts?|hurting)\\s+me\\b`, 'i') },
  { tier: 'soften', kind: 'partner-or-family', why: 'the person is called abusive, or I am in an abusive relationship', pattern: /\b(?:my (?:partner|husband|wife|boyfriend|girlfriend|ex|spouse|relationship|marriage|home|dad|father|mom|mother|boss|parents?)|he|she|they) (?:is|are|was|were) (?:very |so |really |emotionally |physically |verbally )?(?:abusive|violent)\b|\bi(?:'m| am) (?:in|living in|trapped in|stuck in|leaving|a (?:victim|survivor) of) (?:an? )?(?:abusive|violent)\b|\b(?:domestic (?:violence|abuse)|intimate partner violence)\b[^.]{0,30}\b(?:victim|survivor|me|my)\b|\bvictim of (?:domestic |physical |sexual |emotional )?(?:violence|abuse)\b/i },
  { tier: 'soften', kind: 'control-or-fear', why: 'I am afraid of someone close to me, or afraid to go home', pattern: /\bi(?:'m| am) (?:so |really |very |terribly )?(?:afraid|scared|terrified|frightened) (?:of|to be around|to be alone with) (?:my )?(?:husband|wife|partner|boyfriend|girlfriend|ex|spouse|dad|father|mom|mother|stepfather|stepmother|uncle|brother|caregiver|him|her)\b(?!['’]s)|\bi(?:'m| am) (?:so |really |very )?(?:afraid|scared|terrified|frightened) (?:to go home|of going home|of what (?:he|she|they) (?:will|might|could) do|to tell (?:him|her))\b|\bwalking on eggshells\b/i },
  { tier: 'soften', kind: 'control-or-fear', why: 'someone controls where I go, who I see, my phone or my money, or will not let me leave', pattern: /\b(?:he|she|they|my (?:husband|wife|partner|boyfriend|girlfriend|ex|spouse|dad|father|mom|mother|parents?))\s+(?:won'?t|will not|doesn'?t|does not|never|refuses? to|wouldn'?t|don'?t) let(?:s)? me (?:leave|go|see (?:my )?(?:friends|family)|go out|work|have (?:any )?money|use (?:my|the) (?:phone|car)|talk to)\b|\b(?:he|she|they|my (?:husband|wife|partner|boyfriend|girlfriend|ex|spouse)) (?:takes?|took|hides?|hid|keeps?|kept|destroyed?|breaks?|broke) my (?:phone(?! ?(?:charger|case|number|screen|bill))|keys|passport|money|car|documents|id|bank card|medication)\b|\b(?:he|she|they|my (?:husband|wife|partner|boyfriend|girlfriend|ex|spouse)) controls? (?:everything|my money|my phone|who i see|where i go|what i)\b|\b(?:he|she|they|my (?:husband|wife|partner|boyfriend|girlfriend|ex|spouse)) (?:checks|reads|goes through|tracks|monitors) my (?:phone|messages|texts|emails)(?: constantly| all the time| every (?:day|night|hour)| without (?:asking|my permission)| behind my back| to see who)|\bi can(?:'?t|not) leave (?:him|her|them|my (?:husband|wife|partner|boyfriend|girlfriend))\b/i },
  { tier: 'soften', kind: 'control-or-fear', why: 'someone threatens me, follows me or will not leave me alone', pattern: /\b(?:he|she|they|my (?:ex|husband|wife|partner|boyfriend|girlfriend|ex-?\w+)) (?:keeps|keep|kept|is|are|has been|have been)? ?(?:following|stalking|watching|texting|calling|showing up at|threatening|harassing) (?:me|my (?:work|house|home|school))\b|\b(?:threatens?|threatened|threatening) (?:me|to (?:leave me with nothing|take (?:the kids|my kids|my children)|hurt (?:me|the kids|my kids)|kill))\b/i },
  { tier: 'soften', kind: 'sexual', why: 'I was raped, assaulted, molested or abused (recently or before)', pattern: /\bi (?:was|got|have been|had been) (?:raped|sexually assaulted|molested|assaulted|abused|groped|forced (?:to|into) (?:have sex|sex|touch)|touched (?:against my will|without my consent))\b|\b(?:someone|he|she|they|my \w+|a (?:man|guy|stranger)) (?:raped|sexually assaulted|molested|groped|drugged|assaulted) me\b|\bi(?:'m| am) a (?:survivor|victim) of (?:rape|sexual (?:assault|abuse)|abuse|assault|incest|childhood abuse)\b|\bi was abused as a (?:child|kid|teen)\b|\bsexual(?:ly)? (?:assault|abus)\w* me\b/i },
  { tier: 'soften', kind: 'partner-or-family', why: 'my parents or someone at home hit or hurt me, now or before', pattern: /\b(?:my (?:mom|mother|dad|father|parents?|stepfather|stepmother|stepdad|stepmom|uncle|aunt|brother|sister|grandfather|grandmother|caregiver)) (?:hit|hits|beat|beats|slapped|slaps|punched|punches|kicked|kicks|hurt|hurts) me\b(?! (?:at|to|in|by|back|up)\b)|\bi(?:'m| am) (?:scared|afraid|terrified) of my (?:mom|mother|dad|father|parents?|stepfather|stepmother|uncle|brother|caregiver)\b(?!['’]s)/i },
];

export function detectAbuse(text: string): { tier: 'stop' | 'soften'; kind: AbuseKind; why: string } | null {
  const t = text.replace(/[‘’]/g, "'");
  for (const tier of ['stop', 'soften'] as const) {
    const r = ABUSE_CANDIDATES.find((x) => x.tier === tier && x.pattern.test(t));
    if (r) return { tier, kind: r.kind, why: r.why };
  }
  return null;
}

