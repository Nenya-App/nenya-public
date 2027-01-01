// The January 1, 2027 Terms name what the adult check sends, keeps and loads (Sections 12 and 18) and the newer daily totals (Section 13).
import { readFileSync, writeFileSync, unlinkSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';

const SRC = resolve('src/lib/legalDocument.ts');
const VOCAB = resolve('src/lib/vocabulary.ts');
const dir = mkdtempSync(join(tmpdir(), 'terms-disclosures-'));
let n = 0;
async function render(env: Record<string, string>) {
  const code = `const __E = ${JSON.stringify(env)};\n` + readFileSync(SRC, 'utf8').replace(/import\.meta\.env\?\./g, '__E.').replace("from './vocabulary.ts'", `from '${pathToFileURL(VOCAB).href}'`);
  const file = join(dir, `r${n++}.mts`);
  writeFileSync(file, code);
  const m = await import(pathToFileURL(file).href);
  unlinkSync(file);
  const sections = m.LEGAL_PARTS.flatMap((p: any) => p.sections);
  return (number: number) => JSON.stringify(sections.find((s: any) => s.number === number));
}
const off = await render({});
const on = await render({ VITE_AGE_CHECK: 'on', VITE_COACH_PICKER: 'on', VITE_SUMMARY_REQUEST: 'on', VITE_WRITING_AID: 'b' });

ok('Section 12 names the adult check among what leaves the device', /the coach’s adult check \(Section 15\)/.test(on(12)));
ok('Section 12 names the pass cookie among what is kept between visits', /after you pass the coach’s adult check, one small cookie that says so/.test(on(12)));
ok('Section 12 says nothing of the check in a build without it', !/adult check/.test(off(12)));
ok('Section 18 names what the adult check contacts and loads', /two exceptions/.test(on(18)) && /kai-api\.k-id\.com/.test(on(18)) && /reCAPTCHA from google\.com and gstatic\.com/.test(on(18)));
ok('Section 18 still names the one exception in a build without it', /with one exception/.test(off(18)) && !/k-id|reCAPTCHA/.test(off(18)));
ok('Section 13 names the totals for the service chosen, summaries, drafts and accepted cards', /how often a card the coach offers is accepted/.test(on(13)) && /which AI service is chosen/.test(on(13)) && /summaries are asked for, made or refused/.test(on(13)) && /drafted sentences are made or refused/.test(on(13)));
ok('Section 13 names the language and adult-check refusals', /did not look like English/.test(on(13)) && /a missing adult check/.test(on(13)));
ok('Section 13 names no service choice, summary, draft or adult check where those are off', !/AI service is chosen|summaries are asked|drafted sentences|adult check/.test(off(13)) && /how often a card the coach offers is accepted/.test(off(13)));
