import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '../ui/button';
import { EPISODES, TOPICS } from '../../../lib/erasmusEpisodes';

// Episodes of Conversations from the Heart (Dr. Yvette Erasmus) that the visitor can sort by topic (owner request, 2027-01-01).
// Titles and links only. The topics come from each episode's public title and show notes (see src/lib/erasmusEpisodes.ts).
const STEP = 15;

export default function ErasmusEpisodes() {
  const [topic, setTopic] = React.useState<number | null>(null);
  const [shown, setShown] = React.useState(STEP);
  const list = React.useMemo(() => EPISODES.filter((e) => topic === null || e.topics.includes(topic)), [topic]);
  const pick = (t: number | null) => { setTopic(t); setShown(STEP); };
  const name = topic === null ? 'all topics' : TOPICS[topic];

  return (
    <section aria-labelledby="erasmus-episodes-h" className="space-y-3">
      <h4 id="erasmus-episodes-h" className="text-sm">Conversations from the Heart, by topic</h4>
      <p className="text-xs text-muted-foreground">
        A podcast hosted by Dr. Yvette Erasmus, with live coaching conversations. Choose a topic to see the episodes that match. The topics are matched from each episode&rsquo;s public title and show notes, so they point you to where to look and may miss or mislabel an episode. The episodes play on the podcast host&rsquo;s own pages.
      </p>
      <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant={topic === null ? 'default' : 'outline'} aria-pressed={topic === null} onClick={() => pick(null)}>
          All ({EPISODES.length})
        </Button>
        {TOPICS.map((t, i) => (
          <Button key={t} type="button" size="sm" variant={topic === i ? 'default' : 'outline'} aria-pressed={topic === i} onClick={() => pick(i)}>
            {t} ({EPISODES.filter((e) => e.topics.includes(i)).length})
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
        Showing {Math.min(shown, list.length)} of {list.length} episodes for {name}, newest first.
      </p>
      <ul className="space-y-2">
        {list.slice(0, shown).map((e) => (
          <li key={e.url} className="text-sm">
            <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 hover:text-nenya-gold-text transition-colors underline underline-offset-2">
              <ExternalLink className="size-3.5 mt-1 flex-shrink-0" aria-hidden="true" />
              <span>{e.n !== null ? `Episode ${e.n}: ` : ''}{e.title}<span className="sr-only"> (opens in a new tab)</span></span>
            </a>
            <span className="text-xs text-muted-foreground"> · {e.date}</span>
          </li>
        ))}
      </ul>
      {shown < list.length && (
        <Button type="button" size="sm" variant="outline" onClick={() => setShown((s) => s + STEP)}>
          Show {Math.min(STEP, list.length - shown)} more
        </Button>
      )}
    </section>
  );
}
