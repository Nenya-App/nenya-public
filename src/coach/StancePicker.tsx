// The choice of how the coach talks: Reflect (listens and reflects, the default), Learn (adds a little teaching, one idea at a time) and, where the build turns it on
// (VITE_COACH_STANCES contains "stretch"; dev and staging only), Stretch (gently questions a thought). Elsewhere Stretch is named as not yet written. Changing it takes
// effect with the next exchange. Shown only where the site has turned Learn or Stretch on. The server falls back to
// Reflect when someone seems to be in distress or the topic is a sensitive one. Visitors see these names; the ring names stay in the notes
// (docs/coach-lenses-scope.md). Wording from the owner's approved write-up of 2026-11-28, held to the reading-level test.
export type StanceChoice = 'nenya' | 'vilya' | 'narya';

export const COACH_CHOICES = {
  items: [
    { id: 'nenya' as StanceChoice, label: 'Reflect', element: 'Water', text: 'Listens and says back what it hears, so you can find your own words for what you feel and need. It does not teach. It is what you get if you choose nothing.' },
    { id: 'vilya' as StanceChoice, label: 'Learn', element: 'Air', text: 'Does all that Reflect does. Now and then it adds one short idea, when your own words show it fits.' },
    // The owner's approved sentences from the "not available" line, now in the present tense, plus "a thought, never you" from the scope (owner, 2026-12-03). For the owner to read.
    { id: 'narya' as StanceChoice, label: 'Stretch', element: 'Fire', text: 'Does all that Reflect does. It gently questions a thought, never you, and may offer one small step. It never pushes you.' },
  ],
  stretch: 'Not available yet. It has not been written. It would gently question a thought and offer one small step. It would never push you.',
  example: 'An example of Learn: you write “I feel ignored.” Learn might say that this tells a story about what someone did. A feeling like lonely or hurt may sit under it. Then it asks which is closer. It offers at most one idea in a reply, never when you only want to be heard, and never to correct you.',
  change: 'You can change your mind at any time. The change starts with your next message.',
  setAside: 'The coach may set your choice aside. If your words show a hard time, such as grief, health worries or strong self-blame, it goes back to Reflect. These checks look for words, so they can miss things or step in when they did not need to.',
  always: 'Whatever you choose, the coach is an AI and not a therapist.',
};

export function StancePicker({ value, onChange, compact = false, learn = true, stretch = false }: { value: StanceChoice; onChange: (v: StanceChoice) => void; compact?: boolean; learn?: boolean; stretch?: boolean }) {
  const items = COACH_CHOICES.items.filter((o) => (o.id === 'vilya' ? learn : o.id === 'narya' ? stretch : true));
  return (
    <fieldset className={compact ? 'flex flex-wrap items-center gap-3 text-xs text-muted-foreground' : 'space-y-2 rounded-2xl border border-border bg-card/50 p-4 text-sm'}>
      <legend className={compact ? 'sr-only' : 'px-1 font-medium'}>How would you like the coach to be?</legend>
      {items.map((o) => (
        <label key={o.id} className={compact ? 'flex items-center gap-1.5' : 'flex min-h-11 items-start gap-2'}>
          <input type="radio" name={compact ? 'coach-stance-chat' : 'coach-stance-start'} checked={value === o.id} onChange={() => onChange(o.id)} className="mt-1" />
          <span>
            <span className={compact ? 'font-medium text-foreground' : 'font-medium'}>{compact ? o.label : `${o.label} (${o.element})`}</span>
            {!compact && <span className="block text-muted-foreground">{o.text}</span>}
          </span>
        </label>
      ))}
      {!compact && (
        <>
          {!stretch && (
            <p>
              <span className="font-medium">Stretch (Fire)</span>
              <span className="block text-muted-foreground">{COACH_CHOICES.stretch}</span>
            </p>
          )}
          {learn && <p className="text-muted-foreground">{COACH_CHOICES.example}</p>}
          <p className="text-muted-foreground">{COACH_CHOICES.change}</p>
          <p className="text-muted-foreground">{COACH_CHOICES.setAside}</p>
          <p className="text-muted-foreground">{COACH_CHOICES.always}</p>
        </>
      )}
    </fieldset>
  );
}
