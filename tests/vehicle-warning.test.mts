// The vehicle and machinery warning (owner, 2026-12-16): one wording, at the agreement panel, the breathing settings and the Breathing Tool page.
import { readFileSync } from 'node:fs';
import { VEHICLE_WARNING } from '../src/lib/safetyWarnings.ts';
import { ok } from './helpers.mts';

ok('it names vehicles and machinery and says it is dangerous', /operating a vehicle or machinery/.test(VEHICLE_WARNING) && /dangerous/.test(VEHICLE_WARNING));
for (const [where, file] of [['the welcome and agreement panel', 'OnboardingFlow'], ['the breathing settings', 'BreathingPopout'], ['the Breathing Tool page', 'about/BreathingTool']])
  ok(`${where} shows it`, /\{VEHICLE_WARNING\}/.test(readFileSync(`src/app/components/${file}.tsx`, 'utf8')));
ok('the panel shows it on both steps', (readFileSync('src/app/components/OnboardingFlow.tsx', 'utf8').match(/\{VEHICLE_WARNING\}/g) ?? []).length === 2);
