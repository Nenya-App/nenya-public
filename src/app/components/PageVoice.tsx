// "Read this page" around the About pages (docs/read-this-page.md). The controls are in src/lib/pageReader.ts, shared with Why Nenya.
import { useEffect, useRef, type ReactNode } from 'react';
import { mountPageReader } from '../../lib/pageReader';

export default function PageVoice({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const on = import.meta.env?.VITE_PAGE_VOICE === 'on';
  useEffect(() => (on && box.current ? mountPageReader(box.current) : undefined), [on]);
  return on ? <div ref={box} className="size-full">{children}</div> : <>{children}</>;
}
