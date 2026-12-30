import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppFooter } from '../AppFooter';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { REVIEWER_APPLY_ON } from '../../../lib/reviewerApplyFlag';
import { APPLY_KEEP_DAYS, LIMITS } from '../../../lib/reviewerApplyLimits';
import { REVIEWER_AGREEMENT, REVIEWER_AGREEMENT_DATE, REVIEWER_AGREEMENT_INTRO, REVIEWER_AGREEMENT_LINKS, REVIEWER_AGREEMENT_VERSION } from '../../../lib/reviewerAgreement';

// Where a person asks for a reviewer code (docs/reviewer-applications-design.md). The agreement is shown in full with its versioned links, and the person accepts it with a tick.
// The owner reads each request on the admin page and approves or declines it; the site sends no message. Shown only in a build with VITE_REVIEWER_APPLY=on.
// Tests: tests/reviewer-apply-page.test.mts.

const SAID: Record<string, string> = {
  name: 'Please write the name you would like to be called.',
  email: 'That email address does not look right. Please check it.',
  about: 'Please say what you do and what you would like to look at.',
  over18: 'Reviewers need to be 18 or older. Please tick the box to say you are.',
  agreement: 'Please tick the box to accept the agreement, or leave the form.',
  version: 'The agreement was updated while this page was open. Please reload the page and read it again.',
  limit: 'Too many requests were sent from this connection today. Please try again tomorrow.',
  full: 'Requests for a reviewer code are full for today. Please try again tomorrow.',
  off: 'Requests are not open right now.',
  store: 'The request could not be kept just now. Nothing was sent. Please try again later.',
};

export default function ReviewerCode({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [about, setAbout] = useState('');
  const [over18, setOver18] = useState(false);
  const [agree, setAgree] = useState(false);
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      const res = await fetch('/api/reviewer-apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, about, over18, agree, version: REVIEWER_AGREEMENT_VERSION, website }), cache: 'no-store' });
      if (res.ok) {
        setSent(true);
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setProblem(SAID[body.error ?? ''] ?? 'The request could not be sent just now. Nothing was kept. Please try again later.');
    } catch {
      setProblem('The request could not be sent just now. Nothing was kept. Please try again later.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="size-full overflow-auto scroll-container bg-background">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </Button>
        <h1 className="text-3xl">Ask for a Reviewer Code</h1>
        {!REVIEWER_APPLY_ON ? (
          <Card className="p-6 leading-relaxed" data-reviewer-closed>
            <p>Requests for a reviewer code are not open right now. If you would like to read and react to the coach, you can write to info@nenya.biz.</p>
          </Card>
        ) : (
          <>
            <Card className="space-y-3 p-6 leading-relaxed" data-reviewer-intro>
              <h2 className="text-lg">What a reviewer does</h2>
              <p>A reviewer tries the optional AI coach on invented situations, scores its replies, and may send those scores and comments with a transcript they choose to send. A reviewer code gives you more daily messages to the coach. It does not turn off any safety check, and you still pass the adult check like anyone else. The coach is for adults only, so you must be 18 or older. No study has been done on Nenya, and no clinician has reviewed it.</p>
              <p>The owner of Nenya reads each request by hand and writes to the address you give. We aim to reply within 2 to 3 business days. A code lasts 30 days unless we say otherwise. There is no pay, and a review is feedback. It does not mean you endorse Nenya.</p>
              <h2 className="pt-2 text-lg">What we keep</h2>
              <p>Your name, email, your answer and the date you accepted the agreement. We use them only to decide your request and to write to you. The site sends no message. We delete the request when we decide it, and in any case {APPLY_KEEP_DAYS} days after it arrives. If we approve it, we keep your name, email and the agreement record with your code until the code is ended and we delete them.</p>
            </Card>

            <Card className="space-y-4 p-6 leading-relaxed" data-reviewer-agreement>
              <h2 className="text-lg">The reviewer agreement, version {REVIEWER_AGREEMENT_VERSION}, {REVIEWER_AGREEMENT_DATE}</h2>
              <p>{REVIEWER_AGREEMENT_INTRO}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="pb-2 text-left font-medium">Documents and the version that applies to you</caption>
                  <thead>
                    <tr><th scope="col" className="pr-4 pb-1">Document</th><th scope="col" className="pr-4 pb-1">Version</th><th scope="col" className="pb-1">Link</th></tr>
                  </thead>
                  <tbody>
                    {REVIEWER_AGREEMENT_LINKS.map((l) => (
                      <tr key={l.url} className="align-top">
                        <td className="pr-4 py-1">{l.name}</td>
                        <td className="pr-4 py-1">{l.version}</td>
                        <td className="py-1"><a className="underline" href={l.url} target="_blank" rel="noopener noreferrer">Read this version<span className="sr-only"> of {l.name} (opens in a new tab)</span></a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {REVIEWER_AGREEMENT.map((s) => (
                <div key={s.heading} className="space-y-2">
                  <h3 className="font-medium">{s.heading}</h3>
                  {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
                  {s.items && <ul className="list-disc space-y-1 pl-6">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>}
                </div>
              ))}
            </Card>

            {sent ? (
              <Card className="space-y-2 p-6 leading-relaxed" role="status" data-reviewer-sent>
                <h2 className="text-lg">Your request was kept</h2>
                <p>Thank you. We will write to the address you gave. If you do not hear from us in a week, you can write to info@nenya.biz. To withdraw the request before then, write to the same address.</p>
              </Card>
            ) : (
              <Card className="p-6" data-reviewer-form>
                <form onSubmit={submit} className="space-y-5" noValidate>
                  <h2 className="text-lg">Your request</h2>
                  <p className="text-sm text-muted-foreground">Please leave out anything about clients or real people.</p>
                  <div className="space-y-2">
                    <Label htmlFor="rc-name">Name you would like to be called</Label>
                    <Input id="rc-name" value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rc-email">Email address</Label>
                    <Input id="rc-email" type="email" value={email} maxLength={LIMITS.email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rc-about">What you do, and what you would like to look at</Label>
                    <Textarea id="rc-about" rows={5} value={about} maxLength={LIMITS.about} onChange={(e) => setAbout(e.target.value)} className="w-full rounded-md border p-2" required />
                  </div>
                  <div style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
                    <label>Leave this empty<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox id="rc-18" checked={over18} onCheckedChange={(v) => setOver18(v === true)} />
                    <Label htmlFor="rc-18" className="leading-snug">I am 18 or older.</Label>
                  </div>
                  <div className="flex items-start gap-3">
                    <Checkbox id="rc-agree" checked={agree} onCheckedChange={(v) => setAgree(v === true)} />
                    <Label htmlFor="rc-agree" className="leading-snug">I have read the reviewer agreement, version {REVIEWER_AGREEMENT_VERSION}, and the documents it links, and I accept it.</Label>
                  </div>
                  {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
                  <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my request'}</Button>
                </form>
              </Card>
            )}
          </>
        )}
        <AppFooter />
      </div>
    </div>
  );
}
