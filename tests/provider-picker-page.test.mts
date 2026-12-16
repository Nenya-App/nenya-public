// The client side of the provider picker: the choice-point wording, the per-service facts, and that every claim made there is one the Terms make for that service
// (Section 15, "Where your words go"), so the screen and the Terms cannot drift. Plain checks on the data the screen renders.
import { ok } from './helpers.mts';
import { SERVICE_FACTS, SERVICE_ORDER, CHOICE_INTRO, CHOICE_FOOTER, headerLine } from '../src/lib/providerChoice.ts';
import { readModes } from '../src/lib/coachModes.ts';
import { readFileSync } from 'node:fs';

const terms = readFileSync('src/lib/legalDocument.ts', 'utf8');

ok('both services are listed, Venice first', SERVICE_ORDER.join() === 'venice,workers-ai' && Object.keys(SERVICE_FACTS).join() === 'venice,workers-ai,greenpt');
ok('each service has the same rows in the same order, so the cards read side by side', SERVICE_FACTS.venice.rows.map((r) => r.label).join('|') === SERVICE_FACTS['workers-ai'].rows.map((r) => r.label).join('|'));
ok('the models are the ones the Terms name', terms.includes('Gemma 4 26B A4B Uncensored') && SERVICE_FACTS.venice.model === 'Gemma 4 26B A4B Uncensored' && SERVICE_FACTS['workers-ai'].model === 'Gemma 4 (26B-A4B)' && terms.includes('Gemma 4 (26B-A4B)'));
ok('Cloudflare is not described as encrypted from Cloudflare; Venice is not described as encrypted from the device', /not encrypted from Cloudflare/.test(JSON.stringify(SERVICE_FACTS['workers-ai'])) && /not encrypted from your device/.test(JSON.stringify(SERVICE_FACTS.venice)));
ok('the Venice card says what its “Private” mode is; Cloudflare says it has none', /Venice calls this its “Private” mode/.test(JSON.stringify(SERVICE_FACTS.venice)) && /no “Private” mode/.test(JSON.stringify(SERVICE_FACTS['workers-ai'])));
ok('the Venice card admits the message still goes if one part of the proof check fails, as the Terms do', /if one part of that check fails, your message still goes/.test(JSON.stringify(SERVICE_FACTS.venice)) && /if one part of that check fails/.test(terms));
ok('the footer says most names get through, as the Terms do', /most names get through/.test(CHOICE_FOOTER.join(' ')) && /most names are not caught/.test(terms));
ok('both Limits rows say what happens to a conversation already under way, and that nothing goes to the other service', SERVICE_ORDER.every((id) => /does not cut off one already under way/.test(JSON.stringify(SERVICE_FACTS[id])) && /not sent to the other service/.test(JSON.stringify(SERVICE_FACTS[id]))));
ok('the choice is once per conversation, and the other service means a new conversation', CHOICE_INTRO.some((t) => /choose once, for this conversation/.test(t) && /start a new conversation/.test(t)));
ok('the footer keeps the 988 line and the United States line', CHOICE_FOOTER.join(' ').includes('988') && /United States/.test(CHOICE_FOOTER.join(' ')));
ok('the header line names the service and the model, and the other service to switch to', headerLine('venice').on.includes('Venice AI') && headerLine('venice').on.includes('Gemma 4 26B A4B Uncensored') && /Cloudflare Workers AI/.test(headerLine('venice').other) && /new conversation/.test(headerLine('workers-ai').other));
const words = JSON.stringify([CHOICE_INTRO, CHOICE_FOOTER, SERVICE_FACTS]);
ok('no marketing claims or "better" language in the choice wording', !/\b(best|better|safer|safest|secure|private conversation|guarantee|never)\b/i.test(words.replace(/“Private” mode/g, '')));
ok('modes: picker needs the flag and at least one provider', readModes({ picker: true, providers: ['venice', 'workers-ai'] }).providers.length === 2 && !readModes({ picker: true, providers: [] }).picker && !readModes({ picker: false, providers: ['venice'] }).picker && !readModes(null).picker && readModes({ picker: true, providers: ['x', 'venice'] }).providers.join() === 'venice');
// The "terms" link beside each service is the terms that cover messages sent through it. Cloudflare's website terms say they do not cover its subscription products (checked 2026-12-16).
const { SERVICES } = await import('../src/lib/coachService.ts');
ok('Cloudflare’s terms link is the developer platform terms, which name Workers AI, not the website terms', SERVICES['workers-ai'].termsUrl === 'https://www.cloudflare.com/service-specific-terms-developer-platform/');
