// Band voice (docs/palette-bands-scope.md, section 4): a register per band (tilt, pace, preferred moves, one thing to avoid), never a persona.
// Data only: nothing reads it yet. Wiring it into the move order needs the persona and duet runs the scope asks for first.
import { createServer } from 'vite';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
const BANNED = /\b(?:means|indicates|proves|diagnos\w*|always|scientific|clinical|disorder|symptom\w*)\b/i;
const CLINICAL = /hypervigilance|enmeshment|over-?interpretation|over-?functioning|detachment|dissociation|grandiosity/i;
const BANDS = ['Safety', 'Connection', 'Understanding', 'Mattering', 'Autonomy', 'Rest', 'Meaning', 'Mourning'];
function walk(dir, out = []) {
  for (const n of readdirSync(root + dir)) { const p = `${dir}/${n}`; if (statSync(root + p).isDirectory()) { if (n !== 'generated' && n !== 'node_modules') walk(p, out); } else out.push(p); }
  return out;
}
async function withVite(run) {
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
  try { await run((p) => vite.ssrLoadModule(p)); } finally { await vite.close(); }
}

// ---- voice per band (a register, not a persona; data only, not wired into the coach)
await withVite(async (load) => {
  const { BAND_VOICE } = await load('/src/lib/bandVoice.ts');
  const { MODULE_IDS, MODULE_GROUPS } = await load('/src/lib/coachModules.ts');
  ok('each of the eight bands has a voice: a tilt, a pace, preferred moves and one thing to avoid', BANDS.every((b) => BAND_VOICE[b]?.tilt && BAND_VOICE[b].pace && BAND_VOICE[b].avoid && Array.isArray(BAND_VOICE[b].moves)));
  ok('every preferred move is a real move module, at most three, and none is the unmerged one', BANDS.every((b) => BAND_VOICE[b].moves.length <= 3 && BAND_VOICE[b].moves.every((m) => MODULE_IDS.includes(m) && MODULE_GROUPS[m] === 'move' && m !== 'permission_giving')));
  const text = JSON.stringify(BAND_VOICE);
  ok('the voice has no persona: no named character, no backstory, no maker or training, no claim of a life', !/\b(?:I was|my creator|created me|programmed|tended|legacy|my life|I remember|companion|friend)\b/i.test(text));
  ok('the voice uses no diagnosis words and claims no fixed meaning', !BANNED.test(text) && !CLINICAL.test(text));
  ok('no voice is wired into the coach yet: nothing outside the data file and this test imports it', !walk('src').concat(walk('netlify')).filter((f) => !f.endsWith('bandVoice.ts')).some((f) => /bandVoice/.test(read(f))));
});

