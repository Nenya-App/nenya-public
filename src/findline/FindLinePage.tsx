import { useState } from 'react';
import { EmergencyExitDock } from '../app/components/EmergencyExit';
import { MinimalFooter } from '../app/components/MinimalFooter';
import { ExternalLink } from '../app/components/ExternalLink';
import { Button } from '../app/components/ui/button';
import {
  CAVEAT, CHECKED_WORDS, COUNTRIES, HOW_MADE, NOT_CHECKED, REGIONS, REGION_WORD,
  buildText, fileName, groupsFor, noLocalLine, type Contact,
} from '../lib/findLine';

// The choice of place is held in this page's memory only. Nothing about it is sent, saved, or written into the address.

const selectClass = 'block min-h-11 w-full rounded-md border border-border bg-background px-3 text-base text-foreground';

const hrefFor = (c: Contact): string | null => {
  const digits = c.number.replace(/[^\d+]/g, '');
  if (c.how === 'Text') return `sms:${digits}`;
  return c.how === 'Call' || c.how === 'Call or text' ? `tel:${digits}` : null;
};

function save(country: string, region: string) {
  const url = URL.createObjectURL(new Blob([buildText(country, region)], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface ViewProps { country: string; region: string; onCountry: (v: string) => void; onRegion: (v: string) => void }

export function FindLineView({ country, region, onCountry, onRegion }: ViewProps) {
  const regions = REGIONS[country];
  const groups = country ? groupsFor(country, region) : [];
  const count = groups.reduce((n, g) => n + g.lines.length, 0);

  return (
    <main className="findline mx-auto max-w-2xl space-y-8 px-4 py-16 text-foreground">
      <header className="space-y-3">
        <h1 className="text-3xl">Find a line near you</h1>
        <p className="text-base font-semibold">{CAVEAT}</p>
        <p className="text-base">{HOW_MADE}</p>
        <p className="text-base">{NOT_CHECKED}</p>
      </header>

      <div className="space-y-4 print:hidden">
        <p className="text-base">Your choice stays on this device. It is not sent or saved, and your location is not looked up.</p>
        <div className="space-y-1">
          <label htmlFor="line-country" className="block text-base">Country</label>
          <select id="line-country" autoComplete="off" className={selectClass} value={country} onChange={(e) => onCountry(e.target.value)}>
            <option value="">Choose a country</option>
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
          <p className="text-base">If your country is not here, this list has no line for it. Call your local emergency number if you are in danger.</p>
        </div>
        {regions && (
          <div className="space-y-1">
            <label htmlFor="line-region" className="block text-base">{REGION_WORD[country]}</label>
            <select id="line-region" autoComplete="off" className={selectClass} value={region} onChange={(e) => onRegion(e.target.value)}>
              <option value="">Choose one, or see only the lines for the whole country</option>
              {regions.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        )}
        <p role="status" className="text-base">{country ? `${count} ${count === 1 ? 'line' : 'lines'} shown below.` : ''}</p>
        <div className="flex flex-wrap gap-3">
          {country && <Button type="button" variant="outline" onClick={() => window.print()}>Print these lines</Button>}
          {country && <Button type="button" variant="outline" onClick={() => save(country, region)}>Download these lines as text</Button>}
          <Button type="button" variant="outline" onClick={() => save('', '')}>Download the whole list as text</Button>
        </div>
      </div>

      {groups.map((g) => (
        <section key={g.heading} className="space-y-4">
          <h2 className="text-2xl">{g.heading}</h2>
          {g.lines.length === 0 && <p className="text-base">{noLocalLine(g.heading)} The lines for the whole country are below.</p>}
          <ul className="space-y-4">
            {g.lines.map((l) => (
              <li key={l.name} className="findline-card space-y-1 rounded-lg border border-border bg-card p-4">
                <h3 className="text-lg">{l.name}</h3>
                {l.note && <p className="text-base">{l.note}</p>}
                <ul>
                  {l.contacts.map((c) => {
                    const href = hrefFor(c);
                    const words = `${c.how} ${c.number}`;
                    return (
                      <li key={`${c.how} ${c.number} ${c.label ?? ''}`} className="text-base">
                        {c.label && <span>{c.label}: </span>}
                        {href ? <a href={href} className="inline-flex min-h-11 items-center underline underline-offset-4">{words}</a> : <span className="inline-flex min-h-11 items-center">{words}</span>}
                      </li>
                    );
                  })}
                </ul>
                {l.sources.map((s) => (
                  <p key={s} className="break-all text-sm">
                    Source: <ExternalLink href={s} className="inline-block min-h-11 py-2 underline underline-offset-4">{s}</ExternalLink>
                  </p>
                ))}
                <p className="text-sm text-muted-foreground">Checked {CHECKED_WORDS}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {country && <p className="text-base font-semibold">{CAVEAT}</p>}
      <p className="hidden print:block">nenya.biz/find-a-line</p>
      <p className="print:hidden">
        <a href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">Go to Nenya’s breathing tool</a>
      </p>
    </main>
  );
}

export default function FindLinePage() {
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  return (
    <div className="findline-root fixed inset-0 overflow-y-auto overflow-x-hidden">
      <div className="print:hidden"><EmergencyExitDock show /></div>
      <FindLineView country={country} region={region} onCountry={(v) => { setCountry(v); setRegion(''); }} onRegion={setRegion} />
      <div className="print:hidden"><MinimalFooter /></div>
    </div>
  );
}
