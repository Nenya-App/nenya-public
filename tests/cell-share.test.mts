// What happens around a request to share a partner-practice conversation when something goes wrong (src/cell/shareActions.ts, src/lib/cellClient.ts,
// netlify/functions/cell.mts): the messages shown, a send that fails after both agreed, and requests that arrive together. Real clients and the real mailbox, with
// in-memory stores standing in for Netlify Blobs and faults put in by hand. Invented text only; nothing leaves this process.
import handler, { __useStoresForTests, SHARE_ASK_MS } from '../netlify/functions/cell.mts';
import { CellClient, type ShareState } from '../src/lib/cellClient.ts';
import { askForShare, errorAfterPoll, giveShareAnswer } from '../src/cell/shareActions.ts';
import { ok } from './helpers.mts';

/** As Netlify Blobs: a write returns the new etag, and `onlyIfMatch` writes only over that etag (a deleted key matches nothing). */
class MemStore {
  m = new Map<string, string>();
  /** Runs before a read answers, after the value has been taken: lets a test hold a request between its read and its write. */
  afterRead: ((k: string) => Promise<void> | void) | null = null;
  /** Runs before a write: may throw (nothing written). */
  beforeWrite: ((k: string) => Promise<void> | void) | null = null;
  /** Runs after a write: may throw (written, but the writer is told it failed). */
  afterWrite: ((k: string) => Promise<void> | void) | null = null;
  async get(k: string, o?: { type?: string }) { const v = this.m.get(k); await this.afterRead?.(k); return v === undefined ? null : o?.type === 'json' ? JSON.parse(v) : v; }
  async getWithMetadata(k: string, o?: { type?: string }) { const v = this.m.get(k); await this.afterRead?.(k); return v === undefined ? null : { data: o?.type === 'json' ? JSON.parse(v) : v, etag: 'e' + v }; }
  async set(k: string, v: string, o?: { onlyIfNew?: boolean; onlyIfMatch?: string }) {
    await this.beforeWrite?.(k);
    if (o?.onlyIfNew && this.m.has(k)) return { modified: false };
    if (o?.onlyIfMatch && (!this.m.has(k) || 'e' + this.m.get(k) !== o.onlyIfMatch)) return { modified: false };
    this.m.set(k, v);
    await this.afterWrite?.(k);
    return { modified: true, etag: 'e' + v };
  }
  async setJSON(k: string, v: unknown, o?: { onlyIfNew?: boolean }) { return this.set(k, JSON.stringify(v), o); }
  async delete(k: string) { this.m.delete(k); }
  async list(o: { prefix?: string } = {}) { return { blobs: [...this.m.keys()].filter((k) => k.startsWith(o.prefix ?? '')).map((key) => ({ key, etag: 'x' })) }; }
}
process.env.CELL_ENABLED = 'true';
delete process.env.COACH_EXTRA_HOSTS;

const post = (body: unknown) => handler(new Request('https://nenya.biz/api/cell', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify(body) }));

type Fault = 'request-lost' | 'reply-lost';
/** One browser's network: records what it posts, and can lose the next request of a kind on the way there, or the reply on the way back. */
function network() {
  const sent: Record<string, any>[] = [];
  const statuses: [string, number][] = [];
  const faults = new Map<string, Fault>();
  /** Runs as a request of a kind leaves, before it arrives. */
  const onRequest = new Map<string, () => void>();
  const fetchImpl = (async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    sent.push(body);
    const fault = faults.get(body.action);
    faults.delete(body.action);
    if (fault === 'request-lost') throw new TypeError('network');
    onRequest.get(body.action)?.();
    const res = await post(body);
    statuses.push([body.action, res.status]);
    if (fault === 'reply-lost') throw new TypeError('network');
    return res;
  }) as unknown as typeof fetch;
  return { sent, statuses, faults, onRequest, fetchImpl, count: (action: string) => sent.filter((b) => b.action === action).length };
}

/** A fresh store and two connected people who have each written one message. A made the cell and will ask; B will answer. Polls are run by hand. */
async function pair() {
  const cells = new MemStore();
  const priv = new MemStore();
  __useStoresForTests(cells, priv);
  const netA = network();
  const netB = network();
  const opts = (n: ReturnType<typeof network>) => ({ fetchImpl: n.fetchImpl, schedule: () => undefined, hidden: () => false });
  const A = await CellClient.create(opts(netA));
  const B = await CellClient.join(A.code, opts(netB));
  await A.connect();
  await B.connect();
  const seen = { a: [] as ShareState[], b: [] as ShareState[] };
  const refs: string[] = [];
  A.listen({ onShare: (s) => seen.a.push(s), onReported: (ref) => refs.push(ref) });
  B.listen({ onShare: (s) => seen.b.push(s) });
  await A.send({ kind: 'text', text: 'An invented first message.' });
  await B.pollOnce();
  await B.send({ kind: 'text', text: 'An invented reply.' });
  await A.pollOnce();
  /** What each page holds: the share state and the error banner, changed the way the page changes them. */
  const page = () => {
    const p = { share: null as ShareState | null, error: '', ui: { setShare: (s: ShareState) => { p.share = s; }, setError: (m: string) => { p.error = m; } } };
    return p;
  };
  const reports = () => [...priv.m.keys()].filter((k) => k.startsWith('cell-report/'));
  const box = A.session!.box;
  const shareKey = `cell/${box}/share`;
  const note = () => (cells.m.has(shareKey) ? JSON.parse(cells.m.get(shareKey)!) : null);
  return { cells, priv, netA, netB, A, B, seen, refs, page, reports, shareKey, note };
}
const last = (list: ShareState[]) => list.at(-1)?.state;

// ── Asking, and what is said when it fails ──
{
  const t = await pair();
  const a = t.page();
  await askForShare(t.A, a.ui);
  ok('asking shows the asker a waiting request of their own, with no error', a.share?.mine === true && a.share.state === 'pending' && a.share.req === t.note().req && a.error === '');
  const b = t.page();
  await askForShare(t.B, b.ui);
  ok('asking while a request is open says so, and changes nothing', b.error === 'A request is already open.' && b.share === null && t.note().by === 'a');
}
{
  const t = await pair();
  const a = t.page();
  t.netA.faults.set('share-ask', 'request-lost');
  await askForShare(t.A, a.ui);
  ok('a request that never arrives: "could not be sent. Nothing was shared.", no request shown', a.error === 'The request could not be sent. Nothing was shared.' && a.share === null);
  await t.B.pollOnce();
  await t.A.pollOnce();
  ok('and that is so: the other person sees no request, and nothing is kept', t.note() === null && t.seen.b.length === 0 && t.reports().length === 0 && t.netA.count('report') === 0);
}

// ── Answering, and what is said when it fails ──
for (const agree of [true, false]) {
  const t = await pair();
  const req = await t.A.askToShare();
  const b = t.page();
  await giveShareAnswer(t.B, { req, mine: false, state: 'pending' }, agree, b.ui);
  await t.A.pollOnce();
  await t.B.pollOnce();
  if (agree) ok('yes is sent as yes: the answerer is shown "agreed", the conversation is kept once, and both then see "used"', b.share?.state === 'agreed' && b.error === '' && t.netB.sent.some((m) => m.action === 'share-answer' && m.agree === true) && t.reports().length === 1 && t.refs.length === 1 && last(t.seen.b) === 'used');
  else ok('no is sent as no: the answerer is shown "declined", nothing is kept, and no conversation leaves the asker\'s browser', b.share?.state === 'declined' && b.error === '' && t.netB.sent.some((m) => m.action === 'share-answer' && m.agree === false) && t.reports().length === 0 && t.netA.count('report') === 0 && last(t.seen.a) === 'declined');
}
for (const agree of [true, false]) {
  const t = await pair();
  const req = await t.A.askToShare();
  const b = t.page();
  b.share = { req, mine: false, state: 'pending' };
  t.netB.faults.set('share-answer', 'request-lost');
  await giveShareAnswer(t.B, b.share, agree, b.ui);
  await t.A.pollOnce();
  ok(`a ${agree ? 'yes' : 'no'} that never arrives: "could not be sent. Nothing was shared.", the question stays, and nothing is kept or sent`, b.error === 'Your answer could not be sent. Nothing was shared.' && b.share.state === 'pending' && last(t.seen.a) === 'pending' && t.reports().length === 0 && t.netA.count('report') === 0);
}

// ── Two reports for one agreed request, arriving together ──
{
  const t = await pair();
  const req = await t.A.askToShare();
  await t.B.answerShare(req, true);
  const seat = t.netA.sent[0].seat;
  const report = (text: string) => post({ action: 'report', box: t.A.session!.box, role: 'a', seat, req, transcript: [{ by: 'a', text, at: 1 }] });
  // Hold both requests after each has read the note as agreed, so neither can see the other's "used".
  let reads = 0;
  let release!: () => void;
  const both = new Promise<void>((r) => { release = r; });
  t.cells.afterRead = async (k) => {
    if (k !== t.shareKey) return;
    if (++reads === 2) release();
    await both;
  };
  const [x, y] = await Promise.all([report('first copy'), report('second copy')]);
  t.cells.afterRead = null;
  const answers = await Promise.all([x, y].map(async (r) => ({ status: r.status, body: await r.json() })));
  ok('two reports that both read the request as agreed: both got as far as the write', reads === 2);
  ok('one is accepted and the other is refused as "used" (409)', answers.map((a) => a.status).sort().join() === '200,409' && answers.find((a) => a.status === 409)!.body.error === 'used', JSON.stringify(answers));
  const counted = [...t.priv.m.entries()].filter(([k]) => k.endsWith('/cell.report.verified')).map(([, v]) => v);
  ok('only one report is kept, and it is counted once', t.reports().length === 1 && counted.join() === '1', counted.join());
  ok('the one kept is the accepted one', JSON.parse(t.priv.m.get(t.reports()[0])!).messages[0].text === (answers[0].status === 200 ? 'first copy' : 'second copy'));
}

// ── A send that fails after both agreed ──
/** A asks, B says yes; A's next poll sees both agreed and sends. */
async function agreed() {
  const t = await pair();
  const req = await t.A.askToShare();
  await t.B.pollOnce();
  await t.B.answerShare(req, true);
  return { ...t, req };
}
const isReport = (k: string) => k.startsWith('cell-report/');

// The mailbox cannot write the report (nothing kept), or writes it and is told it failed (kept, but the mailbox cannot know).
for (const when of ['before', 'after'] as const) {
  const t = await agreed();
  const during: string[] = [];
  const fail = async (k: string) => {
    if (!isReport(k)) return;
    // The other person's browser polls while the write is still under way.
    await t.B.pollOnce();
    during.push(last(t.seen.b)!);
    throw new Error('store down');
  };
  if (when === 'before') t.priv.beforeWrite = fail;
  else t.priv.afterWrite = fail;
  await t.A.pollOnce();
  t.priv.beforeWrite = t.priv.afterWrite = null;
  await t.A.pollOnce();
  await t.B.pollOnce();
  const name = when === 'before' ? 'the report cannot be written' : 'the report is written but the write reports a failure';
  ok(`${name}: the report was tried once and refused (503), with no confirmation of sending`, t.netA.count('report') === 1 && t.netA.statuses.some(([a, s]) => a === 'report' && s === 503) && t.refs.length === 0 && t.reports().length === (when === 'before' ? 0 : 1));
  ok(`${name}: nobody is told it was shared while the write is under way or afterwards`, during.length === 1 && during[0] !== 'used' && !t.seen.a.concat(t.seen.b).some((s) => s.state === 'used'), `during=${during} a=${t.seen.a.map((s) => s.state)} b=${t.seen.b.map((s) => s.state)}`);
  ok(`${name}: the request can no longer be sent, and a new one can be asked`, (await post({ action: 'report', box: t.A.session!.box, role: 'a', seat: t.netA.sent[0].seat, req: t.req, transcript: [{ by: 'a', text: 'x', at: 1 }] })).status === 403 && t.reports().length === (when === 'before' ? 0 : 1) && typeof (await t.B.askToShare()) === 'string');
}

// A second report while the first is still being written.
{
  const t = await agreed();
  const seat = t.netA.sent[0].seat;
  const second: { status: number; error?: string }[] = [];
  t.priv.beforeWrite = async (k) => {
    if (!isReport(k) || second.length) return;
    second.push({ status: 0 });
    const r = await post({ action: 'report', box: t.A.session!.box, role: 'a', seat, req: t.req, transcript: [{ by: 'a', text: 'x', at: 1 }] });
    second[0] = { status: r.status, error: (await r.json()).error };
  };
  await t.A.pollOnce();
  t.priv.beforeWrite = null;
  await t.B.pollOnce();
  ok('a second report sent while the first is being written is refused as "used", and one report is kept', second[0]?.status === 409 && second[0].error === 'used' && t.reports().length === 1 && t.refs.length === 1 && last(t.seen.b) === 'used', JSON.stringify(second));
}

// The cell is closed while the report is being written: nothing of the cell comes back.
{
  const t = await agreed();
  t.priv.beforeWrite = async (k) => { if (isReport(k)) await t.B.close(); };
  await t.A.pollOnce();
  t.priv.beforeWrite = null;
  ok('closing the cell while the report is being written leaves nothing of the cell behind', [...t.cells.m.keys()].length === 0, [...t.cells.m.keys()].join());
}

// The report is kept but the mailbox cannot then mark the request: still one report, and never "not shared".
{
  const t = await agreed();
  let kept = false;
  t.priv.afterWrite = (k) => { if (isReport(k)) kept = true; };
  t.cells.beforeWrite = (k) => { if (kept && k === t.shareKey) throw new Error('store down'); };
  await t.A.pollOnce();
  await t.A.pollOnce();
  await t.B.pollOnce();
  ok('if only the mark fails after the report is kept, the sender is told it was shared, and neither is told it was not', t.refs.length === 1 && t.reports().length === 1 && !t.seen.a.concat(t.seen.b).some((s) => s.state === 'declined' || s.state === 'expired'));
  t.cells.m.set(t.shareKey, JSON.stringify({ ...t.note(), at: Date.now() - SHARE_ASK_MS - 1000 }));
  await t.B.pollOnce();
  ok('and once the request is old, it is shown as neither shared nor run out with nothing sent', last(t.seen.b) === 'failed', String(last(t.seen.b)));
}

// ── Two answers to one request, arriving together ──
// The second answer reads the request while it is still open, and is held there until the first has been accepted and the report sent.
for (const second of [false, true]) {
  const t = await pair();
  const req = await t.A.askToShare();
  const seatA = t.netA.sent[0].seat;
  const seatB = t.netB.sent[0].seat;
  const box = t.A.session!.box;
  const answer = (agree: boolean) => post({ action: 'share-answer', box, role: 'b', seat: seatB, req, agree });
  let release!: () => void;
  const held = new Promise<void>((r) => { release = r; });
  let reached!: () => void;
  const waiting = new Promise<void>((r) => { reached = r; });
  let first = true;
  t.cells.afterRead = async (k) => {
    if (k !== t.shareKey || !first) return;
    first = false;
    reached();
    await held;
  };
  const late = answer(second);
  await waiting;
  const yes = await answer(true);
  await t.A.pollOnce();
  release();
  const lateStatus = (await late).status;
  t.cells.afterRead = null;
  await t.B.pollOnce();
  const again = await post({ action: 'report', box, role: 'a', seat: seatA, req, transcript: [{ by: 'a', text: 'x', at: 1 }] });
  const name = second ? 'a second yes' : 'a no';
  ok(`${name} that was read before the report but written after it is refused`, yes.status === 200 && lateStatus === 409, `first=${yes.status} late=${lateStatus}`);
  ok(`after ${name} arriving late, the request still shows as shared`, last(t.seen.b) === 'used', String(last(t.seen.b)));
  ok(`after ${name} arriving late, no second report can be kept for the request`, again.status === 403 && t.reports().length === 1, `again=${again.status} kept=${t.reports().length}`);
}

// What the asker's own page is told when the send fails. "expired" is shown as "The request ran out. Nothing was sent."
// The mailbox refuses it, so nothing is kept: the asker is shown "expired".
{
  const t = await agreed();
  t.netA.onRequest.set('report', () => t.cells.m.set(t.shareKey, JSON.stringify({ ...t.note(), at: Date.now() - SHARE_ASK_MS - 1000 })));
  await t.A.pollOnce();
  ok('refused because the time ran out between the poll and the send (403): the asker is shown "expired", and nothing is kept', last(t.seen.a) === 'expired' && t.netA.statuses.some(([a, s]) => a === 'report' && s === 403) && t.reports().length === 0);
  await t.A.pollOnce();
  ok('and it stays that way on the next poll', last(t.seen.a) === 'expired' && t.netA.count('report') === 1);
}
{
  const t = await pair();
  // A message longer than a report allows, as a changed copy of the page could send one.
  await t.B.send({ kind: 'text', text: 'y'.repeat(1001) });
  await t.A.pollOnce();
  const req = await t.A.askToShare();
  await t.B.answerShare(req, true);
  await t.A.pollOnce();
  ok('refused because the conversation does not fit a report (400): the asker is shown "expired", and nothing is kept', last(t.seen.a) === 'expired' && t.netA.statuses.some(([a, s]) => a === 'report' && s === 400) && t.reports().length === 0);
  await t.A.pollOnce();
  ok('a refused conversation is not sent a second time', t.netA.count('report') === 1 && t.reports().length === 0);
}
// The outcome is not known on the asker's side, so the page must not be told that nothing was sent.
for (const [name, break_] of [
  ['the report is kept but the reply is lost', (t: Awaited<ReturnType<typeof agreed>>) => void t.netA.faults.set('report', 'reply-lost')],
  ['the report never arrives', (t) => void t.netA.faults.set('report', 'request-lost')],
  ['the mailbox keeps it but reports a failure (503)', (t) => { t.priv.afterWrite = (k) => { if (isReport(k)) throw new Error('store down'); }; }],
] as [string, (t: Awaited<ReturnType<typeof agreed>>) => void][]) {
  const t = await agreed();
  break_(t);
  await t.A.pollOnce();
  ok(`${name}: the asker is not shown "nothing was sent"`, t.netA.count('report') === 1 && !t.seen.a.some((s) => s.state === 'expired' || s.state === 'declined'), t.seen.a.map((s) => s.state).join());
}
{
  const t = await agreed();
  t.netA.faults.set('report', 'reply-lost');
  await t.A.pollOnce();
  await t.A.pollOnce();
  ok('after a lost reply, the next poll shows the asker that it was shared, and it is not sent again', last(t.seen.a) === 'used' && t.netA.count('report') === 1 && t.reports().length === 1);
}

// ── The reply to "ask" is lost: the asker was told the request could not be sent and that nothing was shared ──
{
  const t = await pair();
  const a = t.page();
  t.netA.faults.set('share-ask', 'reply-lost');
  await askForShare(t.A, a.ui);
  ok('a request whose reply is lost: the asker is shown "could not be sent. Nothing was shared."', a.error === 'The request could not be sent. Nothing was shared.' && t.note()?.by === 'a');
  await t.B.pollOnce();
  const req = t.seen.b.at(-1)!.req;
  await t.B.answerShare(req, true);
  await t.A.pollOnce();
  await t.A.pollOnce();
  ok('and if the other person then says yes, the asker\'s browser does not send the conversation', t.netA.count('report') === 0 && t.reports().length === 0 && t.refs.length === 0, `sent=${t.netA.count('report')} kept=${t.reports().length}`);
  ok('the asker\'s page is not told it is being sent', !t.seen.a.some((s) => s.state === 'agreed' || s.state === 'used'), t.seen.a.map((s) => s.state).join());
  t.cells.m.set(t.shareKey, JSON.stringify({ ...t.note(), at: Date.now() - SHARE_ASK_MS - 1000 }));
  await t.B.pollOnce();
  ok('the other person sees the request run out with nothing sent', last(t.seen.b) === 'expired' && t.reports().length === 0);
  const again = await t.A.askToShare();
  await t.B.answerShare(again, true);
  await t.A.pollOnce();
  ok('a later request that does go through is sent as usual', again !== req && t.reports().length === 1 && t.refs.length === 1);
}

// ── The reply to a yes is lost: the answerer was told it could not be sent and that nothing was shared ──
/** The answering page as CellPage wires it: each poll sets the share state, then passes the error banner through errorAfterPoll. */
for (const sentFirst of [false, true]) {
  const t = await pair();
  const req = await t.A.askToShare();
  const b = { share: { req, mine: false, state: 'pending' } as ShareState, error: '' };
  const ui = { setShare: (s: ShareState) => { b.share = s; }, setError: (m: string) => { b.error = m; } };
  t.B.listen({ onShare: (s) => { ui.setShare(s); ui.setError(errorAfterPoll(b.error, s)); } });
  t.netB.faults.set('share-answer', 'reply-lost');
  await giveShareAnswer(t.B, b.share, true, ui);
  ok('a yes whose reply is lost is reported as not sent', b.error === 'Your answer could not be sent. Nothing was shared.');
  if (sentFirst) await t.A.pollOnce();
  await t.B.pollOnce();
  const when = sentFirst ? 'shared' : 'agreed';
  ok(`once a poll shows the yes arrived (${when}), "Nothing was shared" is taken down`, b.error === '' && b.share.state === (sentFirst ? 'used' : 'agreed'), `state=${b.share.state} error=${b.error}`);
}
{
  const state = (s: ShareState['state'], mine = false): ShareState => ({ req: '0'.repeat(16), mine, state: s });
  const said = 'Your answer could not be sent. Nothing was shared.';
  ok('it is also taken down if the poll shows the send failed (the yes had arrived)', errorAfterPoll(said, state('failed')) === '');
  ok('it stays while the request is still unanswered, declined or run out', (['pending', 'declined', 'expired'] as const).every((s) => errorAfterPoll(said, state(s)) === said));
  ok('other messages, and a request this person asked, are left alone', errorAfterPoll('That message could not be sent. It is still in the box; try again.', state('used')) !== '' && errorAfterPoll(said, state('agreed', true)) === said && errorAfterPoll('', state('used')) === '');
}
