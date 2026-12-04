// Sound on phones: every player wakes a paused audio context, randomize starts during the tap, and the play buttons say what to check.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { playSignature } from '../src/lib/sessionSound.ts';
import { playSequence } from '../src/lib/melodyPlayer.ts';
import { playChords } from '../src/lib/chords.ts';
import { playNote, playMelody, CHROMATIC_NOTES } from '../src/lib/audio.ts';

let resumed = 0;
let state = 'suspended';
// Any node, parameter or method the players ask for.
const anything = (): any => new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : anything()), apply: () => anything(), set: () => true });
class FakeContext {
  constructor() {
    return new Proxy({}, {
      get: (_t, k) => {
        if (k === 'state') return state;
        if (k === 'currentTime') return 0;
        if (k === 'resume') return () => { resumed++; return Promise.resolve(); };
        if (k === 'close') return () => Promise.resolve();
        return anything();
      },
    }) as FakeContext;
  }
}
const timers: ReturnType<typeof setTimeout>[] = [];
const later = (fn: () => void, ms: number) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
(globalThis as any).window = { AudioContext: FakeContext, setTimeout: later, clearTimeout };

const players: [string, () => unknown][] = [
  ['the signature', () => playSignature('#AA3366', '#3366AA')()],
  ['the melody', () => playSequence([0, 1], CHROMATIC_NOTES)()],
  ['the chords', () => playChords([[0, 1, 2]], CHROMATIC_NOTES, 'raw', { westernScale: true })()],
  ['a single note', () => playNote(0)],
  ['the six-note melody', () => playMelody([0])],
];
const real = globalThis.setTimeout;
(globalThis as any).setTimeout = () => 0;
const results = players.map(([name, play]) => {
  const got = ['suspended', 'interrupted', 'running'].map((s) => { state = s; resumed = 0; play(); return resumed; });
  return [name, got] as const;
});
(globalThis as any).setTimeout = real;
timers.forEach(clearTimeout);
for (const [name, got] of results) ok(`${name} wakes a paused or interrupted context, and leaves a running one alone`, got.join() === '1,1,0', got.join());

const read = (f: string) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const gateway = read('src/app/components/pages/SoundGatewayPage.tsx');
const randomize = gateway.slice(gateway.indexOf('const handleRandomize'), gateway.indexOf('const handleSelectTimbre'));
ok('randomize starts its sound during the tap, not after a delay', /playSequence\(/.test(randomize) && !/setTimeout/.test(randomize));
for (const f of ['src/coach/SessionKeyPicker.tsx', 'src/coach/CoachDemo.tsx', 'src/app/components/pages/SoundGatewayPage.tsx'])
  ok(`${f} says what to check when there is no sound`, /\{NO_SOUND_HINT\}/.test(read(f)));
ok('the hint names the silent switch and volume', /No sound\? Check your phone’s silent switch and volume\./.test(read('src/lib/soundWake.ts')));
