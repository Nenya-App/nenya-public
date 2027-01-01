import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from './ui/button';
import { AddToReport, LensCardNav } from './LensCardParts';

// The three cards every simpler lens shares (VITE_LENS_SIMPLE; docs/superpowers/specs/2027-01-01-lens-simplify-design.md, "The shared shape"): Now, Wish, then Add, which shows
// what was chosen. The lens brings each card's contents and holds the answers; this keeps only which card is showing. "Put this down" in the header belongs to the lens page.

interface Card { question: string; body: ReactNode }

interface Props {
  /** The lens name, as a visitor reads it. */
  name: string;
  /** One line under the first question. */
  opening: string;
  now: Card;
  wish: Card;
  /** What was chosen, in words. */
  summary: ReactNode;
  added: boolean;
  onAdd: () => void;
  onPutDown: () => void;
}

export function ThreeCardLens({ name, opening, now, wish, summary, added, onAdd, onPutDown }: Props) {
  const [index, setIndex] = useState(0);
  const card = index === 0 ? now : index === 1 ? wish : null;
  const ids = useId();

  // Each new card starts at its heading, so a keyboard or screen reader user lands on what changed.
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } heading.current?.focus(); }, [index]);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6">
      <section aria-labelledby={`${ids}-h`} className="space-y-4">
        <h2 id={`${ids}-h`} ref={heading} tabIndex={-1} className="text-xl outline-none focus-visible:underline">
          {card && <span className="block text-sm text-muted-foreground">{index === 0 ? 'Now' : 'Wish'}</span>}
          {card ? card.question : 'What you chose'}
        </h2>
        {index === 0 && <p className="text-sm">{opening}</p>}
        {card ? (
          <>
            {/* Keyed by card, so nothing open or half drawn on Now is carried onto Wish. */}
            <div key={index} className="space-y-4">{card.body}</div>
            <LensCardNav index={index} total={3} onBack={() => setIndex(index - 1)} onNext={() => setIndex(index + 1)} />
          </>
        ) : (
          <>
            <div className="space-y-2">{summary}</div>
            <AddToReport name={name} added={added} onAdd={onAdd} onPutDown={onPutDown} />
            <div className="flex items-center justify-between gap-3">
              <Button variant="ghost" onClick={() => setIndex(index - 1)}>Back</Button>
              <span className="text-xs text-muted-foreground" aria-live="polite">Card {index + 1} of 3</span>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
