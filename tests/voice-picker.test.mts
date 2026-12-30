// The voice picker, the samples and the speed slider (docs/superpowers/specs/2026-12-30-voice-tiers-design.md). The behaviour that can run without
// a browser is run; the page's wiring is read from its source.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { ok } from './helpers.mts';
import { PAID_VOICES, chosenVoice, normalizeCode, sampleUrl } from '../src/lib/voiceCatalog.ts';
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
const make = () => { const a = { src: '', preservesPitch: false, playbackRate: 1, defaultPlaybackRate: 1, onended: null as any, onerror: null as any, paused: true,
  play() { a.paused = false; return refuse ? Promise.reject(new Error('no')) : Promise.resolve(); }, pause() { a.paused = true; } }; made.push(a); return a; };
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
refuse = true;
ok('audio that cannot play is reported, so the device voice can take over', await player.play(new Blob(['z']), 'kokoro').then(() => false, () => true));

// The page
const ui = src('src/coach/ReadAloud.tsx'), picker = src('src/coach/VoicePicker.tsx'), demo = src('src/coach/CoachDemo.tsx');
ok('the picker and the slider exist only with the tiers switch', /VITE_VOICE_TIERS === 'on'/.test(ui) && /\{voice\.tiers && [^\n]*\n?[^\n]*<VoicePicker/.test(ui));
ok('the chosen voice is sent, and the heard audio is kept by voice and text', /\.\.\.\(chosen \? \{ voice: chosen \} : \{\}\)/.test(ui) && /const key = `\$\{chosen \?\? ''\}\\n\$\{line\.text\}`/.test(ui));
ok('each tier is bought by name', /body: JSON\.stringify\(\{ tier \}\)/.test(ui) && /buy\('basic'\)/.test(ui) && /buy\('premium'\)/.test(ui));
ok('each button says the price and what the tier includes', /Buy Basic, \{price\('basic'\)\}/.test(ui) && /Buy Premium, \{price\('premium'\)\}/.test(ui) && /100,000 characters/.test(ui) && /Premium voices and the /.test(ui));
ok('the page says what is left on a code carries over', /Characters left on a code carry over/.test(ui));
ok('the speed slider is labelled, runs from 0.7 to 1 and is hidden for an xAI voice', /model !== 'xai'/.test(ui) && /type="range"/.test(ui) && /min=\{0\.7\}/.test(ui) && /max=\{1\}/.test(ui) && /step=\{0\.05\}/.test(ui) && />Speed</.test(ui) && /useState\(1\)/.test(ui));
ok('neither the code, the voice nor the speed is stored', [ui, picker, src('src/lib/voicePlayer.ts')].every((s) => !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(s)));
ok('the picker is labelled and worked by keyboard', /<fieldset/.test(picker) && /<legend/.test(picker) && /type="radio"/.test(picker) && /aria-label=\{/.test(picker) && /aria-expanded=/.test(picker) && /Show all voices/.test(picker) && /Premium/.test(picker));
ok('the page names the service from the same source as the rest of the conversation page', /serviceIdOf\(svc\)/.test(demo));
const csp = /Content-Security-Policy = "([^"]*)"/.exec(src('netlify.toml'))![1];
ok('the policy lets the page play its own and its blob audio, nothing else', csp.split(';').map((d) => d.trim()).includes("media-src 'self' blob:"));
