// The paid AI voice in the Terms (docs/drafts/terms-paid-voice-draft.md; the owner asked for it to be added on 2026-12-29, shown only when sales are on). With VITE_VOICE_SALES=on the Terms describe
// the purchase and what is kept, and the date is December 30, 2026. With it off the text and the date are what they were. Plain text checks, not legal review.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';
import { serverTermsDate } from '../src/lib/termsDate.ts';
import { voicesFor } from '../src/lib/voiceCatalog.ts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-voice-'));
let n = 0;
async function render(env: Record<string, string>) {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  return { text: JSON.stringify(m.LEGAL_PARTS), date: m.LEGAL_EFFECTIVE_DATE as string };
}
const off = await render({ VITE_COACH_PICKER: 'on' });
const on = await render({ VITE_COACH_PICKER: 'on', VITE_VOICE_SALES: 'on' });
const all = await render({ VITE_COACH_PICKER: 'on', VITE_COACH_GREENPT: 'on', VITE_HEALTH_CONSENT: 'on', VITE_VOICE_SALES: 'on' });

ok('sales off: nothing about buying a voice, and the date is unchanged', !/paid AI voice|NVA|Link, Stripe|Buying the voice/.test(off.text) && off.date === 'December 29, 2026' && /Nenya is free and provided/.test(off.text) && /We collect no contact details/.test(off.text));
const later = await render({ VITE_COACH_PICKER: 'on', VITE_HEALTH_CONSENT: 'on', VITE_VOICE_SALES: 'on' });
ok('sales on: the date moves to December 30, 2026', on.date === 'December 30, 2026');
ok('a later switch date still wins over the sales date, so people are asked again', later.date === 'December 31, 2026' && all.date === 'December 31, 2026');
ok('the server works out the same date', serverTermsDate({ VITE_VOICE_SALES: 'on' }) === 'December 30, 2026' && serverTermsDate({}) === 'December 29, 2026');
ok('the offer: price, size, once, adults, US, Link as seller', [/USD \$5/, /100,000 characters/, /not a subscription/, /18 or older/, /United States or its territories/, /merchant of record/, /https:\/\/link\.com\/terms/].every((r) => r.test(on.text)));
ok('the choices the owner accepted: 30 days unused, no expiry, 30 days notice, lost code, any refund ends the code', [/within 30 days of buying if you have used none of your characters/, /not for the replies themselves/, /coach#voice-refund/, /does not expire/, /at least 30 days ahead/, /from the email you paid with/, /even of part of the amount, ends the code/].every((r) => r.test(on.text)));
ok('privacy: the words are sent to be spoken, what Link holds, what we can see and keep, and that we could work out a balance only to help', [/sent through our server to the service running your conversation/, /https:\/\/link\.com\/privacy/, /we can see your purchase/, /one-way fingerprint of the code/, /we could work out its balance; we do that only to help/, /not donations/].every((r) => r.test(on.text)));
ok('the sentences that would be untrue are changed', !/Nenya is free and provided/.test(on.text) && !/We collect no contact details/.test(on.text) && /One extra is paid/.test(on.text) && /We do not keep a contact list/.test(on.text) && /the paid AI voice \(Section 15\)/.test(on.text));

const decoysOnly = await render({ VITE_DECOYS: 'on' });
const both = await render({ VITE_DECOYS: 'on', VITE_VOICE_SALES: 'on' });
ok('the decoy sentence names voice codes only where the voice is sold', /If a wrong reviewer code or owner token is typed/.test(decoysOnly.text) && /If a wrong reviewer code, voice code or owner token is typed/.test(both.text) && !/reviewer code or owner token/.test(both.text));

// The two voice tiers (VITE_VOICE_TIERS=on, with sales): both packs described, and a new date. Without the switch the text and the date are the sales text.
const tiers = await render({ VITE_COACH_PICKER: 'on', VITE_VOICE_SALES: 'on', VITE_VOICE_TIERS: 'on' });
const tiersAlone = await render({ VITE_COACH_PICKER: 'on', VITE_VOICE_TIERS: 'on' });
const tiersLater = await render({ VITE_COACH_PICKER: 'on', VITE_HEALTH_CONSENT: 'on', VITE_VOICE_SALES: 'on', VITE_VOICE_TIERS: 'on' });
const off2 = await render({ VITE_COACH_PICKER: 'on', VITE_VOICE_SALES: 'on', VITE_VOICE_TIERS: 'off' });
ok('tiers off: the sales text and date are unchanged, and tiers without sales change nothing', off2.text === on.text && off2.date === 'December 30, 2026' && tiersAlone.text === off.text && tiersAlone.date === off.date && !/Premium|NVP|December 31, 2026/.test(on.text));
ok('tiers on: the date is December 31, 2026, ahead of any other switch date', tiers.date === 'December 31, 2026' && tiersLater.date === 'December 31, 2026');
ok('the server works out the same tiers date', serverTermsDate({ VITE_VOICE_TIERS: 'on', VITE_VOICE_SALES: 'on' }) === 'December 31, 2026' && serverTermsDate({ VITE_VOICE_TIERS: 'on' }) === 'December 29, 2026');
ok('both packs: prices, size, once', [/Basic, USD \$5/, /Premium, USD \$8/, /100,000 characters/, /not a subscription/].every((r) => r.test(tiers.text)) && !/for USD \$5 once/.test(tiers.text));
ok('both code types, and older codes are Basic', /NVA-/.test(tiers.text) && /NVP-/.test(tiers.text) && /bought before December 31, 2026 is a Basic code/.test(tiers.text));
const count = (provider: string, tier: 'basic' | 'premium') => voicesFor(provider, tier).length;
const basicV = count('venice', 'basic'), basicW = count('workers-ai', 'basic');
ok('what Premium includes, with counts that match the voice list', tiers.text.includes(`Basic includes the Basic voices: ${basicV} in a Venice AI conversation and ${basicW} in a Cloudflare one.`) && tiers.text.includes(`Premium includes those and the Premium voices: ${count('venice', 'premium') - basicV} more on Venice AI and ${count('workers-ai', 'premium') - basicW} more on Cloudflare.`));
ok('one code on either service, the balance carries over and does not expire', /works in a conversation on either service/.test(tiers.text) && /carries over from one conversation to the next/.test(tiers.text) && /does not expire/.test(tiers.text));
ok('the voice can be changed, a repeat in another voice is charged, samples and speed stay off the AI service', [/change the voice during a conversation/, /in the same voice, is not charged again/, /playing one sends nothing to an AI service/, /slows playback in your browser/].every((r) => r.test(tiers.text)));
ok('privacy: the voice name is sent, xAI gets soft and pause marks that are not charged, the pack is sent to Stripe, the page keeps the code in memory only', [/name of the voice you chose/, /soft voice and pauses/, /not counted as characters/, /xAI/, /Deepgram/, /which pack you chose/, /only while the page is open/].every((r) => r.test(tiers.text)));
const claims = (t: string) => (t.match(/lawyer|clinician|calming|relax|soothing|helps you/gi) ?? []).length;
ok('the tier wording adds no claim of benefit or review', claims(tiers.text) === claims(on.text));
ok('the code is pasted again after a new conversation too, not only after opening or reloading', /paste the code again after you start a new conversation, or open or reload the coach/.test(tiers.text) && /only while the page is open, until you start a new conversation/.test(tiers.text) && !/until you start a new conversation/.test(on.text));
ok('only the first hearing in another voice is charged again', /in the same conversation, in the same voice, is not charged again; the first time you hear it in another voice it is made again and charged/.test(tiers.text));
