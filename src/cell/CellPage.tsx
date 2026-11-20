import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Copy, Flag, Lock, Pause, Play, X } from 'lucide-react';
import { Button } from '../app/components/ui/button';
import { Card } from '../app/components/ui/card';
import { EmergencyExitDock } from '../app/components/EmergencyExit';
import OnboardingFlow from '../app/components/OnboardingFlow';
import { FlagNotice } from '../coach/FlagNotice';
import PrivateNotice from './PrivateNotice';
import ReaderNotice from './ReaderNotice';
import { checkOutgoing } from '../lib/rephraseSafety';
import { CellClient, type ShareState } from '../lib/cellClient';
import { normalizeCode, type Opened } from '../lib/cellCrypto';
import type { SafetyFlag } from '../lib/safetyFlags';
import { termsAcceptedFor, useTextSize } from '../lib/deviceMemory';
import { MinimalFooter } from '../app/components/MinimalFooter';
import { LEGAL_EFFECTIVE_DATE } from '../lib/legalDocument';
import { MODES, REPHRASE_LIMITS } from '../lib/privacyModes';
import { askForShare, errorAfterPoll, giveShareAnswer } from './shareActions';
import { rephraseOn } from '../lib/rephraseSwitch';
import { isRpKind } from '../lib/rephraseProtocol';
import { RephraseController } from '../lib/rephraseController';
import RephrasePanel from './RephrasePanel';

// Partner practice ("Dyadic Cells"), for real: two people in an end-to-end encrypted cell (src/lib/cellClient.ts,
// netlify/functions/cell.mts; docs/ghost-footprint-stack.md). The conversation lives only in this page's memory; the
// mailbox holds ciphertext. It deletes a cell at once when either person closes it; after three hours the cell stops working and an hourly job removes it.
//
// Screens: start (make or join) → waiting for the other person → compare the safety colours → the conversation (with a
// pause both people see when a message is flagged, a request, either person's, to share the whole conversation with Nenya if the other agrees, and closing).
// "Send with AI" and "Receive translated" are shown as not available yet: they would send one person's own words to the
// coach route, which is not wired in. With VITE_REPHRASE on the card says instead that there is no AI here (owner's decision:
// no AI in the dyad in v1) and points to rephrasing.

type Stage = 'loading' | 'off' | 'start' | 'waiting' | 'compare' | 'talk' | 'closed';
interface Line {
  from: 'me' | 'them' | 'site';
  text: string;
  opened?: Opened;
}
const STEADY = { ih: 6000, hi: 0, ex: 6000, ho: 0 };
const noop = () => undefined;
const MAX_CHARS = 1000;

const Swatch = ({ c }: { c: string }) => <span className="inline-block size-10 rounded-full border border-border" style={{ background: c }} aria-label={c} role="img" />;

/** The sharing card beside the conversation: what each person is shown while a request to share is asked, answered or finished. It holds no state of its own. */
export function SharePanel({ share, shared, busy, canAsk, onAsk, onAnswer }: { share: ShareState | null; shared: boolean; busy: boolean; canAsk: boolean; onAsk: () => void; onAnswer: (agree: boolean) => void }) {
  return (
    <Card className="space-y-2 p-3 text-muted-foreground">
      <p className="font-medium text-foreground">Share this conversation with Nenya</p>
      {share?.state === 'pending' && !share.mine ? (
        <div role="alert" className="space-y-2 text-foreground">
          <p>The other person asks to share this whole conversation with Nenya. It includes your words and theirs, with the times. A person at Nenya would read it. It is kept for 90 days, then deleted. Nenya cannot confirm it matches what was written.</p>
          <p>If you say No, nothing is sent.</p>
          <div className="flex gap-2">
            <Button className="gap-2" onClick={() => onAnswer(true)} disabled={busy}>Yes, share it</Button>
            <Button variant="outline" onClick={() => onAnswer(false)} disabled={busy}>No, send nothing</Button>
          </div>
        </div>
      ) : share?.state === 'pending' ? (
        <p role="status">Waiting for the other person to answer. Nothing has been sent. The request lapses after 10 minutes.</p>
      ) : share?.state === 'agreed' || share?.state === 'used' || shared ? (
        <p role="status">{shared || share?.state === 'used' ? 'The conversation was shared with Nenya, because you both agreed.' : share.mine ? 'You both agreed. Sending now.' : 'You agreed. The other person\u2019s device sends it.'}</p>
      ) : (
        <>
          {(share?.state === 'declined' || share?.state === 'expired') && <p role="status">{share.state === 'declined' ? 'It was not shared. Nothing was sent.' : 'The request ran out. Nothing was sent.'}</p>}
          <p>Either of you can ask. It is shared only if the other person agrees. What would be shared: the whole conversation, your messages and theirs, with the times. A person at Nenya would keep it for 90 days. Nenya cannot confirm it matches what was written.</p>
          <Button variant="outline" className="gap-2" onClick={onAsk} disabled={busy || !canAsk}><Flag className="size-4" aria-hidden="true" /> Ask to share the conversation</Button>
        </>
      )}
      <p>If someone is threatening you or you are in danger, leave and call your local emergency number: Nenya cannot step in during a cell. If the other person is hurting or threatening you, you do not need their agreement to leave: close the cell. You can then email info@nenya.biz yourself with your own copy of what you saw. Nenya cannot see this conversation unless you both agree.</p>
    </Card>
  );
}

export default function CellPage() {
  const [agreed, setAgreed] = useState(() => termsAcceptedFor(LEGAL_EFFECTIVE_DATE));
  useTextSize(); // a remembered size applies here too, when the Terms panel is not shown
  const [stage, setStage] = useState<Stage>('loading');
  const [code, setCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [colors, setColors] = useState<[string, string] | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [draft, setDraft] = useState('');
  // With VITE_REPHRASE on: the writer's own private check found something in the draft (shown to nobody else; a second press sends).
  const [privateFlag, setPrivateFlag] = useState<SafetyFlag | null>(null);
  const [paused, setPaused] = useState<null | { by: 'me' | 'them'; flag?: SafetyFlag; text?: string }>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState<ShareState | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shared, setShared] = useState(false);
  const [closedWhy, setClosedWhy] = useState('');
  const client = useRef<CellClient | null>(null);
  const exiting = useRef(false);
  // Rephrasing (VITE_REPHRASE, off by default): made when the two devices are connected, emptied when the cell closes.
  const rephrase = useRef<RephraseController | null>(null);

  useEffect(() => {
    fetch('/api/cell?status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setStage(j?.enabled === true ? 'start' : 'off'))
      .catch(() => setStage('off'));
  }, []);

  // Leaving with a cell open: close it for both people, so nothing waits on the server.
  useEffect(() => {
    // With rephrasing on, a page that is only hidden (it may come back: the browser keeps it, `persisted`) does not end the cell for
    // both people: the other person is told it is away, and asked "Still there?" after two minutes. A page that is really going
    // closes the cell as before, because its keys go with it.
    const leave = (e: PageTransitionEvent) => {
      if (rephraseOn() && e.persisted && rephrase.current) return;
      void client.current?.close();
    };
    const visibility = () => {
      if (!rephraseOn() || !rephrase.current) return;
      void rephrase.current.signal(document.visibilityState === 'hidden' ? 'away' : 'back');
    };
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    if (stage !== 'talk' && stage !== 'waiting' && stage !== 'compare') return;
    const warn = (e: BeforeUnloadEvent) => {
      if (exiting.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [stage]);

  const listen = (c: CellClient) => {
    c.listen({
      onConnected: (cols) => {
        if (rephraseOn()) rephrase.current = new RephraseController(c);
        setColors(cols);
        setStage('compare');
      },
      onMessage: (m) => {
        if (m.kind === 'pause') setPaused({ by: 'them' });
        else if (m.kind === 'resume') setPaused(null);
        else if (m.kind === 'text') setLines((l) => [...l, { from: 'them', text: m.text, opened: m }]);
        else if (isRpKind(m.kind)) rephrase.current?.handle(m);
      },
      onFlag: (flag, m) => {
        // A crisis message from the other person: it is shown with resources, and the cell pauses for both.
        setPaused({ by: 'me', flag, text: m.text });
        void c.send({ kind: 'pause', text: '' }).catch(() => undefined);
      },
      onShare: (st) => {
        setShare(st);
        setError((e) => errorAfterPoll(e, st));
      },
      onReported: () => setShared(true),
      onClosed: (why) => {
        rephrase.current?.clearAll();
        rephrase.current = null;
        setClosedWhy(why === 'me' ? 'You closed the cell.' : why === 'expired' ? 'The cell reached its three-hour limit and was deleted.' : 'The other person closed the cell.');
        setStage('closed');
      },
      onError: () => setError('The connection is having trouble. Nenya will keep trying.'),
    });
  };

  const create = async () => {
    setError('');
    try {
      const c = await CellClient.create();
      client.current = c;
      setCode(c.code);
      setStage('waiting');
      listen(c);
    } catch {
      setError('A cell could not be made just now. Please try again in a moment.');
    }
  };

  const join = async () => {
    setError('');
    const n = normalizeCode(joinCode);
    if (!n) {
      setError('That does not look like a cell code. It is 16 letters and digits, in four groups of four.');
      return;
    }
    try {
      const c = await CellClient.join(n);
      client.current = c;
      setCode(c.code);
      setStage('waiting');
      listen(c);
    } catch (e) {
      const m = e instanceof Error ? e.message : '';
      setError(m === 'taken' ? 'Two people are already in that cell.' : m === 'closed' || m === 'no cell' ? 'There is no open cell with that code. Check it with the person who made it.' : 'You could not join just now. Please try again.');
    }
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || !client.current || paused) return;
    if (rephraseOn() && !privateFlag) {
      const f = checkOutgoing([text]);
      if (f) {
        setPrivateFlag(f);
        return;
      }
    }
    setError('');
    try {
      await client.current.send({ kind: 'text', text });
      setLines((l) => [...l, { from: 'me', text }]);
      setDraft('');
      setPrivateFlag(null);
    } catch {
      setError('That message could not be sent. It is still in the box; try again.');
    }
  };

  const ask = async () => {
    if (!client.current) return;
    setShareBusy(true);
    setError('');
    await askForShare(client.current, { setShare, setError });
    setShareBusy(false);
  };

  const answer = async (agree: boolean) => {
    if (!client.current || !share) return;
    setShareBusy(true);
    await giveShareAnswer(client.current, share, agree, { setShare, setError });
    setShareBusy(false);
  };

  const close = async () => {
    await client.current?.close();
    client.current = null;
  };

  const pauseMine = async () => {
    setPaused({ by: 'me' });
    await client.current?.send({ kind: 'pause', text: '' }).catch(() => undefined);
  };
  const resume = async () => {
    setPaused(null);
    await client.current?.send({ kind: 'resume', text: '' }).catch(() => undefined);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the code is on screen to copy by hand */
    }
  };

  return (
    <>
      <EmergencyExitDock show onEmergencyExit={() => { exiting.current = true; void client.current?.close(); }} />
      {!agreed && <OnboardingFlow skipRhythm technique={STEADY} onTechniqueChange={noop} onFinish={() => setAgreed(true)} />}
      <div className="flex size-full flex-col overflow-y-auto bg-background" {...(!agreed ? ({ inert: '' } as Record<string, string>) : {})}>
        <header className="flex items-center gap-3 border-b border-border px-4 py-3">
          <a href="/about/partner-practice" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" /> About partner practice
          </a>
          <h1 className="ml-auto flex items-center gap-2 text-base">
            <Lock className="size-4" aria-hidden="true" /> Partner practice
          </h1>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-8">
          {error && <p role="alert" className="rounded-md border border-amber-600 p-3 text-sm">{error}</p>}

          {stage === 'loading' && <p role="status" className="text-sm text-muted-foreground">Loading…</p>}

          {stage === 'off' && (
            <Card className="space-y-3 p-6">
              <h2 className="text-xl">Not open yet</h2>
              <p className="text-sm text-muted-foreground">Partner practice is being tested and is not open to visitors yet. The About page describes what it will be.</p>
              <a className="text-sm underline underline-offset-4" href="/about/partner-practice">Read about partner practice</a>
            </Card>
          )}

          {stage === 'start' && (
            <>
              <section className="space-y-2">
                <h2 className="text-2xl">Two people, one structured conversation</h2>
                <p className="text-sm text-muted-foreground">{MODES.cell.summary} {MODES.cell.encryption}</p>
                <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                  {MODES.cell.limits.map((l) => <li key={l}>{l}</li>)}
                  {rephraseOn() && REPHRASE_LIMITS.map((l) => <li key={l}>{l}</li>)}
                  <li>The cell is deleted when either of you closes it. It stops working after three hours and is cleared soon after.</li>
                </ul>
                <p className="text-xs text-muted-foreground">This is a practice space, not therapy, and not for emergencies. In the US, call or text 988.</p>
              </section>
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="space-y-3 p-5">
                  <h3 className="text-lg">Make a cell</h3>
                  <p className="text-sm text-muted-foreground">You get a code to give to one person yourself: in person, by phone, or in a message you trust.</p>
                  <Button onClick={create}>Make a cell</Button>
                </Card>
                <Card className="space-y-3 p-5">
                  <h3 className="text-lg">Join a cell</h3>
                  <label htmlFor="join-code" className="text-sm text-muted-foreground">The code the other person gave you</label>
                  <input id="join-code" className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm uppercase" placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" spellCheck={false} value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
                  <Button variant="outline" onClick={join} disabled={!joinCode.trim()}>Join</Button>
                </Card>
              </div>
            </>
          )}

          {stage === 'waiting' && (
            <Card className="space-y-4 p-6 text-center">
              <h2 className="text-xl">{client.current?.role === 'a' ? 'Give this code to the other person' : 'Joining…'}</h2>
              {client.current?.role === 'a' && (
                <>
                  <p className="font-mono text-2xl tracking-wider" aria-label={`Cell code ${code.split('').join(' ')}`}>{code}</p>
                  <Button variant="outline" onClick={copy} className="gap-2">
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? 'Copied' : 'Copy the code'}
                  </Button>
                  <p className="text-xs text-muted-foreground">Share it only with the person you mean to talk with. Nenya never sees the code itself.</p>
                </>
              )}
              <p role="status" className="text-sm text-muted-foreground">Waiting for the other person…</p>
              <Button variant="ghost" onClick={close}>Cancel and delete the cell</Button>
            </Card>
          )}

          {stage === 'compare' && colors && (
            <Card className="space-y-4 p-6 text-center">
              <h2 className="text-xl">Check that it is really the two of you</h2>
              <div className="flex justify-center gap-3"><Swatch c={colors[0]} /><Swatch c={colors[1]} /></div>
              <p className="font-mono text-sm">{colors[0]} · {colors[1]}</p>
              <p className="text-sm text-muted-foreground">
                Ask the other person which two colours they see, by voice or in person if you can. If they are the same, no one is in between. If they are different,
                close the cell.
              </p>
              <div className="flex justify-center gap-2">
                <Button onClick={() => setStage('talk')}>They match</Button>
                <Button variant="outline" onClick={close}>They do not match: close</Button>
              </div>
            </Card>
          )}

          {stage === 'talk' && (
            <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
              <section className="space-y-4" aria-label="Conversation">
                <ol className="space-y-3" aria-live="polite">
                  {lines.length === 0 && <li className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">You are connected. Take turns: one shares, the other reflects back what they heard.</li>}
                  {lines.map((l, i) => (
                    <li key={i} className={`max-w-[85%] rounded-lg border p-3 text-sm ${l.from === 'me' ? 'ml-auto border-primary/30 bg-primary/5' : 'border-border'}`}>
                      <p className="mb-1 text-xs text-muted-foreground">{l.from === 'me' ? 'You' : 'The other person'}</p>
                      <p className="whitespace-pre-wrap">{l.text}</p>
                    </li>
                  ))}
                </ol>

                {paused && (
                  <Card className="space-y-3 border-amber-600 p-4">
                    <p className="text-sm">
                      {paused.flag
                        ? 'A message in this cell may be about someone being in danger. The cell is paused for both of you.'
                        : paused.by === 'me'
                          ? 'You paused the cell. Take the time you need.'
                          : 'The other person paused the cell.'}
                    </p>
                    {paused.flag && paused.text && (rephraseOn() ? <ReaderNotice flag={paused.flag} /> : <FlagNotice flag={paused.flag} flaggedMessage={paused.text} safetyCard={false} />)}
                    <Button variant="outline" className="gap-2" onClick={resume}><Play className="size-4" /> Continue the conversation</Button>
                  </Card>
                )}

                {privateFlag && <PrivateNotice flag={privateFlag} />}
                <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
                  <label htmlFor="cell-draft" className="text-xs text-muted-foreground">Your message, encrypted on this device before it is sent</label>
                  <textarea id="cell-draft" className="min-h-24 w-full rounded-md border border-border bg-background p-3 text-sm" maxLength={MAX_CHARS} value={draft} onChange={(e) => { setDraft(e.target.value); setPrivateFlag(null); }} disabled={!!paused} />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">{draft.length}/{MAX_CHARS}</span>
                    <Button type="submit" disabled={!draft.trim() || !!paused}>{privateFlag ? 'Send as it is' : 'Send'}</Button>
                  </div>
                </form>
                {rephraseOn() && rephrase.current && <RephrasePanel ctl={rephrase.current} client={client.current} paused={!!paused} onPause={() => void pauseMine()} onResume={() => void resume()} onCloseCell={() => void close()} />}
              </section>

              <aside className="space-y-4 text-xs">
                <Card className="space-y-2 p-3">
                  <p className="font-medium">Safety colours</p>
                  {colors && <div className="flex gap-2"><Swatch c={colors[0]} /><Swatch c={colors[1]} /></div>}
                </Card>
                <Card className="space-y-1 p-3 text-muted-foreground">
                  <p className="font-medium text-foreground">Facilitation guide</p>
                  <p>Take turns sharing and listening.</p>
                  <p>Reflect back what you heard.</p>
                  <p>Focus on feelings and needs.</p>
                  <p>No advice or solutions.</p>
                </Card>
                <Card className="space-y-1 p-3 text-muted-foreground">
                  <p className="font-medium text-foreground">AI help</p>
                  <p>{rephraseOn() ? 'There is no AI in this cell. To work on a phrase together, use Rephrase together: you mark the words yourselves. Your messages go only to the other person.' : '"Send with AI" and "Receive translated" are not available yet. Your messages go only to the other person.'}</p>
                </Card>
                <SharePanel share={share} shared={shared} busy={shareBusy} canAsk={lines.length > 0} onAsk={() => void ask()} onAnswer={(agree) => void answer(agree)} />
                <div className="flex flex-col gap-2">
                  <Button variant="outline" className="gap-2" onClick={pauseMine} disabled={!!paused}><Pause className="size-4" /> Pause</Button>
                  <Button variant="outline" className="gap-2" onClick={close}><X className="size-4" /> Close and delete the cell</Button>
                </div>
              </aside>
            </div>
          )}

          {stage === 'closed' && (
            <Card className="space-y-3 p-6">
              <h2 className="text-xl">The cell is closed</h2>
              <p className="text-sm text-muted-foreground">{closedWhy} Nothing from it was kept on Nenya&rsquo;s side, except the conversation, if you both agreed to share it (kept 90 days).</p>
              <Button onClick={() => { setLines([]); setShare(null); setShared(false); setColors(null); setPaused(null); setCode(''); setJoinCode(''); setError(''); setStage('start'); }}>Start again</Button>
            </Card>
          )}
        </main>
        {/* Forget me erases only what this device keeps (the cell keeps nothing here), then reloads the page. A reload closes an open cell for both people (the pagehide handler above), so the page says so beside the link while one is open. */}
        <MinimalFooter
          extra={
            (stage === 'waiting' || stage === 'compare' || stage === 'talk') && (
              <p>Forget me erases only what this device has saved, not your cell. But it reloads this page, and that closes the cell you have open, for both of you.</p>
            )
          }
        />
      </div>
    </>
  );
}
