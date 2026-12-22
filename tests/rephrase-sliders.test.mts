// The speaker's need sliders (docs/dyad-rephrase-scope.md sections 3 and 9, decision 4): only for words the speaker marked as a need, only the ones the speaker
// ticks, a five-step text choice (never a drag), never set by the hearer, and dropped again if the need's mark is removed. Rendered with a stand-in (no browser).
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(mkdtempSync(join(tmpdir(), 'rps-')), 'bundle.mjs');
await build({
  stdin: { resolveDir: root, loader: 'tsx', contents: `
    import { renderToStaticMarkup } from 'react-dom/server';
    import React from 'react';
    import { SliderEditor } from './src/cell/SliderEditor.tsx';
    import { RephraseController } from './src/lib/rephraseController.ts';
    export { renderToStaticMarkup, React, SliderEditor, RephraseController };` },
  bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'silent', jsx: 'automatic',
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
const M: any = await import(pathToFileURL(out).href);
const h = M.React.createElement;
const html = (el: unknown) => M.renderToStaticMarkup(el) as string;

const sent: { kind: string; text: string }[] = [];
const ctl = new M.RephraseController({ send: async (m: { kind: string; text: string }) => { sent.push(m); } });
ctl.drafts.phrase = 'I need rest and respect today';
const none = html(h(M.SliderEditor, { ctl }));
ok('with no need marked there is no slider and no heading', none === '');

ctl.mark('speaker', 2, 'need'); ctl.mark('speaker', 4, 'need'); ctl.mark('speaker', 5, 'saw');
const two = html(h(M.SliderEditor, { ctl }));
ok('one group per word marked as a need, none for other marks', (two.match(/<fieldset/g) ?? []).length === 2 && /rest/.test(two) && /respect/.test(two) && !/today/.test(two));
ok('each need has an unticked "include" box and nothing is chosen at the start', (two.match(/type="checkbox"/g) ?? []).length === 2 && !/checked/.test(two));
ok('each need offers five radio steps in plain words', (two.match(/type="radio"/g) ?? []).length === 10 && ['met', 'mostly met', 'partly met', 'mostly not met', 'not met'].every((w) => two.includes('>' + w + '<')));
ok('steps are at least 44 px and the word is in the legend', /min-h-11/.test(two) && /<legend[^>]*>[^<]*rest/.test(two));
ok('nothing is sent without a tick: no sliders in the speaker\'s meant', ctl.drafts.sliders.length === 0);

ctl.setSlider('rest', 3);
ok('choosing a step without ticking "include" still sends nothing', ctl.drafts.sliders.length === 0);
ctl.includeSlider('rest', true);
ok('ticked and chosen: one slider is kept', JSON.stringify(ctl.drafts.sliders) === '[{"need":"rest","level":3}]');
ctl.includeSlider('respect', true);
ok('ticked with no step chosen is not kept (a level is never guessed)', ctl.drafts.sliders.length === 1);
ctl.setSlider('respect', 0); ctl.setSlider('rest', 1);
ok('both kept, in the order of the phrase, with the latest steps', JSON.stringify(ctl.drafts.sliders) === '[{"need":"rest","level":1},{"need":"respect","level":0}]');
ctl.includeSlider('rest', false);
ok('un-ticking removes it again', JSON.stringify(ctl.drafts.sliders) === '[{"need":"respect","level":0}]');
ctl.mark('speaker', 4, 'need');
ok('removing the need mark drops its slider', ctl.drafts.sliders.length === 0 && !/respect/.test(html(h(M.SliderEditor, { ctl }))));
ok('the controller offers no way to set a slider for the hearer', !('setHeardSlider' in ctl));
