// The server must sign the same Terms date the page shows. From December 8, 2026 it did not: page switches (import.meta.env) do not exist in a function, so the server signed
// November 27 while the page expected December 8, and the page threw the signed agreement note away (found 2026-12-14).
import { ok } from './helpers.mts';
import { readFileSync } from 'node:fs';
import { serverTermsDate } from '../src/lib/termsDate.ts';

ok('with nothing set, the base date', serverTermsDate({}) === 'November 27, 2026');
ok('the Workers AI site signs December 8', serverTermsDate({ COACH_PROVIDER: 'workers-ai' }) === 'December 8, 2026');
ok('with the choice of service on, December 14, whichever provider is the default', serverTermsDate({ COACH_PICKER: 'on' }) === 'December 14, 2026' && serverTermsDate({ COACH_PICKER: 'on', COACH_PROVIDER: 'workers-ai' }) === 'December 14, 2026');
ok('open cells move the base date', serverTermsDate({ CELL_ENABLED: 'true' }) === 'November 28, 2026');
for (const f of ['netlify/functions/terms-agree.mts', 'netlify/functions/coach.mts']) {
  const s = readFileSync(f, 'utf8');
  ok(`${f} takes the date from the server's own settings`, /serverTermsDate\(process\.env\)/.test(s) && !/LEGAL_EFFECTIVE_DATE/.test(s));
}
