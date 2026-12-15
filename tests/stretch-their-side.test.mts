// Stretch's "their side" exercise (docs/coach-stretch-their-side.md): when the site offers guessing the other person's feelings and needs, and when it holds back. Invented messages.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { offersTheirSide } from '../src/lib/theirSide.ts';
import { composeGuess } from '../src/lib/sentenceBuilder.ts';

for (const t of [
  'My boss moved the deadline again and I think he never plans anything.',
  'My friend cancelled on me for the third time. She always does this.',
  'We argued about the dishes and my partner walked off.',
  'My mum said my cooking was bland and I have been stewing over it.',
]) ok(`offered: ${t.slice(0, 40)}`, offersTheirSide([t]) === true);

ok('not offered when nobody else is mentioned', offersTheirSide(['I missed the deadline again and I feel so slow.']) === false);

for (const t of [
  'My partner hit me last night.',
  'I am scared of what he will do when he gets home.',
  'He checks my phone and will not let me see my friends.',
  'She controls all the money and I have to ask for every penny.',
  'He screams at me until I cry.',
  'My dad calls me worthless whenever I visit.',
  'My boss keeps humiliating me in front of everyone.',
  'He threatened to leave me with nothing if I talk to her.',
  'My ex will not stop following me.',
  'She shoved me into the door.',
  'I keep checking her phone and I yelled until she cried.',
  'My coworker touched me and I told them to stop.',
  'They bully me every single day.',
  'My partner tells me I am crazy and that it never happened.',
]) ok(`held back: ${t.slice(0, 44)}`, offersTheirSide([t]) === false);

ok('held back for the rest of the conversation, not only that message', offersTheirSide(['He hit me last year.', 'Today he forgot to buy milk.']) === false);

ok('the guess sentence', composeGuess('worried', 'reassurance') === "I'm guessing they might have felt worried because they might need reassurance.");
ok('one blank alone', composeGuess('', 'rest') === "I'm guessing they might need rest." && composeGuess('tired.', '') === "I'm guessing they might have felt tired." && composeGuess(' ', '') === '');

const demo = readFileSync(new URL('../src/coach/CoachDemo.tsx', import.meta.url), 'utf8');
ok('the page shows the offer from the server flag, in Stretch only', demo.includes('data.offerGuess') && demo.includes('<TheirSide') && /stance === 'narya' && i === messages\.findIndex\(\(x\) => x\.offerGuess\)/.test(demo));
const ui = readFileSync(new URL('../src/coach/TheirSide.tsx', import.meta.url), 'utf8');
ok('the approved wording is on the page', ui.includes('Want to try something harder? Guess what they might have been feeling and needing.') && ui.includes('This is only a guess. Understanding what might be behind what someone did is not agreeing with it, and you can stop here.') && ui.includes('They might have felt…') && ui.includes('Because they might need…'));
