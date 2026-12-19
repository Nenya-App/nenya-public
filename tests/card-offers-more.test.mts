// More offers: the thinking cards' phrase rules, up to ten offers in a conversation and two under a reply, and the order when reasons agree. Invented sentences only.
import { patternCardsFor } from '../src/lib/cardTriggers.ts';
import { MAX_OFFERS, MAX_OFFERS_PER_TURN } from '../src/lib/learningOffer.ts';
import { FALLACY_FOR_THINKING_CARD, rankOffers } from '../src/lib/offerRanking.ts';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { ok } from './helpers.mts';

const think = ['idea-04', 'idea-07', 'idea-08', 'think-01', 'think-02', 'think-03', 'think-04', 'think-05', 'think-06', 'think-07', 'think-08', 'think-09', 'think-10'];
const ids = (text: string, o: { before?: string[]; shown?: string[] } = {}) => patternCardsFor([...(o.before ?? []), text], o.shown ?? [], think).map((c) => c.id);

ok('the limits are ten in a conversation and two under a reply', MAX_OFFERS === 10 && MAX_OFFERS_PER_TURN === 2);

const wants: Array<[string, string]> = [
  ['Whenever I bring it up he says it is what it is.', 'think-01'],
  ['She just says everything happens for a reason and drops it.', 'think-01'],
  ['I raised the dishes and her answer was what about when you left the door open.', 'think-02'],
  ['You are one to talk, I told him.', 'think-02'],
  ["He says he's just asking questions but it never stops.", 'think-03'],
  ['She keeps asking, no matter what I answer, and nothing is ever enough.', 'think-03'],
  ['He said he only meant the small thing, but then he goes back to the big claim the next day.', 'think-04'],
  ["That's not what I said, and she keeps arguing with it.", 'think-05'],
  ['He puts words in my mouth every time.', 'think-05'],
  ['When I raised my voice he told me to calm down and ignored the rest.', 'think-06'],
  ['They called me too emotional and never answered what I asked.', 'think-06'],
  ['Someone online said both sides deserve equal time on this.', 'think-07'],
  ['She came at me with a long list of points all at once and I could not answer them all.', 'think-08'],
  ["He says you're with us or against us.", 'think-09'],
  ['My team says either you agree with all of it or you are the problem.', 'think-09'],
  ['I want to hold a limit and still stay kind.', 'think-10'],
];
wants.push(
  ['I asked nicely and he still will not do it.', 'idea-04'],
  ['I asked her politely three times and she ignored it.', 'idea-04'],
  ['When I asked him to come, he said no and I felt crushed.', 'idea-04'],
  ['I have to do everything around here and I am sick of it.', 'idea-07'],
  ['I should call my mother every Sunday, but I resent it.', 'idea-07'],
  ['I had no choice, I could not say no to them.', 'idea-07'],
  ['I must always be the one who says yes, every time.', 'idea-07'],
  ['My friend lost her job and I do not know what to say to her.', 'idea-08'],
  ['I just wanted her to listen, and she kept trying to fix everything.', 'idea-08'],
  ['He said at least I still have my health.', 'idea-08'],
  ["I don't want advice, I just need someone to hear me.", 'idea-08'],
);
for (const [text, id] of wants) ok(`${id}: ${text}`, ids(text).includes(id));

for (const text of [
  'What time is it in Lisbon?',
  'We went to the market and bought apples.',
  'I just meant to say hello.', // "meant" alone is not the pattern
  'There are two sides to the river.',
  'My limit on sugar is one cup.',
  'I have to go to the dentist tomorrow at nine.', // an ordinary have-to with no pressure
  'I should buy milk on the way home.',
  'I need to buy a new charger.',
  'I asked the waiter for the bill.',
  'She said no thanks to dessert.',
  'I do not know what to say to the whole room at the wedding.', // not about a person in pain
  'I fixed the sink and it works now.',
]) ok(`no thinking card: ${text}`, ids(text).length === 0);

ok('"cannot take no" is read as a sign of control, so no card about requests is offered', ids('He cannot take no for an answer.').length === 0);
ok('control or fear stands the thinking cards down', ids('He told me to calm down.', { before: ['I check her phone when she sleeps.'] }).length === 0);
ok('signs about mood stand them down', ids("I feel hopeless and he told me to calm down.").length === 0);
ok('a card already shown is not offered again', !ids('He says it is what it is.', { shown: ['think-01'] }).includes('think-01'));
ok('every thinking card with a matching fallacy points at one that exists', Object.entries(FALLACY_FOR_THINKING_CARD).every(([c, f]) => think.includes(c) && FALLACIES.some((x) => x.id === f)));

// ranking
const c = (id: string, source: 'list' | 'phrase' | 'model') => ({ id, source, because: source });
const r1 = rankOffers([c('a', 'model'), c('b', 'phrase'), c('c', 'list')], []);
ok('a list match, then a phrase match, then a model-only match; two at most', r1.map((x) => x.id).join() === 'c,b' && r1.length === 2);
const r2 = rankOffers([c('a', 'model'), c('b', 'phrase'), c('a', 'phrase'), c('c', 'list')], []);
ok('a card two reasons agree on goes first and is marked', r2[0].id === 'a' && r2[0].agreed && r2[1].id === 'c' && !r2[1].agreed);
ok('a card is counted once however many reasons it has', rankOffers([c('a', 'model'), c('a', 'phrase'), c('a', 'list')], []).length === 1);
ok('cards already shown are left out', rankOffers([c('a', 'list'), c('b', 'phrase')], ['a']).map((x) => x.id).join() === 'b');
ok('only the room that is left is used (nine shown: one more)', rankOffers([c('a', 'list'), c('b', 'phrase')], ['1', '2', '3', '4', '5', '6', '7', '8', '9']).length === 1);
ok('nothing after ten', rankOffers([c('a', 'list')], ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']).length === 0);
ok('ties keep the order the rules found them in', rankOffers([c('x', 'phrase'), c('y', 'phrase')], []).map((x) => x.id).join() === 'x,y');

// Through the real coach function: two cards under one reply, never a third, and none past ten in the conversation.
const { default: coach, __useStoreForTests } = await import('../netlify/functions/coach.mts');
const { __setCardsForTests } = await import('../src/lib/learningCards.ts');
Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: 's3cret-s3cret-s3cret', COACH_MODEL: 'deepseek-v3.2', COACH_ABOUT_ANSWERS: 'off', COACH_LEARNING_OFFERS: 'on', COACH_CARD_DRAFTS: 'on' });
for (const k of ['COACH_EXTRA_HOSTS', 'COACH_IP_SECRET']) delete process.env[k];
(globalThis as any).fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: 'What matters most to you here?' } }] }), { status: 200 });
__useStoreForTests({ async get() { return null; }, async getWithMetadata() { return null; }, async set() { return { modified: true }; }, async setJSON() {}, async list() { return { blobs: [] }; }, async delete() {} } as any);
const mk = (id: string) => ({ id, series: 'patterns', order: 1, title: `Card ${id}`, contentNote: '', key: 'k.', body: 'b', tryIt: 't', where: 'w', more: '', url: 'https://example.org/', license: 'x' });
__setCardsForTests(['idea-02', 'think-03', 'think-05', 'web-01'].map(mk) as any);
const ask = async (text: string, shown: string[] = []) => (await (await coach(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: { color1: '#7A9B9E', color2: '#DAC682' }, messages: [{ role: 'user', content: text }], shown }) }))).json()) as any;
const text = 'My sister is so selfish. She never listens to me. She puts words in my mouth, and she keeps asking questions no matter what I answer.';
const g = await ask(text);
ok('four cards match; two are offered, each with its own proof, and the first is also `offer`', g.offers?.length === 2 && g.offers.every((o: any) => typeof o.proof === 'string' && o.proof.length > 20) && g.offer?.id === g.offers[0].id && g.offers[0].proof !== g.offers[1].proof);
const g2 = await ask(text, g.offers.map((o: any) => o.id));
ok('the next reply offers the other cards, none already shown', g2.offers?.length === 2 && g2.offers.every((o: any) => !g.offers.some((p: any) => p.id === o.id)));
const many = Array.from({ length: 10 }, (_, i) => `x-${String(i).padStart(2, '0')}`);
__setCardsForTests([...['idea-02', 'think-03', 'think-05', 'web-01'], ...many].map(mk) as any);
const g4 = await ask(text, many);
ok('with ten cards already shown, nothing is offered', g4.offers === undefined && g4.offer === undefined);
const g5 = await ask(text, many.slice(0, 9));
ok('with nine shown, one more is offered', g5.offers?.length === 1);
__setCardsForTests(['think-05'].map(mk) as any);
const g6 = await ask("That's not what I said, and she keeps arguing with it.");
ok('words reported about someone else still get the card', g6.offers?.[0]?.id === 'think-05');
