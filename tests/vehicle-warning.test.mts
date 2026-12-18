// The vehicle and machinery warning (owner, 2026-12-16): one wording, at the agreement panel, the breathing settings, the Breathing Tool page, Section 3 of the Terms and the plain-English summary.
import { existsSync, readFileSync } from 'node:fs';
import { LEGAL_PARTS, LEGAL_EFFECTIVE_DATE } from '../src/lib/legalDocument.ts';
import { PLAIN_ENGLISH } from '../src/lib/plainEnglish.ts';
import { VEHICLE_WARNING } from '../src/lib/safetyWarnings.ts';
import { ok } from './helpers.mts';

ok('it names vehicles and machinery and says it is dangerous', /operating a vehicle or machinery/.test(VEHICLE_WARNING) && /dangerous/.test(VEHICLE_WARNING));
for (const [where, file] of [['the welcome and agreement panel', 'OnboardingFlow'], ['the breathing settings', 'BreathingPopout'], ['the Breathing Tool page', 'about/BreathingTool']])
  ok(`${where} shows it`, /\{VEHICLE_WARNING\}/.test(readFileSync(`src/app/components/${file}.tsx`, 'utf8')));
ok('the panel shows it on both steps', (readFileSync('src/app/components/OnboardingFlow.tsx', 'utf8').match(/\{VEHICLE_WARNING\}/g) ?? []).length === 2);
ok('Section 3 of the Terms carries it', LEGAL_PARTS.flatMap((p) => p.sections).find((x) => x.number === 3)!.paragraphs.includes('Vehicles and machinery. ' + VEHICLE_WARNING));
ok('the plain-English summary carries it', PLAIN_ENGLISH.some((i) => i.text === VEHICLE_WARNING && /^Section 3/.test(i.from)));
const arch = 'docs/legal/archive/terms-and-privacy-until-2026-12-18.md';
ok('the outgoing Terms are archived without it and listed in the legal README', existsSync(arch) && !readFileSync(arch, 'utf8').includes(VEHICLE_WARNING) && readFileSync('docs/legal/README.md', 'utf8').includes('terms-and-privacy-until-2026-12-18.md'));
ok('the Terms date moves to December 18, 2026 with the new section, so returning visitors agree again and the date matches the text', LEGAL_EFFECTIVE_DATE === 'December 18, 2026');
