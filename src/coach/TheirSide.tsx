import { useId, useState } from 'react';
import { MET, NEED_GROUPS, UNMET, Browser, type Picked } from './WordPanel';
import { composeGuess } from '../lib/sentenceBuilder';

// Stretch's "their side" exercise (docs/coach-stretch-their-side.md): an offer under a reply, then two blanks that make one sentence, said as a guess. The site decides when it
// is offered. It uses no model and sends nothing: the sentence goes into the message box, and goes anywhere only when the person sends their message.

const parts = (s: string): string[] => s.split(',').map((x) => x.trim()).filter(Boolean);

export function TheirSide({ onUse, accent }: { onUse: (sentence: string) => boolean; accent: string }) {
  const [open, setOpen] = useState(false);
  const [feeling, setFeeling] = useState('');
  const [need, setNeed] = useState('');
  const [full, setFull] = useState(false);
  const id = useId();
  const sentence = composeGuess(feeling, need);
  const toggled = (value: string, word: string): string => {
    const have = parts(value);
    return (have.includes(word) ? have.filter((w) => w !== word) : [...have, word]).join(', ');
  };
  const picked = (value: string, kind: Picked['kind']): Picked[] => parts(value).map((word) => ({ kind, word }));
  const field = (key: string, label: string, value: string, set: (v: string) => void, summary: string, words: React.ReactNode) => (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-${key}`} className="block text-sm font-medium">
        {label}
      </label>
      <input id={`${id}-${key}`} type="text" value={value} onChange={(e) => { setFull(false); set(e.target.value); }} className="min-h-11 w-full rounded-md border border-border bg-background px-2.5 py-1 text-sm" />
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer py-2 text-muted-foreground">{summary}</summary>
        <div className="space-y-2 pt-1">{words}</div>
      </details>
    </div>
  );
  return (
    <div className="ml-9 text-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 text-left underline underline-offset-2">
        Want to try something harder? Guess what they might have been feeling and needing.
      </button>
      {open && (
        <div className="mt-2 space-y-4 rounded-xl border border-border bg-card/60 p-3">
          <p className="text-muted-foreground">This is only a guess. Understanding what might be behind what someone did is not agreeing with it, and you can stop here.</p>
          {field('feeling', 'They might have felt…', feeling, setFeeling, 'Find a feeling word', (
            <>
              <Browser kind="feeling" groups={UNMET} query="" picked={picked(feeling, 'feeling')} onPick={(p) => setFeeling((v) => toggled(v, p.word))} accent={accent} label="Feelings when a need is not met" />
              <p className="text-muted-foreground">When a need is met:</p>
              <Browser kind="feeling" groups={MET} query="" picked={picked(feeling, 'feeling')} onPick={(p) => setFeeling((v) => toggled(v, p.word))} accent={accent} label="Feelings when a need is met" />
            </>
          ))}
          {field('need', 'Because they might need…', need, setNeed, 'Find a need word', <Browser kind="need" groups={NEED_GROUPS} query="" picked={picked(need, 'need')} onPick={(p) => setNeed((v) => toggled(v, p.word))} accent={accent} label="Needs, met or not yet met" />)}
          <div className="space-y-2" aria-live="polite">
            <p className="rounded-lg border border-border bg-background p-2">{sentence || 'Nothing yet. Fill in either blank and the sentence shows here.'}</p>
            {full && <p role="status">That would be longer than the message box allows. Shorten a blank.</p>}
          </div>
          <button
            type="button"
            disabled={!sentence}
            onClick={() => {
              if (onUse(sentence)) { setFeeling(''); setNeed(''); setFull(false); setOpen(false); } else setFull(true);
            }}
            className="min-h-11 rounded-md border border-border px-3 py-1 transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
          >
            Put it in my message
          </button>
        </div>
      )}
    </div>
  );
}
