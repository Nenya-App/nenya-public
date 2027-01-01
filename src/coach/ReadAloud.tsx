// The "Read replies aloud" switch and what it reads (docs/coach-voice-scope.md). Off until the visitor turns it on, for this conversation only.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '../app/components/ui/button';
import { createReader, pickVoice } from '../lib/readAloud';
import { aiMode, aiOffered, createQueue, ownerToken } from '../lib/aiVoice';
import { PRICE_CENTS, chosenVoice, normalizeCode, sampleUrl, tierOfCode, voicesFor, type PaidVoice, type Tier, type VoiceModel } from '../lib/voiceCatalog';
import { createPlayer } from '../lib/voicePlayer';
import { VoicePicker } from './VoicePicker';

const inBuild = (): boolean => import.meta.env?.VITE_COACH_VOICE === 'on';

/** What the AI voice needs to say one thing: the exact words, and for a reply the server's proof that it wrote them. */
export interface AiLine { text: string; proof?: string }

export function useReadAloud(service?: { provider?: string; name: string; id?: string }) {
  const synth = inBuild() && typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  // The AI voice: not in the sealed chat (no `service` there), and only where the build offers it.
  const free = aiOffered(aiMode(import.meta.env?.VITE_COACH_AI_VOICE), ownerToken());
  const sales = inBuild() && !!service && import.meta.env?.VITE_VOICE_SALES === 'on';
  const ai = inBuild() && !!service && (free || sales);
  const [code, setCode] = useState(''); // a bought voice code: in memory only, gone when the page is
  const [spent, setSpent] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [on, setOn] = useState(false);
  const [engine, setEngine] = useState<'device' | 'ai'>('device');
  const [speaking, setSpeaking] = useState(false);
  const [queued, setQueued] = useState(false);
  const [aiFailed, setAiFailed] = useState(false);
  // The two tiers (VITE_VOICE_TIERS=on): a choice of voice, with samples, and a slower speed for some. None of it is kept after the page is gone.
  const serviceId = service?.id;
  const tiers = sales && import.meta.env?.VITE_VOICE_TIERS === 'on' && !!serviceId && voicesFor(serviceId, 'premium').length > 0;
  const [picked, setPicked] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [sampling, setSampling] = useState<string | null>(null);
  const [sampleFailed, setSampleFailed] = useState(false);
  const chosen = tiers ? chosenVoice(serviceId, code, picked) : undefined;
  const latest = useRef(chosen); // read when a reply is fetched, so a change applies from the next thing read
  latest.current = chosen;
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);
  if (tiers && !player.current) player.current = createPlayer(() => new Audio(), URL);
  const sample = useRef(0);
  const reader = useRef<ReturnType<typeof createReader> | null>(null);
  if (synth && !reader.current) reader.current = createReader(synth, (t) => new SpeechSynthesisUtterance(t), setSpeaking);
  const queue = useRef<ReturnType<typeof createQueue> | null>(null);
  if (!queue.current) queue.current = createQueue(setQueued);
  const audio = useRef<{ context: AudioContext | null; playing: AudioBufferSourceNode | null; request: AbortController | null; heard: Map<string, AudioBuffer>; clips: Map<string, { blob: Blob; model: VoiceModel }>; once: Set<string> }>({ context: null, playing: null, request: null, heard: new Map(), clips: new Map(), once: new Set() });

  /** Ends what is being heard. A voice already asked for still arrives and is kept. */
  const quiet = () => {
    queue.current?.stop();
    reader.current?.stop();
    player.current?.stop();
    try { audio.current.playing?.stop(); } catch { /* already over */ }
  };
  const hush = () => {
    quiet();
    audio.current.request?.abort();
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

  const fetchSpeech = async (line: AiLine, chosen: string | undefined): Promise<Response> => {
    audio.current.request = new AbortController();
    const token = ownerToken();
    const res = await fetch('/api/speak', { // with a bought code, or else the test switch
       method: 'POST', signal: audio.current.request.signal, headers: { 'Content-Type': 'application/json', ...(token ? { 'x-nenya-owner': token } : {}) }, body: JSON.stringify({ text: line.text, proof: line.proof, ...(code ? { code } : {}), ...(service?.provider ? { provider: service.provider } : {}), ...(chosen ? { voice: chosen } : {}) }) });
    if (res.status === 402) setSpent(true);
    if (!res.ok) throw new Error('voice');
    return res;
  };

  // With the tiers on, the audio goes through the one audio element, which can slow it without lowering the pitch.
  const playTiered = async (line: AiLine, stale: () => boolean) => {
    const voiceNow = code ? latest.current : undefined; // the free test voice has no choice
    const chosen = voiceNow?.id;
    const key = `${chosen ?? ''}\n${line.text}`; // by voice too: another voice is fetched, not replayed
    let clip = audio.current.clips.get(key);
    if (!clip) {
      clip = { blob: await (await fetchSpeech(line, chosen)).blob(), model: voiceNow?.model ?? 'kokoro' };
      audio.current.clips.set(key, clip);
    }
    if (stale()) return;
    await player.current!.play(clip.blob, clip.model);
  };

  const playAi = async (line: AiLine, stale: () => boolean) => {
    if (tiers) return playTiered(line, stale);
    const context = audio.current.context!;
    let sound = audio.current.heard.get(line.text); // a repeat is not asked for (or charged) again
    if (!sound) {
      sound = await context.decodeAudioData(await (await fetchSpeech(line, undefined)).arrayBuffer());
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
      player.current?.stop(); // a sample never talks over a reply or a notice
      if (line) {
        try { await playAi(line, stale); setAiFailed(false); return; } catch { if (stale()) return; setAiFailed(true); } // onFail: the device voice
      }
      if (voice) await reader.current?.say(text, voice);
    });
  };

  const startAudio = () => {
    if (tiers) { player.current!.unlock(); return; } // from the press itself, as below
    audio.current.context ??= new AudioContext();
    void audio.current.context.resume(); // from the press itself, which browsers require before a page may play sound
  };

  return {
    offered: inBuild(),
    aiOffered: ai,
    sales,
    free,
    hasCode: !!code,
    spent,
    useCode(next: string) { setCode((tiers && normalizeCode(next)) || next.trim()); setSpent(false); setAiFailed(false); },
    tiers,
    serviceId,
    codeTier: code ? tierOfCode(code) : undefined,
    chosenVoice: chosen,
    chooseVoice: setPicked,
    speed,
    setSpeed(next: number) { setSpeed(next); player.current?.setSpeed(next); },
    sampling,
    sampleFailed,
    /** Plays a voice's stored sample, or stops it. Nothing is sent to an AI service. */
    playSample(v: PaidVoice) {
      const mine = ++sample.current;
      const again = sampling === v.id;
      quiet();
      setSampleFailed(false);
      setSampling(again ? null : v.id);
      if (again) return;
      const over = () => { if (sample.current === mine) setSampling(null); };
      player.current!.play(sampleUrl(v), v.model).then(over, () => { over(); setSampleFailed(true); });
    },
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
        if (usingAi) startAudio();
        if (voice) void reader.current?.say('Reading replies aloud.', voice); // said from the press itself, which some phones require before a page may speak
      }
      setOn(!on);
    },
    /** Choosing a voice turns reading on. */
    choose(next: 'device' | 'ai') {
      hush();
      setEngine(next);
      setAiFailed(false);
      if (next === 'ai') startAudio();
      if (next === 'device' && voice) void reader.current?.say('Reading replies aloud.', voice);
      setOn(true);
    },
    say: (text: string, line?: AiLine) => { hush(); read(text, line); },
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
              {voice.sales ? 'AI voice (paid)' : 'AI voice (paid version)'}
            </Button>
          </div>
          {voice.engine === 'ai' && (
            <p className="text-xs text-muted-foreground">
              With the AI voice, the words of the reply are sent to {voice.serviceName} to be turned into sound. {voice.chosenVoice?.model === 'xai' && 'This voice is made with a model from xAI, so the words may reach xAI. '}{voice.free ? 'It is the paid version; it is free while testing.' : ''}
            </p>
          )}
          {voice.tiers && voice.engine === 'ai' && (
            <VoicePicker provider={voice.serviceId!} chosen={voice.chosenVoice!} codeTier={voice.codeTier} sampling={voice.sampling} onChoose={voice.chooseVoice} onSample={voice.playSample} />
          )}
          {voice.tiers && voice.engine === 'ai' && voice.sampleFailed && <p className="text-xs text-muted-foreground" role="status">The sample could not be played.</p>}
          {voice.tiers && voice.engine === 'ai' && voice.chosenVoice!.model !== 'xai' && <SpeedSlider voice={voice} />}
          {voice.engine === 'ai' && voice.sales && <VoiceCodeBox voice={voice} />}
          {voice.aiFailed && <p className="text-xs text-muted-foreground" role="status">The AI voice was not available just now, so this device&rsquo;s voice was used.</p>}
        </div>
      )}
      {!voice.available && <p className="text-xs text-muted-foreground">This browser has no voice that runs on this device, so replies cannot be read aloud here.</p>}
      {explain && voice.available && (
        <p className="text-xs text-muted-foreground">
          {voice.engine === 'device' && 'Uses a voice on this device, so nothing extra is sent anywhere. '}
          If you already use a screen reader, leave it off so the two do not talk over each other. To speak your messages, you can use your device&rsquo;s dictation key; your device&rsquo;s maker may process that audio, under your device&rsquo;s settings.
        </p>
      )}
    </div>
  );
}

/** Slows playback in the browser; the pitch stays the same. */
function SpeedSlider({ voice }: { voice: ReadAloud }) {
  const id = useId();
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <label htmlFor={id}>Speed</label>
      <input id={id} type="range" min={0.7} max={1} step={0.05} value={voice.speed} aria-valuetext={`${voice.speed} times`} onChange={(e) => voice.setSpeed(Number(e.target.value))} />
      <span aria-hidden="true">{voice.speed}&times;</span>
    </div>
  );
}

const price = (tier: Tier): string => `$${PRICE_CENTS[tier] / 100}`;

/** Buying a pack and entering its code. Checkout opens in a new tab so the conversation stays. */
function VoiceCodeBox({ voice }: { voice: ReadAloud }) {
  const [typed, setTyped] = useState('');
  const [failed, setFailed] = useState('');
  const inputId = useId();
  const buy = async (tier?: Tier) => {
    setFailed('');
    const tab = window.open('', '_blank'); // opened from the press itself, or the browser blocks it
    if (tab) tab.opener = null;
    try {
      const res = await fetch('/api/voice-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tier }) });
      const out = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !out.url || !tab) throw new Error(out.error ?? 'checkout');
      tab.location.href = out.url;
    } catch (e) {
      tab?.close();
      setFailed((e as Error).message === 'region' ? 'The voice is only sold in the United States.' : (e as Error).message === 'full' ? 'Sales are full for today.' : 'The payment page could not be opened. Nothing was charged.');
    }
  };
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      {voice.tiers ? (
        <>
          <p>Each pack is paid once, plus any tax, by people in the United States. Link, Stripe&rsquo;s payment service, is the seller. Characters left on a code carry over: use the same code in another conversation.</p>
          <p>Basic: 100,000 characters, {voicesFor(voice.serviceId!, 'basic').length} Basic voices in this conversation.</p>
          <p>Premium: 100,000 characters, {voicesFor(voice.serviceId!, 'premium').length - voicesFor(voice.serviceId!, 'basic').length} Premium voices and the {voicesFor(voice.serviceId!, 'basic').length} Basic ones in this conversation.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => void buy('basic')}>Buy Basic, {price('basic')}</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => void buy('premium')}>Buy Premium, {price('premium')}</Button>
          </div>
        </>
      ) : (
        <>
          <p>100,000 characters cost $5 once, plus any tax, for people in the United States. Link, Stripe&rsquo;s payment service, is the seller.</p>
          <Button type="button" size="sm" variant="outline" onClick={() => void buy()}>Buy voice characters</Button>
        </>
      )}
      <p><a className="underline" href="/coach#voice-refund" target="_blank" rel="noopener">Refunds: an unused pack, within 30 days</a></p>
      <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); voice.useCode(typed); }}>
        <label htmlFor={inputId}>Voice code</label>
        <input id={inputId} className="rounded-md border border-border bg-background px-2 py-1 font-mono" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
        <Button type="submit" size="sm" variant="outline" disabled={!typed.trim()}>Use code</Button>
      </form>
      {voice.hasCode && !voice.spent && <p role="status">{voice.tiers ? 'Code entered. It is kept only while this page is open, until you start a new conversation.' : 'Code entered. It is kept only while this page is open.'}</p>}
      {voice.spent && <p role="status">That code has no characters left, or is not recognised.</p>}
      {failed && <p role="status">{failed}</p>}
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
