import { useState } from 'react';
import { APPLY_KEEP_DAYS } from '../lib/reviewerApplyLimits.ts';

// The owner's view of reviewer applications and the codes made from them (docs/reviewer-applications-design.md). Shown only in a build with VITE_REVIEWER_APPLY=on.
// Approving makes a code and shows it here ONCE: the site keeps only its hash, so it cannot show it again. The owner gives it to the reviewer by hand; the site sends no message.
// It calls only the owner-only function /api/witnessed-review; the server checks who is asking.
interface Item { id: string; name: string; email: string; about: string; receivedAt: string; agreement: { version: string; acceptedAt: string } }
interface CodeItem { id: string; label: string; createdAt: string; expiresAt?: string; contact?: { name: string; email: string }; agreement?: { version: string; acceptedAt: string } }

const day = (iso: string): string => new Date(iso).toLocaleDateString();

export default function ApplicationsPanel({ getToken }: { getToken: () => string }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [codes, setCodes] = useState<CodeItem[] | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [days, setDays] = useState<Record<string, string>>({});
  const [shown, setShown] = useState<{ label: string; code: string; expiresAt: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const post = async (body: object): Promise<{ status: number; json: any }> => {
    const t = getToken();
    const res = await fetch('/api/witnessed-review', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(t ? { 'x-nenya-owner': t } : {}) }, body: JSON.stringify(body), cache: 'no-store' });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };

  const load = async () => {
    setBusy(true);
    setNote('');
    try {
      const a = await post({ action: 'apply-list' });
      if (a.status === 401) return setNote('Not signed in as the owner.');
      if (a.status !== 200) return setNote('The applications could not be read just now.');
      const c = await post({ action: 'codes' });
      setItems(a.json.items);
      setCodes(c.status === 200 ? c.json.items : null);
      setNote(`${a.json.items.length} application${a.json.items.length === 1 ? '' : 's'} waiting.`);
    } finally {
      setBusy(false);
    }
  };

  const approve = async (i: Item) => {
    const label = (labels[i.id] ?? '').trim();
    const d = (days[i.id] ?? '30').trim();
    if (!/^[a-z0-9-]{1,30}$/i.test(label)) return setNote('The label needs letters, digits or hyphens, up to 30. It is stored with every review the person sends, so it should not be their legal name.');
    if (!/^\d{1,3}$/.test(d) || Number(d) > 365) return setNote('Days must be a whole number from 0 to 365. 0 means the code does not expire.');
    setBusy(true);
    try {
      const r = await post({ action: 'apply-approve', id: i.id, label, days: Number(d) });
      if (r.status === 409) return setNote('That label is already used. Choose another.');
      if (r.status !== 200) return setNote('That could not be approved just now. Nothing was made.');
      setShown({ label: r.json.label, code: r.json.code, expiresAt: r.json.expiresAt ?? null });
      setItems((list) => (list ?? []).filter((x) => x.id !== i.id));
      await load2();
      setNote('Approved. Copy the code now: it is shown once and the site cannot show it again.');
    } finally {
      setBusy(false);
    }
  };
  const load2 = async () => {
    const c = await post({ action: 'codes' });
    if (c.status === 200) setCodes(c.json.items);
  };

  const decline = async (i: Item) => {
    setBusy(true);
    try {
      const r = await post({ action: 'apply-decline', id: i.id });
      if (r.status !== 200) return setNote('That could not be declined just now.');
      setItems((list) => (list ?? []).filter((x) => x.id !== i.id));
      setNote('Declined and deleted. Nothing is sent to the person: write to them yourself if you want to.');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (c: CodeItem) => {
    setBusy(true);
    try {
      const r = await post({ action: 'code-revoke', id: c.id });
      if (r.status !== 200) return setNote('That could not be revoked just now.');
      setCodes((list) => (list ?? []).filter((x) => x.id !== c.id));
      setShown((cur) => (cur && cur.label === c.label ? null : cur)); // a revoked code is not left on the screen
      setNote(`The code for ${c.label} no longer works. Its stored reviews stay until they are deleted. Tell the person yourself.`);
    } finally {
      setBusy(false);
    }
  };

  const btn = 'min-h-11 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50';
  return (
    <section className="space-y-4" aria-labelledby="applications-heading">
      <div className="space-y-2">
        <h2 id="applications-heading" className="text-xl">Reviewer applications and codes</h2>
        <p className="text-sm text-muted-foreground">
          People who asked for a reviewer code on the site. An application is deleted when you decide it, and {APPLY_KEEP_DAYS} days after it arrived if you have not. Approving makes a
          code, shows it here once, and keeps only its hash. The site sends no message: give the code to the person yourself.
        </p>
        <button type="button" onClick={() => void load()} disabled={busy} className={btn}>{items ? 'Refresh' : 'Load applications'}</button>
        <p role="status" aria-live="polite" className="min-h-5 text-sm">{note}</p>
      </div>
      {shown && (
        <div className="space-y-2 rounded-xl border-2 border-primary p-4 text-sm" role="group" aria-label="New code">
          <p className="font-medium">Code for {shown.label}{shown.expiresAt ? `, works until ${day(shown.expiresAt)}` : ', does not expire'}</p>
          <p><code className="select-all break-all rounded bg-muted px-2 py-1" data-new-code>{shown.code}</code></p>
          <p className="text-muted-foreground">Shown once. Send it by itself, apart from the agreement if you can.</p>
          <button type="button" className={btn} onClick={() => setShown(null)}>I have copied it; hide it</button>
        </div>
      )}
      {items && items.length === 0 && <p className="text-sm">No applications are waiting.</p>}
      {items?.map((i) => (
        <article key={i.id} className="space-y-2 rounded-xl border border-border p-4 text-sm">
          <p className="font-medium">{i.name} · {i.email}</p>
          <p className="text-muted-foreground">Received {day(i.receivedAt)} · accepted agreement version {i.agreement.version} on {day(i.agreement.acceptedAt)}</p>
          <p className="whitespace-pre-wrap">{i.about}</p>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1">
              <span>Label for the code</span>
              <input className="min-h-11 rounded-md border border-border px-2" value={labels[i.id] ?? ''} maxLength={30} onChange={(e) => setLabels((l) => ({ ...l, [i.id]: e.target.value }))} />
            </label>
            <label className="flex flex-col gap-1">
              <span>Days it lasts (0 for none)</span>
              <input className="min-h-11 w-28 rounded-md border border-border px-2" inputMode="numeric" value={days[i.id] ?? '30'} maxLength={3} onChange={(e) => setDays((l) => ({ ...l, [i.id]: e.target.value }))} />
            </label>
            <button type="button" disabled={busy} onClick={() => void approve(i)} className={btn}>Approve and make a code</button>
            <button type="button" disabled={busy} onClick={() => void decline(i)} className={btn}>Decline and delete</button>
          </div>
        </article>
      ))}
      {codes && (
        <div className="space-y-2">
          <h3 className="text-lg">Codes made here</h3>
          {codes.length === 0 && <p className="text-sm">None. Codes in the settings list are not shown here.</p>}
          {codes.map((c) => (
            <article key={c.id} className="space-y-1 rounded-xl border border-border p-4 text-sm">
              <p className="font-medium">{c.label}{c.expiresAt && Date.parse(c.expiresAt) <= Date.now() ? ' (expired)' : ''}</p>
              <p className="text-muted-foreground">Made {day(c.createdAt)} · {c.expiresAt ? `works until ${day(c.expiresAt)}` : 'does not expire'}{c.contact ? ` · ${c.contact.name}, ${c.contact.email}` : ''}{c.agreement ? ` · agreement ${c.agreement.version}, ${day(c.agreement.acceptedAt)}` : ''}</p>
              <button type="button" disabled={busy} onClick={() => void revoke(c)} className={btn}>Revoke now</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
