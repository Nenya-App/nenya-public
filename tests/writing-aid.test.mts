// The writing aid beside the coach (off by default). Version A uses no AI; version B (added in its own commit) asks the model for one draft.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { writingAidMode } = await import('../src/lib/writingAid.ts');
const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const builder = readFileSync('src/coach/SentenceBuilder.tsx', 'utf8');

ok('off by default: no setting, an empty one and anything unknown all mean off', writingAidMode({}) === 'off' && writingAidMode({ VITE_WRITING_AID: '' }) === 'off' && writingAidMode({ VITE_WRITING_AID: 'on' }) === 'off' && writingAidMode(undefined) === 'off');
ok('"a" and "b" pick the versions, in any case', writingAidMode({ VITE_WRITING_AID: 'a' }) === 'a' && writingAidMode({ VITE_WRITING_AID: ' B ' }) === 'b');
ok('the coach page asks for the mode once and shows the builder for version A (and for Stretch, as before)', /writingAidMode\(/.test(demo) && /aidMode === 'a'/.test(demo));
ok('the builder is shown in place of the word panel in exactly the same place for both', (demo.match(/builderShown/g) ?? []).length >= 2 && !/stretchAvailable && stance === 'narya' && \(/.test(demo.replace(/const builderShown[^\n]*\n/, '')));
ok('version A sends nothing: the builder imports no service and makes no request', !/coachService|fetch\(|XMLHttpRequest|sendBeacon/.test(builder));
ok('version A does not count toward the five exchanges: using a sentence only edits the message box', /onUse=\{\(sentence\) => \{\s*const next = addSentenceToDraft\(draft, sentence, MAX_CHARS\);\s*if \(next === null\) return false;\s*setDraft\(next\);\s*return true;/.test(demo));
