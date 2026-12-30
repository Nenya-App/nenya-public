// Records the same two sentences in each candidate voice, so the owner can listen and choose. Needs your own keys and makes paid calls (well
// under a dollar for all voices). The samples go to a folder outside the repository, with a page to play them.
//
//   node scripts/voice-samples.mts            every voice
//   node scripts/voice-samples.mts kokoro     one model: kokoro, xai, aura-1 or aura-2
//   node scripts/voice-samples.mts delivery   one voice of each model read several ways (skip a key to leave its service out)
//
// Keys are read from VENICE_API_KEY, CF_AI_TOKEN and CF_AI_ACCOUNT_ID, or asked for without showing what you type. They are not saved.
// Press Return at a question to skip that service. A sample already made is not recorded again.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { VOICES, DELIVERY, sampleRequest, samplePage, fileFor, onVenice, type Keys } from './lib/voiceSamples.mts';

const only = process.argv[2];
const all = [...VOICES, ...DELIVERY];
const wanted = only === 'delivery' ? DELIVERY : all.filter((v) => !only || v.model === only);
if (!wanted.length) { console.error('No such choice. Use kokoro, xai, aura-1, aura-2 or delivery.'); process.exit(1); }

async function ask(question: string): Promise<string> {
  if (!process.stdin.isTTY) return '';
  process.stdout.write(question);
  const quiet = new Writable({ write: (_c, _e, done) => done() });
  const rl = createInterface({ input: process.stdin, output: quiet, terminal: true });
  const answer = await new Promise<string>((resolve) => rl.question('', resolve));
  rl.close();
  process.stdout.write('\n');
  return answer.trim();
}

const out = join(homedir(), 'Desktop', 'nenya-voice-samples');
mkdirSync(out, { recursive: true });
const todo = wanted.filter((v) => !existsSync(join(out, fileFor(v))));
const keys: Keys = {};
if (todo.some((v) => onVenice(v.model))) keys.venice = process.env.VENICE_API_KEY || (await ask('Venice API key (hidden, Return to skip): '));
if (todo.some((v) => !onVenice(v.model))) {
  keys.cfToken = process.env.CF_AI_TOKEN || (await ask('Cloudflare Workers AI token (hidden, Return to skip): '));
  if (keys.cfToken) keys.cfAccount = process.env.CF_AI_ACCOUNT_ID || (await ask('Cloudflare account ID (hidden): '));
}

const refused = new Set<string>(); // a service that refused the key is not asked again
for (const v of todo) {
  const venice = onVenice(v.model);
  const service = venice ? 'Venice' : 'Cloudflare';
  if (refused.has(service) || (venice ? !keys.venice : !keys.cfToken || !/^[0-9a-f]{32}$/i.test(keys.cfAccount ?? ''))) continue;
  try {
    const { url, init } = sampleRequest(v, keys);
    const res = await fetch(url, init);
    if (res.status === 401 || res.status === 403) { refused.add(service); console.error(`${service} did not accept the key (${res.status}).`); continue; }
    if (!res.ok || /json|text/i.test(res.headers.get('content-type') ?? '')) { console.error(`${v.model} ${v.voice}: failed (${res.status})`); continue; }
    writeFileSync(join(out, fileFor(v)), Buffer.from(await res.arrayBuffer()));
    console.log(`${v.model} ${v.voice}`);
  } catch {
    console.error(`${v.model} ${v.voice}: no answer`);
  }
}

const made = all.filter((v) => existsSync(join(out, fileFor(v))));
writeFileSync(join(out, 'index.html'), samplePage(made));
console.log(`\n${made.length} of ${all.length} samples. Open ${join(out, 'index.html')}`);
