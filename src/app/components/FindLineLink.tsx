// The way to /find-a-line from the places that already list crisis lines. A new tab, so a conversation or a reflection in this one is not lost.
export function FindLineLink({ className = '' }: { className?: string }) {
  return (
    <a href="/find-a-line" target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center underline underline-offset-4 hover:text-foreground ${className}`}>
      Find a line near you
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
