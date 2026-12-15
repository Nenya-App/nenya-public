import { useId, useState } from 'react';
import { MET, NEED_GROUPS, UNMET, Browser, type Picked } from './WordPanel';
import { judgmentCues, observationNudge } from '../lib/judgmentFlags';
import { composeSentence, type Blanks } from '../lib/sentenceBuilder';
import { CNVC_CREDIT, CNVC_LINK } from '../lib/feelingsNeeds';
import { ExternalLink } from '../app/components/ExternalLink';

// The guided sentence builder for Stretch (docs/coach-stretch-sentence-builder.md). Four optional blanks make one sentence the person can still edit
// in the message box. It uses no model and sends nothing: the coach is not told which blanks were used, and the sentence goes anywhere only when the
// person sends their message. The observation blank asks a question when it sees a word that is often a judgment; the question can be dismissed.
// The wording on the page is drafted for the owner to approve or edit.

const EMPTY: Blanks = { observation: '', feeling: '', need: '', request: '' };
const parts = (s: string): string[] => s.split(',').map((x) => x.trim()).filter(Boolean);

export function SentenceBuilder({ open, onToggle, onUse, accent }: { open: boolean; onToggle: (open: boolean) => void; onUse: (sentence: string) => boolean; accent: string }) {
  const [blanks, setBlanks] = useState<Blanks>(EMPTY);
  const [cuesOff, setCuesOff] = useState(false);
  const [side, setSide] = useState<'unmet' | 'met'>('unmet');
  const [full, setFull] = useState(false);
  const id = useId();
  const set = (k: keyof Blanks, v: string): void => {
    setFull(false);
    setBlanks((b) => ({ ...b, [k]: v }));
  };
  const addWord = (k: 'feeling' | 'need', p: Picked): void => {
    const have = parts(blanks[k]);
    set(k, have.includes(p.word) ? have.filter((w) => w !== p.word).join(', ') : [...have, p.word].join(', '));
  };
  const sentence = composeSentence(blanks);
  const nudge = cuesOff ? null : observationNudge(judgmentCues(blanks.observation));
  const pickedFor = (k: 'feeling' | 'need', kind: 'feeling' | 'need'): Picked[] => parts(blanks[k]).map((word) => ({ kind, word }));
  const seg = (active: boolean, onClick: () => void, label: string) => (
    <button type="button" aria-pressed={active} onClick={onClick} style={active ? { backgroundColor: `${accent}26` } : undefined} className={`min-h-11 rounded-md px-3 py-1 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'font-medium' : 'text-muted-foreground hover:bg-muted/60'}`}>
      {label}
    </button>
  );
  const field = (k: keyof Blanks, label: string, hint: string, extra?: React.ReactNode) => (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-${k}`} className="block text-sm font-medium">
        {label}
      </label>
      <p id={`${id}-${k}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </p>
      <input id={`${id}-${k}`} type="text" value={blanks[k]} onChange={(e) => set(k, e.target.value)} aria-describedby={`${id}-${k}-hint${k === 'observation' && nudge ? ` ${id}-nudge` : ''}`} className="min-h-11 w-full rounded-md border border-border bg-background px-2.5 py-1 text-sm" />
      {extra}
    </div>
  );
  return (
    <details open={open} onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)} className="rounded-xl border border-border bg-card/60 px-3 py-2">
      <summary className="cursor-pointer select-none text-sm text-muted-foreground">
        Want to build a sentence? <span className="text-foreground">Fill in the blanks</span>
      </summary>
      <div className="mt-3 space-y-4 pb-1">
        <p className="text-sm text-muted-foreground">Only if it helps. Fill in what you can and leave the rest. You will see the sentence it makes, and you can change it in your message box.</p>

        {field(
          'observation',
          'When I see or hear…',
          'What happened, as a camera and a microphone would catch it. Leave out what you think it meant.',
          nudge && (
            <div id={`${id}-nudge`} role="status" className="space-y-1 rounded-lg border border-border bg-background p-2 text-sm">
              <p>{nudge}</p>
              <button type="button" onClick={() => setCuesOff(true)} className="min-h-11 text-sm underline underline-offset-2">
                Stop pointing these out
              </button>
            </div>
          )
        )}

        {field(
          'feeling',
          'I feel…',
          'A word or two, even if it is not exact.',
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer py-2 text-muted-foreground">Find a feeling word</summary>
            <div className="space-y-2 pt-1">
              <div role="group" aria-label="Feelings when a need is met or not met" className="flex w-fit gap-1 rounded-lg bg-muted/50 p-0.5">
                {seg(side === 'unmet', () => setSide('unmet'), 'A need is not being met')}
                {seg(side === 'met', () => setSide('met'), 'A need is being met')}
              </div>
              <Browser key={side} kind="feeling" groups={side === 'unmet' ? UNMET : MET} query="" picked={pickedFor('feeling', 'feeling')} onPick={(p) => addWord('feeling', p)} accent={accent} label={side === 'unmet' ? 'Feelings when a need is not met' : 'Feelings when a need is met'} />
            </div>
          </details>
        )}

        {field(
          'need',
          'Because I need…',
          'What matters to you here, such as rest, respect or clarity.',
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer py-2 text-muted-foreground">Find a need word</summary>
            <div className="pt-1">
              <Browser kind="need" groups={NEED_GROUPS} query="" picked={pickedFor('need', 'need')} onPick={(p) => addWord('need', p)} accent={accent} label="Needs, met or not yet met" />
            </div>
          </details>
        )}

        {field('request', 'Would you be willing to…', 'Something the other person could say yes or no to, now. A request, not a demand.')}

        <div className="space-y-2" aria-live="polite">
          <p className="text-sm font-medium">The sentence so far</p>
          <p className="rounded-lg border border-border bg-background p-2 text-sm">{sentence || 'Nothing yet. Fill in any blank and it shows here.'}</p>
          {full && <p role="status" className="text-sm">That would be longer than the message box allows. Shorten a blank, or add it in two parts.</p>}
        </div>
        <button
          type="button"
          disabled={!sentence}
          onClick={() => {
            if (onUse(sentence)) {
              setBlanks(EMPTY);
              setFull(false);
            } else setFull(true);
          }}
          className="min-h-11 rounded-md border border-border px-3 py-1 text-sm transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          Put it in my message
        </button>

        <p className="text-xs text-muted-foreground">
          Nothing you fill in is sent until you send your message, and then only the words in it. Word lists from the{' '}
          <ExternalLink href={CNVC_LINK} className="underline underline-offset-2">
            Feelings and Needs Inventory
          </ExternalLink>
          : {CNVC_CREDIT}. A starting point, not a complete list.
        </p>
      </div>
    </details>
  );
}
