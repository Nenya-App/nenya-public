// The 2026-12-11 Terms variant for the provider picker (docs/provider-picker-scope.md; wording is a draft for the owner's approval). With VITE_COACH_PICKER=on, Sections 3, 8, 9 and 15 name both
// services and say how the choice works, and the date moves to December 11, 2026. With it off, the text and date are exactly what they were. Plain text checks, not legal review.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-picker-'));
let n = 0;
async function render(env: Record<string, string>) {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  return { text: JSON.stringify(m.LEGAL_PARTS), date: m.LEGAL_EFFECTIVE_DATE as string };
}

const base = await render({});
const wai = await render({ VITE_COACH_PROVIDER: 'workers-ai' });
const pick = await render({ VITE_COACH_PICKER: 'on' });
const pickWai = await render({ VITE_COACH_PICKER: 'on', VITE_COACH_PROVIDER: 'workers-ai' });

ok('picker off: the Venice text and date are unchanged', base.date === 'November 27, 2026' && /Venice AI/.test(base.text) && !/Choosing a service/.test(base.text));
ok('picker off with Workers AI: unchanged (December 8)', wai.date === 'December 8, 2026' && !/Choosing a service/.test(wai.text));
ok('picker on: the date is December 14, 2026, so returning visitors agree again', pick.date === 'December 14, 2026' && pickWai.date === 'December 14, 2026');
ok('picker on: Section 15 explains the choice, that it holds for the whole conversation, and that there is no fallback', /Choosing a service/.test(pick.text) && /whole conversation/.test(pick.text) && /start a new conversation/.test(pick.text) && /we do not send your words to the other service in its place/.test(pick.text));
ok('picker on: both services are described under their own headings', /If you choose Venice AI\./.test(pick.text) && /If you choose Cloudflare Workers AI\./.test(pick.text));
ok('picker on: the Cloudflare account says it is not encrypted from Cloudflare and that there is no Private mode on this service', /not encrypted from Cloudflare/.test(pick.text) && /no “Private” mode on this service/.test(pick.text));
ok('picker on: the Venice account still describes the encryption before Venice and our server reading it first', /encrypts/.test(pick.text) && /Venice/.test(pick.text));
ok('picker on: the region reason names Venice and says the limit is kept on both', /intended for people located there, and we keep the same limit on both services/.test(pick.text));
ok('picker on: Section 3, 8 and 9 do not say "which runs the model behind the coach" as if Venice were the only service', !/Venice AI, which runs the model behind the coach/.test(pick.text) && !/which provides the model behind the coach demo/.test(pick.text));
ok('picker on: the signed-transcript sentence says the record names the service', /the service you chose to run the conversation/.test(pick.text) && !/the service you chose to run the conversation/.test(base.text));
ok('no stray "undefined" or unbalanced concatenation in the picker text', !/undefined/.test(pick.text) && !/\+ '/.test(pick.text));
ok('picker on: the Limits section gives each service its own running number and never says a stopped message is kept from Venice only', /counted as one running number for that service/.test(pick.text) && !/counted as a single running number/.test(pick.text) && !/is not passed to Venice AI/.test(pick.text) && /counted as a single running number/.test(base.text) && /is not passed to Venice AI/.test(base.text));
