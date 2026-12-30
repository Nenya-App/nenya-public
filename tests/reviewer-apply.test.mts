// Reviewer applications (docs/reviewer-applications-design.md): the form's checks, what is kept, the owner's approve / decline / revoke, a code that works at once and
// stops at once, and the 30-day deletion. Everything here is off unless REVIEWER_APPLY=on and COACH_REVIEW=on.
import { createHash, randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_IP_SECRET = randomBytes(24).toString('hex');
process.env.COACH_OWNER_TOKEN_HASH = sha('owner-token');
delete process.env.COACH_SIGNING_KEY;

const blobs = new Map<string, any>();
const counts = new Map<string, { v: string; e: number }>();
const store = {
  async get(k: string) { return blobs.get(k) ?? null; },
  async setJSON(k: string, v: any) { blobs.set(k, JSON.parse(JSON.stringify(v))); },
  async delete(k: string) { blobs.delete(k); },
  async list({ prefix }: { prefix: string }) { return { blobs: [...blobs.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  async getWithMetadata(k: string) { const x = counts.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
  async set(k: string, v: string, o: any) { const x = counts.get(k); if (o?.onlyIfNew && x) return { modified: false }; if (o?.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; counts.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true, etag: String((x?.e ?? 0) + 1) }; },
};

const { REVIEWER_AGREEMENT_VERSION, REVIEWER_AGREEMENT_COMMIT, REVIEWER_AGREEMENT_LINKS, reviewerAgreementText } = await import('../src/lib/reviewerAgreement.ts');
const lib = await import('../src/lib/reviewerApply.ts');
const { reviewerLabel } = await import('../src/lib/reviewerCodes.ts');
const apply = await import('../netlify/functions/reviewer-apply.mts');
const admin = await import('../netlify/functions/witnessed-review.mts');
const coach = await import('../netlify/functions/coach.mts');
const cleanup = await import('../netlify/functions/coach-cleanup.mts');
apply.__useStoreForTests(store);
admin.__useStoreForTests(store);
admin.__useUserForTests(async () => null);
coach.__useStoreForTests(store);
cleanup.__useStoreForTests(store);

const good = { name: 'Rowan', email: 'rowan@example.org', about: 'I teach NVC. I would like to read the coach’s replies to anger.', over18: true, agree: true, version: REVIEWER_AGREEMENT_VERSION, website: '' };

// --- the agreement ---
ok('the agreement has a version, and every link points at one 40-character commit', REVIEWER_AGREEMENT_VERSION === '1' && /^[0-9a-f]{40}$/.test(REVIEWER_AGREEMENT_COMMIT) && REVIEWER_AGREEMENT_LINKS.every((l) => l.url.includes(`/blob/${REVIEWER_AGREEMENT_COMMIT}/`)));
ok('it names the Terms, the safety notice, the licence, withdrawing, and the address to write to', /Terms of Use/.test(reviewerAgreementText()) && /Safety Notice/.test(reviewerAgreementText()) && /AGPL/.test(reviewerAgreementText()) && /withdrawing/.test(reviewerAgreementText()) && /info@nenya\.biz/.test(reviewerAgreementText()));

// --- the form's checks ---
ok('a complete form is accepted and dated with the agreement version', (() => { const p = lib.parseApplication(good, new Date('2026-12-30T00:00:00Z')); return 'application' in p && p.application.agreement.version === '1' && p.application.agreement.acceptedAt === '2026-12-30T00:00:00.000Z'; })());
const bad = (patch: object) => { const p = lib.parseApplication({ ...good, ...patch } as never); return 'application' in p ? 'ok' : p.error; };
ok('each missing or wrong field is named', bad({ name: ' ' }) === 'name' && bad({ email: 'nope' }) === 'email' && bad({ email: 'a b@c.de' }) === 'email' && bad({ about: '' }) === 'about' && bad({ over18: false }) === 'over18' && bad({ agree: false }) === 'agreement' && bad({ version: '0' }) === 'version');
ok('a field over its limit is refused', bad({ name: 'x'.repeat(101) }) === 'name' && bad({ about: 'x'.repeat(1001) }) === 'about' && bad({ email: 'a@' + 'b'.repeat(200) + '.org' }) === 'email');

const call = (body: unknown, ip = '203.0.113.7') => apply.default(new Request('https://nenya.biz/api/reviewer-apply', { method: 'POST', headers: { origin: 'https://nenya.biz', 'content-type': 'application/json' }, body: JSON.stringify(body) }), { ip });

// --- off by default ---
ok('with the switch off the form answers 404 and keeps nothing', (await call(good)).status === 404 && ![...blobs.keys()].some((k) => k.startsWith('reviewer-apply/')));
process.env.COACH_REVIEW = 'on';
ok('it needs COACH_REVIEW too', (await call(good)).status === 404);
process.env.REVIEWER_APPLY = 'on';

// --- submitting ---
let r = await call(good);
ok('a good application is kept and answered with ok only', r.status === 200 && (await r.json()).ok === true && [...blobs.keys()].filter((k) => k.startsWith('reviewer-apply/')).length === 1);
const key = [...blobs.keys()].find((k) => k.startsWith('reviewer-apply/'))!;
const kept = blobs.get(key);
ok('only the listed fields are kept: no address, no code, no website field', JSON.stringify(Object.keys(kept).sort()) === JSON.stringify(['about', 'agreement', 'email', 'name', 'receivedAt']) && !JSON.stringify(kept).includes('203.0.113'));
ok('a refused form names the field and keeps nothing', await (async () => { const before = blobs.size; const x = await call({ ...good, over18: false }); return x.status === 400 && (await x.json()).error === 'over18' && blobs.size === before; })());
ok('the hidden field is answered like success and keeps nothing', await (async () => { const before = blobs.size; const x = await call({ ...good, website: 'http://x' }); return x.status === 200 && blobs.size === before; })());
ok('another origin is refused', (await apply.default(new Request('https://nenya.biz/api/reviewer-apply', { method: 'POST', headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: JSON.stringify(good) }), { ip: '203.0.113.8' })).status === 403);
ok('a connection may send three a day, and the fourth is refused', await (async () => { const ip = '203.0.113.9'; const s = []; for (let i = 0; i < 4; i++) s.push((await call(good, ip)).status); return JSON.stringify(s) === '[200,200,200,429]'; })());
ok('the answer is the same for a person who already applied', (await (await call(good, '203.0.113.10')).json()).ok === true);

// --- the daily total for everyone, and the counts that show probing (owner, 2026-12-29) ---
{
  const { capDay } = await import('../src/lib/dailyCap.ts');
  const total = (e: string) => Number(counts.get(`m/${capDay()}/${e}`)?.v ?? 0);
  const day = (n: number) => counts.set('reviewer-apply-count', { v: `${capDay()}:${n}`, e: 99 });
  const kept = () => [...blobs.keys()].filter((k) => k.startsWith('reviewer-apply/')).length;
  const hits = total('reviewer.apply.bot-field');
  await call({ ...good, website: 'http://x' }, '203.0.113.20');
  ok('a filled hidden field is counted', total('reviewer.apply.bot-field') === hits + 1);
  day(9);
  ok('the tenth application of the day is kept', (await call(good, '203.0.113.21')).status === 200);
  const before = kept();
  const full = await call(good, '203.0.113.22');
  ok('the eleventh is refused as full, kept nowhere, and counted', full.status === 429 && (await full.json()).error === 'full' && kept() === before && total('reviewer.apply.capped') === 1);
  counts.set('reviewer-apply-count', { v: '2000-01-01:500', e: 1 });
  ok('yesterday\'s total does not count today', (await call(good, '203.0.113.23')).status === 200);
  const read = store.getWithMetadata;
  store.getWithMetadata = async (k: string) => { if (k === 'reviewer-apply-count') throw new Error('down'); return read(k); };
  ok('if the total cannot be read, nothing is kept', (await call(good, '203.0.113.24')).status === 503);
  store.getWithMetadata = read;
  counts.delete('reviewer-apply-count');
}

// --- the owner ---
const post = async (body: object, owner = true) => { const res = await admin.default(new Request('https://nenya.biz/api/witnessed-review', { method: 'POST', headers: { 'content-type': 'application/json', ...(owner ? { 'x-nenya-owner': 'owner-token' } : {}) }, body: JSON.stringify(body) })); return { status: res.status, body: await res.json() }; };
ok('the queue and the codes are for the owner only', (await post({ action: 'apply-list' }, false)).status === 401 && (await post({ action: 'codes' }, false)).status === 401 && (await post({ action: 'apply-approve', id: key.slice(15), label: 'x' }, false)).status === 401);
r = (await post({ action: 'apply-list' })) as never;
const list = (r as any).body.items;
ok('the queue lists each application with its id, oldest first', list.length >= 5 && list.every((a: any) => /^[0-9a-f]{16}$/.test(a.id) && a.name === 'Rowan') && list[0].receivedAt <= list[list.length - 1].receivedAt);
const id = list[0].id;
ok('a label that is not letters, digits and hyphens is refused', (await post({ action: 'apply-approve', id, label: 'a b' })).status === 400 && (await post({ action: 'apply-approve', id, label: '' })).status === 400);
process.env.COACH_REVIEWER_CODES = `reviewer-one:${sha('env-code')}`;
ok('a label already in the settings list is refused', (await post({ action: 'apply-approve', id, label: 'Reviewer-One' })).status === 409);
const approved = await post({ action: 'apply-approve', id, label: 'rowan' });
const code = approved.body.code as string;
ok('approving shows a code once, with its label, and deletes the application', approved.status === 200 && typeof code === 'string' && code.length >= 20 && approved.body.label === 'rowan' && !blobs.has(`reviewer-apply/${id}`));
ok('only the code’s hash is kept, with the label, the date, the contact and the agreement record', (() => { const rec = blobs.get(`reviewer-code/${sha(code)}`); return !!rec && rec.label === 'rowan' && !!rec.createdAt && rec.contact.email === 'rowan@example.org' && rec.agreement.version === '1' && !JSON.stringify([...blobs.entries()]).includes(code); })());
ok('a label already made here is refused', (await post({ action: 'apply-approve', id: list[1].id, label: 'ROWAN' })).status === 409);
ok('an application already decided cannot be approved again', (await post({ action: 'apply-approve', id, label: 'again' })).status === 404);
ok('declining deletes the application and makes no code', await (async () => { const codes = [...blobs.keys()].filter((k) => k.startsWith('reviewer-code/')).length; const d = await post({ action: 'apply-decline', id: list[1].id }); return d.status === 200 && !blobs.has(`reviewer-apply/${list[1].id}`) && [...blobs.keys()].filter((k) => k.startsWith('reviewer-code/')).length === codes; })());
ok('the codes list shows label, date and contact, never the code', await (async () => { const c = await post({ action: 'codes' }); return c.status === 200 && c.body.items.length === 1 && c.body.items[0].label === 'rowan' && c.body.items[0].id === sha(code) && !JSON.stringify(c.body).includes(code); })());
ok('counts record approve, decline and receipt, as numbers only', [...counts.keys()].some((k) => k.endsWith('/reviewer.apply.approved')) && [...counts.keys()].some((k) => k.endsWith('/reviewer.apply.declined')) && [...counts.keys()].some((k) => k.endsWith('/reviewer.apply.received')));

// --- using a code ---
ok('the lookup finds an approved code, and the settings list still works', (await reviewerLabel(code, store as never)) === 'rowan' && (await reviewerLabel('env-code', store as never)) === 'reviewer-one' && (await reviewerLabel('wrong', store as never)) === null);
ok('with REVIEWER_APPLY off an approved code is not recognised', (await reviewerLabel(code, store as never, { ...process.env, REVIEWER_APPLY: undefined })) === null);
const check = async (c: string) => { const res = await coach.default(new Request('https://nenya.biz/api/coach?reviewer', { method: 'POST', headers: { origin: 'https://nenya.biz', 'x-nenya-reviewer': c } }), { ip: '198.51.100.4' } as never); return (await res.json()).valid; };
ok('the live check says an approved code is valid', (await check(code)) === true && (await check('env-code')) === true && (await check('nope')) === false);
ok('revoking stops it at once, with no deploy, and leaves the settings list alone', await (async () => { const v = await post({ action: 'code-revoke', id: sha(code) }); return v.status === 200 && (await check(code)) === false && (await check('env-code')) === true; })());
ok('revoking a code that is not there is a 404, and a bad id a 400', (await post({ action: 'code-revoke', id: sha(code) })).status === 404 && (await post({ action: 'code-revoke', id: 'x' })).status === 400);
ok('the admin actions are off with the switch off', await (async () => { delete process.env.REVIEWER_APPLY; const x = await post({ action: 'apply-list' }); process.env.REVIEWER_APPLY = 'on'; return x.status === 404; })());

// --- a code expires ---
ok('a new code lasts 30 days by default, and the answer says when', await (async () => { const a = await post({ action: 'apply-approve', id: list[2].id, label: 'dated' }); const days = (Date.parse(a.body.expiresAt) - Date.now()) / 86400000; return a.status === 200 && days > 29.9 && days < 30.1 && blobs.get(`reviewer-code/${sha(a.body.code)}`).expiresAt === a.body.expiresAt; })());
ok('the owner may choose the days, 0 for none, and nothing outside 0 to 365', await (async () => { const a = await post({ action: 'apply-approve', id: list[3].id, label: 'forever', days: 0 }); const b = await post({ action: 'apply-approve', id: list[4].id, label: 'toolong', days: 400 }); const c = await post({ action: 'apply-approve', id: list[4].id, label: 'frac', days: 1.5 }); return a.status === 200 && a.body.expiresAt === null && !('expiresAt' in blobs.get(`reviewer-code/${sha(a.body.code)}`)) && b.status === 400 && c.status === 400; })());
ok('an expired code is not valid, and a code with an unreadable expiry is not either', await (async () => { const { code: c, hash } = lib.makeCode(); blobs.set(`reviewer-code/${hash}`, { label: 'old', createdAt: 'x', expiresAt: new Date(Date.now() - 1000).toISOString() }); const { code: d, hash: h2 } = lib.makeCode(); blobs.set(`reviewer-code/${h2}`, { label: 'odd', createdAt: 'x', expiresAt: 'soon' }); return (await reviewerLabel(c, store as never)) === null && (await check(c)) === false && (await reviewerLabel(d, store as never)) === null; })());
ok('a code one second before its expiry still works', await (async () => { const { code: c, hash } = lib.makeCode(); blobs.set(`reviewer-code/${hash}`, { label: 'edge', createdAt: 'x', expiresAt: new Date(Date.now() + 5000).toISOString() }); return (await reviewerLabel(c, store as never)) === 'edge'; })());

// --- deletion after 30 days ---
const nowMs = Date.now();
blobs.set('reviewer-apply/aaaaaaaaaaaaaaaa', { ...good, receivedAt: new Date(nowMs - 31 * 86400000).toISOString() });
blobs.set('reviewer-apply/bbbbbbbbbbbbbbbb', { ...good, receivedAt: new Date(nowMs - 5 * 86400000).toISOString() });
blobs.set('reviewer-apply/cccccccccccccccc', { junk: true });
const gone = await lib.cleanupApplications(store as never);
ok('applications older than 30 days (and unreadable ones) are deleted by the daily job, newer ones stay', gone >= 2 && !blobs.has('reviewer-apply/aaaaaaaaaaaaaaaa') && !blobs.has('reviewer-apply/cccccccccccccccc') && blobs.has('reviewer-apply/bbbbbbbbbbbbbbbb'));
ok('the daily job runs it', await (async () => { blobs.set('reviewer-apply/dddddddddddddddd', { ...good, receivedAt: new Date(nowMs - 40 * 86400000).toISOString() }); const res = await cleanup.default(); return !blobs.has('reviewer-apply/dddddddddddddddd') && res.status < 400; })());
