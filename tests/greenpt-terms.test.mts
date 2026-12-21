// The GreenPT build of the Terms and the choice screen (owner, 2026-12-16). With VITE_COACH_PICKER=on and VITE_COACH_GREENPT=on the Terms name GreenPT as a third service, with its own
// paragraph in Section 15, and the date is December 22, 2026. With the switch off the text and the date are exactly what they were. Plain text checks, not legal review.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';
import { SERVICE_FACTS } from '../src/lib/providerChoice.ts';
import { forProvider, ANSWERS } from '../src/lib/aboutNenya.ts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-greenpt-'));
let n = 0;
async function render(env: Record<string, string>) {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  return { text: JSON.stringify(m.LEGAL_PARTS), date: m.LEGAL_EFFECTIVE_DATE as string };
}
const pick = await render({ VITE_COACH_PICKER: 'on' });
const gp = await render({ VITE_COACH_PICKER: 'on', VITE_COACH_GREENPT: 'on' });
const gpNoPicker = await render({ VITE_COACH_GREENPT: 'on' });

ok('switch off: no GreenPT anywhere in the Terms, and the date is unchanged', !/GreenPT/.test(pick.text) && pick.date === 'December 21, 2026');
ok('switch on: GreenPT has its own paragraph in Section 15 and the date moves to December 22, 2026', /If you choose GreenPT\./.test(gp.text) && gp.date === 'December 22, 2026');
ok('GreenPT without the picker changes nothing (it is only a choice on the picker)', !/GreenPT/.test(gpNoPicker.text) && gpNoPicker.date === 'December 21, 2026');
ok('the Terms list all three services where they list two, and no longer say "either" or "both"', /Venice AI, Cloudflare’s Workers AI or GreenPT/.test(gp.text) && !/either service/.test(gp.text.replace(/If you choose[\s\S]*/, '')) );
ok('the GreenPT paragraph names the European endpoint, what GreenPT says, and what we cannot check', /api\.eu\.greenpt\.ai/.test(gp.text) && /says it never uses what you send through its API to train AI models/.test(gp.text) && /We cannot check any of this ourselves/.test(gp.text) && /not encrypted from GreenPT/.test(gp.text));
const para = gp.text.slice(gp.text.indexOf('If you choose GreenPT.'), gp.text.indexOf('If you choose GreenPT.') + 3500);
ok('the paragraph does not claim more than GreenPT says: no "self-hosted", no backup period', !/self-hosted/i.test(para) && /does not give a time for how long backups are kept/.test(para) && !/we (guarantee|promise) /i.test(para));
ok('the choice card says what the Terms say: European address, no Private mode, cannot check', /European address/.test(JSON.stringify(SERVICE_FACTS.greenpt)) && /no “Private” mode/.test(JSON.stringify(SERVICE_FACTS.greenpt)) && /cannot check any of this ourselves/.test(JSON.stringify(SERVICE_FACTS.greenpt)));
ok('the card has the same rows in the same order as the others', SERVICE_FACTS.greenpt.rows.map((r) => r.label).join('|') === SERVICE_FACTS.venice.rows.map((r) => r.label).join('|'));
const withG = ANSWERS.filter((a: any) => a.greenpt);
ok('five answers have a GreenPT version, and none of them names Cloudflare or Venice', withG.length === 5 && withG.every((a: any) => !/Cloudflare|Workers AI|Venice/.test(JSON.stringify(a.greenpt))), String(withG.length));
const model = ANSWERS.find((a: any) => a.id === 'n-howworks' || a.greenpt?.short?.includes('{model_clause}'));
ok('the model answer, read for GreenPT, names GreenPT and not Cloudflare', !!model && /GreenPT/.test(forProvider(model, 'greenpt').short) && !/Cloudflare/.test(forProvider(model, 'greenpt').short));

ok('the Terms, the card and the answer name green-l-raw, say what GreenPT lists it as, and do not still say Gemma or Google', [para, JSON.stringify(SERVICE_FACTS.greenpt), JSON.stringify(forProvider(model, 'greenpt').full)].every((t) => /Mistral Small 3\.2/.test(t) && !/Gemma|Google|gemma4/.test(t)) && /green-l-raw/.test(para) && /without GreenPT’s own added instructions/.test(para));
