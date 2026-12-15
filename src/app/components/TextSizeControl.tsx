import { DEFAULT_TEXT_SIZE, stepTextSize, textSizeLabel } from '../../lib/textSize';

interface TextSizeControlProps {
  size: number;
  onChange: (size: number) => void;
  className?: string;
}

// Smaller, Larger and Reset, applied at once. A button that cannot go further is marked aria-disabled, not disabled, so it keeps
// keyboard focus. Sizes and words here are kept plain so the row wraps on a narrow or zoomed screen.
export function TextSizeControl({ size, onChange, className = '' }: TextSizeControlProps) {
  const button = (label: string, next: number) => {
    const inert = next === size;
    return (
      <button
        type="button"
        aria-disabled={inert}
        onClick={() => { if (!inert) onChange(next); }}
        className="min-h-11 min-w-11 rounded-md border border-border px-3 text-sm text-foreground hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nenya-accent-warm aria-disabled:opacity-60"
      >
        {label}
      </button>
    );
  };

  return (
    <div role="group" aria-label="Text size" data-read-skip="" className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-sm text-muted-foreground">
        Text size <span role="status">{textSizeLabel(size)}</span>
      </span>
      {button('Smaller', stepTextSize(size, -1))}
      {button('Larger', stepTextSize(size, 1))}
      {button('Reset', DEFAULT_TEXT_SIZE)}
    </div>
  );
}
