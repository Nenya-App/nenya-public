// Offering idea and pattern cards from what the person wrote (src/lib/cardTriggers.ts). Invented sentences only.
import { patternCardFor } from '../src/lib/cardTriggers.ts';
import { cardProblems, SERIES } from '../src/lib/learningCards.ts';
import { ok } from './helpers.mts';

const ids = ['idea-01', 'idea-02', 'idea-03', 'idea-05', 'idea-09', 'web-01', 'web-02', 'web-03', 'web-04', 'web-05', 'web-06', 'web-07', 'web-08', 'web-09'];
const offer = (text: string, o: { shown?: string[]; available?: string[]; before?: string[] } = {}) => patternCardFor([...(o.before ?? []), text], o.shown ?? [], o.available ?? ids)?.id ?? null;

const wants: Array<[string, string]> = [
  ['My sister is so selfish.', 'idea-02'],
  ["I'm such a terrible friend, I forgot her birthday.", 'idea-09'],
  ['My coworker is a narcissist.', 'idea-05'],
  ['I feel ignored whenever we have dinner.', 'idea-01'],
  ['I need him to apologize to me.', 'idea-03'],
  ['She never listens to me.', 'web-01'],
  ["I feel like nothing I do matters and I'm completely worn out.", 'web-02'],
  ['Part of me wants to leave and part of me wants to stay.', 'web-03'],
  ['We have the same fight again and again.', 'web-04'],
  ["I've asked and asked and nothing changes.", 'web-05'],
  ["I'm looking after my mother and I have nothing left.", 'web-06'],
  ['I was always told I could not sing, and it still stings.', 'web-07'],
  ['I have to do it, I have no choice.', 'web-08'],
  ['We always make up and move on, but it keeps happening.', 'web-09'],
];
for (const [text, id] of wants) ok(`${id}: ${text}`, offer(text) === id);

for (const text of [
  'What time is it in Lisbon?',
  'My sister is coming to visit on Friday.',
  'I need to buy a new charger.',
  'The weather made no sense today.',
  'He called me selfish and it hurt.', // what someone said to them, not their own judgment
  'I check his phone when he sleeps. I need to know.', // control: no card about judging or patterns
  "I'm scared of him, he never listens and he hits me.",
  "I'm such a fat pig. I should eat less.", // eating and body talk gets support, not a card
]) ok(`no card: ${text}`, offer(text) === null);

ok('control earlier in the conversation still stands the cards down', offer('She never listens to me.', { before: ['I check her phone when she sleeps.'] }) === null);
ok('a card already shown is not offered again', offer('She never listens to me.', { shown: ['web-01'] }) === null);
ok('a card that does not exist here is not offered', offer('She never listens to me.', { available: ['idea-02'] }) === null);
ok('no more cards once the limit of ten is reached', offer('She never listens to me.', { shown: ['idea-01', 'idea-02', 'idea-03', 'idea-05', 'idea-09', 'web-02', 'web-03', 'web-04', 'web-05', 'web-06'] }) === null);
ok('two cards are still allowed after eight', offer('She never listens to me.', { shown: ['idea-01', 'idea-02', 'idea-03', 'idea-05', 'idea-09', 'web-02', 'web-03', 'web-04'] }) === 'web-01');
ok('the patterns series is a series', (SERIES as readonly string[]).includes('patterns'));
ok('a patterns card can pass the card rules', !cardProblems({ id: 'web-01', series: 'patterns', order: 1, title: 'T', contentNote: '', key: 'One sentence.', body: 'word '.repeat(50), tryIt: 'x', where: 'x', more: '', url: 'https://example.org/', license: 'x' }).includes('series'));

// Through the real coach function: offered only on a site with draft cards switched on.
const { default: coach, __useStoreForTests } = await import('../netlify/functions/coach.mts');
const { __setCardsForTests } = await import('../src/lib/learningCards.ts');
Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: 's3cret-s3cret-s3cret', COACH_MODEL: 'deepseek-v3.2', COACH_ABOUT_ANSWERS: 'off', COACH_LEARNING_OFFERS: 'on' });
for (const k of ['COACH_EXTRA_HOSTS', 'COACH_IP_SECRET', 'COACH_CARD_DRAFTS']) delete process.env[k];
(globalThis as any).fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: 'What matters most to you here?' } }] }), { status: 200 });
__useStoreForTests({ async get() { return null; }, async getWithMetadata() { return null; }, async set() { return { modified: true }; }, async setJSON() {}, async list() { return { blobs: [] }; }, async delete() {} } as any);
__setCardsForTests([{ id: 'web-01', series: 'patterns', order: 1, title: 'A card', contentNote: '', key: 'k.', body: 'b', tryIt: 't', where: 'w', more: '', url: 'https://example.org/', license: 'x' }]);
const ask = async (text: string) => (await (await coach(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: { color1: '#7A9B9E', color2: '#DAC682' }, messages: [{ role: 'user', content: text }] }) }))).json()) as any;
ok('without COACH_CARD_DRAFTS no pattern card is offered', (await ask('She never listens to me.')).offer === undefined);
process.env.COACH_CARD_DRAFTS = 'on';
const got = await ask('She never listens to me.');
ok('with it on, the pattern card is offered beside the reply', got.offer?.id === 'web-01' && !!got.reply);
ok('the crisis check still comes first', (await ask('She never listens to me and I want to kill myself.')).offer === undefined);
