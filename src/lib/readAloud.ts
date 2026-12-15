// Reading the coach aloud with a voice that runs on the visitor's own device (docs/coach-voice-scope.md). Free, nothing is sent anywhere and nothing is saved.
// Some browser voices send the text to the browser's maker; those report localService false and are never used.

export interface VoiceLike { name: string; lang: string; localService: boolean; default: boolean }
interface UtteranceLike { voice: any; lang: string; onend: any; onerror: any } // loose, so the browser's own utterance fits
interface SynthLike { speak: (u: any) => void; cancel: () => void }

export const onDeviceVoices = <V extends VoiceLike>(voices: V[]): V[] => voices.filter((v) => v.localService === true && /^en([-_]|$)/i.test(v.lang));

// macOS lists joke and effect voices alongside the ordinary ones.
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Kathy|Fred|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;

export function pickVoice<V extends VoiceLike>(voices: V[]): V | null {
  const score = (v: V) => (/premium/i.test(v.name) ? 100 : /enhanced|siri|natural/i.test(v.name) ? 80 : 0) + (NOVELTY.test(v.name) ? -200 : 0) + (v.default ? 20 : 0) + (/^en[-_]US/i.test(v.lang) ? 5 : 0);
  return onDeviceVoices(voices).map((v, i) => ({ v, i, s: score(v) })).sort((a, b) => b.s - a.s || a.i - b.i)[0]?.v ?? null;
}

// Each new utterance can start with a loud click, so a reply or a screen is spoken as one. Only very long text is split.
const LONGEST = 4000; // characters

export function chunks(text: string): string[] {
  // Headings, labels and list items often have no full stop; one is added so the voice still pauses between lines.
  const whole = text.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l, i, all) => (i < all.length - 1 && !/[.!?…:;,]$/.test(l) ? `${l}.` : l)).join(' ');
  const out: string[] = [];
  let rest = whole;
  while (rest.length > LONGEST) {
    const head = rest.slice(0, LONGEST);
    const sentence = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
    const space = head.lastIndexOf(' ');
    const cut = sentence > 0 ? sentence + 1 : space > 0 ? space : LONGEST;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

interface OutputLike { sampleRate: number; destination: any; createBuffer: (channels: number, length: number, rate: number) => any; createBufferSource: () => any }
const held = new WeakSet<OutputLike>();

/** Keeps the sound output open with a signal too quiet to hear. Firefox clicked when speech ended and the output closed.
 *  It runs until the page closes the output, so there is no later click from stopping it. */
export function holdOutputOpen(context: OutputLike) {
  if (held.has(context)) return;
  held.add(context);
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = i % 2 ? 0.00005 : -0.00005;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(context.destination);
  source.start();
}

export function createReader(synth: SynthLike, make: (text: string) => UtteranceLike, onSpeaking: (speaking: boolean) => void) {
  let waiting = 0;
  let round = 0; // a stopped round's late "ended" events are ignored
  const once = new Set<string>();
  const finished = new Set<() => void>();
  /** Resolves when this text has been spoken, or when reading is stopped. */
  const say = (text: string, voice: VoiceLike): Promise<void> =>
    new Promise<void>((resolve) => {
      const parts = chunks(text);
      let left = parts.length;
      const done = () => { finished.delete(done); resolve(); };
      if (!left) resolve();
      else finished.add(done);
      for (const p of parts) {
        const u = make(p);
        u.voice = voice;
        u.lang = voice.lang.replace('_', '-');
        const mine = round;
        u.onend = u.onerror = () => {
          if (mine !== round) return;
          if (--left === 0) done();
          if (--waiting === 0) onSpeaking(false);
        };
        waiting++;
        synth.speak(u);
      }
      onSpeaking(waiting > 0);
    });
  return {
    say,
    /** Says an item the first time it appears, and never again by itself. */
    sayOnce(key: string, text: string, voice: VoiceLike) {
      if (once.has(key)) return;
      once.add(key);
      void say(text, voice);
    },
    stop() {
      round++;
      waiting = 0;
      synth.cancel();
      for (const done of [...finished]) done();
      onSpeaking(false);
    },
  };
}
