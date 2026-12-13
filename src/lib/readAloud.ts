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

const LONGEST = 200; // characters; long single utterances are cut off in some browsers

export function sentences(text: string): string[] {
  const out: string[] = [];
  for (const part of text.split(/(?<=[.!?…])\s+|\n+/)) {
    let rest = part.trim();
    while (rest.length > LONGEST) {
      const space = rest.lastIndexOf(' ', LONGEST);
      const cut = space > 0 ? space : LONGEST;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

export function createReader(synth: SynthLike, make: (text: string) => UtteranceLike, onSpeaking: (speaking: boolean) => void) {
  let waiting = 0;
  let round = 0; // a stopped round's late "ended" events are ignored
  const once = new Set<string>();
  const say = (text: string, voice: VoiceLike) => {
    const parts = sentences(text);
    for (const p of parts) {
      const u = make(p);
      u.voice = voice;
      u.lang = voice.lang.replace('_', '-');
      const mine = round;
      u.onend = u.onerror = () => { if (mine === round && --waiting === 0) onSpeaking(false); };
      waiting++;
      synth.speak(u);
    }
    onSpeaking(waiting > 0);
  };
  return {
    say,
    /** Says an item the first time it appears, and never again by itself. */
    sayOnce(key: string, text: string, voice: VoiceLike) {
      if (once.has(key)) return;
      once.add(key);
      say(text, voice);
    },
    stop() {
      round++;
      waiting = 0;
      synth.cancel();
      onSpeaking(false);
    },
  };
}
