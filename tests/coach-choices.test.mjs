// The coach's choices, written for users (owner, 2026-11-28): how the coach talks (Reflect, Learn, and Stretch shown as not yet written),
// with neutral names and no ring names, and which model writes the replies, as a list that can take more rows. Today there is one model.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
globalThis.localStorage = { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const render = (C, props) => { try { return renderToStaticMarkup(React.createElement(C, props)); } catch (e) { return `ERROR ${e.message}`; } };
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const colors = { color1: '#7A9B9E', color2: '#DAC682' };

async function withEnv(env, run) {
  Object.assign(process.env, env);
  const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try { await run((p) => vite.ssrLoadModule(p)); } finally { await vite.close(); for (const k of Object.keys(env)) delete process.env[k]; }
}

await withEnv({ VITE_COACH_STANCES: 'learn' }, async (load) => {
  const { StancePicker, COACH_CHOICES } = await load('/src/coach/StancePicker.tsx');
  const { CoachModels, COACH_MODELS } = await load('/src/coach/CoachModels.tsx');
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  const { gradeLevel } = await load('/src/lib/readingLevel.ts');
  const { MODEL_NAMES } = await load('/src/lib/aboutNenya.ts');
  const { VENICE_DEFAULT_MODEL, WORKERS_AI_DEFAULT_MODEL } = await load('/src/lib/coachProvider.ts');

  const h = render(StancePicker, { value: 'nenya', onChange() {} });
  const t = text(h);
  ok('two choices can be made, Reflect (Water) first and chosen', (h.match(/type="radio"/g) ?? []).length === 2 && t.indexOf('Reflect (Water)') < t.indexOf('Learn (Air)') && /<input[^>]*checked[^>]*>/.test(h) && t.includes('It is what you get if you choose nothing.'), t.slice(0, 300));
  ok('Stretch (Fire) is shown as not available, and is not a control', /Stretch \(Fire\)/.test(t) && /Not available yet\. It has not been written\./.test(t) && !/value="narya"/.test(h));
  ok('no ring name is shown', !/Nenya,|Vilya|Narya|Ring of/.test(t));
  ok('an example of Learn, and its limits, are on the screen', t.includes('"I feel ignored."') || t.includes('“I feel ignored.”'), t);
  ok('at most one idea, never when you only want to be heard, never to correct', /at most one idea in a reply, never when you only want to be heard, and never to correct you/.test(t));
  ok('it says when the choice is set aside, and that the checks can be wrong', /goes back to Reflect/.test(t) && /can miss things or step in when they did not need to/.test(t));
  ok('it says the coach is an AI and not a therapist', /an AI and not a therapist/.test(t));
  ok('each choice is a full-size target', (h.match(/<label[^>]*min-h-11/g) ?? []).length === 2);
  const compact = render(StancePicker, { value: 'nenya', onChange() {}, compact: true });
  ok('the small choice inside a conversation stays two words', (compact.match(/type="radio"/g) ?? []).length === 2 && !/Stretch|example/i.test(text(compact)));

  const m = render(CoachModels, {});
  const mt = text(m);
  ok('the model list names the one model, who runs it, and that there is no other to choose', COACH_MODELS.length === 1 && mt.includes('Gemma 4 26B A4B Uncensored') && mt.includes('Venice AI, an outside service') && mt.includes('There is no other model to choose today.'), mt);
  ok('the name is the one the site gives elsewhere for its default model', COACH_MODELS[0].name === MODEL_NAMES[VENICE_DEFAULT_MODEL]);
  ok('it says what "uncensored" means and that the checks are simple', /Venice's word for a model that refuses little on its own/.test(mt.replace(/’/g, "'")) && /checks, which are simple and can miss things/.test(mt));
  ok('it says the server reads the message first, so it is not encrypted all the way from the device', /encrypts it before sending it to Venice/.test(mt) && /not encryption all the way from your device/.test(mt) && !/end-to-end/i.test(mt));
  const long = [...COACH_CHOICES.items.map((i) => i.text), COACH_CHOICES.example, COACH_CHOICES.setAside, COACH_CHOICES.change, COACH_CHOICES.always, COACH_CHOICES.stretch, ...COACH_MODELS.flatMap((x) => x.about)].map((x) => ({ x, g: gradeLevel(x) })).filter((x) => x.g > 8);
  ok('every sentence block reads at grade 8 or below', long.length === 0, long.map((l) => `${l.g.toFixed(1)}: ${l.x}`).join(' | '));
  const screen = text(render(CoachDemo, { colors, onBack() {} }));
  ok('the coach\'s opening screen carries both', screen.includes('How would you like the coach to be?') && screen.includes('Which model writes the replies') && screen.indexOf('How would you like the coach to be?') < screen.indexOf('Which model writes the replies'));
});

await withEnv({}, async (load) => {
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  const screen = text(render(CoachDemo, { colors, onBack() {} }));
  ok('where Learn is off, no choice of style is offered and the model is still named', !screen.includes('How would you like the coach to be?') && screen.includes('Which model writes the replies'));
});

// Stretch, where the build turns it on (VITE_COACH_STANCES contains "stretch"; docs/coach-stretch-scope.md).
await withEnv({ VITE_COACH_STANCES: 'learn,stretch' }, async (load) => {
  const { StancePicker, COACH_CHOICES } = await load('/src/coach/StancePicker.tsx');
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  const { gradeLevel } = await load('/src/lib/readingLevel.ts');
  const h = render(StancePicker, { value: 'nenya', onChange() {}, stretch: true });
  const t = text(h);
  ok('with Stretch on, three choices: Reflect, Learn, Stretch (Fire)', (h.match(/type="radio"/g) ?? []).length === 3 && t.indexOf('Learn (Air)') < t.indexOf('Stretch (Fire)') && !/Not available yet/.test(t));
  ok('Stretch says it questions a thought, never you, and never pushes', /question/i.test(t) && /never you|not you/i.test(t) && /never push/i.test(t));
  ok('Stretch is a full-size target too', (h.match(/<label[^>]*min-h-11/g) ?? []).length === 3);
  ok('the Stretch text reads at grade 8 or below', gradeLevel(COACH_CHOICES.items.find((i) => i.id === 'narya').text) <= 8);
  const compact = text(render(StancePicker, { value: 'narya', onChange() {}, compact: true, stretch: true }));
  ok('in a conversation the small choice shows all three by name', /Reflect/.test(compact) && /Learn/.test(compact) && /Stretch/.test(compact));
  const only = render(StancePicker, { value: 'nenya', onChange() {}, stretch: true, learn: false });
  ok('Stretch without Learn: Reflect and Stretch only', (only.match(/type="radio"/g) ?? []).length === 2 && !/Learn \(Air\)/.test(text(only)) && !/I feel ignored/.test(text(only)));
  const screen = text(render(CoachDemo, { colors, onBack() {} }));
  ok('the opening screen offers Stretch', screen.includes('Stretch (Fire)') && !/Not available yet/.test(screen));
});
await withEnv({ VITE_COACH_STANCES: 'stretch' }, async (load) => {
  const { default: CoachDemo } = await load('/src/coach/CoachDemo.tsx');
  const screen = text(render(CoachDemo, { colors, onBack() {} }));
  ok('Stretch alone still shows the choice', screen.includes('How would you like the coach to be?') && screen.includes('Stretch (Fire)') && !screen.includes('Learn (Air)'));
});
const demo = (await import('node:fs')).readFileSync(new URL('../src/coach/CoachDemo.tsx', import.meta.url), 'utf8');
ok('the page asks "Soften?" with the two answers the scope names, and sends the answer back with the same message', /Soften\?/.test(demo) && /Yes, soften/.test(demo) && /No, keep stretching/.test(demo) && /soften:/.test(demo));
ok('the answer is kept for the conversation and cleared when the stance changes', /setSoftenChoice\(null\)/.test(demo));
ok('the line that Stretch was set aside is shown with the reply', /stretchAside/.test(demo));
ok('in Learn, a "Switch to Stretch" button under a reply the server marks, which only changes the choice', /Switch to Stretch/.test(demo) && /offerStretch/.test(demo) && /setStance\('narya'\)/.test(demo));

await withEnv({ VITE_COACH_PROVIDER: 'workers-ai' }, async (load) => {
  const { CoachModels, COACH_MODELS } = await load('/src/coach/CoachModels.tsx');
  const { MODEL_NAMES } = await load('/src/lib/aboutNenya.ts');
  const { WORKERS_AI_DEFAULT_MODEL } = await load('/src/lib/coachProvider.ts');
  const mt = text(render(CoachModels, {}));
  ok('on Cloudflare it names that model and says Cloudflare can read the message', COACH_MODELS[0].name === MODEL_NAMES[WORKERS_AI_DEFAULT_MODEL] && /Cloudflare reads your message/.test(mt) && !/Venice/.test(mt), mt);
});
