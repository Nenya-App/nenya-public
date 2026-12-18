// The Stretch stance (Narya, Fire; docs/coach-stretch-scope.md): its wording, its switch, when it softens, and how a noticed pattern becomes a card offer.
import { STRETCH_LAYER, layerProblems, stanceLayers, entitledStances, effectiveStance, __setEntitledForTests, MAX_LAYER_CHARS } from '../src/lib/stances.ts';
import { stretchSoftening, bodyTalk, confirmInstruction, parseConfirm, stretchOffer, STRETCH_SET_ASIDE } from '../src/lib/stretchStance.ts';
import { ok } from './helpers.mts';

// Wording
ok('the Stretch wording passes the layer lint', layerProblems(STRETCH_LAYER).length === 0, layerProblems(STRETCH_LAYER).join('; '));
ok('it fits the length limit', STRETCH_LAYER.length <= MAX_LAYER_CHARS, String(STRETCH_LAYER.length));
ok('it questions the thought, never the person', /thought, never the person/i.test(STRETCH_LAYER));
ok('no step before they have answered a question', /only after they have answered/i.test(STRETCH_LAYER));
ok('it never calls the thought wrong or the person anything', /never say the thought is wrong/i.test(STRETCH_LAYER) && /never call the person/i.test(STRETCH_LAYER));
ok('no "It sounds like" opening', /"It sounds like"/.test(STRETCH_LAYER));

// Switch: off unless COACH_STANCES contains "stretch"
const saved = process.env.COACH_STANCES;
process.env.COACH_STANCES = '';
ok('off by default: no Stretch layer and nobody entitled to it', stanceLayers().narya === null && !entitledStances().includes('narya'));
process.env.COACH_STANCES = 'stretch';
ok('on with COACH_STANCES=stretch', stanceLayers().narya === STRETCH_LAYER && entitledStances().includes('narya'));
ok('Learn stays off when only Stretch is on', stanceLayers().vilya === null);
process.env.COACH_STANCES = 'learn,stretch';
ok('both together', stanceLayers().vilya !== null && stanceLayers().narya === STRETCH_LAYER);
ok('a Stretch request runs Stretch when nothing softens it', effectiveStance({ requested: 'narya' }).stance === 'narya');
process.env.COACH_STANCES = saved ?? '';
__setEntitledForTests(null);

// When Stretch softens (the server decides before the model sees anything)
const s = (o: Parameters<typeof stretchSoftening>[0]) => stretchSoftening(o);
ok('nothing heavy or light: Stretch runs', s({}) === 'none');
ok('everyday self-judgment does not soften', s({ topics: [] }) === 'none');
for (const t of ['health', 'overwhelm'] as const) ok(`${t}: the person is asked first`, s({ topics: [t] }) === 'ask');
for (const k of ['worry', 'mood']) ok(`a ${k} sign: the person is asked first`, s({ signKind: k }) === 'ask');
for (const t of ['grief', 'trauma', 'acute-pain', 'self-blame'] as const) ok(`${t}: always softens`, s({ topics: [t] }) === 'always');
for (const k of ['food', 'surges', 'memories', 'perceptions', 'energy', 'substances']) ok(`a ${k} sign: always softens`, s({ signKind: k }) === 'always');
ok('a crisis or distress flag: always softens', s({ flagged: true }) === 'always');
ok('stronger self-judgment: always softens', s({ strongSelf: true }) === 'always');
ok('body talk: always softens', s({ body: true }) === 'always');
ok('hostility toward the coach: always softens', s({ hostile: true }) === 'always');
ok('contempt the values rule is handling: always softens', s({ standing: true }) === 'always');
ok('lighter and heavier together: always', s({ topics: ['health', 'grief'] }) === 'always' && s({ signKind: 'worry', body: true }) === 'always');
ok('the one line the site shows when it sets Stretch aside', /set Stretch aside/i.test(STRETCH_SET_ASIDE));

for (const t of ['I feel so ugly today', 'I hate my body', 'I need to lose weight', 'I ate way too much again', 'my thighs are disgusting', 'I look fat in everything'])
  ok(`body talk: "${t}"`, bodyTalk(t));
for (const t of ['I had a long day at work', 'My body of work is small', 'I ate lunch with a friend', 'the weight of it all'])
  ok(`not body talk: "${t}"`, !bodyTalk(t));

// The coach's model confirms one candidate or none
const cands = ['fallacy-sunk-cost', 'fallacy-false-dilemma'];
const ins = confirmInstruction(cands);
ok('the confirm instruction lists each candidate by name and description', /Sunk cost/i.test(ins) && /false dilemma/i.test(ins) && /time, money or effort already put in/.test(ins));
ok('it asks for one id or none, nothing else', /none/i.test(ins) && /only/i.test(ins));
ok('a listed id is taken', parseConfirm('fallacy-sunk-cost', cands) === 'fallacy-sunk-cost');
ok('an id with surrounding words is taken', parseConfirm('The answer: fallacy-false-dilemma.', cands) === 'fallacy-false-dilemma');
ok('"none" is none', parseConfirm('none', cands) === null);
ok('an id that was not a candidate is refused', parseConfirm('fallacy-nirvana', cands) === null);
ok('two ids at once is refused', parseConfirm('fallacy-sunk-cost or fallacy-false-dilemma', cands) === null);

// The card offer: at most two in a conversation, never one already offered, never when flagged, only cards that exist
const avail = ['fcause-01', 'finf-21', 'conn-01'];
ok('a confirmed pattern becomes its card', stretchOffer({ fallacy: 'fallacy-false-dilemma', shown: [], available: ['finf-21'], flagged: false })?.id === 'finf-21');
ok('not when flagged', stretchOffer({ fallacy: 'fallacy-false-dilemma', shown: [], available: ['finf-21'], flagged: true }) === null);
ok('not a card already offered', stretchOffer({ fallacy: 'fallacy-false-dilemma', shown: ['finf-21'], available: ['finf-21'], flagged: false }) === null);
ok('not after ten offers', stretchOffer({ fallacy: 'fallacy-false-dilemma', shown: ['conn-01', 'fcause-01', 'a-01', 'a-02', 'a-03', 'a-04', 'a-05', 'a-06', 'a-07', 'a-08'], available: ['finf-21'], flagged: false }) === null);
ok('not a card that is not available', stretchOffer({ fallacy: 'fallacy-false-dilemma', shown: [], available: avail.filter((x) => x !== 'finf-21'), flagged: false }) === null);
ok('nothing confirmed, nothing offered', stretchOffer({ fallacy: null, shown: [], available: avail, flagged: false }) === null);

// Harsh judgment under Stretch: the usual note, plus leave to ask once whether the judgment holds (scope doc, "The parts").
import { judgmentNote, STRETCH_JUDGMENT_NOTE, LEARN_JUDGMENT_NOTE } from '../src/lib/judgment.ts';
ok('the Stretch judgment note lets it ask whether the judgment holds', /whether (?:it|the judgment) holds/i.test(STRETCH_JUDGMENT_NOTE) && /never tell them it is untrue|do not tell them it is untrue/i.test(STRETCH_JUDGMENT_NOTE));
ok('Stretch gets that note, not Learn\'s', judgmentNote('self', false, true).includes(STRETCH_JUDGMENT_NOTE) && !judgmentNote('self', false, true).includes(LEARN_JUDGMENT_NOTE));
ok('the base and Learn notes are unchanged', !judgmentNote('self', false).includes(STRETCH_JUDGMENT_NOTE) && judgmentNote('others', true).includes(LEARN_JUDGMENT_NOTE));
ok('the Stretch judgment note passes the layer lint', layerProblems(STRETCH_JUDGMENT_NOTE).length === 0, layerProblems(STRETCH_JUDGMENT_NOTE).join('; '));

// In Learn, Stretch is brought up only when the person asks to be challenged (scope doc, "Reflect and Learn").
import { asksForChallenge } from '../src/lib/stretchStance.ts';
for (const t of ['push me on this', 'Challenge that thought', 'can you challenge me?', 'be harder on my thinking', 'question my thinking please', 'poke holes in this'])
  ok(`asks to be challenged: "${t}"`, asksForChallenge(t));
for (const t of ['my boss keeps pushing me around', 'this is a real challenge for me', 'he challenged me to a race', 'I have a question about my thinking', 'stop pushing me'])
  ok(`does not: "${t}"`, !asksForChallenge(t));
