// The two Netlify forms accept a POST to "/" from anyone (an advertisement arrived this way on 2026-12-20). The site's own functions send a key header and the edge
// function refuses any other POST. With no signing key nothing is blocked.
import { readFileSync } from 'node:fs';
import { formHeaders, formPostAllowed, formPostKey, FORM_POST_HEADER } from '../src/lib/formPostKey.ts';

let passed = 0, failed = 0;
const ok = (name: string, cond: boolean) => { if (cond) { passed++; console.log('PASS', name); } else { failed++; console.log('FAIL', name); } };

const k = (await formPostKey('secret-a'))!;
ok('a key is a 64-character hex string', /^[0-9a-f]{64}$/.test(k));
ok('the same secret gives the same key', k === (await formPostKey('secret-a')));
ok('another secret gives another key', k !== (await formPostKey('secret-b')));
ok('no secret gives no key', (await formPostKey(undefined)) === null && (await formPostKey('')) === null);
ok('a POST without the header is refused', !(await formPostAllowed('POST', null, 'secret-a')));
ok('a POST with the wrong header is refused', !(await formPostAllowed('POST', 'f'.repeat(64), 'secret-a')));
ok('a POST with a key made from another secret is refused', !(await formPostAllowed('POST', (await formPostKey('secret-b')), 'secret-a')));
ok('a POST with the right header goes on', await formPostAllowed('POST', k, 'secret-a'));
ok('a GET goes on without the header', await formPostAllowed('GET', null, 'secret-a'));
ok('with no secret set, a POST goes on (nothing blocked)', await formPostAllowed('POST', null, undefined));
ok('lower-case post is treated as a POST', !(await formPostAllowed('post', null, 'secret-a')));
ok('formHeaders carries the key under the header name', (await formHeaders('secret-a'))[FORM_POST_HEADER] === k);
ok('formHeaders is empty with no secret', Object.keys(await formHeaders(undefined)).length === 0);

const toml = readFileSync('netlify.toml', 'utf8');
ok('the edge function is registered for "/"', /\[\[edge_functions\]\]\s*\n\s*path = "\/"\s*\n\s*function = "form-guard"/.test(toml));
const edge = readFileSync('netlify/edge-functions/form-guard.ts', 'utf8');
ok('the edge function refuses with 403 and reads the signing key', edge.includes('403') && edge.includes('COACH_SIGNING_KEY'));
for (const f of ['report', 'submit']) {
  const s = readFileSync(`netlify/functions/${f}.mts`, 'utf8');
  ok(`${f} sends the key header with its alert POST`, /method: 'POST', body: form, headers: await formHeaders\(\)/.test(s));
}
const html = readFileSync('index.html', 'utf8');
ok('both hidden forms keep their honeypot', (html.match(/netlify-honeypot="bot-field"/g) || []).length >= 2);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
