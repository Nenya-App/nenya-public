// The one audio element that plays the paid voice and its samples (docs/superpowers/specs/2026-12-30-voice-tiers-design.md). An element rather than an
// AudioBufferSourceNode, because it can play slower without lowering the pitch.
import type { VoiceModel } from './voiceCatalog.ts';

export interface AudioLike {
  src: string; preservesPitch: boolean; playbackRate: number; defaultPlaybackRate: number;
  onended: any; onerror: any; onpause: any; // loose, so the browser's own element fits
  readonly paused: boolean; readonly ended: boolean;
  play: () => Promise<void>; pause: () => void;
}
interface Urls { createObjectURL: (b: Blob) => string; revokeObjectURL: (u: string) => void }

/** A few milliseconds of silence as a WAV file, made here so the page needs no other address for it. */
function silence(): Blob {
  const samples = 80, bytes = new DataView(new ArrayBuffer(44 + samples));
  const word = (at: number, s: string) => [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF'); bytes.setUint32(4, 36 + samples, true); word(8, 'WAVEfmt ');
  bytes.setUint32(16, 16, true); bytes.setUint16(20, 1, true); bytes.setUint16(22, 1, true); // plain PCM, one channel
  bytes.setUint32(24, 8000, true); bytes.setUint32(28, 8000, true); bytes.setUint16(32, 1, true); bytes.setUint16(34, 8, true);
  word(36, 'data'); bytes.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) bytes.setUint8(44 + i, 128);
  return new Blob([bytes.buffer], { type: 'audio/wav' });
}

export function createPlayer(make: () => AudioLike, urls: Urls) {
  let element: AudioLike | null = null;
  let speed = 1;
  let model: VoiceModel = 'kokoro';
  let end: (() => void) | null = null; // ends what is playing now
  const get = (): AudioLike => (element ??= make());
  const setRate = () => { const a = get(); a.defaultPlaybackRate = a.playbackRate = model === 'xai' ? 1 : speed; }; // xAI voices are not slowed
  const stop = () => end?.();
  return {
    stop,
    /** Called from a press: some phones play a page's audio only if the element was first played by one. */
    unlock() {
      stop();
      const url = urls.createObjectURL(silence());
      const a = get();
      a.src = url;
      void a.play().catch(() => {}).finally(() => urls.revokeObjectURL(url));
    },
    setSpeed(next: number) { speed = next; if (end) setRate(); },
    /** Resolves when it has been heard or is stopped, and rejects when it cannot be played. */
    play(source: Blob | string, of: VoiceModel): Promise<void> {
      stop();
      const a = get();
      const url = typeof source === 'string' ? null : urls.createObjectURL(source);
      return new Promise<void>((resolve, reject) => {
        let over = false;
        const finish = (failed: boolean) => {
          if (over) return;
          over = true;
          end = null;
          a.onended = a.onerror = a.onpause = null;
          if (url) urls.revokeObjectURL(url);
          if (failed) reject(new Error('audio')); else resolve();
        };
        end = () => { a.pause(); finish(false); };
        a.onended = () => finish(false);
        a.onerror = () => finish(true);
        // Paused from outside (headphones unplugged, media keys, an interruption): neither of the above comes, and the replies behind this one would wait
        // for ever. A late event from an earlier stop or source finds the element playing again, and the one at the end is left to `onended`.
        a.onpause = () => { if (a.paused && !a.ended) finish(false); };
        a.src = url ?? (source as string);
        a.preservesPitch = true;
        model = of;
        setRate(); // after the source: loading one resets the rate
        a.play().catch(() => finish(true));
      });
    },
  };
}
