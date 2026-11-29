// Breathing and look choices (owner, 2026-11-28; docs/breathing-choices-share-scope.md, step 1): the site notes which controls the person
// used during the visit, and their own downloads gain a section holding only those choices (and ones that differ from the default).
// Never offered: vision mode, text size, Stop motion and other settings that often answer a need of the body or senses. Nothing is sent.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
const store = {};
let writes = 0;
globalThis.localStorage = {
  get length() { return Object.keys(store).length; },
  key: (i) => Object.keys(store)[i] ?? null,
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { writes++; store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
// The PDF's fonts and logo, read from the repository; nothing else may be fetched.
const fetched = [];
globalThis.fetch = async (u) => {
  fetched.push(String(u));
  if (!String(u).startsWith('/pdf-assets/')) throw new Error(`unexpected fetch ${u}`);
  const b = readFileSync(root + 'public' + u);
  return { arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
};

const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const render = (C, props) => { try { return renderToStaticMarkup(React.createElement(C, props)); } catch (e) { return `ERROR ${e.message}`; } };

try {
  const record = await vite.ssrLoadModule('/src/lib/chosenRecord.ts');
  const choices = await vite.ssrLoadModule('/src/lib/breathingChoices.ts');
  const dm = await vite.ssrLoadModule('/src/lib/deviceMemory.ts');
  const { buildTextReport } = await vite.ssrLoadModule('/src/lib/reportDownload.ts');
  const { fragmentsFromText } = await vite.ssrLoadModule('/src/lib/reportFragments.ts');
  const { ReportDownloads } = await vite.ssrLoadModule('/src/app/components/ReportDownloads.tsx');
  const { choiceLines, currentBreathingChoiceLines, DEFAULT_CHOICES } = choices;
  const none = new Set();
  const all = new Set(record.CHOICE_KEYS);

  // ---- which choices count
  ok('exactly the ten choices the owner allowed can be offered', JSON.stringify(record.CHOICE_KEYS) === JSON.stringify(['pace', 'tones', 'toneStyle', 'strength', 'size', 'breathColours', 'orbColours', 'halo', 'gem', 'leaves']), JSON.stringify(record.CHOICE_KEYS));
  ok('untouched defaults are left out', choiceLines(DEFAULT_CHOICES, none).length === 0);
  const every = choiceLines(DEFAULT_CHOICES, all);
  ok('a default that was pressed is included, in plain words', JSON.stringify(every) === JSON.stringify([
    'Pace: 6 in, 6 out (Steady)', 'Breathing tones: off', 'Tone style: Bowls', 'Breathing strength: 50%', 'Animation size: standard',
    'Breathing colours: Original', 'Orb colours: Original', "Outer glow: orb's palette", 'Gem: 8 sides', 'Leaves: 6']), JSON.stringify(every));
  ok('no line speaks of vision, text size, motion, theme, volume or the counter', !every.join(' ').match(/vision|text size|motion|theme|light|dark|volume|counter|kaleidoscope|sway/i));
  const changed = choiceLines({ ...DEFAULT_CHOICES, pace: { ih: 4000, hi: 0, ex: 8000, ho: 0 }, tones: true, orbColours: 'palette:Tide', gem: 'match', halo: 'random' }, none);
  ok('a value that differs from the default is included without being pressed', JSON.stringify(changed) === JSON.stringify(['Pace: 4 in, 8 out (Longer exhale)', 'Breathing tones: on', 'Orb colours: Tide', 'Outer glow: random colours', 'Gem: match the leaves']), JSON.stringify(changed));
  ok('holds are written, and a pace of the person\'s own says so', choiceLines({ ...DEFAULT_CHOICES, pace: { ih: 4000, hi: 4000, ex: 4000, ho: 4000 } }, none)[0] === 'Pace: 4 in, hold 4, 4 out, hold 4 (Box)' && choiceLines({ ...DEFAULT_CHOICES, pace: { ih: 4500, hi: 0, ex: 7000, ho: 1000 } }, none)[0] === 'Pace: 4.5 in, 7 out, hold 1 (my own)');

  // ---- the record of the visit
  record.clearChosen();
  ok('at the start of a visit nothing is selected', currentBreathingChoiceLines().length === 0, currentBreathingChoiceLines().join(' | '));
  ok('with no report and no choices, no downloads are offered', render(ReportDownloads, {}) === '');
  const before = writes;
  dm.setBreathingTones(false);
  dm.setAnimationSize('standard');
  ok('using a control notes it, even when the default is chosen', JSON.stringify(currentBreathingChoiceLines()) === JSON.stringify(['Breathing tones: off', 'Animation size: standard']), JSON.stringify(currentBreathingChoiceLines()));
  dm.setBreathingSound('harp'); dm.setBreathColourChoice('palette:Tide'); dm.setOrbColourChoice('original'); dm.setOrbHaloStyle('palette'); dm.setGemSidesChoice(10); dm.setLogoLeaves(6);
  record.noteLive({ pace: { ih: 4000, hi: 0, ex: 6000, ho: 0 }, strength: 70 });
  ok('each setting\'s own control is noted, and the pace and strength in use are read', currentBreathingChoiceLines().length === 10 && currentBreathingChoiceLines()[0] === 'Pace: 4 in, 6 out (Long exhale)' && currentBreathingChoiceLines().includes('Breathing strength: 70%'), JSON.stringify(currentBreathingChoiceLines()));
  ok('remembering is off here, so noting a choice saved nothing', writes === before, `${writes - before}`);
  dm.setTextSize?.(18);
  ok('the record is in memory only: no storage, no network', !/localStorage|sessionStorage|indexedDB|fetch\(|sendBeacon|document\.cookie/.test(read('src/lib/chosenRecord.ts').replace(/\/\/.*$/gm, '')) && !/fetch\(|sendBeacon|localStorage/.test(read('src/lib/breathingChoices.ts').replace(/\/\/.*$/gm, '')));
  const h = render(ReportDownloads, {});
  ok('with choices and no report, the downloads are offered under their own heading', h.includes('Keep your breathing choices') && h.includes('Download PDF report') && h.includes('Download text report') && !h.includes('sensory report made in this visit'), h.slice(0, 300));
  const sight = { gateway: 'sight', data: { color1: '#1B4F6E', color1Intensity: 40, color2: '#DAC682' } };
  const both = render(ReportDownloads, { report: { gatewayData: [sight] } });
  ok('with both, the heading is the report and the words mention the choices', both.includes('Keep your reflection report') && /with your breathing and look choices/.test(both));
  dm.wipeDevice({ keepOwner: true });
  record.clearChosen();
  ok('"Forget me" and Emergency Exit clear the record', /clearChosen\(\);/.test(read('src/lib/deviceMemory.ts').split('export function wipeDevice')[1].split('\n}\n')[0]));

  // ---- the text report
  const lines = ['Pace: 4 in, 8 out (Longer exhale)', 'Orb colours: Tide'];
  const bodyMap = { placements: [], strokes: [], notes: { chest: 'tight' } };
  const text = buildTextReport({ gatewayData: [sight], bodyMap, choices: lines }, new Date('2026-11-28T18:40:00'));
  ok('the text report has the section after the body map and before the end', text.indexOf('BODY MAP') < text.indexOf('BREATHING AND LOOK CHOICES') && text.indexOf('BREATHING AND LOOK CHOICES') < text.indexOf('End of Report') && lines.every((l) => text.includes(`${l}\n`)));
  ok('and no section when there are none', !buildTextReport({ gatewayData: [sight], choices: [] }).includes('BREATHING AND LOOK') && !buildTextReport({ gatewayData: [sight] }).includes('BREATHING AND LOOK'));
  for (const t of [text, buildTextReport({ gatewayData: [sight], choices: lines })]) {
    const parts = fragmentsFromText(t, () => null);
    ok('a pasted report never carries the choices along with another piece', parts.length > 0 && !parts.some((p) => p.lines.join('\n').includes('Pace: 4 in') || p.lines.join('\n').includes('Orb colours: Tide') || p.lines.join('\n').includes('BREATHING')), JSON.stringify(parts.map((p) => p.lines)));
  }

  // ---- the PDF, made for real with the repository's fonts
  delete globalThis.window; // jsPDF's Node build expects either a whole window or none
  const { jsPDF } = await import('jspdf');
  const drawn = [];
  const saved = [];
  // jsPDF builds its methods on each document, so they are wrapped as each document starts.
  (jsPDF.API.events ??= []).push(['initialized', function () {
    const realText = this.text;
    this.text = (t, ...rest) => { drawn.push([].concat(t).join(' ')); return realText.call(this, t, ...rest); };
    this.save = () => { saved.push(this.getNumberOfPages()); return this; };
  }]);
  const { downloadPdfReport } = await vite.ssrLoadModule('/src/lib/reportDownload.ts');
  let failed = '';
  await downloadPdfReport({ gatewayData: [], choices: lines }).catch((e) => { failed = e.message; });
  const words = drawn.join('\n');
  ok('a PDF of choices alone is made, with the heading and the lines', !failed && saved.length === 1 && words.includes('Breathing and look choices') && lines.every((l) => words.includes(l)), `${failed} ${saved} ${words.slice(-300)}`);
  ok('and its cover does not claim a session with the lenses', !/self-exploration/.test(words) && /breathing and look choices from your visit/.test(words), words.slice(0, 600));
  drawn.length = 0;
  await downloadPdfReport({ gatewayData: [sight] }).catch((e) => { failed = e.message; });
  ok('a PDF without choices has no such section', !failed && !drawn.join('\n').includes('Breathing and look choices') && /self-exploration/.test(drawn.join('\n')), failed);
  ok('making the files fetched only the report\'s own fonts and logo', fetched.every((u) => u.startsWith('/pdf-assets/')), fetched.join(' '));

  // ---- wiring
  const panel = read('src/app/components/AccessibilitySettings.tsx');
  ok('Apply Changes notes the strength only when it changed', /if \(pendingBreathingStrength !== breathingStrength\) markChosen\('strength'\);/.test(panel) && !/markChosen\('(text|vision)/.test(panel));
  ok('pressing an already-chosen radio counts too: gem, leaves, glow and both colour groups', ['leaves', 'gem', 'halo'].every((k) => new RegExp(`onClick=\\{\\(\\) => markChosen\\('${k}'\\)\\}`).test(panel)) && /onClick=\{\(\) => markChosen\(choiceKey\)\}/.test(read('src/app/components/LogoLookExtras.tsx')) && /choiceKey="breathColours"/.test(panel) && /choiceKey="orbColours"/.test(panel));
  const rhythm = read('src/app/components/PortableBreath.tsx');
  ok('choosing a pace anywhere notes it, and the pace in use is noted', /markChosen\('pace'\)/.test(rhythm) && /noteLive\(\{ pace: technique \}\)/.test(rhythm));
  ok('the strength in use is noted', /noteLive\(\{ strength/.test(read('src/lib/deviceMemory.ts')));
  const review = read('src/app/components/pages/GatewayReviewPage.tsx');
  ok('the review screen\'s downloads include the choices', /downloadPdfReport\(withChoices\(\)\)/.test(review) && /downloadTextReport\(withChoices\(\)\)/.test(review) && /const withChoices = \(\) => \(\{ \.\.\.report, choices: currentBreathingChoiceLines\(\) \}\);/.test(review));
  ok('what can be sent from the review screen does not', /<SubmitSensoryReportForm report=\{buildTextReport\(report\)\} \/>/.test(review) && /not part of what you can send/.test(review));
  const share = read('src/coach/ReportShare.tsx');
  ok('the coach can be offered the choices only through the switched-off picker', /const choices = choiceOn \? choiceFragments\(used\) : \[\];/.test(share) && /const choiceOn = breathingShareOn\(\);/.test(share) && !/breathingChoices|chosenRecord|\.choices\b/.test(read('src/coach/CoachDemo.tsx')));
} finally {
  await vite.close();
}
