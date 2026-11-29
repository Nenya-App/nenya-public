// "I'd like to talk about…" (owner, 2026-11-28; docs/breathing-choices-share-scope.md, step 2): the coach's opening picker with breathing and
// look choices, one box each, none ticked, behind VITE_BREATHING_SHARE, which stays off until the Terms sentence is approved.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
globalThis.localStorage = { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
let fetched = 0;
globalThis.fetch = async () => { fetched++; throw new Error('nothing should be fetched'); };
const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const render = (C, props) => { try { return renderToStaticMarkup(React.createElement(C, props)); } catch (e) { return `ERROR ${e.message}`; } };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');
const sight = { gateway: 'sight', data: { color1: '#1B4F6E', color1Intensity: 40, color2: '#DAC682' } };
const report = { gatewayData: [sight] };
const colors = { color1: '#7A9B9E', color2: '#DAC682' };

async function withSwitch(value, run) {
  if (value) process.env.VITE_BREATHING_SHARE = value; else delete process.env.VITE_BREATHING_SHARE;
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try { await run((p) => vite.ssrLoadModule(p)); } finally { await vite.close(); delete process.env.VITE_BREATHING_SHARE; }
}

// ---- off (the default): the opening screen is as it was
await withSwitch('', async (load) => {
  const { breathingShareOn } = await load('/src/lib/breathingShare.ts');
  const { markChosen, clearChosen } = await load('/src/lib/chosenRecord.ts');
  const { ReportShare } = await load('/src/coach/ReportShare.tsx');
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  clearChosen(); markChosen('pace');
  ok('the switch is off unless set', breathingShareOn() === false);
  const h = render(ReportShare, { report, shared: null, onChange() {} });
  ok('off: no breathing choice is offered, and the picker stays folded under its old name', !h.includes('like to talk about') && !h.includes('Pace: 6 in') && /<details/.test(h) && h.includes('Bring something from a report you made'), text(h).slice(0, 300));
  const screen = render(CoachDemo, { colors, onBack() {}, report });
  ok('off: the picker is where it was, after the notes about the conversation', screen.indexOf('How to get the most from it') > -1 && screen.indexOf('Bring something from a report') > screen.indexOf('Please leave out names'));
});

// ---- on
await withSwitch('on', async (load) => {
  const { breathingShareOn } = await load('/src/lib/breathingShare.ts');
  const { markChosen, clearChosen, noteLive } = await load('/src/lib/chosenRecord.ts');
  const { currentBreathingChoices } = await load('/src/lib/breathingChoices.ts');
  const { buildContext, buildFragments, choiceFragments } = await load('/src/lib/reportFragments.ts');
  const { openingText, parseReportHeader, MAX_SHARED_CHARS } = await load('/src/lib/reportShare.ts');
  const { ReportShare } = await load('/src/coach/ReportShare.tsx');
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  ok('the switch can be turned on', breathingShareOn() === true);

  clearChosen();
  const none = render(ReportShare, { report: undefined, shared: null, onChange() {} });
  ok('with no report and no choices, only the folded paste box is offered', /<details/.test(none) && none.includes('Paste a saved report') && !none.includes('like to talk about'), text(none).slice(0, 300));

  markChosen('pace'); markChosen('tones'); noteLive({ pace: { ih: 4000, hi: 0, ex: 8000, ho: 0 } });
  const alone = render(ReportShare, { report: undefined, shared: null, onChange() {} });
  ok('choices alone are offered, openly, under "I’d like to talk about…"', /<h2[^>]*>I(’|&#x27;|')d like to talk about…<\/h2>/.test(alone) && text(alone).includes('From your breathing and look choices') && alone.includes('Pace: 4 in, 8 out (Longer exhale)') && alone.includes('Breathing tones: off'), text(alone).slice(0, 500));
  ok('one box for each choice, none ticked, each a full-size target', (alone.match(/type="checkbox"/g) ?? []).length === 2 && !/<input[^>]*checked/.test(alone) && (alone.match(/<label[^>]*min-h-11/g) ?? []).length === 2);
  ok('a saved report can still be pasted, folded', /<details[\s\S]*Paste a saved report/.test(alone));
  ok('it says nothing goes unless ticked and shared', /unless you tick it and press Share these/.test(text(alone)));
  const both = render(ReportShare, { report, shared: null, onChange() {} });
  ok('with a report too, there are two named groups, reflection first, and no paste box', text(both).indexOf('From your reflection') > -1 && text(both).indexOf('From your reflection') < text(both).indexOf('From your breathing and look choices') && !both.includes('Paste a saved report') && !/<input[^>]*checked/.test(both));
  const screen = render(CoachDemo, { colors, onBack() {}, report });
  ok('on the coach screen the picker comes first, before the notes', screen.indexOf('like to talk about') > -1 && screen.indexOf('like to talk about') < screen.indexOf('How to get the most from it') && screen.split('From your breathing and look choices').length === 2);

  // What would be sent
  const choices = choiceFragments(currentBreathingChoices());
  const onlyChoices = buildContext([choices[0]]);
  ok('only the ticked choice is in the words sent', onlyChoices.text.includes('Pace: 4 in, 8 out (Longer exhale)') && !onlyChoices.text.includes('Breathing tones') && onlyChoices.text.includes('## Breathing and look choices') && onlyChoices.text.includes('Breathing and look choices that the person chose to share') && !onlyChoices.text.includes('sensory report'), onlyChoices.text);
  ok('and the header says so, naming no palette', JSON.stringify(parseReportHeader(onlyChoices.text)) === JSON.stringify({ palettes: [], custom: false, sections: ['Breathing'] }));
  const own = buildFragments(report.gatewayData, undefined, () => null);
  const mixed = buildContext([...own, ...choices]);
  ok('mixed with a lens, the choices come under one heading after it', mixed.text.indexOf('## Sight') < mixed.text.indexOf('## Breathing and look choices') && mixed.text.split('## Breathing and look choices').length === 2 && mixed.text.includes('Parts of a sensory report') && JSON.stringify(parseReportHeader(mixed.text).sections) === JSON.stringify(['Sight', 'Breathing']), mixed.text);
  const o = openingText(parseReportHeader(onlyChoices.text));
  ok('the site opens by naming what it received', /^I see you shared some of your breathing and look choices from nenya\.biz\./.test(o) && /Where would you like to begin\?$/.test(o) && !/report/i.test(o), o);
  ok('and in words, not the section name, when mixed', /covers Sight and your breathing and look choices\./.test(openingText(parseReportHeader(mixed.text))), openingText(parseReportHeader(mixed.text)));

  // No line the picker can produce trips the checks on shared text.
  const { choiceLines, DEFAULT_CHOICES } = await load('/src/lib/breathingChoices.ts');
  const { CHOICE_KEYS } = await load('/src/lib/chosenRecord.ts');
  const { PRESETS } = await load('/src/lib/breathingPresets.ts');
  const { PALETTE_NAMES, PRESETS: COLOUR_SETS } = await load('/src/lib/logoColours.ts');
  const { looksLikeManipulation } = await load('/src/lib/promptGuard.ts');
  const { detectFlag } = await load('/src/lib/safetyFlags.ts');
  const { scrubPII } = await load('/src/lib/piiScrub.ts');
  const colourChoices = ['original', 'mine-1', 'mine-2', 'mine-both', ...COLOUR_SETS.map((p) => `preset:${p.id}`), ...PALETTE_NAMES.map((n) => `palette:${n}`)];
  const every = { pace: [...PRESETS, { ih: 4500, hi: 1000, ex: 7000, ho: 1000 }], tones: [true, false], toneStyle: ['harp', 'bowls', 'chord', 'scale', 'hum'], strength: [5, 50, 200], size: ['small', 'standard', 'large'], breathColours: colourChoices, orbColours: colourChoices, halo: ['own', 'palette', 'random', 'shared'], gem: ['match', 6, 8, 10], leaves: [6, 8, 10, 12] };
  const lines = CHOICE_KEYS.flatMap((k) => every[k].map((v) => choiceLines({ ...DEFAULT_CHOICES, [k]: v }, new Set([k]))[0]));
  const bad = lines.filter((l) => !l || looksLikeManipulation(l) || detectFlag(l) || scrubPII(l).total > 0);
  ok(`none of the ${lines.length} lines is read as instructions, a crisis or personal details`, bad.length === 0, bad.join(' | '));
  const longest = CHOICE_KEYS.map((k) => every[k].map((v) => choiceLines({ ...DEFAULT_CHOICES, [k]: v }, new Set([k]))[0]).sort((a, b) => b.length - a.length)[0]);
  const full = buildContext(longest.map((line, i) => ({ id: `choice-${CHOICE_KEYS[i]}`, section: 'Breathing', title: line, lines: [line], palettes: [], custom: false })));
  ok('all ten choices together fit easily within the limit', full.chars < MAX_SHARED_CHARS / 2, `${full.chars}`);
});
ok('making the screens fetched nothing', fetched === 0, `${fetched}`);

// The preview has it on; the live site does not. Wherever it is on, the Terms say what is sent.
const toml = read('netlify.toml').split('\n').filter((l) => !l.trim().startsWith('#'));
let section = '';
const where = [];
for (const l of toml) { if (/^\s*\[/.test(l)) section = l.trim(); else if (/VITE_BREATHING_SHARE/.test(l)) where.push(`${section} ${l.trim()}`); }
ok('netlify.toml turns it on for the dev preview only', JSON.stringify(where) === JSON.stringify(['[context.dev.environment] VITE_BREATHING_SHARE = "on"']), JSON.stringify(where));
for (const value of ['', 'on']) {
  await withSwitch(value, async (load) => {
    const { LEGAL_PARTS, LEGAL_EFFECTIVE_DATE } = await load('/src/lib/legalDocument.ts');
    const words = JSON.stringify(LEGAL_PARTS);
    const has = words.includes('If you tick them, choices you made for the breathing tool, such as your pace or colours, are sent with the words you share and checked the same way.');
    ok(value ? 'on: the Terms carry the approved sentence' : 'off: the Terms do not mention it', has === !!value);
    ok(`${value || 'off'}: the effective date is the one the agreement signer uses`, LEGAL_EFFECTIVE_DATE === 'November 27, 2026', LEGAL_EFFECTIVE_DATE);
  });
}
