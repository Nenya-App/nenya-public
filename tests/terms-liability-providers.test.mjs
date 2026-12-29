// Section 9's protection sentence names every company a visitor can be running the coach on (owner, 2026-12-29).
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let passed = 0, failed = 0;
const ok = (name, cond) => { cond ? passed++ : failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };
const sentence = (who) => `To the same extent, these disclaimers and limits also protect ${who} to provide the model behind the coach demo, for anything arising from your use of the demo.`;
const one = (who) => `To the same extent, these disclaimers and limits also protect ${who}, which provides the model behind the coach demo, for anything arising from your use of the demo.`;

const BUILDS = [
  ['picker with GreenPT', { VITE_COACH_PICKER: 'on', VITE_COACH_GREENPT: 'on' }, sentence('whichever of Venice AI, Cloudflare or GreenPT you choose')],
  ['picker', { VITE_COACH_PICKER: 'on' }, sentence('whichever of Venice AI or Cloudflare you choose')],
  ['Cloudflare only', { VITE_COACH_PROVIDER: 'workers-ai' }, one('Cloudflare')],
  ['Venice only', {}, one('Venice AI')],
];

for (const [name, env, expected] of BUILDS) {
  Object.assign(process.env, env);
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { LEGAL_PARTS } = await vite.ssrLoadModule('/src/lib/legalDocument.ts');
    const words = JSON.stringify(LEGAL_PARTS);
    ok(`${name}: the protection sentence`, words.includes(expected));
    ok(`${name}: said once`, words.split('these disclaimers and limits also protect').length === 2);
  } finally {
    await vite.close();
    for (const key of Object.keys(env)) delete process.env[key];
  }
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
