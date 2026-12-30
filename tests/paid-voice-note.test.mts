// Where the site says Nenya is free, a build that sells the AI voice also says that one extra is paid. With sales off, nothing changes.
import { readFileSync } from 'node:fs';
import { PAID_VOICE_NOTE, voiceIsSold } from '../src/lib/paidVoiceNote.ts';

let passed = 0, failed = 0;
const ok = (name: string, good: boolean) => { if (good) passed++; else failed++;
  console.log(`${good ? 'PASS' : 'FAIL'}  ${name}`); };
const src = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

ok('off by default, on for the build switch or the server switch', !voiceIsSold(undefined, undefined) && voiceIsSold('on', undefined) && voiceIsSold(undefined, 'live') && voiceIsSold(undefined, 'test') && !voiceIsSold(undefined, 'on'));
ok('the sentence gives the price, the size and who can buy', ['$5', '100,000 characters', 'adults in the United States', 'coach’s replies'].every((s) => PAID_VOICE_NOTE.includes(s)));

const uses = (f: string) => src(f).split('VOICE_NOTE').length - 1; // the import counts once
ok('the pre-written answers to "is it free" and "is this a scam" carry it', uses('src/lib/aboutNenya.ts') >= 7);
ok('Our Structure carries it in both places', uses('src/app/components/about/Structure.tsx') >= 3);
ok('both support pages carry it', uses('src/app/components/SupportThisWork.tsx') >= 2 && uses('src/app/components/about/SupportUs.tsx') >= 2);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
