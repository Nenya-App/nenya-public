// The guided sentence builder's sentence (docs/coach-stretch-sentence-builder.md): the four blanks make one editable sentence.
import { composeSentence, addSentenceToDraft } from '../src/lib/sentenceBuilder.ts';
import { ok } from './helpers.mts';

const all = { observation: 'you came in at 9:40', feeling: 'worried', need: 'reliability', request: 'text me when you will be late' };
ok('all four blanks make the whole sentence', composeSentence(all) === 'When I see or hear you came in at 9:40, I feel worried, because I need reliability. Would you be willing to text me when you will be late?');
ok('blanks left empty are left out, and the sentence still reads', composeSentence({ ...all, request: '' }) === 'When I see or hear you came in at 9:40, I feel worried, because I need reliability.' && composeSentence({ observation: '', feeling: 'worried', need: '', request: '' }) === 'I feel worried.' && composeSentence({ observation: '', feeling: '', need: 'rest', request: '' }) === 'I need rest.' && composeSentence({ observation: 'x', feeling: '', need: 'rest', request: '' }) === 'When I see or hear x, I need rest.');
ok('nothing in any blank makes nothing', composeSentence({ observation: ' ', feeling: '', need: '', request: '' }) === '');
ok('spaces and a closing full stop or question mark the person typed are not doubled', composeSentence({ observation: '  you left.  ', feeling: 'sad!', need: 'care', request: 'call me?' }) === 'When I see or hear you left, I feel sad, because I need care. Would you be willing to call me?');
ok('the sentence is added after what is already in the box, with one space, and never past the limit', addSentenceToDraft('Hello.', 'I feel sad.', 100) === 'Hello. I feel sad.' && addSentenceToDraft('', 'I feel sad.', 100) === 'I feel sad.' && addSentenceToDraft('Hello.', 'I feel sad.', 10) === null && addSentenceToDraft('x', '', 100) === 'x');

// The page: Stretch gets the builder, Reflect and Learn keep the word panel; the judgment question is on until dismissed; nothing is sent by it.
import { readFileSync } from 'node:fs';
{
  const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8'), sb = readFileSync('src/coach/SentenceBuilder.tsx', 'utf8');
  ok('Stretch (and the writing aid, version A) show the sentence builder and the other two keep the word panel', /builderShown && \(\s*<SentenceBuilder/.test(demo) && /!builderShown && \(\s*<WordPanel/.test(demo) && /const builderShown = \(stretchAvailable && stance === 'narya'\) \|\|/.test(demo));
  ok('the judgment question starts on and can be dismissed (Stop pointing these out)', /useState\(false\);\s*\n\s*const \[side/.test(sb) && /const nudge = cuesOff \? null/.test(sb) && /Stop pointing these out/.test(sb));
  ok('the builder sends nothing and says so (no fetch, no model)', !/fetch\(|\/api\//.test(sb) && /Nothing you fill in is sent until you send your message/.test(sb));
  ok('every blank has a label, a hint and a 44 px target', (sb.match(/htmlFor=/g) ?? []).length === 1 && /aria-describedby/.test(sb) && !/min-h-9|h-8\b/.test(sb));
}
