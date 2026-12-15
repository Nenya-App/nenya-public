// The free read-aloud voice for the coach (docs/coach-voice-scope.md): only voices that run on the device, off until asked, silenced on exit. A switch, VITE_COACH_VOICE=on (staging first).
import { ok } from './helpers.mts';
import { readFileSync } from 'node:fs';
import { onDeviceVoices, pickVoice, chunks, createReader, holdOutputOpen, type VoiceLike } from '../src/lib/readAloud.ts';

const voice = (name: string, localService: boolean, lang = 'en-US', extra: Partial<VoiceLike> = {}): VoiceLike => ({ name, localService, lang, default: false, ...extra });

const list = [voice('Google US English', false), voice('Zarvox', true), voice('Samantha', true), voice('Amelie', true, 'fr-CA'), voice('Aria Online (Natural)', false)];
ok('voices that send the text elsewhere are never offered, and only English ones', onDeviceVoices(list).map((v) => v.name).join() === 'Zarvox,Samantha');
ok('underscored language tags (Android) count as English', onDeviceVoices([voice('A', true, 'en_US')]).length === 1);
ok('a novelty voice is not picked when an ordinary one exists', pickVoice(list)?.name === 'Samantha');
ok('a premium or enhanced voice is preferred over the plain default', pickVoice([voice('Samantha', true, 'en-US', { default: true }), voice('Ava (Enhanced)', true), voice('Zoe (Premium)', true)])?.name === 'Zoe (Premium)');
ok('with no quality marking the device default is used', pickVoice([voice('Daniel', true, 'en-GB'), voice('Karen', true, 'en-AU', { default: true })])?.name === 'Karen');
ok('no on-device English voice means no voice at all, not a remote one', pickVoice([voice('Google US English', false), voice('Amelie', true, 'fr-CA')]) === null);

// One utterance for a whole reply or screen: a new utterance at every sentence made a loud click at each period (owner, on staging, 2026-12-12).
ok('a reply of several sentences is one piece', chunks('One. Two? Three!').join('|') === 'One. Two? Three!');
ok('lines without punctuation still get a pause between them', chunks('A heading\n\nThe text under it.').join('|') === 'A heading. The text under it.');
ok('a whole screen of a few thousand characters is still one piece', chunks('This is a sentence. '.repeat(150)).length === 1);
ok('only very long text is split, at sentence ends, losing no words', (() => { const s = 'This is a sentence. '.repeat(500).trim(); const p = chunks(s); return p.length === 3 && p.every((x) => x.length <= 4000 && x.endsWith('.')) && p.join(' ') === s; })());
ok('one enormous sentence is split at spaces', (() => { const s = 'word '.repeat(1000).trim(); const p = chunks(s); return p.length > 1 && p.every((x) => x.length <= 4000) && p.join(' ').replace(/\./g, '') === s; })());
ok('empty text gives nothing to say', chunks('  \n ').length === 0);

const said: string[] = [];
let cancels = 0;
const queue: { onend: (() => void) | null }[] = [];
const synth = { speak: (u: any) => { said.push(u.text); queue.push(u); }, cancel: () => { cancels++; } };
class U { text: string; voice: unknown = null; lang = ''; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(t: string) { this.text = t; } }
const states: boolean[] = [];
const reader = createReader(synth, (t) => new U(t), (speaking) => states.push(speaking));
reader.say('Hello there. How are you?', voice('Samantha', true));
ok('a reply is queued once and the page is told it is speaking', said.join('|') === 'Hello there. How are you?' && states.at(-1) === true);
reader.say('And another.', voice('Samantha', true));
queue[0].onend?.();
ok('it is still speaking while something is waiting', states.at(-1) === true);
queue[1].onend?.();
ok('it is done when the last one ends', states.at(-1) === false);
reader.sayOnce('a', 'Once.', voice('Samantha', true));
reader.sayOnce('a', 'Once.', voice('Samantha', true));
ok('the same item is not read twice by itself', said.filter((t) => t === 'Once.').length === 1);
reader.stop();
ok('stop cancels and says it is not speaking', cancels === 1 && states.at(-1) === false);
reader.say('', voice('Samantha', true));
ok('nothing to say leaves it silent', states.at(-1) === false);

const exit = readFileSync('src/lib/emergencyExit.ts', 'utf8');
ok('Emergency Exit silences the voice before leaving', exit.indexOf('speechSynthesis') > -1 && exit.indexOf('speechSynthesis') < exit.indexOf('window.location.replace(EXIT_URL)'));
// Firefox clicks when speech ends (owner, on staging, 2026-12-14): a silent loop keeps the sound output open past the end.
{
  const started: { loop: boolean; buffer: any; to: unknown }[] = [];
  const context = {
    sampleRate: 8000,
    destination: {},
    createBuffer: (_c: number, length: number) => { const data = new Float32Array(length); return { getChannelData: () => data }; },
    createBufferSource: () => { const s: any = { loop: false, buffer: null, to: null, connect: (d: unknown) => { s.to = d; }, start: () => { started.push(s); } }; return s; },
  };
  holdOutputOpen(context as any);
  holdOutputOpen(context as any);
  ok('one looping signal per audio output, however often reading starts', started.length === 1 && started[0].loop && started[0].to === context.destination);
  const data = started[0].buffer.getChannelData(0) as Float32Array;
  ok('the signal is far too quiet to hear, but not pure silence', data.some((v) => v !== 0) && data.every((v) => Math.abs(v) <= 0.0001));
}

const ui = readFileSync('src/coach/ReadAloud.tsx', 'utf8');
ok('the switch starts off and is not saved on the device', /useState\(false\)/.test(ui) && !/localStorage|sessionStorage/.test(ui));
ok('the voice is silenced when the tab is hidden or the page is left', /visibilitychange/.test(ui) && /pagehide/.test(ui));
ok('the page says it can talk over a screen reader, and what dictation involves', /screen reader/.test(ui) && /dictation/.test(ui) && /maker/.test(ui));
ok('it exists only in builds with the switch on', /VITE_COACH_VOICE === 'on'/.test(ui));
for (const f of ['src/coach/CoachDemo.tsx', 'src/coach/SealedChat.tsx']) {
  const src = readFileSync(f, 'utf8');
  ok(`${f}: has the switch, reads replies and the safety notice`, /<ReadAloudSwitch/.test(src) && /<Spoken /.test(src) && /<Spoken [^>]*>\s*(?:\{\/\*[^*]*\*\/\}\s*)?<FlagNotice/.test(src));
}
const { reviewEnv } = await import('../src/lib/envReview.ts');
ok('the switch is listed for review if it appears on production', reviewEnv([{ key: 'VITE_COACH_VOICE', value: 'on', inProduction: true }]).some((f) => f.key === 'VITE_COACH_VOICE' && f.level === 'REVIEW'));

// The choice screen and the opening notes can be heard before anything is agreed to (owner, 2026-12-12).
{
  const demoSrc = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
  const choiceSrc = readFileSync('src/coach/ProviderChoice.tsx', 'utf8');
  ok('the choice screen is marked as readable and carries the button near its heading', /<section [^>]*data-read-page/.test(choiceSrc) && choiceSrc.indexOf('{pageReader}') > -1 && choiceSrc.indexOf('{pageReader}') < choiceSrc.indexOf('<div className={`grid'));
  ok('the coach passes the button to the choice screen', /<ProviderChoice [^>]*pageReader=\{<ReadPageButton voice=\{voice\} \/>\}/.test(demoSrc));
  ok('the opening notes are marked as readable and carry the button before them', /<section [^>]*aria-labelledby="coach-title" data-read-page>/.test(demoSrc) && demoSrc.indexOf('<ReadPageButton voice={voice} />', demoSrc.indexOf('A short conversation with the Nenya coach')) > -1);
  const uiSrc = readFileSync('src/coach/ReadAloud.tsx', 'utf8');
  ok('the button reads its own screen, can stop, and goes quiet when the screen is left', /closest(<HTMLElement>)?\('\[data-read-page\]'\)/.test(uiSrc) && /Read this page to me/.test(uiSrc) && /useEffect\(\(\) => \(\) => voice\.stop\(\), \[\]\)/.test(uiSrc));
}
ok('the output is held open from each press that reads', (() => { const u = readFileSync('src/coach/ReadAloud.tsx', 'utf8'); return /holdOutputOpen\(audio\.current\.context\)/.test(u) && /say: \(text: string, line\?: AiLine\) => \{ startAudio\(\);/.test(u) && /else \{\s*startAudio\(\);/.test(u); })());
