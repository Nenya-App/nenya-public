// The voice picker, the samples and the speed slider (docs/superpowers/specs/2026-12-30-voice-tiers-design.md). The behaviour that can run without
// a browser is run; the page's wiring is read from its source.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { ok } from './helpers.mts';
import { PAID_VOICES, chosenVoice, normalizeCode, sampleUrl, spokenName, voicesFor } from '../src/lib/voiceCatalog.ts';
import { normalizeCode as serverNormalize } from '../src/lib/voiceBalance.ts';
import { createPlayer } from '../src/lib/voicePlayer.ts';
import { SERVICES, serviceIdOf } from '../src/lib/coachService.ts';

const src = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const pub = (f: string) => new URL(`../public${f}`, import.meta.url);

// Samples
ok('a sample is named for its model and voice', sampleUrl(PAID_VOICES.find((v) => v.id === 'kokoro:af_sky')!) === '/voice-samples/kokoro-af_sky.mp3');
const missing = PAID_VOICES.filter((v) => !existsSync(pub(sampleUrl(v))) || statSync(pub(sampleUrl(v))).size <= 1000).map((v) => v.id);
ok('every voice for sale has a sample', missing.length === 0, missing.join(' '));
const wanted = new Set(PAID_VOICES.map((v) => sampleUrl(v).split('/').pop()));
const extra = readdirSync(pub('/voice-samples')).filter((f) => !wanted.has(f));
ok('and the folder holds nothing else', wanted.size === 77 && extra.length === 0, extra.join(' '));

// Which voice is chosen
ok('before a code the service’s Basic voice is chosen', chosenVoice('venice', '', null)?.id === 'kokoro:af_sky' && chosenVoice('workers-ai', '', null)?.id === 'aura-1:athena');
ok('a Premium code chooses the Premium voice', chosenVoice('venice', 'NVP-AAAAA-AAAAA-AAAAA-AAAAA', null)?.id === 'xai:eve' && chosenVoice('workers-ai', 'NVP-AAAAA-AAAAA-AAAAA-AAAAA', null)?.id === 'aura-2:asteria');
ok('a pick is kept, and before a code may be a Premium one', chosenVoice('venice', '', 'xai:leo')?.id === 'xai:leo' && chosenVoice('venice', 'NVA-AAAAA-AAAAA-AAAAA-AAAAA', 'kokoro:am_puck')?.id === 'kokoro:am_puck');
ok('a Basic code cannot keep a Premium pick, nor a service another service’s voice', chosenVoice('venice', 'NVA-AAAAA-AAAAA-AAAAA-AAAAA', 'xai:leo')?.id === 'kokoro:af_sky' && chosenVoice('workers-ai', '', 'kokoro:af_sky')?.id === 'aura-1:athena');
ok('no service, or one with no voices, means no voice', chosenVoice(undefined, '', null) === undefined && chosenVoice('greenpt', '', null) === undefined);
ok('the page reads a typed code the way the server does', normalizeCode === serverNormalize && normalizeCode('nvp aaaaa aaaaa aaaaa aaaaa') === 'NVP-AAAAA-AAAAA-AAAAA-AAAAA');
ok('the service of a conversation is read from what the page names, never guessed', serviceIdOf(SERVICES.venice) === 'venice' && serviceIdOf(SERVICES['workers-ai']) === 'workers-ai' && serviceIdOf({ ...SERVICES.venice }) === undefined);

// The player: one element, pitch kept, the speed only where it applies
const made: any[] = [], revoked: string[] = [];
let refuse = false, n = 0;
const make = () => { const a = { src: '', preservesPitch: false, playbackRate: 1, defaultPlaybackRate: 1, onended: null as any, onerror: null as any, onpause: null as any, paused: true, ended: false,
  play() { a.paused = false; a.ended = false; return refuse ? Promise.reject(new Error('no')) : Promise.resolve(); },
  pause() { if (a.paused) return; a.paused = true; queueMicrotask(() => a.onpause?.()); } }; made.push(a); return a; }; // the event comes later, as in a browser
const player = createPlayer(make, { createObjectURL: () => `blob:${++n}`, revokeObjectURL: (u: string) => { revoked.push(u); } });
player.unlock();
await new Promise((r) => setTimeout(r, 0));
const el = made[0];
ok('the press that turns reading on plays a silent clip', el.src === 'blob:1' && !el.paused && revoked.includes('blob:1'));
player.setSpeed(0.8);
let done = false;
const first = player.play(new Blob(['x']), 'kokoro').then(() => { done = true; });
ok('a reply plays from a blob, slower, at the same pitch', el.src === 'blob:2' && el.preservesPitch === true && el.playbackRate === 0.8 && el.defaultPlaybackRate === 0.8);
player.setSpeed(0.7);
ok('the slider takes effect at once', el.playbackRate === 0.7);
el.onended();
await first;
ok('the blob address is given up when it ends', done && revoked.includes('blob:2'));
const second = player.play('/voice-samples/xai-eve.mp3', 'xai');
player.setSpeed(0.9);
ok('xAI plays at 1 whatever the slider says, and a stored sample is not turned into a blob', el.src === '/voice-samples/xai-eve.mp3' && el.playbackRate === 1 && el.defaultPlaybackRate === 1);
const third = player.play(new Blob(['y']), 'aura-2');
await second;
ok('one thing at a time, in one element', made.length === 1 && el.playbackRate === 0.9);
player.stop();
await third;
ok('stopping pauses it and ends the wait', el.paused && revoked.includes('blob:3'));
const settled = async (p: Promise<void>) => { let is = false; void p.then(() => { is = true; }, () => { is = true; }); await new Promise((r) => setTimeout(r, 0)); return is; };
const interrupted = player.play(new Blob(['p']), 'kokoro');
el.pause(); // headphones unplugged, a media key, another app's sound
ok('a pause the page did not ask for ends the wait, so later replies are not held behind it', await settled(interrupted) && revoked.includes(`blob:${n}`) && el.onpause === null);
const stopped = player.play(new Blob(['q']), 'kokoro');
player.stop();
const next = player.play(new Blob(['r']), 'kokoro'); // the pause event of the stop above has not arrived yet
ok('a late pause event from a stop or a changed source does not end what plays next', await settled(stopped) && !(await settled(next)));
el.onpause(); // a source change in some browsers: an event while the element is already playing again
ok('nor does one that arrives while the element is playing', !(await settled(next)));
el.ended = true; el.pause();
ok('the pause a browser sends at the end is left to the ended event', !(await settled(next)));
el.onended();
await next;
player.unlock();
const after = player.play(new Blob(['s']), 'kokoro');
ok('the silent clip cannot end the reply that follows it', !(await settled(after)));
player.stop();
await after;
refuse = true;
ok('audio that cannot play is reported, so the device voice can take over', await player.play(new Blob(['z']), 'kokoro').then(() => false, () => true));

// Screen readers hear one name for each play button
const names = (p: string) => voicesFor(p, 'premium').map(spokenName);
ok('no two voices of a service are spoken the same', ['venice', 'workers-ai'].every((p) => new Set(names(p)).size === names(p).length));
ok('a Premium voice is named as Premium', names('workers-ai').includes('Athena, Premium') && names('workers-ai').includes('Athena'));

// The page
const ui = src('src/coach/ReadAloud.tsx'), picker = src('src/coach/VoicePicker.tsx'), demo = src('src/coach/CoachDemo.tsx');
ok('the picker and the slider exist only with the tiers switch', /VITE_VOICE_TIERS === 'on'/.test(ui) && /\{voice\.tiers && [^\n]*\n?[^\n]*<VoicePicker/.test(ui));
ok('the chosen voice is sent, and the heard audio is kept by voice and text', /\.\.\.\(chosen \? \{ voice: chosen \} : \{\}\)/.test(ui) && /const key = `\$\{chosen \?\? ''\}\\n\$\{line\.text\}`/.test(ui));
ok('each tier is bought by name', /\/voice\?tier=basic/.test(ui) && /\/voice\?tier=premium/.test(ui) && /JSON\.stringify\(tier \? \{ tier \} : \{\}\)/.test(readFileSync(new URL('../src/voice/VoicePage.tsx', import.meta.url), 'utf8')));
ok('each button says the price and what the tier includes', /Buy Basic, \{price\('basic'\)\}/.test(ui) && /Buy Premium, \{price\('premium'\)\}/.test(ui) && /100,000 characters/.test(ui) && /Premium voices and the /.test(ui));
ok('the page says what is left on a code carries over', /Characters left on a code carry over/.test(ui));
ok('the speed slider is labelled, runs from 0.7 to 1 and is hidden for an xAI voice', /model !== 'xai'/.test(ui) && /type="range"/.test(ui) && /min=\{0\.7\}/.test(ui) && /max=\{1\}/.test(ui) && /step=\{0\.05\}/.test(ui) && />Speed</.test(ui) && /useState\(1\)/.test(ui));
ok('the sentence that nothing is sent is shown only for the device voice; the other advice is shown for both', /\{voice\.engine === 'device' (&& |\? )'Uses a voice on this device, so nothing extra is sent anywhere\. '[^}]*\}\s*If you already use a screen reader/.test(ui) && /dictation key/.test(ui));
ok('an xAI voice adds that the words may reach xAI', /voice\.chosenVoice\?\.model === 'xai' (&& |\? )'[^'}]*the words may reach xAI\./.test(ui));
ok('the picker says that another voice uses characters again', /sends nothing to an AI service\. Hearing a reply again in a different voice uses characters again\./.test(picker));
ok('neither the code, the voice nor the speed is stored', [ui, picker, src('src/lib/voicePlayer.ts')].every((s) => !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(s)));
ok('the picker is labelled and worked by keyboard', /<fieldset/.test(picker) && /<legend/.test(picker) && /type="radio"/.test(picker) && /aria-label=\{[^\n]*spokenName\(v\)/.test(picker) && /aria-expanded=/.test(picker) && /Show all voices/.test(picker) && /Premium/.test(picker));
ok('the page names the service from the same source as the rest of the conversation page', /serviceIdOf\(svc\)/.test(demo));
const csp = /Content-Security-Policy = "([^"]*)"/.exec(src('netlify.toml'))![1];
ok('the policy lets the page play its own and its blob audio, nothing else', csp.split(';').map((d) => d.trim()).includes("media-src 'self' blob:"));

// The words a buyer gets after paying. With the tiers off they are as they were.
const words = async (env: string) => {
  const code = src('src/lib/voiceInstructions.ts').replace(/import\.meta\.env\?\.VITE_VOICE_TIERS/g, JSON.stringify(env));
  return (await import(`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(code))}`)).VOICE_CHOICE as string;
};
ok('tiers off: the code page says there is no choice yet', (await words('')).startsWith('There is no choice of AI voice yet.'));
const choice = await words('on');
ok('tiers on: it says where to choose, what each code uses, and that the voice can be changed', !/no choice/.test(choice) && choice.includes('“Voice for the AI reading”') && picker.includes('Voice for the AI reading') && /NVA-/.test(choice) && /NVP-/.test(choice) && /change the voice during a conversation/.test(choice));
const notes = async (env: string) => {
  const code = src('src/lib/voiceInstructions.ts').replace(/import\.meta\.env\?\.VITE_VOICE_TIERS/g, JSON.stringify(env));
  return ((await import(`data:text/javascript,${encodeURIComponent(stripTypeScriptTypes(code))}`)).USE_NOTES as string[]).join(' ');
};
ok('the code page says to paste it again after a new conversation, only with the tiers on', (await notes('on')).includes('after you start a new conversation, or open or reload the coach') && (await notes('')).includes('Paste it again each time you open or reload the coach.'));
ok('the code box says the same with the tiers on', /voice\.tiers \? [^\n]*until you start a new conversation[^\n]*: [^\n]*only while this page is open/.test(ui));

// Saying the voices are AI, crediting xAI, and keeping a record of each published sample.
ok('the picker says the voices are AI-generated', />These voices and their samples are AI-generated\.</.test(picker.replace(/\{[^}]*\}/g, '')) || picker.includes('These voices and their samples are AI-generated.'));
ok('xAI is credited where its voices are offered', /provider === 'venice' && ' Premium voices powered by xAI\.'/.test(picker));
const record = src('docs/voice-samples.md');
ok('the record has a row for every sample, with its date', PAID_VOICES.every((v) => new RegExp(`^\\| ${v.model} \\| ${v.voice} \\|[^\\n]*2026-12-30`, 'm').test(record)));
