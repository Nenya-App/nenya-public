// A capture (scripts/bakeoff-workers-ai.mts --capture) holds whole model requests, and scripts/replay-cost.mts sends them to an outside provider.
// Each line records whether private text went into it; the replay refuses private text, and refuses a line that does not say, before any request.
// Invented text only. The replay script is started only in ways that end before any request (a refused capture, and no key in its environment).
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { captureLine, readCapture } from '../scripts/lib/captureGuard.mts';
import { ok } from './helpers.mts';

const messages = [{ role: 'system', content: 'Invented instructions.' }, { role: 'user', content: 'An invented message.' }];
const call = { messages, max_tokens: 300, usage: { prompt_tokens: 12 } };

// ---- what a capture records
const clean = captureLine(call, []);
const secret = captureLine(call, ['modules', 'method-notes']);
const cleanRow = JSON.parse(clean);
ok('a line made without private text says so, and keeps the request and the usage', cleanRow.privateText === false && cleanRow.max_tokens === 300 && cleanRow.usage.prompt_tokens === 12 && JSON.stringify(cleanRow.messages) === JSON.stringify(messages));
ok('a line made with private text names what went in', JSON.stringify(JSON.parse(secret).privateText) === '["modules","method-notes"]');
ok('a line is one line, ended, so that runs can add to one file', clean.endsWith('\n') && clean.indexOf('\n') === clean.length - 1);

// ---- what the replay accepts
const good = readCapture(clean + clean);
ok('a capture that says no private text went in is accepted, every call of it', good.ok === true && good.rows.length === 2 && good.rows[1].messages.length === 2);
ok('blank lines are not calls', (() => { const r = readCapture(`\n${clean}  \r\n`); return r.ok === true && r.rows.length === 1; })());

// ---- what it refuses
const why = (text: string): string => { const r = readCapture(text); return r.ok === false ? r.reason : ''; };
const row = (extra: Record<string, unknown>): string => JSON.stringify({ messages, max_tokens: 300, usage: null, ...extra }) + '\n';
ok('a capture made with private text is refused', /made with private text/.test(why(secret)), why(secret));
ok('one private line anywhere in a file refuses the whole file (a later run added to it)', /line 3 .*private text/.test(why(clean + clean + secret + clean)), why(clean + clean + secret + clean));
ok('an older capture, which does not say, is refused', /does not say/.test(why(row({}))), why(row({})));
ok('an older line with newer lines added after it is refused', /line 1 .*does not say/.test(why(row({}) + clean)));
for (const [label, value] of [['null', null], ['the word "false"', 'false'], ['zero', 0], ['an empty list', []], ['an empty string', '']] as const) {
  ok(`a marker that is ${label} is not a "no": refused`, /does not say/.test(why(row({ privateText: value }))));
}
for (const [label, value] of [['true', true], ['a list of names', ['modules']]] as const) {
  ok(`a marker that is ${label} is refused as private`, /made with private text/.test(why(row({ privateText: value }))));
}
ok('an empty capture is refused', /no calls/.test(why('')) && /no calls/.test(why('\n\n')));
const broken = why(`${clean}{"messages": [ZEBRA-INVENTED`);
ok('a line that is not JSON is refused, and none of its text is repeated in the message', /line 2 is not a captured call/.test(broken) && !/ZEBRA/.test(broken), broken);
ok('a line that is not a call is refused', ['null\n', '[]\n', '7\n', '{"privateText":false}\n', '{"privateText":false,"messages":"x"}\n'].every((t) => /is not a captured call/.test(why(t))));
ok('every refusal says what to do next', [secret, row({}), '', 'x'].every((t) => /new capture without --private/.test(why(t))));

// ---- the replay script refuses before any request
const dir = mkdtempSync(join(tmpdir(), 'nenya-capture-test-'));
const files: [string, string, RegExp][] = [
  ['private.jsonl', secret, /made with private text/],
  ['older.jsonl', row({}), /does not say/],
  ['mixed.jsonl', clean + secret, /made with private text/],
];
for (const [name, text, expected] of files) {
  writeFileSync(join(dir, name), text);
  for (const extra of [[], ['--openrouter']]) {
    // No key is in the environment and the model is not a @cf/ one, so the script cannot reach a provider even if the guard were missing.
    const r = spawnSync(process.execPath, ['scripts/replay-cost.mts', '--capture', join(dir, name), '--models', 'invented-model', ...extra], { encoding: 'utf8', timeout: 60_000, env: { PATH: process.env.PATH ?? '', CF_BIN: join(dir, 'no-such-cli') } });
    ok(`replay-cost refuses ${name} ${extra.join(' ')}`.trim() + ' and says why', r.status === 2 && expected.test(r.stderr) && r.stdout === '', `status ${r.status}: ${r.stderr.slice(0, 200)}`);
  }
}
rmSync(dir, { recursive: true, force: true });

// ---- the private text is not sent straight to Venice or OpenRouter either
for (const flag of ['--venice', '--openrouter']) {
  // The folder does not exist, so nothing private can be read whatever the script does; the key is invented and the run ends before any request.
  const r = spawnSync(process.execPath, ['scripts/bakeoff-workers-ai.mts', flag, '--model', 'invented-model', '--private', join(tmpdir(), 'nenya-no-such-folder')], {
    encoding: 'utf8', env: { PATH: process.env.PATH, VENICE_API_KEY: 'invented', OPENROUTER_API_KEY: 'invented' },
  });
  ok(`the bake-off refuses --private with ${flag}, saying why`, r.status === 2 && /--private cannot be combined with --venice or --openrouter/.test(r.stderr) && /Nothing was sent/.test(r.stderr), `${r.status} ${r.stderr.slice(0, 200)}`);
}
const bakeSource = readFileSync('scripts/bakeoff-workers-ai.mts', 'utf8');
const refusal = bakeSource.indexOf('--private cannot be combined');
ok('that refusal comes before the private folder is read and before any request', refusal > 0 && refusal < bakeSource.indexOf('readFileSync(join(privateDir') && refusal < bakeSource.indexOf('await fetch('));

const replay = readFileSync('scripts/replay-cost.mts', 'utf8');
const checked = replay.indexOf('readCapture(readFileSync(captureFile');
ok('the check comes before every request the replay can make (a fetch, or the Cloudflare CLI)', checked > 0 && checked < replay.indexOf('fetch(') && checked < replay.indexOf('spawnSync(CF'));
ok('the file is read once, so what was checked is what is sent', replay.split('readFileSync(captureFile').length === 2);

// ---- the bake-off writes the marker, from the same list of private text the coach is served
const bake = readFileSync('scripts/bakeoff-workers-ai.mts', 'utf8');
ok('the bake-off writes every captured line through captureLine, with the private text it loaded', /appendFileSync\(captureOut, captureLine\([^;]*\[\.\.\.privateText\.keys\(\)\]\)\);/.test(bake) && bake.split('appendFileSync(captureOut').length === 2 && !/writeFileSync\(captureOut/.test(bake));
ok('private text reaches the bake-off\'s coach only from that list: the environment\'s method notes and module switch are removed first', /delete process\.env\.COACH_MODULES;/.test(bake) && /delete process\.env\.COACH_METHOD_NOTES;/.test(bake) && /privateText\.get\(k\) \?\? m\.get\(k\)/.test(bake));
const writers = readdirSync('scripts').filter((f) => /\.(m?ts|m?js|py|sh)$/.test(f) && readFileSync(`scripts/${f}`, 'utf8').includes("'--capture'")).sort();
ok('the bake-off and the replay are the only scripts that take --capture (a new one must use the same check)', writers.join(',') === 'bakeoff-workers-ai.mts,replay-cost.mts', writers.join(','));
