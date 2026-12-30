// The paid AI voice in the Terms (docs/drafts/terms-paid-voice-draft.md; the owner asked for it to be added on 2026-12-29, shown only when sales are on). With VITE_VOICE_SALES=on the Terms describe
// the purchase and what is kept, and the date is December 30, 2026. With it off the text and the date are what they were. Plain text checks, not legal review.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';
import { serverTermsDate } from '../src/lib/termsDate.ts';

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
ok('the choices the owner accepted: 30 days unused, no expiry, 30 days notice, lost code, any refund ends the code', [/used none of the characters.{0,80}30 days/, /does not expire/, /at least 30 days ahead/, /from the email you paid with/, /even of part of the amount, ends the code/].every((r) => r.test(on.text)));
ok('privacy: the words are sent to be spoken, what Link holds, what we can see and keep, and that we could work out a balance only to help', [/sent through our server to the service running your conversation/, /https:\/\/link\.com\/privacy/, /we can see your purchase/, /one-way fingerprint of the code/, /we could work out its balance; we do that only to help/, /not donations/].every((r) => r.test(on.text)));
ok('the sentences that would be untrue are changed', !/Nenya is free and provided/.test(on.text) && !/We collect no contact details/.test(on.text) && /One extra is paid/.test(on.text) && /We do not keep a contact list/.test(on.text) && /the paid AI voice \(Section 15\)/.test(on.text));

const decoysOnly = await render({ VITE_DECOYS: 'on' });
const both = await render({ VITE_DECOYS: 'on', VITE_VOICE_SALES: 'on' });
ok('the decoy sentence names voice codes only where the voice is sold', /If a wrong reviewer code or owner token is typed/.test(decoysOnly.text) && /If a wrong reviewer code, voice code or owner token is typed/.test(both.text) && !/reviewer code or owner token/.test(both.text));
