// The consent box (docs/coach-health-consent-design.md; wording approved by the owner 2026-12-15). Unticked at first, separate from agreeing to the Terms.
export function HealthConsent({ service, ticked, onChange }: { service: string; ticked: boolean; onChange: (ticked: boolean) => void }) {
  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" checked={ticked} onChange={(e) => onChange(e.target.checked)} aria-describedby="health-consent-more" className="mt-1 size-5 shrink-0" />
        <span>
          I agree that what I type may include information about my health, including my mental health, and that Nenya may send it to {service} to write replies and to check for danger.
        </span>
      </label>
      <p id="health-consent-more" className="text-xs text-muted-foreground">
        Your messages pass through our web host, Netlify, and go to {service}. Nenya does not store them. You can stop at any time and withdraw this agreement; what has already been sent cannot be called back. The coach cannot run without this.
      </p>
    </div>
  );
}
