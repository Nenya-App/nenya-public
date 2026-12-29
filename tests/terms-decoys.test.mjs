// The Terms describe the decoy addresses (docs/decoys.md) only in a build with VITE_DECOYS=on, and then stay true.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
let passed = 0, failed = 0;
const ok = (name, cond) => { cond ? passed++ : failed++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };
const APPROVED = 'A few addresses on this site are decoys that only automated probes look for. A request to one of them is passed, with your IP address, to a separate service that records what kind of probe it was. That service does not keep your IP address: it keeps a code made from it, with a key that is deleted each day, so that one day’s requests can be counted together. Its records are deleted after 30 days, and the fake codes it hands out are remembered, scrambled, for up to 90. If a wrong reviewer code or owner token is typed, a scrambled form of it is sent to the same service to see whether it is one of its fakes. Our web host logs connections to these addresses as it does for the rest of the site.';

for (const value of ['', 'on']) {
  if (value) process.env.VITE_DECOYS = value;
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { LEGAL_PARTS } = await vite.ssrLoadModule('/src/lib/legalDocument.ts');
    const words = JSON.stringify(LEGAL_PARTS);
    ok(`${value || 'off'}: the approved decoy paragraph`, words.includes(APPROVED) === !!value);
    ok(`${value || 'off'}: the address sentence allows for decoys`, words.includes('and passes it on for a request to a decoy address (below)') === !!value);
    ok(`${value || 'off'}: the never-count sentence names the one exception`, words.includes('apart from a total of how often a decoy’s fake code was tried') === !!value);
  } finally {
    await vite.close();
    delete process.env.VITE_DECOYS;
  }
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
