// Palette bands: a rough "tint hint" per palette for the coach (docs/palette-bands-scope.md; VITE_PALETTE_BANDS, off by default).
// Checks the map (sixteen palettes, eight bands, two poles each), the plain wording, that the hint reaches only the optional report hand-off and only
// when the switch is on, that no visitor-facing page names a band, that the Terms disclose it whenever it is on, and the band voice register (data only).
import { createServer } from 'vite';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
globalThis.localStorage = { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };

async function withSwitch(value, run) {
  if (value) process.env.VITE_PALETTE_BANDS = value; else delete process.env.VITE_PALETTE_BANDS;
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
  try { await run((p) => vite.ssrLoadModule(p)); } finally { await vite.close(); delete process.env.VITE_PALETTE_BANDS; }
}
const BANNED = /\b(?:means|indicates|proves|diagnos\w*|always|scientific|clinical|disorder|symptom\w*)\b/i;
const CLINICAL = /hypervigilance|enmeshment|over-?interpretation|over-?functioning|detachment|dissociation|grandiosity/i;
const BANDS = ['Safety', 'Connection', 'Understanding', 'Mattering', 'Autonomy', 'Rest', 'Meaning', 'Mourning'];
function walk(dir, out = []) {
  for (const n of readdirSync(root + dir)) { const p = `${dir}/${n}`; if (statSync(root + p).isDirectory()) { if (n !== 'generated' && n !== 'node_modules') walk(p, out); } else out.push(p); }
  return out;
}

// ---- off (the default)
await withSwitch('', async (load) => {
  const { paletteBandsOn, bandNote } = await load('/src/lib/paletteBands.ts');
  const { buildContext } = await load('/src/lib/reportFragments.ts');
  const { LEGAL_PARTS } = await load('/src/lib/legalDocument.ts');
  const frag = { id: 'sight', section: 'Sight', title: 'Sight', lines: ['#1B4F6E is from the Tide palette'], palettes: ['Tide'], custom: false };
  ok('the switch is off unless set', paletteBandsOn() === false);
  const off = buildContext([frag]);
  ok('off: the shared text has no band note, exactly as before', !/very rough background/i.test(off.text) && !/Autonomy/.test(off.text) && off.text.includes('Tide is built around'));
  ok('off: the Terms do not mention the band note', !/background note/i.test(JSON.stringify(LEGAL_PARTS)));
  ok('off: bandNote still builds when asked (for the tests), but buildContext does not ask', bandNote(['Tide']).length > 0);
});

// ---- on
await withSwitch('on', async (load) => {
  const { paletteBandsOn, bandNote, BANDS: LIST, BAND_TEXT, tintLine } = await load('/src/lib/paletteBands.ts');
  const { PALETTE_INFO } = await load('/src/lib/paletteInfo.ts');
  const { PALETTE_DISPLAY_NAMES } = await load('/src/lib/paletteNames.ts');
  const { buildContext } = await load('/src/lib/reportFragments.ts');
  const { MAX_SHARED_CHARS } = await load('/src/lib/reportShare.ts');
  const { checkConversation } = await load('/src/lib/safetyFlags.ts');
  const { looksLikeManipulation } = await load('/src/lib/promptGuard.ts');
  const { LEGAL_PARTS } = await load('/src/lib/legalDocument.ts');
  const names = [...new Set(Object.values(PALETTE_DISPLAY_NAMES))];

  ok('the switch reads on', paletteBandsOn() === true);
  // 1 and 2: the map
  ok('every one of the sixteen palettes has a band and a pole, nothing empty', names.length === 16 && names.every((n) => BANDS.includes(PALETTE_INFO[n]?.tint?.band) && ['too much', 'too little'].includes(PALETTE_INFO[n].tint.pole)));
  ok('no palette has a tint that is not one of the sixteen, and no extra keys', Object.keys(PALETTE_INFO).length === 16 && Object.values(PALETTE_INFO).every((p) => Object.keys(p.tint).sort().join() === 'band,pole'));
  ok('the eight bands are the fixed list', JSON.stringify(LIST) === JSON.stringify(BANDS));
  ok('every band has exactly two palettes, one at each pole', BANDS.every((b) => { const at = names.filter((n) => PALETTE_INFO[n].tint.band === b).map((n) => PALETTE_INFO[n].tint.pole).sort(); return at.join() === 'too little,too much'; }));
  ok('every band and pole has plain text, and a plain name for the need', BANDS.every((b) => BAND_TEXT[b]?.need && BAND_TEXT[b]['too much'] && BAND_TEXT[b]['too little']));
  // 3: plain wording
  const lines = names.map(tintLine);
  const all = lines.join('\n') + '\n' + bandNote(names);
  ok('no hint claims a fixed meaning or uses a diagnosis word', !BANNED.test(all) && !CLINICAL.test(all) && !CLINICAL.test(JSON.stringify(BAND_TEXT)));
  ok('each hint is hedged and short', lines.every((l) => /very roughly/.test(l) && l.length < 230));
  ok('the note says it may be wrong, not to tell the person, and not to add palettes up', /possibly wrong/.test(bandNote(['Tide'])) && /do not tell the person/i.test(bandNote(['Tide'])) && /not .*add(ed)? .*up|never .*add(ed)? .*up|not .*profile/i.test(bandNote(['Tide', 'Ember'])));
  ok('the note never mentions the gravity well or a score', !/gravity|well\b|score|level of/i.test(all));
  // 5: guards
  ok('no hint text trips the crisis check or the instruction screen', checkConversation([bandNote(names)]) === null && !looksLikeManipulation(bandNote(names)) && names.every((n) => checkConversation([tintLine(n)]) === null && !looksLikeManipulation(tintLine(n))));
  // 4: nothing visitor-facing names a band
  const poles = BANDS.flatMap((b) => [BAND_TEXT[b]['too much'], BAND_TEXT[b]['too little']]);
  const shown = walk('src/app').concat(walk('src/coach'), walk('public'), ['index.html']).filter((f) => /\.(tsx?|html|json|md|txt)$/.test(f));
  const leaks = shown.filter((f) => { const t = read(f); return poles.some((p) => t.includes(p)); });
  ok('no page, coach screen or public file carries the band wording', leaks.length === 0, leaks.join(', '));
  const pantheon = read('src/app/components/about/PantheonOfNeeds.tsx');
  ok('the Pantheon page does not use the band map', !/paletteBands|\.tint\b/.test(pantheon));
  // 6: only in buildContext, only for chosen palettes, none for a colour of the person's own
  const mk = (palettes, custom = false, id = 'x') => ({ id, section: 'Sight', title: 'Sight', lines: ['a line'], palettes, custom });
  const one = buildContext([mk(['Tide'])]);
  ok('on: the note appears for the palette chosen, after the palette notes, and only for it', one.text.includes(tintLine('Tide')) && !one.text.includes(tintLine('Ember')) && one.text.indexOf(tintLine('Tide')) > one.text.indexOf('Tide is built around'));
  ok('the hint is the existing notes plus the note and nothing else changes in the header', one.text.startsWith('[[nenya-report palettes=Tide custom=0 sections=Sight]]'));
  const own = buildContext([mk([], true)]);
  ok('a colour of the person\'s own, or no palette, adds no hint', !/very rough background/i.test(own.text) && !/very rough background/i.test(buildContext([]).text));
  const mixed = buildContext([mk(['Tide'], true)]);
  ok('a palette and an own colour together: the hint is for the palette only', (mixed.text.match(/: very roughly toward/g) ?? []).length === 1 && mixed.text.includes(tintLine('Tide')));
  // 7: the cap
  const everyone = buildContext(names.map((n, i) => mk([n], false, 'p' + i)));
  ok('sixteen palettes: the text is measured against the cap, and says it does not fit if over', everyone.fits === (everyone.chars <= MAX_SHARED_CHARS) && everyone.chars > 0);
  ok('the note is stated once, not repeated per palette', (everyone.text.match(/Very rough background/g) ?? []).length === 1);
  // 8: the Terms say so
  const terms = JSON.stringify(LEGAL_PARTS);
  ok('on: the Terms tell the visitor the sent words can include a rough background note about a palette', /rough background note/i.test(terms) && /may be wrong/i.test(terms));
});

// ---- the switch is documented and never on by default
const env = read('docs/production-env.md');
ok('docs/production-env.md has a row for VITE_PALETTE_BANDS saying it is off by default', /\| `VITE_PALETTE_BANDS` \| unset \(off\)/.test(env));
ok('netlify.toml does not turn it on anywhere', !/VITE_PALETTE_BANDS/.test(read('netlify.toml')));
