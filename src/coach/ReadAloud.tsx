// The "Read replies aloud" switch and what it reads (docs/coach-voice-scope.md). Off until the visitor turns it on, for this conversation only.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '../app/components/ui/button';
import { createReader, holdOutputOpen, pickVoice } from '../lib/readAloud';
import { aiMode, aiOffered, createQueue, ownerToken } from '../lib/aiVoice';

const inBuild = (): boolean => import.meta.env?.VITE_COACH_VOICE === 'on';

/** What the AI voice needs to say one thing: the exact words, and for a reply the server's proof that it wrote them. */
export interface AiLine { text: string; proof?: string }

export function useReadAloud(service?: { provider?: string; name: string }) {
  const synth = inBuild() && typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  // The AI voice: not in the sealed chat (no `service` there), and only where the build offers it.
  const ai = inBuild() && !!service && aiOffered(aiMode(import.meta.env?.VITE_COACH_AI_VOICE), ownerToken());
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [on, setOn] = useState(false);
  const [engine, setEngine] = useState<'device' | 'ai'>('device');
  const [speaking, setSpeaking] = useState(false);
  const [queued, setQueued] = useState(false);
  const [aiFailed, setAiFailed] = useState(false);
  const reader = useRef<ReturnType<typeof createReader> | null>(null);
  if (synth && !reader.current) reader.current = createReader(synth, (t) => new SpeechSynthesisUtterance(t), setSpeaking);
  const queue = useRef<ReturnType<typeof createQueue> | null>(null);
  if (!queue.current) queue.current = createQueue(setQueued);
  const audio = useRef<{ context: AudioContext | null; playing: AudioBufferSourceNode | null; request: AbortController | null; heard: Map<string, AudioBuffer>; once: Set<string> }>({ context: null, playing: null, request: null, heard: new Map(), once: new Set() });

  const hush = () => {
    queue.current?.stop();
    reader.current?.stop();
    audio.current.request?.abort();
    try { audio.current.playing?.stop(); } catch { /* already over */ }
  };

  useEffect(() => {
    if (!synth) return;
    const load = () => setVoice(pickVoice(synth.getVoices())); // voices arrive late in some browsers
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, [synth]);

  useEffect(() => {
    if (!inBuild()) return;
    const hidden = () => { if (document.visibilityState === 'hidden') hush(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', hush);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', hush);
      hush();
      void audio.current.context?.close().catch(() => {});
      audio.current.context = null;
    };
  }, []);

  const usingAi = ai && engine === 'ai';

  const playAi = async (line: AiLine, stale: () => boolean) => {
    const context = audio.current.context!;
    let sound = audio.current.heard.get(line.text); // a repeat is not asked for (or charged) again
    if (!sound) {
      audio.current.request = new AbortController();
      const token = ownerToken();
      const res = await fetch('/api/speak', { method: 'POST', signal: audio.current.request.signal, headers: { 'Content-Type': 'application/json', ...(token ? { 'x-nenya-owner': token } : {}) }, body: JSON.stringify({ text: line.text, proof: line.proof, ...(service?.provider ? { provider: service.provider } : {}) }) });
      if (!res.ok) throw new Error('voice');
      sound = await context.decodeAudioData(await res.arrayBuffer());
      audio.current.heard.set(line.text, sound);
    }
    if (stale()) return;
    await new Promise<void>((resolve) => {
      const source = context.createBufferSource();
      source.buffer = sound!;
      source.connect(context.destination);
      source.onended = () => resolve();
      audio.current.playing = source;
      source.start();
    });
  };

  // One thing to read. With the AI voice chosen everything goes through one queue, so the two voices never overlap; site notices and the
  // safety card stay in the device's voice (free, instant, and it does not depend on the service).
  const read = (text: string, line?: AiLine) => {
    if (!usingAi) { if (voice) void reader.current?.say(text, voice); return; }
    void queue.current!.push(async (stale) => {
      if (line) {
        try { await playAi(line, stale); setAiFailed(false); return; } catch { if (stale()) return; setAiFailed(true); } // onFail: the device voice
      }
      if (voice) await reader.current?.say(text, voice);
    });
  };

  const startAudio = () => {
    audio.current.context ??= new AudioContext();
    void audio.current.context.resume(); // from the press itself, which browsers require before a page may play sound
    holdOutputOpen(audio.current.context);
  };

  return {
    offered: inBuild(),
    aiOffered: ai,
    serviceName: service?.name ?? '',
    engine,
    aiFailed,
    hasDeviceVoice: !!voice,
    available: !!voice || usingAi,
    on: on && (!!voice || usingAi),
    speaking: speaking || queued,
    toggle() {
      if (!voice && !usingAi) return;
      if (on) hush();
      else {
        startAudio();
        if (voice) void reader.current?.say('Reading replies aloud.', voice); // said from the press itself, which some phones require before a page may speak
      }
      setOn(!on);
    },
    /** Choosing a voice turns reading on. */
    choose(next: 'device' | 'ai') {
      hush();
      setEngine(next);
      setAiFailed(false);
      startAudio();
      if (next === 'device' && voice) void reader.current?.say('Reading replies aloud.', voice);
      setOn(true);
    },
    say: (text: string, line?: AiLine) => { startAudio(); hush(); read(text, line); },
    sayOnce: (key: string, text: string, line?: AiLine) => {
      if (audio.current.once.has(key)) return;
      audio.current.once.add(key);
      read(text, line);
    },
    stop: hush,
  };
}

export type ReadAloud = ReturnType<typeof useReadAloud>;

/** Reads the screen it sits on (the nearest data-read-page), for the choice screen and the opening notes: a person can hear them before agreeing to anything. */
export function ReadPageButton({ voice }: { voice: ReadAloud }) {
  useEffect(() => () => voice.stop(), []); // leaving the screen ends the reading
  if (!voice.offered || !voice.available) return null;
  return (
    <Button
      type="button"
      variant="outline"
      className="gap-2"
      onClick={(e) => (voice.speaking ? voice.stop() : voice.say(e.currentTarget.closest<HTMLElement>('[data-read-page]')?.innerText ?? ''))}
    >
      <Volume2 className="size-4" aria-hidden="true" />
      {voice.speaking ? 'Stop reading' : 'Read this page to me'}
    </Button>
  );
}

export function ReadAloudSwitch({ voice, explain = false, stopButton = true }: { voice: ReadAloud; explain?: boolean; stopButton?: boolean }) {
  if (!voice.offered) return null;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-2" aria-pressed={voice.on} disabled={!voice.available} onClick={voice.toggle}>
          <Volume2 className="size-4" aria-hidden="true" />
          Read replies aloud: {voice.on ? 'on' : 'off'}
        </Button>
        {stopButton && voice.speaking && (
          <Button type="button" variant="outline" size="sm" onClick={voice.stop}>
            Stop reading
          </Button>
        )}
      </div>
      {voice.aiOffered && (
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Which voice reads">
            <Button type="button" size="sm" variant={voice.engine === 'device' ? 'secondary' : 'ghost'} aria-pressed={voice.engine === 'device'} disabled={!voice.hasDeviceVoice} onClick={() => voice.choose('device')}>
              This device&rsquo;s voice (free)
            </Button>
            <Button type="button" size="sm" variant={voice.engine === 'ai' ? 'secondary' : 'ghost'} aria-pressed={voice.engine === 'ai'} onClick={() => voice.choose('ai')}>
              AI voice (paid version)
            </Button>
          </div>
          {voice.engine === 'ai' && (
            <p className="text-xs text-muted-foreground">
              With the AI voice, the words of the reply are sent to {voice.serviceName} to be turned into sound. It is the paid version; it is free while testing.
            </p>
          )}
          {voice.aiFailed && <p className="text-xs text-muted-foreground" role="status">The AI voice was not available just now, so this device&rsquo;s voice was used.</p>}
        </div>
      )}
      {!voice.available && <p className="text-xs text-muted-foreground">This browser has no voice that runs on this device, so replies cannot be read aloud here.</p>}
      {explain && voice.available && (
        <p className="text-xs text-muted-foreground">
          Uses a voice on this device, so nothing extra is sent anywhere. If you already use a screen reader, leave it off so the two do not talk over each other. To speak your messages, you can use your device&rsquo;s dictation key; your device&rsquo;s maker may process that audio, under your device&rsquo;s settings.
        </p>
      )}
    </div>
  );
}

/** Something the coach or the site says. Read once when it appears while the switch is on; "Read this aloud" repeats it. */
export function Spoken({ voice, ai, children }: { voice: ReadAloud; ai?: AiLine; children: ReactNode }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const appearedOn = useRef(voice.on); // turning the switch on does not replay what is already on screen
  const text = () => box.current?.innerText ?? '';
  useEffect(() => {
    if (appearedOn.current) voice.sayOnce(id, text(), ai);
  }, []);
  if (!voice.offered) return <>{children}</>;
  return (
    <div className="space-y-1">
      <div ref={box}>{children}</div>
      {voice.on && (
        <button type="button" className="text-xs text-muted-foreground underline underline-offset-2" onClick={() => voice.say(text(), ai)}>
          Read this aloud
        </button>
      )}
    </div>
  );
}
