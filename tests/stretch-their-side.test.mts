// Stretch's two sides (docs/coach-stretch-their-side.md): the sentence builder asks whose side you are putting into words. Yours comes first; theirs is said as a guess.
import { existsSync, readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { composeGuess } from '../src/lib/sentenceBuilder.ts';

ok('the guess sentence', composeGuess('worried', 'reassurance') === "I'm guessing they might have felt worried because they might need reassurance.");
ok('one blank alone', composeGuess('', 'rest') === "I'm guessing they might need rest." && composeGuess('tired.', '') === "I'm guessing they might have felt tired." && composeGuess(' ', '') === '');

const read = (p: string): string => readFileSync(new URL(p, import.meta.url), 'utf8');
const ui = read('../src/coach/SentenceBuilder.tsx');
ok('the builder asks whose side, as two radio buttons', ui.includes('Whose side are you putting into words?') && (ui.match(/type="radio"/g) ?? []).length === 1 && ui.includes("['mine', 'Mine'], ['theirs', 'Theirs, as a guess']"));
ok('yours is selected first', ui.includes("useState<'mine' | 'theirs'>('mine')"));
ok('the approved line is beside their side', ui.includes('You don’t have to guess at this. If someone is hurting or frightening you, your side is enough.'));
ok('their side asks for a feeling and a need, as a guess', ui.includes('They might have felt…') && ui.includes('Because they might need…') && ui.includes('composeGuess('));

const demo = read('../src/coach/CoachDemo.tsx');
ok('there is no separate offer on the page or in the server', !demo.includes('offerGuess') && !demo.includes('TheirSide') && !read('../netlify/functions/coach.mts').includes('offerGuess'));
ok('the old component and its hold list are gone', !existsSync(new URL('../src/coach/TheirSide.tsx', import.meta.url)) && !existsSync(new URL('../src/lib/theirSide.ts', import.meta.url)));
