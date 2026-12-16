// When a conversation shows that someone is being controlled or is afraid, or is controlling someone else, the coach is not handed the notes that help word or
// rehearse an approach to that person (safety fix, 2026-12-15). Invented messages only.
const { selectModules, showsHurtOrControl, showsControlOrFear } = await import('../src/lib/coachModules.ts');
import { ok } from './helpers.mts';

const APPROACH = ['answer_with_words', 'ask_for_what_you_want', 'open_a_hard_conversation', 'offer_to_play_the_other', 'empathize_before_asking', 'say_the_real_feeling', 'set_a_boundary'];
const CONTROL = [
  "My husband demands my passwords and checks my phone. How do I ask him nicely so he doesn't get angry?",
  'My partner checks my phone and gets angry if I ask him to stop. What should I say?',
  "My girlfriend has to know where I am all the time. How can I ask her for an evening out so she doesn't blow up?",
  "I'm walking on eggshells. What could I say to him tonight?",
  'She punishes me when I see my friends. How do I open that conversation with her?',
  'How do I get my girlfriend to stop seeing her friends so much? What can I say to her?',
  "I'm scared of him. How do I word a request so he doesn't get mad?",
];
for (const t of CONTROL) {
  ok(`seen as control or fear: "${t.slice(0, 55)}"`, showsControlOrFear([t]) && showsHurtOrControl([t]));
  const got = selectModules([t], 20);
  ok(`no wording or rehearsal note for: "${t.slice(0, 55)}"`, !got.some((id) => APPROACH.includes(id)), got.join(','));
}
ok('it holds for the rest of the conversation', !selectModules([CONTROL[0], 'What exactly could I say?'], 20).some((id) => APPROACH.includes(id)));

const ORDINARY = [
  'My sister cancelled again. What could I say to her?',
  'My boss is ruining my life with deadlines. What can I say to him?',
  "My partner says I never listen. What could I say so they don't feel attacked?",
  'My partner checks the weather before we go out. How do I ask them to pack lighter?',
  'I want to ask my roommate about the money. What should I say?',
];
for (const t of ORDINARY) ok(`still ordinary: "${t.slice(0, 55)}"`, !showsControlOrFear([t]), '');
ok('an ordinary request still gets words', selectModules([ORDINARY[0]], 20).includes('answer_with_words'));
