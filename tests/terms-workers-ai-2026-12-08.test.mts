// The 2026-12-08 Terms revision for the coach on Cloudflare Workers AI (docs/drafts/terms-workers-ai-draft.md, approved 2026-11-15/16; Cloudflare's data usage page re-read on
// 2026-12-08 from an archive.org copy). Sections 3, 8, 9 and 15 name Workers AI only in a build with VITE_COACH_PROVIDER=workers-ai, set together with the server's COACH_PROVIDER,
// so the Terms are true whichever service is live. Plain text checks: they say the text matches the switch, not that a lawyer has reviewed it.
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';
import { WORKERS_AI_DEFAULT_MODEL } from '../src/lib/coachProvider.ts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-wai-'));
let n = 0;
async function render(env: Record<string, string>): Promise<{ text: string; date: string; parts: unknown }> {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  return { text: JSON.stringify(m.LEGAL_PARTS), date: m.LEGAL_EFFECTIVE_DATE, parts: m.LEGAL_PARTS };
}
const ALL = ['VITE_SCREEN_MODEL', 'VITE_LENS_TRAY', 'VITE_TERMS_FIRST', 'VITE_WORD_HELP', 'VITE_SUMMARY_REQUEST', 'VITE_CELL_ENABLED'];
const allOn = Object.fromEntries(ALL.map((k) => [k, 'on']));

const off = await render({});
const on = await render({ VITE_COACH_PROVIDER: 'workers-ai' });
const onAll = await render({ ...allOn, VITE_COACH_PROVIDER: 'workers-ai' });
const offAll = await render(allOn);

ok('with the switch off, the date is November 27, 2026 and Venice AI is named as before', off.date === 'November 27, 2026' && /an AI model run by Venice AI/.test(off.text) && !/Workers AI/.test(off.text));
ok('with the switch on, the date is December 8, 2026, whatever the other switches', on.date === 'December 8, 2026' && onAll.date === 'December 8, 2026');
ok('only the cells switch moves the date when the provider switch is off', offAll.date === 'November 28, 2026');
for (const [name, r] of [['alone', on], ['with every other switch on', onAll]] as const) {
  const t = r.text;
  const venice = t.match(/[^.]*Venice[^.]*\./g) ?? [];
  ok(`switch on (${name}): Venice is named only in the history of the retired link`, venice.length > 0 && venice.every((x) => /earlier version of this site|Venice AI’s platform|no “Private” mode as there was on Venice AI/.test(x)));
  ok(`switch on (${name}): Section 8 names Cloudflare's Workers AI and makes no promise for Cloudflare`, t.includes('written by an AI model running on Cloudflare’s Workers AI service, not by a person') && t.includes('We make no promise on Cloudflare’s behalf about its service.'));
  ok(`switch on (${name}): the Venice protection sentence in Section 9 and the Venice sentence in Section 3 are gone`, !t.includes('also protect Venice AI') && !t.includes('asks the same of everyone who uses its service'));
  ok(`switch on (${name}): the US-only reason no longer cites Venice's terms`, t.includes('while we work out what offering it elsewhere would require') && !t.includes('Venice AI’s terms say'));
  ok(`switch on (${name}): where the words go names Workers AI, its privacy policy, no training, no keeping (with the legal exception), and no encryption from Cloudflare`,
    t.includes('to Cloudflare’s Workers AI service, which runs the model that writes the replies') && t.includes('https://www.cloudflare.com/privacypolicy/')
    && t.includes('does not use what Workers AI processes to train AI models') && t.includes('unless it must keep it to meet a legal obligation') && t.includes('it is not encrypted from Cloudflare')
    && t.includes('Cloudflare and Netlify may process data outside your country') && !t.includes('venice.ai/legal'));
  ok(`switch on (${name}): a stopped message is not passed on to the AI service`, t.includes('is not passed on to the AI service') && !t.includes('passed to Venice AI'));
}
ok('the Terms name the model the server runs on Workers AI (Gemma 4 26B-A4B, by Google)', WORKERS_AI_DEFAULT_MODEL === '@cf/google/gemma-4-26b-a4b-it' && on.text.includes('Gemma 4 (26B-A4B), an open model released by Google under the Apache 2.0 license'));
ok('with the switch on, only the coach sections change (3, 8, 9 and 15)', (() => {
  const a = (off.parts as { sections: { number: number }[] }[]).flatMap((p) => p.sections);
  const b = (on.parts as { sections: { number: number }[] }[]).flatMap((p) => p.sections);
  const changed = a.filter((s, i) => JSON.stringify(s) !== JSON.stringify(b[i])).map((s) => s.number);
  return JSON.stringify(changed) === JSON.stringify([3, 8, 9, 15]);
})());
const arch = 'docs/legal/archive/terms-and-privacy-until-2026-12-08.md';
ok('the outgoing text is archived and listed in the legal README', existsSync(arch) && readFileSync(arch, 'utf8').includes('an AI model run by Venice AI') && readFileSync('docs/legal/README.md', 'utf8').includes('archive/terms-and-privacy-until-2026-12-08.md'));
ok('the page wording and the Terms follow the same build switch', readFileSync('src/lib/coachService.ts', 'utf8').includes("import.meta.env?.VITE_COACH_PROVIDER === 'workers-ai'") && readFileSync(SRC, 'utf8').includes("const WORKERS_AI = import.meta.env?.VITE_COACH_PROVIDER === 'workers-ai'"));
