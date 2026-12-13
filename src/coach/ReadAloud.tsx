// The "Read replies aloud" switch and what it reads (docs/coach-voice-scope.md). Off until the visitor turns it on, for this conversation only.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '../app/components/ui/button';
import { createReader, pickVoice } from '../lib/readAloud';

const inBuild = (): boolean => import.meta.env?.VITE_COACH_VOICE === 'on';

export function useReadAloud() {
  const synth = inBuild() && typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [on, setOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const reader = useRef<ReturnType<typeof createReader> | null>(null);
  if (synth && !reader.current) reader.current = createReader(synth, (t) => new SpeechSynthesisUtterance(t), setSpeaking);

  useEffect(() => {
    if (!synth) return;
    const load = () => setVoice(pickVoice(synth.getVoices())); // voices arrive late in some browsers
    load();
    synth.addEventListener?.('voiceschanged', load);
    const hush = () => reader.current?.stop();
    const hidden = () => { if (document.visibilityState === 'hidden') hush(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', hush);
    return () => {
      synth.removeEventListener?.('voiceschanged', load);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', hush);
      synth.cancel();
    };
  }, [synth]);

  return {
    offered: inBuild(),
    available: !!voice,
    on: on && !!voice,
    speaking,
    toggle() {
      if (!voice) return;
      if (on) reader.current?.stop();
      else reader.current?.say('Reading replies aloud.', voice); // said from the press itself, which some phones require before a page may speak
      setOn(!on);
    },
    say: (text: string) => { if (voice) { reader.current?.stop(); reader.current?.say(text, voice); } },
    sayOnce: (key: string, text: string) => { if (voice) reader.current?.sayOnce(key, text, voice); },
    stop: () => reader.current?.stop(),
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
export function Spoken({ voice, children }: { voice: ReadAloud; children: ReactNode }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const appearedOn = useRef(voice.on); // turning the switch on does not replay what is already on screen
  const text = () => box.current?.innerText ?? '';
  useEffect(() => {
    if (appearedOn.current) voice.sayOnce(id, text());
  }, []);
  if (!voice.offered) return <>{children}</>;
  return (
    <div className="space-y-1">
      <div ref={box}>{children}</div>
      {voice.on && (
        <button type="button" className="text-xs text-muted-foreground underline underline-offset-2" onClick={() => voice.say(text())}>
          Read this aloud
        </button>
      )}
    </div>
  );
}
