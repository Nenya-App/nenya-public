// How "Nenya" is said aloud: NEN-ya (owner, 2026-12-15). Only the spoken text is respelled; what is shown stays "Nenya".
import { ok } from './helpers.mts';
import { readFileSync } from 'node:fs';
import { forSpeech } from '../src/lib/forSpeech.ts';

ok('Nenya is respelled so voices say NEN-ya', forSpeech('Welcome to Nenya.') === 'Welcome to Nen-yah.');
ok('a possessive keeps its ending', forSpeech("Nenya's coach") === "Nen-yah's coach");
ok('the curly possessive too', forSpeech('Nenya’s coach') === 'Nen-yah’s coach');
ok('lowercase and capitals are both covered', forSpeech('nenya and NENYA') === 'Nen-yah and Nen-yah');
ok('the web address is respelled and the rest left alone', forSpeech('Visit nenya.biz today') === 'Visit Nen-yah.biz today');
ok('Nenya at the start of a sentence', forSpeech('Nenya is a place to breathe.') === 'Nen-yah is a place to breathe.');
ok('a word that only contains the letters is left alone', forSpeech('Kenyan Nenyas') === 'Kenyan Nenyas');
ok('text without the name is unchanged', forSpeech('Take a moment to breathe.') === 'Take a moment to breathe.');

// Both voices use it, after the signed-proof check, so the proof still matches the text that was shown.
const speak = readFileSync(new URL('../netlify/functions/speak.mts', import.meta.url), 'utf8');
ok('the AI voice sends the respelled text', /forSpeech\(text\)/.test(speak) && speak.indexOf('checkVoiceProof') < speak.indexOf('forSpeech(text)'));
const reader = readFileSync(new URL('../src/lib/readAloud.ts', import.meta.url), 'utf8');
ok('the device voice speaks the respelled text', /chunks\(forSpeech\(text\)\)/.test(reader));
