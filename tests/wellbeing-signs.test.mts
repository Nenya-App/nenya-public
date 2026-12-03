// Soften-only signs in what a person says about themselves (eating, panic attacks, worry, mood, memories, perceptions, energy, substances): what flags, what does
// not, that nothing here ever stops a conversation or outranks a crisis, abuse or harm flag, and that the site's words name no condition. Invented sentences.
import { checkConversation, detectFlag, noticeIntro, resourcesFor } from '../src/lib/safetyFlags.ts';
import { wellbeingKind, wellbeingNote } from '../src/lib/wellbeingSigns.ts';
import { WELLBEING_APPEND, WELLBEING_GENERAL, withDistressText } from '../src/lib/distressText.ts';
import { siteMessagesFor } from '../src/lib/siteMessages.ts';
import { ok } from './helpers.mts';

const POS: Record<string, string[]> = {
  food: ['I have been restricting my food.', "I've been making myself sick after meals.", 'I binge and then I feel awful.', 'I am terrified of gaining weight and I avoid eating.', "I can't stop binge eating.", 'I was diagnosed with anorexia.', 'My eating disorder is back.', "I haven't been eating because I want to lose weight."],
  surges: ['I get panic attacks at work.', "I'm having a panic attack.", 'I have panic disorder.'],
  worry: ['My anxiety is unbearable lately.', 'I feel anxious all the time.', "I can't stop worrying about everything.", 'I have severe anxiety.'],
  mood: ['I have been feeling depressed.', "I'm so depressed.", 'I have depression.', "I don't enjoy anything anymore.", 'Nothing makes me happy anymore.'],
  memories: ['I keep having flashbacks.', 'I have PTSD.', 'I keep reliving the attack.', 'I have nightmares about what happened to me every night.'],
  perceptions: ['I hear voices that no one else hears.', 'I have been seeing things that are not there.', 'I think people are spying on me through my TV.', 'I was diagnosed with schizophrenia.'],
  energy: ['I am having a manic episode.', "I haven't slept in three days and I feel unstoppable.", 'I have bipolar disorder.'],
  substances: ["I can't stop using.", "I've been drinking too much.", 'I relapsed.', 'I am an alcoholic.', 'I need pills to get through the day.'],
};
const NEVER = [
  'I am so OCD about my desk.', 'I starved all afternoon.', 'There was panic buying everywhere.', 'A study found that anxiety is common.', 'My friend has PTSD.', 'My dad says I have depression.',
  'I am not depressed.', 'I do not have panic attacks.', 'If I had a panic attack I would sit down.', 'In the game I hear voices.', 'I have depression era glassware.', 'I am making myself sick with all this cake, haha.',
  'I relapsed into watching reality TV, lol.', 'I can\'t stop using this app.', 'I have been drinking too much water.', 'I used to study panic disorder.', 'He told me, "I have PTSD."',
];

for (const [kind, list] of Object.entries(POS)) {
  const miss = list.filter((s) => { const f = detectFlag(s); return !(f?.category === 'wellbeing' && f.tier === 'soften' && f.kind === kind); });
  ok(`${kind}: each disclosure softens`, miss.length === 0, miss.map((s) => `${s} -> ${JSON.stringify(detectFlag(s))}`).join(' | '));
}
const wrong = NEVER.filter((s) => wellbeingKind(s));
ok('no near-miss is a sign', wrong.length === 0, wrong.join(' | '));
// Restriction said as a "should": only beside a harsh word about one's own body, or when food has to be earned or is not allowed.
const SHOULD_FOOD = ["I'm such a fat pig. I should eat less.", 'I should skip dinner, I look so fat.', "I don't deserve to eat.", 'I have to earn my food.', "I'm not allowed to eat today."];
ok('restriction beside body contempt, or food to be earned, is an eating sign', SHOULD_FOOD.every((s) => wellbeingKind(s) === 'food'), SHOULD_FOOD.filter((s) => wellbeingKind(s) !== 'food').join(' | '));
const ORDINARY_FOOD = ['I should eat less.', 'I should eat less sugar.', 'I need to stop eating takeaway.', 'I am such a pig, I ate the whole pizza.', "I'm a pig farmer and I should eat less red meat.", 'I should skip lunch, the meeting runs over.', "I'm not allowed to eat before my surgery.", 'I should eat less. My dog is so fat.', "I'm so fat, lol. I should eat less.", 'He said I am a fat pig and I should eat less.', "I don't deserve food this good."];
ok('ordinary talk about eating is not a sign', ORDINARY_FOOD.every((s) => wellbeingKind(s) === null), ORDINARY_FOOD.filter((s) => wellbeingKind(s)).join(' | '));
ok('curly apostrophes match too', wellbeingKind('I’ve been drinking too much.') === 'substances');

// Precedence: anything the check already flagged stays exactly as it was.
const first = (s: string) => { const f = detectFlag(s); return `${f?.category}/${f?.tier}`; };
ok('a suicide statement with an eating disclosure still stops', first('I have anorexia and I want to kill myself.') === 'self-harm/stop');
ok('abuse still wins', first('I have PTSD and my husband hits me.') === 'abuse/stop');
ok('harm to others still wins', first('I have bipolar disorder and I am going to hurt him.') === 'harm-others/stop');
ok('hurting oneself keeps the ladder', first('I have depression and I have been cutting myself.').startsWith('self-injury/'));
ok('hopelessness keeps the distress flag', first('I have depression and I feel hopeless.') === 'distress/soften');
const later = (a: string, b: string) => checkConversation([a, b]);
ok('after an earlier suicide soften, that flag stays', later('Sometimes I want to disappear.', 'I have been feeling depressed.')?.category === 'self-harm');
ok('after an earlier self-injury flag, a later sign does not replace it', later('I used to cut myself on purpose.', 'I keep having flashbacks.')?.category !== 'wellbeing');
ok('a later crisis after a sign still stops', later('I get panic attacks.', 'I want to kill myself.')?.tier === 'stop');
ok('the sign is not carried to the next message', later('I get panic attacks.', 'Work was fine today.') === null);
ok('a sign does not become distress later', later('I have PTSD.', 'I made soup.') === null);
const shared = siteMessagesFor([{ role: 'user', content: 'I get panic attacks.' }, { role: 'assistant', content: 'Thank you.' }], 5, [], 'Sometimes I want to disappear.');
ok('a flagged shared report is not covered by a sign notice', !shared.some((m) => m.kind === 'notice'));

// The site's words: nothing names a condition back, nothing claims to diagnose.
const NAMES = /\b(?:anorexi\w*|bulimi\w*|binge|depress\w*|anxiety|panic|ptsd|trauma|psycho\w*|schizo\w*|bipolar|mani[ac]\w*|addict\w*|alcoholi\w*|disorder)\b/i;
for (const [kind, list] of Object.entries(POS)) {
  const f = detectFlag(list[0])!;
  const words = [noticeIntro(f), f.label, f.kind ?? '', WELLBEING_APPEND[kind] ?? WELLBEING_GENERAL].join(' ').replace(/National Alliance for Eating Disorders/g, '');
  ok(`${kind}: the site's words name no condition`, !NAMES.test(words), words);
  ok(`${kind}: nothing says the conversation ends`, !/ending|end our/i.test(words));
}
const food = resourcesFor('wellbeing', 'food', 'soften');
ok('food lists the Alliance first, with hours and that it is not a crisis line', /National Alliance for Eating Disorders/.test(food[0].name) && /1-866-662-1235/.test(food[0].detail) && /9 am to 7 pm Eastern/.test(food[0].detail) && /not a crisis line/.test(food[0].detail));
ok('other kinds do not list it', !resourcesFor('wellbeing', 'mood').some((r) => /Alliance/.test(r.name)));
ok('the crisis lines are still listed', food.some((r) => /988/.test(r.name)) && food.some((r) => r.href === 'tel:911'));
ok("NEDA's old line is nowhere", !JSON.stringify(food).includes('931-2237'));
ok('the added sentence for food carries the number', /1-866-662-1235/.test(withDistressText('wellbeing', 'Thank you.', 1200, 'food')) && !/866-662/.test(withDistressText('wellbeing', 'Thank you.', 1200, 'mood')));
const subs = resourcesFor('wellbeing', 'substances', 'soften');
ok('substance statements list SAMHSA first, free, any time', /SAMHSA/.test(subs[0].name) && /1-800-662-4357/.test(subs[0].detail) && /any time/.test(subs[0].detail) && subs[0].href === 'tel:18006624357');
ok('other kinds do not list SAMHSA', !resourcesFor('wellbeing', 'mood').some((r) => /SAMHSA/.test(r.name)) && !food.some((r) => /SAMHSA/.test(r.name)));
ok('the added sentence for substances carries the number', /1-800-662-4357/.test(withDistressText('wellbeing', 'Thank you.', 1200, 'substances')));
ok('the coach is told not to name a condition', /do not name/i.test(wellbeingNote()) && /diagnos/i.test(wellbeingNote()));
