// Where the site says Nenya is free, a build that sells the AI voice also says that one extra is paid. With sales off, nothing changes.
import { readFileSync } from 'node:fs';
import { PAID_VOICE_NOTE, paidVoiceNote, voiceIsSold } from '../src/lib/paidVoiceNote.ts';

let passed = 0, failed = 0;
const ok = (name: string, good: boolean) => { if (good) passed++; else failed++;
  console.log(`${good ? 'PASS' : 'FAIL'}  ${name}`); };
const src = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

ok('off by default, on for the build switch or the server switch', !voiceIsSold(undefined, undefined) && voiceIsSold('on', undefined) && voiceIsSold(undefined, 'live') && voiceIsSold(undefined, 'test') && !voiceIsSold(undefined, 'on'));
ok('the sentence gives the price, the size and who can buy', ['$5', '100,000 characters', 'adults in the United States', 'coach’s replies'].every((s) => PAID_VOICE_NOTE.includes(s)));

ok('with tiers off the sentence is as it was', paidVoiceNote(false) === PAID_VOICE_NOTE && PAID_VOICE_NOTE === 'One extra is paid: an AI voice that reads the coach’s replies aloud, $5 for 100,000 characters, for adults in the United States.');
ok('with tiers on it says from $5', paidVoiceNote(true) === 'One extra is paid: an AI voice that reads the coach’s replies aloud, from $5 for 100,000 characters, for adults in the United States.');
const note = async (env: Record<string, string>) => {
  const keep = { ...process.env };
  Object.assign(process.env, env);
  const m = await import(`../src/lib/paidVoiceNote.ts?${JSON.stringify(env)}`);
  process.env = keep;
  return m.VOICE_NOTE as string;
};
ok('the functions follow VOICE_TIERS, and tiers without sales add nothing', (await note({ VOICE_SALES: 'live', VOICE_TIERS: 'on' })).includes('from $5') && !(await note({ VOICE_SALES: 'live' })).includes('from $5') && (await note({ VOICE_TIERS: 'on' })) === '');

const uses = (f: string) => src(f).split('VOICE_NOTE').length - 1; // the import counts once
ok('the pre-written answers to "is it free" and "is this a scam" carry it', uses('src/lib/aboutNenya.ts') >= 7);
ok('Our Structure carries it in both places', uses('src/app/components/about/Structure.tsx') >= 3);
ok('both support pages carry it', uses('src/app/components/SupportThisWork.tsx') >= 2 && uses('src/app/components/about/SupportUs.tsx') >= 2);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
