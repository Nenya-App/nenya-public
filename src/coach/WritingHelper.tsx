import { useEffect, useState } from 'react';
import { Button } from '../app/components/ui/button';
import { Textarea } from '../app/components/ui/textarea';
import { SentenceBuilder } from './SentenceBuilder';
import { AiMinorsNotice } from './AiMinorsNotice';
import { HelperReport } from './HelperReport';
import { HelperParents } from './HelperParents';
import { helperIsOff } from '../lib/helperOff';
import { useHumanCheck } from './useHumanCheck';
import { addSentenceToDraft } from '../lib/sentenceBuilder';
import { askForSuggestion, HELPER_MAX_CHARS, type HelperResult } from '../lib/helperClient';
import { HELPER_CLOSING_HOUR, HELPER_CLOSING_USED, HELPER_GREETING, HELPER_GREETING_MORE, helperStatus, loadUse, recordUse, saveUse } from '../lib/helperLimits';
import { declinedTopic, noticeFor, type Declined } from '../lib/helperTopics';
import { checkConversation, noticeIntro, resourcesFor, type Resource, type SafetyFlag } from '../lib/safetyFlags';

// The writing helper (docs/writing-helper.md): one box, one button, one suggestion in the person's own words. It takes the place of the coach's conversation when
// the build has VITE_COACH_SHAPE=helper. No greeting from a "voice", no replies, no questions about feelings, nothing sent in a conversation.
// The wording on the page is a draft for the owner to approve or change.

const norm = (c: string, fallback: string): string => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : fallback);

// Every notice: a grown-up you trust, with 988 one tap away to call or to text, then the lines that fit.
function HelpLines({ flag, lead, extra = [] }: { flag?: SafetyFlag; lead?: string; extra?: Resource[] }) {
  const lines = flag || !lead ? resourcesFor(flag?.category ?? 'self-harm', flag?.kind, flag?.tier) : extra;
  return (
    <section aria-label="Help" className="space-y-2 rounded-xl border border-border bg-card/60 p-4" data-helper-notice>
      <p className="text-sm">{lead ?? (flag ? noticeIntro(flag) : 'This is something to talk over with a person.')}</p>
      <p className="text-sm font-medium">Talk with a grown-up you trust. In the US, you can call or text 988 any time.</p>
      <p className="flex flex-wrap gap-3 text-sm">
        <a href="tel:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Call 988</a>
        <a href="sms:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Text 988</a>
      </p>
      <ul className="space-y-1 text-sm">
        {lines.map((r) => (
          <li key={r.name}>
            <strong>{r.href ? <a href={r.href} className="underline">{r.name}</a> : r.name}</strong>: {r.detail}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function WritingHelper({ colors, onBack, onBreathe }: { colors: { color1: string; color2: string }; onBack?: () => void; onBreathe?: () => void }) {
  const color1 = norm(colors.color1, '#7A9B9E');
  const color2 = norm(colors.color2, '#DAC682');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [notice, setNotice] = useState<{ flag?: SafetyFlag } | null>(null);
  const [declined, setDeclined] = useState<Declined | null>(null);
  const [problem, setProblem] = useState<HelperResult | null>(null);
  const [noWords, setNoWords] = useState(false);
  const [wordsOpen, setWordsOpen] = useState(false);
  const human = useHumanCheck(!busy);
  const [parentsOpen, setParentsOpen] = useState(false);
  const [off, setOff] = useState(() => helperIsOff(typeof window === 'undefined' ? null : window.localStorage));
  // Five a day, closing an hour after the first (src/lib/helperLimits.ts). Kept on this device only; the page watches the clock so the hour can end while it is open.
  const store = typeof window === 'undefined' ? null : window.localStorage;
  const [use, setUse] = useState(() => loadUse(store));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const status = helperStatus(use, now);

  const ask = async (): Promise<void> => {
    const words = text.trim();
    if (!words || busy || !helperStatus(use, Date.now()).open) return;
    setSuggestion('');
    setNotice(null);
    setProblem(null);
    setNoWords(false);
    setDeclined(null);
    // The crisis checks run here first, on this device: a flagged message is never sent, and never gets a suggestion.
    const local = checkConversation([words]);
    if (local) {
      setNotice({ flag: local });
      return;
    }
    // Then the topics the helper declines, also on this device and also before anything is sent.
    const no = declinedTopic(words);
    if (no) {
      setDeclined(no);
      return;
    }
    setBusy(true);
    try {
      const token = await human.take();
      const out = await askForSuggestion(words, { color1, color2 }, token);
      human.reset();
      if (out.kind === 'suggestion') {
        setSuggestion(out.text);
        const next = recordUse(use, Date.now()); // only a shown suggestion counts
        saveUse(store, next);
        setUse(next);
        setNow(Date.now());
      }
      else if (out.kind === 'care') setNotice({ flag: out.flag });
      else if (out.kind === 'none') setNoWords(true);
      else if (out.kind === 'topic') setDeclined(noticeFor(out.topic));
      else setProblem(out);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="size-full flex flex-col bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b bg-background-secondary px-4 py-3 md:px-6" style={{ borderBottomColor: `${color2}40` }}>
        {onBack ? (
          <button type="button" onClick={onBack} className="whitespace-nowrap text-sm text-muted-foreground hover:text-foreground">← Back</button>
        ) : (
          <a href="/" className="whitespace-nowrap text-sm text-muted-foreground hover:text-foreground">← Nenya</a>
        )}
        <span className="text-sm text-muted-foreground">AI writing helper. It isn’t a person, and it doesn’t remember you.</span>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 overflow-y-auto p-4 md:p-6">
        <h1 className="text-xl font-semibold">Writing helper</h1>
        <AiMinorsNotice />
        {off ? (
          <p role="status" className="rounded-xl border border-border bg-card/60 p-4 text-sm" data-helper-off>
            The writing helper is turned off on this device. The breathing tool is below. If something is weighing on you, talk with a grown-up you trust. In the US, you can call or text 988 any time.
          </p>
        ) : (
          <>
        <p className="text-sm">{HELPER_GREETING}</p>
        {status.open ? (
          <>
            <p className="text-sm text-muted-foreground">{HELPER_GREETING_MORE}</p>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void ask();
            }}
          >
            <label htmlFor="helper-words" className="block text-sm font-medium">What happened, in your own words</label>
            <Textarea id="helper-words" value={text} maxLength={HELPER_MAX_CHARS} onChange={(e) => setText(e.target.value)} rows={5} />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{text.length} / {HELPER_MAX_CHARS}</span>
              <Button type="submit" disabled={!text.trim() || busy} style={{ background: `linear-gradient(135deg, ${color1}, ${color2})`, border: 'none' }}>
                Suggest clearer words
              </Button>
            </div>
            <div ref={human.box} />
          </form>
          </>
        ) : (
          <p role="status" className="whitespace-pre-line rounded-xl border border-border bg-card/60 p-4 text-sm" data-helper-closed>
            {'why' in status && status.why === 'hour' ? HELPER_CLOSING_HOUR : HELPER_CLOSING_USED}
          </p>
        )}
        {notice && <HelpLines flag={notice.flag} />}
        {declined && <HelpLines lead={declined.text} extra={declined.lines} />}
        {noWords && <p role="status" className="text-sm">The helper couldn’t find clearer words for that. Nothing was used, and your words are still in the box.</p>}
        {problem && problem.kind === 'unavailable' && (
          <p role="status" className="text-sm">
            {problem.why === 'closed' ? 'The writing helper is closed right now.' : problem.why === 'model' ? 'The writing helper can’t start: the AI model it is set to use isn’t one that has been approved for it. Nothing was sent.' : problem.why === 'region' ? 'The writing helper isn’t open where you are right now.' : 'That didn’t work. Nothing you wrote was kept. You can try again in a moment.'}
          </p>
        )}
        {suggestion && (
          <section aria-label="Suggestion" className="space-y-2 rounded-xl border border-border p-4" data-helper-suggestion>
            <p className="text-xs font-medium text-muted-foreground">Written by an AI from your words</p>
            <Textarea aria-label="Suggested words, which you can change" value={suggestion} onChange={(e) => setSuggestion(e.target.value)} rows={3} />
            <Button type="button" variant="outline" onClick={() => void navigator.clipboard?.writeText(suggestion)}>Copy</Button>
          </section>
        )}
        <SentenceBuilder
          open={wordsOpen}
          onToggle={setWordsOpen}
          accent={color1}
          onUse={(s) => {
            const next = addSentenceToDraft(text, s, HELPER_MAX_CHARS);
            if (next === null) return false;
            setText(next);
            return true;
          }}
        />
          </>
        )}
        {off ? null : <HelperReport />}
        <p className="text-sm">
          <button type="button" onClick={() => setParentsOpen(!parentsOpen)} aria-expanded={parentsOpen} className="min-h-11 text-muted-foreground underline underline-offset-2">For parents</button>
        </p>
        {parentsOpen && <HelperParents onClose={() => setParentsOpen(false)} onTurnedOff={() => { setOff(true); setParentsOpen(false); }} />}
        {onBreathe && <Button type="button" variant="outline" onClick={onBreathe}>The breathing tool</Button>}
      </main>
    </div>
  );
}
