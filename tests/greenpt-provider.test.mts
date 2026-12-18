// GreenPT as the third coach provider (owner, 2026-12-16). The pure parts: the choice, the key check, the model, the daily cap, the request and the reply.
// Nothing here touches the network.
import { COACH_PROVIDERS, GREENPT_DEFAULT_MODEL, GREENPT_URL, coachModel, coachProvider, dailyCapSetting, dailyCountKey, greenptBody, offeredProviders, parseProviderChoice, providerConfigured, readGreenpt, resolveProvider } from '../src/lib/coachProvider.ts';
import { ok } from './helpers.mts';

ok('greenpt is a provider the site can be set to, and anything else is still Venice', coachProvider({ COACH_PROVIDER: 'greenpt' }) === 'greenpt' && coachProvider({ COACH_PROVIDER: 'green' }) === 'venice' && coachProvider({}) === 'venice');
ok('a visitor may name it, and unknown names are still refused', parseProviderChoice('greenpt') === 'greenpt' && parseProviderChoice('openai') === null && COACH_PROVIDERS.includes('greenpt'));
ok('it is configured only when its own key is set', providerConfigured('greenpt', { GREENPT_API_KEY: 'k', VITE_COACH_GREENPT: 'on' }) === true && providerConfigured('greenpt', { GREENPT_API_KEY: 'k' }) === false && providerConfigured('greenpt', {}) === false && providerConfigured('greenpt', { VENICE_API_KEY: 'k', CF_AI_TOKEN: 'k' }) === false);
ok('the default model is green-l-raw (GreenPT\'s model without its own added instructions), and COACH_MODEL_GREENPT overrides it', GREENPT_DEFAULT_MODEL === 'green-l-raw' && coachModel({ COACH_PROVIDER: 'greenpt' }) === 'green-l-raw' && coachModel({ COACH_PROVIDER: 'greenpt', COACH_MODEL_GREENPT: 'glm-5.3' }) === 'glm-5.3');
ok('with the picker on, COACH_MODEL (Venice\'s or Workers AI\'s id) is never sent to GreenPT', coachModel({ COACH_PICKER: 'on', COACH_MODEL: 'e2ee-qwen-2-5-7b-p' }, 'greenpt') === 'green-l-raw' && coachModel({ COACH_PICKER: 'on', COACH_MODEL: 'e2ee-qwen-2-5-7b-p' }, 'venice') === 'e2ee-qwen-2-5-7b-p');
ok('a model id with odd characters is refused rather than sent', coachModel({ COACH_PROVIDER: 'greenpt', COACH_MODEL_GREENPT: 'x"; drop' }) === 'green-l-raw');
ok('the endpoint is GreenPT\'s EU address', GREENPT_URL === 'https://api.eu.greenpt.ai/v1/chat/completions');
const on = { COACH_PICKER: 'on', VENICE_API_KEY: 'v', CF_AI_TOKEN: 't', CF_AI_ACCOUNT_ID: '0123456789abcdef0123456789abcdef', GREENPT_API_KEY: 'g', VITE_COACH_GREENPT: 'on' };
ok('with the picker on and the key set, all three are offered; without the key GreenPT is not', offeredProviders(on).join() === 'venice,workers-ai,greenpt' && !offeredProviders({ ...on, GREENPT_API_KEY: '' }).includes('greenpt'));
ok('a request naming greenpt resolves only when it is offered', resolveProvider('greenpt', on) === 'greenpt' && resolveProvider('greenpt', { ...on, GREENPT_API_KEY: '' }) === null);
ok('it has its own daily counter and cap', dailyCountKey('greenpt', on) === 'daily-count-greenpt' && dailyCapSetting('greenpt', { ...on, COACH_DAILY_CAP_GREENPT: '40', COACH_DAILY_CAP: '80' }) === '40' && dailyCapSetting('greenpt', { ...on, COACH_DAILY_CAP: '80' }) === '80');
const body = greenptBody('green-l-raw', [{ role: 'user', content: 'hi' }], { temperature: 0.7, top_p: 0.9, max_completion_tokens: 600 });
ok('the body is a plain chat request: model, messages, sampling, no streaming', body.model === 'green-l-raw' && body.max_tokens === 600 && body.temperature === 0.7 && body.top_p === 0.9 && body.stream === false && Array.isArray(body.messages));
ok('the reply is read from choices, and anything else is empty', readGreenpt({ choices: [{ message: { content: 'a' }, finish_reason: 'stop' }] }).content === 'a' && readGreenpt({ choices: [{ message: { content: 'a' }, finish_reason: 'length' }] }).finish === 'length' && readGreenpt(null).content === '' && readGreenpt({}).content === '');

// gemma4 thinks by default on GreenPT (their docs; seen 2026-12-15 on staging as an empty reply): the thinking uses up the reply's length limit.
ok('GreenPT is asked not to think before answering, on every call', greenptBody('green-l-raw', [], { temperature: 0.5, top_p: 0.9, max_completion_tokens: 400 }).reasoning_effort === 'none');
