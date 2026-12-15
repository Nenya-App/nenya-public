// Netlify reads each function's `config` without running the file, so a route given as a variable is silently ignored and the address
// answers 404. This happened to /api/speak (found 2026-12-14 from staging's request logs).
import { readdirSync, readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const dir = new URL('../netlify/functions/', import.meta.url);
for (const name of readdirSync(dir).filter((f) => f.endsWith('.mts'))) {
  const config = /export const config[^=]*=\s*\{([\s\S]*?)\};/.exec(readFileSync(new URL(name, dir), 'utf8'))?.[1];
  const path = config && /\bpath\s*(:\s*([^,}\n]+))?\s*(,|}|$)/m.exec(config);
  if (!path) continue;
  ok(`${name} spells out its route`, /^(['"]).*\1$|^\[\s*['"]/.test((path[2] ?? '').trim()), path[2] ?? '(shorthand)');
}
