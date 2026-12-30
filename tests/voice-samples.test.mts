// The voice sample script (scripts/voice-samples.mts): what it asks each service for, and the listening page it writes. No network, no keys.
import { ok } from './helpers.mts';
import { SAMPLE_TEXT, VOICES, DELIVERY, sampleRequest, samplePage, fileFor } from '../scripts/lib/voiceSamples.mts';

const count = (m: string) => VOICES.filter((v) => v.model === m).length;
ok('every English voice of the four models is offered', count('kokoro') === 28 && count('xai') === 26 && count('aura-1') === 12 && count('aura-2') === 40);
ok('each sample has its own file', new Set(VOICES.map(fileFor)).size === VOICES.length);
const keys = { venice: 'vk', cfToken: 'ct', cfAccount: 'a'.repeat(32) };
const k = sampleRequest({ model: 'kokoro', voice: 'af_sky' }, keys);
const x = sampleRequest({ model: 'xai', voice: 'eve' }, keys);
const d = sampleRequest({ model: 'aura-2', voice: 'thalia' }, keys);
ok('Venice voices go to Venice with the Venice key only', k.url === 'https://api.venice.ai/api/v1/audio/speech' && JSON.parse(String(k.init.body)).model === 'tts-kokoro' && JSON.parse(String(x.init.body)).model === 'tts-xai-v1' && !JSON.stringify(k).includes('ct'));
ok('Cloudflare voices go to the account with the Cloudflare token only', d.url === `https://api.cloudflare.com/client/v4/accounts/${'a'.repeat(32)}/ai/run/@cf/deepgram/aura-2-en` && JSON.parse(String(d.init.body)).speaker === 'thalia' && !JSON.stringify(d).includes('vk'));
ok('only the fixed sentences are sent', [k, x].every((r) => JSON.parse(String(r.init.body)).input === SAMPLE_TEXT) && JSON.parse(String(d.init.body)).text === SAMPLE_TEXT);
const page = samplePage([{ model: 'kokoro', voice: 'af_sky' }]);
ok('the page plays each file made, and holds no key', page.includes('<audio') && page.includes(fileFor({ model: 'kokoro', voice: 'af_sky' })) && !page.includes('vk'));

const trials = DELIVERY.map((v) => ({ v, body: JSON.parse(String(sampleRequest(v, keys).init.body)) }));
const of = (m: string) => trials.filter((t) => t.v.model === m).map((t) => t.v.trial).join(' ');
ok('each model is tried, with a speed only where the service takes one', of('xai') === 'plain slow tags' && of('kokoro') === 'plain slow tags punct' && of('aura-1') === 'plain tags punct' && of('aura-2') === 'plain tags punct' && new Set(DELIVERY.map(fileFor)).size === DELIVERY.length);
ok('one voice for each model', DELIVERY.every((d) => d.voice === ({ xai: 'eve', kokoro: 'af_sky', 'aura-1': 'athena', 'aura-2': 'asteria' })[d.model]));
const said = (t: (typeof trials)[number]): string => t.body.input ?? t.body.text;
ok('each trial sends its own words, to Venice or Cloudflare alike', trials.every((t) => t.v.trial === 'tags' ? /\[pause\].*<slow>/s.test(said(t)) && said(t).includes('<soft>') : t.v.trial === 'punct' ? / - /.test(said(t)) && said(t).includes('...') && !/[<\[]/.test(said(t)) : said(t) === SAMPLE_TEXT) && trials.every((t) => (t.body.speed === 0.85) === (t.v.trial === 'slow')));
ok('the page lists the trials by model, apart from the voices', /How it reads/.test(samplePage(DELIVERY)) && ['Kokoro', 'xAI', 'Aura-1', 'Aura-2'].every((n) => samplePage(DELIVERY).includes(`<h3>${n}`)) && DELIVERY.every((d) => samplePage(DELIVERY).includes(fileFor(d))) && !/How it reads/.test(page));
