// Terms wording prepared for switches that are not on yet: rephrasing in a cell, the selection model (shadow) and the harm check. Each shows only with its build switch. Plain text checks, not legal review.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';
import { serverTermsDate } from '../src/lib/termsDate.ts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-next-'));
let n = 0;
async function render(env: Record<string, string>) {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  return { text: JSON.stringify(m.LEGAL_PARTS), date: m.LEGAL_EFFECTIVE_DATE as string };
}
const base = { VITE_COACH_PICKER: 'on' };
const off = await render(base);
const cells = await render({ ...base, VITE_CELL_ENABLED: 'on' });
const rephrase = await render({ ...base, VITE_CELL_ENABLED: 'on', VITE_REPHRASE: 'on' });
const alone = await render({ ...base, VITE_REPHRASE: 'on' });
const select = await render({ ...base, VITE_COACH_SELECT: 'shadow' });
const harm = await render({ ...base, VITE_COACH_HARM_CHECK: 'on' });

ok('nothing new without the switches', !/Rephrasing|second small model|Clef/.test(off.text + cells.text) && off.date === 'December 29, 2026' && cells.date === off.date);
ok('rephrasing needs cells: without them nothing changes', alone.text === off.text && alone.date === off.date);
ok('rephrasing: Section 22 says what is sent, that nothing from a round is kept or shared, and the own-message check', /Rephrasing\. /.test(rephrase.text) && /never part of what can be shared/.test(rephrase.text) && /before you send/i.test(rephrase.text) && /Rephrasing is optional, has no AI/.test(rephrase.text));
ok('rephrasing: the old sentence that only the other device checks is replaced', !/scans the other person’s messages for danger/.test(rephrase.text) && /scans the other person’s messages for danger/.test(cells.text));
ok('selection: it reads each message, keeps only a count, and changes nothing', /second small model, running on our own server/.test(select.text) && /daily count/.test(select.text));
ok('harm check: only on Cloudflare, names and numbers removed, answer not stored', /Cloudflare’s Clef/.test(harm.text) && /names and numbers removed/.test(harm.text) && /not stored/.test(harm.text));
ok('each of them asks people to agree again, on December 31, 2026', [rephrase, select, harm].every((r) => r.date === 'December 31, 2026'));
const server = (e: Record<string, string>) => serverTermsDate(e);
ok('the server works out the same date', [{ CELL_ENABLED: 'true', VITE_REPHRASE: 'on' }, { VITE_COACH_SELECT: 'shadow' }, { VITE_COACH_HARM_CHECK: 'on' }].every((e) => server(e) === 'December 31, 2026') && server({ VITE_REPHRASE: 'on' }) === 'December 29, 2026');

const aid = await render({ ...base, VITE_WRITING_AID: 'b' });
const builder = await render({ ...base, VITE_WRITING_AID: 'a' });
const stretch = await render({ ...base, VITE_COACH_STRETCH_CARDS: 'on' });
ok('drafted sentence: only with the AI version of the writing aid', !/Draft one sentence for me/.test(off.text + builder.text) && builder.date === off.date);
ok('drafted sentence: what is sent, what comes back, and that it uses an exchange', /Draft one sentence for me/.test(aid.text) && /what you typed is sent/.test(aid.text) && /uses one of your exchanges/.test(aid.text));
ok('Stretch cards: a second read of the latest message, only to offer a card', !/second time/.test(off.text) && /read your latest message a second time/.test(stretch.text) && /whether to offer a card/.test(stretch.text));
ok('both ask people to agree again on December 31, 2026, and the server agrees', aid.date === 'December 31, 2026' && stretch.date === 'December 31, 2026' && server({ VITE_WRITING_AID: 'b' }) === 'December 31, 2026' && server({ VITE_COACH_STRETCH_CARDS: 'on' }) === 'December 31, 2026' && server({ VITE_WRITING_AID: 'a' }) === 'December 29, 2026');
