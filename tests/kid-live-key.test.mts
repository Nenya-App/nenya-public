// The live k-ID publishable key and address are set for builds of main only; dev and staging keep their test pair from their own settings.
import { readFileSync } from 'node:fs';
let passed = 0, failed = 0;
const ok = (name: string, cond: boolean) => { if (cond) passed++; else failed++; console.log(cond ? 'PASS' : 'FAIL', name); };
const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
const section = (head: string) => toml.split(/^(?=\[)/m).find((s) => s.startsWith(head)) ?? '';
const main = section('[context.main.environment]');
ok('main builds get the live publishable key', /^\s*VITE_KID_PUBLISHABLE_KEY = "kgp_live_[a-z0-9]+"$/m.test(main));
ok('main builds get the live address', /^\s*VITE_KID_API_URL = "https:\/\/kai-api\.k-id\.com\/fapi\/v1"$/m.test(main));
ok('the live pair is set nowhere else in the file', !/kgp_live_|kai-api\.k-id\.com\/fapi/.test(toml.replace(main, '')));
ok('no secret key is in the file', !/kgs_(live|test)_/.test(toml));
ok('the file does not switch the check on', !/^\s*(VITE_)?AGE_CHECK\s*=/m.test(toml));
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
