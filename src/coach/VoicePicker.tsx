// Choosing the paid voice, and hearing each one first (docs/superpowers/specs/2026-12-30-voice-tiers-design.md). A few voices, then all of them.
import { useId, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { Button } from '../app/components/ui/button';
import { shortlist, spokenName, voicesFor, type PaidVoice, type Tier } from '../lib/voiceCatalog';

interface Props {
  provider: string;
  chosen: PaidVoice;
  /** Of the code entered; undefined before one. A Basic code cannot choose a Premium voice. */
  codeTier?: Tier;
  /** The id of the voice whose sample is playing. */
  sampling: string | null;
  onChoose: (id: string) => void;
  onSample: (v: PaidVoice) => void;
}

export function VoicePicker({ provider, chosen, codeTier, sampling, onChoose, onSample }: Props) {
  const [all, setAll] = useState(false);
  const name = useId();
  const listId = useId();
  const noteId = useId();
  const few = shortlist(provider);
  const shown = all ? voicesFor(provider, 'premium') : few.some((v) => v.id === chosen.id) ? few : [chosen, ...few];
  const basicOnly = codeTier === 'basic';
  return (
    <fieldset className="space-y-1 text-sm">
      <legend className="font-medium">Voice for the AI reading</legend>
      <p className="text-xs text-muted-foreground">Each play button plays a stored recording. It costs nothing and sends nothing to an AI service. Hearing a reply again in a different voice uses characters again.</p>
      <p className="text-xs text-muted-foreground">These voices and their samples are AI-generated.{provider === 'venice' && ' Premium voices powered by xAI.'}</p>
      {basicOnly && <p id={noteId} className="text-xs text-muted-foreground">With a Basic code, Premium voices can be played but not chosen.</p>}
      <ul id={listId} className="grid gap-1 sm:grid-cols-2">
        {shown.map((v) => {
          const locked = basicOnly && v.tier === 'premium';
          return (
            <li key={v.id} className="flex items-center gap-2">
              <Button type="button" size="sm" variant="ghost" aria-label={`${sampling === v.id ? 'Stop the sample of' : 'Play a sample of'} ${spokenName(v)}`} onClick={() => onSample(v)}>
                {sampling === v.id ? <Square className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              </Button>
              <label className="flex items-center gap-2">
                <input type="radio" name={name} value={v.id} checked={v.id === chosen.id} disabled={locked} aria-describedby={locked ? noteId : undefined} onChange={() => onChoose(v.id)} />
                <span>{v.label}</span>
                {v.tier === 'premium' && <span className="rounded-full border border-border px-2 text-xs text-muted-foreground">Premium</span>}
              </label>
            </li>
          );
        })}
      </ul>
      <Button type="button" size="sm" variant="outline" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)}>
        {all ? 'Show fewer voices' : 'Show all voices'}
      </Button>
    </fieldset>
  );
}
